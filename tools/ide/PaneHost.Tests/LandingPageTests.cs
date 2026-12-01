// The landing page and the launch gate (parity row 11, GH #479), ported from
// LandingPageTests.swift and the landing cases of LaunchFlowTests.swift: which stories the
// page offers, what the real page reports when its real buttons are pressed, that it cannot
// be waved away, and that the gate opens what was chosen or comes back to the page.
//
// STUB JUSTIFICATION (rule 13a): the list half reads real folders on real disk. The page is
// the real LandingPage, shown on the headless platform and pressed through the real input
// path. The gate cases hand LaunchGate recording actions in place of the folder dialog, the
// scaffold, the open path and the quit (scaffolding); the last two cases back them with the
// real ShellWindow's own actions, where a story opened through the gate is read back from
// the real shell-state.json. The folder dialog and the quit have no headless form: their
// real path is the running app, driven through System Events (quoted in parity.md row 11).
// NOT COVERED HERE: the page refusing a close the window system asks for. The headless
// platform offers no such close (Avalonia's IWindowImpl.Closing is not accessible), so that
// guard's only evidence is the running app keeping both windows through Cmd+W, same row.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using Avalonia.Automation;
using Avalonia.Controls;
using Avalonia.Headless;
using Avalonia.Input;
using Avalonia.Threading;
using Avalonia.VisualTree;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class LandingPageTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "landing-" + Guid.NewGuid().ToString("N"));

    public LandingPageTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    /// <summary>A real story project: a folder holding a `.story` named after it.</summary>
    private string Story(string id)
    {
        var folder = Directory.CreateDirectory(Path.Combine(_scratch, id)).FullName;
        var file = Path.Combine(folder, id + ".story");
        File.WriteAllText(file, $"story\n  title: {id}\n");
        return file;
    }

    private static async Task Until(Func<bool> done)
    {
        for (var i = 0; i < 250 && !done(); i++)
        {
            await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
            await Task.Delay(20);
        }
    }

    private static List<Button> Buttons(LandingPage page) => page.GetVisualDescendants().OfType<Button>().ToList();

    private static Button? ButtonWith(LandingPage page, string id) =>
        Buttons(page).FirstOrDefault(b => AutomationProperties.GetAutomationId(b) == id);

    /// <summary>Presses one of the page's real buttons through the keyboard, as an author would.</summary>
    private static void Press(LandingPage page, string id)
    {
        var button = ButtonWith(page, id) ?? throw new InvalidOperationException($"the page has no button {id}");
        button.Focus();
        page.KeyPressQwerty(PhysicalKey.Space, RawInputModifiers.None);
        page.KeyReleaseQwerty(PhysicalKey.Space, RawInputModifiers.None);
    }

    /// <summary>Shows a real page and returns its choice once <paramref name="id"/> has been pressed.</summary>
    private static async Task<LandingPage.Choice?> Chosen(LandingPage page, string id)
    {
        page.Show();
        Press(page, id);
        await Until(() => page.Chosen.IsCompleted);
        Assert.True(page.Chosen.IsCompleted, $"pressing {id} must report a choice");
        return await page.Chosen;
    }

    // ── Which stories the page offers ───────────────────────────────────────

    [Fact]
    public void the_five_most_recent_are_offered_newest_first()
    {
        var stories = Enumerable.Range(1, 7).Select(n => Story($"story-{n}")).ToList();

        var entries = LandingRecents.Entries(stories, lastStory: null);

        Assert.Equal(stories.Take(5), entries);
    }

    [Fact]
    public void the_last_sessions_story_is_offered_even_when_the_recent_list_is_empty()
    {
        var last = Story("the-folly");

        Assert.Equal(new[] { last }, LandingRecents.Entries(Array.Empty<string>(), last));
    }

    [Fact]
    public void the_last_story_is_put_first_when_the_list_lacks_it_and_never_listed_twice()
    {
        var a = Story("a");
        var b = Story("b");
        var c = Story("c");

        Assert.Equal(new[] { a, b }, LandingRecents.Entries(new[] { a, b }, lastStory: a));
        Assert.Equal(new[] { c, a, b }, LandingRecents.Entries(new[] { a, b }, lastStory: c));
    }

    [Fact]
    public void a_story_remembered_twice_is_listed_once_however_its_path_is_written()
    {
        var a = Story("a");
        var b = Story("b");
        // The same file by a longer road: through its folder's parent and back.
        var roundabout = Path.Combine(Path.GetDirectoryName(a)!, "..", "a", "a.story");

        Assert.Equal(new[] { a, b }, LandingRecents.Entries(new[] { a, a, b }, lastStory: null));
        Assert.Equal(new[] { a, b }, LandingRecents.Entries(new[] { a, roundabout, b }, lastStory: roundabout));
    }

    [Fact]
    public void deleted_stories_and_folders_without_one_are_dropped_and_never_offered()
    {
        var real = Story("real");
        var deleted = Story("gone");
        File.Delete(deleted);
        var plain = Directory.CreateDirectory(Path.Combine(_scratch, "plain")).FullName;
        File.WriteAllText(Path.Combine(plain, "readme.txt"), "hello");

        var entries = LandingRecents.Entries(new[] { deleted, plain, real }, lastStory: deleted);

        Assert.Equal(new[] { real }, entries);
    }

    [Fact]
    public void a_fresh_install_offers_nothing_and_does_not_fail()
    {
        Assert.Empty(LandingRecents.Entries(Array.Empty<string>(), lastStory: null));
        Assert.Throws<ArgumentNullException>(() => LandingRecents.Entries(null!, lastStory: null));
    }

    // ── The real page ───────────────────────────────────────────────────────

    [Fact]
    public Task pressing_a_recent_row_reports_that_story_and_closes_the_page() =>
        HeadlessShell.RunAsync(async () =>
        {
            var a = Story("a");
            var b = Story("b");
            var page = new LandingPage(new[] { a, b });

            var choice = await Chosen(page, LandingPage.RecentId(1));

            Assert.Equal(new LandingPage.Choice.OpenRecent(b), choice);
            await Until(() => !page.IsVisible);
            Assert.False(page.IsVisible);
        });

    [Fact]
    public Task each_row_names_its_story_folder_and_shows_where_it_is() =>
        HeadlessShell.RunAsync(() =>
        {
            var story = Story("the-folly");
            var page = new LandingPage(new[] { story });
            page.Show();
            try
            {
                Assert.Equal("Recent Projects", page.Heading);
                var row = ButtonWith(page, LandingPage.RecentId(0));
                Assert.NotNull(row);
                var lines = row!.GetVisualDescendants().OfType<TextBlock>().Select(t => t.Text).ToList();
                Assert.Equal(new[] { "the-folly", LandingPage.RowPath(story) }, lines);
                Assert.EndsWith(Path.GetFileName(_scratch), lines[1]);
                Assert.Equal("the-folly", AutomationProperties.GetName(row));
                Assert.Equal(Path.GetDirectoryName(story), ToolTip.GetTip(row));
            }
            finally
            {
                page.Withdraw();
            }
            return Task.CompletedTask;
        });

    [Fact]
    public void a_row_under_the_home_folder_writes_it_as_a_tilde()
    {
        var home = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);

        Assert.Equal(Path.Combine("~", "Documents"), LandingPage.RowPath(Path.Combine(home, "Documents", "The Folly", "the-folly.story")));
        Assert.Equal("~", LandingPage.RowPath(Path.Combine(home, "The Folly", "the-folly.story")));
        Assert.Equal("The Folly", LandingPage.RowTitle(Path.Combine(home, "Documents", "The Folly", "the-folly.story")));
    }

    [Fact]
    public Task the_three_buttons_report_their_choices() =>
        HeadlessShell.RunAsync(async () =>
        {
            var expected = new (string Id, LandingPage.Choice Choice)[]
            {
                (LandingPage.OpenId, new LandingPage.Choice.Open()),
                (LandingPage.CreateStoryId, new LandingPage.Choice.CreateStory()),
                (LandingPage.QuitId, new LandingPage.Choice.Quit()),
            };
            foreach (var (id, choice) in expected)
            {
                var page = new LandingPage(Array.Empty<string>());

                Assert.Equal(choice, await Chosen(page, id));
                await Until(() => !page.IsVisible);
                Assert.False(page.IsVisible, $"{id} must close the page");
            }
        });

    [Fact]
    public Task a_fresh_install_still_offers_open_and_create_and_return_creates() =>
        HeadlessShell.RunAsync(async () =>
        {
            var page = new LandingPage(Array.Empty<string>());
            page.Show();

            Assert.Equal("No Projects Yet", page.Heading);
            Assert.Null(ButtonWith(page, LandingPage.RecentId(0)));
            Assert.Equal("Open…", ButtonWith(page, LandingPage.OpenId)!.Content);
            Assert.Equal("Create Story", ButtonWith(page, LandingPage.CreateStoryId)!.Content);
            Assert.Equal("Close Chord Ava", ButtonWith(page, LandingPage.QuitId)!.Content);

            // Return, with nothing focused: the default button is Create Story. The press
            // alone chooses and closes the page, so there is no window left to release into.
            page.KeyPressQwerty(PhysicalKey.Enter, RawInputModifiers.None);
            await Until(() => page.Chosen.IsCompleted);
            Assert.True(page.Chosen.IsCompleted);
            Assert.Equal(new LandingPage.Choice.CreateStory(), await page.Chosen);
        });

    [Fact]
    public Task there_is_no_way_out_besides_the_rows_and_the_three_buttons() =>
        HeadlessShell.RunAsync(async () =>
        {
            var page = new LandingPage(new[] { Story("a") });
            page.Show();
            try
            {
                var ids = Buttons(page).Select(b => AutomationProperties.GetAutomationId(b)).OrderBy(id => id, StringComparer.Ordinal).ToList();
                Assert.Equal(new[] { LandingPage.CreateStoryId, LandingPage.OpenId, LandingPage.QuitId, LandingPage.RecentId(0) }, ids);
                Assert.DoesNotContain(Buttons(page), b => b.IsCancel);
                Assert.Equal(WindowDecorations.BorderOnly, page.WindowDecorations);

                // Escape does nothing: there is nothing behind the page to go back to.
                page.KeyPressQwerty(PhysicalKey.Escape, RawInputModifiers.None);
                page.KeyReleaseQwerty(PhysicalKey.Escape, RawInputModifiers.None);
                for (var i = 0; i < 5; i++) await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
                Assert.True(page.IsVisible);
                Assert.False(page.Chosen.IsCompleted);
            }
            finally
            {
                page.Withdraw();
            }
        });

    [Fact]
    public Task withdrawing_the_page_closes_it_with_no_choice() =>
        HeadlessShell.RunAsync(async () =>
        {
            var page = new LandingPage(new[] { Story("a") });
            page.Show();

            page.Withdraw();

            Assert.Null(await page.Chosen);
            await Until(() => !page.IsVisible);
            Assert.False(page.IsVisible);
        });

    // ── The gate ────────────────────────────────────────────────────────────

    /// <summary>What a gate under test did to the app, in place of the real dialogs and shell.</summary>
    private sealed class Recorded
    {
        public List<LandingPage> Pages { get; } = new();
        public List<StoryProject> Opened { get; } = new();
        public List<(string Heading, string Text)> Notices { get; } = new();
        public int Quits { get; set; }
        public int FolderAsks { get; set; }
        public int CreateAsks { get; set; }
    }

    /// <summary>
    /// A gate whose landing page is the real one, shown and pressed in the order
    /// <paramref name="presses"/> gives, with the dialogs behind it answered from the arguments.
    /// </summary>
    private static (LaunchGate Gate, Recorded Did) Gate(
        Queue<string> presses, Queue<string?>? folders = null, Queue<StoryProject?>? created = null)
    {
        var did = new Recorded();
        var gate = new LaunchGate(new LaunchGate.Actions(
            Present: async page =>
            {
                did.Pages.Add(page);
                return await Chosen(page, presses.Dequeue());
            },
            ChooseFolder: () => { did.FolderAsks++; return Task.FromResult(folders!.Dequeue()); },
            CreateStory: () => { did.CreateAsks++; return Task.FromResult(created!.Dequeue()); },
            OpenProject: project => { did.Opened.Add(project); return Task.CompletedTask; },
            Notify: (heading, text) => { did.Notices.Add((heading, text)); return Task.CompletedTask; },
            Quit: () => did.Quits++));
        return (gate, did);
    }

    private static Queue<string> Presses(params string[] ids) => new(ids);

    [Fact]
    public Task picking_a_recent_opens_it_and_finishes_the_gate() =>
        HeadlessShell.RunAsync(async () =>
        {
            var a = Story("a");
            var b = Story("b");
            var (gate, did) = Gate(Presses(LandingPage.RecentId(1)));

            await gate.RunAsync(() => new[] { a, b });

            Assert.Equal(new[] { StoryProject.Resolve(b)! }, did.Opened);
            Assert.True(gate.IsFinished);
            Assert.Null(gate.Page);
            Assert.Single(did.Pages);
            Assert.Equal(0, did.Quits);
        });

    [Fact]
    public Task close_quits_without_opening_anything() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (gate, did) = Gate(Presses(LandingPage.QuitId));

            await gate.RunAsync(() => new[] { Story("a") });

            Assert.Equal(1, did.Quits);
            Assert.Empty(did.Opened);
            Assert.True(gate.IsFinished);
        });

    [Fact]
    public Task a_recent_that_vanished_is_reported_not_opened_and_gone_from_the_next_page() =>
        HeadlessShell.RunAsync(async () =>
        {
            var a = Story("a");
            var doomed = Story("doomed");
            var recents = new[] { doomed, a };
            var did = new Recorded();
            var presses = Presses(LandingPage.RecentId(0), LandingPage.QuitId);
            var gate = new LaunchGate(new LaunchGate.Actions(
                Present: async page =>
                {
                    did.Pages.Add(page);
                    // The story goes away after the first page listed it and before the press.
                    if (did.Pages.Count == 1) File.Delete(doomed);
                    return await Chosen(page, presses.Dequeue());
                },
                ChooseFolder: () => Task.FromResult<string?>(null),
                CreateStory: () => Task.FromResult<StoryProject?>(null),
                OpenProject: project => { did.Opened.Add(project); return Task.CompletedTask; },
                Notify: (heading, text) => { did.Notices.Add((heading, text)); return Task.CompletedTask; },
                Quit: () => did.Quits++));

            await gate.RunAsync(() => LandingRecents.Entries(recents, lastStory: null));

            Assert.Empty(did.Opened);
            var notice = Assert.Single(did.Notices);
            Assert.Equal("Project Not Found", notice.Heading);
            Assert.Contains("doomed", notice.Text);
            Assert.Contains(doomed, notice.Text);
            Assert.Equal(2, did.Pages.Count);
            Assert.Equal(new[] { doomed, a }, did.Pages[0].Recents);
            Assert.Equal(new[] { a }, did.Pages[1].Recents);
        });

    [Fact]
    public Task backing_out_of_open_brings_the_page_back_and_a_chosen_project_opens() =>
        HeadlessShell.RunAsync(async () =>
        {
            var a = Story("a");
            var folders = new Queue<string?>(new[] { null, Path.GetDirectoryName(a) });
            var (gate, did) = Gate(Presses(LandingPage.OpenId, LandingPage.OpenId), folders);

            await gate.RunAsync(() => Array.Empty<string>());

            Assert.Equal(2, did.Pages.Count);
            Assert.Equal(2, did.FolderAsks);
            Assert.Equal(new[] { StoryProject.Resolve(a)! }, did.Opened);
            Assert.Empty(did.Notices);
            Assert.True(gate.IsFinished);
        });

    [Fact]
    public Task a_folder_with_no_story_is_reported_and_the_page_comes_back() =>
        HeadlessShell.RunAsync(async () =>
        {
            var plain = Directory.CreateDirectory(Path.Combine(_scratch, "plain")).FullName;
            var (gate, did) = Gate(Presses(LandingPage.OpenId, LandingPage.QuitId), new Queue<string?>(new[] { plain }));

            await gate.RunAsync(() => Array.Empty<string>());

            Assert.Empty(did.Opened);
            var notice = Assert.Single(did.Notices);
            Assert.Equal("Not a Chord Project", notice.Heading);
            Assert.Contains("plain", notice.Text);
            Assert.Equal(2, did.Pages.Count);
        });

    [Fact]
    public Task backing_out_of_create_story_brings_the_page_back_and_a_created_story_opens() =>
        HeadlessShell.RunAsync(async () =>
        {
            var made = StoryProject.Resolve(Story("made"))!;
            var created = new Queue<StoryProject?>(new[] { null, made });
            var (gate, did) = Gate(Presses(LandingPage.CreateStoryId, LandingPage.CreateStoryId), created: created);

            await gate.RunAsync(() => Array.Empty<string>());

            Assert.Equal(2, did.Pages.Count);
            Assert.Equal(2, did.CreateAsks);
            Assert.Equal(new[] { made }, did.Opened);
            Assert.True(gate.IsFinished);
        });

    // ── The gate in the real shell ──────────────────────────────────────────

    private ShellWindow Window()
    {
        var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
        window.Show();
        return window;
    }

    [Fact]
    public Task the_shell_lists_its_remembered_stories_and_a_pressed_row_opens_that_story() =>
        HeadlessShell.RunAsync(async () =>
        {
            var larder = Story("larder");
            var pantry = Story("pantry");
            ShellState.LastStoryFile = pantry;
            ShellState.LastStoryFile = larder;
            var window = Window();
            window.ShowEmptyState();

            var gate = window.RunLaunchGateAsync();
            await Until(() => window.LaunchGate?.Page?.IsVisible == true);
            var page = window.LaunchGate!.Page!;
            Assert.Equal(new[] { larder, pantry }, page.Recents);
            Assert.Same(window, page.Owner);

            Press(page, LandingPage.RecentId(1));
            await gate;

            Assert.True(window.LaunchGate.IsFinished);
            Assert.False(page.IsVisible);
            // The shell's own record of what is open: pantry is now the last story.
            Assert.Equal(pantry, ShellState.LastStoryFile);
            Assert.Equal(new[] { pantry, larder }, ShellState.Recent);
            window.Close();
        });

    [Fact]
    public Task startup_with_nothing_to_reopen_raises_the_landing_page_and_reopen_last_skips_it() =>
        HeadlessShell.RunAsync(async () =>
        {
            var larder = Story("larder");
            ShellState.LastStoryFile = larder;
            StoryOpenRequests.Shared.TakePending();

            // Reopen-last is off: the launch stops at the page, which still offers larder.
            var window = Window();
            await window.OpenStartupStoryAsync();
            await Until(() => window.LaunchGate?.Page?.IsVisible == true);
            var page = window.LaunchGate?.Page;
            Assert.NotNull(page);
            Assert.True(page!.IsVisible);
            Assert.Equal(new[] { larder }, page.Recents);
            Assert.False(window.LaunchGate!.IsFinished);
            page.Withdraw();
            window.Close();

            // Reopen-last is on: no gate at all.
            ShellState.ReopenLastStory = true;
            var reopening = Window();
            await reopening.OpenStartupStoryAsync();
            Assert.Null(reopening.LaunchGate);
            Assert.Equal(larder, ShellState.LastStoryFile);
            reopening.Close();
        });

    [Fact]
    public Task a_story_opened_by_another_route_takes_the_landing_page_down() =>
        HeadlessShell.RunAsync(async () =>
        {
            var larder = Story("larder");
            var window = Window();
            window.ShowEmptyState();
            var gate = window.RunLaunchGateAsync();
            await Until(() => window.LaunchGate?.Page?.IsVisible == true);
            var page = window.LaunchGate!.Page!;
            Assert.True(page.IsVisible);

            // As a Finder double-click or File ▸ Open Project… does while the page is up.
            await window.OpenProjectAsync(StoryProject.Resolve(larder)!);
            await gate;

            Assert.False(page.IsVisible);
            Assert.Null(await page.Chosen);
            Assert.True(window.LaunchGate.IsFinished);
            Assert.Null(window.LaunchGate.Page);
            Assert.Equal(larder, ShellState.LastStoryFile);
            window.Close();
        });
}
