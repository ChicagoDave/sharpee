// The band a jump leaves across its line (PaneHost/Editor/RevealedLine.cs): what Show records,
// what Clear forgets, and the lines Show refuses. The routes that show and clear it are tested
// where they live: the Map and Research in WorldIncompleteRealPathTests, a Tests card in
// ShellWindowRouteTests, a Problems row in ReportGroupRouteTests.
//
// Owner context: tools/ide — the Avalonia desktop head's tests.

using AvaloniaEdit.Document;
using PaneHost.Editor;
using Xunit;

namespace PaneHost.Tests;

public sealed class RevealedLineTests
{
    [Fact]
    public void show_records_the_document_and_the_line_and_a_second_show_replaces_the_first()
    {
        var band = new RevealedLine();
        var first = new TextDocument("one\ntwo\nthree");
        var second = new TextDocument("alpha\nbeta");
        Assert.Null(band.Line);
        Assert.Null(band.Document);

        band.Show(first, 3);
        Assert.Equal(3, band.Line);
        Assert.Same(first, band.Document);

        band.Show(second, 1);
        Assert.Equal(1, band.Line);
        Assert.Same(second, band.Document);
    }

    [Fact]
    public void clear_forgets_the_line_and_the_document()
    {
        var band = new RevealedLine();
        band.Show(new TextDocument("one\ntwo"), 2);
        Assert.Equal(2, band.Line);

        band.Clear();

        Assert.Null(band.Line);
        Assert.Null(band.Document);
    }

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    [InlineData(3)]
    public void a_line_the_document_does_not_have_is_refused_and_the_earlier_band_stays(int line)
    {
        var band = new RevealedLine();
        var document = new TextDocument("one\ntwo");
        band.Show(document, 1);

        var refused = Assert.Throws<ArgumentOutOfRangeException>(() => band.Show(document, line));

        Assert.Equal("line", refused.ParamName);
        Assert.Equal(1, band.Line);
        Assert.Same(document, band.Document);
    }
}
