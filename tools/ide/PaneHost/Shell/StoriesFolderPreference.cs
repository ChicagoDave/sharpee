// The author's choice of where new stories start (David, 2026-12-15: "the default root
// folder for stories should be a setting"). The Create Story sheet roots its location here,
// so an author who keeps stories in one folder does not pick it again for every story.
// Documents until the author chooses, as before the setting existed. Persisted in the
// shell's state file.
//
// THE SETTING MEANS WHAT IT SAYS. A chosen folder that is missing when a story is created is
// not swapped for Documents behind the author's back: the scaffold creates what is missing,
// and a folder that cannot be made (a drive that is not connected) is refused in the sheet's
// own notice, by its path.
//
// A PICK IN THE CREATE STORY SHEET IS NOT THIS SETTING. Choose… there places one story; only
// the Settings window changes where the next sheet starts.
//
// Public interface: StoriesFolderPreference (Folder, Chosen, Choose, UseDocuments).
// Owner context: tools/ide — the Avalonia desktop head's shell.

namespace PaneHost.Shell;

/// <summary>The stored new-stories folder and the one place its fallback is decided.</summary>
public static class StoriesFolderPreference
{
    /// <summary>
    /// The folder the author chose, or null when none is chosen. A stored value that is not
    /// an absolute path (a hand-edited state file) reads as none.
    /// </summary>
    public static string? Chosen
    {
        get
        {
            var stored = ShellState.StoriesFolder;
            return !string.IsNullOrWhiteSpace(stored) && Path.IsPathFullyQualified(stored) ? stored : null;
        }
    }

    /// <summary>
    /// Where a new story starts: <see cref="Chosen"/>, else the Documents folder
    /// (<see cref="StoryHome.DefaultRoot"/>). Not created here.
    /// </summary>
    public static string Folder => Chosen ?? StoryHome.DefaultRoot;

    /// <summary>Stores <paramref name="folder"/> as where new stories start, keeping every other setting.</summary>
    /// <param name="folder">An absolute path; a trailing separator is dropped.</param>
    /// <exception cref="ArgumentException">
    /// <paramref name="folder"/> is blank or not an absolute path. Nothing is stored.
    /// </exception>
    public static void Choose(string folder)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(folder);
        if (!Path.IsPathFullyQualified(folder))
            throw new ArgumentException($"the stories folder must be an absolute path, not “{folder}”", nameof(folder));
        ShellState.StoriesFolder = Path.TrimEndingDirectorySeparator(Path.GetFullPath(folder));
    }

    /// <summary>Forgets the chosen folder, so new stories start in Documents again.</summary>
    public static void UseDocuments() => ShellState.StoriesFolder = null;
}
