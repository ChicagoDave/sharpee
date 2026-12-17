// The window's undoable story-header edits (parity row 43): Build ▸ Shipped Themes toggles a
// built-in in the header's `themes:` line, and Test ▸ Auto-Assertion sets or removes its
// `auto-assertion:` line. The author never types either field (ADR-298's fielded schema).
//
// THE MACOS HEAD'S BEHAVIOUR (SharpeeIDE/MainWindow.swift toggleShippedTheme,
// selectAutoAssertion): the source read is the editor's unsaved buffer, falling back to disk;
// the edit lands as a transaction (ADR-416 D3) — undoable, the tab left dirty for the author to save,
// the disk untouched until then; a menu shows a checkmark for what the buffer declares, and
// is unavailable while no story is open or the file has no `story` block. A refused edit says
// so rather than doing nothing.
//
// Public interface (internal, the route tests' seam): ToggleShippedThemeAsync,
// SelectAutoAssertionAsync, ShippedThemeTransaction, AutoAssertionTransaction, ShippedThemeIds,
// CurrentAutoAssertion, HeaderEditsApply.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia.Controls;
using PaneHost.Hosting;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    /// <summary>The open story's source as the author sees it: its buffer when open, else the file; null with none.</summary>
    private string? StorySource()
    {
        if (_project is not { } project) return null;
        if (BufferOf(project.StoryFile) is { } buffer) return buffer;
        try { return File.ReadAllText(project.StoryFile); }
        catch (Exception error) when (error is IOException or UnauthorizedAccessException) { return null; }
    }

    /// <summary>Whether the two header menus apply: a story is open and its source has a <c>story</c> block.</summary>
    internal bool HeaderEditsApply => StorySource() is { } source && StoryHeaderIFID.HasStoryBlock(source);

    /// <summary>The built-ins the open story's header ships, or null when the menus do not apply.</summary>
    internal IReadOnlyList<string>? ShippedThemeIds() => HeaderEditsApply ? StoryHeaderThemes.Read(StorySource()!) : null;

    /// <summary>The open story's declared policy; null for the default, no story, or no <c>story</c> block.</summary>
    internal AutoAssertionPolicy? CurrentAutoAssertion() =>
        StorySource() is { } source ? StoryHeaderAutoAssertion.Read(source) : null;

    /// <summary>Build ▸ Shipped Themes ▸ &lt;theme&gt;: adds or removes one built-in, undoably.</summary>
    /// <param name="themeId">A built-in's id (never Classic, which always ships).</param>
    /// <returns>True when an edit was applied; false when nothing changed or it was refused.</returns>
    internal Task<bool> ToggleShippedThemeAsync(string themeId) =>
        LandHeaderEditAsync(ShippedThemeTransaction(themeId), "Couldn’t update shipped themes", $"shipped themes: toggled {themeId}");

    /// <summary>Test ▸ Auto-Assertion ▸ &lt;choice&gt;: declares a policy, or removes the line for the default.</summary>
    /// <param name="policy">The policy, or null for the default.</param>
    /// <returns>True when an edit was applied; false when nothing changed or it was refused.</returns>
    internal Task<bool> SelectAutoAssertionAsync(AutoAssertionPolicy? policy) =>
        LandHeaderEditAsync(AutoAssertionTransaction(policy), "Couldn’t update the auto-assertion policy",
            $"auto-assertion: {(policy is { } p ? StoryHeaderAutoAssertion.Spelling(p) : "default")}");

    /// <summary>The theme toggle as a transaction; null when there is no <c>story</c> block or nothing to change.</summary>
    internal SourceTransaction? ShippedThemeTransaction(string themeId) =>
        HeaderTransaction("shipped themes", source => StoryHeaderThemes.Toggle(themeId, source));

    /// <summary>The policy choice as a transaction; null when there is no <c>story</c> block or nothing to change.</summary>
    internal SourceTransaction? AutoAssertionTransaction(AutoAssertionPolicy? policy) =>
        HeaderTransaction("auto-assertion", source => StoryHeaderAutoAssertion.Edit(policy, source));

    /// <summary>A header edit worked out against the story as the author sees it.</summary>
    private SourceTransaction? HeaderTransaction(string name, Func<string, StoryHeaderEdit?> compute)
    {
        if (_project is not { } project || StorySource() is not { } source || !StoryHeaderIFID.HasStoryBlock(source)) return null;
        return compute(source) is { } edit
            ? new SourceTransaction(name, new[] { new SourceChange(project.StoryFile, edit.Offset, edit.Length, edit.Text) },
                new Dictionary<string, string> { [project.StoryFile] = source })
            : null;
    }

    /// <summary>
    /// Lands a header edit and shows the story, which is left unsaved with the disk untouched.
    /// No transaction on a source with a story block means it already reads so — nothing to do.
    /// </summary>
    private async Task<bool> LandHeaderEditAsync(SourceTransaction? transaction, string failureTitle, string logLine)
    {
        if (_project is not { } project) return false;
        if (!HeaderEditsApply)
        {
            Report($"{failureTitle}: no `story` block was found in {Path.GetFileName(project.StoryFile)}, or the file could not be edited.");
            return false;
        }
        if (transaction is null || Land(transaction) is not TransactionResult.Landed) return false;
        await OpenAsync(project.StoryFile);
        _log.Line(logLine);
        return true;
    }

    /// <summary>Build ▸ Shipped Themes: one checkable item per built-in, refreshed each time the menu opens.</summary>
    /// <summary>The Shipped Themes items and the theme each toggles — the route tests read their state.</summary>
    internal readonly List<(NativeMenuItem Item, string Id)> ShippedThemeItems = new();

    /// <summary>The Auto-Assertion items and the policy each chooses (null for the default).</summary>
    internal readonly List<(NativeMenuItem Item, AutoAssertionPolicy? Policy)> AutoAssertionItems = new();

    /// <summary>Sets each Shipped Themes item's check and availability from the open story's buffer.</summary>
    internal void RefreshShippedThemesMenu()
    {
        var shipped = ShippedThemeIds();
        foreach (var (item, id) in ShippedThemeItems)
        {
            item.IsEnabled = shipped is not null;
            item.IsChecked = shipped?.Contains(id) == true;
        }
    }

    /// <summary>Sets each Auto-Assertion item's check and availability from the open story's buffer.</summary>
    internal void RefreshAutoAssertionMenu()
    {
        var applies = HeaderEditsApply;
        var current = CurrentAutoAssertion();
        foreach (var (item, policy) in AutoAssertionItems)
        {
            item.IsEnabled = applies;
            // The macOS head checks the item whose spelling the header carries, so the
            // default item — which carries none — is never checked; kept identical.
            item.IsChecked = applies && policy is not null && policy == current;
        }
    }

    private NativeMenuItem ShippedThemesMenu()
    {
        var menu = new NativeMenu();
        var items = ShippedThemeItems;
        foreach (var theme in PlayThemeCatalog.Themes(RepoPaths.PlayThemes).Where(t => t.Id != PlayThemeCatalog.Classic.Id))
        {
            var item = new NativeMenuItem(theme.Name) { ToggleType = MenuItemToggleType.CheckBox };
            var id = theme.Id;
            item.Click += (_, _) => _ = ToggleShippedThemeAsync(id);
            menu.Add(item);
            items.Add((item, id));
        }
        menu.NeedsUpdate += (_, _) => RefreshShippedThemesMenu();
        return new NativeMenuItem("Shipped Themes") { Menu = menu };
    }

    /// <summary>Test ▸ Auto-Assertion: the default, a separator, then each policy, refreshed each time the menu opens.</summary>
    private NativeMenuItem AutoAssertionMenu()
    {
        var menu = new NativeMenu();
        var items = AutoAssertionItems;
        var choices = new AutoAssertionPolicy?[] { null }.Concat(StoryHeaderAutoAssertion.Policies.Select(p => (AutoAssertionPolicy?)p));
        foreach (var policy in choices)
        {
            var title = policy is { } p ? StoryHeaderAutoAssertion.DisplayName(p) : StoryHeaderAutoAssertion.DefaultTitle;
            var item = new NativeMenuItem(title) { ToggleType = MenuItemToggleType.Radio };
            var chosen = policy;
            item.Click += (_, _) => _ = SelectAutoAssertionAsync(chosen);
            menu.Add(item);
            if (policy is null) menu.Add(new NativeMenuItemSeparator());
            items.Add((item, policy));
        }
        menu.NeedsUpdate += (_, _) => RefreshAutoAssertionMenu();
        return new NativeMenuItem("Auto-Assertion") { Menu = menu };
    }

    /// <summary>
    /// The `--app-exit-state` probe for parity row 43: a theme toggled and an auto-assertion
    /// policy chosen through the same methods the menus call, each read back from the buffer,
    /// then both undone in the editor, leaving the buffer as it was and the disk untouched.
    /// </summary>
    private async Task ProbeHeaderEditsAsync(StoryProject project)
    {
        var diskBefore = await File.ReadAllTextAsync(project.StoryFile);
        await OpenAsync(project.StoryFile);
        var bufferBefore = Editor.Document.Text;

        var toggled = await ToggleShippedThemeAsync("paper");
        var shipped = string.Join(", ", ShippedThemeIds() ?? Array.Empty<string>());
        var chosen = await SelectAutoAssertionAsync(AutoAssertionPolicy.RoomDescription);
        var policy = CurrentAutoAssertion();
        _log.Line($"  header edit: shipped themes toggle applied={toggled} → themes: {shipped}; "
                  + $"auto-assertion applied={chosen} → {(policy is { } p ? StoryHeaderAutoAssertion.Spelling(p) : "default")}; "
                  + $"disk untouched={string.Equals(diskBefore, await File.ReadAllTextAsync(project.StoryFile), StringComparison.Ordinal)}");

        Editor.Undo();
        Editor.Undo();
        _log.Line($"  header edit undone: buffer as it was={string.Equals(bufferBefore, Editor.Document.Text, StringComparison.Ordinal)}, "
                  + $"themes: {string.Join(", ", ShippedThemeIds() ?? Array.Empty<string>())}, "
                  + $"auto-assertion: {(CurrentAutoAssertion() is { } q ? StoryHeaderAutoAssertion.Spelling(q) : "default")}");
    }
}
