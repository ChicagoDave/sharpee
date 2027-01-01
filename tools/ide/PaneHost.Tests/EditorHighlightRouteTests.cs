// The Avalonia editor re-colours as the author types, indents on Return and marks matched
// brackets, as the macOS head does (parity rows 23, 27, 28).
//
// The macOS head re-highlights the whole document on every edit
// (EditorViewController.textDidChange). Before Phase 5 the Avalonia head coloured a document
// only when it was opened or switched to, so new text stayed plain until the author changed
// tabs. These cases drive the real ShellWindow, with the real lexer service started, through
// edits to its document, and read the colours back off its colorizer. The Return and caret
// cases press the key through the headless input system and read the document and the bracket
// mark back.
//
// STUB JUSTIFICATION (rule 13a): the pane door is RecordingPaneDoor, the harness's scaffolding,
// whose real path is the `--app-exit-state` run; nothing here reaches a pane. The lexer bundle,
// node and the service are the real ones.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's editor.

using Avalonia.Headless;
using Avalonia.Input;
using Avalonia.Threading;
using PaneHost.Shell;
using PaneHost.Theme;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class EditorHighlightRouteTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "highlight-" + Guid.NewGuid().ToString("N"));

    public EditorHighlightRouteTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    private async Task<ShellWindow> OpenAsync(string text)
    {
        await ChordLexerServiceRealPathTests.BuildBridgeAsync();
        var folder = Path.Combine(_scratch, "larder");
        Directory.CreateDirectory(folder);
        File.WriteAllText(Path.Combine(folder, "larder.story"), text);

        var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
        window.Show();
        await window.StartEditorAsync();
        await window.OpenProjectAsync(StoryProject.Resolve(Path.Combine(folder, "larder.story"))!);
        return window;
    }

    /// <summary>Yields to the UI thread until <paramref name="done"/> holds, for up to five seconds.</summary>
    private static async Task Until(Func<bool> done)
    {
        for (var i = 0; i < 250 && !done(); i++)
        {
            await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
            await Task.Delay(20);
        }
    }

    [Fact]
    public Task typed_text_is_coloured_without_switching_documents() =>
        HeadlessShell.RunAsync(async () =>
        {
            var window = await OpenAsync("story: Larder\n\n  The whetstone rests here.\n");
            try
            {
                Assert.Same(ThemeTokens.TokenKeyword, window.Colorizer.BrushAt(1, 1));
                Assert.Null(window.Colorizer.BrushAt(4, 1));

                window.Editor.Document.Insert(window.Editor.Document.TextLength, "create the crock\n");
                await Until(() => window.Colorizer.BrushAt(4, 1) is not null);

                Assert.Same(ThemeTokens.TokenKeyword, window.Colorizer.BrushAt(4, 1));
                Assert.Null(window.Colorizer.BrushAt(4, 8));
            }
            finally
            {
                window.Close();
            }
        });

    [Fact]
    public Task a_burst_of_edits_ends_coloured_against_the_last_text() =>
        HeadlessShell.RunAsync(async () =>
        {
            var window = await OpenAsync("story: Larder\n\n");
            try
            {
                // Each insert lands while the previous edit's lex may still be out; the passes
                // coalesce, and the colours that stand must describe the text as it ends.
                foreach (var ch in "create some jar\n  a thing, plural of jar\n")
                    window.Editor.Document.Insert(window.Editor.Document.TextLength, ch.ToString());
                await Until(() => window.Colorizer.BrushAt(4, 19) is not null);

                Assert.Equal("create some jar", window.Editor.Document.GetText(window.Editor.Document.GetLineByNumber(3)));
                Assert.Same(ThemeTokens.TokenKeyword, window.Colorizer.BrushAt(3, 1));
                Assert.Same(ThemeTokens.TokenKeyword, window.Colorizer.BrushAt(4, 12));
                Assert.Same(ThemeTokens.TokenKeyword, window.Colorizer.BrushAt(4, 19));
                Assert.Null(window.Colorizer.BrushAt(4, 22));
            }
            finally
            {
                window.Close();
            }
        });

    [Fact]
    public Task return_carries_the_indent_adds_a_level_after_a_bracket_and_undoes_as_one_edit() =>
        HeadlessShell.RunAsync(async () =>
        {
            const string text = "story: Larder\n\n  create the jar (\n";
            var window = await OpenAsync(text);
            try
            {
                var document = window.Editor.Document;
                window.Editor.CaretOffset = document.GetLineByNumber(3).EndOffset;
                window.Editor.TextArea.Focus();
                window.KeyPressQwerty(PhysicalKey.Enter, RawInputModifiers.None);
                await Until(() => document.LineCount == 5);

                Assert.Equal("  create the jar (", document.GetText(document.GetLineByNumber(3)));
                Assert.Equal("    ", document.GetText(document.GetLineByNumber(4)));
                Assert.Equal(4, window.Editor.TextArea.Caret.Line);
                Assert.Equal(5, window.Editor.TextArea.Caret.Column);

                window.Editor.CaretOffset = document.GetLineByNumber(4).EndOffset;
                window.Editor.Document.Insert(window.Editor.CaretOffset, "a thing");
                window.KeyPressQwerty(PhysicalKey.Enter, RawInputModifiers.None);
                await Until(() => document.LineCount == 6);
                Assert.Equal("    ", document.GetText(document.GetLineByNumber(5)));

                window.Editor.Undo();
                Assert.Equal(5, document.LineCount);
                Assert.Equal("    a thing", document.GetText(document.GetLineByNumber(4)));
            }
            finally
            {
                window.Close();
            }
        });

    /// <summary>The number of the first line that reads exactly <paramref name="text"/>.</summary>
    private static int LineReading(ShellWindow window, string text)
    {
        var document = window.Editor.Document;
        for (var number = 1; number <= document.LineCount; number++)
            if (document.GetText(document.GetLineByNumber(number)) == text) return number;
        Assert.Fail($"no line reads \"{text}\"");
        return 0;
    }

    [Fact]
    public Task indentation_is_drawn_twice_as_wide_and_the_text_and_columns_are_untouched() =>
        HeadlessShell.RunAsync(async () =>
        {
            const string text = "story: Larder\n\na    b c\n  one\n    two\n";
            var window = await OpenAsync(text);
            try
            {
                var view = window.Editor.TextArea.TextView;
                await Until(() => view.VisualLinesValid);
                view.EnsureVisualLines();
                double X(int line, int column) => view.GetVisualPosition(
                    new AvaloniaEdit.TextViewPosition(line, column), AvaloniaEdit.Rendering.VisualYPosition.LineTop).X;

                var reference = LineReading(window, "a    b c");
                var one = LineReading(window, "  one");
                var two = LineReading(window, "    two");

                // The yardstick is a letter: in a fixed-pitch face a space that is not widened
                // is exactly as wide as one. Only leading spaces are widened, so the four
                // after "a" and the one between "b" and "c" are measured against it.
                var letter = X(reference, 2) - X(reference, 1);
                Assert.True(letter > 0, "the headless text layout gave a letter no width");
                var fourSpaces = X(reference, 6) - X(reference, 2);
                Assert.Equal(4 * letter, fourSpaces, 3);
                Assert.Equal(letter, X(reference, 8) - X(reference, 7), 3);

                // One two-space level is as wide as those four; two levels, as wide as eight.
                Assert.Equal(fourSpaces, X(one, 3) - X(one, 1), 3);
                Assert.Equal(2 * fourSpaces, X(two, 5) - X(two, 1), 3);
                // Each leading space is its own stop, half a level wide.
                Assert.Equal(fourSpaces / 2, X(one, 2) - X(one, 1), 3);

                // The document and its columns are what they were.
                Assert.Equal("  one", window.Editor.Document.GetText(window.Editor.Document.GetLineByNumber(one)));
                window.Editor.CaretOffset = window.Editor.Document.GetLineByNumber(one).Offset + 2;
                Assert.Equal(3, window.Editor.TextArea.Caret.Column);
                Assert.Equal('o', window.Editor.Document.GetCharAt(window.Editor.CaretOffset));
            }
            finally
            {
                window.Close();
            }
        });

    [Fact]
    public Task tab_inserts_a_level_of_spaces_and_shift_tab_takes_one_away_and_no_tab_character_is_written() =>
        HeadlessShell.RunAsync(async () =>
        {
            const string text = "story: Larder\n\ncreate the jar\n";
            var window = await OpenAsync(text);
            try
            {
                var document = window.Editor.Document;
                var line = LineReading(window, "create the jar");
                string Line() => document.GetText(document.GetLineByNumber(line));

                window.Editor.CaretOffset = document.GetLineByNumber(line).Offset;
                window.Editor.TextArea.Focus();

                // Shift+Tab on a line with no indentation has nothing to take away. The Tab
                // after it is what the wait is on, so the Shift+Tab has been handled by then.
                window.KeyPressQwerty(PhysicalKey.Tab, RawInputModifiers.Shift);
                window.KeyPressQwerty(PhysicalKey.Tab, RawInputModifiers.None);
                await Until(() => Line() != "create the jar");
                Assert.Equal("  create the jar", Line());

                window.KeyPressQwerty(PhysicalKey.Tab, RawInputModifiers.None);
                await Until(() => Line() != "  create the jar");
                Assert.Equal("    create the jar", Line());

                // From the middle of a level, Tab goes to the next level, not two spaces on.
                document.Insert(document.GetLineByNumber(line).Offset, " ");
                window.Editor.CaretOffset = document.GetLineByNumber(line).Offset + 5;
                window.KeyPressQwerty(PhysicalKey.Tab, RawInputModifiers.None);
                await Until(() => Line() != "     create the jar");
                Assert.Equal("      create the jar", Line());

                window.KeyPressQwerty(PhysicalKey.Tab, RawInputModifiers.Shift);
                await Until(() => Line() != "      create the jar");
                Assert.Equal("    create the jar", Line());

                // Tab inside the line's text, after "create": spaces to the next level there too.
                window.Editor.CaretOffset = document.GetLineByNumber(line).Offset + "    create".Length;
                window.KeyPressQwerty(PhysicalKey.Tab, RawInputModifiers.None);
                await Until(() => Line() != "    create the jar");
                Assert.Equal("    create   the jar", Line());

                Assert.DoesNotContain('\t', document.Text);
            }
            finally
            {
                window.Close();
            }
        });

    [Fact]
    public Task a_caret_beside_a_bracket_marks_its_partner_and_moving_off_clears_it() =>
        HeadlessShell.RunAsync(async () =>
        {
            const string text = "story: Larder\n\n  when (the jar [is open])\n";
            var window = await OpenAsync(text);
            try
            {
                var open = text.IndexOf('(');
                var close = text.IndexOf(')');

                window.Editor.CaretOffset = open + 1;
                Assert.Equal((open, close), window.Brackets.Pair);
                Assert.Same(window.Editor.Document, window.Brackets.Document);

                window.Editor.CaretOffset = text.IndexOf(']') + 1;
                Assert.Equal((text.IndexOf(']'), text.IndexOf('[')), window.Brackets.Pair);

                window.Editor.CaretOffset = text.IndexOf("jar", StringComparison.Ordinal) + 1;
                Assert.Null(window.Brackets.Pair);
            }
            finally
            {
                window.Close();
            }
        });
}
