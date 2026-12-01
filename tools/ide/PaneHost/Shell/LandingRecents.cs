// The story list the landing page offers (parity row 11): the recent stories, with the last
// session's story guaranteed a place in it. Pure list logic, a port of LandingRecents.swift:
// ShellState owns persistence, LandingPage owns presentation.
//
// THIS HEAD REMEMBERS `.story` FILES, the macOS head project folders. An entry here is a
// `.story` path; the page shows its folder, which is what the macOS head's row shows.
//
// Public interface: LandingRecents.Entries, LandingRecents.DisplayCount.
// Owner context: tools/ide — the Avalonia desktop head's shell.

namespace PaneHost.Shell;

/// <summary>Composes the landing page's list from what the shell remembers.</summary>
public static class LandingRecents
{
    /// <summary>
    /// How many entries the landing page shows. File ▸ Open Recent keeps more; what the page
    /// displays is a presentation choice and does not have to equal the store's cap.
    /// </summary>
    public const int DisplayCount = 5;

    /// <summary>The stories the landing page lists, newest first.</summary>
    /// <param name="recents">The remembered `.story` paths, newest first.</param>
    /// <param name="lastStory">
    /// The story the previous session had open. Normally already the head of
    /// <paramref name="recents"/>; passed separately so that a cleared recent list cannot
    /// leave the page having forgotten what the author was working on.
    /// </param>
    /// <param name="limit">How many to return.</param>
    /// <returns>
    /// Stories that still resolve, deduplicated, capped at <paramref name="limit"/>. Empty
    /// when there is nothing to offer, which is a fresh install.
    /// </returns>
    public static IReadOnlyList<string> Entries(IReadOnlyList<string> recents, string? lastStory, int limit = DisplayCount)
    {
        ArgumentNullException.ThrowIfNull(recents);

        var ordered = new List<string>(recents);
        if (lastStory is not null && !recents.Any(path => Same(path, lastStory))) ordered.Insert(0, lastStory);

        var result = new List<string>();
        foreach (var path in ordered)
        {
            if (result.Count >= limit) break;
            if (result.Any(kept => Same(kept, path))) continue;
            // A story that was deleted, or a folder that stopped holding one, is dropped
            // here and never offered: it would only fail when the author picked it.
            if (StoryProject.Resolve(path) is null) continue;
            result.Add(path);
        }
        return result;
    }

    private static bool Same(string a, string b) =>
        string.Equals(Path.GetFullPath(a), Path.GetFullPath(b), StringComparison.Ordinal);
}
