// What the editor does when a file it holds changes on disk (ADR-306 D9, AC-3): the one rule
// the macOS head's EditorViewController.handleExternalChange applies, and the dialog that asks
// the author when the rule cannot decide for them.
//
// The rule: a write identical to the buffer, or to what the editor itself last read or wrote, is
// nothing to arbitrate; a clean buffer reloads silently; a dirty buffer is marked conflicted and
// the author chooses, so neither their edits nor the outside write is lost without their say.
// The wording is the macOS head's.
//
// Public interface: ExternalChangeRule.Decide, ExternalChange; ExternalChangeDialog.AskAsync.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia;
using Avalonia.Controls;
using Avalonia.Layout;
using PaneHost.Theme;

namespace PaneHost.Shell;

/// <summary>What one external change to an open document calls for.</summary>
public enum ExternalChange
{
    /// <summary>
    /// Nothing: the disk matches the buffer or the text the editor last read or wrote (its own
    /// save), or the author is already being asked.
    /// </summary>
    Nothing,

    /// <summary>The disk now matches the buffer, so an earlier conflict has resolved itself.</summary>
    ClearConflict,

    /// <summary>The buffer has no unsaved edits: replace it with the disk's text, silently.</summary>
    Reload,

    /// <summary>The buffer has unsaved edits and the disk differs: mark it and ask the author.</summary>
    AskAuthor,
}

/// <summary>The D9 decision, separate from the watcher that triggers it and the window that acts on it.</summary>
public static class ExternalChangeRule
{
    /// <summary>Decides what an external change to an open document calls for.</summary>
    /// <param name="buffer">The editor's text for the file.</param>
    /// <param name="dirty">Whether that text carries unsaved edits.</param>
    /// <param name="disk">The file's text as it now stands.</param>
    /// <param name="known">The file's text as the editor last read or wrote it.</param>
    /// <param name="conflicted">Whether the author is already being asked about this file.</param>
    /// <returns>The action; see <see cref="ExternalChange"/>.</returns>
    public static ExternalChange Decide(string buffer, bool dirty, string disk, string known, bool conflicted)
    {
        if (string.Equals(buffer, disk, StringComparison.Ordinal))
            return conflicted ? ExternalChange.ClearConflict : ExternalChange.Nothing;
        // The editor's own save, seen after the author typed on: not an outside write. The macOS
        // head's vnode source fires within microseconds, so the window it leaves is far smaller.
        if (string.Equals(disk, known, StringComparison.Ordinal)) return ExternalChange.Nothing;
        if (dirty) return conflicted ? ExternalChange.Nothing : ExternalChange.AskAuthor;
        return ExternalChange.Reload;
    }
}

/// <summary>
/// The choice D9 leaves to the author, worded as the macOS head's sheet is: keep the buffer
/// (it stays dirty, and their next save overwrites deliberately) or reload from disk.
/// </summary>
public sealed class ExternalChangeDialog : Window
{
    /// <summary>The dialog's heading for <paramref name="fileName"/>.</summary>
    public static string Heading(string fileName) => $"{fileName} changed on disk";

    /// <summary>The dialog's explanation, the macOS head's informative text.</summary>
    public const string Explanation =
        "This file was rewritten outside the editor while you have unsaved edits. "
        + "Neither version has been discarded.";

    private bool _reload;

    private ExternalChangeDialog(string fileName)
    {
        Title = Heading(fileName);
        Width = 440;
        SizeToContent = SizeToContent.Height;
        CanResize = false;
        WindowStartupLocation = WindowStartupLocation.CenterOwner;
        Background = ThemeTokens.EditorBackground;

        var keep = new Button { Content = "Keep My Version", IsDefault = true, Padding = new Thickness(14, 3) };
        var reload = new Button { Content = "Reload From Disk", Padding = new Thickness(14, 3) };
        keep.Click += (_, _) => Close();
        reload.Click += (_, _) => { _reload = true; Close(); };

        Content = new StackPanel
        {
            Margin = new Thickness(18),
            Spacing = 8,
            Children =
            {
                new TextBlock { Text = Heading(fileName), FontWeight = Avalonia.Media.FontWeight.SemiBold, Foreground = ThemeTokens.Foreground },
                new TextBlock { Text = Explanation, TextWrapping = Avalonia.Media.TextWrapping.Wrap, Foreground = ThemeTokens.ForegroundDim },
                new StackPanel
                {
                    Orientation = Orientation.Horizontal,
                    HorizontalAlignment = HorizontalAlignment.Right,
                    Spacing = 8,
                    Margin = new Thickness(0, 8, 0, 0),
                    Children = { reload, keep },
                },
            },
        };
    }

    /// <summary>Asks the author about <paramref name="fileName"/>, modal to <paramref name="owner"/>.</summary>
    /// <param name="owner">The window the dialog belongs to.</param>
    /// <param name="fileName">The file that changed, as its tab names it.</param>
    /// <returns>True to reload from disk; false (including a closed dialog) to keep the buffer.</returns>
    public static async Task<bool> AskAsync(Window owner, string fileName)
    {
        var dialog = new ExternalChangeDialog(fileName);
        await dialog.ShowDialog(owner);
        return dialog._reload;
    }
}
