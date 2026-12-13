// LinuxHostTests — the decisions the head makes differently on Linux, each asserted on
// whatever machine the suite runs on.
//
// Purpose: Linux was the platform every one of these sites had forgotten (measured
// 2026-12-02 in a container: an installed package would have found none of its assets,
// development output went to ~/Library/Caches, the editor's fixed-pitch chain drew in a
// proportional face, the default author was the login name, and Reveal ran macOS's
// `open`). Each site now decides through a pure function of the platform, so this file
// can pin Linux's answer, and macOS's beside it, without running on Linux.
//
// The REAL PATHS are elsewhere and are named so nobody mistakes these for them: the
// suite itself run on Linux (`tools/ide/linux/run-in-container.sh test`), and the app's
// own `--app-exit-state` run there, whose log prints the bundle state, the menu shape and
// the resolved font faces.
//
// Public interface: none (xUnit test class).
// Owner context: tools/ide — the Avalonia desktop head.

using System.Runtime.InteropServices;
using Avalonia.Controls;
using Avalonia.Input;
using Avalonia.Platform;
using PaneHost.Hosting;
using PaneHost.Shell;
using Xunit;

namespace PaneHost.Tests;

public sealed class LinuxHostTests : IDisposable
{
    private readonly string _scratch = Directory.CreateTempSubdirectory("linux-host-tests-").FullName;

    public void Dispose() => Directory.Delete(_scratch, recursive: true);

    // ── The installed layout ────────────────────────────────────────────────

    [Fact]
    public void a_linux_directory_holding_the_marker_is_the_installed_app()
    {
        var bin = Directory.CreateDirectory(Path.Combine(_scratch, "squashfs-root", "usr", "bin")).FullName;
        File.WriteAllText(Path.Combine(bin, RepoPaths.LinuxBundleMarker), "2.0.0\n");

        // With and without the trailing separator AppContext.BaseDirectory carries.
        Assert.Equal(bin, RepoPaths.BundleResourcesFor(bin + Path.DirectorySeparatorChar, BundleLayout.LinuxPackage));
        Assert.Equal(bin, RepoPaths.BundleResourcesFor(bin, BundleLayout.LinuxPackage));
    }

    [Fact]
    public void a_linux_directory_without_the_marker_is_a_checkout_build()
    {
        var bin = Directory.CreateDirectory(Path.Combine(_scratch, "publish")).FullName;

        Assert.Null(RepoPaths.BundleResourcesFor(bin, BundleLayout.LinuxPackage));
    }

    [Fact]
    public void each_platform_is_recognized_by_its_own_rule_and_never_by_the_others()
    {
        var resources = Directory.CreateDirectory(Path.Combine(_scratch, "Chord Ava.app", "Contents", "Resources")).FullName;
        File.WriteAllText(Path.Combine(_scratch, "Chord Ava.app", "Contents", "Info.plist"), "<plist/>");

        // The macOS shape is a bundle on macOS, and is nothing on Linux.
        Assert.Equal(resources, RepoPaths.BundleResourcesFor(resources, BundleLayout.MacApp));
        Assert.Null(RepoPaths.BundleResourcesFor(resources, BundleLayout.LinuxPackage));

        // A marker does not make a macOS directory a bundle.
        var marked = Directory.CreateDirectory(Path.Combine(_scratch, "marked")).FullName;
        File.WriteAllText(Path.Combine(marked, RepoPaths.LinuxBundleMarker), "2.0.0\n");
        Assert.Null(RepoPaths.BundleResourcesFor(marked, BundleLayout.MacApp));

        // And a platform with no installed layout yet recognizes neither.
        Assert.Null(RepoPaths.BundleResourcesFor(resources, BundleLayout.None));
        Assert.Null(RepoPaths.BundleResourcesFor(marked, BundleLayout.None));
    }

    [Fact]
    public void a_macos_shape_without_its_info_plist_is_not_a_bundle()
    {
        var resources = Directory.CreateDirectory(Path.Combine(_scratch, "Bare.app", "Contents", "Resources")).FullName;

        Assert.Null(RepoPaths.BundleResourcesFor(resources, BundleLayout.MacApp));
    }

    // ── Development output ──────────────────────────────────────────────────

    [Fact]
    public void development_output_goes_to_the_xdg_cache_on_linux()
    {
        Assert.Equal(
            Path.Combine("/var/cache/ada", "net.sharpee.panehost", "dev"),
            RepoPaths.DefaultDevOut(OSPlatform.Linux, home: "/home/ada", xdgCacheHome: "/var/cache/ada", localAppData: null));
        Assert.Equal(
            Path.Combine("/home/ada", ".cache", "net.sharpee.panehost", "dev"),
            RepoPaths.DefaultDevOut(OSPlatform.Linux, home: "/home/ada", xdgCacheHome: null, localAppData: null));
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("relative/cache")]
    public void an_xdg_cache_home_that_is_not_an_absolute_path_is_ignored(string xdgCacheHome)
    {
        Assert.Equal(
            Path.Combine("/home/ada", ".cache", "net.sharpee.panehost", "dev"),
            RepoPaths.DefaultDevOut(OSPlatform.Linux, home: "/home/ada", xdgCacheHome, localAppData: null));
    }

    [Fact]
    public void development_output_off_linux_is_where_it_always_was()
    {
        Assert.Equal(
            Path.Combine("/Users/ada", "Library", "Caches", "net.sharpee.panehost", "dev"),
            RepoPaths.DefaultDevOut(OSPlatform.OSX, home: "/Users/ada", xdgCacheHome: "/var/cache/ada", localAppData: null));
    }

    // ── The default author ──────────────────────────────────────────────────

    [Theory]
    [InlineData("ada:x:1000:1000:Ada Lovelace,,,:/home/ada:/bin/bash", "Ada Lovelace")]
    [InlineData("ada:x:1000:1000:Ada Lovelace:/home/ada:/bin/bash\n", "Ada Lovelace")]
    [InlineData("ada:x:1000:1000:  Ada Lovelace  ,Room 1:/home/ada:/bin/bash", "Ada Lovelace")]
    public void the_full_name_is_the_first_part_of_the_password_entrys_fifth_field(string entry, string expected)
    {
        Assert.Equal(expected, StoryScaffold.FullNameFromPasswordEntry(entry));
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("root:x:0:0::/root:/bin/bash")]
    [InlineData("ada:x:1000:1000:,,,:/home/ada:/bin/bash")]
    [InlineData("not a password entry")]
    public void an_entry_with_no_full_name_gives_none_so_the_login_name_is_used(string? entry)
    {
        Assert.Null(StoryScaffold.FullNameFromPasswordEntry(entry));
    }

    // ── The menu ────────────────────────────────────────────────────────────

    [Fact]
    public void linux_gets_the_in_window_menu_shape_with_ctrl_shortcuts()
    {
        var shape = MenuShapes.For(OSPlatform.Linux);

        Assert.Equal(MenuShape.Windows, shape);
        Assert.Equal("Ctrl", MenuShapes.Modifier(shape));
        Assert.Equal(new KeyGesture(Key.B, KeyModifiers.Control), MenuShapes.Gesture(shape, "Cmd+B"));
    }

    [Fact]
    public void macos_and_windows_keep_their_shapes()
    {
        Assert.Equal(MenuShape.MacOS, MenuShapes.For(OSPlatform.OSX));
        Assert.Equal(MenuShape.Windows, MenuShapes.For(OSPlatform.Windows));
    }

    // ── The fixed-pitch chain ───────────────────────────────────────────────

    [Fact]
    public void the_fixed_pitch_chain_names_linux_faces_before_the_generic_family()
    {
        var faces = FontPreference.MonoChain.Split(',').Select(face => face.Trim()).ToList();

        // The generic family is last, and a face Debian, Ubuntu and Fedora each install
        // comes before it: the generic name alone drew a proportional face on Ubuntu 24.04.
        Assert.Equal("monospace", faces[^1]);
        Assert.Contains("DejaVu Sans Mono", faces);
        Assert.Contains("Liberation Mono", faces);
        Assert.True(faces.IndexOf("DejaVu Sans Mono") < faces.IndexOf("monospace"));
        // The platforms that had a face keep it, in front.
        Assert.Equal(new[] { "Menlo", "Consolas" }, faces.Take(2));
        Assert.EndsWith(FontPreference.MonoChain, FontPreference.FaceChain(FontFamilyChoice.SfMono));
    }

    // ── Reveal in the file manager ──────────────────────────────────────────

    [Fact]
    public void the_reveal_button_names_each_platforms_file_manager()
    {
        Assert.Equal("Reveal in Finder", FileReveal.Title(OSPlatform.OSX));
        Assert.Equal("Show in Explorer", FileReveal.Title(OSPlatform.Windows));
        Assert.Equal("Show in File Manager", FileReveal.Title(OSPlatform.Linux));
    }

    [Fact]
    public void linux_asks_the_session_bus_first_and_falls_back_to_opening_the_folder()
    {
        // A fully qualified path on whatever host runs the suite.
        var file = Path.Combine(_scratch, "notes, final.zip");
        var commands = FileReveal.Commands(OSPlatform.Linux, file);

        Assert.Equal(2, commands.Count);
        Assert.Equal("dbus-send", commands[0].Program);
        // Still waiting counts as taken: a slow file manager must not reach the fallback.
        Assert.Equal(RevealAnswer.MustNotFail, commands[0].Answer);
        Assert.Contains("--dest=org.freedesktop.FileManager1", commands[0].Arguments);
        Assert.Contains("org.freedesktop.FileManager1.ShowItems", commands[0].Arguments);
        // dbus-send waits longer than it is watched, so a slow reply never shows up as
        // an exit 1 inside the watch (which would read as a refusal).
        Assert.Contains("--reply-timeout=" + FileReveal.BusReplyMilliseconds, commands[0].Arguments);
        Assert.True(FileReveal.BusReplyMilliseconds > FileReveal.AnswerWaitMilliseconds,
            "the bus reply timeout must outlast the watch");
        // One item, though the name holds a comma and a space: both are percent-encoded,
        // because dbus-send splits an array argument on commas.
        var items = Assert.Single(commands[0].Arguments, a => a.StartsWith("array:string:", StringComparison.Ordinal));
        Assert.StartsWith("array:string:file://", items);
        Assert.EndsWith("notes%2C%20final.zip", items);
        Assert.DoesNotContain(",", items["array:string:".Length..]);

        Assert.Equal("xdg-open", commands[1].Program);
        Assert.Equal(RevealAnswer.MustNotFail, commands[1].Answer);
        Assert.Equal(new[] { _scratch }, commands[1].Arguments);
    }

    [Fact]
    public void macos_and_windows_reveal_with_the_one_command_they_always_used()
    {
        var file = Path.Combine(_scratch, "out.zip");

        var mac = Assert.Single(FileReveal.Commands(OSPlatform.OSX, file));
        Assert.Equal("open", mac.Program);
        Assert.Equal(new[] { "-R", file }, mac.Arguments);
        Assert.Null(mac.RawArguments);
        Assert.Equal(RevealAnswer.StartedIsEnough, mac.Answer);

        // Explorer parses its own command line, so it gets the text verbatim and not an
        // argument list: as a list, .NET escapes the quotes and Explorer misreads them.
        var windows = Assert.Single(FileReveal.Commands(OSPlatform.Windows, file));
        Assert.Equal("explorer.exe", windows.Program);
        Assert.Equal("/select,\"" + file + "\"", windows.RawArguments);
        Assert.Empty(windows.Arguments);
        Assert.Equal(RevealAnswer.StartedIsEnough, windows.Answer);
    }

    [Fact]
    public void a_raw_command_line_reaches_the_program_verbatim()
    {
        // What the Windows case above relies on, shown with a real process: the text after
        // the program arrives as written, quotes and all, and is not re-quoted.
        var seen = Path.Combine(_scratch, "seen.json");
        var script = Path.Combine(_scratch, "echo-arguments.cjs");
        File.WriteAllText(script, "require('node:fs').writeFileSync(process.argv[2], JSON.stringify(process.argv.slice(3)));");
        var raw = $"\"{script}\" \"{seen}\" /select,\"two words.zip\"";

        Assert.Null(ShellWindow.RunReveal(
            new[] { new RevealCommand(Node, Array.Empty<string>(), RevealAnswer.MustExitZero, raw) }, Wait));

        Assert.Equal("[\"/select,two words.zip\"]", File.ReadAllText(seen));
    }

    [Fact]
    public void a_reveal_refuses_a_relative_path()
    {
        Assert.Throws<ArgumentException>(() => FileReveal.Commands(OSPlatform.Linux, "out.zip"));
    }

    [Fact]
    public void a_reveal_moves_on_from_a_command_that_answers_no_and_stops_at_the_first_that_takes()
    {
        var took = Path.Combine(_scratch, "took.txt");
        var commands = new[]
        {
            new RevealCommand(Node, new[] { "-e", "process.exit(3)" }, RevealAnswer.MustExitZero),
            WritesTo(took, "second", RevealAnswer.MustExitZero),
            WritesTo(took, "third", RevealAnswer.MustExitZero),
        };

        Assert.Null(ShellWindow.RunReveal(commands, Wait));
        // The state that shows which one took: the second ran, and the third never did.
        Assert.Equal("second", File.ReadAllText(took));
    }

    [Fact]
    public void a_reveal_that_no_command_takes_reports_the_last_reason()
    {
        var commands = new[]
        {
            new RevealCommand(Path.Combine(_scratch, "no-such-program"), Array.Empty<string>(), RevealAnswer.MustExitZero),
            new RevealCommand(Node, new[] { "-e", "process.exit(3)" }, RevealAnswer.MustExitZero),
        };

        var failure = ShellWindow.RunReveal(commands, Wait);

        Assert.NotNull(failure);
        Assert.EndsWith("exited 3", failure);
    }

    [Fact]
    public void a_reveal_with_no_commands_says_so()
    {
        Assert.Equal("no reveal command for this platform",
            ShellWindow.RunReveal(Array.Empty<RevealCommand>(), Wait));
    }

    [Fact]
    public void a_launcher_takes_once_it_has_started_whatever_it_exits_with()
    {
        var took = Path.Combine(_scratch, "took.txt");
        var commands = new[]
        {
            new RevealCommand(Node, new[] { "-e", "process.exit(5)" }, RevealAnswer.StartedIsEnough),
            WritesTo(took, "fallback", RevealAnswer.MustExitZero),
        };

        Assert.Null(ShellWindow.RunReveal(commands, Wait));
        // Nothing after the launcher ran.
        Assert.False(File.Exists(took));
    }

    [Fact]
    public void a_command_that_must_exit_zero_and_does_not_answer_is_stopped_before_the_next_is_tried()
    {
        var pidFile = Path.Combine(_scratch, "pid.txt");
        var took = Path.Combine(_scratch, "took.txt");
        var commands = new[]
        {
            // Writes its pid, then would stay alive for a minute.
            new RevealCommand(Node, new[] { "-e", $"require('node:fs').writeFileSync({Js(pidFile)}, String(process.pid)); setTimeout(() => {{}}, 60000);" }, RevealAnswer.MustExitZero),
            WritesTo(took, "fallback", RevealAnswer.MustExitZero),
        };

        Assert.Null(ShellWindow.RunReveal(commands, Wait));

        // The fallback ran, and the silent one is gone: it cannot act after the fallback.
        Assert.Equal("fallback", File.ReadAllText(took));
        var pid = int.Parse(File.ReadAllText(pidFile));
        Assert.True(HasExited(pid), $"process {pid} was left running after its wait ended");
    }

    [Fact]
    public void a_command_that_must_not_fail_takes_while_it_is_still_running_and_fails_on_a_non_zero_exit()
    {
        var took = Path.Combine(_scratch, "took.txt");
        var stillRunning = new[]
        {
            new RevealCommand(Node, new[] { "-e", "setTimeout(() => {}, 8000);" }, RevealAnswer.MustNotFail),
            WritesTo(took, "fallback", RevealAnswer.MustExitZero),
        };
        Assert.Null(ShellWindow.RunReveal(stillRunning, Wait));
        Assert.False(File.Exists(took));

        var failed = new[] { new RevealCommand(Node, new[] { "-e", "process.exit(4)" }, RevealAnswer.MustNotFail) };
        Assert.EndsWith("exited 4", ShellWindow.RunReveal(failed, Wait));
    }

    [Fact]
    public void a_slow_first_command_is_left_to_finish_and_the_fallback_never_runs()
    {
        // The defect of 2026-12-03, with real processes in the shape of Linux's pair: the
        // bus call outlasts the watch (a file manager starting cold), then does its work.
        // Before the fix it was cut off and the fallback opened a second window.
        var late = Path.Combine(_scratch, "late.txt");
        var took = Path.Combine(_scratch, "took.txt");
        var commands = new[]
        {
            new RevealCommand(Node, new[] { "-e", $"setTimeout(() => require('node:fs').writeFileSync({Js(late)}, 'selected'), 5000);" }, RevealAnswer.MustNotFail),
            WritesTo(took, "fallback", RevealAnswer.MustNotFail),
        };

        Assert.Null(ShellWindow.RunReveal(commands, Wait));

        // The fallback did not run, and the slow command was not stopped: it finishes.
        Assert.False(File.Exists(took));
        Assert.False(File.Exists(late), "the slow command answered inside the wait, so this case proved nothing");
        var deadline = DateTime.UtcNow.AddSeconds(20);
        while (!File.Exists(late) && DateTime.UtcNow < deadline) Thread.Sleep(100);
        Assert.Equal("selected", File.ReadAllText(late));
        Assert.False(File.Exists(took));
    }

    [Fact]
    public void a_first_command_that_fails_after_the_wait_is_silent_and_the_fallback_never_runs()
    {
        // The accepted cost of the case above (FileReveal.cs, "THE COST, ACCEPTED"): a
        // file manager that starts and then dies is not told apart from a slow one, so
        // nothing is reported and nothing else is opened. Pinned on purpose.
        var died = Path.Combine(_scratch, "died.txt");
        var took = Path.Combine(_scratch, "took.txt");
        var commands = new[]
        {
            new RevealCommand(Node, new[] { "-e", $"setTimeout(() => {{ require('node:fs').writeFileSync({Js(died)}, 'late'); process.exit(1); }}, 5000);" }, RevealAnswer.MustNotFail),
            WritesTo(took, "fallback", RevealAnswer.MustNotFail),
        };

        Assert.Null(ShellWindow.RunReveal(commands, Wait));

        var deadline = DateTime.UtcNow.AddSeconds(20);
        while (!File.Exists(died) && DateTime.UtcNow < deadline) Thread.Sleep(100);
        Assert.True(File.Exists(died), "the first command never reached its late failure");
        Thread.Sleep(500);
        Assert.False(File.Exists(took));
    }

    [Fact]
    public void a_first_command_that_refuses_inside_the_wait_reaches_the_fallback()
    {
        // No session bus, or no file manager on it: dbus-send exits 1 at once.
        var took = Path.Combine(_scratch, "took.txt");
        var commands = new[]
        {
            new RevealCommand(Node, new[] { "-e", "process.exit(1)" }, RevealAnswer.MustNotFail),
            WritesTo(took, "fallback", RevealAnswer.MustNotFail),
        };

        Assert.Null(ShellWindow.RunReveal(commands, Wait));

        Assert.Equal("fallback", File.ReadAllText(took));
    }

    /// <summary>The vendored Node of the platform running the suite.</summary>
    private static string Node => Path.Combine(CapabilityPaths.ToolchainRoot, "node", "bin", CapabilityPaths.NodeLeaf);

    /// <summary>The wait these cases give a command: long enough for Node to start under emulation.</summary>
    private static readonly TimeSpan Wait = TimeSpan.FromSeconds(3);

    /// <summary>A string as a JavaScript literal.</summary>
    private static string Js(string text) => System.Text.Json.JsonSerializer.Serialize(text);

    /// <summary>A command that writes <paramref name="text"/> to <paramref name="file"/> and exits 0.</summary>
    private static RevealCommand WritesTo(string file, string text, RevealAnswer answer) =>
        new(Node, new[] { "-e", $"require('node:fs').writeFileSync({Js(file)}, {Js(text)})" }, answer);

    /// <summary>True when no process with this id is running any more.</summary>
    private static bool HasExited(int pid)
    {
        try
        {
            using var process = System.Diagnostics.Process.GetProcessById(pid);
            return process.WaitForExit(2000);
        }
        catch (ArgumentException)
        {
            return true;
        }
    }

    // ── The web view's environment ──────────────────────────────────────────

    [Fact]
    public void the_gtk_web_view_is_told_to_use_the_x11_gdk_backend()
    {
        // Avalonia.Controls.WebView 12.1.0 already defaults this to true (measured here,
        // 2026-12-03), so it is switched off first: the case must be able to fail, and
        // what it pins is that the door states the requirement itself, whatever a later
        // version's default is.
        var gtk = BackendArguments<GtkWebViewEnvironmentRequestedEventArgs>();
        gtk.ForceX11GdkBackend = false;

        LoopbackPaneDoor.ConfigureEnvironment(gtk);

        Assert.True(gtk.ForceX11GdkBackend);
    }

    [Fact]
    public void the_wkwebview_handler_is_still_named()
    {
        var apple = BackendArguments<AppleWKWebViewEnvironmentRequestedEventArgs>();

        LoopbackPaneDoor.ConfigureEnvironment(apple);

        Assert.Equal(PaneServer.HostHandlerName, apple.ScriptHandlerMessageName);
    }

    [Fact]
    public void each_backends_arguments_get_only_their_own_setting()
    {
        // The GTK arguments carry no handler name to set and the WKWebView arguments no
        // GDK switch, so "left alone" is asserted where it can be observed: configuring
        // one backend's arguments does not disturb the other's, in either order.
        var apple = BackendArguments<AppleWKWebViewEnvironmentRequestedEventArgs>();
        var gtk = BackendArguments<GtkWebViewEnvironmentRequestedEventArgs>();
        gtk.ForceX11GdkBackend = false;
        var nameBefore = apple.ScriptHandlerMessageName;

        LoopbackPaneDoor.ConfigureEnvironment(gtk);
        Assert.Equal(nameBefore, apple.ScriptHandlerMessageName);

        gtk.ForceX11GdkBackend = false;
        LoopbackPaneDoor.ConfigureEnvironment(apple);
        Assert.False(gtk.ForceX11GdkBackend);
    }

    /// <summary>
    /// Makes a backend's environment-requested arguments the way the backend does. These
    /// types have no public constructor: Avalonia constructs them and hands them to the
    /// event. The shortest constructor is called with an empty value for each parameter;
    /// what the cases assert is the property the backend reads back afterwards.
    /// </summary>
    private static T BackendArguments<T>() where T : EventArgs
    {
        var constructor = typeof(T)
            .GetConstructors(System.Reflection.BindingFlags.Instance | System.Reflection.BindingFlags.Public | System.Reflection.BindingFlags.NonPublic)
            .OrderBy(c => c.GetParameters().Length)
            .First();
        var arguments = constructor.GetParameters()
            .Select(p => p.ParameterType.IsValueType ? Activator.CreateInstance(p.ParameterType) : null)
            .ToArray();
        return (T)constructor.Invoke(arguments);
    }
}
