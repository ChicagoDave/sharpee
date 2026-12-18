// The Phrases grid and the card's editing on the real window under headless Avalonia
// (issue 932; ADR-415 D5 and D6): the tab and the window with the source in view, the counts,
// a text kept by ENTER or "Keep", SHIFT-ENTER's line break, a phrase added, a change to a
// phrase written in an imported file, and one undo taking each back. Several texts (David,
// 2026-12-18: D-14 to D-18): the control that names how they are given out, a second text
// moving a phrase out of its list, a word picked, a text changed and removed, and the
// question before first-time is given to three texts.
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
using PaneHost.Protocol;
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

    [Fact]
    public Task every_name_is_shown_in_full_and_the_text_has_what_is_left() => WithStory(async (window, _) =>
    {
        const string longName = "a-name-too-long-for-a-narrow-column";
        await Add(window, longName, "Some text.", longName);
        window.UpdateLayout();

        var line = Line(window, longName);
        var box = line.NameBox!;
        // What the whole name needs, in the font it is shown in.
        var needed = new TextBlock { Text = longName, FontSize = box.FontSize, FontFamily = box.FontFamily };
        needed.Measure(Size.Infinity);
        Assert.True(box.Bounds.Width >= needed.DesiredSize.Width,
            $"the name's box is {box.Bounds.Width} wide and the name needs {needed.DesiredSize.Width}");

        // Every row's Name column is that wide, and the text is still there beside it.
        var widths = window.PhrasesPane.Lines.Where(l => l.NameBox is not null)
            .Select(l => Math.Round(l.NameBox!.Bounds.Width)).Distinct().ToArray();
        Assert.Single(widths);
        Assert.True(line.Box!.Bounds.Width > 0, "the long name left the text no room");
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

    // ── Several texts ───────────────────────────────────────────────────────

    private static string[] Shown(PhraseGridLine line) => line.Texts.Select(t => t.Box.Text ?? "").ToArray();

    private static string?[] Marks(PhraseGridLine line) => line.Texts.Select(t => t.Mark).ToArray();

    /// <summary>Clicks a word in a row's menu, as the open menu would.</summary>
    private static void Pick(PhraseGridLine line, ComposeStoryIRPhraseStrategy word) =>
        line.Strategy!.Choices.Single(c => c.Tag is ComposeStoryIRPhraseStrategy its && its == word)
            .RaiseEvent(new RoutedEventArgs(MenuItem.ClickEvent));

    private static Task UntilRow(ShellWindow window, string key, Func<PhraseRow, bool> holds, string what) =>
        Until(window, () => window.PhrasesPane.Lines.Any(l => l.Row.Key == key && holds(l.Row)), what);

    /// <summary>Selects a row, opens its "another text" box, types in it and presses "Keep", then waits for the story.</summary>
    private static async Task AddText(ShellWindow window, string key, string typed, int count)
    {
        var line = Line(window, key);
        line.Texts[0].Box.Focus();
        Assert.True(line.AddText!.IsVisible, $"the selected row {key} offers no other text");
        Push(line.AddText);
        line.NewText!.Text = typed;
        Push(line.KeepNew!);
        await UntilRow(window, key, row => row.Texts.Count == count, $"{key} never had {count} texts");
    }

    [Fact]
    public Task a_row_with_several_texts_lists_each_under_the_word_that_gives_them_out() => WithStory((window, _) =>
    {
        var card = Line(window, "window-card");
        Assert.Null(card.Box);
        Assert.Equal(new[] { "A card in the window says Ink.", "A card in the window says Paper." }, Shown(card));
        Assert.True(card.Strategy!.IsVisible);
        Assert.Equal(ComposeStoryIRPhraseStrategy.Cycling, card.Strategy.Shown);
        Assert.Equal("cycling ▾", card.Strategy.Word.Content);
        Assert.Equal("in turn, then round again", card.Strategy.Says);
        // The control shows the word, so the head line is not repeated under the texts.
        Assert.Empty(card.Notes);
        // The menu is Chord's five words, each with its plain words, and the one in use is ticked.
        Assert.Equal(new[]
        {
            "cycling: in turn, then round again", "stopping: in turn, then the last one stays",
            "first-time: the first once, the second ever after", "randomly: any one, picked fresh each time",
            "sticky: one picked at random, and kept",
        }, card.Strategy.Choices.Select(c => (string)c.Header!));
        Assert.Equal(new[] { true, false, false, false, false }, card.Strategy.Choices.Select(c => c.IsChecked));

        // Given out in order: numbered. Picked at random: dotted.
        foreach (var key in new[] { "window-card", "clock-strike", "pell-greeting" })
            Assert.Equal((key, "1 2"), (key, string.Join(' ', Marks(Line(window, key)))));
        foreach (var key in new[] { "street-noise", "cat-glance" })
            Assert.Equal((key, "• •"), (key, string.Join(' ', Marks(Line(window, key)))));
        Assert.Equal(ComposeStoryIRPhraseStrategy.Sticky, Line(window, "cat-glance").Strategy!.Shown);

        // Several texts written with no word show as cycling, which is what the story does with them.
        var drawer = Line(window, "drawer-contents");
        Assert.Null(drawer.Row.Entry.Strategy);
        Assert.Equal(ComposeStoryIRPhraseStrategy.Cycling, drawer.Strategy!.Shown);
        Assert.Equal(new string?[] { "1", "2" }, Marks(drawer));

        // One text: no control, no number, nothing to remove.
        var bell = Line(window, "till-bell");
        Assert.False(bell.Strategy!.IsVisible);
        Assert.Null(bell.Texts[0].Mark);
        Assert.Null(bell.Texts[0].Remove);
        return Task.CompletedTask;
    });

    [Fact]
    public Task only_the_selected_row_offers_another_text_and_removing_one() => WithStory((window, _) =>
    {
        var card = Line(window, "window-card");
        var bell = Line(window, "till-bell");
        Assert.False(card.AddText!.IsVisible);
        Assert.All(card.Texts, text => Assert.False(text.Remove!.IsVisible));

        card.Texts[1].Box.Focus();
        Assert.True(card.AddText.IsVisible);
        Assert.All(card.Texts, text => Assert.True(text.Remove!.IsVisible));
        Assert.False(bell.AddText!.IsVisible);

        bell.Box!.Focus();
        Assert.False(card.AddText.IsVisible);
        Assert.All(card.Texts, text => Assert.False(text.Remove!.IsVisible));
        Assert.True(bell.AddText.IsVisible);

        // first-time only ever shows two texts, and a verbatim phrase has one.
        Assert.Null(Line(window, "pell-greeting").AddText);
        Assert.Null(Line(window, "price-card").AddText);
        return Task.CompletedTask;
    });

    [Fact]
    public Task a_second_text_moves_the_phrase_to_a_block_after_its_list_and_one_undo_takes_it_back() => WithStory(async (window, project) =>
    {
        var before = window.Editor.Document.Text;
        var disk = File.ReadAllBytes(project.StoryFile);
        var expected = before
            .Replace("  till-bell:\n    The till bell rings.\n", "")
            .Replace("    Nobody ever reads this.\n\ndefine phrases fr-FR",
                "    Nobody ever reads this.\n\ndefine phrase till-bell, cycling\n  The till bell rings.\nor\n  The till bell rings twice.\nend phrase\n\ndefine phrases fr-FR");
        var line = Line(window, "till-bell");

        line.Box!.Focus();
        Push(line.AddText!);
        // The second text brings the control, set to cycling, and the numbers, before it is kept.
        Assert.True(line.Strategy!.IsVisible);
        Assert.Equal(ComposeStoryIRPhraseStrategy.Cycling, line.Strategy.Shown);
        Assert.False(line.Strategy.IsEnabled);
        Assert.Equal("1", line.Texts[0].Mark);
        Assert.False(line.AddText!.IsVisible);
        Assert.Equal(before, window.Editor.Document.Text);

        line.NewText!.Focus();
        line.NewText.Text = "The till bell rings twice.";
        Press(window);
        await UntilRow(window, "till-bell", row => row.Texts.Count == 2, "ENTER added no text");

        Assert.Equal(expected, window.Editor.Document.Text);
        Assert.Equal(disk, File.ReadAllBytes(project.StoryFile));
        var now = Line(window, "till-bell");
        Assert.Equal(new[] { "The till bell rings.", "The till bell rings twice." }, Shown(now));
        Assert.Equal(ComposeStoryIRPhraseStrategy.Cycling, now.Row.Entry.Strategy);
        Assert.True(now.Strategy!.IsEnabled);
        Assert.False(now.NewTextLine!.IsVisible);
        Assert.Equal("", now.NewText!.Text);
        Assert.Equal(6, now.Row.UseCount);
        Assert.Null(window.PhrasesPane.Message);

        window.UndoInEditor();
        Assert.Equal(before, window.Editor.Document.Text);
        await UntilRow(window, "till-bell", row => row.Texts.Count == 1, "the undo left two texts listed");
    });

    [Fact]
    public Task a_picked_word_rewrites_the_head_and_each_pick_is_one_undo() => WithStory(async (window, _) =>
    {
        var before = window.Editor.Document.Text;
        const string head = "define phrase window-card, cycling";

        Pick(Line(window, "window-card"), ComposeStoryIRPhraseStrategy.Stopping);
        await UntilRow(window, "window-card", row => row.Entry.Strategy == ComposeStoryIRPhraseStrategy.Stopping, "the word was not changed");

        var stopping = before.Replace(head, "define phrase window-card, stopping");
        Assert.Equal(stopping, window.Editor.Document.Text);
        var now = Line(window, "window-card");
        Assert.Equal(ComposeStoryIRPhraseStrategy.Stopping, now.Strategy!.Shown);
        Assert.Equal("in turn, then the last one stays", now.Strategy.Says);
        Assert.Equal(new string?[] { "1", "2" }, Marks(now));

        Pick(now, ComposeStoryIRPhraseStrategy.Randomly);
        await UntilRow(window, "window-card", row => row.Entry.Strategy == ComposeStoryIRPhraseStrategy.Randomly, "the word was not changed again");
        Assert.Equal(before.Replace(head, "define phrase window-card, randomly"), window.Editor.Document.Text);
        Assert.Equal(new string?[] { "•", "•" }, Marks(Line(window, "window-card")));

        window.UndoInEditor();
        Assert.Equal(stopping, window.Editor.Document.Text);
        window.UndoInEditor();
        Assert.Equal(before, window.Editor.Document.Text);
    });

    [Fact]
    public Task a_phrase_with_no_word_keeps_its_head_until_a_word_is_picked() => WithStory(async (window, _) =>
    {
        var before = window.Editor.Document.Text;
        var text = Line(window, "drawer-contents").Texts[1];

        text.Box.Text = "The drawer holds string.";
        for (var i = 0; i < 200 && !text.Keep.IsVisible; i++) await Task.Delay(10);
        Push(text.Keep);
        await UntilRow(window, "drawer-contents", row => row.Texts[1] == "The drawer holds string.", "the second text was not kept");

        // Changing a text does not write the word.
        var changed = before.Replace("  The drawer holds rubber bands.", "  The drawer holds string.");
        Assert.Equal(changed, window.Editor.Document.Text);
        Assert.Equal("The drawer holds paper clips.", Line(window, "drawer-contents").Texts[0].Box.Text);

        // Picking a word does, cycling included.
        Pick(Line(window, "drawer-contents"), ComposeStoryIRPhraseStrategy.Cycling);
        await UntilRow(window, "drawer-contents", row => row.Entry.Strategy == ComposeStoryIRPhraseStrategy.Cycling, "cycling was not written");
        Assert.Equal(changed.Replace("define phrase drawer-contents\n", "define phrase drawer-contents, cycling\n"), window.Editor.Document.Text);

        window.UndoInEditor();
        Assert.Equal(changed, window.Editor.Document.Text);
        window.UndoInEditor();
        Assert.Equal(before, window.Editor.Document.Text);
    });

    [Fact]
    public Task removing_a_text_takes_it_and_its_or_and_back_at_one_text_the_word_goes() => WithStory(async (window, _) =>
    {
        var before = window.Editor.Document.Text;
        var card = Line(window, "window-card");

        card.Texts[0].Box.Focus();
        Push(card.Texts[0].Remove!);
        await UntilRow(window, "window-card", row => row.Texts.Count == 1, "the text was not removed");

        Assert.Equal(
            before.Replace("define phrase window-card, cycling\n  A card in the window says Ink.\nor\n", "define phrase window-card\n"),
            window.Editor.Document.Text);
        var now = Line(window, "window-card");
        Assert.Equal("A card in the window says Paper.", now.Box!.Text);
        Assert.False(now.Strategy!.IsVisible);
        Assert.Null(now.Texts[0].Mark);
        Assert.Null(now.Texts[0].Remove);

        window.UndoInEditor();
        Assert.Equal(before, window.Editor.Document.Text);
    });

    [Fact]
    public Task another_text_for_an_imported_files_phrase_opens_that_file_unsaved() => WithStory(async (window, project) =>
    {
        var shelf = Path.Combine(project.Folder, "back-shelf.chord");
        var disk = File.ReadAllBytes(shelf);
        var story = window.Editor.Document.Text;
        var held = Text(window, shelf);
        Assert.Equal(-1, window.OpenDocumentIndex(shelf));

        await AddText(window, "shelf-smell", "the smell of paste", 2);

        Assert.Equal(
            held.Replace("define phrase shelf-smell\n  the smell of glue\nend phrase",
                "define phrase shelf-smell, cycling\n  the smell of glue\nor\n  the smell of paste\nend phrase"),
            window.CurrentText(shelf));
        Assert.True(window.OpenDocumentIndex(shelf) >= 0, "the imported file was not opened");
        Assert.Equal(disk, File.ReadAllBytes(shelf));
        Assert.Equal(story, window.Editor.Document.Text);
        Assert.Equal(ComposeStoryIRPhraseStrategy.Cycling, Line(window, "shelf-smell").Strategy!.Shown);

        await window.OpenAsync(shelf);
        window.UndoInEditor();
        Assert.Equal(held, window.Editor.Document.Text);
    });

    [Fact]
    public Task first_time_for_three_texts_asks_first_and_then_offers_no_fourth() => WithStory(async (window, _) =>
    {
        await AddText(window, "window-card", "A card in the window says Nibs.", 3);
        var before = window.Editor.Document.Text;
        var card = Line(window, "window-card");

        Pick(card, ComposeStoryIRPhraseStrategy.FirstTime);

        Assert.Equal(
            "first-time shows the first text once and the second ever after. The third text of window-card would never be shown.",
            card.FirstTimeQuestion);
        Assert.Equal(before, window.Editor.Document.Text);
        Assert.Equal(ComposeStoryIRPhraseStrategy.Cycling, card.Strategy!.Shown);

        Push(card.LeaveStrategy!);
        await window.EditCheckSettledAsync();
        Assert.Null(Line(window, "window-card").FirstTimeQuestion);
        Assert.Equal(before, window.Editor.Document.Text);

        card = Line(window, "window-card");
        Pick(card, ComposeStoryIRPhraseStrategy.FirstTime);
        Push(card.UseFirstTime!);
        await UntilRow(window, "window-card", row => row.Entry.Strategy == ComposeStoryIRPhraseStrategy.FirstTime, "first-time was not written");

        Assert.Equal(before.Replace("define phrase window-card, cycling", "define phrase window-card, first-time"), window.Editor.Document.Text);
        var now = Line(window, "window-card");
        // The third text stays in the source, and no fourth is offered.
        Assert.Equal(3, now.Texts.Count);
        Assert.Null(now.AddText);
        Assert.Null(now.FirstTimeQuestion);
    });

    [Fact]
    public Task picking_the_word_in_use_changes_nothing_and_adds_no_undo_step() => WithStory(async (window, _) =>
    {
        var before = window.Editor.Document.Text;

        Pick(Line(window, "window-card"), ComposeStoryIRPhraseStrategy.Cycling);
        // The next pick is waited for, so the first has been through by then.
        Pick(Line(window, "window-card"), ComposeStoryIRPhraseStrategy.Stopping);
        await UntilRow(window, "window-card", row => row.Entry.Strategy == ComposeStoryIRPhraseStrategy.Stopping, "the word was not changed");

        Assert.Null(window.PhrasesPane.Message);
        window.UndoInEditor();
        Assert.Equal(before, window.Editor.Document.Text);
    });

    [Fact]
    public Task a_one_text_block_that_has_its_word_shows_that_word_while_a_second_text_is_typed() => WithStory(async (window, _) =>
    {
        var document = window.Editor.Document;
        const string head = "define phrase late-hours while the lamp is on";
        document.Replace(document.Text.IndexOf(head, StringComparison.Ordinal), head.Length, "define phrase late-hours, randomly while the lamp is on");
        await UntilRow(window, "late-hours", row => row.Entry.Strategy == ComposeStoryIRPhraseStrategy.Randomly, "the word typed in the source was never read");
        var line = Line(window, "late-hours");
        Assert.False(line.Strategy!.IsVisible);

        line.Box!.Focus();
        Push(line.AddText!);

        Assert.True(line.Strategy.IsVisible);
        Assert.Equal(ComposeStoryIRPhraseStrategy.Randomly, line.Strategy.Shown);
        Assert.Equal("•", line.Texts[0].Mark);

        line.NewText!.Text = "Still open.";
        Push(line.KeepNew!);
        await UntilRow(window, "late-hours", row => row.Texts.Count == 2, "the second text was not added");
        Assert.Contains(
            "define phrase late-hours, randomly while the lamp is on\n  The lamp says the shop is still open.\nor\n  Still open.\nend phrase",
            document.Text);
        Assert.Equal(new string?[] { "•", "•" }, Marks(Line(window, "late-hours")));
    });

    [Fact]
    public Task typing_not_yet_kept_stays_with_its_text_when_the_text_before_it_is_removed() => WithStory(async (window, _) =>
    {
        var card = Line(window, "window-card");
        card.Texts[1].Box.Focus();
        card.Texts[1].Box.Text = "Half typed";

        Push(card.Texts[0].Remove!);
        await UntilRow(window, "window-card", row => row.Texts.Count == 1, "the text was not removed");

        var now = Line(window, "window-card");
        Assert.Equal("A card in the window says Paper.", now.Row.Texts[0]);
        Assert.Equal("Half typed", now.Box!.Text);
        Assert.True(now.Keep!.IsVisible);
        Assert.Contains("  A card in the window says Paper.\n", window.Editor.Document.Text);
    });

    [Fact]
    public Task only_one_row_asks_about_first_time_at_once() => WithStory(async (window, _) =>
    {
        await AddText(window, "window-card", "A card in the window says Nibs.", 3);
        await AddText(window, "clock-strike", "The clock is being wound.", 3);
        var before = window.Editor.Document.Text;

        Pick(Line(window, "window-card"), ComposeStoryIRPhraseStrategy.FirstTime);
        Assert.NotNull(Line(window, "window-card").FirstTimeQuestion);
        Pick(Line(window, "clock-strike"), ComposeStoryIRPhraseStrategy.FirstTime);

        Assert.Null(Line(window, "window-card").FirstTimeQuestion);
        Assert.Contains("The third text of clock-strike would never be shown.", Line(window, "clock-strike").FirstTimeQuestion);
        Assert.Equal(before, window.Editor.Document.Text);
    });

    [Fact]
    public Task a_row_whose_phrase_has_gone_from_the_story_says_so() => WithStory(async (window, _) =>
    {
        var document = window.Editor.Document;
        var old = Line(window, "unused-note");
        const string entry = "  unused-note:\n    Nobody ever reads this.\n";
        document.Remove(document.Text.IndexOf(entry, StringComparison.Ordinal), entry.Length);
        await Until(window, () => window.PhrasesPane.Lines.All(l => l.Row.Key != "unused-note"), "the removed phrase stayed listed");
        var before = document.Text;

        // A click that was already on its way to the old row.
        old.Box!.Text = "Somebody reads this.";
        Push(old.Keep!);
        for (var i = 0; i < 500 && window.PhrasesPane.Message is null; i++) await Task.Delay(10);

        Assert.Equal("unused-note is no longer in the story.", window.PhrasesPane.Message);
        Assert.Equal(before, document.Text);
    });

    [Fact]
    public Task a_row_from_before_a_change_does_not_remove_the_text_now_in_its_place() => WithStory(async (window, _) =>
    {
        var document = window.Editor.Document;
        var old = Line(window, "window-card");
        // The author retypes the first text in the source, and the grid is filled again.
        document.Replace(document.Text.IndexOf("says Ink.", StringComparison.Ordinal), "says Ink.".Length, "says Wax.");
        await UntilRow(window, "window-card", row => row.Texts[0] == "A card in the window says Wax.", "the grid never showed the retyped text");
        var before = document.Text;

        // A click that was already on its way to the old row's button.
        Push(old.Texts[0].Remove!);
        for (var i = 0; i < 500 && window.PhrasesPane.Message is null; i++) await Task.Delay(10);

        Assert.Equal("window-card just changed. Try again in a moment.", window.PhrasesPane.Message);
        Assert.Equal(before, document.Text);
        Assert.Equal(2, Line(window, "window-card").Texts.Count);
    });

    [Fact]
    public Task a_text_being_added_is_kept_through_a_refill_and_a_refused_one_says_why() => WithStory(async (window, _) =>
    {
        var line = Line(window, "till-bell");
        line.Box!.Focus();
        Push(line.AddText!);
        line.NewText!.Text = "or";

        window.Editor.Document.Insert(0, "## A line above.\n");
        await window.EditCheckSettledAsync();
        window.UpdateLayout();
        var before = window.Editor.Document.Text;

        var refilled = Line(window, "till-bell");
        Assert.NotSame(line, refilled);
        Assert.Equal("or", refilled.NewText!.Text);
        Assert.True(refilled.NewTextLine!.IsVisible);
        Assert.True(refilled.Strategy!.IsVisible);
        Assert.Equal("1", refilled.Texts[0].Mark);

        Push(refilled.KeepNew!);
        for (var i = 0; i < 500 && window.PhrasesPane.Message is null; i++) await Task.Delay(10);

        Assert.Contains("only “or”", window.PhrasesPane.Message);
        Assert.Equal(before, window.Editor.Document.Text);
        var still = Line(window, "till-bell");
        Assert.Equal("or", still.NewText!.Text);
        Assert.True(still.NewTextLine!.IsVisible);

        Push(still.CancelNew!);
        Assert.False(still.NewTextLine.IsVisible);
        Assert.Equal("", still.NewText.Text);
        Assert.False(still.Strategy!.IsVisible);
        Assert.Null(still.Texts[0].Mark);
        Assert.Equal(before, window.Editor.Document.Text);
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
