// The window's half of the Publish tab (parity row 42): Build ▸ Publish… and the tab's own
// button bring the tab forward and ask where the zip goes; the run streams into the tab; the
// artifact is offered with Reveal.
//
// THE MACOS HEAD'S FLOW (SharpeeIDE/AppDelegate.swift publishStory): show the tab, a save
// sheet titled "Publish Story" with the prompt "Publish", the message "Choose where to write
// the distributable zip." and "<story>.zip" filled in, then the run. The run has its own
// controller and does not wait on, or block, a build: the macOS head's PublishController owns
// its own runner for the same reason.
//
// Public interface (internal, the route tests' seam): PublishAsync, PublishToAsync,
// LastPublishResult.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia.Platform.Storage;
using PaneHost.Hosting;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    private PublishController? _publisher;

    /// <summary>The last run's result, or null before one.</summary>
    internal PublishResult? LastPublishResult { get; private set; }

    /// <summary>Wires the tab's three buttons to the window.</summary>
    private void WirePublish()
    {
        PublishPane.PublishRequested += () => _ = PublishAsync();
        PublishPane.CancelRequested += () => _publisher?.Cancel();
        PublishPane.RevealRequested += RevealFile;
    }

    /// <summary>
    /// Build ▸ Publish…: brings the tab forward, asks where the zip goes, then publishes there.
    /// Dismissing the dialog publishes nothing.
    /// </summary>
    internal async Task PublishAsync()
    {
        if (_project is not { } project) { Report("publish: nothing is open."); return; }
        RightTabs.ActiveIndex = (int)RightTab.Publish;
        await ShowRightTabAsync(RightTab.Publish);

        var picked = await StorageProvider.SaveFilePickerAsync(new FilePickerSaveOptions
        {
            Title = "Publish Story — choose where to write the distributable zip.",
            SuggestedFileName = Path.GetFileNameWithoutExtension(project.StoryFile) + ".zip",
            DefaultExtension = "zip",
            FileTypeChoices = new[] { new FilePickerFileType("Zip archive") { Patterns = new[] { "*.zip" } } },
            ShowOverwritePrompt = true,
        });
        if (picked?.TryGetLocalPath() is not { } destination) return;
        await PublishToAsync(destination);
    }

    /// <summary>
    /// Publishes the open story to <paramref name="destination"/> through the vendored
    /// toolchain, streaming into the tab, and offers the artifact when it is really there.
    /// </summary>
    /// <param name="destination">Where the zip goes.</param>
    /// <returns>The result, or null when nothing was started (no story, no toolchain, a run already going, a file that could not be saved).</returns>
    internal async Task<PublishResult?> PublishToAsync(string destination)
    {
        if (_project is not { } project) { Report("publish: nothing is open."); return null; }
        var shim = HostServices.Current.ToolchainShim;
        if (shim is null)
        {
            PublishPane.Begin();
            PublishPane.Append("publish: this build carries no toolchain, so it cannot run `sharpee`.");
            PublishPane.Finish(false, null);
            return null;
        }

        _publisher ??= new PublishController(HostServices.Current);
        if (_publisher.IsPublishing) return null;

        // Publishing reads the story from disk (ADR-416 D3).
        if (await SaveAllBeforeCommandAsync("publish") is { } unsaved)
        {
            PublishPane.Begin();
            PublishPane.Append(unsaved);
            PublishPane.Finish(false, null);
            return null;
        }
        // Another publish may have started while the saves were told to the panes.
        if (_publisher.IsPublishing) return null;

        PublishPane.Begin();
        PublishPane.Append($"$ sharpee {string.Join(' ', PublishController.Arguments(project.StoryFile, destination, PublishPane.IncludeMenu))}");
        var result = await _publisher.PublishAsync(shim, project.StoryFile, destination, PublishPane.IncludeMenu,
            line => Avalonia.Threading.Dispatcher.UIThread.Post(() => PublishPane.Append(line)));
        // The last lines are posted to the UI thread as they arrive; let them land before the verdict.
        await Avalonia.Threading.Dispatcher.UIThread.InvokeAsync(() => { }, Avalonia.Threading.DispatcherPriority.Background);
        PublishPane.Finish(result.Succeeded, result.Zip);
        LastPublishResult = result;
        _log.Line($"publish: exit {result.ExitCode}, succeeded={result.Succeeded}, zip={result.Zip ?? "<none>"}");
        return result;
    }

    /// <summary>Shows a file selected in the platform's file manager.</summary>
    /// <param name="path">The file.</param>
    private void RevealFile(string path)
    {
        // Every failure is reported in the window, whatever its type: this runs from a
        // button's handler, where an escaped exception would take the app down.
        try
        {
            var failure = RunReveal(FileReveal.Commands(FileReveal.Current, path),
                TimeSpan.FromMilliseconds(FileReveal.AnswerWaitMilliseconds));
            if (failure is not null) Report($"reveal failed: {failure}");
        }
        catch (Exception ex)
        {
            Report($"reveal failed: {ex.GetType().Name}: {ex.Message}");
        }
    }

    /// <summary>
    /// Tries each reveal command in order and stops at the first that takes, as its
    /// <see cref="RevealAnswer"/> defines taking. A command that must exit 0 and has not
    /// answered when the wait ends is stopped before the next is tried, so it cannot act
    /// after the fallback already has.
    /// </summary>
    /// <param name="commands">The commands, first choice first.</param>
    /// <param name="answerWait">How long a command that answers by exit code is waited on.</param>
    /// <returns>Null when one took; otherwise why the last one did not.</returns>
    internal static string? RunReveal(IReadOnlyList<RevealCommand> commands, TimeSpan answerWait)
    {
        string? failure = "no reveal command for this platform";
        foreach (var command in commands)
        {
            try
            {
                var answers = command.Answer != RevealAnswer.StartedIsEnough;
                var start = new System.Diagnostics.ProcessStartInfo(command.Program) { UseShellExecute = false };
                if (command.RawArguments is { } raw) start.Arguments = raw;
                else foreach (var argument in command.Arguments) start.ArgumentList.Add(argument);

                using var process = System.Diagnostics.Process.Start(start);
                if (process is null) { failure = $"{command.Program} did not start"; continue; }
                if (!answers) return null;

                if (process.WaitForExit(answerWait))
                {
                    if (process.ExitCode == 0) return null;
                    failure = $"{command.Program} exited {process.ExitCode}";
                    continue;
                }

                // Still running when the wait ended.
                if (command.Answer == RevealAnswer.MustNotFail) return null;
                try { process.Kill(entireProcessTree: true); } catch (InvalidOperationException) { /* it exited in between */ }
                failure = $"{command.Program} did not answer in {answerWait.TotalSeconds:0.#} second(s)";
            }
            catch (Exception ex) when (ex is System.ComponentModel.Win32Exception or InvalidOperationException or IOException)
            {
                failure = $"{command.Program}: {ex.GetType().Name}: {ex.Message}";
            }
        }
        return failure;
    }

    /// <summary>
    /// The `--app-exit-state` probe for parity row 42: publishes the open story to a zip
    /// beside the run's own output (never into the author's folder) through the same method
    /// the dialog calls, and logs the tab's verdict and the artifact on disk.
    /// </summary>
    private async Task ProbePublishAsync(StoryProject project)
    {
        var destination = Path.Combine(RepoPaths.DevOut, project.Id + "-exit-state.zip");
        try { File.Delete(destination); } catch (IOException) { /* a stale zip would make the check vacuous; it is gone or absent */ }

        RightTabs.ActiveIndex = (int)RightTab.Publish;
        await ShowRightTabAsync(RightTab.Publish);
        var result = await PublishToAsync(destination);
        var size = File.Exists(destination) ? new FileInfo(destination).Length : 0;
        _log.Line($"  publish: tab shown={PublishPane.IsVisible}, exit {result?.ExitCode.ToString() ?? "<not started>"}, "
                  + $"succeeded={result?.Succeeded}, artifact {(size > 0 ? $"{Path.GetFileName(destination)} {size} bytes" : "MISSING")}, "
                  + $"result line “{PublishPane.ResultText}”, reveal offered={PublishPane.CanReveal}, "
                  + $"{PublishPane.Output.Split('\n').Length - 1} output line(s)");
    }
}
