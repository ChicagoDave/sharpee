// Resolves IDE pane URLs to bytes on disk, and injects at serve time what the
// macOS app injects with WKUserScript.
//
// Ported from the OpenSilver spike's PaneServer (same resolution rules, same
// MIME table, same reserved prefix) with one deliberate difference: this host
// has no parent frame, so the shim posts to Avalonia's own web-message bridge
// instead of window.parent, and the host drives the page with InvokeScript
// instead of posting into an iframe.
//
// Public interface: PaneServer (Resolve, LoadId, HostShimScript, PlayConsoleHookScript,
// TestRunLogPage, TestRunLogBootScript), PaneResponse, the scheme and handler constants.
// Owner context: tools/ide — the Avalonia desktop head. Ported from the O6
// evaluation spike 2026-09-16; the evidence for its shape is that evaluation's record.

using System.Text;

namespace PaneHost.Hosting;

/// <summary>One served response: HTTP status, content type, body bytes.</summary>
public readonly record struct PaneResponse(int Status, string ContentType, byte[] Body);

/// <summary>Resolves pane paths under the story bundle, the testing-surface assets, and the docs root.</summary>
public sealed class PaneServer
{
    public const string PlayScheme = "sharpee-play";
    public const string DocsScheme = "sharpee-docs";
    public const string Host = "app";

    /// <summary>Reserved prefix the testing surface's own assets load under — IDE files, never story files.</summary>
    public const string TestingSurfacePrefix = "ide-testing-surface/";

    /// <summary>The Test run log's page under <see cref="PlayScheme"/>: served by this server, not read from the story's bundle.</summary>
    public const string TestRunLogPage = "test-run-log.html";

    /// <summary>The global that makes the testing surface's bundle boot as the Test run log (boot-mode.ts, TEST_RUN_LOG_FLAG).</summary>
    public const string TestRunLogFlag = "__SHARPEE_TEST_RUN_LOG__";

    private readonly string? _bundleRoot;
    private readonly string? _testingSurfaceRoot;
    private readonly string? _docsRoot;
    private readonly string _sessionJson;

    /// <summary>The testing session this server bakes into the Testing page, as it was handed to the constructor. Read by the route tests.</summary>
    internal string SessionJson => _sessionJson;

    /// <summary>
    /// This server's identity, fresh for every instance: 32 hex digits the injected shim
    /// stamps on each post (<see cref="HostShimScript"/>), so a host can tell which load
    /// of a reused view a post came from.
    /// </summary>
    public string LoadId { get; } = Guid.NewGuid().ToString("N");

    /// <summary>The prefix a page loads theme stylesheets under.</summary>
    public const string ThemesPrefix = "themes/";

    /// <summary>
    /// The Play page's surface chrome — the seed, the storage clear, the theme — as the shell
    /// builds it, read each time the page is served so a Restart boots with the current pick.
    /// Null serves the Play page without it.
    /// </summary>
    public Func<string>? PlaySurfaceScript { get; init; }

    /// <summary>The vendored built-in themes, the fallback for a <c>themes/</c> file the bundle lacks; null for none.</summary>
    public string? PlayThemesRoot { get; init; }

    /// <param name="bundleRoot">The story's dist/web/&lt;id&gt;/ directory, or null when no story is open — the docs pane needs none.</param>
    /// <param name="testingSurfaceRoot">Directory holding surface.js and surface.css, or null.</param>
    /// <param name="docsRoot">The docs tab's web root, or null.</param>
    /// <param name="sessionJson">The testing session payload (story, seed, document, …) as JSON.</param>
    public PaneServer(string? bundleRoot, string? testingSurfaceRoot, string? docsRoot, string sessionJson)
    {
        _bundleRoot = bundleRoot;
        _testingSurfaceRoot = testingSurfaceRoot;
        _docsRoot = docsRoot;
        _sessionJson = sessionJson;
    }

    /// <summary>
    /// Resolves one request to a response. Never throws for a bad path or an
    /// unknown scheme; answers 404 instead, the way a scheme handler must.
    /// </summary>
    public PaneResponse Resolve(string scheme, string url)
    {
        var path = RelativePath(url);
        switch (scheme)
        {
            case PlayScheme:
                if (path.StartsWith(TestingSurfacePrefix, StringComparison.Ordinal))
                    return Serve(_testingSurfaceRoot, path.Substring(TestingSurfacePrefix.Length));
                if (path == "index-testing.html")
                    return Injected(_bundleRoot, path, head: HostShimScript(LoadId) + BootScript(_sessionJson), tail: AssetInjectorScript);
                if (path == TestRunLogPage)
                    return TestRunLog();
                if (path == "index.html")
                    return Injected(_bundleRoot, path,
                        head: HostShimScript(LoadId) + PlayConsoleHookScript + (PlaySurfaceScript?.Invoke() ?? string.Empty),
                        tail: null);
                // A built-in theme the story did not ship is served from the vendored set, so
                // the Play header can offer every theme (the macOS head's scheme handler does
                // the same backfill). The story's own file wins when it has one.
                if (path.StartsWith(ThemesPrefix, StringComparison.Ordinal))
                {
                    var own = Serve(_bundleRoot, path);
                    return own.Status == 200 || PlayThemesRoot is null
                        ? own
                        : Serve(PlayThemesRoot, path.Substring(ThemesPrefix.Length));
                }
                return Serve(_bundleRoot, path);
            case DocsScheme:
                if (path == "index.html")
                    return Injected(_docsRoot, path, head: HostShimScript(LoadId), tail: DocsLoadedScript);
                return Serve(_docsRoot, path);
            default:
                return NotFound();
        }
    }

    /// <summary>Strips scheme, host, query and leading slash; empty becomes index.html.</summary>
    public static string RelativePath(string url)
    {
        var s = url;
        var schemeEnd = s.IndexOf("://", StringComparison.Ordinal);
        if (schemeEnd >= 0)
        {
            s = s.Substring(schemeEnd + 3);
            var slash = s.IndexOf('/');
            s = slash >= 0 ? s.Substring(slash + 1) : string.Empty;
        }
        var q = s.IndexOfAny(new[] { '?', '#' });
        if (q >= 0) s = s.Substring(0, q);
        s = Uri.UnescapeDataString(s);
        return s.Length == 0 ? "index.html" : s;
    }

    private static PaneResponse Serve(string? root, string relative)
    {
        if (root is null) return NotFound();
        var full = Path.GetFullPath(Path.Combine(root, relative));
        var rootFull = Path.GetFullPath(root) + Path.DirectorySeparatorChar;
        if (!full.StartsWith(rootFull, StringComparison.Ordinal) || !File.Exists(full)) return NotFound();
        return new PaneResponse(200, MimeType(Path.GetExtension(full)), File.ReadAllBytes(full));
    }

    private static PaneResponse Injected(string? root, string relative, string head, string? tail)
    {
        var raw = Serve(root, relative);
        if (raw.Status != 200) return raw;
        var html = Encoding.UTF8.GetString(raw.Body);
        var headAt = html.IndexOf("<head>", StringComparison.OrdinalIgnoreCase);
        if (headAt >= 0) html = html.Insert(headAt + "<head>".Length, "\n<script>" + head + "</script>\n");
        if (tail is not null)
        {
            var bodyEnd = html.LastIndexOf("</body>", StringComparison.OrdinalIgnoreCase);
            if (bodyEnd >= 0) html = html.Insert(bodyEnd, "<script>" + tail + "</script>\n");
        }
        return new PaneResponse(200, "text/html; charset=utf-8", Encoding.UTF8.GetBytes(html));
    }

    /// <summary>
    /// The Test run log's page (ADR-411 D4): the testing surface's own bundle on a page of
    /// this server's making, with no story file in it. The story's bundle is not read, so
    /// the page is served with no story built, and it loads no play client. 404 when this
    /// server has no testing-surface assets to point it at.
    /// </summary>
    private PaneResponse TestRunLog()
    {
        if (_testingSurfaceRoot is null) return NotFound();
        var html = "<!doctype html>\n<html>\n<head>\n<meta charset=\"utf-8\">\n<title>Test run</title>\n"
                   + "<script>" + HostShimScript(LoadId) + TestRunLogBootScript + "</script>\n"
                   + "<link rel=\"stylesheet\" href=\"" + TestingSurfacePrefix + "surface.css\">\n"
                   + "</head>\n<body>\n"
                   + "<script src=\"" + TestingSurfacePrefix + "surface.js\"></script>\n"
                   + "</body>\n</html>\n";
        return new PaneResponse(200, "text/html; charset=utf-8", Encoding.UTF8.GetBytes(html));
    }

    private static PaneResponse NotFound() => new(404, "text/plain; charset=utf-8", Array.Empty<byte>());

    /// <summary>The MIME table the macOS scheme handlers use, for the extensions a bundle carries.</summary>
    public static string MimeType(string extension) => extension.ToLowerInvariant() switch
    {
        ".html" => "text/html; charset=utf-8",
        ".js" or ".mjs" => "text/javascript; charset=utf-8",
        ".css" => "text/css; charset=utf-8",
        ".json" or ".map" => "application/json; charset=utf-8",
        ".svg" => "image/svg+xml",
        ".png" => "image/png",
        ".jpg" or ".jpeg" => "image/jpeg",
        ".gif" => "image/gif",
        ".webp" => "image/webp",
        ".ico" => "image/x-icon",
        ".woff" => "font/woff",
        ".woff2" => "font/woff2",
        ".ttf" => "font/ttf",
        ".mp3" => "audio/mpeg",
        ".ogg" => "audio/ogg",
        ".wav" => "audio/wav",
        ".txt" or ".story" => "text/plain; charset=utf-8",
        _ => "application/octet-stream",
    };

    // ── the injected scripts ────────────────────────────────────────────────

    /// <summary>The script-message handler name this host registers on the WKWebView.</summary>
    public const string HostHandlerName = "sharpeeAvaloniaHost";

    /// <summary>
    /// The script-message handler Avalonia's WebKitGTK backend registers by itself. Unlike
    /// WKWebView's it cannot be named by the host: <c>GtkWebViewEnvironmentRequestedEventArgs</c>
    /// has no handler-name property, and Avalonia.Controls.WebView 12.1.0 connects
    /// <c>script-message-received::postAvWebViewMessage</c>. So the shim posts to the name
    /// the backend chose. It is a fact about a pinned package: a version that renames it
    /// shows as route <c>missing</c> in the `--app-exit-state` log, which is how this one
    /// was found (2026-12-02).
    /// </summary>
    public const string GtkHandlerName = "postAvWebViewMessage";

    /// <summary>The channel the Play pane's console hook posts runtime errors on.</summary>
    public const string PlayConsoleHandler = "playConsole";

    /// <summary>
    /// The Play pane's console hook, the macOS head's (SharpeeIDE/Play/PlayViewController.swift
    /// consoleHookScript) through the neutral door: console.error, window error events and
    /// unhandled rejections, each posted as one text — the message, then the stack — so a
    /// runtime error reaches Game Errors without a web inspector. It follows the shim in the
    /// same head script, so window.sharpeeHost exists when it runs.
    /// </summary>
    public const string PlayConsoleHookScript = @"
(function () {
  function send(text) {
    try { window.sharpeeHost.postMessage('" + PlayConsoleHandler + @"', String(text)); } catch (e) {}
  }
  var origError = console.error;
  console.error = function () { send(Array.prototype.join.call(arguments, ' ')); origError.apply(console, arguments); };
  window.addEventListener('error', function (e) {
    var stack = (e.error && e.error.stack) ? '\n' + e.error.stack : '';
    send((e.message || 'Error') + stack);
  });
  window.addEventListener('unhandledrejection', function (e) {
    var r = e.reason;
    var msg = (r && r.message) ? r.message : String(r);
    var stack = (r && r.stack) ? '\n' + r.stack : '';
    send(msg + stack);
  });
})();
";

    /// <summary>
    /// The host shim. The client and the surface post through
    /// window.sharpeeHost.postMessage(channel, body) — the neutral door
    /// platform-browser's host-bridge resolves (GH #464). This host installs it
    /// directly and forwards each post to Avalonia's own web-message bridge,
    /// whichever of the candidate shapes this backend provides; the one that took
    /// is recorded on window.__sharpeeShim so the probe can read it back rather
    /// than the host assuming it.
    ///
    /// It no longer counterfeits window.webkit. Impersonating Safari was the only
    /// way to be heard before the pages had a neutral name to call, and it cost
    /// every non-WebKit host the same ~25 lines. The pages still fall back to the
    /// WebKit address, which is what keeps the macOS app working unchanged — but
    /// that fallback is for the host that really is WKWebView, not for this one.
    ///
    /// EVERY POST CARRIES THE LOAD IT CAME FROM. The envelope is {handler, body, load},
    /// where load is the <see cref="LoadId"/> of the server that served the page. One view
    /// is reused for every story the shell opens, so without it a post sent by the previous
    /// story's page and delivered after the next story opened is indistinguishable from the
    /// new page's own (GH #855).
    /// </summary>
    /// <param name="loadId">The serving <see cref="PaneServer"/>'s <see cref="LoadId"/>.</param>
    /// <returns>The shim script, ready to inject at the head of a served page.</returns>
    /// <exception cref="ArgumentException">The load id is not 32 hex digits.</exception>
    public static string HostShimScript(string loadId)
    {
        if (loadId.Length != 32 || !loadId.All(Uri.IsHexDigit))
            throw new ArgumentException("a load id is 32 hex digits", nameof(loadId));
        return HostShimTemplate.Replace("__SHARPEE_LOAD_ID__", loadId, StringComparison.Ordinal);
    }

    /// <summary>The shim with its load id still a placeholder; <see cref="HostShimScript"/> fills it.</summary>
    private const string HostShimTemplate = @"
(function () {
  // Audio off before the client boots, on every pane this host serves — not just
  // the testing page. The client awaits AudioContext.resume() on each command and
  // WebKit only resolves that after a real user gesture, so a live context both
  // hangs synthetic replay and plays the whole walkthrough out loud.
  try { window.AudioContext = undefined; window.webkitAudioContext = undefined; } catch (e) {}
  // Removing AudioContext is not enough: the client still creates media elements
  // and the bundle's ambience plays through them. A testing pane makes no sound.
  try { HTMLMediaElement.prototype.play = function () { return Promise.resolve(); }; } catch (e) {}
  try { window.Audio = function () { return { play: function () { return Promise.resolve(); }, pause: function () {}, addEventListener: function () {} }; }; } catch (e) {}
  try { window.confirm = function () { return true; }; } catch (e) {}

  var native = null, via = 'none';
  try {
    var mh = window.webkit && window.webkit.messageHandlers;
    if (mh && mh['" + HostHandlerName + @"'] && typeof mh['" + HostHandlerName + @"'].postMessage === 'function') {
      native = function (t) { mh['" + HostHandlerName + @"'].postMessage(t); };
      via = 'webkit.messageHandlers.' + '" + HostHandlerName + @"';
    }
  } catch (e) {}
  if (!native) {
    try {
      if (window.chrome && window.chrome.webview && typeof window.chrome.webview.postMessage === 'function') {
        native = function (t) { window.chrome.webview.postMessage(t); };
        via = 'chrome.webview';
      }
    } catch (e) {}
  }
  // WebKitGTK, tried last so neither route above changes. The handler is the one
  // Avalonia's GTK backend registers under its own name.
  if (!native) {
    try {
      var gtk = window.webkit && window.webkit.messageHandlers;
      if (gtk && gtk['" + GtkHandlerName + @"'] && typeof gtk['" + GtkHandlerName + @"'].postMessage === 'function') {
        native = function (t) { gtk['" + GtkHandlerName + @"'].postMessage(t); };
        via = 'webkit.messageHandlers.' + '" + GtkHandlerName + @"';
      }
    } catch (e) {}
  }
  if (!native) { native = function () {}; via = 'missing'; }

  // The neutral door (GH #464). The page names the channel; this host stringifies
  // on its own side, because its native transport carries text and the page's
  // bodies deliberately do not all start as strings.
  var host = {
    postMessage: function (channel, body) {
      var text = (typeof body === 'string') ? body : JSON.stringify(body);
      native(JSON.stringify({ handler: channel, body: text, load: '__SHARPEE_LOAD_ID__' }));
    }
  };

  var strategy = 'none';
  try {
    Object.defineProperty(window, 'sharpeeHost', { value: host, configurable: true, writable: true });
    strategy = 'defineProperty';
  } catch (e1) {
    try { window.sharpeeHost = host; strategy = 'assign'; } catch (e2) {}
  }

  window.__sharpeeShim = {
    via: via,
    strategy: strategy,
    installed: window.sharpeeHost === host,
    load: '__SHARPEE_LOAD_ID__'
  };

  // The one door in. The host calls this from InvokeScript; there is no parent
  // frame here, so nothing listens on window 'message'.
  window.__sharpeeHost = function (m) {
    try {
      if (!m || !m.type) return 'no-type';
      if (m.type === 'deliver') {
        var s = window.__sharpeeTestingSurface;
        if (s && typeof s.deliver === 'function') { s.deliver(m.record); return 'delivered'; }
        return 'no-surface';
      }
      if (m.type === 'type') {
        var input = document.getElementById('command-input');
        if (!input) return 'no-input';
        input.value = m.command;
        input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', code: 'Enter', keyCode: 13, which: 13, bubbles: true }));
        return 'typed';
      }
      return 'unknown';
    } catch (err) {
      post('testingConsole', 'host: ' + (err && err.message ? err.message : String(err)));
      return 'error';
    }
  };

  window.addEventListener('error', function (e) { post('testingConsole', e.message || 'Error'); });
})();
";

    /// <summary>The document-start boot the macOS testing surface installs (seed, no AudioContext, confirm true, cleared storage, deliver shim, session).</summary>
    public static string BootScript(string sessionJson) => @"
(function () {
  var session = " + sessionJson + @";
  window.__SHARPEE_PLAY_SEED__ = session.seed;
  try { window.AudioContext = undefined; window.webkitAudioContext = undefined; } catch (e) {}
  try { window.confirm = function () { return true; }; } catch (e) {}
  try { localStorage.clear(); sessionStorage.clear(); } catch (e) {}
  window.__sharpeeTestingSurface = { q: [], deliver: function (record) { this.q.push(record); } };
  window.__SHARPEE_TESTING_SESSION__ = session;
})();
";

    /// <summary>
    /// The Test run log's document-start boot. The flag tells the testing surface's bundle
    /// to boot as the log and not as the Testing page (web/testing-surface/src/boot-mode.ts);
    /// the entry queues any snapshot the host hands over before the bundle has run.
    /// </summary>
    public const string TestRunLogBootScript = @"
(function () {
  window." + TestRunLogFlag + @" = true;
  window.__sharpeeTestingSurface = { q: [], runSnapshot: function (text) { this.q.push(text); } };
})();
";

    /// <summary>Loads surface.css and surface.js from the reserved prefix once the DOM exists.</summary>
    public const string AssetInjectorScript = @"
(function () {
  var link = document.createElement('link');
  link.rel = 'stylesheet';
  link.href = '" + TestingSurfacePrefix + @"surface.css';
  document.head.appendChild(link);
  var script = document.createElement('script');
  script.src = '" + TestingSurfacePrefix + @"surface.js';
  document.body.appendChild(script);
})();
";

    /// <summary>Reports the docs tab's boot to the host: title, nav entry count, and the version banner text.</summary>
    public const string DocsLoadedScript = @"
window.addEventListener('load', function () {
  setTimeout(function () {
    var nav = document.getElementById('nav');
    var links = nav ? nav.querySelectorAll('a').length : 0;
    var version = document.getElementById('version');
    window.webkit.messageHandlers.docsTab.postMessage(JSON.stringify({ type: 'loaded', title: document.title, navLinks: links, version: version ? version.textContent : '' }));
  }, 800);
});
";
}
