// The window's half of File ▸ New Import… and Edit ▸ Extract Selection to Import… (parity
// row 30, GH #288): each is one transaction (ADR-416 D3) that changes the importing file and
// creates the new one, which opens unsaved; undo takes both back.
//
// THE MACOS HEAD'S FLOW (SharpeeIDE/MainWindow.swift newImport, extractSelectionToImport;
// SharpeeIDE/Editor/ImportCommands.swift): both apply only while a `.story` or `.chord` file
// inside the open story's folder is active. New Import asks for a name, creates an empty
// `<name>.chord` — never over an existing file — inserts `import "<name>"` on its own line at
// the caret's line, and opens the fragment. Extract checks the selection before asking for a
// name, so a refusal comes first; then it moves the whole declarations the selection touches
// into the fragment and puts the import line in their place. A refused name re-asks.
//
// One difference: a refusal is reported in the Build tab's log, since this head has no
// alert sheet; the wording is the macOS head's.
//
// Public interface (internal, the route tests' seam): ImportCommandsApply, NewImportAsync,
// ExtractSelectionToImportAsync, NewImportNamedAsync, ExtractSelectionNamedAsync, LastImportRefusal.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia.Controls;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    /// <summary>The last refusal an import command reported, or null.</summary>
    internal ImportRefusal? LastImportRefusal { get; private set; }

    /// <summary>The active Chord source and its story's folder, or null when the commands do not apply.</summary>
    private (OpenDocument Document, string StoryDirectory)? ActiveChordSource()
    {
        if (_project is not { } project || _activeDocument < 0 || _activeDocument >= _documents.Count) return null;
        var document = _documents[_activeDocument];
        if (!(document.Path.EndsWith(".story", StringComparison.Ordinal) || document.Path.EndsWith(".chord", StringComparison.Ordinal)))
            return null;
        var folder = Path.GetFullPath(project.Folder) + Path.DirectorySeparatorChar;
        return Path.GetFullPath(document.Path).StartsWith(folder, StringComparison.Ordinal) ? (document, project.Folder) : null;
    }

    /// <summary>Whether the import commands apply right now.</summary>
    internal bool ImportCommandsApply => ActiveChordSource() is not null;

    /// <summary>File ▸ New Import…, set by InstallMenu.</summary>
    internal NativeMenuItem? NewImportItem { get; private set; }

    /// <summary>Edit ▸ Extract Selection to Import…, set by InstallMenu.</summary>
    internal NativeMenuItem? ExtractImportItem { get; private set; }

    /// <summary>Enables the two import items only while the commands apply — run as each menu opens.</summary>
    internal void RefreshImportItems()
    {
        var applies = ImportCommandsApply;
        if (NewImportItem is { } newImport) newImport.IsEnabled = applies;
        if (ExtractImportItem is { } extract) extract.IsEnabled = applies;
    }

    /// <summary>File ▸ New Import…: asks for a name (re-asking on a refused one), then makes the import.</summary>
    internal async Task NewImportAsync()
    {
        if (!ImportCommandsApply) return;
        if (await AskImportNameAsync("New Import",
                "Name the import. A folder path is fine — regions/harbor creates regions/harbor.chord.") is { } name)
            await NewImportNamedAsync(name);
    }

    /// <summary>Edit ▸ Extract Selection to Import…: checks the selection, asks for a name, then moves it.</summary>
    internal async Task ExtractSelectionToImportAsync()
    {
        if (ActiveChordSource() is not { } active) return;
        // Check before asking for a name, so a refusal comes first.
        if (ImportRefactor.Extraction(active.Document.Document.Text, Editor.SelectionStart, Editor.SelectionLength, "x", out var refusal) is null)
        {
            ReportImportRefusal(refusal!);
            return;
        }
        if (await AskImportNameAsync("Extract Selection to Import", "Name the import the selected declarations move into.") is { } name)
            await ExtractSelectionNamedAsync(name);
    }

    /// <summary>
    /// As one transaction, creates an empty <c>&lt;name&gt;.chord</c> and inserts its import line at the
    /// start of the caret's line in the active file; then shows the new file. Both are left
    /// unsaved. Nothing is changed when it is refused.
    /// </summary>
    /// <param name="name">A validated import name.</param>
    /// <returns>The new file's path, or null when refused.</returns>
    internal async Task<string?> NewImportNamedAsync(string name)
    {
        if (ActiveChordSource() is not { } active) return null;
        var text = active.Document.Document.Text;
        var caret = Math.Min(Editor.CaretOffset, text.Length);
        var line = active.Document.Document.GetLineByOffset(caret).Offset;
        return await ImportAsync($"new import {name}", active.Document.Path, text,
            new FixChange(line, 0, ImportRefactor.ImportLine(name) + "\n"),
            ImportRefactor.FragmentPath(name, active.StoryDirectory), string.Empty);
    }

    /// <summary>
    /// As one transaction, moves the whole declarations the selection touches into a new
    /// <c>&lt;name&gt;.chord</c> and puts the import line in their place; then shows the new file.
    /// Both are left unsaved. Nothing is changed when it is refused.
    /// </summary>
    /// <param name="name">A validated import name.</param>
    /// <returns>The new file's path, or null when refused.</returns>
    internal async Task<string?> ExtractSelectionNamedAsync(string name)
    {
        if (ActiveChordSource() is not { } active) return null;
        var text = active.Document.Document.Text;
        if (ImportRefactor.Extraction(text, Editor.SelectionStart, Editor.SelectionLength, name, out var refusal) is not { } extraction)
        {
            ReportImportRefusal(refusal!);
            return null;
        }
        return await ImportAsync($"extract to import {name}", active.Document.Path, text,
            new FixChange(extraction.Offset, extraction.Length, extraction.Replacement),
            ImportRefactor.FragmentPath(name, active.StoryDirectory), extraction.FragmentText);
    }

    /// <summary>Lands one import: the change to the importing file and the new file it imports.</summary>
    private async Task<string?> ImportAsync(string name, string importer, string text, FixChange change,
        string fragment, string contents)
    {
        if (_project is not { } project) return null;
        var transaction = OneFile(name, importer, text, new[] { change }) with
        {
            Creations = new[] { new SourceCreation(fragment, contents) },
        };
        if (FilesOf(project).Land(transaction) is TransactionResult.Refused refused)
        {
            ReportImportRefusal(new ImportRefusal(refused.Reason == "already exists"
                ? $"{Path.GetFileName(refused.File)} already exists in {Path.GetDirectoryName(refused.File)}."
                : $"{Path.GetFileName(refused.File)} {refused.Reason}, so nothing was changed."));
            return null;
        }
        LastImportRefusal = null;
        await OpenAsync(fragment);
        _log.Line($"import: {Path.GetFileName(fragment)} created, unsaved");
        return fragment;
    }

    private async Task<string?> AskImportNameAsync(string title, string prompt)
    {
        while (true)
        {
            var raw = await NameDialog.AskAsync(this, title, prompt, "regions/harbor");
            if (raw is null) return null;
            if (ImportRefactor.ValidatedName(raw, out var refusal) is { } name) return name;
            ReportImportRefusal(refusal!);
        }
    }

    private void ReportImportRefusal(ImportRefusal refusal)
    {
        LastImportRefusal = refusal;
        Report(refusal.Message);
    }
}
