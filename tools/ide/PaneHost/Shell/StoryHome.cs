// Where new stories go by default (parity row 12): `~/Documents/<Story Title>/`, with no
// app-owned parent folder, because an author keeps stories wherever source control wants
// them and the location is an editable field. A port of StoryHome.swift. Computation and the
// occupancy check only: creating the folder is StoryScaffold.Create's job, so there is one
// writer of story folders.
//
// Public interface: StoryHome.DefaultRoot, ProjectDirectory, ResolveNewProjectDirectory
// (by title, by directory), StoryAlreadyExistsException.
// Owner context: tools/ide — the Avalonia desktop head's shell.

namespace PaneHost.Shell;

/// <summary>
/// The refusal raised before any story folder is written: the target is already occupied.
/// The message carries the full path, because the author may not have chosen this location
/// themselves and the folder's name alone would not tell them where the collision is.
/// </summary>
public sealed class StoryAlreadyExistsException : Exception
{
    /// <summary>The occupied folder.</summary>
    public string Directory { get; }

    /// <summary>What the author can do about it.</summary>
    public string RecoverySuggestion => "Choose a different title, or open the existing story.";

    /// <summary>Builds the refusal for an occupied folder.</summary>
    /// <param name="directory">The folder that already holds something.</param>
    public StoryAlreadyExistsException(string directory) : base($"A story already exists at {directory}.") =>
        Directory = directory;
}

/// <summary>Computes where a new story lands and whether that folder is free.</summary>
public static class StoryHome
{
    /// <summary>
    /// Where a new story lands unless the author says otherwise: the Documents folder. Not
    /// created here; the first story written into it creates what is missing.
    /// </summary>
    public static string DefaultRoot
    {
        get
        {
            var documents = Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments);
            return documents.Length > 0
                ? documents
                : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), "Documents");
        }
    }

    /// <summary>The folder a story with <paramref name="title"/> would occupy under <paramref name="root"/>.</summary>
    /// <param name="title">The author-entered story title.</param>
    /// <param name="root">The root; null for <see cref="DefaultRoot"/>.</param>
    /// <returns>`&lt;root&gt;/&lt;folder name&gt;`, named by <see cref="StoryLocationMirror.FolderName"/>.</returns>
    public static string ProjectDirectory(string title, string? root = null) =>
        Path.Combine(root ?? DefaultRoot, StoryLocationMirror.FolderName(title));

    /// <summary>The folder a new story with <paramref name="title"/> may be scaffolded into.</summary>
    /// <param name="title">The author-entered story title.</param>
    /// <param name="root">The root; null for <see cref="DefaultRoot"/>.</param>
    /// <returns>The folder, when it is free to use.</returns>
    /// <exception cref="StoryAlreadyExistsException">The folder already holds a non-hidden entry. Nothing is created or changed.</exception>
    public static string ResolveNewProjectDirectory(string title, string? root) =>
        ResolveNewProjectDirectory(ProjectDirectory(title, root));

    /// <summary>
    /// The occupancy check for a folder the author named themselves, the Create Story
    /// sheet's location field.
    /// </summary>
    /// <param name="directory">The folder the story would be written into.</param>
    /// <returns><paramref name="directory"/>, when it is free to use.</returns>
    /// <exception cref="StoryAlreadyExistsException">
    /// It already holds a non-hidden entry. Hidden-only contents are not a collision, so a
    /// stray `.DS_Store` never blocks a new story.
    /// </exception>
    public static string ResolveNewProjectDirectory(string directory)
    {
        if (IsOccupied(directory)) throw new StoryAlreadyExistsException(directory);
        return directory;
    }

    /// <summary>True when <paramref name="directory"/> exists and holds anything not hidden.</summary>
    /// <param name="directory">The folder to look in.</param>
    internal static bool IsOccupied(string directory) =>
        Directory.Exists(directory)
        && Directory.EnumerateFileSystemEntries(directory).Any(entry => !Path.GetFileName(entry).StartsWith('.'));
}
