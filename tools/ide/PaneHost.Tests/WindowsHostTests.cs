// WindowsHostTests — the decisions the head makes differently on Windows, each asserted
// on whatever machine the suite runs on.
//
// Purpose: until 2026-12-13 Windows had no installed layout at all, so an installed app
// would have resolved every asset through the repository root and thrown at launch. The
// layout is decided by a pure function of the platform's rule, so this file pins Windows's
// answer, and its refusals, without needing an installer.
//
// The REAL PATH is elsewhere and is named so nobody mistakes these for it: the installed
// app's own `--app-exit-state` run on Windows, whose log prints the bundle state.
//
// Public interface: none (xUnit test class).
// Owner context: tools/ide — the Avalonia desktop head.

using System.Runtime.InteropServices;
using PaneHost.Hosting;
using PaneHost.Shell;
using Xunit;

namespace PaneHost.Tests;

public sealed class WindowsHostTests : IDisposable
{
    private readonly string _scratch = Directory.CreateTempSubdirectory("windows-host-tests-").FullName;

    public void Dispose() => Directory.Delete(_scratch, recursive: true);

    // ── Velopack is a Windows-build dependency and nothing else's ───────────

    [Fact]
    public void the_app_references_velopack_on_a_windows_build_and_on_no_other()
    {
        // D-8 a: vpk on Windows needs the app to call VelopackApp, and the macOS and Linux
        // files must not change for it. A compiled call leaves an assembly reference, so the
        // reference is the evidence both ways. The real path is the Windows packager: vpk's
        // own check at pack time, and Setup's hooks in the installed run.
        var references = typeof(PaneHost.Program).Assembly.GetReferencedAssemblies()
            .Select(a => a.Name)
            .ToArray();

        if (RuntimeInformation.IsOSPlatform(OSPlatform.Windows))
            Assert.Contains("Velopack", references);
        else
            Assert.DoesNotContain("Velopack", references);
    }

    // ── The installed layout ────────────────────────────────────────────────

    [Fact]
    public void a_windows_directory_holding_the_marker_is_the_installed_app()
    {
        var current = Directory.CreateDirectory(Path.Combine(_scratch, "ChordAva", "current")).FullName;
        File.WriteAllText(Path.Combine(current, RepoPaths.WindowsBundleMarker), "3.0.0\n");

        // With and without the trailing separator AppContext.BaseDirectory carries.
        Assert.Equal(current, RepoPaths.BundleResourcesFor(current + Path.DirectorySeparatorChar, BundleLayout.WindowsPackage));
        Assert.Equal(current, RepoPaths.BundleResourcesFor(current, BundleLayout.WindowsPackage));
    }

    [Fact]
    public void a_windows_directory_without_the_marker_is_not_a_package()
    {
        // The refusal: a `dotnet publish` folder, or a checkout's bin folder, has the
        // executable and no marker, and must go on resolving from the checkout.
        var publish = Directory.CreateDirectory(Path.Combine(_scratch, "publish")).FullName;
        File.WriteAllText(Path.Combine(publish, "PaneHost.exe"), "");

        Assert.Null(RepoPaths.BundleResourcesFor(publish, BundleLayout.WindowsPackage));
    }

    [Fact]
    public void a_folder_named_like_the_marker_is_not_the_marker()
    {
        var current = Directory.CreateDirectory(Path.Combine(_scratch, "current")).FullName;
        Directory.CreateDirectory(Path.Combine(current, RepoPaths.WindowsBundleMarker));

        Assert.Null(RepoPaths.BundleResourcesFor(current, BundleLayout.WindowsPackage));
    }

    [Fact]
    public void the_marker_beside_a_parent_folder_does_not_make_a_child_the_package()
    {
        // The marker is read beside the executable only; nothing walks up for it.
        var root = Directory.CreateDirectory(Path.Combine(_scratch, "ChordAva")).FullName;
        File.WriteAllText(Path.Combine(root, RepoPaths.WindowsBundleMarker), "3.0.0\n");
        var child = Directory.CreateDirectory(Path.Combine(root, "current")).FullName;

        Assert.Null(RepoPaths.BundleResourcesFor(child, BundleLayout.WindowsPackage));
    }

    [Fact]
    public void windows_is_recognized_by_its_own_rule_and_never_by_macoss()
    {
        var resources = Directory.CreateDirectory(Path.Combine(_scratch, "Chord Ava.app", "Contents", "Resources")).FullName;
        File.WriteAllText(Path.Combine(_scratch, "Chord Ava.app", "Contents", "Info.plist"), "<plist/>");

        // The macOS shape is nothing on Windows.
        Assert.Null(RepoPaths.BundleResourcesFor(resources, BundleLayout.WindowsPackage));

        // A marker makes a Windows package, and still does not make a macOS bundle.
        var marked = Directory.CreateDirectory(Path.Combine(_scratch, "marked")).FullName;
        File.WriteAllText(Path.Combine(marked, RepoPaths.WindowsBundleMarker), "3.0.0\n");
        Assert.Equal(marked, RepoPaths.BundleResourcesFor(marked, BundleLayout.WindowsPackage));
        Assert.Null(RepoPaths.BundleResourcesFor(marked, BundleLayout.MacApp));
    }

    [Fact]
    public void the_windows_marker_is_the_file_the_linux_package_uses()
    {
        Assert.Equal("chord-ava.bundle", RepoPaths.WindowsBundleMarker);
        Assert.Equal(RepoPaths.LinuxBundleMarker, RepoPaths.WindowsBundleMarker);
    }

    [Fact]
    public void the_running_platform_has_an_installed_layout()
    {
        // The wiring from the platform to its rule, on whichever of the three runs the
        // suite. Before 2026-12-13 Windows answered None here.
        var expected =
            OperatingSystem.IsMacOS() ? BundleLayout.MacApp
            : OperatingSystem.IsLinux() ? BundleLayout.LinuxPackage
            : BundleLayout.WindowsPackage;

        Assert.Equal(expected, RepoPaths.CurrentBundleLayout);
        Assert.NotEqual(BundleLayout.None, RepoPaths.CurrentBundleLayout);
    }

    // ── Development output ──────────────────────────────────────────────────

    [Fact]
    public void development_output_goes_to_local_app_data_on_windows()
    {
        Assert.Equal(
            Path.Combine(@"C:\Users\ada\AppData\Local", "net.sharpee.panehost", "dev"),
            RepoPaths.DefaultDevOut(OSPlatform.Windows, home: @"C:\Users\ada", xdgCacheHome: "/var/cache/ada", localAppData: @"C:\Users\ada\AppData\Local"));
    }

    [Theory]
    [InlineData(null)]
    [InlineData("")]
    [InlineData("   ")]
    public void with_no_local_app_data_reported_windows_uses_the_one_under_the_home_folder(string? localAppData)
    {
        Assert.Equal(
            Path.Combine(@"C:\Users\ada", "AppData", "Local", "net.sharpee.panehost", "dev"),
            RepoPaths.DefaultDevOut(OSPlatform.Windows, home: @"C:\Users\ada", xdgCacheHome: null, localAppData));
    }

    [Fact]
    public void local_app_data_is_read_on_windows_only()
    {
        Assert.Equal(
            Path.Combine("/Users/ada", "Library", "Caches", "net.sharpee.panehost", "dev"),
            RepoPaths.DefaultDevOut(OSPlatform.OSX, home: "/Users/ada", xdgCacheHome: null, localAppData: @"C:\Users\ada\AppData\Local"));
        Assert.Equal(
            Path.Combine("/home/ada", ".cache", "net.sharpee.panehost", "dev"),
            RepoPaths.DefaultDevOut(OSPlatform.Linux, home: "/home/ada", xdgCacheHome: null, localAppData: @"C:\Users\ada\AppData\Local"));
    }

    // ── The folder-naming rule's Windows side (ADR-280 A1: one rule, the platform its parameter) ──

    [Theory]
    [InlineData("Who Goes There?", "Who Goes There")]
    [InlineData("\"Quoted\" Title", "Quoted Title")]
    [InlineData("2 * 3", "2 3")]
    [InlineData("Cat|Dog", "Cat-Dog")]
    [InlineData("a<b>c", "a-b-c")]
    [InlineData("<Untitled>", "Untitled")]
    [InlineData("***", "My Story")]
    [InlineData("???", "My Story")]
    public void windows_rewrites_the_characters_it_cannot_carry(string title, string folder)
    {
        Assert.Equal(folder, StoryLocationMirror.FolderName(title, OSPlatform.Windows));
    }

    [Theory]
    [InlineData("Who Goes There?")]
    [InlineData("\"Quoted\" Title")]
    [InlineData("2 * 3")]
    [InlineData("Cat|Dog")]
    [InlineData("a<b>c")]
    [InlineData("***")]
    [InlineData("Con")]
    [InlineData("NUL")]
    [InlineData("aux.power")]
    [InlineData("COM1")]
    public void macos_and_linux_keep_those_titles_as_written(string title)
    {
        Assert.Equal(title, StoryLocationMirror.FolderName(title, OSPlatform.OSX));
        Assert.Equal(title, StoryLocationMirror.FolderName(title, OSPlatform.Linux));
    }

    [Theory]
    [InlineData("Con", "Con_")]
    [InlineData("NUL", "NUL_")]
    [InlineData("prn", "prn_")]
    [InlineData("Aux", "Aux_")]
    [InlineData("COM1", "COM1_")]
    [InlineData("lpt9", "lpt9_")]
    [InlineData("COM²", "COM²_")]
    [InlineData("CONIN$", "CONIN$_")]
    [InlineData("aux.power", "aux_.power")]
    [InlineData("Con .txt", "Con_.txt")]
    public void a_windows_device_name_is_made_an_ordinary_name(string title, string folder)
    {
        Assert.Equal(folder, StoryLocationMirror.FolderName(title, OSPlatform.Windows));
        Assert.False(StoryLocationMirror.IsWindowsDeviceName(folder));
    }

    [Theory]
    [InlineData("Console")]
    [InlineData("Con Air")]
    [InlineData("COM10")]
    [InlineData("COM0")]
    [InlineData("Null")]
    [InlineData("The Con")]
    public void a_title_that_only_resembles_a_device_name_is_left_alone(string title)
    {
        Assert.Equal(title, StoryLocationMirror.FolderName(title, OSPlatform.Windows));
    }

    [Fact]
    public void windows_never_ends_a_folder_name_with_a_dot_or_a_space()
    {
        Assert.Equal("Chapter 1", StoryLocationMirror.FolderName("Chapter 1. ", OSPlatform.Windows));

        // Truncation lands just after an interior dot: 254 letters, the dot, then more.
        var title = new string('a', 254) + "." + new string('b', 10);
        Assert.Equal(new string('a', 254), StoryLocationMirror.FolderName(title, OSPlatform.Windows));
        // macOS and Linux keep the truncated name as it was before Windows had a rule.
        Assert.Equal(new string('a', 254) + ".", StoryLocationMirror.FolderName(title, OSPlatform.OSX));
    }

    [Fact]
    public void the_rule_with_no_platform_named_is_the_running_platforms()
    {
        var expected = OperatingSystem.IsWindows() ? "Who Goes There" : "Who Goes There?";

        Assert.Equal(expected, StoryLocationMirror.FolderName("Who Goes There?"));
    }

    [Theory]
    [InlineData("Who Goes There?")]
    [InlineData("\"Quoted\" Title")]
    [InlineData("Cat|Dog")]
    [InlineData("<Untitled>")]
    [InlineData("Con")]
    [InlineData("aux.power")]
    [InlineData("Chapter 1. ")]
    [InlineData("Fire/Ice")]
    public void the_folder_the_filesystem_makes_is_the_folder_the_rule_named(string title)
    {
        // The real path, on whichever platform runs the suite: Windows drops or refuses
        // what it cannot carry, so a name that survives creation unchanged is one it can.
        var named = StoryLocationMirror.FolderName(title);
        var parent = Directory.CreateDirectory(Path.Combine(_scratch, "made")).FullName;

        Directory.CreateDirectory(Path.Combine(parent, named));

        var made = Assert.Single(Directory.GetDirectories(parent));
        Assert.Equal(named, Path.GetFileName(made));
        File.WriteAllText(Path.Combine(made, "story.story"), "x");
        Assert.Equal("x", File.ReadAllText(Path.Combine(parent, named, "story.story")));
    }

    [Fact]
    public void the_suites_own_build_folder_is_not_a_package()
    {
        // The suite itself runs from a build folder with no marker, so it is not bundled
        // and carries no bundled toolchain: the refusal, seen through the public members.
        Assert.Null(RepoPaths.BundleResourcesFor(AppContext.BaseDirectory, RepoPaths.CurrentBundleLayout));
        Assert.False(RepoPaths.IsBundled);
        Assert.Null(RepoPaths.BundledToolchainRoot);
    }
}
