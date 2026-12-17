// The box a phrase's text is typed in, in the card and in the grid (issue 932; David,
// 2026-12-17: D-20): ENTER keeps the text, SHIFT-ENTER is a line break.
//
// Public interface: PhraseTextBox (KeepRequested).
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia.Controls;
using Avalonia.Input;
using Avalonia.Interactivity;
using Avalonia.Media;

namespace PaneHost.Shell;

/// <summary>A text box for a phrase's text.</summary>
internal sealed class PhraseTextBox : TextBox
{
    /// <summary>Raised when ENTER is pressed.</summary>
    public event Action? KeepRequested;

    protected override Type StyleKeyOverride => typeof(TextBox);

    public PhraseTextBox()
    {
        AcceptsReturn = true;
        TextWrapping = TextWrapping.Wrap;
        MinHeight = 0;
        Padding = new Avalonia.Thickness(6, 3);
        // Before the box takes the key: with AcceptsReturn it would break the line.
        AddHandler(KeyDownEvent, (_, e) =>
        {
            if (e.Key != Key.Enter || e.KeyModifiers.HasFlag(KeyModifiers.Shift)) return;
            e.Handled = true;
            KeepRequested?.Invoke();
        }, RoutingStrategies.Tunnel);
    }
}
