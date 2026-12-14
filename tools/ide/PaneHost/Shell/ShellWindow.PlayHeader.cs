// The window's half of the Play header (parity row 48): Restart reboots the Play page, and
// the theme pick is remembered and restyles the running page in place.
//
// THE MACOS HEAD'S BEHAVIOUR (SharpeeIDE/Play/PlayViewController.swift): Restart reloads from
// origin, a fresh boot because the surface script clears storage first; a theme pick is
// persisted, baked into the next boot's script, and applied live — a played session is never
// restarted for a theme change.
//
// Public interface (internal, the route tests' seam): RestartPlayAsync, ApplyThemeChoiceAsync.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using PaneHost.Hosting;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    /// <summary>Fills the header from what was remembered and wires its two controls.</summary>
    private void WirePlayHeader()
    {
        PlayHeader.SetThemes(PlayThemeCatalog.Themes(RepoPaths.PlayThemes), ShellState.PlayThemeChoice);
        PlayHeader.RestartRequested += () => _ = RestartPlayAsync();
        PlayHeader.ThemeSelected += id => _ = ApplyThemeChoiceAsync(id);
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
        // AnswerAsync, not EvaluateAsync: WebView2 hands a string back as a JSON string
        // literal, and callers compare this with a plain theme id.
        var applied = await AnswerAsync(PlayWeb, PlaySurface.LiveThemeScript(themeId));
        _log.Line($"play: theme {themeId ?? "Story Default"} — the page reads data-theme={applied}");
        return applied;
    }

    /// <summary>
    /// The `--app-exit-state` probe for parity row 48: the header's controls, a theme picked
    /// and read back from the real page, Story Default picked after it and the story's own
    /// theme read back, the pinned seed and the cleared storage read from the page, and a
    /// Restart that boots it again. The author's own pick is put back afterwards.
    /// </summary>
    private async Task ProbePlayHeaderAsync()
    {
        RightTabs.ActiveIndex = (int)RightTab.Play;
        await ShowRightTabAsync(RightTab.Play);
        _log.Line($"  play header: visible={PlayHeader.IsVisible}, loaded={PlayHeader.IsStoryLoaded}, restart={PlayHeader.CanRestart}, "
                  + $"themes {string.Join(" | ", PlayHeader.ThemeTitles)}");

        var seed = await EvaluateAsync(PlayWeb, "String(window.__SHARPEE_PLAY_SEED__)");
        var menu = await EvaluateAsync(PlayWeb,
            "(function(){ var m = document.getElementById('menu-bar'); return m ? getComputedStyle(m).display : 'absent'; })()");
        var theme = await AnswerAsync(PlayWeb, "document.documentElement.getAttribute('data-theme')");
        _log.Line($"  play surface: seed={seed}, client menu bar display={menu}, data-theme={theme}");

        var remembered = ShellState.PlayThemeChoice;
        var picked = await ApplyThemeChoiceAsync("modern-dark");
        var cssLinked = await EvaluateAsync(PlayWeb,
            "String(!!document.querySelector('link[href$=\"modern-dark.css\"]'))");
        await ApplyThemeChoiceAsync(remembered);
        _log.Line($"  play theme: picked modern-dark → data-theme={picked}, stylesheet linked={cssLinked}, "
                  + $"remembered pick restored to {remembered ?? "Story Default"}");

        // Story Default after a pick, on the running page: the story's own theme comes back
        // (check-real-pages.sh reads this line). The baseline is what the page wore at boot,
        // read above before any pick: with nothing remembered, that is the story's own theme.
        // It is never asked of the code under test, which would agree with itself. The pick
        // is one the page was not already wearing.
        var other = theme == "modern-dark" ? "retro-terminal" : "modern-dark";
        var wore = await ApplyThemeChoiceAsync(other);
        var again = await ApplyThemeChoiceAsync(null);
        var back = remembered is null
            ? (again == theme && again != other).ToString()
            : "not judged, the page booted in a remembered pick";
        _log.Line($"  play theme: at boot the page wore {theme} → picked {other}, the page wore {wore} → story default again, "
                  + $"the page wears {again}; pick worn={wore == other}, story theme back={back}");
        await ApplyThemeChoiceAsync(remembered);

        await EvaluateAsync(PlayWeb, "localStorage.setItem('exit-state-marker','1'); 'set'");
        var restarted = await RestartPlayAsync();
        var marker = await EvaluateAsync(PlayWeb, "String(localStorage.getItem('exit-state-marker'))");
        _log.Line($"  play restart: loaded={restarted}, storage marker after the reboot={marker}");
    }
}
