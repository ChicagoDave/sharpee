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
                foreach (var ch in "create the jar\n  a thing, plural of jar\n")
                    window.Editor.Document.Insert(window.Editor.Document.TextLength, ch.ToString());
                await Until(() => window.Colorizer.BrushAt(4, 19) is not null);

                Assert.Equal("create the jar", window.Editor.Document.GetText(window.Editor.Document.GetLineByNumber(3)));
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
