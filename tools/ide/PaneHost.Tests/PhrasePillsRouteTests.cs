// The phrase pills and the card on the real window under headless Avalonia (issue 932): a
// pill at each name the compiler reports, pills that stay on their names while the author
// types, the card a click opens under the line, and its button to the text.
//
// STUB JUSTIFICATION (rule 13a): the pane door is RecordingPaneDoor, scaffolding for
// LoopbackPaneDoor and the web engine, which nothing here reaches. Everything it does reach is
// real: the AvaloniaEdit document, the pointer events the window is sent, the check while
// typing, and the vendored toolchain (SHARPEE_IDE_TOOLCHAIN) composing a scratch copy of
// test-stories/stationer.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using Avalonia;
using Avalonia.Controls;
using Avalonia.Headless;
using Avalonia.Input;
using Avalonia.Interactivity;
using AvaloniaEdit.Rendering;
using PaneHost.Editor;
using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class PhrasePillsRouteTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "pills-" + Guid.NewGuid().ToString("N"));

    public PhrasePillsRouteTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    /// <summary>A thing placed in a room the story does not have, so the check fails.</summary>
    private const string BrokenEdit = "\ncreate the jug\n  a thing\n  in the Nowhere\n";

    /// <summary>A scratch copy of the stationer story, the import that lies outside its folder included.</summary>
    private StoryProject Stationer()
    {
        var source = Path.Combine(RepoPaths.RepoRoot, "test-stories");
        var folder = Path.Combine(_scratch, "stationer");
        foreach (var file in Directory.GetFiles(Path.Combine(source, "stationer"), "*", SearchOption.AllDirectories))
        {
            var copy = Path.Combine(folder, Path.GetRelativePath(Path.Combine(source, "stationer"), file));
            Directory.CreateDirectory(Path.GetDirectoryName(copy)!);
            File.Copy(file, copy);
        }
        File.Copy(Path.Combine(source, "stationer-outside.chord"), Path.Combine(_scratch, "stationer-outside.chord"));
        return StoryProject.Resolve(Path.Combine(folder, "stationer.story"))!;
    }

    /// <summary>Opens the story in a window, with the vendored toolchain as the host, and runs the body.</summary>
    private Task WithStory(Func<ShellWindow, StoryProject, Task> body) => HeadlessShell.RunAsync(async () =>
    {
        var previous = HostServices.Current;
        HostServices.Current = new NativeHostServices(CapabilityPaths.ToolchainRoot);
        try
        {
            var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
            window.Show();
            window.UpdateLayout();
            window.EditCheckDelay = TimeSpan.FromMilliseconds(40);
            var project = Stationer();
            await window.OpenProjectAsync(project);
            await window.OpenAsync(project.StoryFile);
            window.UpdateLayout();
            await body(window, project);
        }
        finally { HostServices.Current = previous; }
    });

    // ── Where things are in the editor ──────────────────────────────────────

    /// <summary>The number of the first line that reads exactly <paramref name="text"/>, after <paramref name="after"/>.</summary>
    private static int LineOf(ShellWindow window, string text, int after = 0)
    {
        var document = window.Editor.Document;
        for (var n = after + 1; n <= document.LineCount; n++)
            if (document.GetText(document.GetLineByNumber(n)) == text) return n;
        throw new InvalidOperationException($"no line reads '{text}' after line {after}");
    }

    private static string NameUnder(ShellWindow window, PillSegment pill) =>
        window.Editor.Document.GetText(pill.StartOffset, pill.Length);

    private static int LineNumberOf(ShellWindow window, PillSegment pill) =>
        window.Editor.Document.GetLineByOffset(pill.StartOffset).LineNumber;

    private static PillSegment PillOn(ShellWindow window, int line, string name) =>
        Assert.Single(window.PillsInEditor, p => LineNumberOf(window, p) == line && NameUnder(window, p) == name);

    /// <summary>
    /// Scrolls a pill into view and clicks the middle of it once: a click away from the editor
    /// first, so that two pills scrolled to the same spot are not read as a double click.
    /// </summary>
    private static void Click(ShellWindow window, PillSegment pill)
    {
        ClickAt(window, window.VersionText.TranslatePoint(new Point(2, 2), window)!.Value);
        ClickPill(window, pill);
        Assert.True(window.PhraseCard.IsVisible, "the click opened no card");
    }

    /// <summary>Scrolls a pill into view and clicks the middle of it.</summary>
    private static void ClickPill(ShellWindow window, PillSegment pill)
    {
        window.Editor.ScrollToLine(LineNumberOf(window, pill));
        window.UpdateLayout();
        var view = window.Editor.TextArea.TextView;
        view.EnsureVisualLines();
        var rect = BackgroundGeometryBuilder.GetRectsForSegment(view, pill).First();
        ClickAt(window, view.TranslatePoint(rect.Center, window)!.Value);
    }

    private static void ClickAt(ShellWindow window, Point point)
    {
        window.MouseDown(point, MouseButton.Left);
        window.MouseUp(point, MouseButton.Left);
        window.UpdateLayout();
    }

    // ── A pill at each reported name ────────────────────────────────────────

    [Fact]
    public Task a_pill_stands_on_every_name_the_compiler_reports_in_each_file() => WithStory(async (window, project) =>
    {
        var book = window.Phrases!;
        var here = book.Sites.Where(s => s.Span.File is null).ToArray();
        Assert.Equal(here.Length, window.PillsInEditor.Count);
        foreach (var site in here)
        {
            var pill = PillOn(window, site.Span.Line, site.Name);
            Assert.Equal(site.Span.Column - 1, pill.StartOffset - window.Editor.Document.GetLineByNumber(site.Span.Line).Offset);
            Assert.Equal(site.IsDefinition, pill.Site.IsDefinition);
        }
        // Every written form, a use on a line and a marker are all among them.
        PillOn(window, LineOf(window, "  price-note:"), "price-note");
        PillOn(window, LineOf(window, "define phrase window-card, cycling"), "window-card");
        PillOn(window, LineOf(window, "  {window-card} A counter runs along one wall."), "window-card");
        PillOn(window, LineOf(window, "    phrase till-bell when the drawer is open"), "till-bell");

        await window.OpenAsync(Path.Combine(project.Folder, "back-shelf.chord"));
        window.UpdateLayout();
        var imported = book.Sites.Count(s => s.Span.File == "back-shelf.chord");
        Assert.True(imported > 0, "the imported file has no reported name");
        Assert.Equal(imported, window.PillsInEditor.Count);
    });

    // ── Pills that stay on their names ──────────────────────────────────────

    [Fact]
    public Task a_pill_moves_with_its_name_while_the_story_checks_clean() => WithStory(async (window, _) =>
    {
        var line = LineOf(window, "  {window-card} A counter runs along one wall.");
        var pill = PillOn(window, line, "window-card");
        var document = window.Editor.Document;

        document.Insert(0, "## A line above.\n");
        document.Insert(document.GetLineByNumber(line + 1).Offset + 2, "Here. ");
        Assert.Equal(line + 1, LineNumberOf(window, pill));
        Assert.Equal("window-card", NameUnder(window, pill));

        await window.EditCheckSettledAsync();

        // The clean check lays the pills again, where the name now is.
        Assert.Equal("window-card", NameUnder(window, PillOn(window, line + 1, "window-card")));
    });

    [Fact]
    public Task a_pill_stays_on_its_name_through_an_error_and_a_new_name_waits_for_a_clean_check() => WithStory(async (window, _) =>
    {
        var line = LineOf(window, "  {window-card} A counter runs along one wall.");
        var document = window.Editor.Document;
        var before = window.PillsInEditor.Count;

        document.Insert(document.TextLength, BrokenEdit);
        await window.EditCheckSettledAsync();
        Assert.True(window.IndexPane.Stale, "the edit was meant to break the story");

        document.Insert(0, "## A line above.\n");
        document.Insert(document.GetLineByNumber(line + 1).Offset + 2, "{till-note} ");
        await window.EditCheckSettledAsync();

        Assert.Equal("window-card", NameUnder(window, PillOn(window, line + 1, "window-card")));
        Assert.Equal(before, window.PillsInEditor.Count);
        Assert.DoesNotContain(window.PillsInEditor,
            p => LineNumberOf(window, p) == line + 1 && NameUnder(window, p) == "till-note");

        document.Remove(document.TextLength - BrokenEdit.Length, BrokenEdit.Length);
        await window.EditCheckSettledAsync();

        Assert.False(window.IndexPane.Stale);
        PillOn(window, line + 1, "till-note");
    });

    [Fact]
    public Task an_imported_file_with_unsaved_edits_keeps_its_pills_when_the_story_is_checked_again() => WithStory(async (window, project) =>
    {
        var fragment = Path.Combine(project.Folder, "back-shelf.chord");
        await window.OpenAsync(fragment);
        var names = window.PillsInEditor.Select(p => NameUnder(window, p)).ToArray();
        Assert.NotEmpty(names);
        // Unsaved: the compiler still reads this file as it is on disk, a line shorter.
        window.Editor.Document.Insert(0, "## An unsaved line.\n");

        await window.OpenAsync(project.StoryFile);
        window.Editor.Document.Insert(0, "## A line in the story.\n");
        await window.EditCheckSettledAsync();
        await window.OpenAsync(fragment);

        Assert.Equal(names, window.PillsInEditor.Select(p => NameUnder(window, p)).ToArray());
    });

    [Fact]
    public Task a_file_reloaded_from_disk_has_its_pills_again() => WithStory(async (window, project) =>
    {
        var fragment = Path.Combine(project.Folder, "back-shelf.chord");
        await window.OpenAsync(fragment);
        var names = window.PillsInEditor.Select(p => NameUnder(window, p)).ToArray();
        Assert.NotEmpty(names);

        // Something else rewrites the file with the same lines: the reload replaces the whole text.
        var changed = File.ReadAllText(fragment) + "\n## Written by something else.\n";
        File.WriteAllText(fragment, changed);
        for (var i = 0; i < 500 && window.Editor.Document.Text != changed; i++) await Task.Delay(10);
        Assert.Equal(changed, window.Editor.Document.Text);

        Assert.Equal(names, window.PillsInEditor.Select(p => NameUnder(window, p)).ToArray());
    });

    // ── The card ────────────────────────────────────────────────────────────

    [Fact]
    public Task a_click_opens_the_card_under_the_line_and_leaves_the_caret_there() => WithStory((window, _) =>
    {
        var line = LineOf(window, "    phrase late-hours");
        var pill = PillOn(window, line, "late-hours");
        Assert.False(window.PhraseCard.IsVisible);

        Click(window, pill);

        Assert.True(window.PhraseCard.IsVisible);
        Assert.Equal(
            new[] { "define phrase late-hours while the lamp is on", "The lamp says the shop is still open." },
            window.PhraseCard.Lines);
        Assert.Equal(line, window.Editor.TextArea.Caret.Line);
        Assert.InRange(window.Editor.CaretOffset, pill.StartOffset, pill.EndOffset);

        var view = window.Editor.TextArea.TextView;
        var visual = view.GetVisualLine(line)!;
        var top = view.TranslatePoint(new Point(0, visual.VisualTop - view.ScrollOffset.Y), window)!.Value.Y;
        var cardTop = window.PhraseCard.TranslatePoint(default, window)!.Value.Y;
        var covers = cardTop < top + visual.Height && cardTop + window.PhraseCard.Bounds.Height > top;
        Assert.False(covers, $"the card ({cardTop}, {window.PhraseCard.Bounds.Height} high) covers its line ({top}, {visual.Height} high)");
        return Task.CompletedTask;
    });

    [Fact]
    public Task the_card_shows_the_text_of_the_place_clicked() => WithStory((window, _) =>
    {
        // A trait's line prints the story-wide phrase, which two things have their own text for.
        Click(window, PillOn(window, LineOf(window, "    phrase price-note"), "price-note"));
        Assert.Contains("Prices are chalked by the door.", window.PhraseCard.Lines);
        Assert.Contains("Its own text on: price list, till", window.PhraseCard.Lines);

        // The same name on the price list's own line prints the price list's text.
        var reading = LineOf(window, "  on the player reading");
        Click(window, PillOn(window, LineOf(window, "    phrase price-note", reading), "price-note"));
        Assert.Contains("The list gives its own prices.", window.PhraseCard.Lines);
        Assert.Contains("price list's own text", window.PhraseCard.Lines);
        Assert.DoesNotContain("Prices are chalked by the door.", window.PhraseCard.Lines);

        // The phrasebook's entry shows its own.
        var book = LineOf(window, "define phrasebook counter-voice");
        Click(window, PillOn(window, LineOf(window, "  price-note:", book), "price-note"));
        Assert.Contains("The counter voice names a price.", window.PhraseCard.Lines);
        Assert.Contains("phrasebook counter-voice", window.PhraseCard.Lines);

        // A verbatim text keeps its lines.
        Click(window, PillOn(window, LineOf(window, "define phrase price-card, verbatim"), "price-card"));
        Assert.Contains(window.PhraseCard.Lines, l => l.Contains("Nibs     2d", StringComparison.Ordinal) && l.Contains('\n'));
        return Task.CompletedTask;
    });

    [Fact]
    public Task typing_or_clicking_elsewhere_closes_the_card() => WithStory((window, _) =>
    {
        var line = LineOf(window, "    phrase late-hours");

        Click(window, PillOn(window, line, "late-hours"));
        window.Editor.Document.Insert(window.Editor.CaretOffset, "x");
        Assert.False(window.PhraseCard.IsVisible);
        window.Editor.Document.UndoStack.Undo();

        // Another pill: the same spot again at once would be a double click.
        Click(window, PillOn(window, LineOf(window, "    phrase till-bell when the drawer is open"), "till-bell"));
        Assert.True(window.PhraseCard.IsVisible);
        ClickAt(window, window.VersionText.TranslatePoint(new Point(2, 2), window)!.Value);
        Assert.False(window.PhraseCard.IsVisible);
        return Task.CompletedTask;
    });

    [Fact]
    public Task a_double_click_selects_the_name_and_leaves_no_card() => WithStory((window, _) =>
    {
        var pill = PillOn(window, LineOf(window, "    phrase late-hours"), "late-hours");

        ClickPill(window, pill);
        ClickPill(window, pill);

        Assert.True(window.Editor.SelectionLength > 0, "the second click was not read as a double click");
        Assert.False(window.PhraseCard.IsVisible);
        return Task.CompletedTask;
    });

    [Fact]
    public Task scrolling_the_line_out_of_view_closes_the_card() => WithStory((window, _) =>
    {
        Click(window, PillOn(window, LineOf(window, "    phrase price-note"), "price-note"));
        Assert.True(window.PhraseCard.IsVisible);

        window.Editor.ScrollToLine(window.Editor.Document.LineCount);
        window.UpdateLayout();

        Assert.False(window.PhraseCard.IsVisible);
        return Task.CompletedTask;
    });

    [Fact]
    public Task go_to_the_text_puts_the_caret_on_the_definitions_line() => WithStory(async (window, _) =>
    {
        Click(window, PillOn(window, LineOf(window, "    phrase late-hours"), "late-hours"));
        var definition = LineOf(window, "define phrase late-hours while the lamp is on");

        Assert.Single(window.PhraseCard.GoButtons).RaiseEvent(new RoutedEventArgs(Button.ClickEvent));
        for (var i = 0; i < 200 && window.Editor.TextArea.Caret.Line != definition; i++) await Task.Delay(10);

        Assert.Equal(definition, window.Editor.TextArea.Caret.Line);
        Assert.False(window.PhraseCard.IsVisible);
    });
}
