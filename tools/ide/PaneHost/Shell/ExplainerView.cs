// The yellow explainer a tab opens with (ADR-411 D8).
//
// A tab that needs explaining opens with ONE yellow section that says what the tab is. Items
// do not carry their own (David: "The yellow explainer is for the entire tab - not individual
// items"). This is that section: an optional heading and a sentence or two, on the canvas's
// yellow. The view that owns a tab places one above its content and sets its words; the words
// live with the tab that says them (Research's are in WorldResearch).
//
// Public interface: ExplainerView (Heading, Body).
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia;
using Avalonia.Controls;
using Avalonia.Media;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>One yellow section saying what a tab is.</summary>
public sealed class ExplainerView : Border
{
    private readonly TextBlock _heading = new()
    {
        FontWeight = FontWeight.SemiBold, TextWrapping = TextWrapping.Wrap,
        Foreground = ThemeTokens.Foreground, IsVisible = false,
    };

    private readonly TextBlock _body = new()
    {
        TextWrapping = TextWrapping.Wrap, Foreground = ThemeTokens.Foreground,
    };

    /// <summary>The heading above the words, or null for none.</summary>
    public string? Heading
    {
        get => _heading.IsVisible ? _heading.Text : null;
        set
        {
            _heading.Text = value ?? "";
            _heading.IsVisible = !string.IsNullOrEmpty(value);
        }
    }

    /// <summary>The words: what this tab is, in a sentence or two.</summary>
    public string Body
    {
        get => _body.Text ?? "";
        set => _body.Text = value;
    }

    public ExplainerView()
    {
        Background = ThemeTokens.ExplainerBackground;
        Padding = new Thickness(10, 7);
        Child = new StackPanel { Spacing = 3, Children = { _heading, _body } };
        // Panel text, in the author's font and size.
        FontPreference.Changed += ApplyFont;
        ApplyFont();
    }

    /// <summary>Sets both lines to the panel font the author chose.</summary>
    private void ApplyFont()
    {
        _heading.FontFamily = _body.FontFamily = FontPreference.PanelFamily;
        _heading.FontSize = FontPreference.PanelSize;
        _body.FontSize = FontPreference.PanelSize - 1;
    }
}
