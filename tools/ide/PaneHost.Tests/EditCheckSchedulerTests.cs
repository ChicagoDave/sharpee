// EditCheckScheduler by itself: the quiet period after an edit, the one piece of work in
// hand, and what stopping it promises (ADR-258 D5; ADR-411's AC-12 round 1, correction C-3).
// Run on the headless UI thread, which is the only thread the scheduler is ever called on.
//
// No stub: the scheduler is handed real delegates and real time. The check it schedules in
// the app is covered on the real window with the real toolchain in EditCheckRouteTests.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class EditCheckSchedulerTests
{
    private static readonly TimeSpan Short = TimeSpan.FromMilliseconds(30);

    /// <summary>A check that never ends by itself: it runs until its token fires.</summary>
    private static Task UntilStopped(CancellationToken stop) => Task.Delay(Timeout.Infinite, stop);

    [Fact]
    public Task a_burst_of_edits_runs_one_check_after_the_pause() =>
        HeadlessShell.RunAsync(async () =>
        {
            var scheduler = new EditCheckScheduler { Delay = Short };
            var ran = new List<string>();
            Assert.False(scheduler.InHand);

            scheduler.NoteEdit(_ => { ran.Add("first"); return Task.CompletedTask; });
            scheduler.NoteEdit(_ => { ran.Add("second"); return Task.CompletedTask; });
            scheduler.NoteEdit(_ => { ran.Add("third"); return Task.CompletedTask; });
            Assert.True(scheduler.InHand);
            Assert.Empty(ran);

            await scheduler.SettledAsync();

            // The newest edit's check, once; the two it overtook never ran.
            Assert.Equal(new[] { "third" }, ran);
            Assert.False(scheduler.InHand);
        });

    [Fact]
    public Task a_newer_edit_stops_the_check_in_flight_and_the_next_starts_only_after_it_has_ended() =>
        HeadlessShell.RunAsync(async () =>
        {
            var scheduler = new EditCheckScheduler { Delay = Short };
            var order = new List<string>();
            var firstStarted = new TaskCompletionSource();
            var firstToken = CancellationToken.None;

            scheduler.NoteEdit(async stop =>
            {
                firstToken = stop;
                order.Add("first started");
                firstStarted.SetResult();
                try { await UntilStopped(stop); }
                finally
                {
                    // Ending takes a moment, as a killed process does: the next check must wait for it.
                    await Task.Delay(Short);
                    order.Add("first ended");
                }
            });
            await firstStarted.Task;

            scheduler.NoteEdit(_ => { order.Add("second started"); return Task.CompletedTask; });
            Assert.True(firstToken.IsCancellationRequested);
            await scheduler.SettledAsync();

            Assert.Equal(new[] { "first started", "first ended", "second started" }, order);
            Assert.False(scheduler.InHand);
        });

    [Fact]
    public Task stopping_ends_a_wait_before_its_check_runs_and_is_already_complete_with_nothing_in_hand() =>
        HeadlessShell.RunAsync(async () =>
        {
            var scheduler = new EditCheckScheduler { Delay = TimeSpan.FromSeconds(30) };
            var ran = 0;

            // Nothing in hand: a command that stops it first is not made to wait a turn.
            Assert.True(scheduler.StopAsync().IsCompletedSuccessfully);

            scheduler.NoteEdit(_ => { ran++; return Task.CompletedTask; });
            Assert.True(scheduler.InHand);
            await scheduler.StopAsync();

            Assert.Equal(0, ran);
            Assert.False(scheduler.InHand);

            // Drop does the same without being waited for.
            scheduler.NoteEdit(_ => { ran++; return Task.CompletedTask; });
            scheduler.Drop();
            Assert.False(scheduler.InHand);
            await scheduler.SettledAsync();
            Assert.Equal(0, ran);
        });

    [Fact]
    public Task stopping_a_check_in_flight_completes_only_when_the_check_has_ended() =>
        HeadlessShell.RunAsync(async () =>
        {
            var scheduler = new EditCheckScheduler { Delay = Short };
            var started = new TaskCompletionSource();
            var ended = false;

            scheduler.NoteEdit(async stop =>
            {
                started.SetResult();
                try { await UntilStopped(stop); }
                finally
                {
                    await Task.Delay(Short);
                    ended = true;
                }
            });
            await started.Task;

            var stopping = scheduler.StopAsync();
            Assert.False(scheduler.InHand);
            Assert.False(ended);
            await stopping;

            Assert.True(ended);
        });

    [Fact]
    public Task a_check_that_throws_is_told_to_faulted_and_the_scheduler_goes_on_working() =>
        HeadlessShell.RunAsync(async () =>
        {
            var scheduler = new EditCheckScheduler { Delay = Short };
            var faults = new List<Exception>();
            scheduler.Faulted += faults.Add;
            var ran = 0;

            scheduler.NoteEdit(_ => throw new InvalidOperationException("the check broke"));
            await scheduler.SettledAsync();

            var fault = Assert.Single(faults);
            Assert.IsType<InvalidOperationException>(fault);
            Assert.Equal("the check broke", fault.Message);
            Assert.False(scheduler.InHand);
            // The failed work did not fault the task a command waits on.
            Assert.True(scheduler.StopAsync().IsCompletedSuccessfully);

            scheduler.NoteEdit(_ => { ran++; return Task.CompletedTask; });
            await scheduler.SettledAsync();
            Assert.Equal(1, ran);
            Assert.Single(faults);
        });

    [Theory]
    [InlineData(0)]
    [InlineData(-1)]
    public void a_quiet_period_of_nothing_or_less_is_refused(int milliseconds)
    {
        var scheduler = new EditCheckScheduler();

        var refused = Assert.Throws<ArgumentOutOfRangeException>(
            () => scheduler.Delay = TimeSpan.FromMilliseconds(milliseconds));

        Assert.Contains("quiet period", refused.Message);
        Assert.Equal(EditCheckScheduler.DefaultDelay, scheduler.Delay);
        Assert.Equal(TimeSpan.FromMilliseconds(400), EditCheckScheduler.DefaultDelay);
    }
}
