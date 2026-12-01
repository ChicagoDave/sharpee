// The Chord version check (parity row 20; ADR-258 D9, ADR-409 D7), ported from
// ChordVersionCheckTests.swift: parsing the `Sharpee X · Chord Y` line, the newer-than
// compare, the pin's equality with the repository's real toolchain, and the window's
// once-only read that fills the status bar and warns when the toolchain is ahead.
//
// STUB JUSTIFICATION (rule 13a): the window cases run a scratch `bin/sharpee` script that
// prints a chosen version line, because the real toolchain cannot be made to speak a
// newer or foreign Chord. They are backed by
// real_toolchain_speaks_exactly_the_supported_chord, which runs the repository's real
// devkit CLI, and by the `--app-exit-state` boot's `chord version check:` line, which
// runs the real shim. The window itself is the real ShellWindow on the headless harness's
// RecordingPaneDoor (scaffolding; real path: `--app-exit-state`).
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using System.Text.RegularExpressions;
using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class ChordVersionCheckTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "chord-version-" + Guid.NewGuid().ToString("N"));

    public ChordVersionCheckTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    // ── Parse ───────────────────────────────────────────────────────────────

    [Fact]
    public void parses_the_chord_version_from_the_version_line()
    {
        Assert.Equal("2.1.0", ChordVersionCheck.ChordVersion("Sharpee 4.1.1 · Chord 2.1.0"));
        Assert.Equal("3.0.0-beta", ChordVersionCheck.ChordVersion("Sharpee 5.0.0 · Chord 3.0.0-beta"));
        Assert.Null(ChordVersionCheck.ChordVersion("sharpee: engine not built"));
        Assert.Null(ChordVersionCheck.ChordVersion(""));
    }

    [Fact]
    public void parses_the_platform_version_from_the_version_line()
    {
        Assert.Equal("4.2.0", ChordVersionCheck.SharpeeVersion("Sharpee 4.2.0 · Chord 2.1.0"));
        Assert.Equal("5.0.0-rc.1", ChordVersionCheck.SharpeeVersion("Sharpee 5.0.0-rc.1 · Chord 3.0.0"));
        Assert.Null(ChordVersionCheck.SharpeeVersion("sharpee: engine not built"));
        Assert.Null(ChordVersionCheck.SharpeeVersion(""));
    }

    // ── Compare ─────────────────────────────────────────────────────────────

    [Fact]
    public void newer_is_numeric_per_component()
    {
        Assert.True(ChordVersionCheck.IsNewer("2.2.0", "2.1.0"));
        Assert.True(ChordVersionCheck.IsNewer("3.0.0", "2.9.9"));
        Assert.True(ChordVersionCheck.IsNewer("2.1.10", "2.1.9"));   // numeric, not lexicographic
        Assert.False(ChordVersionCheck.IsNewer("2.1.0", "2.1.0"));
        Assert.False(ChordVersionCheck.IsNewer("2.0.9", "2.1.0"));
        Assert.True(ChordVersionCheck.IsNewer("2.1.0.1", "2.1.0"));  // extra components count
        Assert.False(ChordVersionCheck.IsNewer("2.1", "2.1.0"));     // missing components count zero
        Assert.False(ChordVersionCheck.IsNewer("4.2.0-beta", "4.2.0")); // the suffix is ignored
    }

    [Fact]
    public void the_supported_constant_is_a_plain_semver() =>
        Assert.Matches(new Regex(@"^\d+\.\d+\.\d+$"), ChordVersionCheck.SupportedLanguageVersion);

    [Fact]
    public void both_heads_pin_the_same_chord()
    {
        var swift = File.ReadAllText(Path.Combine(RepoPaths.RepoRoot, "tools", "ide", "SharpeeIDE", "Compose", "ChordVersionCheck.swift"));
        Assert.Contains($"static let supportedLanguageVersion = \"{ChordVersionCheck.SupportedLanguageVersion}\"", swift);
    }

    // ── Real path ───────────────────────────────────────────────────────────

    /// <summary>
    /// Equality, not "not ahead": in this repository the toolchain IS the app's toolchain,
    /// so drift either way is a defect — behind means the app warns at itself on every
    /// launch, ahead means the language surfaces claim support the toolchain cannot give.
    /// </summary>
    [Fact]
    public async Task real_toolchain_speaks_exactly_the_supported_chord()
    {
        var cli = Path.Combine(RepoPaths.RepoRoot, "packages", "devkit", "dist", "cli.js");
        var stdout = new System.Text.StringBuilder();
        await new NativeHostServices(null).RunAsync(RepoPaths.Node, new[] { cli, "--version" }, null,
            line => stdout.AppendLine(line), _ => { }, CancellationToken.None);

        var chord = ChordVersionCheck.ChordVersion(stdout.ToString());
        Assert.True(chord is not null, $"--version printed: {stdout}");
        Assert.True(ChordVersionCheck.SupportedLanguageVersion == chord,
            $"Chord version drift: the app supports {ChordVersionCheck.SupportedLanguageVersion}, the repository's "
            + $"toolchain speaks {chord}. Move the pin in both heads (ADR-409 D7).");
    }

    // ── The window's read ───────────────────────────────────────────────────

    [Fact]
    public Task a_toolchain_at_the_supported_chord_fills_the_status_bar_and_does_not_warn() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, warnings) = Window();
            await window.FetchToolchainVersionsOnceAsync(Toolchain($"Sharpee 5.8.0 · Chord {ChordVersionCheck.SupportedLanguageVersion}"));

            Assert.Equal(new ChordVersionCheck.ToolchainVersions("5.8.0", ChordVersionCheck.SupportedLanguageVersion), window.ToolchainVersions);
            Assert.Equal($"Chord Ava {AppIdentity.Version} · Sharpee 5.8.0 / Chord {ChordVersionCheck.SupportedLanguageVersion}",
                window.VersionText.Text);
            Assert.Empty(warnings);
            window.Close();
        });

    [Fact]
    public Task a_toolchain_ahead_of_the_supported_chord_warns_with_its_version() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, warnings) = Window();
            await window.FetchToolchainVersionsOnceAsync(Toolchain("Sharpee 9.0.0 · Chord 9.1.0"));

            Assert.Equal("9.1.0", Assert.Single(warnings));
            Assert.Equal("9.1.0", window.ToolchainVersions.Chord);
            window.Close();
        });

    [Fact]
    public Task the_read_runs_once_so_a_second_call_neither_reads_nor_warns_again() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, warnings) = Window();
            await window.FetchToolchainVersionsOnceAsync(Toolchain("Sharpee 9.0.0 · Chord 9.1.0"));
            await window.FetchToolchainVersionsOnceAsync(Toolchain("Sharpee 9.9.9 · Chord 9.9.9"));

            Assert.Single(warnings);
            Assert.Equal(new ChordVersionCheck.ToolchainVersions("9.0.0", "9.1.0"), window.ToolchainVersions);
            window.Close();
        });

    [Fact]
    public Task foreign_output_leaves_the_app_version_alone_and_never_warns() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, warnings) = Window();
            await window.FetchToolchainVersionsOnceAsync(Toolchain("sharpee: engine not built"));

            Assert.Equal(ChordVersionCheck.ToolchainVersions.None, window.ToolchainVersions);
            Assert.Equal($"Chord Ava {AppIdentity.Version}", window.VersionText.Text);
            Assert.Empty(warnings);
            window.Close();
        });

    [Fact]
    public Task no_toolchain_leaves_the_app_version_alone_and_never_warns() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, warnings) = Window();
            await window.FetchToolchainVersionsOnceAsync(new NativeHostServices(Path.Combine(_scratch, "no-toolchain")));

            Assert.Equal(ChordVersionCheck.ToolchainVersions.None, window.ToolchainVersions);
            Assert.Equal($"Chord Ava {AppIdentity.Version}", window.VersionText.Text);
            Assert.Empty(warnings);
            window.Close();
        });

    private (ShellWindow Window, List<string> Warnings) Window()
    {
        var warnings = new List<string>();
        var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
        window.WarnChordAhead = installed => { warnings.Add(installed); return Task.CompletedTask; };
        window.Show();
        return (window, warnings);
    }

    /// <summary>A scratch toolchain whose `bin/sharpee` prints <paramref name="versionLine"/>.</summary>
    private NativeHostServices Toolchain(string versionLine)
    {
        var root = Path.Combine(_scratch, "toolchain-" + Guid.NewGuid().ToString("N"));
        var bin = Directory.CreateDirectory(Path.Combine(root, "bin")).FullName;
        if (OperatingSystem.IsWindows())
        {
            // The version lines here carry no batch metacharacters, so echo prints them as is.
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
