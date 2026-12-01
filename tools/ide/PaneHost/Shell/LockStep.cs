// One step of the testing surface's lock gesture (ADR-367 D7), run with a deadline.
//
// WHY A DEADLINE. `sharpee claim` has been seen never to return (T-3, GH #782), and the page
// waits on the step's one JSON object. With no bound, a hung claim left the Testing tab
// waiting for good and the shell refusing every other command, because a command was still
// "running". A step that outlives the limit is killed and handed back as an `error` object,
// so the author is told where they clicked.
//
// Public interface: LockStep.RunAsync, LockStep.DefaultLimit, LockStep.ErrorObject,
// LockStep.TimedOutMessage.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using PaneHost.Hosting;

namespace PaneHost.Shell;

/// <summary>Runs one `sharpee claim` step and answers with what the page should be handed.</summary>
public static class LockStep
{
    /// <summary>How long a step may run. A claim on the test stories answers in about a second.</summary>
    public static readonly TimeSpan DefaultLimit = TimeSpan.FromSeconds(60);

    /// <summary>The `error` object the page decodes like the CLI's own.</summary>
    /// <param name="message">What to tell the author.</param>
    public static string ErrorObject(string message) =>
        System.Text.Json.JsonSerializer.Serialize(new { kind = "error", message });

    /// <summary>What the author is told when a step outlives <paramref name="limit"/>.</summary>
    /// <param name="limit">The limit the step was given.</param>
    public static string TimedOutMessage(TimeSpan limit) =>
        $"The lock did not answer within {(int)limit.TotalSeconds} seconds, so it was stopped. "
        + "Check the claims file before trying again, or try an earlier turn.";

    /// <summary>
    /// Runs <paramref name="executable"/> with <paramref name="arguments"/> and returns its
    /// stdout — the one object a claim step prints — or an `error` object when the step was
    /// stopped. The process tree is killed on either stop.
    /// </summary>
    /// <param name="host">Spawns the process.</param>
    /// <param name="executable">The toolchain shim.</param>
    /// <param name="arguments">`claim` and its flags, the story file last.</param>
    /// <param name="workingDirectory">The story's folder.</param>
    /// <param name="onStderrLine">Receives each stderr line, for the log.</param>
    /// <param name="cancellation">The author's own cancel.</param>
    /// <param name="limit">How long the step may run; must be positive.</param>
    /// <returns>Stdout, or an `error` object naming a timeout or a cancel.</returns>
    /// <exception cref="ArgumentOutOfRangeException"><paramref name="limit"/> is not positive.</exception>
    public static async Task<string> RunAsync(
        IHostServices host,
        string executable,
        IReadOnlyList<string> arguments,
        string workingDirectory,
        Action<string> onStderrLine,
        CancellationToken cancellation,
        TimeSpan limit)
    {
        if (limit <= TimeSpan.Zero)
            throw new ArgumentOutOfRangeException(nameof(limit), limit, "a lock step needs a positive limit");

        using var deadline = new CancellationTokenSource(limit);
        using var either = CancellationTokenSource.CreateLinkedTokenSource(cancellation, deadline.Token);
        var stdout = new System.Text.StringBuilder();
        try
        {
            await host.RunAsync(executable, arguments, workingDirectory,
                line => stdout.AppendLine(line), onStderrLine, either.Token);
            return stdout.ToString();
        }
        catch (OperationCanceledException) when (!cancellation.IsCancellationRequested)
        {
            return ErrorObject(TimedOutMessage(limit));
        }
        catch (OperationCanceledException)
        {
            return ErrorObject("The lock was cancelled.");
        }
    }
}
