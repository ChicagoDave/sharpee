// The name made from a phrase's text (issue 932; David, 2026-12-17: D-12).
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using PaneHost.Shell;

namespace PaneHost.Tests;

public sealed class PhraseNamingTests
{
    private static string? Name(string text, params string[] taken) => PhraseNaming.FromText(text, taken.Contains);

    [Theory]
    [InlineData("The shop bell rings twice, sharply.", "shop-bell-rings")]
    [InlineData("An ink-blot on the page.", "ink-blot-on")]
    [InlineData("Mr Pell's ledger is shut.", "mr-pells-ledger")]
    [InlineData("A café at the end.", "cafe-at-end")]
    [InlineData("No sale.", "no-sale")]
    [InlineData("3 coins lie on the counter.", "coins-lie-on")]
    [InlineData("The bell[br]rings {window-card} loudly.", "bell-rings-loudly")]
    [InlineData("A [em:broad] nib for you.", "broad-nib-for")]
    public void the_first_three_words_that_are_not_articles(string text, string name) =>
        Assert.Equal(name, Name(text));

    [Fact]
    public void a_taken_name_gains_the_next_word_until_one_is_free()
    {
        const string text = "The shop bell rings twice, sharply.";

        Assert.Equal("shop-bell-rings-twice", Name(text, "shop-bell-rings"));
        Assert.Equal("shop-bell-rings-twice-sharply", Name(text, "shop-bell-rings", "shop-bell-rings-twice"));
    }

    [Theory]
    [InlineData("The shop bell.", "shop-bell")]
    [InlineData("A, an, the.", "")]
    [InlineData("42!", "")]
    public void there_is_no_name_when_the_words_run_out(string text, string taken) =>
        Assert.Null(Name(text, taken));

    [Theory]
    [InlineData("till-bell", true)]
    [InlineData("nib2", true)]
    [InlineData("br", false)]
    [InlineData("if.action.taking", false)]
    [InlineData("Till-bell", false)]
    [InlineData("2nd", false)]
    [InlineData("till bell", false)]
    [InlineData("", false)]
    public void a_typed_name_is_lower_case_letters_digits_and_hyphens(string name, bool isName) =>
        Assert.Equal(isName, PhraseNaming.IsName(name));
}
