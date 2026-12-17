// The Phrases grid and the card's editing on the real window under headless Avalonia
// (issue 932; ADR-415 D5 and D6): the tab and the window with the source in view, the counts,
// a text kept by ENTER or "Keep", SHIFT-ENTER's line break, a phrase added, a change to a
// phrase written in an imported file, and one undo taking each back.
//
// STUB JUSTIFICATION (rule 13a): the pane door is RecordingPaneDoor, scaffolding for
// LoopbackPaneDoor and the web engine, which nothing here reaches. Everything it does reach is
// real: the AvaloniaEdit documents and their histories, the keys and pointer events the
// window is sent, the check while typing, and the vendored toolchain (SHARPEE_IDE_TOOLCHAIN)
// composing a scratch copy of test-stories/stationer.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using Avalonia;
using Avalonia.Controls;
using Avalonia.Controls.Platform;
using Avalonia.Headless;
using Avalonia.Input;
using Avalonia.Interactivity;
using AvaloniaEdit.Rendering;
using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class PhraseGridRouteTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "grid-" + Guid.NewGuid().ToString("N"));

    public PhraseGridRouteTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    /// <summary>The window with the story open and the Phrases tab showing.</summary>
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
            var project = StationerCopy.Into(_scratch);
            await window.OpenProjectAsync(project);
            await window.OpenAsync(project.StoryFile);
            window.RightTabs.ActiveIndex = (int)ShellWindow.RightTab.Phrases;
            await window.ShowRightTabAsync(ShellWindow.RightTab.Phrases);
            window.UpdateLayout();
            await body(window, project);
            window.PhrasesDialog?.Close();
        }
        finally { HostServices.Current = previous; }
    });

    // ── Driving the grid ────────────────────────────────────────────────────

    private static PhraseGridLine Line(ShellWindow window, string key) =>
        window.PhrasesPane.Lines.Single(line => line.Row.Key == key);

    private static void Press(Window window, RawInputModifiers modifiers = RawInputModifiers.None)
    {
        window.KeyPress(Key.Enter, modifiers, PhysicalKey.Enter, "\r");
        window.KeyRelease(Key.Enter, modifiers, PhysicalKey.Enter, "\r");
    }

    private static void Push(Button button) => button.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));

    /// <summary>Waits for a change to reach the story and for the check that follows it.</summary>
    private static async Task Until(ShellWindow window, Func<bool> holds, string what)
    {
        for (var i = 0; i < 1000 && !holds(); i++) await Task.Delay(10);
        Assert.True(holds(), what);
        await window.EditCheckSettledAsync();
        window.UpdateLayout();
    }

    private static string Text(ShellWindow window, string file) => window.CurrentText(file) ?? File.ReadAllText(file);

    /// <summary>Types a new text in a phrase's box and presses "Keep", then waits for the story.</summary>
    private static async Task Keep(ShellWindow window, string key, string typed)
    {
        var line = Line(window, key);
        line.Box!.Text = typed;
        // TextChanged is posted, so the button shows on the next turn of the dispatcher.
        for (var i = 0; i < 200 && !line.Keep!.IsVisible; i++) await Task.Delay(10);
        Assert.True(line.Keep!.IsVisible, "a typed text shows no Keep button");
        Push(line.Keep);
        await Until(window, () => window.PhrasesPane.Lines.Any(l => l.Row.Key == key && l.Row.Texts[0] == typed),
            $"{key} never read “{typed}”");
    }

    private static async Task Add(ShellWindow window, string name, string typed, string expected)
    {
        window.PhrasesPane.NewName.Text = name;
        window.PhrasesPane.NewText.Text = typed;
        Push(window.PhrasesPane.AddButton);
        await Until(window, () => window.PhrasesPane.Lines.Any(l => l.Row.Key == expected), $"{expected} was never listed");
    }

    // ── Where the grid is ───────────────────────────────────────────────────

    [Fact]
    public Task the_tab_shows_the_grid_with_the_source_still_in_view() => WithStory((window, _) =>
    {
        Assert.True(window.PhrasesPane.IsEffectivelyVisible);
        Assert.True(window.Editor.IsEffectivelyVisible);
        Assert.True(window.Editor.Bounds.Width > 0);
        Assert.Equal((int)ShellWindow.RightTab.World + 1, (int)ShellWindow.RightTab.Phrases);
        return Task.CompletedTask;
    });

    [Fact]
    public Task the_view_menu_opens_the_grid_in_a_window_over_the_right_column() => WithStory((window, _) =>
    {
        var item = NativeMenu.GetMenu(window)!.Items.OfType<NativeMenuItem>().Single(i => i.Header == "View")
            .Menu!.Items.OfType<NativeMenuItem>().Single(i => i.Header == "Phrases…");
        Assert.Null(item.Gesture);

        ((INativeMenuItemExporterEventsImplBridge)item).RaiseClicked();

        var dialog = Assert.IsType<PhrasesWindow>(window.PhrasesDialog);
        Assert.True(dialog.IsVisible);
        Assert.True(window.Editor.IsEffectivelyVisible);
        // Over the right column: it starts where the column does, to the right of the source.
        Assert.Equal(window.RightColumn.PointToScreen(new Point(0, 0)), dialog.Position);
        Assert.Equal(window.PhrasesPane.Lines.Select(l => l.Row.Key), dialog.Phrases.Lines.Select(l => l.Row.Key));
        dialog.Close();
        Assert.Null(window.PhrasesDialog);
        return Task.CompletedTask;
    });

    // ── What it lists ───────────────────────────────────────────────────────

    [Fact]
    public Task each_row_counts_the_places_that_print_it() => WithStory((window, _) =>
    {
        foreach (var (key, count) in new[]
                 {
                     ("till-bell", 6), ("unused-note", 0), ("need-stamp", 3), ("price-note", 1),
                     // A rank's, a hunger band's, a channel's return and a record's member.
                     ("rank-clerk", 1), ("getting-hungry", 1), ("opening-hours", 1), ("till-note", 1),
                 })
            Assert.Equal((key, count), (key, Line(window, key).Row.UseCount));
        return Task.CompletedTask;
    });

    [Fact]
    public Task a_row_shows_what_the_card_shows_and_marks_another_languages_text() => WithStory((window, _) =>
    {
        Assert.Contains("fr-FR", Line(window, "need-stamp").Notes);
        Assert.Contains("Its own text on: price list, till", Line(window, "price-note").Notes);
        Assert.Contains("define phrase late-hours while the lamp is on", Line(window, "late-hours").Notes);
        Assert.Empty(Line(window, "till-bell").Notes);
        // Several texts are listed, read-only.
        var card = Line(window, "window-card");
        Assert.Null(card.Box);
        Assert.Contains("A card in the window says Paper.", card.Notes);
        // Dotted names are not listed.
        Assert.DoesNotContain(window.PhrasesPane.Lines, l => l.Row.Key.Contains('.'));
        return Task.CompletedTask;
    });

    // ── Changing and adding ─────────────────────────────────────────────────

    [Fact]
    public Task enter_keeps_a_typed_text_unsaved_and_one_undo_takes_it_back() => WithStory(async (window, project) =>
    {
        var before = window.Editor.Document.Text;
        var disk = File.ReadAllBytes(project.StoryFile);
        var box = Line(window, "till-bell").Box!;

        box.Focus();
        box.Text = "The bell over the till rings.";
        Press(window);
        await Until(window, () => window.Editor.Document.Text != before, "ENTER kept nothing");

        Assert.Equal(before.Replace("    The till bell rings.", "    The bell over the till rings."), window.Editor.Document.Text);
        Assert.Equal(disk, File.ReadAllBytes(project.StoryFile));
        Assert.Equal("The bell over the till rings.", Line(window, "till-bell").Box!.Text);
        Assert.False(Line(window, "till-bell").Keep!.IsVisible);

        window.UndoInEditor();
        Assert.Equal(before, window.Editor.Document.Text);
    });

    [Fact]
    public Task shift_enter_breaks_the_line_and_keeps_nothing() => WithStory((window, _) =>
    {
        var before = window.Editor.Document.Text;
        var box = Line(window, "till-bell").Box!;
        box.Focus();
        box.CaretIndex = box.Text!.Length;

        Press(window, RawInputModifiers.Shift);

        Assert.Equal("The till bell rings.\n", box.Text.Replace("\r\n", "\n"));
        Assert.Equal(before, window.Editor.Document.Text);
        return Task.CompletedTask;
    });

    [Fact]
    public Task a_typed_text_and_its_row_are_kept_through_a_refill() => WithStory(async (window, _) =>
    {
        var box = Line(window, "till-bell").Box!;
        box.Focus();
        box.Text = "Half typed";
        var lines = window.PhrasesPane.Lines;
        var first = lines[0];

        window.Editor.Document.Insert(0, "## A line above.\n");
        await window.EditCheckSettledAsync();
        window.UpdateLayout();

        Assert.NotSame(first, window.PhrasesPane.Lines[0]);
        Assert.Equal("Half typed", Line(window, "till-bell").Box!.Text);
        Assert.Equal("till-bell", window.PhrasesPane.Selected);
    });

    [Fact]
    public Task an_added_phrase_is_listed_and_one_undo_takes_it_back() => WithStory(async (window, _) =>
    {
        var before = window.Editor.Document.Text;

        await Add(window, "shop-cat", "The cat sleeps on the ledger.", "shop-cat");

        Assert.Contains("  shop-cat:\n    The cat sleeps on the ledger.\n", window.Editor.Document.Text);
        Assert.Equal(0, Line(window, "shop-cat").Row.UseCount);
        Assert.Equal("", window.PhrasesPane.NewText.Text);
        Assert.Null(window.PhrasesPane.Message);

        window.UndoInEditor();
        await window.EditCheckSettledAsync();
        Assert.Equal(before, window.Editor.Document.Text);
        Assert.DoesNotContain(window.PhrasesPane.Lines, l => l.Row.Key == "shop-cat");
    });

    [Fact]
    public Task a_phrase_added_with_no_name_is_named_from_its_text() => WithStory(async (window, _) =>
    {
        // ENTER in the new text adds, as the button does.
        window.PhrasesPane.NewText.Focus();
        window.PhrasesPane.NewText.Text = "The till bell rings twice.";
        Press(window);
        await Until(window, () => window.PhrasesPane.Lines.Any(l => l.Row.Key == "till-bell-rings"), "nothing was added");

        Assert.Contains("  till-bell-rings:\n    The till bell rings twice.\n", window.Editor.Document.Text);
    });

    [Fact]
    public Task a_refused_phrase_says_why_and_changes_nothing() => WithStory(async (window, _) =>
    {
        var before = window.Editor.Document.Text;
        window.PhrasesPane.NewName.Text = "till-bell";
        window.PhrasesPane.NewText.Text = "Another bell.";

        Push(window.PhrasesPane.AddButton);
        await window.EditCheckSettledAsync();

        Assert.Equal("till-bell is already taken.", window.PhrasesPane.Message);
        Assert.Equal(before, window.Editor.Document.Text);
        Assert.Equal("Another bell.", window.PhrasesPane.NewText.Text);
    });

    [Fact]
    public Task a_text_kept_in_the_phrases_window_changes_the_story_and_one_undo_takes_it_back() => WithStory(async (window, _) =>
    {
        var before = window.Editor.Document.Text;
        window.OpenPhrasesWindow();
        var dialog = window.PhrasesDialog!;
        dialog.UpdateLayout();
        var box = dialog.Phrases.Lines.Single(l => l.Row.Key == "till-bell").Box!;

        box.Focus();
        box.Text = "Ting.";
        Press(dialog);
        await Until(window, () => window.Editor.Document.Text != before, "ENTER in the window kept nothing");

        Assert.Equal(before.Replace("    The till bell rings.", "    Ting."), window.Editor.Document.Text);
        Assert.Equal("Ting.", dialog.Phrases.Lines.Single(l => l.Row.Key == "till-bell").Box!.Text);

        dialog.Close();
        window.UndoInEditor();
        Assert.Equal(before, window.Editor.Document.Text);
    });

    [Fact]
    public Task retyping_a_name_where_it_is_used_changes_no_other_text() => WithStory(async (window, project) =>
    {
        var shelf = Path.Combine(project.Folder, "back-shelf.chord");
        var shelfBefore = Text(window, shelf);
        var document = window.Editor.Document;
        const string use = "    phrase till-bell when the drawer is open";
        var expected = document.Text.Replace(use, "    phrase unused-note when the drawer is open");

        document.Replace(document.Text.IndexOf(use, StringComparison.Ordinal) + "    phrase ".Length,
            "till-bell".Length, "unused-note");
        await window.EditCheckSettledAsync();

        Assert.Equal(expected, window.Editor.Document.Text);
        Assert.Equal(shelfBefore, Text(window, shelf));
        Assert.Equal("The till bell rings.", Line(window, "till-bell").Box!.Text);
        Assert.Equal(1, Line(window, "unused-note").Row.UseCount);
    });

    // ── A phrase written in an imported file ────────────────────────────────

    [Theory]
    [InlineData(false)]
    [InlineData(true)]
    public Task a_change_to_an_imported_files_phrase_opens_it_unsaved(bool alreadyEdited) => WithStory(async (window, project) =>
    {
        var shelf = Path.Combine(project.Folder, "back-shelf.chord");
        var disk = File.ReadAllBytes(shelf);
        var story = window.Editor.Document.Text;
        if (alreadyEdited)
        {
            await window.OpenAsync(shelf);
            window.Editor.Document.Insert(0, "## Not saved yet.\n");
            await window.EditCheckSettledAsync();
            await window.OpenAsync(project.StoryFile);
        }
        var held = Text(window, shelf);

        await Keep(window, "shelf-smell", "the smell of paste");

        Assert.Equal(held.Replace("the smell of glue", "the smell of paste"), window.CurrentText(shelf));
        Assert.Equal(disk, File.ReadAllBytes(shelf));
        Assert.Equal(story, window.Editor.Document.Text);
        Assert.Equal("the smell of paste", Line(window, "shelf-smell").Box!.Text);

        await window.OpenAsync(shelf);
        window.UndoInEditor();
        Assert.Equal(held, window.Editor.Document.Text);
    });

    [Fact]
    public Task a_phrase_written_outside_the_story_folder_is_refused() => WithStory(async (window, _) =>
    {
        var outside = File.ReadAllBytes(Path.Combine(_scratch, "stationer-outside.chord"));
        var line = Line(window, "post-slip");
        line.Box!.Text = "Parcels go on Mondays.";

        Push(line.Keep!);
        await window.EditCheckSettledAsync();

        Assert.Contains("outside the story", window.PhrasesPane.Message);
        Assert.Equal(outside, File.ReadAllBytes(Path.Combine(_scratch, "stationer-outside.chord")));
        Assert.Equal(-1, window.OpenDocumentIndex(Path.Combine(_scratch, "stationer-outside.chord")));
    });

    [Fact]
    public Task retyping_a_name_in_the_source_changes_no_other_text() => WithStory(async (window, project) =>
    {
        var shelf = Path.Combine(project.Folder, "back-shelf.chord");
        var shelfBefore = Text(window, shelf);
        var document = window.Editor.Document;
        var expected = document.Text.Replace("  unused-note:\n", "  spare-note:\n");

        document.Replace(document.Text.IndexOf("unused-note:", StringComparison.Ordinal), "unused-note".Length, "spare-note");
        await window.EditCheckSettledAsync();

        Assert.Equal(expected, window.Editor.Document.Text);
        Assert.Equal(shelfBefore, Text(window, shelf));
        Line(window, "spare-note");
    });

    // ── When the story cannot be changed from here ──────────────────────────

    private const string BrokenEdit = "\ncreate the jug\n  a thing\n  in the Nowhere\n";

    [Fact]
    public Task after_a_build_the_story_is_checked_before_a_change_is_made() => WithStory(async (window, project) =>
    {
        var before = window.Editor.Document.Text;
        // A build's table: the same IR, with no record of the text it was compiled from.
        window.IndexState.Apply(project.StoryFile, window.IndexState.Display.Ir);
        Assert.Null(window.IndexState.Display.SourceTexts);

        await Keep(window, "till-bell", "Ting.");

        Assert.Equal(before.Replace("    The till bell rings.", "    Ting."), window.Editor.Document.Text);
    });

    [Fact]
    public Task after_a_build_a_story_with_errors_is_not_changed() => WithStory(async (window, project) =>
    {
        var ir = window.IndexState.Display.Ir;
        var document = window.Editor.Document;
        // Lines move and the story breaks, so the build's line numbers are wrong.
        document.Insert(0, "## One.\n## Two.\n");
        document.Insert(document.TextLength, BrokenEdit);
        await window.EditCheckSettledAsync();
        window.IndexState.Apply(project.StoryFile, ir);
        var before = document.Text;
        var line = Line(window, "till-bell");
        line.Box!.Text = "Ting.";

        Push(line.Keep!);
        for (var i = 0; i < 500 && window.PhrasesPane.Message is null; i++) await Task.Delay(10);

        Assert.Equal("Fix the errors in your story first.", window.PhrasesPane.Message);
        Assert.Equal(before, document.Text);
    });

    [Fact]
    public Task a_change_over_text_that_has_errors_is_refused_and_keeps_what_was_typed() => WithStory(async (window, _) =>
    {
        var document = window.Editor.Document;
        // Opening a story builds it. One clean check first, so the table is from a check.
        document.Insert(0, "## A line above.\n");
        await window.EditCheckSettledAsync();
        Assert.NotNull(window.IndexState.Display.SourceTexts);
        document.Insert(document.TextLength, BrokenEdit);
        await window.EditCheckSettledAsync();
        var before = document.Text;
        var line = Line(window, "till-bell");
        line.Box!.Text = "Ting.";

        Push(line.Keep!);
        for (var i = 0; i < 500 && window.PhrasesPane.Message is null; i++) await Task.Delay(10);

        Assert.Equal("Your story has errors. Fix them, or undo, before changing this here.", window.PhrasesPane.Message);
        Assert.Equal(before, document.Text);
        Assert.Equal("Ting.", Line(window, "till-bell").Box!.Text);
    });

    [Fact]
    public Task keeping_a_text_that_writes_the_same_lines_hides_the_button() => WithStory(async (window, _) =>
    {
        var before = window.Editor.Document.Text;
        var line = Line(window, "till-bell");
        line.Box!.Text = "The till bell rings.   ";
        for (var i = 0; i < 200 && !line.Keep!.IsVisible; i++) await Task.Delay(10);

        Push(line.Keep!);
        // The grid may be refilled first, so the row is looked up again each time.
        for (var i = 0; i < 500 && Line(window, "till-bell").Keep!.IsVisible; i++) await Task.Delay(10);

        Assert.False(Line(window, "till-bell").Keep!.IsVisible);
        Assert.Equal(before, window.Editor.Document.Text);
    });

    [Fact]
    public Task a_text_with_no_words_for_a_name_asks_for_one() => WithStory(async (window, _) =>
    {
        var before = window.Editor.Document.Text;
        window.PhrasesPane.NewText.Text = "A, an, the.";

        Push(window.PhrasesPane.AddButton);
        await window.EditCheckSettledAsync();

        Assert.Equal("I couldn’t make a new name from that text. Type one.", window.PhrasesPane.Message);
        Assert.Equal(before, window.Editor.Document.Text);
    });

    [Fact]
    public Task with_no_phrase_table_nothing_can_be_added() => HeadlessShell.RunAsync(async () =>
    {
        var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
        window.Show();

        var added = await window.AddPhraseAsync(window.PhrasesPane, "a-note", "A note.");

        Assert.False(added);
        Assert.Equal("Fix the errors in your story first.", window.PhrasesPane.Message);
    });

    // ── The card ────────────────────────────────────────────────────────────

    [Fact]
    public Task a_text_changed_in_the_card_is_kept_and_one_undo_takes_it_back() => WithStory(async (window, _) =>
    {
        var before = window.Editor.Document.Text;
        var pill = window.PillsInEditor.First(p =>
            window.Editor.Document.GetText(p.StartOffset, p.Length) == "till-bell" && !p.Site.IsDefinition);
        window.Editor.ScrollToLine(window.Editor.Document.GetLineByOffset(pill.StartOffset).LineNumber);
        window.UpdateLayout();
        var view = window.Editor.TextArea.TextView;
        view.EnsureVisualLines();
        var at = view.TranslatePoint(BackgroundGeometryBuilder.GetRectsForSegment(view, pill).First().Center, window)!.Value;
        window.MouseDown(at, MouseButton.Left);
        window.MouseUp(at, MouseButton.Left);
        window.UpdateLayout();
        Assert.True(window.PhraseCard.IsVisible, "the click opened no card");

        var box = Assert.Single(window.PhraseCard.Boxes);
        Assert.Equal("The till bell rings.", box.Text);
        box.Focus();
        box.Text = "Ting.";
        Press(window);
        await Until(window, () => window.Editor.Document.Text != before, "ENTER in the card kept nothing");

        Assert.Equal(before.Replace("    The till bell rings.", "    Ting."), window.Editor.Document.Text);
        Assert.False(window.PhraseCard.IsVisible);

        window.UndoInEditor();
        Assert.Equal(before, window.Editor.Document.Text);
    });
}
