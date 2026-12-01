// The About window (parity row 3; ADR-279 D1): the product name, the app's own version,
// the toolchain's Sharpee and Chord versions beneath it, and the copyright — what the macOS
// head's standard About panel shows through AppDelegate.showAboutPanel. The toolchain line
// states an absence outright ("No Sharpee toolchain resolved.") rather than going quiet.
//
// Public interface: AboutWindow(toolchain), AboutWindow.Lines.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia;
using Avalonia.Controls;
using Avalonia.Layout;
using Avalonia.Media;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>A small fixed window naming the app, its version and its toolchain.</summary>
public sealed class AboutWindow : Window
{
    /// <summary>The four lines shown, top to bottom: name, version, toolchain, copyright.</summary>
    public IReadOnlyList<string> Lines { get; }

    /// <summary>Builds the window for the toolchain versions the shell has read.</summary>
    /// <param name="toolchain">What `sharpee --version` reported, or none.</param>
    public AboutWindow(ChordVersionCheck.ToolchainVersions toolchain)
    {
        Lines = new[]
        {
            AppIdentity.ProductName,
            $"Version {AppIdentity.Version}",
            AppIdentity.AboutToolchainLine(toolchain.Sharpee, toolchain.Chord),
            AppIdentity.Copyright,
        };

        Title = $"About {AppIdentity.ProductName}";
        Width = 300;
        SizeToContent = SizeToContent.Height;
        CanResize = false;
        WindowStartupLocation = WindowStartupLocation.CenterOwner;
        Background = ThemeTokens.EditorBackground;

        TextBlock Line(string text, double size, FontWeight weight, IBrush brush) => new()
        {
            Text = text,
            FontSize = size,
            FontWeight = weight,
            Foreground = brush,
            HorizontalAlignment = HorizontalAlignment.Center,
            TextWrapping = TextWrapping.Wrap,
            TextAlignment = TextAlignment.Center,
        };

        Content = new StackPanel
        {
            Margin = new Thickness(24, 22),
            Spacing = 6,
            Children =
            {
                Line(Lines[0], 15, FontWeight.Bold, ThemeTokens.Foreground),
                Line(Lines[1], 11, FontWeight.Normal, ThemeTokens.Foreground),
                Line(Lines[2], 11, FontWeight.Normal, ThemeTokens.ForegroundDim),
                Line(Lines[3], 10, FontWeight.Normal, ThemeTokens.ForegroundDim),
            },
        };
    }
}
