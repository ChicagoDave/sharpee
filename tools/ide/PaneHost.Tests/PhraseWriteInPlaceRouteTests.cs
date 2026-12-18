// Writing a phrase where it is used, on the real window under headless Avalonia (issue 932;
// ADR-415 D8 and criterion 9; David, 2026-12-15, 2026-12-16 and 2026-12-18: D-21): the list
// that opens where the compiler says a phrase name goes, a name chosen from it, "Write new
// text", the name drawn in the line while the text is typed, ENTER landing the text and the
// name as one change, and one undo taking both back. Also a story with no `define phrases`
// section, and the service stopped. And David's rule of 2026-12-18, after trying the first
// build: a key typed and then ENTER or TAB opens the card for that key, kept as typed; TAB
// with nothing typed makes the key from the text.
//
// STUB JUSTIFICATION (rule 13a): the pane door is RecordingPaneDoor, scaffolding for
// LoopbackPaneDoor and the web engine, which nothing here reaches. Everything it does reach is
// real: the completion service (the bundle built from this checkout, under the vendored
// Node), the AvaloniaEdit documents and their histories, the keys and text the window is
// sent, the check while typing, and the vendored toolchain (SHARPEE_IDE_TOOLCHAIN) composing
// scratch copies of test-stories/stationer and test-stories/refectory.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using Avalonia.Controls;
using Avalonia.Headless;
using Avalonia.Input;
using Avalonia.Interactivity;
using Avalonia.Threading;
using PaneHost.Editor;
using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class PhraseWriteInPlaceRouteTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "write-" + Guid.NewGuid().ToString("N"));

    public PhraseWriteInPlaceRouteTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    /// <summary>A scratch copy of test-stories/refectory, which has no phrases at all.</summary>
    private static StoryProject RefectoryCopy(string scratch)
    {
        var folder = Path.Combine(scratch, "refectory");
        Directory.CreateDirectory(folder);
        File.Copy(Path.Combine(RepoPaths.RepoRoot, "test-stories", "refectory", "refectory.story"),
            Path.Combine(folder, "refectory.story"));
        return StoryProject.Resolve(Path.Combine(folder, "refectory.story"))!;
    }

    /// <summary>The window with a story open, its file in the editor and the completion service running.</summary>
    private Task WithStory(Func<string, StoryProject> copy, Func<ShellWindow, StoryProject, Task> body) =>
        HeadlessShell.RunAsync(async () =>
        {
            await ChordLexerServiceRealPathTests.BuildBridgeAsync();
            var previous = HostServices.Current;
            HostServices.Current = new NativeHostServices(CapabilityPaths.ToolchainRoot);
            try
            {
                var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
                window.Show();
                window.UpdateLayout();
                window.EditCheckDelay = TimeSpan.FromMilliseconds(40);
                var project = copy(_scratch);
                await window.OpenProjectAsync(project);
                await window.OpenAsync(project.StoryFile);
                await window.StartCompletionAsync();
                Assert.True(window.Completion is { Off: null }, "the completion service did not start");
                window.UpdateLayout();
                await body(window, project);
            }
            finally { HostServices.Current = previous; }
        });

    private Task WithStationer(Func<ShellWindow, StoryProject, Task> body) => WithStory(StationerCopy.Into, body);

    // ── Driving the editor, the list and the card ───────────────────────────

    /// <summary>Adds text after a line the story has once, and leaves the caret at its end, as if it had been typed earlier.</summary>
    private static void AddAfter(ShellWindow window, string after, string added)
    {
        var text = window.Editor.Document.Text;
        var at = text.IndexOf(after, StringComparison.Ordinal);
        Assert.True(at >= 0 && text.IndexOf(after, at + 1, StringComparison.Ordinal) < 0, $"“{after}” is not in the story exactly once");
        var end = at + after.Length;
        window.Editor.Document.Insert(end, added);
        window.Editor.TextArea.Focus();
        window.Editor.CaretOffset = end + added.Length;
        // An author who had typed this would have it laid out and in view before the next
        // key. Without that the editor scrolls by the line's place from before the text was
        // added, and the caret's line ends one line under the view (measured 2026-12-18).
        window.UpdateLayout();
        window.Editor.TextArea.Caret.BringCaretToView();
        window.UpdateLayout();
    }

    /// <summary>Types in the editor at the caret, as the keyboard would, and waits for the list to follow.</summary>
    private static async Task Type(ShellWindow window, string text)
    {
        window.Editor.TextArea.Focus();
        window.KeyTextInput(text);
        // The app lays the window out, which scrolls the caret's line into view, before the
        // work a key posted runs. The headless session lays out only when asked.
        window.UpdateLayout();
        await window.TypeAheadSettledAsync();
        window.UpdateLayout();
    }

    /// <summary>Lets what the last key or click posted run.</summary>
    private static async Task Settle(ShellWindow window)
    {
        await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
        await window.TypeAheadSettledAsync();
        window.UpdateLayout();
    }

    private static void Press(Window window, RawInputModifiers modifiers = RawInputModifiers.None)
    {
        window.KeyPress(Key.Enter, modifiers, PhysicalKey.Enter, "\r");
        window.KeyRelease(Key.Enter, modifiers, PhysicalKey.Enter, "\r");
    }

    private static void PressTab(Window window)
    {
        window.KeyPress(Key.Tab, RawInputModifiers.None, PhysicalKey.Tab, "\t");
        window.KeyRelease(Key.Tab, RawInputModifiers.None, PhysicalKey.Tab, "\t");
    }

    private static void Push(Button button) => button.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));

    /// <summary>Types a text in the box of the card that has just opened for a new phrase.</summary>
    private static async Task<PhraseTextBox> TypeInCard(ShellWindow window, string text)
    {
        Assert.False(window.TypeAhead.IsVisible, "the list stayed open over the card");
        Assert.True(window.PhraseCard.IsVisible, "no card opened for the new phrase");
        var box = Assert.IsType<PhraseTextBox>(window.PhraseCard.NewBox);
        Assert.True(box.IsFocused, "the card's box does not have the keyboard");
        window.KeyTextInput(text);
        await Settle(window);
        return box;
    }

    /// <summary>Waits for the story to hold something, and for the check that follows it.</summary>
    private static async Task Until(ShellWindow window, Func<bool> holds, string what)
    {
        for (var i = 0; i < 1000 && !holds(); i++) await Task.Delay(10);
        Assert.True(holds(), what);
        await window.EditCheckSettledAsync();
        window.UpdateLayout();
    }

    /// <summary>Makes an edit that leaves the story without errors and waits for its check, so the phrase table is a check's.</summary>
    private static async Task CheckClean(ShellWindow window)
    {
        window.Editor.Document.Insert(window.Editor.Document.TextLength, "\n");
        await window.EditCheckSettledAsync();
        Assert.NotNull(window.Phrases);
    }

    /// <summary>Opens the list on a new `phrase` line under the drawer's, with <paramref name="typed"/> typed after the word.</summary>
    private static async Task TypeOnANewPhraseLine(ShellWindow window, string typed)
    {
        AddAfter(window, "    phrase drawer-contents", "\n    phrase");
        await Type(window, " " + typed);
    }

    /// <summary>Chooses "Write new text" and types a text in the card's box.</summary>
    private static Task<PhraseTextBox> WriteNew(ShellWindow window, string text)
    {
        Push(window.TypeAhead.WriteNewButton);
        return TypeInCard(window, text);
    }

    private static string Text(ShellWindow window) => window.Editor.Document.Text.Replace("\r\n", "\n");

    /// <summary>The names drawn in the lines the editor has laid out, each with how many typed letters it stands in place of.</summary>
    private static (string Name, int Replaces)[] NamesDrawn(ShellWindow window)
    {
        var view = window.Editor.TextArea.TextView;
        view.EnsureVisualLines();
        return view.VisualLines.SelectMany(line => line.Elements).OfType<PhraseNameToBe.NameElement>()
            .Select(element => (element.Name, element.DocumentLength)).ToArray();
    }

    // ── The list ────────────────────────────────────────────────────────────

    [Fact]
    public Task the_list_opens_on_an_empty_spot_after_phrase_with_every_name_and_write_new_text_at_its_foot() =>
        WithStationer(async (window, _) =>
        {
            AddAfter(window, "    phrase drawer-contents", "\n    phrase");
            Assert.False(window.TypeAhead.IsVisible, "the list opened with nothing typed");

            await Type(window, " ");

            Assert.True(window.TypeAhead.IsVisible, "no list opened on the empty spot after `phrase`");
            var names = window.TypeAhead.Shown.Select(entry => entry.Label).ToArray();
            Assert.Contains("till-bell", names);
            Assert.Contains("drawer-contents", names);
            // Written in an imported file: only the request's imports could have supplied it.
            Assert.Contains("shelf-smell", names);
            Assert.Equal("The till bell rings.", window.TypeAhead.Shown.Single(entry => entry.Label == "till-bell").Detail);
            Assert.Equal(names.Length, window.TypeAhead.NameButtons.Count);
            Assert.True(window.TypeAhead.WriteNewButton.IsEffectivelyVisible);
            Assert.True(window.Editor.TextArea.IsFocused, "the list took the keyboard from the editor");
        });

    [Fact]
    public Task typing_narrows_the_list_to_the_names_that_start_with_it() => WithStationer(async (window, _) =>
    {
        await TypeOnANewPhraseLine(window, "t");
        var wide = window.TypeAhead.Shown.Select(entry => entry.Label).ToArray();
        Assert.All(wide, name => Assert.StartsWith("t", name));
        Assert.Contains("too-dark", wide);

        await Type(window, "i");

        Assert.True(window.TypeAhead.IsVisible);
        Assert.Equal(new[] { "till-bell", "till-note" }, window.TypeAhead.Shown.Select(entry => entry.Label));
    });

    [Fact]
    public Task choosing_a_name_writes_it_at_the_caret_in_place_of_the_letters_typed() => WithStationer(async (window, _) =>
    {
        await TypeOnANewPhraseLine(window, "ti");
        var row = window.TypeAhead.NameButtons[window.TypeAhead.Shown.ToList().FindIndex(entry => entry.Label == "till-note")];

        Push(row);
        await Settle(window);

        Assert.Contains("    phrase drawer-contents\n    phrase till-note\n", Text(window));
        Assert.False(window.TypeAhead.IsVisible, "the list stayed open after a name was chosen");
        var written = Text(window).IndexOf("    phrase till-note\n", StringComparison.Ordinal) + "    phrase till-note".Length;
        Assert.Equal(written, window.Editor.CaretOffset);
    });

    [Fact]
    public Task no_list_opens_in_the_prose_of_a_description() => WithStationer(async (window, _) =>
    {
        AddAfter(window, "  A shallow drawer.", string.Empty);

        await Type(window, " It s");

        Assert.False(window.TypeAhead.IsVisible, "a list opened in description prose");
        Assert.Contains("  A shallow drawer. It s\n", Text(window));
    });

    [Fact]
    public Task moving_the_caret_closes_the_list() => WithStationer(async (window, _) =>
    {
        await TypeOnANewPhraseLine(window, "ti");
        Assert.True(window.TypeAhead.IsVisible);

        window.Editor.CaretOffset -= 20;
        await Settle(window);

        Assert.False(window.TypeAhead.IsVisible, "the list stayed open after the caret moved away");
    });

    [Fact]
    public Task with_the_service_stopped_no_list_opens_and_typing_goes_on() => WithStationer(async (window, _) =>
    {
        window.Completion!.Dispose();

        await TypeOnANewPhraseLine(window, "ti");
        Assert.False(window.TypeAhead.IsVisible, "a list opened with the completion service stopped");
        await Type(window, "ll-bell");

        Assert.False(window.TypeAhead.IsVisible);
        Assert.Contains("    phrase drawer-contents\n    phrase till-bell\n", Text(window));
    });

    // ── Writing a new phrase ────────────────────────────────────────────────

    [Fact]
    public Task a_new_phrase_is_written_from_the_line_that_uses_it_and_one_undo_takes_it_back() => WithStationer(async (window, _) =>
    {
        await CheckClean(window);
        await TypeOnANewPhraseLine(window, "drawer-sticks");
        Assert.True(window.TypeAhead.IsVisible, "no list opened on a new name typed after `phrase`");
        Assert.Empty(window.TypeAhead.Shown);
        var typed = window.Editor.Document.Text;

        // ENTER on the new key opens the card for its text, and breaks no line.
        Press(window);
        await Settle(window);
        Assert.Equal(typed, window.Editor.Document.Text);
        Assert.Equal("drawer-sticks", window.PhraseCard.NewName);

        // Two lines, with SHIFT-ENTER between them.
        var box = await TypeInCard(window, "The drawer jams.");
        Press(window, RawInputModifiers.Shift);
        window.KeyTextInput("It gives at last.");
        await Settle(window);
        Assert.Equal("The drawer jams.\nIt gives at last.", box.Text!.Replace("\r\n", "\n"));

        // The key is the one typed: it is not remade from the text, and nothing is drawn over it.
        Assert.Equal("drawer-sticks", window.PhraseCard.NewName);
        Assert.Null(window.NameToBeInLine);
        Assert.Empty(NamesDrawn(window));
        Assert.Equal(typed, window.Editor.Document.Text);

        Press(window);

        await Until(window, () => window.Phrases?.Rows.Any(row => row.Key == "drawer-sticks") == true,
            "the story never composed clean with drawer-sticks in it");
        var text = Text(window);
        Assert.Contains("    phrase drawer-contents\n    phrase drawer-sticks\n", text);
        Assert.Contains("  unused-note:\n    Nobody ever reads this.\n  drawer-sticks:\n    The drawer jams.[br]\n    It gives at last.\n\ndefine phrases fr-FR\n", text);
        Assert.False(window.PhraseCard.IsVisible, "the card stayed open after ENTER");
        var nameEnd = text.IndexOf("    phrase drawer-sticks\n", StringComparison.Ordinal) + "    phrase drawer-sticks".Length;
        Assert.Equal(nameEnd, window.Editor.CaretOffset);

        // The compiler's own table: the phrase with that text, and a use on that line.
        var phrase = window.Phrases!.Rows.Single(row => row.Key == "drawer-sticks");
        Assert.Equal(new[] { "The drawer jams.[br] It gives at last." }, phrase.Texts);
        Assert.Equal(1, phrase.UseCount);
        var line = text[..nameEnd].Count(c => c == '\n') + 1;
        var use = window.Phrases.Sites.Single(site => site.Name == "drawer-sticks" && !site.IsDefinition);
        Assert.Equal(line, use.Span.Line);
        // And the line shows a pill.
        Assert.Contains(window.PillsInEditor, pill => !pill.Site.IsDefinition && pill.Site.Name == "drawer-sticks"
            && window.Editor.Document.GetLineByOffset(pill.StartOffset).LineNumber == line);

        // One undo takes the text back; the key the author typed is theirs and stays.
        window.UndoInEditor();

        Assert.Equal(typed, window.Editor.Document.Text);
    });

    [Fact]
    public Task tab_on_a_new_key_opens_the_card_for_it_as_enter_does() => WithStationer(async (window, _) =>
    {
        await TypeOnANewPhraseLine(window, "moth-flutters");
        var typed = window.Editor.Document.Text;

        PressTab(window);
        await Settle(window);

        Assert.Equal(typed, window.Editor.Document.Text);
        await TypeInCard(window, "Something small flies out.");
        Assert.Equal("moth-flutters", window.PhraseCard.NewName);
        Assert.Null(window.NameToBeInLine);
    });

    [Fact]
    public Task enter_on_an_empty_spot_and_on_a_name_the_story_has_is_a_new_line() => WithStationer(async (window, _) =>
    {
        await TypeOnANewPhraseLine(window, string.Empty);
        Assert.True(window.TypeAhead.IsVisible);
        var lines = window.Editor.Document.LineCount;

        Press(window);
        await Settle(window);

        Assert.False(window.PhraseCard.IsVisible, "ENTER on an empty spot opened the card");
        Assert.Equal(lines + 1, window.Editor.Document.LineCount);

        // And on a name the story already has.
        await Type(window, "phrase till-bell");
        Assert.True(window.TypeAhead.IsVisible);
        Press(window);
        await Settle(window);

        Assert.False(window.PhraseCard.IsVisible, "ENTER on an existing name opened the card");
        Assert.Equal(lines + 2, window.Editor.Document.LineCount);
    });

    [Fact]
    public Task write_new_text_with_a_key_typed_keeps_the_key_and_says_at_once_when_it_cannot_be_one() => WithStationer(async (window, _) =>
    {
        await TypeOnANewPhraseLine(window, "drawer-jams");
        await WriteNew(window, "The drawer jams.");
        Assert.Equal("drawer-jams", window.PhraseCard.NewName);
        Assert.Empty(NamesDrawn(window));
        Press(window);
        await Until(window, () => window.Phrases?.Rows.Any(row => row.Key == "drawer-jams") == true,
            "the story never composed clean with drawer-jams in it");
        Assert.Equal(new[] { "The drawer jams." }, window.Phrases!.Rows.Single(row => row.Key == "drawer-jams").Texts);

        // A word that cannot be a key: the card says so before anything is written, and keeps nothing.
        AddAfter(window, "    phrase drawer-jams", "\n    phrase");
        await Type(window, " Drawer");
        var typed = window.Editor.Document.Text;
        await WriteNew(window, "The drawer jams again.");
        Assert.Contains("“Drawer” cannot be a name: use lower-case letters, digits and hyphens, starting with a letter.", window.PhraseCard.Lines);
        Press(window);
        Assert.True(window.PhraseCard.IsVisible, "a refused key closed the card");
        Assert.Equal(typed, window.Editor.Document.Text);
    });

    [Fact]
    public Task a_key_whose_card_was_cancelled_stays_in_the_line_and_typing_in_the_editor_closes_its_card() => WithStationer(async (window, _) =>
    {
        await TypeOnANewPhraseLine(window, "draw");
        var typed = window.Editor.Document.Text;
        Press(window);
        await Settle(window);
        await TypeInCard(window, "The drawer opens.");

        await Type(window, "er-opens");

        Assert.False(window.PhraseCard.IsVisible, "the card stayed open after typing in the editor");
        Assert.Contains("    phrase drawer-contents\n    phrase drawer-opens\n", Text(window));
        Assert.DoesNotContain("drawer-opens:", Text(window));

        // Open it again for the longer key, cancel, and the key is still there with no text written.
        Press(window);
        await Settle(window);
        await TypeInCard(window, "The drawer opens.");
        var withKey = window.Editor.Document.Text;
        Push(window.PhraseCard.CancelButton!);
        await Settle(window);

        Assert.False(window.PhraseCard.IsVisible, "Cancel left the card open");
        Assert.Equal(withKey, window.Editor.Document.Text);
        Assert.NotEqual(typed, withKey);
    });

    [Fact]
    public Task a_phrase_is_written_straight_after_the_story_opens_from_the_table_its_build_left() => WithStationer(async (window, _) =>
    {
        // No check has run clean since the story opened: the table is the build's, which keeps no text.
        AddAfter(window, "    phrase drawer-contents", "\n    phrase");
        await Type(window, " ");
        var typed = window.Editor.Document.Text;

        await WriteNew(window, "A moth flutters out.");
        Assert.Equal("moth-flutters-out", window.NameToBeInLine);
        Assert.Equal(new[] { ("moth-flutters-out", 0) }, NamesDrawn(window));
        await window.EditCheckSettledAsync();
        Assert.True(window.IndexState.Display is { Ir: not null, SourceTexts: null },
            "the phrase table is not a build's: a check has run clean since the story opened");
        Push(window.PhraseCard.NewKeepButton!);

        await Until(window, () => window.Phrases?.Rows.Any(row => row.Key == "moth-flutters-out") == true,
            "the story never composed clean with moth-flutters-out in it");
        var text = Text(window);
        Assert.Contains("    phrase drawer-contents\n    phrase moth-flutters-out\n", text);
        Assert.Equal(text.IndexOf("    phrase moth-flutters-out\n", StringComparison.Ordinal) + "    phrase moth-flutters-out".Length,
            window.Editor.CaretOffset);
        Assert.Contains("  unused-note:\n    Nobody ever reads this.\n  moth-flutters-out:\n    A moth flutters out.\n\ndefine phrases fr-FR\n", text);

        window.UndoInEditor();
        Assert.Equal(typed, window.Editor.Document.Text);
    });

    [Fact]
    public Task in_a_story_with_no_phrases_section_the_section_is_made_and_the_marker_is_closed() =>
        WithStory(RefectoryCopy, async (window, _) =>
        {
            Assert.DoesNotContain("define phrases", Text(window));
            AddAfter(window, "  A small grey mouse with one torn ear.", " ");
            await Type(window, "{");
            Assert.True(window.TypeAhead.IsVisible, "no list opened after an open { in a description");
            Assert.Empty(window.TypeAhead.Shown);
            var typed = window.Editor.Document.Text;

            await WriteNew(window, "The mouse squeaks once.");
            Assert.Equal("mouse-squeaks-once", window.NameToBeInLine);
            Press(window);

            await Until(window, () => window.Phrases?.Rows.Any(row => row.Key == "mouse-squeaks-once") == true,
                "the story never composed clean with mouse-squeaks-once in it");
            var text = Text(window);
            Assert.Contains("  A small grey mouse with one torn ear. {mouse-squeaks-once}\n", text);
            Assert.EndsWith("end before\n\ndefine phrases en-US\n  mouse-squeaks-once:\n    The mouse squeaks once.\n", text);
            var nameEnd = text.IndexOf("{mouse-squeaks-once}", StringComparison.Ordinal) + "{mouse-squeaks-once}".Length;
            Assert.Equal(nameEnd, window.Editor.CaretOffset);
            var phrase = window.Phrases!.Rows.Single(row => row.Key == "mouse-squeaks-once");
            Assert.Equal(new[] { "The mouse squeaks once." }, phrase.Texts);
            Assert.Equal(1, phrase.UseCount);

            window.UndoInEditor();
            Assert.Equal(typed, window.Editor.Document.Text);
        });

    [Fact]
    public Task cancel_closes_the_card_and_leaves_the_line_as_it_was_typed() => WithStationer(async (window, _) =>
    {
        await TypeOnANewPhraseLine(window, string.Empty);
        var typed = window.Editor.Document.Text;
        await WriteNew(window, "The drawer sticks fast.");
        Assert.Equal(new[] { ("drawer-sticks-fast", 0) }, NamesDrawn(window));

        Push(window.PhraseCard.CancelButton!);
        await Settle(window);

        Assert.False(window.PhraseCard.IsVisible, "Cancel left the card open");
        Assert.Null(window.NameToBeInLine);
        Assert.Empty(NamesDrawn(window));
        Assert.Equal(typed, window.Editor.Document.Text);
        Assert.True(window.Editor.TextArea.IsFocused, "Cancel did not give the keyboard back to the editor");
    });

    [Fact]
    public Task a_name_already_taken_gets_the_next_word_of_the_text() => WithStationer(async (window, _) =>
    {
        await TypeOnANewPhraseLine(window, string.Empty);

        // pell-shrugged-off is a phrase of the story's, and the text has no fourth word yet.
        await WriteNew(window, "Pell shrugged off");
        Assert.Null(window.NameToBeInLine);
        Assert.Null(window.PhraseCard.NewName);
        Assert.Empty(NamesDrawn(window));

        window.KeyTextInput(" again.");
        await Settle(window);

        Assert.Equal("pell-shrugged-off-again", window.NameToBeInLine);
        Assert.Equal("pell-shrugged-off-again", window.PhraseCard.NewName);
    });

    [Fact]
    public Task a_text_that_gives_no_name_is_refused_in_the_card_and_nothing_is_changed() => WithStationer(async (window, _) =>
    {
        await TypeOnANewPhraseLine(window, string.Empty);
        var typed = window.Editor.Document.Text;
        await WriteNew(window, "The");
        Assert.Null(window.NameToBeInLine);
        Assert.Empty(NamesDrawn(window));

        Press(window);

        Assert.True(window.PhraseCard.IsVisible, "a refused text closed the card");
        Assert.Contains(window.PhraseCard.Lines, line => line.StartsWith("I couldn’t make a new name from that text.", StringComparison.Ordinal));
        Assert.Equal(typed, window.Editor.Document.Text);
    });

    [Fact]
    public Task a_blank_text_is_refused_in_the_card_and_nothing_is_changed() => WithStationer(async (window, _) =>
    {
        await TypeOnANewPhraseLine(window, string.Empty);
        var typed = window.Editor.Document.Text;
        await WriteNew(window, "   ");

        Press(window);

        Assert.True(window.PhraseCard.IsVisible, "a refused text closed the card");
        Assert.Contains("A phrase needs some text.", window.PhraseCard.Lines);
        Assert.Equal(typed, window.Editor.Document.Text);
    });

    [Fact]
    public Task tab_on_an_empty_spot_makes_the_key_from_the_text_and_moving_the_caret_takes_it_out_of_the_line() =>
        WithStationer(async (window, _) =>
        {
            await TypeOnANewPhraseLine(window, string.Empty);
            var typed = window.Editor.Document.Text;

            PressTab(window);
            await Settle(window);

            Assert.Equal(typed, window.Editor.Document.Text);
            await TypeInCard(window, "The drawer sticks fast.");
            Assert.Equal("drawer-sticks-fast", window.PhraseCard.NewName);
            Assert.Equal("drawer-sticks-fast", window.NameToBeInLine);
            Assert.Equal(new[] { ("drawer-sticks-fast", 0) }, NamesDrawn(window));

            window.Editor.CaretOffset -= 1;
            await Settle(window);

            Assert.False(window.PhraseCard.IsVisible, "the card stayed open after the caret moved");
            Assert.Null(window.NameToBeInLine);
            Assert.Empty(NamesDrawn(window));
            Assert.Equal(typed, window.Editor.Document.Text);
        });

    [Fact]
    public Task a_key_typed_after_an_open_brace_is_kept_and_closed() => WithStory(RefectoryCopy, async (window, _) =>
    {
        AddAfter(window, "  A small grey mouse with one torn ear.", " ");
        await Type(window, "{mouse-squeak");
        Assert.True(window.TypeAhead.IsVisible, "no list opened on a key typed after an open {");
        var typed = window.Editor.Document.Text;

        Press(window);
        await Settle(window);
        await TypeInCard(window, "It squeaks.");
        Assert.Equal("mouse-squeak", window.PhraseCard.NewName);
        Press(window);

        await Until(window, () => window.Phrases?.Rows.Any(row => row.Key == "mouse-squeak") == true,
            "the story never composed clean with mouse-squeak in it");
        var text = Text(window);
        Assert.Contains("  A small grey mouse with one torn ear. {mouse-squeak}\n", text);
        Assert.EndsWith("end before\n\ndefine phrases en-US\n  mouse-squeak:\n    It squeaks.\n", text);
        Assert.Equal(text.IndexOf("{mouse-squeak}", StringComparison.Ordinal) + "{mouse-squeak}".Length, window.Editor.CaretOffset);

        window.UndoInEditor();
        Assert.Equal(typed, window.Editor.Document.Text);
    });

    [Fact]
    public Task choosing_a_name_after_an_open_brace_writes_the_brace_that_closes_it() => WithStationer(async (window, _) =>
    {
        AddAfter(window, "  A shallow drawer.", " ");
        await Type(window, "{");
        Assert.True(window.TypeAhead.IsVisible, "no list opened after an open { in a description");
        var row = window.TypeAhead.NameButtons[window.TypeAhead.Shown.ToList().FindIndex(entry => entry.Label == "till-bell")];

        Push(row);
        await Settle(window);

        var text = Text(window);
        Assert.Contains("  A shallow drawer. {till-bell}\n", text);
        Assert.Equal(text.IndexOf("{till-bell}", StringComparison.Ordinal) + "{till-bell}".Length, window.Editor.CaretOffset);
    });

    [Fact]
    public Task a_phrase_written_from_an_imported_file_changes_both_files_and_one_undo_takes_both_back() =>
        WithStationer(async (window, project) =>
        {
            var storyBefore = window.CurrentText(project.StoryFile)!;
            await window.OpenAsync(Path.Combine(project.Folder, "back-shelf.chord"));
            AddAfter(window, "    phrase dusty-label", "\n    phrase");
            await Type(window, " ");
            Assert.True(window.TypeAhead.IsVisible, "no list opened in the imported file");
            Assert.Contains("till-bell", window.TypeAhead.Shown.Select(entry => entry.Label));
            var typed = window.Editor.Document.Text;

            await WriteNew(window, "Dust rises in a cloud.");
            Press(window);

            await Until(window, () => window.Phrases?.Rows.Any(row => row.Key == "dust-rises-in") == true,
                "the story never composed clean with dust-rises-in in it");
            // The name in the imported file, which is the one in view, and the text in the story file's list.
            Assert.Contains("    phrase dusty-label\n    phrase dust-rises-in\n", Text(window));
            Assert.Contains("  unused-note:\n    Nobody ever reads this.\n  dust-rises-in:\n    Dust rises in a cloud.\n\ndefine phrases fr-FR\n",
                window.CurrentText(project.StoryFile)!.Replace("\r\n", "\n"));

            window.UndoInEditor();

            Assert.Equal(typed, window.Editor.Document.Text);
            Assert.Equal(storyBefore, window.CurrentText(project.StoryFile));
        });

    [Fact]
    public Task the_list_follows_the_last_key_when_a_second_is_typed_before_the_first_is_answered() => WithStationer(async (window, _) =>
    {
        AddAfter(window, "    phrase drawer-contents", "\n    phrase");
        window.Editor.TextArea.Focus();
        window.KeyTextInput(" t");
        window.UpdateLayout();
        // The ask for " t" goes out; the next key is typed without waiting for its answer.
        await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
        window.KeyTextInput("i");
        window.UpdateLayout();
        await window.TypeAheadSettledAsync();
        window.UpdateLayout();

        Assert.True(window.TypeAhead.IsVisible);
        Assert.Equal(new[] { "till-bell", "till-note" }, window.TypeAhead.Shown.Select(entry => entry.Label));
    });

    [Fact]
    public Task closing_the_window_stops_the_service() => WithStationer(async (window, _) =>
    {
        var id = Assert.NotNull(window.Completion!.ProcessId);
        static bool Running(int id)
        {
            try
            {
                using var process = System.Diagnostics.Process.GetProcessById(id);
                return !process.HasExited;
            }
            catch (ArgumentException) { return false; }
        }
        Assert.True(Running(id), "the completion service was not running before the window closed");

        window.Close();

        Assert.Null(window.Completion);
        for (var i = 0; i < 300 && Running(id); i++) await Task.Delay(10);
        Assert.False(Running(id), "the completion service outlived its window");
    });

    [Fact]
    public Task two_changes_at_one_place_land_with_the_second_before_the_first() => WithStationer((window, project) =>
    {
        // What AddWhereUsed relies on when a name is written at the very end of a file and a
        // new section follows it: the text's change is first in the list, the name's second.
        var story = Path.GetFullPath(project.StoryFile);
        var before = window.Editor.Document.Text;
        var transaction = new SourceTransaction("two at the end", new[]
        {
            new SourceChange(story, before.Length, 0, "\n## the text"),
            new SourceChange(story, before.Length, 0, "the-name"),
        }, new Dictionary<string, string> { [story] = before });

        Assert.IsType<TransactionResult.Landed>(window.Land(transaction));

        Assert.Equal(before + "the-name\n## the text", window.Editor.Document.Text);
        return Task.CompletedTask;
    });
}
