// Turns a captured Play console error (a minified stack from the story's browser bundle)
// into a structured, navigable error: the message, plus frames symbolicated through the
// bundle's game.js.map to story-source places the editor can open, plus its translation.
//
// Ported from SharpeeIDE/Play/PlayErrorSymbolicator.swift. The one addition is the frame
// shape: the macOS head only ever meets WebKit's `fn@url:line:col`, which is also what this
// head's web view gives on macOS; on Windows the web view is WebView2, whose stacks read
// `    at fn (url:line:col)`, so both shapes parse. Only game.js frames resolve, in both.
//
// Public interface: SourceLocation, PlayConsoleError, PlayConsoleFrame,
// PlayErrorSymbolicator (Symbolicate, Unsymbolicated, ClearCache).
// Owner context: tools/ide — the Avalonia desktop head's shell (Play errors).

using System.Text.RegularExpressions;

namespace PaneHost.Shell;

/// <summary>A resolved source position the editor can open.</summary>
/// <param name="File">The file's full path.</param>
/// <param name="Line">The line, 1-based.</param>
/// <param name="Column">The column, 0-based, as the source map gives it.</param>
public sealed record SourceLocation(string File, int Line, int Column);

/// <summary>One stack frame of a Play error.</summary>
/// <param name="Function">The frame's function name; empty for an anonymous frame.</param>
/// <param name="Location">The symbolicated story-source place, or null when the frame does not map into the bundle.</param>
/// <param name="Raw">The frame's own text, trimmed — what an unresolved frame shows.</param>
public sealed record PlayConsoleFrame(string Function, SourceLocation? Location, string Raw)
{
    /// <summary>What the list shows: "function — file:line" when resolved, else the raw frame.</summary>
    public string Display => Location is { } location
        ? $"{(Function.Length == 0 ? "(anonymous)" : Function)} — {Path.GetFileName(location.File)}:{location.Line}"
        : Raw;
}

/// <summary>A Play runtime error ready to list and explain in the report group's Game errors tab.</summary>
/// <param name="Message">The error's first non-frame line, or "Play runtime error" when there was none.</param>
/// <param name="Frames">Every frame the text carried, resolved or not, in order.</param>
/// <param name="Translation">The author-facing translation of the message.</param>
public sealed record PlayConsoleError(string Message, IReadOnlyList<PlayConsoleFrame> Frames, TranslatedError Translation)
{
    /// <summary>The first frame that resolved into the story's source, or null.</summary>
    public SourceLocation? PrimaryLocation => Frames.Select(f => f.Location).FirstOrDefault(l => l is not null);
}

/// <summary>Parses and symbolicates the text the Play pane's console hook posts.</summary>
public static class PlayErrorSymbolicator
{
    /// <summary>The message a stack with no message line of its own is given.</summary>
    public const string DefaultMessage = "Play runtime error";

    // Decoding a multi-megabyte map is not free and errors arrive in bursts, so each map
    // is decoded once per path until ClearCache (a rebuild) drops it.
    private static readonly object CacheLock = new();
    private static readonly Dictionary<string, SourceMap> Cache = new(StringComparer.Ordinal);

    /// <summary>WebKit: <c>fn@url:line:col</c>.</summary>
    private static readonly Regex WebKitFrame = new(@"^\s*(.*?)@(\S+?):(\d+):(\d+)\s*$", RegexOptions.Compiled);

    /// <summary>V8 (WebView2): <c>at fn (url:line:col)</c>.</summary>
    private static readonly Regex V8NamedFrame = new(@"^\s*at\s+(.*?)\s+\((\S+?):(\d+):(\d+)\)\s*$", RegexOptions.Compiled);

    /// <summary>V8 (WebView2), anonymous: <c>at url:line:col</c>.</summary>
    private static readonly Regex V8BareFrame = new(@"^\s*at\s+(\S+?):(\d+):(\d+)\s*$", RegexOptions.Compiled);

    /// <summary>
    /// Parses <paramref name="raw"/> and symbolicates its bundle frames against
    /// <c>bundleDirectory/game.js.map</c>. Frames that do not resolve keep their raw text;
    /// a missing or unreadable map leaves every frame unresolved but still listed.
    /// </summary>
    /// <param name="raw">The console text: a message line and stack lines.</param>
    /// <param name="bundleDirectory">The built bundle the page was served from.</param>
    /// <returns>The error, translated using the primary frame's source line when it can be read.</returns>
    public static PlayConsoleError Symbolicate(string raw, string bundleDirectory)
    {
        ArgumentNullException.ThrowIfNull(raw);
        ArgumentNullException.ThrowIfNull(bundleDirectory);
        var map = SourceMapFor(bundleDirectory);
        var message = string.Empty;
        var frames = new List<PlayConsoleFrame>();

        foreach (var line in raw.Split('\n'))
        {
            if (ParseFrame(line) is { } parsed)
            {
                var location = map is null ? null : Resolve(parsed, map, bundleDirectory);
                frames.Add(new PlayConsoleFrame(parsed.Function, location, line.Trim()));
            }
            else
            {
                var text = line.Trim();
                if (message.Length == 0 && text.Length != 0) message = text;
            }
        }

        var resolvedMessage = message.Length == 0 ? DefaultMessage : message;
        var primary = frames.Select(f => f.Location).FirstOrDefault(l => l is not null);
        var sourceLine = primary is null ? null : ReadLine(primary.Line, primary.File);
        return new PlayConsoleError(resolvedMessage, frames,
            SharpeeErrorTranslator.Translate(resolvedMessage, sourceLine));
    }

    /// <summary>
    /// The error for a post that arrived with no bundle to read: the text as the message,
    /// no frames, translated. The macOS head does the same when Play has nothing loaded.
    /// </summary>
    /// <param name="raw">The console text.</param>
    public static PlayConsoleError Unsymbolicated(string raw) =>
        new(raw, Array.Empty<PlayConsoleFrame>(), SharpeeErrorTranslator.Translate(raw));

    /// <summary>Drops every decoded map; call when a build may have rewritten them.</summary>
    public static void ClearCache()
    {
        lock (CacheLock) Cache.Clear();
    }

    private readonly record struct ParsedFrame(string Function, string Url, int Line, int Column);

    private static ParsedFrame? ParseFrame(string line)
    {
        var webkit = WebKitFrame.Match(line);
        if (webkit.Success && int.TryParse(webkit.Groups[3].Value, out var wl) && int.TryParse(webkit.Groups[4].Value, out var wc))
            return new ParsedFrame(webkit.Groups[1].Value, webkit.Groups[2].Value, wl, wc);

        var named = V8NamedFrame.Match(line);
        if (named.Success && int.TryParse(named.Groups[3].Value, out var nl) && int.TryParse(named.Groups[4].Value, out var nc))
            // V8 columns are 1-based; the source map's are 0-based, as WebKit's are.
            return new ParsedFrame(named.Groups[1].Value, named.Groups[2].Value, nl, Math.Max(0, nc - 1));

        var bare = V8BareFrame.Match(line);
        if (bare.Success && int.TryParse(bare.Groups[2].Value, out var bl) && int.TryParse(bare.Groups[3].Value, out var bc))
            return new ParsedFrame(string.Empty, bare.Groups[1].Value, bl, Math.Max(0, bc - 1));

        return null;
    }

    private static SourceLocation? Resolve(ParsedFrame frame, SourceMap map, string bundleDirectory)
    {
        // Only the bundle's own script is in the map.
        if (!frame.Url.EndsWith("game.js", StringComparison.Ordinal)) return null;
        if (map.OriginalPosition(frame.Line, frame.Column) is not { } position) return null;
        var file = Path.GetFullPath(Path.Combine(bundleDirectory, position.Source));
        return new SourceLocation(file, position.Line, position.Column);
    }

    /// <summary>The 1-based <paramref name="line"/> of <paramref name="file"/>, trimmed, or null.</summary>
    private static string? ReadLine(int line, string file)
    {
        if (line < 1) return null;
        try
        {
            var lines = File.ReadAllText(file).Split('\n');
            return line - 1 < lines.Length ? lines[line - 1].Trim() : null;
        }
        catch (Exception error) when (error is IOException or UnauthorizedAccessException)
        {
            return null;
        }
    }

    private static SourceMap? SourceMapFor(string bundleDirectory)
    {
        var mapPath = Path.Combine(bundleDirectory, "game.js.map");
        lock (CacheLock)
            if (Cache.TryGetValue(mapPath, out var cached)) return cached;

        string text;
        try { text = File.ReadAllText(mapPath); }
        catch (Exception error) when (error is IOException or UnauthorizedAccessException) { return null; }
        if (SourceMap.Parse(text) is not { } map) return null;

        lock (CacheLock) Cache[mapPath] = map;
        return map;
    }
}
