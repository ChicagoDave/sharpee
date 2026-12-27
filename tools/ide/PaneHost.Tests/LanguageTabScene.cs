// The real window with a scratch copy of the typesetter story open and its Language tab showing,
// for the tests that edit there and the tests that import a list there. It works the tab's own
// boxes and buttons, and plays the story as the editor holds it with the real `sharpee play`.
//
// Public interface: LanguageTabScene (RunAsync, Press, and what a test does to the tab).
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using Avalonia.Automation;
using Avalonia.Controls;
using Avalonia.Interactivity;
using Avalonia.Threading;
using Avalonia.VisualTree;
using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

/// <summary>The window with a typesetter open and the Language tab showing.</summary>
internal sealed class LanguageTabScene(ShellWindow window, string folder)
{
    public ShellWindow Window { get; } = window;
    public LanguageTabView Tab => Window.LanguagePane;
    public string Story { get; } = Path.Combine(folder, "typesetter.story");
    public string Lang { get; } = Path.Combine(folder, "en-us-lang.chord");
    public string StoryText => Held(Story)!;
    public string? LangText => Held(Lang);

    /// <summary>A file's text as the editor holds it, else as it is on disk; null when it is nowhere.</summary>
    private string? Held(string path) => Window.CurrentText(path) ?? (File.Exists(path) ? File.ReadAllText(path) : null);

    public async Task Drawn()
    {
        for (var i = 0; i < 3; i++)
        {
            await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
            Window.UpdateLayout();
        }
    }

    public async Task Settled()
    {
        await Drawn();
        await Window.LanguageEditsSettledAsync();
        await Drawn();
    }

    /// <summary>Searches for a phrase by its name, so that it is in view.</summary>
    public async Task<LanguageRow.PackagePhrase> Show(string name)
    {
        Tab.Search.Text = name;
        await Drawn();
        return Row(name);
    }

    public LanguageRow.PackagePhrase Row(string name) => Tab.Rows.OfType<LanguageRow.PackagePhrase>().Single(row => row.Name == name);

    public LanguageTabView.TextEditor Editor(string name, int index = 0) =>
        Tab.EditorOf(new LanguageText(Row(name).Message.Id, IsStorys: false, index)) ?? throw new InvalidOperationException($"{name} is not in view");

    public string[] Under(string name, int index = 0) =>
        Editor(name, index).Under.Children.OfType<TextBlock>().Select(line => line.Text!).ToArray();

    /// <summary>Types over a phrase's text and waits for what the package says of it.</summary>
    public async Task Type(string name, string text, int index = 0)
    {
        await Show(name);
        Editor(name, index).Box.Text = text;
        await Settled();
    }

    /// <summary>Types over a phrase's text and presses Keep.</summary>
    public async Task Keep(string name, string text, int index = 0)
    {
        await Type(name, text, index);
        Assert.True(Editor(name, index).Keep.IsVisible);
        Press(Editor(name, index).Keep);
        await Settled();
    }

    public Button? UndoButton(string name) => Tab.GetVisualDescendants().OfType<Button>()
        .SingleOrDefault(button => AutomationProperties.GetName(button) == $"Undo Override of {name}");

    public async Task UndoOverride(string name)
    {
        await Show(name);
        Press(UndoButton(name)!);
        await Settled();
    }

    public bool SaysOverridden() => Tab.GetVisualDescendants().OfType<TextBlock>().Any(block => block.Text == "overridden");

    /// <summary>One undo in the file in view, as the editor's own key does it.</summary>
    public async Task Undo()
    {
        Window.UndoInEditor();
        await Settled();
    }

    /// <summary>What a player reads when the story, as the editor holds it, is played.</summary>
    public async Task<string> Play(params string[] commands)
    {
        var copy = Directory.CreateDirectory(Path.Combine(folder, "..", "play-" + Guid.NewGuid().ToString("N"))).FullName;
        File.WriteAllText(Path.Combine(copy, "typesetter.story"), StoryText);
        if (LangText is { } lang) File.WriteAllText(Path.Combine(copy, "en-us-lang.chord"), lang);
        var host = HostServices.Current;
        using var play = System.Diagnostics.Process.Start(host.StartInfo(host.ToolchainShim!, new[] { "play", copy }))!;
        var errors = play.StandardError.ReadToEndAsync();
        var output = play.StandardOutput.ReadToEndAsync();
        foreach (var command in commands) await play.StandardInput.WriteLineAsync(command);
        play.StandardInput.Close();
        await play.WaitForExitAsync();
        Assert.True(play.ExitCode == 0, await errors);
        return (await output).ReplaceLineEndings("\n");
    }

    /// <summary>Presses a button as a click does.</summary>
    public static void Press(Button button) => button.RaiseEvent(new RoutedEventArgs(Button.ClickEvent));

    /// <summary>Opens a scratch copy of the typesetter story with the Language tab showing, and runs a test on it.</summary>
    /// <param name="scratch">A folder of the test's own; the copy is made in it, with `far.chord` beside it.</param>
    /// <param name="seed">A folder under the typesetter's `seeded`, or null for the story as it stands.</param>
    /// <param name="body">The test.</param>
    /// <param name="added">What the test adds to the end of the story file.</param>
    /// <param name="crlf">True for a story whose lines end as Windows writes them.</param>
    public static Task RunAsync(string scratch, string? seed, Func<LanguageTabScene, Task> body, string added = "", bool crlf = false) => HeadlessShell.RunAsync(async () =>
    {
        var previous = HostServices.Current;
        HostServices.Current = new NativeHostServices(CapabilityPaths.ToolchainRoot);
        try
        {
            var source = Path.Combine(RepoPaths.RepoRoot, "test-stories", "typesetter");
            if (seed is not null) source = Path.Combine(source, "seeded", seed);
            var folder = Directory.CreateDirectory(Path.Combine(scratch, "typesetter")).FullName;
            foreach (var file in Directory.GetFiles(source).Where(file => Path.GetExtension(file) is ".story" or ".chord"))
                File.Copy(file, Path.Combine(folder, Path.GetFileName(file)));
            File.WriteAllText(Path.Combine(scratch, "far.chord"), "override message taking-taken\n  Far.\nend override\n");
            var story = Path.Combine(folder, "typesetter.story");
            var text = File.ReadAllText(story) + added;
            File.WriteAllText(story, crlf ? text.Replace("\n", "\r\n") : text);

            var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(scratch, "app-data"), runStartup: false);
            window.EditCheckDelay = TimeSpan.FromMilliseconds(40);
            window.Show();
            await window.OpenProjectAsync(StoryProject.Resolve(Path.Combine(folder, "typesetter.story"))!);
            window.RightTabs.ActiveIndex = (int)ShellWindow.RightTab.Language;
            await window.ShowRightTabAsync(ShellWindow.RightTab.Language);
            var scene = new LanguageTabScene(window, folder);
            await window.OpenAsync(scene.Story);
            await scene.Settled();
            await body(scene);
        }
        finally { HostServices.Current = previous; }
    });
}
