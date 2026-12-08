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
//    its own, or Classic. The observer also remembers the theme the client's own boot set,
//    so that Story Default, picked after another theme, puts the story's theme back on the
//    running page (LiveThemeScript).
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

  var root = document.documentElement;
  var chrome = {
    choice: " + Literal(themeChoice) + @",
    fallback: " + Literal(PlayThemeCatalog.StoryDefaultFallbackThemeId) + @",
    story: root.getAttribute('data-theme'),
    ours: []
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
  // What the page should wear now: the pick, else the story's own theme, else the fallback.
  chrome.wanted = function () {
    if (chrome.choice) return chrome.choice;
    return !chrome.story || chrome.story === 'classic' ? chrome.fallback : chrome.story;
  };
  // Every write this chrome makes is noted, so the observer can tell them from the client's.
  chrome.write = function (value) {
    chrome.ours.push(value);
    root.setAttribute('data-theme', value);
  };
  chrome.enforce = function () {
    if (root.getAttribute('data-theme') !== chrome.wanted()) chrome.write(chrome.wanted());
  };
  // The observer is started before the first write: a write it never saw would stay noted
  // as this chrome's own for good, and the next pick would be taken for the story's theme.
  new MutationObserver(function (records) {
    // A record carries the value before its write, so the value a write left is the next
    // record's old value, or what the page reads now for the last one. A write this chrome
    // did not make is the client's own: the theme the story boots in. It is remembered, so
    // Story Default has something to go back to after a pick.
    records.forEach(function (record, index) {
      var value = index + 1 < records.length ? records[index + 1].oldValue : root.getAttribute('data-theme');
      var noted = chrome.ours.indexOf(value);
      if (noted >= 0) chrome.ours.splice(noted, 1);
      else if (value) chrome.story = value;
    });
    chrome.enforce();
  }).observe(root, { attributes: true, attributeFilter: ['data-theme'], attributeOldValue: true });
  chrome.enforce();
})();
";

    /// <summary>
    /// Restyles the running page for a new pick without restarting it, as the macOS head does:
    /// a pick is set at once; Story Default puts back the theme the story's own boot set, which
    /// the boot chrome remembered (or the fallback, where the story has none or Classic). The
    /// page's storage holds no theme to go back to: every boot clears it, and the client stores
    /// one only when a player picks from its own menu, which the IDE hides.
    /// </summary>
    /// <param name="themeChoice">The new pick, or null for Story Default.</param>
    /// <returns>A script whose value is what the page's <c>data-theme</c> reads after the change.</returns>
    public static string LiveThemeScript(string? themeChoice) => @"
(function () {
  var root = document.documentElement;
  var chrome = window.__sharpeePlayThemeChrome || (window.__sharpeePlayThemeChrome = {});
  chrome.choice = " + Literal(themeChoice) + @";
  if (chrome.enforce) {
    chrome.enforce();
  } else if (chrome.choice) {
    // A page that booted without the chrome has nothing remembered; a pick can still be worn.
    // Story Default on such a page changes nothing, on purpose: no story theme is known to
    // go back to. Every Play boot carries the chrome (PaneServer puts Script in the page's
    // head), so this is a guard for a page this head never serves, and nothing tests it.
    root.setAttribute('data-theme', chrome.choice);
  }
  return root.getAttribute('data-theme');
})()";

    /// <summary>A string, or null, as a JSON-escaped JavaScript literal.</summary>
    private static string Literal(string? value) => value is null ? "null" : JsonSerializer.Serialize(value);
}
