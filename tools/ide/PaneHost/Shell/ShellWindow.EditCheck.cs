// The check that runs while the author types (ADR-258 D5 and D6; ADR-411's AC-12 round 1,
// correction C-3). A short pause after an edit to any of the story's source files checks the
// story as the editor holds it, saved or not (ADR-416 D2), and shows what the check found the way any check does: the Problems list and its
// count on the strip, the editor's underlines, the Index and the pill.
//
// WHAT IT DOES NOT DO. It never opens the report group (David, 2026-12-10: "yes, keep it
// closed and update the count"): a group that is folded stays folded with the new count on
// its Problems tab, and one that is open stays on the tab the author has. It writes nothing
// to the Build tab and shows no "check…" while it runs, since it runs at every pause; its
// one line goes to the shell log.
//
// IT GIVES WAY TO EVERY COMMAND. It does not hold the one-command-at-a-time guard, so a
// build, check or test run asked for while it waits or runs is never refused because of it:
// each command stops it first (StopEditCheckAsync) and then runs alone. While a command
// runs, an edit's check waits for the command to end. A check that an edit or a command
// overtook shows nothing.
//
// Public interface (internal, the route tests' seam): EditCheckDelay, EditCheckInHand,
// EditCheckSettledAsync.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia.Threading;
using PaneHost.Hosting;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    /// <summary>The quiet period and the one wait or check in hand.</summary>
    private readonly EditCheckScheduler _editCheck = new();

    /// <summary>The pause after the last edit before the story is checked. The route tests shorten it.</summary>
    internal TimeSpan EditCheckDelay
    {
        get => _editCheck.Delay;
        set => _editCheck.Delay = value;
    }

    /// <summary>True while an edit's check is waiting for its pause or running.</summary>
    internal bool EditCheckInHand => _editCheck.InHand;

    /// <summary>Waits until no edit's check is waiting or running.</summary>
    internal Task EditCheckSettledAsync() => _editCheck.SettledAsync();

    /// <summary>Sends a failure of the check while typing to the shell log, where its other line goes.</summary>
    private void WireEditCheck() =>
        _editCheck.Faulted += ex => _log.Line($"check while typing: failed — {ex.GetType().Name}: {ex.Message}");

    /// <summary>
    /// Notes an edit to an open document. An edit to one of the story's source files starts
    /// the pause its check waits for, in place of any wait or check an earlier edit left; an
    /// edit to any other file starts nothing.
    /// </summary>
    /// <param name="document">The document whose text just changed.</param>
    private void NoteEditForCheck(OpenDocument document)
    {
        if (_project is not { } project) return;
        if (Path.GetExtension(document.Path) is not (".story" or ".chord")) return;
        try
        {
            if (!FilesOf(project).Holds(document.Path)) return;
        }
        catch (Exception ex) when (ex is IOException or UnauthorizedAccessException)
        {
            // The folder cannot be walked. This is a keystroke, so nothing is thrown here:
            // the check this starts walks it again and says in the log why it could not run.
        }
        _editCheck.NoteEdit(stop => CheckWhileTypingAsync(project, stop));
    }

    /// <summary>
    /// Stops the check while typing, waiting or running, so the command about to start runs
    /// alone. Every toolchain command calls it before it takes the one-command-at-a-time guard.
    /// </summary>
    /// <returns>A task that completes when no edit's check is running; already complete when none was.</returns>
    private Task StopEditCheckAsync() => _editCheck.StopAsync();

    /// <summary>
    /// Checks the story as the editor holds it after a pause in typing and shows what it found, without
    /// opening the report group or writing to the Build tab. Shows nothing when
    /// <paramref name="stop"/> fired while it ran, or when the story was left.
    /// </summary>
    /// <param name="project">The story that was open when the edit was made.</param>
    /// <param name="stop">Fired by a newer edit, a command, or the story being left.</param>
    /// <exception cref="OperationCanceledException"><paramref name="stop"/> fired; the scheduler takes it.</exception>
    private async Task CheckWhileTypingAsync(StoryProject project, CancellationToken stop)
    {
        // A command has the toolchain. Its own check, if it makes one, reads the saved file
        // or the buffer as it was, so this edit still needs its check once the command ends.
        while (_running) await Task.Delay(_editCheck.Delay, stop);

        if (_project != project) return;
        if (HostServices.Current.ToolchainShim is not { } shim) return;

        ComposeCheck.Result result;
        try
        {
            result = await ComposeCheck.RunAsync(HostServices.Current, shim, Array.Empty<string>(), project.StoryFile,
                FilesOf(project).Read(),
                line => Dispatcher.UIThread.Post(() => _log.Line($"check while typing: {line}")), stop);
        }
        catch (Exception ex) when (ex is InvalidOperationException or IOException or UnauthorizedAccessException
                                       or System.ComponentModel.Win32Exception)
        {
            // Nothing is changed: Problems keeps the last check that did run.
            _log.Line($"check while typing: could not run — {ex.GetType().Name}: {ex.Message}");
            return;
        }

        // The process can end in the moment an edit or a command stops it. What it found
        // then describes text that is gone, or belongs to a command that checks for itself.
        if (stop.IsCancellationRequested || _project != project) return;

        var shown = ShowCheck(project, result);
        _log.Line($"check while typing: {shown.Summary}");
    }
}
