// The wait behind the check that runs while the author types (ADR-258 D5; ADR-411's AC-12
// round 1, correction C-3). An edit starts a quiet period; when it passes with no newer edit
// the check runs. The retired Swift head's ComposeScheduler kept the same rule at the same
// 400 ms.
//
// INVARIANTS.
//   - One piece of work is in hand at most: a wait, or the check that followed it. A newer
//     edit, Drop or StopAsync cancels it, and the next one starts only after it has ended, so
//     two checks never run at once.
//   - The check is handed the token that cancels it. A check that finishes after its token
//     fired must show nothing: what it read is no longer the text, or a command took over.
//   - The work never faults. A check's own failure goes to Faulted, so StopAsync can be
//     awaited by a command without a catch.
//
// It holds no thread-safety of its own: every member is called on the UI thread, and the
// check's continuations come back to it.
//
// Public interface (internal): DefaultDelay, Delay, InHand, Faulted, NoteEdit, Drop,
// StopAsync, SettledAsync.
// Owner context: tools/ide — the Avalonia desktop head's shell.

namespace PaneHost.Shell;

internal sealed class EditCheckScheduler
{
    /// <summary>The quiet period after the last edit before the check runs.</summary>
    public static readonly TimeSpan DefaultDelay = TimeSpan.FromMilliseconds(400);

    private TimeSpan _delay = DefaultDelay;

    /// <summary>Cancels the work in hand; null when nothing is waiting or checking.</summary>
    private CancellationTokenSource? _stop;

    /// <summary>The work in hand, or the last one to end. Never faulted.</summary>
    private Task _work = Task.CompletedTask;

    /// <summary>The quiet period. The route tests shorten it.</summary>
    /// <exception cref="ArgumentOutOfRangeException">The value is zero or negative.</exception>
    public TimeSpan Delay
    {
        get => _delay;
        set
        {
            if (value <= TimeSpan.Zero)
                throw new ArgumentOutOfRangeException(nameof(value), value, "the quiet period must be longer than nothing.");
            _delay = value;
        }
    }

    /// <summary>True while a wait or its check is in hand.</summary>
    public bool InHand => _stop is not null;

    /// <summary>Told when a check threw anything but a cancellation. The work itself still ends cleanly.</summary>
    public event Action<Exception>? Faulted;

    /// <summary>
    /// Notes an edit: cancels the wait or check in hand and starts a new quiet period, after
    /// which <paramref name="check"/> runs.
    /// </summary>
    /// <param name="check">The check to run. It is handed the token that cancels it and must show nothing once that token has fired.</param>
    public void NoteEdit(Func<CancellationToken, Task> check)
    {
        Drop();
        var stop = new CancellationTokenSource();
        _stop = stop;
        _work = RunAsync(check, stop, _work);
    }

    /// <summary>Cancels the wait or check in hand, without waiting for it to end.</summary>
    public void Drop()
    {
        var stop = _stop;
        _stop = null;
        stop?.Cancel();
    }

    /// <summary>Cancels the wait or check in hand.</summary>
    /// <returns>A task that completes when it has ended; already complete when nothing was in hand.</returns>
    public Task StopAsync()
    {
        Drop();
        return _work;
    }

    /// <summary>Waits until nothing is in hand: every wait has passed or been cancelled and its check has ended.</summary>
    public async Task SettledAsync()
    {
        await _work;
        while (_stop is not null) await _work;
    }

    /// <summary>One edit's work: the work before it ends, the quiet period passes, the check runs.</summary>
    private async Task RunAsync(Func<CancellationToken, Task> check, CancellationTokenSource stop, Task before)
    {
        try
        {
            await before;
            await Task.Delay(_delay, stop.Token);
            await check(stop.Token);
        }
        catch (OperationCanceledException)
        {
            // A newer edit, a command or a closed story: there is nothing to show.
        }
        catch (Exception ex)
        {
            // The edge of work nobody awaits: a failure here would otherwise be lost.
            Faulted?.Invoke(ex);
        }
        finally
        {
            if (ReferenceEquals(_stop, stop)) _stop = null;
            stop.Dispose();
        }
    }
}
