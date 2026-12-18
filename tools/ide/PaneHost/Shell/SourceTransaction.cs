// The shapes of a change Chord Ava makes for the author (ADR-416 D3, D7; issue 949): one
// named set of replacements, across however many source files, with the text each file had
// when it was worked out, any files it creates, and how landing it came out. StoryFiles is the only thing that
// lands one.
//
// Public interface: SourceChange, SourceCreation, SourceTransaction, TransactionResult, ISourceTabs.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using AvaloniaEdit.Document;

namespace PaneHost.Shell;

/// <summary>One replacement in one file. Offsets are UTF-16, as the editor's document is.</summary>
/// <param name="Path">The file.</param>
/// <param name="Offset">Where the replaced text begins.</param>
/// <param name="Length">How many characters are replaced.</param>
/// <param name="Text">What replaces them.</param>
internal sealed record SourceChange(string Path, int Offset, int Length, string Text);

/// <summary>Everything one action changes, with the text each file had when it was worked out.</summary>
/// <param name="Name">What the author did.</param>
/// <param name="Changes">The replacements; none may overlap another in the same file.</param>
/// <param name="ComputedAgainst">For each file changed, the text its changes were worked out against.</param>
internal sealed record SourceTransaction(
    string Name,
    IReadOnlyList<SourceChange> Changes,
    IReadOnlyDictionary<string, string> ComputedAgainst)
{
    /// <summary>The files this creates. None of them is named in <see cref="Changes"/>.</summary>
    public IReadOnlyList<SourceCreation> Creations { get; init; } = Array.Empty<SourceCreation>();
}

/// <summary>A file that does not exist yet, and the text it is created with.</summary>
/// <param name="Path">The new `.chord` file, in the story's folder or one under it.</param>
/// <param name="Text">Its whole text; may be empty.</param>
internal sealed record SourceCreation(string Path, string Text);

/// <summary>How landing, undoing or redoing came out.</summary>
internal abstract record TransactionResult
{
    /// <summary>It was done.</summary>
    /// <param name="Opened">The files that had to be opened for it.</param>
    internal sealed record Landed(IReadOnlyList<string> Opened) : TransactionResult
    {
        /// <summary>The transaction an undo or a redo moved; null for a landing, and when only typing moved.</summary>
        public SourceTransaction? Moved { get; init; }

        /// <summary>True when <see cref="Moved"/> was undone, false when it was redone.</summary>
        public bool Undone { get; init; }
    }

    /// <summary>Nothing was changed.</summary>
    /// <param name="File">The file that stopped it.</param>
    /// <param name="Reason">What is wrong with it, to follow the file's name.</param>
    internal sealed record Refused(string File, string Reason) : TransactionResult;
}

/// <summary>The open editor tabs, as landing a transaction needs them. Nothing here waits.</summary>
internal interface ISourceTabs
{
    /// <summary>The document of an open file, or null when it is not open.</summary>
    TextDocument? Document(string path);

    /// <summary>Opens a file in a tab behind the one in view.</summary>
    /// <exception cref="IOException">The file could not be read.</exception>
    TextDocument OpenBehind(string path);

    /// <summary>Takes the unsaved mark off a file whose text is what was last read or saved.</summary>
    void Settle(string path);

    /// <summary>The open files that have never been saved, so are not on disk yet.</summary>
    IReadOnlyList<string> NeverSaved();

    /// <summary>Opens an empty, unsaved tab for a file that does not exist yet; nothing is written.</summary>
    TextDocument OpenNew(string path);

    /// <summary>Closes a file's tab, if it has one, without saving it.</summary>
    void Discard(string path);
}
