// Tests for the lock step's deadline (T-3, GH #782): a `sharpee claim` that never answers is
// killed at the limit and handed back as an error naming the timeout; the author's own cancel
// is still reported as a cancel; a step that answers is handed back whole.
//
// STUB JUSTIFICATION (rule 13a): the hung step is `/bin/sleep`, a real process standing in for
// a hung `sharpee claim`, spawned through the real NativeHostServices. The hang does not
// reproduce on the real CLI today (lodge with `put`, 2026-11-28), and what is under test is
// the host's deadline, not the claim walk. The real CLI on the host's spawn path is covered by
// the toolchain-gated HostCapabilityTests.
//
// Public interface: xunit test classes, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Diagnostics;
using System.Text.Json;
using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

public sealed class LockStepTests
{
    private static readonly NativeHostServices Host = new(null);

    private static string Kind(string json) =>
        JsonDocument.Parse(json).RootElement.GetProperty("kind").GetString() ?? "";

    private static string Message(string json) =>
        JsonDocument.Parse(json).RootElement.GetProperty("message").GetString() ?? "";

    [Fact]
    public async Task AStepThatNeverAnswersIsKilledAtTheLimitAndNamed()
    {
        var limit = TimeSpan.FromSeconds(1);
        var pidFile = Path.Combine(Path.GetTempPath(), "lockstep-" + Guid.NewGuid().ToString("N") + ".pid");
        var clock = Stopwatch.StartNew();

        var result = await LockStep.RunAsync(Host, "/bin/sh",
            new[] { "-c", $"echo $$ > '{pidFile}'; exec sleep 30" }, Path.GetTempPath(),
            _ => { }, CancellationToken.None, limit);

        clock.Stop();
        Assert.Equal("error", Kind(result));
        Assert.Equal(LockStep.TimedOutMessage(limit), Message(result));
        Assert.True(clock.Elapsed < TimeSpan.FromSeconds(10),
            $"the step was stopped near its limit, not left to run its 30 s ({clock.Elapsed})");

        // SIGKILL is sent before the wait gives up, but reaping is the kernel's; allow it a
        // moment rather than reading a process that is already dying as alive.
        var pid = int.Parse(File.ReadAllText(pidFile).Trim());
        File.Delete(pidFile);
        var gone = false;
        for (var i = 0; i < 40 && !gone; i++)
        {
            try { using var p = Process.GetProcessById(pid); gone = p.HasExited; }
            catch (ArgumentException) { gone = true; }
            if (!gone) await Task.Delay(50);
        }
        Assert.True(gone, $"the hung step (pid {pid}) was killed, not orphaned");
    }

    [Fact]
    public async Task TheAuthorsCancelIsReportedAsACancelNotATimeout()
    {
        using var cancel = new CancellationTokenSource(TimeSpan.FromMilliseconds(300));

        var result = await LockStep.RunAsync(Host, "/bin/sleep", new[] { "30" }, Path.GetTempPath(),
            _ => { }, cancel.Token, TimeSpan.FromSeconds(20));

        Assert.Equal("error", Kind(result));
        Assert.Equal("The lock was cancelled.", Message(result));
    }

    [Fact]
    public async Task AStepThatAnswersIsHandedBackWhole()
    {
        var result = await LockStep.RunAsync(Host, "/bin/echo", new[] { "{\"kind\":\"offer\"}" },
            Path.GetTempPath(), _ => { }, CancellationToken.None, TimeSpan.FromSeconds(20));

        Assert.Equal("offer", Kind(result));
    }

    [Fact]
    public async Task ALimitThatIsNotPositiveIsRefused()
    {
        await Assert.ThrowsAsync<ArgumentOutOfRangeException>(() => LockStep.RunAsync(
            Host, "/bin/echo", new[] { "x" }, Path.GetTempPath(), _ => { }, CancellationToken.None, TimeSpan.Zero));
    }
}
