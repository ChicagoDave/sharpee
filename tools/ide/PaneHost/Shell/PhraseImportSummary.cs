// What an import of a list of phrases will do, shown before anything changes (ADR-422 D9): how
// many overrides are written, changed and undone, the entries left out with their reasons, and
// the compiler's warnings; then Import or Cancel. When there is nothing to change it says so and
// can only be closed.
//
// Public interface: PhraseImportSummary (AskAsync, Import, Cancel, Lines).
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia;
using Avalonia.Controls;
using Avalonia.Layout;
using Avalonia.Media;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>The summary, over the window.</summary>
internal sealed class PhraseImportSummary : Window
{
    private bool _import;

    private PhraseImportSummary(string file, PhraseImportPlan plan)
    {
        Title = "Import Phrases";
        Width = 560;
        MaxHeight = 640;
        SizeToContent = SizeToContent.Height;
        CanResize = false;
        ShowInTaskbar = false;
        WindowStartupLocation = WindowStartupLocation.CenterOwner;
        Background = ThemeTokens.EditorBackground;

        var lines = new List<string>();
        var said = new StackPanel { Spacing = 5 };
        void Say(string text, bool bold = false)
        {
            lines.Add(text);
            said.Children.Add(new TextBlock
            {
                Text = text, TextWrapping = TextWrapping.Wrap, Foreground = ThemeTokens.Foreground, FontSize = FontPreference.PanelSize,
                FontFamily = FontPreference.PanelFamily, FontWeight = bold ? FontWeight.SemiBold : FontWeight.Normal,
            });
        }

        var changes = plan.Wants.Count > 0;
        Say(changes ? $"Importing {file} will:" : $"Importing {file} would change nothing in your story.", bold: true);
        if (plan.Written > 0) Say($"Write {Overrides(plan.Written, "new ")}.");
        if (plan.Changed > 0) Say($"Change {Overrides(plan.Changed)}.");
        if (plan.Undone > 0) Say($"Undo {Overrides(plan.Undone)}.");
        if (plan.Skipped.Count > 0)
        {
            Say(plan.Skipped.Count == 1 ? "1 phrase in the file will be skipped:" : $"{plan.Skipped.Count:N0} phrases in the file will be skipped:", bold: true);
            foreach (var note in plan.Skipped) Say($"{note.Name}: {note.Text}");
        }
        if (plan.Warnings.Count > 0)
        {
            Say("Warnings:", bold: true);
            foreach (var note in plan.Warnings) Say($"{note.Name}: {note.Text}");
        }
        Lines = lines;

        Import = new Button { Content = "Import", IsDefault = true, IsVisible = changes, Padding = new Thickness(14, 3) };
        Cancel = new Button { Content = changes ? "Cancel" : "Close", IsCancel = true, IsDefault = !changes, Padding = new Thickness(14, 3) };
        Import.Click += (_, _) =>
        {
            _import = true;
            Close();
        };
        Cancel.Click += (_, _) => Close();
        var buttons = new StackPanel
        {
            Orientation = Orientation.Horizontal, HorizontalAlignment = HorizontalAlignment.Right, Spacing = 8,
            Margin = new Thickness(0, 12, 0, 0), Children = { Cancel, Import },
        };
        var all = new DockPanel { Margin = new Thickness(18) };
        DockPanel.SetDock(buttons, Dock.Bottom);
        all.Children.Add(buttons);
        all.Children.Add(new ScrollViewer { Content = said });
        Content = all;
    }

    /// <summary>The button that goes on with the import; hidden when it would change nothing.</summary>
    internal Button Import { get; }

    /// <summary>The button that leaves the story as it is.</summary>
    internal Button Cancel { get; }

    /// <summary>What the summary says, a line at a time.</summary>
    internal IReadOnlyList<string> Lines { get; }

    /// <summary>Shows the summary and waits for the author.</summary>
    /// <param name="owner">The window to sit over.</param>
    /// <param name="file">The imported file's name.</param>
    /// <param name="plan">What the import does.</param>
    /// <returns>True when the author chose Import.</returns>
    public static async Task<bool> AskAsync(Window owner, string file, PhraseImportPlan plan)
    {
        var summary = new PhraseImportSummary(file, plan);
        await summary.ShowDialog(owner);
        return summary._import;
    }

    private static string Overrides(int count, string kind = "") => count == 1 ? $"1 {kind}override" : $"{count:N0} {kind}overrides";
}
