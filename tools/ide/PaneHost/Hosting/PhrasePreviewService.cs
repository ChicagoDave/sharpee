// The language package's own preview, reachable from C# (ADR-422 D3): one `sharpee preview`
// kept running, asked for a phrase's text as a player would read it. Chord Ava has no
// renderer, so everything it shows as a preview comes from here.
//
// HOW IT LIVES, after ChordCompletionService.
//   - The process starts with the first ask. It is the toolchain the story is compiled with,
//     started by the host's own rules (IHostServices.StartInfo).
//   - Only the latest ask is answered. One that a newer ask of its kind has overtaken returns
//     null, and is not sent if it was still waiting its turn. What an ask is for is its kind
//     (PreviewFor), so typing in a box does not lose the list's previews.
//   - If the process goes, or writes nothing for the time allowed, it is started again once
//     and asked again. If that happens a second time, previews are off and Off says why.
//   - Nothing here throws for a process that has gone, been closed, or answered badly.
//
// Public interface: PhrasePreviewService (PreviewAllAsync, PreviewAsync, Off, LastError),
// PhrasePreview, PreviewFor.
// Owner context: tools/ide — the Avalonia desktop head's host layer.

using System.ComponentModel;
using System.Diagnostics;
using System.Text.Json;
using System.Text.Json.Serialization;
using PaneHost.Protocol;

namespace PaneHost.Hosting;

/// <summary>What the package says of one text: how it reads, or why it has no preview.</summary>
/// <param name="Text">What a player would read; null when there is a <paramref name="Problem"/>.</param>
/// <param name="Warnings">What the compiler would warn of.</param>
/// <param name="Problem">Why it cannot be shown, in the compiler's or the package's words; otherwise null.</param>
public sealed record PhrasePreview(string? Text, IReadOnlyList<string> Warnings, string? Problem);

/// <summary>What an ask is for. A newer ask overtakes only one that is for the same thing.</summary>
public enum PreviewFor
{
    /// <summary>The package's own texts, as the tab lists them.</summary>
    Package,

    /// <summary>The texts the story overrides them with.</summary>
    Overrides,

    /// <summary>A text being typed.</summary>
    Typing,

    /// <summary>A text about to be written.</summary>
    Writing,
}

/// <summary>A long-running <c>sharpee preview</c>, speaking one JSON object per line.</summary>
public sealed class PhrasePreviewService : IDisposable
{
    private const string StoppedTwice = "Previews are off: `sharpee preview` stopped twice. Open Chord Ava again to start it.";

    private readonly Func<ProcessStartInfo> _start;
    private readonly TimeSpan _answerWithin;
    // Never disposed: an ask waiting its turn when the service is closed still gets it, and returns null.
    private readonly SemaphoreSlim _turn = new(1, 1);
    private Process? _process;
    private readonly int[] _latest = new int[Enum.GetValues<PreviewFor>().Length];
    private int _lastId;
    private bool _restarted;
    private volatile bool _disposed;

    /// <summary>Makes the service; nothing is started until the first ask.</summary>
    /// <param name="start">How to start `sharpee preview`, from <see cref="IHostServices.StartInfo"/>. Called for each start.</param>
    /// <param name="answerWithin">How long it may take to write a line before it counts as gone; ten seconds when null.</param>
    public PhrasePreviewService(Func<ProcessStartInfo> start, TimeSpan? answerWithin = null)
    {
        _start = start ?? throw new ArgumentNullException(nameof(start));
        _answerWithin = answerWithin ?? TimeSpan.FromSeconds(10);
    }

    /// <summary>Why there are no more previews, as a sentence for the author; null while there are.</summary>
    public string? Off { get; private set; }

    /// <summary>The last line the process wrote to its error stream; null when it wrote none.</summary>
    public string? LastError { get; private set; }

    /// <summary>The process id while it runs, for a test that stops it from outside.</summary>
    internal int? ProcessId
    {
        get
        {
            try { return _process is { HasExited: false } running ? running.Id : null; }
            catch (InvalidOperationException) { return null; }
        }
    }

    /// <summary>Asks how each of a list of phrases reads.</summary>
    /// <param name="phrases">Each phrase's message id and text.</param>
    /// <param name="voice">The id of one of the package's voices.</param>
    /// <param name="purpose">What the ask is for.</param>
    /// <returns>One preview for each phrase, in the same order; null when previews are off, the service was closed, or a newer ask for the same thing was made.</returns>
    public Task<IReadOnlyList<PhrasePreview>?> PreviewAllAsync(IReadOnlyList<(string MessageId, string Text)> phrases, string voice,
        PreviewFor purpose = PreviewFor.Package)
    {
        var ask = Interlocked.Increment(ref _latest[(int)purpose]);
        // Off the caller's thread, which is the window's: starting the process and writing a
        // thousand lines must not hold it.
        return Task.Run(() => AskAsync(phrases, voice, () => ask == Volatile.Read(ref _latest[(int)purpose])));
    }

    /// <summary>Asks how one phrase reads.</summary>
    /// <param name="messageId">The message's id.</param>
    /// <param name="text">The text to show as that message.</param>
    /// <param name="voice">The id of one of the package's voices.</param>
    /// <param name="purpose">What the ask is for.</param>
    /// <returns>The preview; null when previews are off, the service was closed, or a newer ask for the same thing was made.</returns>
    public async Task<PhrasePreview?> PreviewAsync(string messageId, string text, string voice, PreviewFor purpose = PreviewFor.Typing) =>
        (await PreviewAllAsync(new[] { (messageId, text) }, voice, purpose).ConfigureAwait(false))?[0];

    /// <summary>Stops the process. An ask in flight returns null, and the process is not started again.</summary>
    public void Dispose()
    {
        if (_disposed) return;
        _disposed = true;
        StopProcess();
    }

    private async Task<IReadOnlyList<PhrasePreview>?> AskAsync(
        IReadOnlyList<(string MessageId, string Text)> phrases, string voice, Func<bool> isLatest)
    {
        await _turn.WaitAsync().ConfigureAwait(false);
        try
        {
            while (!_disposed && Off is null && isLatest())
            {
                if (_process is null && !Launch()) return null;
                if (await ExchangeAsync(phrases, voice).ConfigureAwait(false) is { } answers)
                    return isLatest() ? answers : null;

                // It has gone. The first time, the loop starts it again and asks again.
                StopProcess();
                if (_restarted && !_disposed) Off = StoppedTwice;
                _restarted = true;
            }
            return null;
        }
        finally
        {
            _turn.Release();
        }
    }

    /// <summary>
    /// Writes every request and reads every answer. The two run together: the process answers
    /// as it reads, and would stop reading once its own output pipe filled.
    /// </summary>
    /// <returns>The answers; null when the process went, was too slow, or wrote something that is no answer.</returns>
    private async Task<IReadOnlyList<PhrasePreview>?> ExchangeAsync(IReadOnlyList<(string MessageId, string Text)> phrases, string voice)
    {
        if (_process is not { } process) return null;
        var first = _lastId + 1;
        _lastId += phrases.Count;
        try
        {
            var writing = WriteAsync(process, phrases.Select((phrase, i) => JsonSerializer.Serialize(new PreviewRequest
            {
                Id = first + i, Op = PreviewRequest.OpValue, MessageId = phrase.MessageId, Template = phrase.Text, Voice = voice,
            })));
            var answers = new List<PhrasePreview>(phrases.Count);
            for (var i = 0; i < phrases.Count; i++)
            {
                var line = await process.StandardOutput.ReadLineAsync().WaitAsync(_answerWithin).ConfigureAwait(false);
                if (line is null || JsonSerializer.Deserialize<Answer>(line) is not { } answer || answer.Id != first + i) return null;
                answers.Add(new PhrasePreview(answer.Text, answer.Warnings ?? Array.Empty<string>(), answer.Problem ?? answer.Error));
            }
            await writing.ConfigureAwait(false);
            return answers;
        }
        catch (Exception gone) when (gone is IOException or ObjectDisposedException or InvalidOperationException
                                         or TimeoutException or JsonException)
        {
            return null;
        }
    }

    /// <summary>Writes the lines. A process that has gone ends the writing quietly; the reading finds it gone.</summary>
    private static async Task WriteAsync(Process process, IEnumerable<string> lines)
    {
        try
        {
            foreach (var line in lines) await process.StandardInput.WriteLineAsync(line).ConfigureAwait(false);
            await process.StandardInput.FlushAsync().ConfigureAwait(false);
        }
        catch (Exception gone) when (gone is IOException or ObjectDisposedException or InvalidOperationException)
        {
        }
    }

    /// <summary>Starts the process. False, with previews off, when it will not start.</summary>
    private bool Launch()
    {
        try
        {
            var process = Process.Start(_start()) ?? throw new InvalidOperationException("no process was started");
            // Read as it comes, so a process that writes to stderr never waits on a full pipe.
            process.ErrorDataReceived += (_, written) =>
            {
                if (!string.IsNullOrWhiteSpace(written.Data)) LastError = written.Data;
            };
            process.BeginErrorReadLine();
            _process = process;
        }
        catch (Exception refused) when (refused is Win32Exception or InvalidOperationException or IOException)
        {
            Off = $"Previews are off: `sharpee preview` did not start. {refused.Message}";
            return false;
        }
        if (!_disposed) return true;
        // Closed while it was starting: the new process is not left running.
        StopProcess();
        return false;
    }

    private void StopProcess()
    {
        if (Interlocked.Exchange(ref _process, null) is not { } process) return;
        try
        {
            // It ends when its input does. Closing throws while a list is still being written
            // to it, and a process that is hung is one that is being written to, so the wait
            // and the kill below do not depend on it.
            process.StandardInput.Close();
        }
        catch (Exception refused) when (refused is InvalidOperationException or IOException)
        {
        }
        try
        {
            if (!process.WaitForExit(1000)) process.Kill(entireProcessTree: true);
        }
        catch (Exception gone) when (gone is InvalidOperationException or Win32Exception) { /* already gone */ }
        process.Dispose();
    }

    /// <summary>
    /// One line the process writes: PreviewRendered, PreviewRefused or PreviewUnread, told
    /// apart by which of text, problem and error it carries.
    /// </summary>
    private sealed record Answer(
        [property: JsonPropertyName("id")] int Id,
        [property: JsonPropertyName("text")] string? Text,
        [property: JsonPropertyName("warnings")] IReadOnlyList<string>? Warnings,
        [property: JsonPropertyName("problem")] string? Problem,
        [property: JsonPropertyName("error")] string? Error);
}
