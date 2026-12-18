// The harness's own promise (issue 958): a window a test body leaves open is closed when the
// body ends, whether the body passed or threw, so no later test's font or theme change is
// followed by windows nobody is looking at. A closed ShellWindow no longer follows the font.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using Avalonia.Controls;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class HeadlessShellTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "harness-" + Guid.NewGuid().ToString("N"));

    public HeadlessShellTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    private ShellWindow Shell() =>
        new(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);

    [Fact]
    public async Task a_window_a_body_leaves_open_is_closed_when_the_body_ends()
    {
        ShellWindow? shell = null;
        Window? plain = null;
        var closed = new List<string>();
        await HeadlessShell.RunAsync(() =>
        {
            Assert.Equal(0, HeadlessShell.OpenWindowCount);
            shell = Shell();
            shell.Closed += (_, _) => closed.Add("shell");
            shell.Show();
            plain = new Window();
            plain.Closed += (_, _) => closed.Add("plain");
            plain.Show();
            Assert.Equal(2, HeadlessShell.OpenWindowCount);
            Assert.True(shell.IsVisible);
            return Task.CompletedTask;
        });

        // The latest window first.
        Assert.Equal(new[] { "plain", "shell" }, closed);
        await HeadlessShell.RunAsync(() =>
        {
            Assert.Equal(0, HeadlessShell.OpenWindowCount);
            Assert.False(shell!.IsVisible);
            Assert.False(plain!.IsVisible);
            return Task.CompletedTask;
        });
    }

    [Fact]
    public async Task a_window_is_closed_when_the_body_throws_and_the_failure_still_reaches_the_test()
    {
        var closed = false;
        var thrown = await Assert.ThrowsAsync<InvalidOperationException>(() => HeadlessShell.RunAsync(() =>
        {
            var window = Shell();
            window.Closed += (_, _) => closed = true;
            window.Show();
            throw new InvalidOperationException("the body failed");
        }));

        Assert.Equal("the body failed", thrown.Message);
        Assert.True(closed, "the window was left open");
        await HeadlessShell.RunAsync(() =>
        {
            Assert.Equal(0, HeadlessShell.OpenWindowCount);
            return Task.CompletedTask;
        });
    }

    [Fact]
    public async Task a_window_the_body_closed_itself_is_not_closed_again()
    {
        var closes = 0;
        await HeadlessShell.RunAsync(() =>
        {
            var window = Shell();
            window.Closed += (_, _) => closes++;
            window.Show();
            window.Close();
            Assert.Equal(0, HeadlessShell.OpenWindowCount);
            return Task.CompletedTask;
        });

        Assert.Equal(1, closes);
    }

    [Fact]
    public async Task a_closed_window_no_longer_follows_the_font()
    {
        ShellWindow? left = null;
        await HeadlessShell.RunAsync(() =>
        {
            left = Shell();
            left.Show();
            return Task.CompletedTask;
        });

        await HeadlessShell.RunAsync(() =>
        {
            var (family, scale) = (FontPreference.Family, FontPreference.Scale);
            var open = Shell();
            open.Show();
            try
            {
                var before = left!.Editor.FontSize;
                FontPreference.Scale = scale == FontScale.Sm ? FontScale.Md : FontScale.Sm;

                // The window still open took the new size; the one the harness closed did not.
                Assert.Equal(FontPreference.PanelSize, open.Editor.FontSize);
                Assert.NotEqual(before, open.Editor.FontSize);
                Assert.Equal(before, left.Editor.FontSize);
            }
            finally
            {
                FontPreference.Family = family;
                FontPreference.Scale = scale;
            }
            return Task.CompletedTask;
        });
    }
}
