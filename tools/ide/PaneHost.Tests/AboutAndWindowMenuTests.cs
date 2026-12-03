// The App menu's About and the Window menu's Bring All to Front (parity rows 3 and 6): the
// About window's four lines, one window at a time, the toolchain line from the shell's
// version read, the app-name menu's About in place of Avalonia's, and the Window menu item.
//
// STUB JUSTIFICATION (rule 13a): the windows are the real ShellWindow and AboutWindow on the
// headless harness's RecordingPaneDoor (scaffolding). The headless platform has no app-name
// menu, so the menu case hands the application one shaped as Avalonia.Native's (About
// Avalonia, Services, Quit); its real path is the System Events read of the running app,
// 2026-11-30: "About Chord Ava, missing value, Services, missing value, Hide Chord Ava,
// Hide Others, Show All, missing value, Quit". The toolchain case runs a scratch shim; its
// real path is ChordVersionCheckTests' devkit `--version` case.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using Avalonia;
using Avalonia.Controls;
using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class AboutAndWindowMenuTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "about-" + Guid.NewGuid().ToString("N"));

    public AboutAndWindowMenuTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    private ShellWindow Window()
    {
        var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
        window.Show();
        return window;
    }

    /// <summary>
    /// A window built to the macOS menu shape whatever platform the suite runs on. The
    /// app-name menu and the Window menu's Zoom exist only in that shape, so the cases
    /// about them name it, as WindowsMenuShapeTests names its own. Left to the running
    /// platform's shape, they failed on Linux (2026-12-02), which builds the Windows one.
    /// </summary>
    private ShellWindow MacWindow()
    {
        var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false, MenuShape.MacOS);
        window.Show();
        return window;
    }

    // ── About ───────────────────────────────────────────────────────────────

    [Fact]
    public Task about_shows_the_name_version_toolchain_absence_and_copyright() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window();
            var about = window.ShowAbout();

            Assert.True(about.IsVisible);
            Assert.Equal("About Chord Ava", about.Title);
            Assert.Equal(new[]
            {
                "Chord Ava",
                $"Version {AppIdentity.Version}",
                "No Sharpee toolchain resolved.",
                "Copyright © 2026 David Cornelson",
            }, about.Lines);
            about.Close();
            window.Close();
            return Task.CompletedTask;
        });

    [Fact]
    public Task about_carries_the_toolchain_versions_the_shell_read() =>
        HeadlessShell.RunAsync(async () =>
        {
            var window = Window();
            window.WarnChordAhead = _ => Task.CompletedTask;
            await window.FetchToolchainVersionsOnceAsync(Toolchain("Sharpee 5.8.0 · Chord 4.2.0"));

            var about = window.ShowAbout();

            Assert.Equal("Sharpee 5.8.0 · Chord 4.2.0", about.Lines[2]);
            about.Close();
            window.Close();
        });

    [Fact]
    public Task choosing_about_again_brings_the_open_one_forward_rather_than_a_second() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window();
            var first = window.ShowAbout();
            var second = window.ShowAbout();
            Assert.Same(first, second);

            first.Close();
            var third = window.ShowAbout();
            Assert.NotSame(first, third);
            Assert.True(third.IsVisible);
            third.Close();
            window.Close();
            return Task.CompletedTask;
        });

    [Fact]
    public void the_copyright_is_the_swift_apps_own() =>
        Assert.Contains($"NSHumanReadableCopyright: \"{AppIdentity.Copyright}\"",
            File.ReadAllText(Path.Combine(RepoPaths.RepoRoot, "tools", "ide", "project.yml")));

    // ── The app-name menu ───────────────────────────────────────────────────

    [Fact]
    public Task the_app_name_menu_offers_about_chord_ava_where_about_avalonia_was() =>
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
                var window = MacWindow();
                var second = MacWindow();

                var headers = appName.Items.OfType<NativeMenuItem>().Select(i => i.Header).ToList();
                Assert.Equal(new[] { "About Chord Ava", "-", "Settings…", "-", "Services", "Quit" }, headers); // "-" is Avalonia's separator
                Assert.Same(appName, NativeMenu.GetMenu(app));
                Assert.Same(appName, ShellWindow.AppNameMenu);
                second.Close();
                window.Close();
            }
            finally
            {
                NativeMenu.SetMenu(app, null);
                ShellWindow.AppNameMenu = null;
            }
            return Task.CompletedTask;
        });

    // ── Window ▸ Bring All to Front ─────────────────────────────────────────

    [Fact]
    public Task the_window_menu_offers_bring_all_to_front_after_minimize_and_zoom() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = MacWindow();
            var bar = NativeMenu.GetMenu(window)!;
            var windowMenu = bar.Items.OfType<NativeMenuItem>().Single(i => i.Header == "Window").Menu!;

            var headers = windowMenu.Items.OfType<NativeMenuItem>().Select(i => i.Header).ToList();
            Assert.Equal(new[] { "Minimize", "Zoom", "-", "Bring All to Front" }, headers); // "-" is Avalonia's separator
            Assert.True(windowMenu.Items.OfType<NativeMenuItem>().Last().IsEnabled);
            Assert.DoesNotContain(bar.Items.OfType<NativeMenuItem>(), i => i.Menu is null);
            window.Close();
            return Task.CompletedTask;
        });

    /// <summary>A scratch toolchain whose `bin/sharpee` prints <paramref name="versionLine"/>.</summary>
    private NativeHostServices Toolchain(string versionLine)
    {
        var root = Path.Combine(_scratch, "toolchain-" + Guid.NewGuid().ToString("N"));
        var bin = Directory.CreateDirectory(Path.Combine(root, "bin")).FullName;
        if (OperatingSystem.IsWindows())
        {
            File.WriteAllText(Path.Combine(bin, "sharpee.cmd"), $"@echo off\r\necho {versionLine}\r\n");
        }
        else
        {
            var shim = Path.Combine(bin, "sharpee");
            File.WriteAllText(shim, $"#!/bin/sh\nprintf '%s\\n' '{versionLine}'\n");
            File.SetUnixFileMode(shim, UnixFileMode.UserRead | UnixFileMode.UserWrite | UnixFileMode.UserExecute);
        }
        return new NativeHostServices(root);
    }
}
