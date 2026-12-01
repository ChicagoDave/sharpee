// Which `sharpee` the shell runs (parity row 19), in three tiers: the developer's
// SHARPEE_IDE_TOOLCHAIN directory, then the first `sharpee` on the author's login-shell
// PATH, then the toolchain bundled inside the app. A port of the macOS head's
// ComposeRunner.resolve and ShellEnvironment, without its workspace-shim tier (ADR-185: not
// mirrored, David's ruling on question 4).
//
// THE BUNDLE IS LAST, NOT FIRST: an author's deliberate global install wins over the copy
// the app shipped with (ADR-279 D4).
//
// WHY A LOGIN SHELL IS ASKED. An app launched from Finder inherits a minimal PATH, with
// none of nvm, Homebrew or Volta on it. The author's login and interactive shell is run
// once to recover the PATH they actually have. A PATH `sharpee` is a script that starts
// `node` from that same PATH, so every spawn made while this tier is in force gets that
// PATH too (SpawnPath); the vendored and bundled shims carry their own node and need none.
//
// Public interface: ToolchainResolution (Shim, Tier, SpawnPath, TierLabel), Resolve,
// ResolveForApp, LoginShellPath, ParseLoginPath, ToolchainTier.
// Owner context: tools/ide — the Avalonia desktop head's host layer.

using System.Diagnostics;

namespace PaneHost.Hosting;

/// <summary>Which rule supplied the `sharpee` executable.</summary>
public enum ToolchainTier
{
    /// <summary>No tier yielded one.</summary>
    None,

    /// <summary>The directory SHARPEE_IDE_TOOLCHAIN names.</summary>
    Environment,

    /// <summary>The first `sharpee` on the login-shell PATH.</summary>
    LoginPath,

    /// <summary>The toolchain inside the app bundle.</summary>
    Bundle,
}

/// <summary>The `sharpee` the shell runs, and which tier it came from.</summary>
/// <param name="Shim">The executable, or null when no tier yielded one.</param>
/// <param name="Tier">The tier that yielded it.</param>
/// <param name="SpawnPath">
/// The PATH spawned processes must be given, or null to inherit the app's. Set only for
/// <see cref="ToolchainTier.LoginPath"/>.
/// </param>
public sealed record ToolchainResolution(string? Shim, ToolchainTier Tier, string? SpawnPath)
{
    private const string Opening = "<<<SHARPEE_PATH>>>";
    private const string Closing = "<<<END>>>";

    /// <summary>The shim's filename on this platform: `sharpee.cmd` on Windows, `sharpee` elsewhere.</summary>
    public static string ShimLeaf => OperatingSystem.IsWindows() ? "sharpee.cmd" : "sharpee";

    /// <summary>
    /// The vendored runtime's filename on this platform: `node.exe` on Windows, `node`
    /// elsewhere. The one definition; the host services and <see cref="RepoPaths"/> both read it (GH #478).
    /// </summary>
    public static string NodeLeaf => OperatingSystem.IsWindows() ? "node.exe" : "node";

    /// <summary>The tier as the boot log and About name it.</summary>
    public string TierLabel => Tier switch
    {
        ToolchainTier.Environment => "SHARPEE_IDE_TOOLCHAIN",
        ToolchainTier.LoginPath => "login PATH",
        ToolchainTier.Bundle => "bundled",
        _ => "none",
    };

    /// <summary>Resolves over given inputs: the first tier that yields an executable file.</summary>
    /// <param name="environmentRoot">The SHARPEE_IDE_TOOLCHAIN directory, or null when unset.</param>
    /// <param name="searchPath">
    /// Supplies the login-shell PATH. Called only when the first tier misses, so a developer
    /// with the variable set never pays for a shell start.
    /// </param>
    /// <param name="bundledRoot">The bundle's `toolchain` directory, or null outside a bundle.</param>
    /// <returns>The executable and its tier; a null shim with <see cref="ToolchainTier.None"/> when all miss.</returns>
    public static ToolchainResolution Resolve(string? environmentRoot, Func<string?> searchPath, string? bundledRoot)
    {
        ArgumentNullException.ThrowIfNull(searchPath);

        if (ShimUnder(environmentRoot) is { } configured) return new(configured, ToolchainTier.Environment, null);

        var path = searchPath();
        if (!string.IsNullOrEmpty(path))
        {
            foreach (var directory in path.Split(Path.PathSeparator, StringSplitOptions.RemoveEmptyEntries))
            {
                var candidate = Path.Combine(directory, ShimLeaf);
                if (IsExecutableFile(candidate)) return new(candidate, ToolchainTier.LoginPath, path);
            }
        }

        if (ShimUnder(bundledRoot) is { } bundled) return new(bundled, ToolchainTier.Bundle, null);
        return new(null, ToolchainTier.None, null);
    }

    /// <summary>The app's own resolution: the variable, the real login-shell PATH, the bundle.</summary>
    public static ToolchainResolution ResolveForApp() =>
        Resolve(RepoPaths.ToolchainEnvironmentRoot, LoginShellPath, RepoPaths.BundledToolchainRoot);

    /// <summary>
    /// The PATH the author's login and interactive shell defines. On Windows, where there is
    /// no such shell, the process's own PATH. When the shell cannot be asked, the process's
    /// PATH with the common toolchain directories appended.
    /// </summary>
    /// <returns>A PATH to search and to spawn with; null only when there is none at all.</returns>
    public static string? LoginShellPath()
    {
        var inherited = Environment.GetEnvironmentVariable("PATH");
        if (OperatingSystem.IsWindows()) return inherited;
        if (AskLoginShell() is { } asked) return asked;

        const string fallback = "/opt/homebrew/bin:/usr/local/bin";
        return string.IsNullOrEmpty(inherited) ? fallback : inherited + ":" + fallback;
    }

    /// <summary>Reads the PATH out of the login shell's output, past any startup chatter.</summary>
    /// <param name="output">Everything the shell wrote to stdout.</param>
    /// <returns>The PATH between the sentinels, or null when they are absent or hold nothing.</returns>
    public static string? ParseLoginPath(string output)
    {
        var start = output.IndexOf(Opening, StringComparison.Ordinal);
        if (start < 0) return null;
        start += Opening.Length;
        var end = output.IndexOf(Closing, start, StringComparison.Ordinal);
        if (end < 0) return null;
        var path = output[start..end];
        return path.Length == 0 ? null : path;
    }

    /// <summary>
    /// Runs the author's shell, login and interactive so both the profile and the rc file
    /// run (nvm usually lives in the rc file), and has it print its PATH between sentinels.
    /// </summary>
    /// <returns>The PATH, or null when the shell could not be run, timed out or printed none.</returns>
    private static string? AskLoginShell()
    {
        var shell = Environment.GetEnvironmentVariable("SHELL");
        if (string.IsNullOrEmpty(shell)) shell = OperatingSystem.IsMacOS() ? "/bin/zsh" : "/bin/sh";
        try
        {
            using var process = Process.Start(new ProcessStartInfo(shell)
            {
                ArgumentList = { "-ilc", $"printf '{Opening}%s{Closing}' \"$PATH\"" },
                RedirectStandardInput = true,
                RedirectStandardOutput = true,
                RedirectStandardError = true,
                UseShellExecute = false,
                CreateNoWindow = true,
            });
            if (process is null) return null;
            process.StandardInput.Close();
            // Startup noise on stderr is drained and dropped, so a chatty rc file cannot fill the pipe.
            process.ErrorDataReceived += (_, _) => { };
            process.BeginErrorReadLine();
            var reading = process.StandardOutput.ReadToEndAsync();
            // An rc file that waits for input must not hold the app's toolchain hostage.
            if (!process.WaitForExit(5000))
            {
                try { process.Kill(entireProcessTree: true); } catch (InvalidOperationException) { /* already gone */ }
                return null;
            }
            return ParseLoginPath(reading.GetAwaiter().GetResult());
        }
        catch (Exception error) when (error is System.ComponentModel.Win32Exception or InvalidOperationException or IOException)
        {
            return null;
        }
    }

    private static string? ShimUnder(string? toolchainRoot)
    {
        if (toolchainRoot is null) return null;
        var shim = Path.Combine(toolchainRoot, "bin", ShimLeaf);
        return IsExecutableFile(shim) ? shim : null;
    }

    /// <summary>True for a file that exists and, off Windows, that someone may execute.</summary>
    private static bool IsExecutableFile(string path)
    {
        if (!File.Exists(path)) return false;
        if (OperatingSystem.IsWindows()) return true;
        const UnixFileMode anyExecute = UnixFileMode.UserExecute | UnixFileMode.GroupExecute | UnixFileMode.OtherExecute;
        return (File.GetUnixFileMode(path) & anyExecute) != 0;
    }
}
