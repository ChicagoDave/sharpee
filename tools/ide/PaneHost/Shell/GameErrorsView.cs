// The list half of the report group's Game errors tab (ADR-411 D6): a compact list of
// symbolicated, translated Play runtime errors. Each error is one row — its Sharpee-speak
// title in red and its file:line — with its stack frames under it. Selecting a row focuses
// the error (the window explains it under the list, in the same tab); double-tapping a row
// or a frame opens that place in the editor.
//
// Ported from SharpeeIDE/Build/GameErrorsView.swift: the same row text, the same "at …"
// frame lines (accent when resolved, faint when not), the same "No game errors" empty state,
// and each new error arriving expanded. The fix, the explanation and the original error are
// ErrorDiagnosisView's to show, not this list's. The empty state is not seen in the window:
// the tab is in the strip only while the list holds an error.
//
// Public interface: GameErrorsView (AddError, Clear, ErrorCount, Errors, FocusError, Activate,
// IsExpanded, SetExpanded, OpenLocation, ErrorFocused).
// Owner context: tools/ide — the Avalonia desktop head's shell (report group).

using Avalonia;
using Avalonia.Controls;
using Avalonia.Input;
using Avalonia.Layout;
using Avalonia.Media;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>The Game Errors list.</summary>
public sealed class GameErrorsView : Grid
{
    private readonly List<PlayConsoleError> _errors = new();
    private readonly List<bool> _expanded = new();
    private readonly StackPanel _rows = new() { Margin = new Thickness(6, 2), Spacing = 1 };
    private readonly ScrollViewer _scroll;
    private readonly TextBlock _empty = new()
    {
        Text = "No game errors", FontSize = 11,
        HorizontalAlignment = HorizontalAlignment.Center, VerticalAlignment = VerticalAlignment.Center,
    };

    /// <summary>Raised when a row or a frame is double-tapped, with the place to open.</summary>
    public event Action<SourceLocation>? OpenLocation;

    /// <summary>Raised when an error's row (or one of its frames) is selected, with that error.</summary>
    public event Action<PlayConsoleError>? ErrorFocused;

    /// <summary>How many errors the list holds — the tab's badge.</summary>
    public int ErrorCount => _errors.Count;

    /// <summary>The errors listed, oldest first.</summary>
    public IReadOnlyList<PlayConsoleError> Errors => _errors;

    /// <summary>Builds the empty list.</summary>
    public GameErrorsView()
    {
        _scroll = new ScrollViewer
        {
            Content = _rows,
            HorizontalScrollBarVisibility = Avalonia.Controls.Primitives.ScrollBarVisibility.Disabled,
            VerticalScrollBarVisibility = Avalonia.Controls.Primitives.ScrollBarVisibility.Auto,
        };
        Children.Add(_scroll);
        Children.Add(_empty);
        Render();
        ThemeTokens.Changed += Render;
    }

    /// <summary>Appends an error, expanded so its frames show at once.</summary>
    /// <param name="error">The symbolicated error.</param>
    public void AddError(PlayConsoleError error)
    {
        ArgumentNullException.ThrowIfNull(error);
        _errors.Add(error);
        _expanded.Add(true);
        Render();
    }

    /// <summary>Empties the list — a new build supersedes the errors of the last one.</summary>
    public void Clear()
    {
        _errors.Clear();
        _expanded.Clear();
        Render();
    }

    /// <summary>Whether an error's frames are showing.</summary>
    /// <param name="index">The error's position in <see cref="Errors"/>.</param>
    public bool IsExpanded(int index) => _expanded[index];

    /// <summary>Shows or hides an error's frames — the disclosure glyph's action.</summary>
    /// <param name="index">The error's position in <see cref="Errors"/>.</param>
    /// <param name="expanded">True to show its frames.</param>
    public void SetExpanded(int index, bool expanded)
    {
        _expanded[index] = expanded;
        Render();
    }

    /// <summary>Selects an error: raises <see cref="ErrorFocused"/> with it.</summary>
    /// <param name="index">The error's position in <see cref="Errors"/>.</param>
    public void FocusError(int index) => ErrorFocused?.Invoke(_errors[index]);

    /// <summary>
    /// Double-tap: opens the error's primary place, or one frame's. A frame that did not
    /// resolve, or an error with no resolved frame, opens nothing.
    /// </summary>
    /// <param name="index">The error's position in <see cref="Errors"/>.</param>
    /// <param name="frame">The frame's position in its error, or null for the error's own row.</param>
    /// <returns>The place opened, or null.</returns>
    public SourceLocation? Activate(int index, int? frame = null)
    {
        var error = _errors[index];
        var location = frame is { } f ? error.Frames[f].Location : error.PrimaryLocation;
        if (location is not null) OpenLocation?.Invoke(location);
        return location;
    }

    private void Render()
    {
        _rows.Children.Clear();
        _empty.Foreground = ThemeTokens.ForegroundFaint;
        _scroll.IsVisible = _errors.Count > 0;
        _empty.IsVisible = _errors.Count == 0;

        for (var i = 0; i < _errors.Count; i++)
        {
            var index = i;
            var error = _errors[i];
            var title = new TextBlock
            {
                FontSize = 11.5, VerticalAlignment = VerticalAlignment.Center,
                TextTrimming = TextTrimming.CharacterEllipsis,
                Inlines = new Avalonia.Controls.Documents.InlineCollection
                {
                    new Avalonia.Controls.Documents.Run(error.Translation.Title) { Foreground = Brushes.IndianRed },
                },
            };
            if (error.PrimaryLocation is { } primary)
                title.Inlines.Add(new Avalonia.Controls.Documents.Run($"   {Path.GetFileName(primary.File)}:{primary.Line}")
                {
                    Foreground = ThemeTokens.ForegroundDim,
                });

            var glyph = new TextBlock
            {
                Text = error.Frames.Count == 0 ? " " : (_expanded[i] ? "▾" : "▸"),
                FontSize = 10, Width = 12, VerticalAlignment = VerticalAlignment.Center,
                Foreground = ThemeTokens.ForegroundDim, Cursor = new Cursor(StandardCursorType.Hand),
            };
            glyph.PointerPressed += (_, e) =>
            {
                if (error.Frames.Count == 0) return;
                e.Handled = true;
                SetExpanded(index, !_expanded[index]);
            };

            var row = new DockPanel { Height = 20, Background = Brushes.Transparent };
            DockPanel.SetDock(glyph, Dock.Left);
            row.Children.Add(glyph);
            row.Children.Add(title);
            row.Tapped += (_, _) => FocusError(index);
            row.DoubleTapped += (_, _) => Activate(index);
            _rows.Children.Add(row);

            if (!_expanded[i]) continue;
            for (var f = 0; f < error.Frames.Count; f++)
            {
                var frameIndex = f;
                var frame = error.Frames[f];
                var line = new TextBlock
                {
                    Text = "at " + frame.Display,
                    FontFamily = new FontFamily(FontPreference.MonoChain), FontSize = 11,
                    Margin = new Thickness(24, 0, 0, 0), TextTrimming = TextTrimming.CharacterEllipsis,
                    Foreground = frame.Location is not null ? ThemeTokens.Accent : ThemeTokens.ForegroundFaint,
                    Background = Brushes.Transparent,
                };
                line.Tapped += (_, _) => FocusError(index);
                line.DoubleTapped += (_, _) => Activate(index, frameIndex);
                _rows.Children.Add(line);
            }
        }
    }
}
