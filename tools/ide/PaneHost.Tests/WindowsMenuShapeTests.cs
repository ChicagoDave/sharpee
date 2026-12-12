// The Windows menu shape (parity row 57): no app-name menu, so Settings… and Exit close the
// File menu and About sits under Help; every Cmd is a Ctrl; the window binds each item's key
// because a drawn menu only shows a gesture; and the bar is drawn in the window. Also the
// toolchain's `node` leaf, which the shell and the host services read from one place (GH #478).
//
// STUB JUSTIFICATION (rule 13a): the window is the real ShellWindow on the headless harness's
// RecordingPaneDoor (scaffolding), built to the Windows shape by the constructor's menuShape
// argument, on whatever machine runs the suite. Headless Avalonia exports no native menu, so
// the in-window bar draws here as it does on Windows. The real path is the app running on
// Windows, where David checks the menus and window chrome himself; that has not happened yet.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using Avalonia;
using Avalonia.Controls;
using Avalonia.Headless;
using Avalonia.Input;
using Avalonia.Threading;
using Avalonia.VisualTree;
using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class WindowsMenuShapeTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "menu-shape-" + Guid.NewGuid().ToString("N"));

    public WindowsMenuShapeTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    private ShellWindow Window(MenuShape shape)
    {
        var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false, shape);
        window.Show();
        return window;
    }

    private static List<NativeMenuItem> Tops(ShellWindow window) =>
        NativeMenu.GetMenu(window)!.Items.OfType<NativeMenuItem>().ToList();

    private static List<NativeMenuItem> Items(ShellWindow window, string top) =>
        Tops(window).Single(i => i.Header == top).Menu!.Items.OfType<NativeMenuItem>().ToList();

    /// <summary>Every item under the bar, submenus included.</summary>
    private static IEnumerable<NativeMenuItem> AllItems(NativeMenu menu) =>
        menu.Items.OfType<NativeMenuItem>().SelectMany(i => i.Menu is { } sub ? AllItems(sub).Prepend(i) : new[] { i });

    private static void Choose(NativeMenuItem item) => ((INativeMenuItemExporterEventsImplBridge)item).RaiseClicked();

    // ── The shape of the bar ────────────────────────────────────────────────

    [Fact]
    public Task the_windows_bar_ends_with_help_and_file_ends_with_settings_and_exit() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window(MenuShape.Windows);

            Assert.Equal(new[] { "File", "Edit", "View", "Build", "Test", "Window", "Help" }, Tops(window).Select(i => i.Header));
            Assert.Equal(new[] { "Save", "-", "Close", "-", "Settings…", "-", "Exit" },
                Items(window, "File").Select(i => i.Header).TakeLast(7)); // "-" is Avalonia's separator
            Assert.Equal(new[] { "About Chord Ava" }, Items(window, "Help").Select(i => i.Header));
            Assert.Equal(new[] { "Minimize", "Maximize", "-", "Bring All to Front" }, Items(window, "Window").Select(i => i.Header));
            window.Close();
            return Task.CompletedTask;
        });

    [Fact]
    public Task the_macos_bar_keeps_its_six_menus_and_file_still_ends_with_close() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window(MenuShape.MacOS);

            Assert.Equal(new[] { "File", "Edit", "View", "Build", "Test", "Window" }, Tops(window).Select(i => i.Header));
            Assert.Equal("Close", Items(window, "File").Last().Header);
            Assert.Equal(new[] { "Minimize", "Zoom", "-", "Bring All to Front" }, Items(window, "Window").Select(i => i.Header));
            Assert.Empty(window.KeyBindings);
            Assert.False(window.FindControl<NativeMenuBar>("MenuBar")!.IsVisible);
            window.Close();
            return Task.CompletedTask;
        });

    [Fact]
    public Task the_windows_shape_leaves_the_applications_own_menu_alone() =>
        HeadlessShell.RunAsync(() =>
        {
            var app = Application.Current!;
            var appName = new NativeMenu();
            appName.Add(new NativeMenuItem("About Avalonia"));
            appName.Add(new NativeMenuItem("Quit"));
            NativeMenu.SetMenu(app, appName);
            ShellWindow.AppNameMenu = null;
            try
            {
                var window = Window(MenuShape.Windows);

                Assert.Equal(new[] { "About Avalonia", "Quit" }, appName.Items.OfType<NativeMenuItem>().Select(i => i.Header));
                Assert.Null(ShellWindow.AppNameMenu);
                window.Close();
            }
            finally
            {
                NativeMenu.SetMenu(app, null);
                ShellWindow.AppNameMenu = null;
            }
            return Task.CompletedTask;
        });

    // ── Gestures ────────────────────────────────────────────────────────────

    [Fact]
    public Task every_windows_gesture_uses_ctrl_and_none_uses_cmd() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window(MenuShape.Windows);
            var gestures = AllItems(NativeMenu.GetMenu(window)!).Where(i => i.Gesture is not null)
                .ToDictionary(i => i.Header!, i => i.Gesture!);

            Assert.NotEmpty(gestures);
            Assert.All(gestures.Values, g => Assert.False(g.KeyModifiers.HasFlag(KeyModifiers.Meta)));
            Assert.All(gestures.Values, g => Assert.True(g.KeyModifiers.HasFlag(KeyModifiers.Control)));
            Assert.Equal(new KeyGesture(Key.S, KeyModifiers.Control), gestures["Save"]);
            Assert.Equal(new KeyGesture(Key.N, KeyModifiers.Control | KeyModifiers.Shift), gestures["New Import…"]);
            Assert.Equal(new KeyGesture(Key.Y, KeyModifiers.Control), gestures["Redo"]);
            Assert.Equal(new KeyGesture(Key.OemComma, KeyModifiers.Control), gestures["Settings…"]);
            Assert.Equal(new KeyGesture(Key.U, KeyModifiers.Control | KeyModifiers.Alt), gestures["Testing Play Surface"]);
            Assert.Equal(new KeyGesture(Key.D1, KeyModifiers.Control), gestures["Project and Index"]);
            Assert.Equal(new KeyGesture(Key.OemPeriod, KeyModifiers.Control), gestures["Cancel Build"]);
            Assert.DoesNotContain("Minimize", gestures.Keys);
            window.Close();
            return Task.CompletedTask;
        });

    [Fact]
    public Task the_macos_gestures_are_still_cmd() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window(MenuShape.MacOS);
            var gestures = AllItems(NativeMenu.GetMenu(window)!).Where(i => i.Gesture is not null)
                .ToDictionary(i => i.Header!, i => i.Gesture!);

            Assert.All(gestures.Values, g => Assert.True(g.KeyModifiers.HasFlag(KeyModifiers.Meta)));
            Assert.Equal(new KeyGesture(Key.Z, KeyModifiers.Meta | KeyModifiers.Shift), gestures["Redo"]);
            Assert.Equal(new KeyGesture(Key.M, KeyModifiers.Meta), gestures["Minimize"]);
            Assert.Equal(new KeyGesture(Key.D1, KeyModifiers.Meta), gestures["Project and Index"]);
            Assert.Equal(new KeyGesture(Key.OemPeriod, KeyModifiers.Meta), gestures["Cancel Build"]);
            window.Close();
            return Task.CompletedTask;
        });

    [Fact]
    public void a_gesture_without_cmd_is_the_same_in_both_shapes()
    {
        Assert.Null(MenuShapes.Gesture(MenuShape.Windows, null));
        Assert.Equal(new KeyGesture(Key.Y, KeyModifiers.Control), MenuShapes.Gesture(MenuShape.Windows, "Ctrl+Y"));
        Assert.Equal(new KeyGesture(Key.B, KeyModifiers.Meta), MenuShapes.Gesture(MenuShape.MacOS, "Cmd+B"));
        Assert.Equal(new KeyGesture(Key.B, KeyModifiers.Control), MenuShapes.Gesture(MenuShape.Windows, "Cmd+B"));
        Assert.Equal("Ctrl", MenuShapes.Modifier(MenuShape.Windows));
        Assert.Equal("Cmd", MenuShapes.Modifier(MenuShape.MacOS));
    }

    // ── Keys the window binds ───────────────────────────────────────────────

    [Fact]
    public Task the_window_binds_each_windows_gesture_except_the_edit_keys() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window(MenuShape.Windows);
            var bound = window.KeyBindings.Select(b => b.Gesture).ToList();

            Assert.Contains(new KeyGesture(Key.S, KeyModifiers.Control), bound);
            Assert.Contains(new KeyGesture(Key.B, KeyModifiers.Control), bound);
            Assert.Contains(new KeyGesture(Key.OemComma, KeyModifiers.Control), bound);
            foreach (var key in new[] { Key.Z, Key.Y, Key.X, Key.C, Key.V, Key.A })
                Assert.DoesNotContain(new KeyGesture(key, KeyModifiers.Control), bound);
            Assert.Equal(bound.Count, bound.Distinct().Count());
            window.Close();
            return Task.CompletedTask;
        });

    [Fact]
    public Task ctrl_1_folds_the_project_and_index_group_once() =>
        HeadlessShell.RunAsync(() =>
        {
            // The key that hid the left project pane folds the top group that holds the
            // project list now (ADR-411 D2); the binding is the one that was there.
            var window = Window(MenuShape.Windows);
            Dispatcher.UIThread.RunJobs();
            Assert.True(window.TopGroupOpen);

            var flips = 0;
            window.TopBody.PropertyChanged += (_, e) => { if (e.Property == Visual.IsVisibleProperty) flips++; };

            window.KeyPressQwerty(PhysicalKey.Digit1, RawInputModifiers.Control);
            Dispatcher.UIThread.RunJobs();

            // Folded, and by one change: the drawn menu and the window binding do not both act.
            Assert.False(window.TopGroupOpen);
            Assert.Equal(1, flips);
            window.Close();
            return Task.CompletedTask;
        });

    // ── The in-window bar ───────────────────────────────────────────────────

    [Fact]
    public Task the_windows_shape_draws_the_bar_in_the_window() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window(MenuShape.Windows);
            Dispatcher.UIThread.RunJobs();
            var bar = window.FindControl<NativeMenuBar>("MenuBar")!;

            Assert.True(bar.IsVisible);
            Assert.True(bar.Bounds.Height > 0, "the bar takes a row of the window");
            var drawn = bar.GetVisualDescendants().OfType<Menu>().Single();
            Assert.Equal(7, drawn.ItemCount);
            window.Close();
            return Task.CompletedTask;
        });

    // ── What the moved items do ─────────────────────────────────────────────

    [Fact]
    public Task help_about_shows_the_about_window() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window(MenuShape.Windows);

            Choose(Items(window, "Help").Single());

            var about = window.ShowAbout(); // the open one, brought forward
            Assert.True(about.IsVisible);
            Assert.Equal("About Chord Ava", about.Title);
            Assert.Same(about, window.OwnedWindows.OfType<AboutWindow>().Single());
            about.Close();
            window.Close();
            return Task.CompletedTask;
        });

    [Fact]
    public Task file_settings_shows_the_settings_window() =>
        HeadlessShell.RunAsync(() =>
        {
            var window = Window(MenuShape.Windows);

            Choose(Items(window, "File").Single(i => i.Header == "Settings…"));

            var settings = SettingsWindow.ShowShared(); // the open one, brought forward
            Assert.True(settings.IsVisible);
            settings.Close();
            window.Close();
            return Task.CompletedTask;
        });

    [Fact]
    public Task file_exit_closes_every_shell_window() =>
        HeadlessShell.RunAsync(() =>
        {
            // The headless session has no desktop lifetime to list the app's windows, so this
            // drives the closing half with the windows named; Exit's own lookup of them is
            // one line over the lifetime and runs only in the real app.
            var first = Window(MenuShape.Windows);
            var second = Window(MenuShape.Windows);
            var closed = 0;
            first.Closed += (_, _) => closed++;
            second.Closed += (_, _) => closed++;
            Assert.Contains(Items(first, "File"), i => i.Header == "Exit" && i.IsEnabled);

            ShellWindow.CloseAll(new Window[] { first, second });

            Assert.Equal(2, closed);
            Assert.False(first.IsVisible);
            Assert.False(second.IsVisible);
            return Task.CompletedTask;
        });

    // ── The toolchain's node leaf (GH #478) ─────────────────────────────────

    [Fact]
    public void node_under_a_toolchain_is_the_platforms_leaf_in_node_bin()
    {
        var root = Path.Combine(_scratch, "toolchain");
        var bin = Directory.CreateDirectory(Path.Combine(root, "node", "bin")).FullName;
        var leaf = OperatingSystem.IsWindows() ? "node.exe" : "node";
        File.WriteAllText(Path.Combine(bin, leaf), "");

        Assert.Equal(Path.Combine(bin, leaf), RepoPaths.NodeIn(root));
        Assert.Equal(Path.Combine(bin, leaf), new NativeHostServices(root).ToolchainNode);
    }

    [Fact]
    public void node_falls_back_to_the_path_when_the_toolchain_has_none()
    {
        var empty = Directory.CreateDirectory(Path.Combine(_scratch, "empty-toolchain")).FullName;

        Assert.Equal("node", RepoPaths.NodeIn(empty));
        Assert.Equal("node", RepoPaths.NodeIn(null));
    }
}
