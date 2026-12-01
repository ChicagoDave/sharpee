// The IDE's Play-page chrome, injected at the head of every Play boot. Ported from the macOS
// head's playSurfaceScript (SharpeeIDE/Play/PlayViewController.swift), line for line:
//
// 1. The pinned seed: every Play boot is deterministic at the IDE's seed, 42 (ADR-305 D1).
// 2. The page's storage is cleared before the client runs, so its autosave can never replay
//    a stale world — every boot is a fresh boot of what was just built (David's ruling).
// 3. The client's own menu bar is hidden: in the IDE the Play header owns the controls; the
//    built bundle is untouched, so a published story keeps its menu.
// 4. The theme chrome: every built-in theme's CSS the page does not already carry is linked,
//    and the Play header's pick is set as `data-theme` and kept set by an observer — the
//    client's boot applies its own theme after this runs and would otherwise undo the pick.
//    With no pick (Story Default) the fallback applies only where the page has no theme of
//    its own, or Classic.
//
// Public interface: PlaySurface (Seed, Script, LiveThemeScript).
// Owner context: tools/ide — the Avalonia desktop head's shell (Play).

using System.Text.Json;

namespace PaneHost.Shell;

/// <summary>Builds the Play page's injected chrome.</summary>
public static class PlaySurface
{
    /// <summary>The IDE's fixed Play seed (ADR-305 D1), the macOS head's <c>idePlaySeed</c>.</summary>
    public const int Seed = 42;

    /// <summary>The document-start chrome for one boot.</summary>
    /// <param name="themeChoice">The Play header's pick, or null for Story Default.</param>
    /// <param name="themeStylesheets">The built-in stylesheets to link (<see cref="PlayThemeCatalog.StylesheetPaths"/>).</param>
    public static string Script(string? themeChoice, IReadOnlyList<string> themeStylesheets) => @"
(function () {
  window.__SHARPEE_PLAY_SEED__ = " + Seed + @";
  try { localStorage.clear(); sessionStorage.clear(); } catch (e) {}
  var style = document.createElement('style');
  style.textContent = '#menu-bar { display: none !important; }';
  document.documentElement.appendChild(style);

  var chrome = {
    choice: " + Literal(themeChoice) + @",
    fallback: " + Literal(PlayThemeCatalog.StoryDefaultFallbackThemeId) + @"
  };
  window.__sharpeePlayThemeChrome = chrome;
  " + JsonSerializer.Serialize(themeStylesheets) + @".forEach(function (href) {
    var file = href.split('/').pop();
    if (!document.querySelector('link[href$=""' + file + '""]')) {
      var link = document.createElement('link');
      link.rel = 'stylesheet';
      link.href = href;
      document.documentElement.appendChild(link);
    }
  });
  function enforce() {
    var current = document.documentElement.getAttribute('data-theme');
    if (chrome.choice) {
      if (current !== chrome.choice) {
        document.documentElement.setAttribute('data-theme', chrome.choice);
      }
    } else if (!current || current === 'classic') {
      document.documentElement.setAttribute('data-theme', chrome.fallback);
    }
  }
  enforce();
  new MutationObserver(enforce)
    .observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });
})();
";

    /// <summary>
    /// Restyles the running page for a new pick without restarting it, as the macOS head does:
    /// a pick is set at once; Story Default hands <c>data-theme</c> back to the client's own
    /// stored pick.
    /// </summary>
    /// <param name="themeChoice">The new pick, or null for Story Default.</param>
    public static string LiveThemeScript(string? themeChoice) => @"
(function () {
  var chrome = window.__sharpeePlayThemeChrome || (window.__sharpeePlayThemeChrome = {});
  chrome.choice = " + Literal(themeChoice) + @";
  if (chrome.choice) {
    document.documentElement.setAttribute('data-theme', chrome.choice);
  } else {
    try {
      var key = Object.keys(localStorage).filter(function (k) { return /theme$/.test(k); })[0];
      var stored = key && localStorage.getItem(key);
      if (stored) document.documentElement.setAttribute('data-theme', stored);
    } catch (e) {}
  }
  return document.documentElement.getAttribute('data-theme');
})()";

    /// <summary>A string, or null, as a JSON-escaped JavaScript literal.</summary>
    private static string Literal(string? value) => value is null ? "null" : JsonSerializer.Serialize(value);
}
