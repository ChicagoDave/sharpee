// The open story's source files as Chord Ava holds them (ADR-416 D1, D2, D7; issue 949): the
// story file and every `.chord` file in its folder and the folders under it, each with what is
// on disk and what is open.
//
// A file a transaction has created and nobody has saved is open and not on disk; it is in the
// maps too, with no disk text.
//
// Both maps are read from the open documents, which already hold each file's text and the
// text last read or saved, so nothing is kept twice. A file that is not open has no text
// here: it is read from disk by whoever needs it (D8), and nothing watches it. The list of
// files is the folder as it stands each time it is read, by the walk the build identity uses;
// a file imported from outside the folder is not in it.
//
// Landing, undoing and redoing transactions on these files is in StoryFiles.Transactions.cs.
//
// Public interface: SourceFile, StoryFiles (StoryFile, Folder, Read, Holds).
// Owner context: tools/ide — the Avalonia desktop head's shell.

namespace PaneHost.Shell;

/// <summary>One source file of the open story, as the two maps hold it.</summary>
/// <param name="Path">The file's full path.</param>
/// <param name="DiskText">For an open file, what Chord Ava last read or saved; null for a file not open, or never saved.</param>
/// <param name="OpenText">The editor's text; null when the file is not open.</param>
public sealed record SourceFile(string Path, string? DiskText, string? OpenText)
{
    /// <summary>Whether the file is open with text that is not what was last read or saved.</summary>
    public bool Unsaved => OpenText is not null && !string.Equals(OpenText, DiskText, StringComparison.Ordinal);
}

/// <summary>The maps of one open story's source files.</summary>
public sealed partial class StoryFiles
{
    private readonly Func<string, (string? DiskText, string OpenText)?> _open;
    private readonly ISourceTabs? _tabs;
    private HashSet<string> _paths = new(StringComparer.Ordinal);

    /// <param name="storyFile">The story's `.story` file.</param>
    /// <param name="open">What an open document holds for a full path: the text last read or saved, and the editor's; null when the file is not open.</param>
    public StoryFiles(string storyFile, Func<string, (string? DiskText, string OpenText)?> open)
        : this(storyFile, open, null)
    {
    }

    /// <param name="tabs">The editor tabs transactions land in; null for maps that are only read.</param>
    internal StoryFiles(string storyFile, Func<string, (string? DiskText, string OpenText)?> open, ISourceTabs? tabs)
    {
        _tabs = tabs;
        ArgumentException.ThrowIfNullOrEmpty(storyFile);
        ArgumentNullException.ThrowIfNull(open);
        StoryFile = System.IO.Path.GetFullPath(storyFile);
        Folder = System.IO.Path.GetDirectoryName(StoryFile)!;
        _open = open;
    }

    /// <summary>The story's `.story` file, full path.</summary>
    public string StoryFile { get; }

    /// <summary>The story's folder.</summary>
    public string Folder { get; }

    /// <summary>Reads the list of files again and returns each with what the maps hold for it.</summary>
    /// <returns>The story file first, then every `.chord` file in the folder, never-saved ones included, in path order.</returns>
    /// <exception cref="IOException">The folder could not be walked.</exception>
    /// <exception cref="UnauthorizedAccessException">A folder under the story's could not be read.</exception>
    public IReadOnlyList<SourceFile> Read()
    {
        var root = Folder + System.IO.Path.DirectorySeparatorChar;
        var paths = new List<string> { StoryFile };
        paths.AddRange(TestingSession.SourceFiles(root)
            .Where(path => path.EndsWith(".chord", StringComparison.Ordinal))
            .Union((_tabs?.NeverSaved() ?? Array.Empty<string>()).Where(CanHold), StringComparer.Ordinal)
            .OrderBy(path => path[root.Length..], StringComparer.Ordinal));
        _paths = new HashSet<string>(paths, StringComparer.Ordinal);
        return paths.Select(path => _open(path) is { } held
            ? new SourceFile(path, held.DiskText, held.OpenText)
            : new SourceFile(path, null, null)).ToList();
    }

    /// <summary>Whether a `.chord` file at <paramref name="path"/> would be one of the story's, on disk or not.</summary>
    private bool CanHold(string path) =>
        path.StartsWith(Folder + System.IO.Path.DirectorySeparatorChar, StringComparison.Ordinal)
        && path.EndsWith(".chord", StringComparison.Ordinal)
        && TestingSession.IsWalked(path[(Folder.Length + 1)..]);

    /// <summary>
    /// Whether <paramref name="path"/> is one of the story's source files. A file the last
    /// reading did not have is looked for again, so one just added is found.
    /// </summary>
    /// <param name="path">A file's path.</param>
    public bool Holds(string path)
    {
        var full = System.IO.Path.GetFullPath(path);
        if (_paths.Contains(full)) return true;
        if (!full.StartsWith(Folder + System.IO.Path.DirectorySeparatorChar, StringComparison.Ordinal)) return false;
        Read();
        return _paths.Contains(full);
    }
}
