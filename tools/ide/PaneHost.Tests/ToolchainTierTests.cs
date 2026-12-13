// Which `sharpee` the shell runs (parity row 19), ported from the tier cases of
// BundledToolchainTests.swift and from ShellEnvironmentTests.swift: the variable's directory,
// then the login-shell PATH, then the bundle; a tier with no executable is skipped; and a
// PATH install is run with the PATH it was found on.
//
// REAL PATH (rule 13a): the tier cases build real directories with real files and real
// permission bits. The login-shell case starts the developer's real shell. The spawn case
// puts a real `sharpee` on a scratch PATH directory, a script that starts `node` by name and
// so only runs if the spawn was given that PATH, and runs `--version` through the real
// NativeHostServices.RunAsync against the staged toolchain (SHARPEE_IDE_TOOLCHAIN; the case
// fails, it does not skip, when that is unset). These cases are Unix-shaped and are not run
// on Windows, where there is no login shell to ask and the leaf is `sharpee.cmd` (Phase 7).
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using PaneHost.Hosting;

namespace PaneHost.Tests;

[System.Runtime.Versioning.UnsupportedOSPlatform("windows")]
public sealed class ToolchainTierTests : IDisposable
{
    private const UnixFileMode Executable =
        UnixFileMode.UserRead | UnixFileMode.UserWrite | UnixFileMode.UserExecute
        | UnixFileMode.GroupRead | UnixFileMode.GroupExecute | UnixFileMode.OtherRead | UnixFileMode.OtherExecute;

    private readonly string _scratch = Path.Combine(Path.GetTempPath(), "panehost-toolchain-" + Guid.NewGuid().ToString("N"));

    public ToolchainTierTests() => Directory.CreateDirectory(_scratch);

    public void Dispose()
    {
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    /// <summary>A toolchain directory with a `bin/sharpee` in it, executable or not.</summary>
    private string Toolchain(string name, bool executable = true)
    {
        var root = Path.Combine(_scratch, name);
        WriteScript(Path.Combine(root, "bin", "sharpee"), "#!/bin/sh\necho toolchain\n", executable);
        return root;
    }

    /// <summary>A PATH directory with a `sharpee` in it, executable or not.</summary>
    private string PathEntry(string name, bool executable = true)
    {
        var directory = Path.Combine(_scratch, name);
        WriteScript(Path.Combine(directory, "sharpee"), "#!/bin/sh\necho global\n", executable);
        return directory;
    }

    private static void WriteScript(string path, string text, bool executable = true)
    {
        Directory.CreateDirectory(Path.GetDirectoryName(path)!);
        File.WriteAllText(path, text);
        File.SetUnixFileMode(path, executable ? Executable : UnixFileMode.UserRead | UnixFileMode.UserWrite);
    }

    private static Func<string?> Never => () => throw new InvalidOperationException("the login shell must not be asked");

    // ── The order ───────────────────────────────────────────────────────────

    [Fact]
    public void the_variables_directory_wins_and_the_login_shell_is_never_asked()
    {
        var configured = Toolchain("configured");
        var bundled = Toolchain("bundled");

        var resolved = ToolchainResolution.Resolve(configured, Never, bundled);

        Assert.Equal(new ToolchainResolution(Path.Combine(configured, "bin", "sharpee"), ToolchainTier.Environment, null), resolved);
        Assert.Equal("SHARPEE_IDE_TOOLCHAIN", resolved.TierLabel);
    }

    [Fact]
    public void a_path_install_wins_over_the_bundle_and_carries_its_path()
    {
        var empty = Directory.CreateDirectory(Path.Combine(_scratch, "emptybin")).FullName;
        var global = PathEntry("globalbin");
        var later = PathEntry("laterbin");
        var bundled = Toolchain("bundled");
        var path = string.Join(':', empty, global, later);

        var resolved = ToolchainResolution.Resolve(null, () => path, bundled);

        // The first directory on the PATH that holds one, as a shell would find it.
        Assert.Equal(new ToolchainResolution(Path.Combine(global, "sharpee"), ToolchainTier.LoginPath, path), resolved);
        Assert.Equal("login PATH", resolved.TierLabel);
    }

    [Fact]
    public void the_bundle_resolves_when_the_variable_and_the_path_miss()
    {
        var empty = Directory.CreateDirectory(Path.Combine(_scratch, "emptybin")).FullName;
        var bundled = Toolchain("bundled");

        var resolved = ToolchainResolution.Resolve(null, () => empty, bundled);

        Assert.Equal(new ToolchainResolution(Path.Combine(bundled, "bin", "sharpee"), ToolchainTier.Bundle, null), resolved);
        Assert.Equal("bundled", resolved.TierLabel);
        Assert.Equal(resolved, ToolchainResolution.Resolve(null, () => null, bundled));
    }

    [Fact]
    public void a_candidate_that_is_not_executable_is_skipped_in_every_tier()
    {
        var configured = Toolchain("configured", executable: false);
        var global = PathEntry("globalbin", executable: false);
        var bundled = Toolchain("bundled");

        var resolved = ToolchainResolution.Resolve(configured, () => global, bundled);

        Assert.Equal(ToolchainTier.Bundle, resolved.Tier);
        Assert.Equal(Path.Combine(bundled, "bin", "sharpee"), resolved.Shim);

        var none = ToolchainResolution.Resolve(configured, () => global, Toolchain("bundled-dead", executable: false));
        Assert.Equal(new ToolchainResolution(null, ToolchainTier.None, null), none);
    }

    [Fact]
    public void all_tiers_missing_resolves_to_nothing()
    {
        var empty = Directory.CreateDirectory(Path.Combine(_scratch, "emptybin")).FullName;

        var resolved = ToolchainResolution.Resolve(Path.Combine(_scratch, "absent"), () => empty, null);

        Assert.Equal(new ToolchainResolution(null, ToolchainTier.None, null), resolved);
        Assert.Equal("none", resolved.TierLabel);
    }

    // ── The login shell ─────────────────────────────────────────────────────

    [Fact]
    public void the_path_is_read_from_between_the_sentinels_past_startup_chatter()
    {
        Assert.Equal("/opt/homebrew/bin:/usr/bin",
            ToolchainResolution.ParseLoginPath("Welcome back!\n<<<SHARPEE_PATH>>>/opt/homebrew/bin:/usr/bin<<<END>>>\nbye\n"));
        Assert.Null(ToolchainResolution.ParseLoginPath("<<<SHARPEE_PATH>>><<<END>>>"));
        Assert.Null(ToolchainResolution.ParseLoginPath("<<<SHARPEE_PATH>>>/usr/bin"));
        Assert.Null(ToolchainResolution.ParseLoginPath("no sentinels at all"));
    }

    [Fact]
    public void the_real_login_shell_yields_a_path_with_the_system_directories()
    {
        var path = ToolchainResolution.LoginShellPath();

        Assert.False(string.IsNullOrEmpty(path));
        // Windows has no login shell: the answer is the process's own PATH, `;`-separated,
        // and its system directory is System32.
        var system = OperatingSystem.IsWindows() ? Environment.SystemDirectory : "/usr/bin";
        Assert.Contains(system,
            path!.Split(Path.PathSeparator).Select(d => d.TrimEnd('\\', '/')),
            OperatingSystem.IsWindows() ? StringComparer.OrdinalIgnoreCase : StringComparer.Ordinal);
        Assert.DoesNotContain("<<<", path);
    }

    // ── The host ────────────────────────────────────────────────────────────

    [Fact]
    public void a_host_handed_one_directory_resolves_it_as_the_variables_tier()
    {
        var configured = Toolchain("configured");

        var host = new NativeHostServices(configured);

        Assert.Equal(Path.Combine(configured, "bin", "sharpee"), host.ToolchainShim);
        Assert.Equal("SHARPEE_IDE_TOOLCHAIN", host.ToolchainTier);
        Assert.Null(new NativeHostServices(null).ToolchainShim);
        Assert.Equal("none", new NativeHostServices(null).ToolchainTier);
    }

    [Fact]
    public async Task a_path_install_is_run_with_the_path_it_was_found_on_and_the_rest_of_the_environment()
    {
        // A global install as npm makes one: a script that starts `node` BY NAME. Only the
        // scratch PATH below has a `node` on it, so it runs only if the spawn was given
        // that PATH; and it reports HOME, which must survive the PATH being replaced.
        var staged = CapabilityPaths.ToolchainRoot;
        var global = Path.Combine(_scratch, "globalbin");
        WriteScript(Path.Combine(global, "node"),
            $"#!/bin/sh\nexec \"{Path.Combine(staged, "node", "bin", "node")}\" \"$@\"\n");
        WriteScript(Path.Combine(global, "sharpee"),
            "#!/bin/sh\necho \"home=$HOME\"\nnode --version\nexec \"" + Path.Combine(staged, "bin", "sharpee") + "\" \"$@\"\n");
        var path = global + ":/usr/bin:/bin";
        var host = new NativeHostServices(staged, () => ToolchainResolution.Resolve(null, () => path, null));
        Assert.Equal(Path.Combine(global, "sharpee"), host.ToolchainShim);
        Assert.Equal("login PATH", host.ToolchainTier);

        var stdout = new List<string>();
        var stderr = new List<string>();
        var exit = await host.RunAsync(host.ToolchainShim!, new[] { "--version" }, _scratch,
            line => { lock (stdout) stdout.Add(line); }, line => { lock (stderr) stderr.Add(line); }, CancellationToken.None);

        Assert.True(exit == 0, $"exit {exit}: {string.Join('\n', stdout.Concat(stderr))}");
        Assert.Contains("home=" + Environment.GetEnvironmentVariable("HOME"), stdout);
        Assert.Contains(CapabilityPaths.VendoredNodeVersion, stdout);
        Assert.Contains(stdout, line => line.Contains("Sharpee", StringComparison.OrdinalIgnoreCase));
    }
}
