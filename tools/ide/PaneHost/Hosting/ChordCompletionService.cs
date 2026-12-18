// The Chord compiler's completion entry point, reachable from C# (ADR-415 D8; ADR-358 D4).
//
// `packages/chord/src/completion.ts` is bundled with the whole compiler into a line-oriented
// Node service (tools/ide/editor-bridge/src/completion-server.ts) and run under the Node the
// app already ships, as the lexer service is. The editor asks it where a phrase name may
// stand, so the app keeps no list of such places.
//
// HOW IT LIVES (David, 2026-12-18: D-28).
//   - Its first line says which Chord version it has. When that differs from the toolchain's,
//     completion is off for this service and Off says why. A restart would load the same
//     script, because the compiler is built into it.
//   - Each ask has a higher id than the last, and only the answer to the latest ask is
//     returned. An ask that a newer one has overtaken returns null, and one still waiting
//     its turn when a newer one is made is never sent.
//   - If the service's process exits, or writes nothing for the time allowed, it is started
//     again once, and the ask that found it gone is sent again. If that happens a second
//     time, completion is off and Off says why.
//   - Once started, nothing here throws for a service that has gone, been closed, or answered
//     badly: the ask returns null and editing carries on without the list.
//
// The lines it reads and writes are the shapes of editor-bridge/src/completion-protocol.ts.
// They are written out again here because C# cannot import that file;
// ChordCompletionServiceRealPathTests holds the two together by reading the real service.
//
// Public interface: ChordCompletionService (StartAsync, CompleteAsync, ChordVersion, Off,
// LastRefusal, LastError, Restarts), CompletionCaret, CompletionAnswer, CompletionEntry,
// CompletionReplace.
// Owner context: tools/ide — the Avalonia desktop head.

using System.ComponentModel;
using System.Diagnostics;
using System.Text;
using System.Text.Json;
using System.Text.Json.Serialization;

namespace PaneHost.Hosting;

/// <summary>A caret in a story's text. Lines and columns count from 1.</summary>
/// <param name="Story">The story file's whole text, as the editor holds it.</param>
/// <param name="Imports">Each imported file's whole text, as the editor holds it, by the name the compiler asks for it: the import's path with <c>.chord</c> on the end.</param>
/// <param name="File">The file the caret is in: null for the story file, otherwise a key of <paramref name="Imports"/>.</param>
/// <param name="Line">The caret's line.</param>
/// <param name="Column">The column of the character the caret stands before.</param>
public sealed record CompletionCaret(string Story, IReadOnlyDictionary<string, string> Imports, string? File, int Line, int Column);

/// <summary>The characters on the caret's line that a picked entry replaces.</summary>
/// <param name="Line">The caret's line.</param>
/// <param name="Column">The first column replaced.</param>
/// <param name="EndColumn">The column after the last one replaced; equal to <paramref name="Column"/> on an empty spot.</param>
public sealed record CompletionReplace(
    [property: JsonPropertyName("line")] int Line,
    [property: JsonPropertyName("column")] int Column,
    [property: JsonPropertyName("endColumn")] int EndColumn);

/// <summary>One thing that may be written at the caret.</summary>
/// <param name="Insert">The text a pick writes: the name, and after an open <c>{</c> the <c>}</c> that closes it.</param>
/// <param name="Label">How the entry reads in the list.</param>
/// <param name="Detail">For a phrase, its first text; null when it has none.</param>
public sealed record CompletionEntry(
    [property: JsonPropertyName("insert")] string Insert,
    [property: JsonPropertyName("label")] string Label,
    [property: JsonPropertyName("detail")] string? Detail);

/// <summary>What may be written at a caret.</summary>
/// <param name="Quiet">True where nothing may be offered.</param>
/// <param name="Replace">Present exactly when something may stand at the caret, a story with no phrases yet included.</param>
/// <param name="Entries">The story's phrase names; empty when quiet, and when the story has none.</param>
/// <param name="CompilerMs">The time the compiler took inside the service, without the trip there and back.</param>
public sealed record CompletionAnswer(bool Quiet, CompletionReplace? Replace, IReadOnlyList<CompletionEntry> Entries, double CompilerMs);

/// <summary>A long-running <c>node completion-server.js</c>, speaking one JSON object per line.</summary>
public sealed class ChordCompletionService : IDisposable
{
    private const string NotOffered = "Phrase names are not offered while you type: the editor's completion service ";
    private const string StoppedTwice = NotOffered + "stopped twice. Open the story again to start it.";
    private const string WouldNotStartAgain = NotOffered + "stopped and could not be started again. Open the story again to start it.";

    private static readonly JsonSerializerOptions Wire = new()
    {
        // A null `file` is left out: the service reads an absent one as the story file.
        DefaultIgnoreCondition = JsonIgnoreCondition.WhenWritingNull,
    };

    private readonly string _nodePath;
    private readonly string _serverPath;
    private readonly string? _toolchainChordVersion;
    private readonly TimeSpan _answerWithin;
    // Never disposed: an ask that is waiting its turn when the service is closed still gets it, and returns null.
    private readonly SemaphoreSlim _turn = new(1, 1);
    private Process? _process;
    private int _latest;
    private bool _started;
    private volatile bool _disposed;

    /// <summary>Makes the service; nothing is started until <see cref="StartAsync"/>.</summary>
    /// <param name="nodePath">The Node to run it under.</param>
    /// <param name="serverPath">The service's script.</param>
    /// <param name="toolchainChordVersion">The Chord version the toolchain reports, or null when it is not known and so is not compared.</param>
    /// <param name="answerWithin">How long the service may take to write a line before it counts as gone; five seconds when null.</param>
    public ChordCompletionService(string nodePath, string serverPath, string? toolchainChordVersion, TimeSpan? answerWithin = null)
    {
        _nodePath = nodePath;
        _serverPath = serverPath;
        _toolchainChordVersion = toolchainChordVersion;
        _answerWithin = answerWithin ?? TimeSpan.FromSeconds(5);
    }

    /// <summary>The Chord version the service said it has; null before <see cref="StartAsync"/>.</summary>
    public string? ChordVersion { get; private set; }

    /// <summary>Why completion is off, as a sentence for the author; null while it is on.</summary>
    public string? Off { get; private set; }

    /// <summary>The service's words for the latest ask when it could not answer it; null when it answered.</summary>
    public string? LastRefusal { get; private set; }

    /// <summary>The last line the service wrote to its error stream, for a person finding out why it stopped; null when it wrote none.</summary>
    public string? LastError { get; private set; }

    /// <summary>How many times the service was started again after it went: 0 or 1.</summary>
    public int Restarts { get; private set; }

    /// <summary>How many asks were written to the service, the one sent again after a restart counted twice.</summary>
    internal int Sent { get; private set; }

    /// <summary>The service's process id while it runs, for a test that stops it from outside.</summary>
    internal int? ProcessId
    {
        get
        {
            try { return _process is { HasExited: false } running ? running.Id : null; }
            catch (InvalidOperationException) { return null; }
        }
    }

    /// <summary>
    /// Starts the service and reads its first line. When the Chord version on it differs from
    /// the toolchain's, the service is stopped and <see cref="Off"/> says why.
    /// </summary>
    /// <exception cref="InvalidOperationException">The process did not start, or it wrote no ready line in the time allowed.</exception>
    public async Task StartAsync()
    {
        await LaunchAsync().ConfigureAwait(false);
        _started = true;
        if (_toolchainChordVersion is { } toolchain && toolchain != ChordVersion)
        {
            Off = $"{NotOffered}has Chord {ChordVersion} and the toolchain has Chord {toolchain}.";
            StopProcess();
        }
    }

    /// <summary>Asks what may be written at a caret.</summary>
    /// <param name="caret">The story's texts and the caret.</param>
    /// <returns>
    /// The answer; or null when completion is off or the service has been closed, when a newer
    /// ask has been made since this one, or when the service could not answer it
    /// (<see cref="LastRefusal"/> then says why).
    /// </returns>
    /// <exception cref="InvalidOperationException">The service was never started.</exception>
    public async Task<CompletionAnswer?> CompleteAsync(CompletionCaret caret)
    {
        if (_disposed || Off is not null) return null;
        if (!_started) throw new InvalidOperationException("completion service not started");

        var id = Interlocked.Increment(ref _latest);
        await _turn.WaitAsync().ConfigureAwait(false);
        try
        {
            // An ask that waited while a newer one was made is not sent at all.
            if (_disposed || Off is not null || id != Volatile.Read(ref _latest)) return null;

            var request = JsonSerializer.Serialize(
                new Request(id, "complete", caret.Story, caret.Imports, caret.File, caret.Line, caret.Column), Wire);
            var line = await ExchangeAsync(request).ConfigureAwait(false);
            if (line is null)
            {
                // The process has gone. It is started again once, and this ask is sent again,
                // unless a newer one is waiting: that is the one the new process should get.
                if (!await StartAgainAsync().ConfigureAwait(false)) return null;
                if (id != Volatile.Read(ref _latest)) return null;
                line = await ExchangeAsync(request).ConfigureAwait(false);
                if (line is null)
                {
                    TurnOff(StoppedTwice);
                    return null;
                }
            }

            if (Read<Response>(line) is not { } response)
            {
                // Not a whole line: the process went while writing it. The next ask finds it gone.
                StopProcess();
                return null;
            }
            // The answer to an ask that a newer one has overtaken is dropped, a refusal included.
            if (response.Id != Volatile.Read(ref _latest)) return null;
            if (response.Error is { } refusal)
            {
                LastRefusal = refusal;
                return null;
            }
            LastRefusal = null;
            return new CompletionAnswer(response.Quiet, response.Replace, response.Entries ?? Array.Empty<CompletionEntry>(), response.Ms);
        }
        finally
        {
            _turn.Release();
        }
    }

    /// <summary>Stops the service. An ask in flight returns null, and the service is not started again.</summary>
    public void Dispose()
    {
        if (_disposed) return;
        _disposed = true;
        StopProcess();
    }

    /// <summary>
    /// Writes one request line and reads one response line. Null when no answer is coming:
    /// the process has exited, its pipe closed, or it wrote nothing in the time allowed, in
    /// which case it is stopped.
    /// </summary>
    private async Task<string?> ExchangeAsync(string request)
    {
        if (_process is not { } process) return null;
        try
        {
            if (process.HasExited) return null;
            await process.StandardInput.WriteLineAsync(request).ConfigureAwait(false);
            await process.StandardInput.FlushAsync().ConfigureAwait(false);
            Sent++;
            return await process.StandardOutput.ReadLineAsync().WaitAsync(_answerWithin).ConfigureAwait(false);
        }
        catch (Exception gone) when (gone is IOException or ObjectDisposedException or InvalidOperationException or TimeoutException)
        {
            StopProcess();
            return null;
        }
    }

    /// <summary>
    /// Starts the service again after it went, once. False, with completion off, when it has
    /// already been started again or will not start; false too when the service was closed.
    /// </summary>
    private async Task<bool> StartAgainAsync()
    {
        if (_disposed) return false;
        if (Restarts > 0)
        {
            TurnOff(StoppedTwice);
            return false;
        }
        Restarts++;
        StopProcess();
        try
        {
            await LaunchAsync().ConfigureAwait(false);
        }
        catch (InvalidOperationException)
        {
            TurnOff(WouldNotStartAgain);
            return false;
        }
        if (!_disposed) return true;
        // Closed while it was starting: the new process is not left running.
        StopProcess();
        return false;
    }

    private void TurnOff(string why)
    {
        Off = why;
        StopProcess();
    }

    /// <summary>Starts the process and reads its ready line. On any failure no process is left running.</summary>
    /// <exception cref="InvalidOperationException">The process did not start, or its first line was not the service's ready line.</exception>
    private async Task LaunchAsync()
    {
        var utf8 = new UTF8Encoding(encoderShouldEmitUTF8Identifier: false);
        var start = new ProcessStartInfo
        {
            FileName = _nodePath,
            RedirectStandardInput = true,
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
            CreateNoWindow = true,
            StandardInputEncoding = utf8,
            StandardOutputEncoding = utf8,
            StandardErrorEncoding = utf8,
        };
        start.ArgumentList.Add(_serverPath);

        Process process;
        try
        {
            process = Process.Start(start) ?? throw new InvalidOperationException($"could not start {_nodePath}");
        }
        catch (Win32Exception missing)
        {
            throw new InvalidOperationException($"could not start {_nodePath}: {missing.Message}", missing);
        }
        _process = process;
        // Read as it comes, so a service that writes to stderr never waits on a full pipe.
        process.ErrorDataReceived += (_, written) =>
        {
            if (!string.IsNullOrWhiteSpace(written.Data)) LastError = written.Data;
        };
        process.BeginErrorReadLine();

        string? banner;
        try
        {
            banner = await process.StandardOutput.ReadLineAsync().WaitAsync(_answerWithin).ConfigureAwait(false);
        }
        catch (TimeoutException)
        {
            StopProcess();
            throw new InvalidOperationException($"completion service wrote no first line in {_answerWithin.TotalSeconds:0.#} seconds");
        }
        if (banner is null || Read<Ready>(banner) is not { IsReady: true, Service: "completion", Chord: not null } ready)
        {
            StopProcess();
            throw new InvalidOperationException(banner is null
                ? "completion service closed stdout before its first line"
                : $"completion service's first line was not its ready line: {banner}");
        }
        ChordVersion = ready.Chord;
    }

    private void StopProcess()
    {
        var process = Interlocked.Exchange(ref _process, null);
        if (process is null) return;
        try
        {
            if (!process.HasExited)
            {
                process.StandardInput.Close();
                if (!process.WaitForExit(1000)) process.Kill(entireProcessTree: true);
            }
        }
        catch (InvalidOperationException) { /* already gone */ }
        catch (IOException) { /* its pipe closed first */ }
        process.Dispose();
    }

    /// <summary>A line as one of the service's shapes; null when the line is not JSON.</summary>
    private static T? Read<T>(string line) where T : class
    {
        try { return JsonSerializer.Deserialize<T>(line); }
        catch (JsonException) { return null; }
    }

    /// <summary>The service's first line.</summary>
    private sealed record Ready(
        [property: JsonPropertyName("ready")] bool IsReady,
        [property: JsonPropertyName("service")] string? Service,
        [property: JsonPropertyName("chord")] string? Chord);

    /// <summary>One ask, as the service reads it.</summary>
    private sealed record Request(
        [property: JsonPropertyName("id")] int Id,
        [property: JsonPropertyName("op")] string Op,
        [property: JsonPropertyName("story")] string Story,
        [property: JsonPropertyName("imports")] IReadOnlyDictionary<string, string> Imports,
        [property: JsonPropertyName("file")] string? File,
        [property: JsonPropertyName("line")] int Line,
        [property: JsonPropertyName("column")] int Column);

    /// <summary>One line the service writes back: an answer, or a refusal carrying <c>error</c>.</summary>
    private sealed record Response(
        [property: JsonPropertyName("id")] int Id,
        [property: JsonPropertyName("error")] string? Error,
        [property: JsonPropertyName("quiet")] bool Quiet,
        [property: JsonPropertyName("replace")] CompletionReplace? Replace,
        [property: JsonPropertyName("entries")] IReadOnlyList<CompletionEntry>? Entries,
        [property: JsonPropertyName("ms")] double Ms);
}
