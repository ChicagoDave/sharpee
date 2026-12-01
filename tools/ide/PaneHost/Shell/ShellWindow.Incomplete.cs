// The window's half of the World tab's Incomplete view: loading its analysis, applying a
// card's offers to the story through the editor, and taking a card to its source.
//
// Ported from MainWindow.swift's `applyWorldOffer` and `resolve(_:in:)`. An offer is
// computed against the BUFFER and anchored to text rather than to the analysis's line
// numbers — the analysis describes the story as it was built, and the buffer moves the
// moment the author types — and it lands as one undoable edit the author saves when they
// choose. Nothing writes the file behind them.
//
// #845, carried into this head: a declared scenery thing is written `singular` (Chord
// 4.2.0), and on an ending the language cannot work a plural out for (`roof`), compose
// refuses that and attaches the `of` form as a fix (ADR-409 D7.2). Declaring therefore
// checks the buffer straight away and applies the fix sited in the block it just wrote, so
// the author is never left holding a declaration that does not compile. The head works no
// word out itself: the form is the language's, through compose.
//
// Public interface: none beyond ShellWindow's; the route methods are internal for tests.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using PaneHost.Hosting;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    /// <summary>Connects the Incomplete view's requests to the editor.</summary>
    private void WireIncomplete()
    {
        WorldIncomplete.RevealDestination = RevealWorldDestinationAsync;
        WorldIncomplete.ApplyOffer = ApplyWorldOfferAsync;
    }

    /// <summary>
    /// Points the Incomplete view at one world index. A document this head cannot read leaves
    /// the view saying so, and the reason goes to the log.
    /// </summary>
    /// <param name="worldIndexPath">The JSON `sharpee world-index` wrote.</param>
    private void LoadIncomplete(string worldIndexPath)
    {
        try
        {
            var document = WorldIndexDocument.Read(File.ReadAllText(worldIndexPath));
            WorldIncomplete.Show(document, _project?.StoryFile);
            var counts = document.Incomplete.Counts;
            _log.Line($"world incomplete: {counts.MissingWord} missing word, {counts.Ambiguous} ambiguous, "
                      + $"{counts.NoObject} no object, {counts.Undescribed} undescribed; "
                      + $"{WorldIncomplete.Ignores.Ignored.Count} dismissed");
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException or System.Text.Json.JsonException)
        {
            WorldIncomplete.ShowEmpty();
            _log.Line($"world incomplete unavailable: {ex.GetType().Name}: {ex.Message}");
        }
    }

    /// <summary>
    /// Applies what a card offered to the open story's buffer, as one undoable edit, and puts
    /// the caret where it landed. A declaration is followed by the compose check and the fix
    /// it supplies for the new block (#845).
    /// </summary>
    /// <param name="action">The offer the author accepted.</param>
    /// <param name="row">The card it came from.</param>
    /// <returns>The 1-based line the edit landed on; null when there was nothing to apply.</returns>
    internal async Task<int?> ApplyWorldOfferAsync(WorldCandidateAction action, WorldCandidateRow row)
    {
        if (_project is not { } project) return null;
        var story = project.StoryFile;
        await OpenAsync(story);
        if (_documents.FirstOrDefault(d => string.Equals(d.Path, story, StringComparison.Ordinal)) is not { } open)
            return null;

        var source = open.Document.Text;
        var edit = action.Offer switch
        {
            WorldCandidateOffer.AddWord when action.Word is { } word && row.TargetName is { } name =>
                WorldSourceEdit.AddingWord(word, name, source),
            WorldCandidateOffer.DefineScenery when row.Phrase is { } phrase =>
                WorldSourceEdit.DefiningScenery(phrase, row.Room, source),
            WorldCandidateOffer.WriteDescription when row.TargetName is { } described =>
                WorldSourceEdit.OpeningDescription(described, source),
            _ => null,
        };
        if (edit is null)
        {
            Report($"world: nothing to change for “{row.Phrase}” — the story already answers it, "
                   + "or its declaration is not in the open story.");
            return null;
        }

        open.Document.Replace(edit.Offset, edit.Length, edit.Text);
        Report($"world: {edit.Summary} — {Path.GetFileName(story)}:{edit.Line}");
        if (action.Offer == WorldCandidateOffer.DefineScenery) await TakeDeclarationFixAsync(story, edit);
        await RevealAsync(new IndexSpan(null, edit.Line, 1));
        return edit.Line;
    }

    /// <summary>
    /// Checks the buffer after a declaration and applies the fix compose attached inside the
    /// block just written — the `of` form a bare `singular` needs on an unsafe ending (#845).
    /// A declaration compose accepts as written has no such fix, and nothing more happens.
    /// </summary>
    /// <param name="story">The story file the declaration went into.</param>
    /// <param name="edit">The declaration's edit, for the lines it occupies.</param>
    private async Task TakeDeclarationFixAsync(string story, WorldSourceEdit edit)
    {
        await ComposeAsync();
        if (WorldSourceEdit.DeclarationFix(CurrentFixes(), edit, story) is not { } record) return;
        Report($"world: the declaration needs the language's form — {record.Fix!.Label}");
        await ApplyFixAsync(record);
    }

    /// <summary>
    /// Takes the editor to where a card points: the matched thing's declaration, or the
    /// phrase inside its passage — read from the story on disk, which is what the analysis
    /// read — falling back to the passage's first line, then to a bare line.
    /// </summary>
    /// <param name="destination">Where the card can take the reader.</param>
    internal async Task RevealWorldDestinationAsync(WorldFindingDestination destination)
    {
        if (_project is not { } project) return;
        var span = ResolveWorldDestination(destination, File.Exists(project.StoryFile)
            ? await File.ReadAllTextAsync(project.StoryFile)
            : "");
        if (span is null) return;

        await OpenAsync(project.StoryFile);
        var document = Editor.Document;
        var line = Math.Clamp(span.Line, 1, document.LineCount);
        var endLine = Math.Clamp(span.EndLine, line, document.LineCount);
        var start = document.GetLineByNumber(line);
        var end = document.GetLineByNumber(endLine);
        var from = start.Offset + Math.Clamp(span.Column - 1, 0, start.Length);
        var to = end.Offset + Math.Clamp(span.EndColumn - 1, 0, end.Length);
        Editor.CaretOffset = from;
        if (to > from) Editor.Select(from, to - from);
        Editor.ScrollToLine(line);
        Editor.Focus();
        _log.Line($"world: revealed {Path.GetFileName(project.StoryFile)}:{line}:{span.Column}"
                  + (to > from ? $" +{to - from}" : ""));
    }

    /// <summary>
    /// The `--app-exit-state` Incomplete states. It logs the view's class counts beside the
    /// document's own `.incomplete.counts`, and whether a dismissal from the previous launch
    /// is still there; a phrase that is not dismissed yet is dismissed and left, for the next
    /// launch to find. It reveals a phrase, then applies the first missing-word card's fix and
    /// checks, and declares the first placeable no-object phrase (taking any fix compose
    /// supplies) and checks. The buffer is put back to its original text, and the file is never saved.
    /// </summary>
    /// <param name="project">The story the run opened and built.</param>
    private async Task ProbeIncompleteAsync(StoryProject project)
    {
        var view = WorldIncomplete;
        if (view.Document is not { } document)
        {
            _log.Line("  incomplete: no analysis loaded");
            return;
        }

        WorldTabs.ActiveIndex = 2;
        ShowWorldSubPane(2);
        var counts = document.Incomplete.Counts;
        var path = Path.Combine(RepoPaths.DevOut, project.Id + ".world-index.json");
        var wire = System.Text.Json.Nodes.JsonNode.Parse(await File.ReadAllTextAsync(path))?["incomplete"]?["counts"];
        var wireCounts = $"{wire?["missingWord"]}/{wire?["ambiguous"]}/{wire?["noObject"]}/{wire?["undescribed"]}";
        var viewCounts = string.Join("/", Enum.GetValues<WorldFindingClass>()
            .Select(c => WorldCandidates.Rows(document, c).Count));
        _log.Line($"  incomplete counts: view {viewCounts}, document .incomplete.counts {wireCounts} "
                  + $"— equal={viewCounts == wireCounts}; tabs: {string.Join(" | ", view.ClassTitles)}; "
                  + $"world strip: {WorldTabs.Tabs[2]}");
        foreach (var findingClass in Enum.GetValues<WorldFindingClass>())
        {
            view.SelectClass(findingClass);
            _log.Line($"  incomplete {findingClass}: {string.Join(" | ", view.BandTitles)}");
        }

        // A dismissal must outlive the window: the first no-object phrase, dismissed once and left.
        var noObjects = WorldCandidates.Rows(document, WorldFindingClass.NoObject);
        if (noObjects.FirstOrDefault()?.Phrase is { } dismissedPhrase)
        {
            var list = WorldIgnoreStore.ListPath(project.StoryFile);
            var present = view.Ignores.Contains(dismissedPhrase);
            _log.Line($"  incomplete dismissal at launch: “{dismissedPhrase}” dismissed={present}, "
                      + $"{Path.GetFileName(list)} present={File.Exists(list)}");
            if (!present)
            {
                await view.PerformAsync(WorldCandidateOffer.Ignore, noObjects[0]);
                _log.Line($"  incomplete dismissed “{dismissedPhrase}” — {Path.GetFileName(list)} present={File.Exists(list)}; "
                          + "left for the next launch");
            }
        }

        // The reveal first: a destination is resolved against the file the analysis read, so
        // it is checked before any offer moves the buffer away from it.
        if (noObjects.FirstOrDefault(r => r.Passage is not null) is { } shown)
        {
            await view.PerformAsync(WorldCandidateOffer.ShowPhrase, shown);
            _log.Line($"  incomplete reveal: “{shown.Phrase}” → selected \"{Editor.SelectedText}\" "
                      + $"at line {Editor.Document.GetLineByOffset(Editor.SelectionStart).LineNumber}");
        }

        var storyFile = project.StoryFile;
        await OpenAsync(storyFile);
        var before = Editor.Document.Text;

        if (WorldCandidates.Rows(document, WorldFindingClass.MissingWord).FirstOrDefault(r => r.UnknownWords.Count > 0) is { } card)
        {
            var word = card.UnknownWords[0];
            await view.PerformAsync(WorldCandidateAction.AddWord(word), card);
            var line = Editor.Document.GetLineByNumber(Editor.Document.GetLineByOffset(Editor.CaretOffset).LineNumber);
            await ComposeAsync();
            _log.Line($"  incomplete fix: “{card.Phrase}” + {word} → line {line.LineNumber}: "
                      + $"\"{Editor.Document.GetText(line)}\"; check: {BuildPill.Text}");
        }

        if (noObjects.FirstOrDefault(r => r.Room?.Room is not null && !view.Ignores.Contains(r.Phrase)) is { } thing)
        {
            view.SelectClass(WorldFindingClass.NoObject);
            view.SelectBand(thing.Band);
            view.SelectShowing(WorldShowing.Remaining);
            await view.PerformAsync(WorldCandidateOffer.DefineScenery, thing);
            var declared = view.ListedRows.FirstOrDefault(r => r.Phrase == thing.Phrase && r.NeedsDescription);
            var block = declared?.Line is { } at
                ? string.Join(" / ", Enumerable.Range(at, 3).Where(n => n <= Editor.Document.LineCount)
                    .Select(n => Editor.Document.GetText(Editor.Document.GetLineByNumber(n)).Trim()))
                : "not declared";
            _log.Line($"  incomplete declare: “{thing.Phrase}” → {block}; check: {BuildPill.Text}; "
                      + $"card now: {declared?.Title ?? "unchanged"}");
        }

        Editor.Document.Text = before;
        _log.Line($"  incomplete: buffer restored; file unchanged={string.Equals(before, await File.ReadAllTextAsync(storyFile), StringComparison.Ordinal)}");
    }

    /// <summary>A destination as a span in the story's source, or null when it names nowhere.</summary>
    /// <param name="destination">Where the card can take the reader.</param>
    /// <param name="source">The story's text as the analysis read it.</param>
    internal static WorldSourceSpan? ResolveWorldDestination(WorldFindingDestination destination, string source)
    {
        if (destination.AtDeclaration)
            return destination.Declaration is { } declaration
                ? new WorldSourceSpan(declaration.Line, declaration.Column, declaration.Line, declaration.Column)
                : null;
        if (destination.Passage is { } passage)
            return destination.Phrase is { } phrase && WorldPhraseLocator.Locate(phrase, source, passage) is { } located
                ? located
                : new WorldSourceSpan(passage.Line, 1, passage.Line, 1);
        return destination.Line is { } line ? new WorldSourceSpan(line, 1, line, 1) : null;
    }
}
