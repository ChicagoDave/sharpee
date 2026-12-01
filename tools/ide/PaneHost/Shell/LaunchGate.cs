// The launch gate (parity row 11): show the landing page, act on what the author picked, and
// show it again when that did not end with a story open. A port of LaunchCoordinator.swift.
// The app therefore never sits on an empty window with no way forward.
//
// IT IS A LAUNCH-TIME GATE, not a window the author can summon back. Once a story is open,
// by the gate or by any other route, it is finished for the life of the window.
//
// WHAT IT MAY DO TO THE APP IS HANDED TO IT (Actions), so the flow can be driven in a test
// without a folder dialog, a scaffold run or a real quit.
//
// Public interface: LaunchGate(actions), LaunchGate.Actions, RunAsync, Finish, IsFinished, Page.
// Owner context: tools/ide — the Avalonia desktop head's shell.

namespace PaneHost.Shell;

/// <summary>Holds an author at the landing page until a story is open or the app closes.</summary>
public sealed class LaunchGate
{
    /// <summary>What the gate is allowed to do to the rest of the app.</summary>
    /// <param name="Present">Shows a landing page and returns the choice; null when it was withdrawn.</param>
    /// <param name="ChooseFolder">Open…: asks for a project folder; null when the author backed out.</param>
    /// <param name="CreateStory">
    /// Create Story: writes a new story and returns it; null when the author backed out or
    /// nothing was created, which the action reports itself.
    /// </param>
    /// <param name="OpenProject">Loads a story into the shell.</param>
    /// <param name="Notify">Shows a one-button notice (heading, text) and waits for it.</param>
    /// <param name="Quit">Closes the app.</param>
    public sealed record Actions(
        Func<LandingPage, Task<LandingPage.Choice?>> Present,
        Func<Task<string?>> ChooseFolder,
        Func<Task<StoryProject?>> CreateStory,
        Func<StoryProject, Task> OpenProject,
        Func<string, string, Task> Notify,
        Action Quit);

    private readonly Actions _actions;

    /// <summary>True once a story has been opened, or the author closed the app from the page.</summary>
    public bool IsFinished { get; private set; }

    /// <summary>The landing page on screen now, or null. Tests reach its real buttons through this.</summary>
    public LandingPage? Page { get; private set; }

    /// <summary>Builds a gate over the app's actions.</summary>
    /// <param name="actions">What the gate may do.</param>
    public LaunchGate(Actions actions) => _actions = actions ?? throw new ArgumentNullException(nameof(actions));

    /// <summary>
    /// Shows the landing page and acts on each choice, coming back to the page after every
    /// one that did not open a story, until one does or the author closes the app.
    /// </summary>
    /// <param name="entries">
    /// The stories to offer, read again each time the page is shown, so one that vanished
    /// between two showings is gone from the second.
    /// </param>
    /// <returns>A task that completes when the gate has finished.</returns>
    public async Task RunAsync(Func<IReadOnlyList<string>> entries)
    {
        ArgumentNullException.ThrowIfNull(entries);

        while (!IsFinished)
        {
            var page = new LandingPage(entries());
            Page = page;
            var choice = await _actions.Present(page);
            Page = null;

            switch (choice)
            {
                // Withdrawn: a story was opened by another route, which finished the gate,
                // or the app is going away under the page.
                case null:
                    return;

                case LandingPage.Choice.Quit:
                    IsFinished = true;
                    _actions.Quit();
                    return;

                case LandingPage.Choice.OpenRecent recent:
                    if (StoryProject.Resolve(recent.StoryFile) is { } listed) await OpenAsync(listed);
                    // The list was true when the page was built; a story can still go away
                    // between then and the click.
                    else await _actions.Notify("Project Not Found",
                        $"The story “{LandingPage.RowTitle(recent.StoryFile)}” no longer exists at:\n{recent.StoryFile}");
                    break;

                case LandingPage.Choice.Open:
                    // Backing out of the folder dialog returns to the page: no branch here.
                    if (await _actions.ChooseFolder() is { } folder)
                    {
                        if (StoryProject.Resolve(folder) is { } picked) await OpenAsync(picked);
                        else await _actions.Notify("Not a Chord Project",
                            $"“{Path.GetFileName(Path.TrimEndingDirectorySeparator(folder))}” holds no single .story file to open.");
                    }
                    break;

                case LandingPage.Choice.CreateStory:
                    if (await _actions.CreateStory() is { } created) await OpenAsync(created);
                    break;
            }
        }
    }

    /// <summary>
    /// Ends the gate because a story is open, taking the landing page down if it is up.
    /// The shell calls this from every route that opens a story, so a Finder double-click
    /// or File ▸ Open Project… while the page is up does not leave it over the open story.
    /// </summary>
    public void Finish()
    {
        IsFinished = true;
        Page?.Withdraw();
    }

    private async Task OpenAsync(StoryProject project)
    {
        Finish();
        await _actions.OpenProject(project);
    }
}
