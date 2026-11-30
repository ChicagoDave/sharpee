// The Settings window and the launch preference behind it (parity row 4), ported from
// SettingsWindowTests.swift and the reopen cases of LaunchFlowTests.swift: the checkbox shows
// the stored preference when the window shows, a real key press on it flips the stored value,
// one window serves the whole app, the App menu offers Settings… below About, and the launch
// reopens the last story only when the preference says so.
//
// STUB JUSTIFICATION (rule 13a): the headless platform has no app-name menu, so the menu case
// hands the application one shaped as Avalonia.Native's, as AboutAndWindowMenuTests does; its
// real path is the boot log's menu dump from the running app. The preference is the real
// shell-state.json, in a scratch directory.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using System.Text.Json.Nodes;
using Avalonia;
using Avalonia.Automation;
using Avalonia.Controls;
using Avalonia.Headless;
using Avalonia.Input;
using Avalonia.Threading;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class SettingsWindowTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "settings-" + Guid.NewGuid().ToString("N"));
    private readonly string _state;

    public SettingsWindowTests()
    {
        _state = Path.Combine(_scratch, "state");
        Directory.CreateDirectory(_state);
        ShellState.DirectoryOverride = _state;
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    private JsonObject Stored() => (JsonObject)JsonNode.Parse(File.ReadAllText(Path.Combine(_state, "shell-state.json")))!;

    private static async Task Until(Func<bool> done)
    {
        for (var i = 0; i < 250 && !done(); i++)
        {
            await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
            await Task.Delay(20);
        }
    }

    private StoryProject Story(string id)
    {
        var folder = Directory.CreateDirectory(Path.Combine(_scratch, id)).FullName;
        var file = Path.Combine(folder, id + ".story");
        File.WriteAllText(file, $"story: {id}\n");
        return StoryProject.Resolve(file)!;
    }

    // ── The stored preference ───────────────────────────────────────────────

    [Fact]
    public void the_preference_is_off_until_turned_on_and_keeps_the_other_settings()
    {
        Assert.False(ShellState.ReopenLastStory);
        ShellState.PlayThemeChoice = "paper";

        ShellState.ReopenLastStory = true;

        Assert.True(ShellState.ReopenLastStory);
        Assert.True(Stored()["reopenLastStory"]!.GetValue<bool>());
        Assert.Equal("paper", ShellState.PlayThemeChoice);

        ShellState.ReopenLastStory = false;
        Assert.False(ShellState.ReopenLastStory);
        Assert.False(Stored()["reopenLastStory"]!.GetValue<bool>());
    }

    [Fact]
    public void an_unreadable_state_file_reads_as_off()
    {
        File.WriteAllText(Path.Combine(_state, "shell-state.json"), "{ not json");
        Assert.False(ShellState.ReopenLastStory);
    }

    // ── The window ──────────────────────────────────────────────────────────

    [Fact]
    public Task the_checkbox_reflects_the_preference_and_pressing_it_flips_it() =>
        HeadlessShell.RunAsync(async () =>
        {
            // Seeded ON before the window shows: it must read the store.
            ShellState.ReopenLastStory = true;
            var settings = SettingsWindow.ShowShared();
            try
            {
                Assert.True(settings.IsVisible);
                Assert.Equal("Settings", settings.Title);
                var checkbox = settings.ReopenLastStory;
                Assert.Equal("Reopen last story at launch", checkbox.Content);
                Assert.Equal(SettingsWindow.ReopenLastStoryId, AutomationProperties.GetAutomationId(checkbox));
                Assert.True(checkbox.IsChecked);

                // The real input path: the stored preference is the mutation.
                checkbox.Focus();
                settings.KeyPressQwerty(PhysicalKey.Space, RawInputModifiers.None);
                settings.KeyReleaseQwerty(PhysicalKey.Space, RawInputModifiers.None);
                await Until(() => checkbox.IsChecked == false);
                Assert.False(checkbox.IsChecked);
                Assert.False(ShellState.ReopenLastStory);
                Assert.False(Stored()["reopenLastStory"]!.GetValue<bool>());

                settings.KeyPressQwerty(PhysicalKey.Space, RawInputModifiers.None);
                settings.KeyReleaseQwerty(PhysicalKey.Space, RawInputModifiers.None);
                await Until(() => checkbox.IsChecked == true);
                Assert.True(ShellState.ReopenLastStory);
                Assert.True(Stored()["reopenLastStory"]!.GetValue<bool>());
            }
            finally
            {
                settings.Close();
            }
        });

    [Fact]
    public Task choosing_settings_again_brings_the_open_one_forward_refreshed_from_the_store() =>
        HeadlessShell.RunAsync(() =>
        {
            var first = SettingsWindow.ShowShared();
            try
            {
                Assert.False(first.ReopenLastStory.IsChecked);

                // Changed behind the open window, as another writer would.
                ShellState.ReopenLastStory = true;
                var second = SettingsWindow.ShowShared();

                Assert.Same(first, second);
                Assert.True(second.ReopenLastStory.IsChecked);
                Assert.True(ShellState.ReopenLastStory); // the refresh did not write back a stale value
            }
            finally
            {
                first.Close();
            }

            var third = SettingsWindow.ShowShared();
            Assert.NotSame(first, third);
            Assert.True(third.IsVisible);
            third.Close();
            return Task.CompletedTask;
        });

    // ── The App menu ────────────────────────────────────────────────────────

    [Fact]
    public Task the_app_name_menu_offers_settings_below_about_with_command_comma() =>
        HeadlessShell.RunAsync(() =>
        {
            var app = Application.Current!;
            var appName = new NativeMenu();
            appName.Add(new NativeMenuItem("About Avalonia"));
            appName.Add(new NativeMenuItemSeparator());
            appName.Add(new NativeMenuItem("Services") { Menu = new NativeMenu() });
            appName.Add(new NativeMenuItem("Quit"));
            NativeMenu.SetMenu(app, appName);
            ShellWindow.AppNameMenu = null;
            try
            {
                var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
                window.Show();

                var items = appName.Items.OfType<NativeMenuItem>().ToList();
                Assert.Equal(new[] { "About Chord Ava", "-", "Settings…", "-", "Services", "Quit" },
                    items.Select(i => i.Header)); // "-" is Avalonia's separator
                var settings = items[2];
                Assert.True(settings.IsEnabled);
                Assert.Equal(new KeyGesture(Key.OemComma, KeyModifiers.Meta), settings.Gesture);
                window.Close();
            }
            finally
            {
                NativeMenu.SetMenu(app, null);
                ShellWindow.AppNameMenu = null;
            }
            return Task.CompletedTask;
        });

    // ── The launch ──────────────────────────────────────────────────────────

    [Fact]
    public void a_launch_reopens_the_last_story_only_when_the_preference_is_on()
    {
        var last = Story("larder");
        var development = Story("fernhill");

        Assert.Equal(new LaunchChoice(last, LaunchChoice.Reason.ReopenedLast),
            LaunchChoice.Choose(requested: null, last, reopenLast: true, development));
        Assert.Equal(new LaunchChoice(development, LaunchChoice.Reason.Development),
            LaunchChoice.Choose(requested: null, last, reopenLast: false, development));
        Assert.Equal(new LaunchChoice(null, LaunchChoice.Reason.Nothing),
            LaunchChoice.Choose(requested: null, last, reopenLast: false, development: null));
    }

    [Fact]
    public void a_last_story_that_is_gone_falls_through_to_the_gate_even_with_the_preference_on()
    {
        var gone = Story("gone");
        ShellState.LastStoryFile = gone.StoryFile;
        File.Delete(gone.StoryFile);

        var last = StoryProject.Resolve(ShellState.LastStoryFile);

        Assert.Null(last);
        Assert.Equal(new LaunchChoice(null, LaunchChoice.Reason.Nothing),
            LaunchChoice.Choose(requested: null, last, reopenLast: true, development: null));
    }

    [Fact]
    public void a_story_the_app_was_launched_to_open_wins_over_the_preference()
    {
        var requested = Story("harbor");
        var last = Story("larder");

        Assert.Equal(new LaunchChoice(requested, LaunchChoice.Reason.Requested),
            LaunchChoice.Choose(requested, last, reopenLast: true, development: null));
    }
}
