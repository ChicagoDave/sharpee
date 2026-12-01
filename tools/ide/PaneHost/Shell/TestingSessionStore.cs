// The testing pane's per-story view-state sidecar (ADR-307 D7, ADR-357 D11; #586).
//
// VIEW STATE ONLY: the page's `state` posts ({active, dialogs, collapsed, lastRun, …}) held
// opaque — the page defines the shape and the host never re-models it. The test tree in the
// author's project carries everything reproducible, so the sidecar keeps nothing the tree can
// re-derive. Since D11 the last run and its baseline ride inside the view, which is what lets
// a reload restore the run column and judge it stale or current.
//
// Ported from SharpeeIDE/TestingSurface/TestingSessionStore.swift: the same version (3), the
// same file shape ({version, view}), the same key (story id plus an 8-character SHA-256 prefix
// of the project root, so same-named stories in different projects never share a session).
// It lives IDE-side under RepoPaths.ApplicationData, never in the author's project. A
// missing, unreadable or version-mismatched file is discarded silently, and a failed write
// leaves the previous file in place: observation never breaks play.
//
// Public interface: TestingSessionStore (PathFor, Version, FilePath, ViewState, Load, UpdateViewState).
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Security.Cryptography;
using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using PaneHost.Hosting;

namespace PaneHost.Shell;

/// <summary>Reads and writes one story's testing-pane view-state sidecar.</summary>
internal sealed class TestingSessionStore
{
    /// <summary>The sidecar's shape version; a file of any other version is discarded on load.</summary>
    public const int Version = 3;

    /// <summary>The sidecar file this store reads and writes.</summary>
    public string FilePath { get; }

    /// <summary>The page's last view snapshot, or null when there is none.</summary>
    public JsonObject? ViewState { get; private set; }

    /// <param name="filePath">The sidecar file, usually from <see cref="PathFor"/>.</param>
    /// <exception cref="ArgumentException">The path is blank.</exception>
    public TestingSessionStore(string filePath)
    {
        if (string.IsNullOrWhiteSpace(filePath)) throw new ArgumentException("a sidecar needs a file path", nameof(filePath));
        FilePath = filePath;
    }

    /// <summary>
    /// The sidecar path for a story: <c>testing-sessions/&lt;id&gt;-&lt;hash&gt;.json</c> under the
    /// app's data directory, the hash being the first 8 hex digits of the SHA-256 of the
    /// project root's full path.
    /// </summary>
    /// <param name="storyId">The story's id.</param>
    /// <param name="projectRoot">The folder holding the story's <c>.story</c> file.</param>
    /// <param name="baseDirectory">The data directory, or null for <see cref="RepoPaths.ApplicationData"/>; tests pass a scratch folder.</param>
    /// <returns>The sidecar's absolute path.</returns>
    public static string PathFor(string storyId, string projectRoot, string? baseDirectory = null)
    {
        var root = Path.TrimEndingDirectorySeparator(Path.GetFullPath(projectRoot));
        var digest = SHA256.HashData(Encoding.UTF8.GetBytes(root));
        var hash = Convert.ToHexStringLower(digest)[..8];
        return Path.Combine(baseDirectory ?? RepoPaths.ApplicationData, "testing-sessions", $"{storyId}-{hash}.json");
    }

    /// <summary>
    /// Loads the sidecar into memory. A missing, unreadable, corrupt or version-mismatched
    /// file leaves <see cref="ViewState"/> null and answers false — a sidecar never blocks a reopen.
    /// </summary>
    /// <returns>True when a sidecar of this version was read.</returns>
    public bool Load()
    {
        ViewState = null;
        try
        {
            if (JsonNode.Parse(File.ReadAllText(FilePath)) is not JsonObject file
                || file["version"] is not JsonValue version
                || !version.TryGetValue<int>(out var number) || number != Version)
                return false;
            ViewState = file["view"] as JsonObject;
            return true;
        }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException or JsonException)
        {
            return false;
        }
    }

    /// <summary>
    /// Replaces the view snapshot and writes the sidecar atomically (a temporary file moved over
    /// the old one). A failed write is swallowed and leaves the previous file intact.
    /// </summary>
    /// <param name="state">The page's `state` object; it is copied, never kept by reference.</param>
    public void UpdateViewState(JsonObject state)
    {
        ArgumentNullException.ThrowIfNull(state);
        ViewState = (JsonObject)state.DeepClone();
        var file = new JsonObject { ["version"] = Version, ["view"] = ViewState.DeepClone() };
        var temporary = FilePath + ".tmp";
        try
        {
            Directory.CreateDirectory(Path.GetDirectoryName(FilePath)!);
            File.WriteAllText(temporary, file.ToJsonString());
            File.Move(temporary, FilePath, overwrite: true);
        }
        catch (Exception e) when (e is IOException or UnauthorizedAccessException)
        {
            try { File.Delete(temporary); } catch (Exception) { /* nothing to clean up */ }
        }
    }
}
