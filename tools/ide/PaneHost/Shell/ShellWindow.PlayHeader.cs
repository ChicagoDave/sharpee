// The window's half of the Play header (parity row 48): Restart reboots the Play page, the
// theme pick is remembered and restyles the running page in place, and "Play after build" is
// remembered and decides whether a build loads into Play.
//
// THE MACOS HEAD'S BEHAVIOUR (SharpeeIDE/Play/PlayViewController.swift): Restart reloads from
// origin, a fresh boot because the surface script clears storage first; a theme pick is
// persisted, baked into the next boot's script, and applied live — a played session is never
// restarted for a theme change; the toggle is persisted with the session.
//
// Public interface (internal, the route tests' seam): RestartPlayAsync, ApplyThemeChoiceAsync,
// SetPlayAfterBuild.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using PaneHost.Hosting;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    /// <summary>Fills the header from what was remembered and wires its three controls.</summary>
    private void WirePlayHeader()
    {
        PlayHeader.SetThemes(PlayThemeCatalog.Themes(RepoPaths.PlayThemes), ShellState.PlayThemeChoice);
        PlayHeader.SetPlayAfterBuild(ShellState.PlayAfterBuild);
        PlayHeader.RestartRequested += () => _ = RestartPlayAsync();
        PlayHeader.ThemeSelected += id => _ = ApplyThemeChoiceAsync(id);
        PlayHeader.PlayAfterBuildToggled += SetPlayAfterBuild;
    }

    /// <summary>
    /// Restart: navigates the Play view to its page again — a fresh boot at the pinned seed,
    /// since the surface script clears the page's storage before the client runs. Nothing
    /// happens while no story is loaded in Play.
    /// </summary>
    /// <returns>True when the page loaded again.</returns>
    internal async Task<bool> RestartPlayAsync()
    {
        if (_playLoad is null || !_door.IsOpen) return false;
        var loaded = await NavigateAsync(PlayWeb, _door.PaneUri(PaneServer.PlayScheme, "index.html"), TimeSpan.FromSeconds(15));
        PlayHeader.SetLoaded(loaded);
        _log.Line($"play: restarted — loaded={loaded}");
        return loaded;
    }

    /// <summary>
    /// A theme pick: remembered for the next boot (the page's own storage is cleared on every
    /// boot, so the shell keeps it) and applied to the running page without restarting it.
    /// </summary>
    /// <param name="themeId">A catalog id, or null for Story Default.</param>
    /// <returns>What the page's <c>data-theme</c> reads after the change, or null when nothing is loaded.</returns>
    internal async Task<string?> ApplyThemeChoiceAsync(string? themeId)
    {
        ShellState.PlayThemeChoice = themeId;
        if (_playLoad is null || !_door.IsOpen) return null;
        var applied = await EvaluateAsync(PlayWeb, PlaySurface.LiveThemeScript(themeId));
        _log.Line($"play: theme {themeId ?? "Story Default"} — the page reads data-theme={applied}");
        return applied;
    }

    /// <summary>The toggle: remembered, and read by the next build.</summary>
    /// <param name="on">True to load each successful build into Play.</param>
    internal void SetPlayAfterBuild(bool on)
    {
        ShellState.PlayAfterBuild = on;
        _log.Line($"play: play after build {(on ? "on" : "off")}");
    }

    /// <summary>
    /// The `--app-exit-state` probe for parity row 48: the header's controls, a theme picked
    /// and read back from the real page, the pinned seed and the cleared storage read from the
    /// page, and a Restart that boots it again. The author's own pick is put back afterwards.
    /// </summary>
    private async Task ProbePlayHeaderAsync()
    {
        RightTabs.ActiveIndex = (int)RightTab.Play;
        await ShowRightTabAsync(RightTab.Play);
        _log.Line($"  play header: visible={PlayHeader.IsVisible}, loaded={PlayHeader.IsStoryLoaded}, restart={PlayHeader.CanRestart}, "
                  + $"play after build={PlayHeader.PlayAfterBuild}, themes {string.Join(" | ", PlayHeader.ThemeTitles)}");

        var seed = await EvaluateAsync(PlayWeb, "String(window.__SHARPEE_PLAY_SEED__)");
        var menu = await EvaluateAsync(PlayWeb,
            "(function(){ var m = document.getElementById('menu-bar'); return m ? getComputedStyle(m).display : 'absent'; })()");
        var theme = await EvaluateAsync(PlayWeb, "document.documentElement.getAttribute('data-theme')");
        _log.Line($"  play surface: seed={seed}, client menu bar display={menu}, data-theme={theme}");

        var remembered = ShellState.PlayThemeChoice;
        var picked = await ApplyThemeChoiceAsync("modern-dark");
        var cssLinked = await EvaluateAsync(PlayWeb,
            "String(!!document.querySelector('link[href$=\"modern-dark.css\"]'))");
        await ApplyThemeChoiceAsync(remembered);
        _log.Line($"  play theme: picked modern-dark → data-theme={picked}, stylesheet linked={cssLinked}, "
                  + $"remembered pick restored to {remembered ?? "Story Default"}");

        await EvaluateAsync(PlayWeb, "localStorage.setItem('exit-state-marker','1'); 'set'");
        var restarted = await RestartPlayAsync();
        var marker = await EvaluateAsync(PlayWeb, "String(localStorage.getItem('exit-state-marker'))");
        _log.Line($"  play restart: loaded={restarted}, storage marker after the reboot={marker}");
    }
}
