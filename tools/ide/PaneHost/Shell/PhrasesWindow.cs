// The Phrases grid as a window over the right column, so the source stays in view while it
// is open (issue 932; ADR-415 D5, ADR-411 D1).
//
// Public interface: PhrasesWindow (Phrases).
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia.Controls;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>A window holding the grid.</summary>
internal sealed class PhrasesWindow : Window
{
    public PhraseGridView Phrases { get; } = new();

    public PhrasesWindow()
    {
        Title = "Phrases";
        ShowInTaskbar = false;
        WindowStartupLocation = WindowStartupLocation.Manual;
        Background = ThemeTokens.PlayBackground;
        Content = Phrases;
    }
}
