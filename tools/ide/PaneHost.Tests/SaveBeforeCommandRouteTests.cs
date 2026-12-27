// Every command that reads the story from disk saves every unsaved file first (issue 949;
// ADR-416 D3): a build, a test run, a lock step, a publish and the `--app-exit-state` probe's
// build (criterion 8), none of which starts when a file cannot be saved (criterion 11); and a
// check, which saves nothing.
//
// STUB JUSTIFICATION (rule 13a): the pane door is RecordingPaneDoor, scaffolding for
// LoopbackPaneDoor and the web engine; the Testing page's two requests are posted as the page
// posts them. The process runner is RecordingHost, which reads the files as they are on disk
// and then hands every call to the real runner, so the vendored toolchain
// (SHARPEE_IDE_TOOLCHAIN) runs every command for real on a scratch copy of
// test-stories/stationer.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using Avalonia.Threading;
using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class SaveBeforeCommandRouteTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "save-first-" + Guid.NewGuid().ToString("N"));

    public SaveBeforeCommandRouteTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    /// <summary>One process the window started, and what each of the three files held on disk at that moment.</summary>
    private sealed record Run(string Command, string[] Disk);

    /// <summary>The real host, noting the disk at the start of every process.</summary>
    private sealed class RecordingHost(IHostServices inner) : IHostServices
    {
        public List<Run> Runs { get; } = new();
        public string[] Files { get; set; } = Array.Empty<string>();

        public bool IsNative => inner.IsNative;
        public string Describe() => inner.Describe();
        public string? DocumentsDirectory => inner.DocumentsDirectory;
        public string? ToolchainShim => inner.ToolchainShim;
        public string ToolchainTier => inner.ToolchainTier;
        public string? ToolchainNode => inner.ToolchainNode;
        public System.Diagnostics.ProcessStartInfo StartInfo(string executable, IReadOnlyList<string> arguments) =>
            inner.StartInfo(executable, arguments);
        public string ReadAllText(string path) => inner.ReadAllText(path);
        public void WriteAllText(string path, string contents) => inner.WriteAllText(path, contents);

        public Task<int> RunAsync(string executable, IReadOnlyList<string> arguments, string? workingDirectory,
            Action<string> onStdoutLine, Action<string> onStderrLine, CancellationToken cancellation)
        {
            Runs.Add(new Run(arguments[0], Files.Select(File.ReadAllText).ToArray()));
            return inner.RunAsync(executable, arguments, workingDirectory, onStdoutLine, onStderrLine, cancellation);
        }
    }

    /// <summary>The window with the stationer built and open, its three files edited and unsaved.</summary>
    private sealed class Scene
    {
        public required ShellWindow Window { get; init; }
        public required RecordingPaneDoor Door { get; init; }
        public required RecordingHost Host { get; init; }
        public required StoryProject Project { get; init; }
        public required string[] Files { get; init; }

        /// <summary>Each file's text in the editor, as typed.</summary>
        public required string[] Typed { get; init; }

        /// <summary>The disk as it was before the typing.</summary>
        public required string[] Saved { get; init; }

        public string[] Disk() => Files.Select(File.ReadAllText).ToArray();
    }

    private Task With(Func<Scene, Task> body) => HeadlessShell.RunAsync(async () =>
    {
        var previous = HostServices.Current;
        var host = new RecordingHost(new NativeHostServices(CapabilityPaths.ToolchainRoot));
        HostServices.Current = host;
        try
        {
            var door = new RecordingPaneDoor();
            var window = new ShellWindow(door, Path.Combine(_scratch, "app-data"), runStartup: false);
            window.Show();
            window.UpdateLayout();
            window.EditCheckDelay = TimeSpan.FromMinutes(10);
            var project = StationerCopy.Into(_scratch);
            await window.OpenProjectAsync(project);
            Assert.True(project.IsBuilt, "the open's build failed:\n" + window.BuildLog.Text);

            var files = new[]
            {
                Path.GetFullPath(project.StoryFile),
                Path.GetFullPath(Path.Combine(project.Folder, "back-shelf.chord")),
                Path.GetFullPath(Path.Combine(project.Folder, "stockroom", "ledger.chord")),
            };
            var saved = files.Select(File.ReadAllText).ToArray();
            foreach (var file in files)
            {
                await window.OpenAsync(file);
                var document = window.Editor.Document;
                document.Text = document.Text.TrimEnd() + "\n\n## typed and not saved\n\n";
            }
            var scene = new Scene
            {
                Window = window,
                Door = door,
                Host = host,
                Project = project,
                Files = files,
                Typed = files.Select(file => window.CurrentText(file)!).ToArray(),
                Saved = saved,
            };
            Assert.All(files, file => Assert.True(window.HasUnsavedChanges(file)));
            host.Files = files;
            host.Runs.Clear();
            try { await body(scene); }
            finally { window.Close(); }
        }
        finally { HostServices.Current = previous; }
    });

    private static async Task Until(Func<bool> met, string what)
    {
        var waited = System.Diagnostics.Stopwatch.StartNew();
        while (!met())
        {
            Assert.True(waited.Elapsed < TimeSpan.FromMinutes(2), "timed out waiting for " + what);
            await Task.Delay(20);
            await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
        }
    }

    private static bool Ran(Scene scene, string call) =>
        scene.Door.Scripts.Any(run => run.Script.Contains(call, StringComparison.Ordinal));

    /// <summary>Starts one command as the author or the page does, and waits for it to end.</summary>
    /// <returns>The first argument of the process the command is for.</returns>
    private async Task<string> Start(Scene scene, string command)
    {
        switch (command)
        {
            case "build":
                await scene.Window.BuildAsync();
                return "build";
            case "test run":
                scene.Door.Post(scene.Window.TestingWeb, "testingSurface", "{\"run\":true}", scene.Door.Opened[^1].LoadId);
                await Until(() => Ran(scene, "runExit("), "the test run to end");
                return "test";
            case "lock step":
                scene.Door.Post(scene.Window.TestingWeb, "testingSurface", "{\"lock\":{\"args\":[\"claim\"]}}",
                    scene.Door.Opened[^1].LoadId);
                await Until(() => Ran(scene, "lockResult("), "the lock step to answer");
                return "claim";
            case "publish":
                await scene.Window.PublishToAsync(Path.Combine(_scratch, "stationer.zip"));
                return "publish";
            case "probe build":
                await scene.Window.RunToolchainAsync("build", new[] { "build", scene.Project.StoryFile }, scene.Project.Folder);
                return "build";
            default:
                throw new ArgumentOutOfRangeException(nameof(command), command, "not a command");
        }
    }

    [Theory]
    [InlineData("build")]
    [InlineData("test run")]
    [InlineData("lock step")]
    [InlineData("publish")]
    [InlineData("probe build")]
    public Task every_unsaved_file_is_on_disk_when_the_commands_process_starts(string command) => With(async scene =>
    {
        var process = await Start(scene, command);

        Assert.Contains(scene.Host.Runs, run => run.Command == process);
        // Every process the command started, the build's check among them, found the typed text.
        Assert.All(scene.Host.Runs, run => Assert.Equal(scene.Typed, run.Disk));
        Assert.All(scene.Files, file => Assert.False(scene.Window.HasUnsavedChanges(file), $"{file} is still unsaved"));
    });

    [Theory]
    [InlineData("build", "build")]
    [InlineData("test run", "test run")]
    [InlineData("lock step", "lock")]
    [InlineData("publish", "publish")]
    [InlineData("probe build", "build")]
    public Task a_file_that_cannot_be_saved_stops_the_command_and_is_named(string command, string said) => With(async scene =>
    {
        // A folder stands where the file was, so nothing can be written there, whoever runs.
        var shelf = scene.Files[1];
        File.Delete(shelf);
        Directory.CreateDirectory(shelf);
        scene.Host.Files = new[] { scene.Files[0], scene.Files[2] };

        await Start(scene, command);

        Assert.Empty(scene.Host.Runs);
        Assert.Contains($"{said}: back-shelf.chord could not be saved", scene.Window.BuildLog.Text);
        Assert.Contains($"so {said} did not start.", scene.Window.BuildLog.Text);
        // The others are saved and stay saved; the one that could not be keeps its text.
        Assert.Equal(scene.Typed[0], File.ReadAllText(scene.Files[0]));
        Assert.Equal(scene.Typed[2], File.ReadAllText(scene.Files[2]));
        Assert.True(scene.Window.HasUnsavedChanges(shelf));
        Assert.Equal(scene.Typed[1], scene.Window.CurrentText(shelf));
    });

    [Fact]
    public Task a_file_an_import_created_is_written_folder_and_all_before_a_build() => With(async scene =>
    {
        await scene.Window.OpenAsync(scene.Files[0]);
        scene.Window.Editor.CaretOffset = scene.Window.Editor.Document.Text.IndexOf("import ", StringComparison.Ordinal);
        var fragment = (await scene.Window.NewImportNamedAsync("regions/loft"))!;
        Assert.False(Directory.Exists(Path.GetDirectoryName(fragment)));
        // Read at each process's start: a file not yet on disk would fail the read.
        scene.Host.Files = new[] { fragment };

        await scene.Window.BuildAsync();

        Assert.Contains(scene.Host.Runs, run => run.Command == "build");
        Assert.All(scene.Host.Runs, run => Assert.Equal(string.Empty, Assert.Single(run.Disk)));
        Assert.False(scene.Window.HasUnsavedChanges(fragment));
    });

    [Fact]
    public Task a_check_saves_nothing() => With(async scene =>
    {
        await scene.Window.ComposeAsync();

        Assert.Contains(scene.Host.Runs, run => run.Command == "compose");
        Assert.Equal(scene.Saved, scene.Disk());
        Assert.All(scene.Files, file => Assert.True(scene.Window.HasUnsavedChanges(file)));
    });
}
