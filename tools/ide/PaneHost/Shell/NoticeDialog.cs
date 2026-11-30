// A one-button notice: a heading, an explanation and OK — the Avalonia counterpart of an
// NSAlert with a single button, shown as a sheet-like dialog over its owner. The Chord
// version warning (parity row 20) is its first caller.
//
// Public interface: NoticeDialog.ShowAsync(owner, heading, text).
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia;
using Avalonia.Controls;
using Avalonia.Layout;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>A dismissible notice with one OK button.</summary>
public sealed class NoticeDialog : Window
{
    private NoticeDialog(string heading, string text)
    {
        Title = heading;
        Width = 440;
        SizeToContent = SizeToContent.Height;
        CanResize = false;
        WindowStartupLocation = WindowStartupLocation.CenterOwner;
        Background = ThemeTokens.EditorBackground;

        var ok = new Button { Content = "OK", IsDefault = true, IsCancel = true, Padding = new Thickness(14, 3) };
        ok.Click += (_, _) => Close();

        Content = new StackPanel
        {
            Margin = new Thickness(18),
            Spacing = 8,
            Children =
            {
                new TextBlock { Text = heading, FontWeight = Avalonia.Media.FontWeight.SemiBold, Foreground = ThemeTokens.Foreground },
                new TextBlock { Text = text, TextWrapping = Avalonia.Media.TextWrapping.Wrap, Foreground = ThemeTokens.ForegroundDim },
                new StackPanel
                {
                    Orientation = Orientation.Horizontal,
                    HorizontalAlignment = HorizontalAlignment.Right,
                    Margin = new Thickness(0, 8, 0, 0),
                    Children = { ok },
                },
            },
        };
    }

    /// <summary>Shows the notice over <paramref name="owner"/> and waits for OK.</summary>
    /// <param name="owner">The window the notice belongs to.</param>
    /// <param name="heading">The bold first line, also the window title.</param>
    /// <param name="text">The explanation beneath it.</param>
    /// <returns>A task that completes when the notice is dismissed.</returns>
    public static Task ShowAsync(Window owner, string heading, string text) =>
        new NoticeDialog(heading, text).ShowDialog(owner);
}
