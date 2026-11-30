// The Avalonia editor's colouring rules, read off a real lex of real Chord source.
//
// Each case builds the editor bridge from the checkout, lexes a snippet through
// ChordLexerService exactly as ShellWindow does, applies ChordColorizer, and reads back the
// brush a column is drawn with. The rules under test are SyntaxHighlighter.swift's, so each
// case names the macOS test it mirrors: the written-form `of` (#844), property keys, an
// IFID's digits, comparisons, and the Appearance flip that recolours the syntax (row 23).
//
// STUB JUSTIFICATION (rule 13a): none. The bundle, node, the service and the document are
// the real ones.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's editor.

using Avalonia.Media;
using AvaloniaEdit.Document;
using PaneHost.Editor;
using PaneHost.Hosting;
using PaneHost.Theme;

namespace PaneHost.Tests;

// ThemeTokens is process-wide, and one case flips it. Every body runs on the headless UI
// thread, because an AvaloniaEdit TextDocument answers only the thread that made it.
[Collection(AppStateCollection.Name)]
public sealed class ChordColorizerRealPathTests
{
    /// <summary>A coloured document: the colorizer after a real lex, and the document it read.</summary>
    private sealed record Colored(ChordColorizer Colorizer, TextDocument Document)
    {
        /// <summary>The brush at the first character of the <paramref name="occurrence"/>th match of <paramref name="needle"/>.</summary>
        public IBrush? At(string needle, int occurrence = 0)
        {
            var offset = -1;
            for (var i = 0; i <= occurrence; i++)
            {
                offset = Document.Text.IndexOf(needle, offset + 1, StringComparison.Ordinal);
                Assert.True(offset >= 0, $"the source has no occurrence {occurrence} of `{needle}`");
            }
            var location = Document.GetLocation(offset);
            return Colorizer.BrushAt(location.Line, location.Column);
        }
    }

    private static async Task<Colored> ColorAsync(string source)
    {
        await ChordLexerServiceRealPathTests.BuildBridgeAsync();
        using var service = new ChordLexerService(RepoPaths.Node, RepoPaths.EditorBridge);
        await service.StartAsync();
        var document = new TextDocument(source);
        var colorizer = new ChordColorizer();
        colorizer.Apply(await service.LexAsync(source), service.Kinds, document);
        return new Colored(colorizer, document);
    }

    // Mirrors SyntaxHighlighterTests.testTheWrittenFormOfColorsWithItsDeclarationAndProseOfDoesNot.
    [Fact]
    public Task the_written_form_of_colors_with_its_declaration_and_prose_of_does_not() =>
        HeadlessShell.RunAsync(async () =>
    {
        var colored = await ColorAsync(
            "create the cactus\n"
            + "  a thing, scenery, plural of cactus\n"
            + "  aka pot of earth\n"
            + "\n"
            + "  A cactus made of spines.\n"
            + "\n"
            + "create the mouse\n"
            + "  a thing, singular of mice\n");

        Assert.Same(ThemeTokens.TokenKeyword, colored.At("plural"));
        Assert.Same(ThemeTokens.TokenKeyword, colored.At("of cactus"));
        Assert.Same(ThemeTokens.TokenKeyword, colored.At("of mice"));
        Assert.Null(colored.At("of earth"));
        Assert.Null(colored.At("of spines"));
        Assert.Null(colored.At("cactus\n  aka"));
    });

    // Mirrors testStoryPropertiesColorDistinctlyFromStructuralKeywords and testAnIfidValueIsNotPartlyColoredAsANumber.
    [Fact]
    public Task header_keys_color_as_properties_and_an_ifid_has_no_number_in_it() =>
        HeadlessShell.RunAsync(async () =>
    {
        var colored = await ColorAsync(
            "story\n"
            + "  title: The Folly at Fernhill\n"
            + "  ifid: 8221EC69-3D96-4F60-A057-99D1FE72000F\n"
            + "  states: evening, midnight\n"
            + "\n"
            + "  The title of the folly.\n");

        Assert.Same(ThemeTokens.TokenType, colored.At("title:"));
        Assert.Same(ThemeTokens.TokenType, colored.At("ifid"));
        Assert.Same(ThemeTokens.TokenKeyword, colored.At("states"));
        Assert.Null(colored.At("title of"));
        Assert.Null(colored.At("8221"));
        Assert.Null(colored.At("3D96"));
        Assert.NotEqual(ThemeTokens.TokenType.Color, ThemeTokens.TokenKeyword.Color);
    });

    // Mirrors testHighlightHandlesCounterComparisons and testHighlightColorsCommentLineWhole.
    [Fact]
    public Task comparisons_color_as_keywords_numbers_as_numbers_and_comments_whole() =>
        HeadlessShell.RunAsync(async () =>
    {
        var colored = await ColorAsync("## a note\n  when strikes >= 3\n  say \"hi\"\n");

        Assert.Same(ThemeTokens.TokenKeyword, colored.At(">="));
        Assert.Same(ThemeTokens.TokenNumber, colored.At("3"));
        Assert.Same(ThemeTokens.TokenString, colored.At("\"hi\""));
        Assert.Same(ThemeTokens.TokenComment, colored.At("note"));
        Assert.Null(colored.At("strikes"));
    });

    // Row 23: the runs hold ThemeTokens' live brushes, so an Appearance flip recolours them.
    [Fact]
    public Task an_appearance_flip_recolors_the_syntax_to_the_light_and_dark_pairs() =>
        HeadlessShell.RunAsync(async () =>
    {
        var wasDark = ThemeTokens.IsDark;
        try
        {
            var colored = await ColorAsync("create the Lab\n  a room\n  says \"Dust.\"\n");
            var keyword = Assert.IsAssignableFrom<ISolidColorBrush>(colored.At("create"));
            var text = Assert.IsAssignableFrom<ISolidColorBrush>(colored.At("\"Dust"));

            ThemeTokens.Apply(false);
            Assert.Equal(Color.Parse("#8839EF"), keyword.Color);
            Assert.Equal(Color.Parse("#40A02B"), text.Color);

            ThemeTokens.Apply(true);
            Assert.Equal(Color.Parse("#CBA6F7"), keyword.Color);
            Assert.Equal(Color.Parse("#A6E3A1"), text.Color);
        }
        finally
        {
            ThemeTokens.Apply(wasDark);
        }
    });
}
