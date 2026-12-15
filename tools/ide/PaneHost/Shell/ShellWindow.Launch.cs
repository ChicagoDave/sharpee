// The shell's half of the launch gate (parity row 11, GH #479): the real actions LaunchGate
// runs through — the landing page as a dialog over this window, the folder dialog, the
// story scaffold, the open path every story takes, a notice, and closing the app — and the
// boot log's account of what the landing page offers.
//
// Public interface: none beyond ShellWindow; RunLaunchGateAsync is called by startup.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia.Automation;
using Avalonia.Controls;
using Avalonia.Platform.Storage;
using Avalonia.VisualTree;
using PaneHost.Hosting;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    /// <summary>This window's launch gate, or null when the launch opened a story directly.</summary>
    private LaunchGate? _launchGate;

    /// <summary>The launch gate, for the route tests to reach the landing page that is up.</summary>
    internal LaunchGate? LaunchGate => _launchGate;

    /// <summary>The stories the landing page offers now, from what the shell remembers.</summary>
    private static IReadOnlyList<string> LandingEntries() =>
        LandingRecents.Entries(ShellState.Recent, ShellState.LastStoryFile);

    /// <summary>
    /// Holds the author at the landing page until a story is open or they close the app.
    /// Internal so the route tests can run the gate on a window built without startup.
    /// </summary>
    /// <returns>A task that completes when the gate has finished.</returns>
    internal async Task RunLaunchGateAsync()
    {
        _launchGate = new LaunchGate(new LaunchGate.Actions(
            Present: page =>
            {
                _log.Line(DescribeLandingPage(page));
                return page.AskAsync(this);
            },
            ChooseFolder: async () =>
            {
                var picked = await StorageProvider.OpenFolderPickerAsync(new FolderPickerOpenOptions
                {
                    Title = "Open a Chord project",
                    AllowMultiple = false,
                });
                return picked.Count > 0 ? picked[0].TryGetLocalPath() : null;
            },
            CreateStory: CreateStoryProjectAsync,
            OpenProject: OpenProjectAsync,
            Notify: (heading, text) => ShowNotice(heading, text),
            Quit: Close));
        try
        {
            await _launchGate.RunAsync(LandingEntries);
            _log.Line($"landing page: gate finished — {(_project is { } open ? "opened " + open.Id : "no story open")}");
        }
        catch (Exception ex)
        {
            // The window stays up with its menus, which still open a story.
            _log.Line($"landing page: FAILED with {ex.GetType().Name}: {ex.Message}");
        }
    }

    /// <summary>
    /// Logs what the landing page would offer at this moment, read from the real page built
    /// over the real remembered stories. The exit-state run names its story and never stops
    /// at the gate, so this is how that run's log carries the page.
    /// </summary>
    private void ReportLandingPage() => _log.Line(DescribeLandingPage(new LandingPage(LandingEntries())));

    /// <summary>
    /// Logs Create Story end to end for the exit-state run: the location the sheet would
    /// propose for a title under the real Documents root, then a real scaffold of that
    /// title under a scratch root beside the boot log, with the files it wrote. Nothing is
    /// written into the author's Documents.
    /// </summary>
    private void ReportCreateStory()
    {
        const string title = "The Probe: Part 1";
        _log.Line($"create story: “{title}” defaults to {HomePath.Abbreviate(StoryHome.ProjectDirectory(title, StoriesFolderPreference.Folder))}");

        var scratchRoot = Path.Combine(RepoPaths.DevOut, "create-story-home");
        try
        {
            // The run's own scratch from last time; a second scaffold into it would be refused as occupied.
            if (Directory.Exists(scratchRoot)) Directory.Delete(scratchRoot, recursive: true);
            var project = StoryScaffold.CreateAt(StoryHome.ProjectDirectory(title, scratchRoot), title);
            var written = Directory.EnumerateFileSystemEntries(project.Folder)
                .Select(Path.GetFileName).OrderBy(name => name, StringComparer.Ordinal);
            _log.Line($"create story: scaffolded into the scratch home {project.Folder} — {string.Join(", ", written)}; "
                      + $"template from {RepoPaths.StoryTemplates}");
        }
        catch (Exception error) when (error is StoryAlreadyExistsException or StoryDirectoryNotEmptyException
                                          or StoryTemplateMissingException or IOException or UnauthorizedAccessException)
        {
            _log.Line($"create story: FAILED — {error.Message}");
        }
    }

    /// <summary>One line naming a landing page's heading, rows and buttons, read from its controls.</summary>
    private static string DescribeLandingPage(LandingPage page)
    {
        // A page not yet shown has no visual tree; its logical tree holds the same buttons.
        var buttons = Avalonia.LogicalTree.LogicalExtensions.GetLogicalDescendants(page).OfType<Button>().ToList();
        var rows = buttons
            .Where(b => (AutomationProperties.GetAutomationId(b) ?? "").StartsWith("landing.recent.", StringComparison.Ordinal))
            .Select(b => AutomationProperties.GetName(b))
            .ToList();
        var actions = buttons
            .Where(b => b.Content is string)
            .Select(b => (string)b.Content!)
            .ToList();
        return $"landing page: {AppIdentity.ProductName} — {page.Heading} ({rows.Count}"
               + (rows.Count > 0 ? ": " + string.Join(", ", rows) : "")
               + $"); buttons: {string.Join(", ", actions)}";
    }
}
