// The one thing the shell remembers between runs: which story was open.
//
// WHY ANYTHING IS REMEMBERED AT ALL. An installed app that opens blank every time makes a
// person re-find their work on every launch. Reopening the last story is the smallest
// answer to "what should it open" that is useful and that invents no product surface
// (GH #479 asks the larger question — a welcome state, a Documents root per ADR-280 D6 —
// and this does not answer it).
//
// IT IS A CONVENIENCE, NEVER A SOURCE OF TRUTH. A missing, unreadable or stale file is a
// normal state: the shell opens with nothing and says so. Nothing here throws outward.
//
// Also the Play header's two settings, Play after build and the theme pick, which the macOS
// head keeps in its own per-user state for the same reason.
//
// Public interface: ShellState — LastStoryFile, Recent, PlayAfterBuild, PlayThemeChoice.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Text.Json;
using System.Text.Json.Nodes;
using PaneHost.Hosting;

namespace PaneHost.Shell;

/// <summary>Per-user shell state, stored beside the app's other Application Support data.</summary>
public static class ShellState
{
    private const string FileName = "shell-state.json";

    /// <summary>How many stories File ▸ Open Recent remembers.</summary>
    private const int RecentLimit = 8;

    /// <summary>
    /// The stories opened most recently, newest first, skipping any that have since been
    /// moved or deleted. What File ▸ Open Recent lists.
    /// </summary>
    public static IReadOnlyList<string> Recent
    {
        get
        {
            try
            {
                var path = StatePath();
                if (!File.Exists(path)) return Array.Empty<string>();
                var stored = JsonNode.Parse(File.ReadAllText(path))?["recent"]?.AsArray();
                if (stored is null) return Array.Empty<string>();
                return stored
                    .Select(node => node?.GetValue<string>())
                    .OfType<string>()
                    .Where(File.Exists)
                    .Take(RecentLimit)
                    .ToList();
            }
            catch
            {
                return Array.Empty<string>();
            }
        }
    }

    /// <summary>
    /// The `.story` path open when the app last closed, or null when there is none or the
    /// stored one no longer exists on disk.
    /// </summary>
    public static string? LastStoryFile
    {
        get
        {
            try
            {
                var path = StatePath();
                if (!File.Exists(path)) return null;
                var stored = JsonNode.Parse(File.ReadAllText(path))?["lastStoryFile"]?.GetValue<string>();
                return stored is not null && File.Exists(stored) ? stored : null;
            }
            catch
            {
                // Unreadable state is the same as no state; it must never keep the app shut.
                return null;
            }
        }
        set
        {
            // Opening a story is also what makes it recent, so the two are written
            // together — a recent list maintained separately drifts from what was
            // actually opened.
            var recent = new List<string>();
            if (value is not null) recent.Add(value);
            recent.AddRange(Recent.Where(p => !string.Equals(p, value, StringComparison.Ordinal)));
            Update(json =>
            {
                json["lastStoryFile"] = value;
                json["recent"] = new JsonArray(recent.Take(RecentLimit).Select(p => (JsonNode)p!).ToArray());
            });
        }
    }

    /// <summary>
    /// Whether a successful build loads into the Play pane — the Play header's "Play after
    /// build" toggle. On unless the author turned it off; the macOS head keeps the same
    /// value in its session state.
    /// </summary>
    public static bool PlayAfterBuild
    {
        get => ReadObject()?["playAfterBuild"] is JsonValue stored && stored.TryGetValue<bool>(out var on) ? on : true;
        set => Update(json => json["playAfterBuild"] = value);
    }

    /// <summary>
    /// The Play header's theme pick, or null for Story Default. Kept here, not in the page's
    /// storage, because every Play boot clears that storage.
    /// </summary>
    public static string? PlayThemeChoice
    {
        get => ReadObject()?["playThemeChoice"] is JsonValue stored && stored.TryGetValue<string>(out var id) ? id : null;
        set => Update(json =>
        {
            if (value is null) json.Remove("playThemeChoice");
            else json["playThemeChoice"] = value;
        });
    }

    /// <summary>The stored object, or null when there is none or it cannot be read.</summary>
    private static JsonObject? ReadObject()
    {
        try
        {
            var path = StatePath();
            return File.Exists(path) ? JsonNode.Parse(File.ReadAllText(path)) as JsonObject : null;
        }
        catch
        {
            return null;
        }
    }

    /// <summary>
    /// Changes some keys and keeps the rest, so one setting never erases another. A failure
    /// to write is swallowed: losing a remembered setting is not worth failing a save or a quit.
    /// </summary>
    private static void Update(Action<JsonObject> change)
    {
        try
        {
            var path = StatePath();
            Directory.CreateDirectory(Path.GetDirectoryName(path)!);
            var json = ReadObject() ?? new JsonObject();
            change(json);
            File.WriteAllText(path, json.ToJsonString(new JsonSerializerOptions { WriteIndented = true }));
        }
        catch
        {
            // See the summary: a convenience, never a reason to fail.
        }
    }

    /// <summary>
    /// Where the state file lives. Null means the per-user default; a test sets it to a
    /// temp directory so the suite cannot overwrite the author's own remembered story.
    /// </summary>
    internal static string? DirectoryOverride { get; set; }

    /// <summary>Application Support on macOS, the platform's local app-data directory elsewhere.</summary>
    private static string StatePath()
    {
        if (DirectoryOverride is { } overridden) return Path.Combine(overridden, FileName);
        return Path.Combine(RepoPaths.ApplicationData, FileName);
    }
}
