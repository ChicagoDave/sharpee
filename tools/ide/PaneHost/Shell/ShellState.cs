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
// head keeps in its own per-user state for the same reason; and each story's open files, so
// switching stories swaps the editor's set rather than discarding it (#390).
//
// Public interface: ShellState — LastStoryFile, Recent, PlayAfterBuild, ReopenLastStory,
// Appearance, FontFamily, FontScale, PlayThemeChoice, Layout, OpenFilesOf, RememberOpenFiles, StoryOpenFiles.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Text.Json;
using System.Text.Json.Nodes;
using PaneHost.Hosting;

namespace PaneHost.Shell;

/// <summary>One story's remembered editor tabs: its open files in tab order and the active one.</summary>
/// <param name="Files">The open files that still exist, in tab order.</param>
/// <param name="Active">The active tab's index into <paramref name="Files"/>; 0 when there are none.</param>
public sealed record StoryOpenFiles(IReadOnlyList<string> Files, int Active)
{
    /// <summary>A story with nothing remembered.</summary>
    public static StoryOpenFiles None { get; } = new(Array.Empty<string>(), 0);
}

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
    /// Whether launch reopens the last story instead of stopping at the launch gate — the
    /// Settings window's "Reopen last story at launch". Off until the author turns it on, as
    /// in the macOS head (`ReopenLastStoryPreference`, David 2026-08-09).
    /// </summary>
    public static bool ReopenLastStory
    {
        get => ReadObject()?["reopenLastStory"] is JsonValue stored && stored.TryGetValue<bool>(out var on) && on;
        set => Update(json => json["reopenLastStory"] = value);
    }

    /// <summary>
    /// The View ▸ Appearance choice as stored ("system", "light", "dark"), or null when none
    /// was ever made. <see cref="AppearancePreference"/> owns what the values mean.
    /// </summary>
    public static string? Appearance
    {
        get => ReadString("appearance");
        set => WriteString("appearance", value);
    }

    /// <summary>The View ▸ Font family as stored, or null. <see cref="FontPreference"/> owns the values.</summary>
    public static string? FontFamily
    {
        get => ReadString("fontFamily");
        set => WriteString("fontFamily", value);
    }

    /// <summary>The View ▸ Font size as stored, or null. <see cref="FontPreference"/> owns the values.</summary>
    public static string? FontScale
    {
        get => ReadString("fontScale");
        set => WriteString("fontScale", value);
    }

    private static string? ReadString(string key) =>
        ReadObject()?[key] is JsonValue stored && stored.TryGetValue<string>(out var text) ? text : null;

    private static void WriteString(string key, string? value) =>
        Update(json =>
        {
            if (value is null) json.Remove(key);
            else json[key] = value;
        });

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

    /// <summary>
    /// The files <paramref name="storyFile"/>'s story had open when it was last left, in tab
    /// order, with the active tab — only the files that still exist, the active index clamped
    /// to them. Empty when the story was never remembered.
    /// </summary>
    /// <param name="storyFile">The story's `.story` path, the key it is remembered under.</param>
    public static StoryOpenFiles OpenFilesOf(string storyFile)
    {
        if (ReadObject()?["openFiles"]?[storyFile] is not JsonObject stored) return StoryOpenFiles.None;
        var all = stored["files"] is JsonArray files
            ? files.Select(node => node is JsonValue value && value.TryGetValue<string>(out var path) ? path : null).ToList()
            : new List<string?>();
        var active = stored["active"] is JsonValue a && a.TryGetValue<int>(out var index) ? index : 0;

        // Skipping a deleted file shifts the ones after it, so the active tab is found by
        // file, not by its old position.
        var activeFile = active >= 0 && active < all.Count ? all[active] : null;
        var surviving = all.OfType<string>().Where(File.Exists).ToList();
        var at = activeFile is null ? -1 : surviving.IndexOf(activeFile);
        return new StoryOpenFiles(surviving, at >= 0 ? at : Math.Max(0, Math.Min(active, surviving.Count - 1)));
    }

    /// <summary>Remembers <paramref name="storyFile"/>'s open files and active tab, replacing what was remembered.</summary>
    /// <param name="storyFile">The story's `.story` path.</param>
    /// <param name="files">The open files, in tab order.</param>
    /// <param name="active">The active tab's index into <paramref name="files"/>.</param>
    public static void RememberOpenFiles(string storyFile, IReadOnlyList<string> files, int active) =>
        Update(json =>
        {
            if (json["openFiles"] is not JsonObject all) json["openFiles"] = all = new JsonObject();
            all[storyFile] = new JsonObject
            {
                ["files"] = new JsonArray(files.Select(f => (JsonNode)f!).ToArray()),
                ["active"] = active,
            };
        });

    /// <summary>The entry 3.0.0 keeps its layout under. Not `layout`, which is 2.0.2's and is never read or written (ADR-411 D11).</summary>
    private const string LayoutKey = "windowLayout";

    /// <summary>
    /// The shell's remembered visual state — window frame, divide, the top group's fold and
    /// the work tab (<see cref="ShellLayout"/>) — or null when none was ever saved or the
    /// state file cannot be read. Setting it replaces what was stored and keeps every other
    /// key, a `layout` entry left by 2.0.2 among them.
    /// </summary>
    public static ShellLayout? Layout
    {
        get => ReadObject()?[LayoutKey] is JsonObject stored ? ShellLayout.FromJson(stored) : null;
        set => Update(json =>
        {
            if (value is null) json.Remove(LayoutKey);
            else json[LayoutKey] = value.ToJson();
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
