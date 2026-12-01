// Runs `sharpee publish` for the Publish tab (ADR-284 D1). It drives the resolved toolchain
// and nothing else: the preconditions, the build and the zip all live in devkit, so an author
// who publishes from Chord Writer and one who types the command get the identical artifact.
//
// Ported from SharpeeIDE/Publish/PublishController.swift: the destination goes in as `--out`
// rather than being parsed back out of the command's prose; `--no-menu` is passed only when
// the author unticked the menu (ADR-290 D6); and an artifact is claimed only when the file is
// really there — a zero exit that wrote nothing is a failure.
//
// Public interface: PublishController (Arguments, PublishAsync, Cancel, IsPublishing),
// PublishResult.
// Owner context: tools/ide — the Avalonia desktop head's shell (Publish).

using PaneHost.Hosting;

namespace PaneHost.Shell;

/// <summary>How a publish run ended.</summary>
/// <param name="Succeeded">True only when the toolchain exited 0 and the zip exists.</param>
/// <param name="Zip">The artifact's path on success; null otherwise.</param>
/// <param name="ExitCode">The toolchain's exit code, or -1 when it could not run or was cancelled.</param>
public sealed record PublishResult(bool Succeeded, string? Zip, int ExitCode);

/// <summary>Owns one `sharpee publish` run at a time.</summary>
public sealed class PublishController
{
    private readonly IHostServices _host;
    private CancellationTokenSource? _cts;

    /// <summary>A controller that spawns through <paramref name="host"/>.</summary>
    /// <param name="host">The host whose subprocess path runs the toolchain.</param>
    public PublishController(IHostServices host)
    {
        _host = host ?? throw new ArgumentNullException(nameof(host));
    }

    /// <summary>True while a run is in flight.</summary>
    public bool IsPublishing => _cts is not null;

    /// <summary>The `sharpee publish` arguments: the story, <c>--out</c> the destination, and <c>--no-menu</c> only when the menu is off.</summary>
    /// <param name="storyFile">The `.story` to publish.</param>
    /// <param name="destination">Where the zip is written.</param>
    /// <param name="includeMenu">Keep the client's in-page menu bar.</param>
    public static IReadOnlyList<string> Arguments(string storyFile, string destination, bool includeMenu)
    {
        var arguments = new List<string> { "publish", storyFile, "--out", destination };
        if (!includeMenu) arguments.Add("--no-menu");
        return arguments;
    }

    /// <summary>
    /// Publishes <paramref name="storyFile"/> to <paramref name="destination"/>, streaming
    /// both pipes to <paramref name="onOutput"/> line by line.
    /// </summary>
    /// <param name="executable">The `sharpee` shim to run.</param>
    /// <param name="storyFile">The `.story` to publish; its folder is the working directory.</param>
    /// <param name="destination">Where the zip goes.</param>
    /// <param name="includeMenu">Keep the in-page menu.</param>
    /// <param name="onOutput">Each output line, as the toolchain wrote it.</param>
    /// <returns>The run's result; a second call while one runs returns a failure without spawning.</returns>
    public async Task<PublishResult> PublishAsync(string executable, string storyFile, string destination,
        bool includeMenu, Action<string> onOutput)
    {
        ArgumentNullException.ThrowIfNull(onOutput);
        if (_cts is not null) return new PublishResult(false, null, -1);

        _cts = new CancellationTokenSource();
        try
        {
            var exit = await _host.RunAsync(executable, Arguments(storyFile, destination, includeMenu),
                Path.GetDirectoryName(storyFile), onOutput, onOutput, _cts.Token);
            // Only claim an artifact that is really there.
            var produced = File.Exists(destination) ? destination : null;
            return new PublishResult(exit == 0 && produced is not null, exit == 0 ? produced : null, exit);
        }
        catch (OperationCanceledException)
        {
            return new PublishResult(false, null, -1);
        }
        finally
        {
            _cts.Dispose();
            _cts = null;
        }
    }

    /// <summary>Cancels the run in flight, if any.</summary>
    public void Cancel() => _cts?.Cancel();
}
