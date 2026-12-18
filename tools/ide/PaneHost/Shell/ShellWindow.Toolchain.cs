// ShellWindow's toolchain version read (parity row 20; ADR-258 D9, ADR-279 D1): one
// `sharpee --version` per window serves the status bar's version line, the About window's
// toolchain line, and the non-blocking warning when the toolchain speaks a newer Chord than
// this app supports — AppDelegate.fetchToolchainVersionsOnce, ported. It runs once: a second
// story opened in the same window must not warn again.
//
// Public interface (internal, for the route tests and the About window):
// ToolchainVersions, WarnChordAhead, FetchToolchainVersionsOnceAsync.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using PaneHost.Hosting;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    private bool _fetchedToolchainVersions;
    private Func<string, Task>? _warnChordAhead;

    /// <summary>What the toolchain reported; <see cref="ChordVersionCheck.ToolchainVersions.None"/> until it answers.</summary>
    internal ChordVersionCheck.ToolchainVersions ToolchainVersions { get; private set; } =
        ChordVersionCheck.ToolchainVersions.None;

    /// <summary>
    /// Tells the author the toolchain's Chord (the argument) is ahead of this app. The notice
    /// dialog by default; the route tests record it instead.
    /// </summary>
    internal Func<string, Task> WarnChordAhead
    {
        get => _warnChordAhead ?? (installed =>
            NoticeDialog.ShowAsync(this, ChordVersionCheck.WarningHeading, ChordVersionCheck.WarningText(installed)));
        set => _warnChordAhead = value;
    }

    /// <summary>
    /// Reads the toolchain's versions once: records them, fills the status bar's toolchain
    /// half, logs the result, and warns when the toolchain's Chord is newer than
    /// <see cref="ChordVersionCheck.SupportedLanguageVersion"/>. A second call does nothing.
    /// </summary>
    /// <param name="host">The process host whose toolchain shim answers.</param>
    /// <returns>A task that completes once the read is done; a warning is raised, not waited on.</returns>
    internal Task FetchToolchainVersionsOnceAsync(IHostServices host)
    {
        if (_fetchedToolchainVersions) return Task.CompletedTask;
        _fetchedToolchainVersions = true;
        return _toolchainVersionsRead = ReadToolchainVersionsAsync(host);
    }

    /// <summary>
    /// The one read of the toolchain's versions while it runs and after; null when none was
    /// started. The completion service waits on it for the Chord version it is compared with.
    /// </summary>
    private Task? _toolchainVersionsRead;

    private async Task ReadToolchainVersionsAsync(IHostServices host)
    {
        var versions = await ChordVersionCheck.FetchAsync(host, CancellationToken.None);
        ToolchainVersions = versions;
        VersionText.Text = AppIdentity.StatusBarLabel(AppIdentity.Version, versions.Sharpee, versions.Chord);

        if (versions.Chord is not { } installed)
        {
            _log.Line("chord version check: no toolchain version line — nothing to compare");
            return;
        }
        var ahead = ChordVersionCheck.IsNewer(installed, ChordVersionCheck.SupportedLanguageVersion);
        _log.Line($"chord version check: toolchain Sharpee {versions.Sharpee ?? "?"} · Chord {installed}, "
                  + $"app supports Chord {ChordVersionCheck.SupportedLanguageVersion} — "
                  + (ahead ? "toolchain is ahead, warning" : "no warning"));
        // Not awaited: the warning is non-blocking, so startup (Finder opens among it) does
        // not wait on the author's OK.
        if (ahead) _ = WarnChordAhead(installed);
    }
}
