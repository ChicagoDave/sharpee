// Tests for the lock step's deadline (T-3, GH #782): a `sharpee claim` that never answers is
// killed at the limit and handed back as an error naming the timeout; the author's own cancel
// is still reported as a cancel; a step that answers is handed back whole.
//
// STUB JUSTIFICATION (rule 13a): the hung step is `/bin/sleep`, a real process standing in for
// a hung `sharpee claim`, spawned through the real NativeHostServices. The hang does not
// reproduce on the real CLI today (lodge with `put`, 2026-11-28), and what is under test is
// the host's deadline, not the claim walk. The real CLI on the host's spawn path is covered by
// the toolchain-gated HostCapabilityTests. On Windows, which has no `/bin`, the stand-ins are
// the same three shapes run by `node` (RepoPaths.Node): one process that writes its pid and
// waits, one that waits, one that prints a line.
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

    /// <summary>A real process that writes its own pid to <paramref name="pidFile"/> and then waits 30 s.</summary>
    private static (string Executable, string[] Arguments) HungStepWritingItsPid(string pidFile) =>
        OperatingSystem.IsWindows()
            ? (RepoPaths.Node, new[]
            {
                "-e", "require('fs').writeFileSync(process.argv[1], String(process.pid)); setTimeout(() => {}, 30000);",
                pidFile,
            })
            : ("/bin/sh", new[] { "-c", $"echo $$ > '{pidFile}'; exec sleep 30" });

    /// <summary>A real process that waits 30 s and prints nothing.</summary>
    private static (string Executable, string[] Arguments) HungStep() =>
        OperatingSystem.IsWindows()
            ? (RepoPaths.Node, new[] { "-e", "setTimeout(() => {}, 30000);" })
            : ("/bin/sleep", new[] { "30" });

    /// <summary>A real process that prints <paramref name="line"/> and exits.</summary>
    private static (string Executable, string[] Arguments) StepThatPrints(string line) =>
        OperatingSystem.IsWindows()
            ? (RepoPaths.Node, new[] { "-e", "console.log(process.argv[1]);", line })
            : ("/bin/echo", new[] { line });

    [Fact]
    public async Task AStepThatNeverAnswersIsKilledAtTheLimitAndNamed()
    {
        var limit = TimeSpan.FromSeconds(1);
        var pidFile = Path.Combine(Path.GetTempPath(), "lockstep-" + Guid.NewGuid().ToString("N") + ".pid");
        var (executable, arguments) = HungStepWritingItsPid(pidFile);
        var clock = Stopwatch.StartNew();

        var result = await LockStep.RunAsync(Host, executable, arguments, Path.GetTempPath(),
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

        var (executable, arguments) = HungStep();

        var result = await LockStep.RunAsync(Host, executable, arguments, Path.GetTempPath(),
            _ => { }, cancel.Token, TimeSpan.FromSeconds(20));

        Assert.Equal("error", Kind(result));
        Assert.Equal("The lock was cancelled.", Message(result));
    }

    [Fact]
    public async Task AStepThatAnswersIsHandedBackWhole()
    {
        var (executable, arguments) = StepThatPrints("{\"kind\":\"offer\"}");

        var result = await LockStep.RunAsync(Host, executable, arguments,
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
