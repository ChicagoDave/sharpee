// The explanation half of the report group's Game errors tab (ADR-411 D6): a readable
// Sharpee explainer for the selected Play runtime error — its translated title, where it
// happened (a link into the editor), what happened, how to fix it, and the original error,
// which is always shown (ADR-181). It sits under the list (GameErrorsView) in the same tab;
// until ADR-411 it was a right-hand tab of its own, "Diagnosis".
//
// Ported from SharpeeIDE/Play/ErrorDiagnosisView.swift: the same order, the same headers
// ("What happened", "How to fix", "Original error", upper-cased), the same "file:line  ↗"
// link, and the same "Select a game error to see its explanation" empty state.
//
// Public interface: ErrorDiagnosisView (Show, Clear, Shown, Sections, OpenPrimaryLocation,
// OpenLocation).
// Owner context: tools/ide — the Avalonia desktop head's shell (report group).

using Avalonia;
using Avalonia.Controls;
using Avalonia.Input;
using Avalonia.Layout;
using Avalonia.Media;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>The explanation of one game error, shown under the list in the Game errors tab.</summary>
public sealed class ErrorDiagnosisView : Grid
{
    /// <summary>The header over the explanation.</summary>
    public const string WhatHappenedHeader = "What happened";

    /// <summary>The header over the fix.</summary>
    public const string HowToFixHeader = "How to fix";

    /// <summary>The header over the raw error.</summary>
    public const string OriginalErrorHeader = "Original error";

    /// <summary>What the tab says with no error focused.</summary>
    public const string EmptyText = "Select a game error to see its explanation";

    private readonly StackPanel _body = new() { Margin = new Thickness(14), Spacing = 0 };
    private readonly ScrollViewer _scroll;
    private readonly TextBlock _empty = new()
    {
        Text = EmptyText, FontSize = 11,
        HorizontalAlignment = HorizontalAlignment.Center, VerticalAlignment = VerticalAlignment.Center,
    };
    private readonly List<(string Header, string Text)> _sections = new();
    private PlayConsoleError? _shown;

    /// <summary>Raised when the location link is clicked, with the place to open.</summary>
    public event Action<SourceLocation>? OpenLocation;

    /// <summary>The error explained, or null when the tab is empty.</summary>
    public PlayConsoleError? Shown => _shown;

    /// <summary>
    /// What the tab shows, in order, as (header, text): the title under an empty header,
    /// the location link under "Location" when there is one, then the explanation, the fix
    /// and the original error under their headers. Empty when nothing is shown.
    /// </summary>
    public IReadOnlyList<(string Header, string Text)> Sections => _sections;

    /// <summary>Builds the empty tab.</summary>
    public ErrorDiagnosisView()
    {
        _scroll = new ScrollViewer
        {
            Content = _body,
            HorizontalScrollBarVisibility = Avalonia.Controls.Primitives.ScrollBarVisibility.Disabled,
            VerticalScrollBarVisibility = Avalonia.Controls.Primitives.ScrollBarVisibility.Auto,
        };
        Children.Add(_scroll);
        Children.Add(_empty);
        Clear();
        ThemeTokens.Changed += Redraw;
        // The body is panel text in the author's font; the original error stays fixed pitch.
        FontPreference.Changed += Redraw;
    }

    /// <summary>Rebuilds what is shown, for a flipped palette or a changed font.</summary>
    private void Redraw()
    {
        if (_shown is { } shown) Show(shown); else Clear();
    }

    /// <summary>Puts the author's font family on the tab; the blocks inherit it and set their own sizes.</summary>
    private void ApplyFont()
    {
        Avalonia.Controls.Documents.TextElement.SetFontFamily(this, FontPreference.PanelFamily);
        _empty.FontSize = FontPreference.PanelSize - 1;
    }

    /// <summary>Empties the tab.</summary>
    public void Clear()
    {
        _shown = null;
        _sections.Clear();
        _body.Children.Clear();
        ApplyFont();
        _empty.Foreground = ThemeTokens.ForegroundFaint;
        _scroll.IsVisible = false;
        _empty.IsVisible = true;
    }

    /// <summary>Explains one error, replacing whatever was shown.</summary>
    /// <param name="error">The focused error.</param>
    public void Show(PlayConsoleError error)
    {
        ArgumentNullException.ThrowIfNull(error);
        _shown = error;
        _sections.Clear();
        _body.Children.Clear();
        ApplyFont();
        var size = FontPreference.PanelSize;
        var translation = error.Translation;

        AddLine(string.Empty, translation.Title, size + 2, FontWeight.SemiBold, ThemeTokens.Foreground, mono: false);
        if (error.PrimaryLocation is { } location)
        {
            var text = $"{Path.GetFileName(location.File)}:{location.Line}  ↗";
            _sections.Add(("Location", text));
            var link = new TextBlock
            {
                Text = text, FontSize = size - 1, Foreground = ThemeTokens.Accent,
                Cursor = new Cursor(StandardCursorType.Hand), Margin = new Thickness(0, 0, 0, 14),
                Background = Brushes.Transparent,
            };
            link.Tapped += (_, _) => OpenPrimaryLocation();
            _body.Children.Add(link);
        }
        if (translation.Explanation is { } explanation)
            AddSection(WhatHappenedHeader, explanation, ThemeTokens.Foreground, mono: false);
        if (translation.Fix is { } fix)
            AddSection(HowToFixHeader, fix, ThemeTokens.ForegroundDim, mono: false);
        AddSection(OriginalErrorHeader, translation.Raw, ThemeTokens.ForegroundFaint, mono: true);

        _scroll.Offset = default;
        _scroll.IsVisible = true;
        _empty.IsVisible = false;
    }

    /// <summary>The link's action: opens the error's primary place, when it has one.</summary>
    /// <returns>The place opened, or null.</returns>
    public SourceLocation? OpenPrimaryLocation()
    {
        var location = _shown?.PrimaryLocation;
        if (location is not null) OpenLocation?.Invoke(location);
        return location;
    }

    private void AddSection(string header, string text, IBrush color, bool mono)
    {
        _body.Children.Add(new TextBlock
        {
            Text = header.ToUpperInvariant(), FontSize = FontPreference.PanelSize - 3, FontWeight = FontWeight.SemiBold,
            LetterSpacing = 0.5, Foreground = ThemeTokens.ForegroundFaint, Margin = new Thickness(0, 0, 0, 4),
        });
        AddLine(header, text, mono ? FontPreference.PanelMonoSize : FontPreference.PanelSize, FontWeight.Normal, color, mono);
    }

    private void AddLine(string header, string text, double size, FontWeight weight, IBrush color, bool mono)
    {
        _sections.Add((header, text));
        var block = new TextBlock
        {
            Text = text, FontSize = size, FontWeight = weight, Foreground = color,
            TextWrapping = TextWrapping.Wrap, LineSpacing = 2, Margin = new Thickness(0, 0, 0, 14),
        };
        if (mono) block.FontFamily = FontPreference.PanelMonoFamily;
        _body.Children.Add(block);
    }
}
