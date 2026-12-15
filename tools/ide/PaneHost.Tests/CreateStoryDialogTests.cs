// The Create Story sheet (parity row 12), ported from CreateStorySheetTests.swift: mirroring
// through the real fields, what the sheet reports, and the create it asks for, through the
// real shell.
//
// STUB JUSTIFICATION (rule 13a): the sheet is the real CreateStoryDialog on the headless
// platform, typed into through the platform's text input. Choose…'s folder dialog has no
// headless form, so the Choose… cases answer it through the sheet's PickFolder seam; its real path
// is the running app, driven through System Events (quoted in parity.md row 12). The shell
// cases run the real ShellWindow.NewStoryAsync and CreateStoryProjectAsync with the real
// sheet and the real scaffold, writing real files into a scratch root; the notice is
// recorded in place of a dialog.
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
public sealed class CreateStoryDialogTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "create-" + Guid.NewGuid().ToString("N"));
    private readonly string _root;

    public CreateStoryDialogTests()
    {
        _root = Directory.CreateDirectory(Path.Combine(_scratch, "home")).FullName;
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    private static async Task Pump()
    {
        for (var i = 0; i < 5; i++) await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
    }

    private static async Task Until(Func<bool> done)
    {
        for (var i = 0; i < 250 && !done(); i++)
        {
            await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
            await Task.Delay(20);
        }
    }

    private CreateStoryDialog Sheet()
    {
        var sheet = new CreateStoryDialog(_root);
        sheet.Show();
        return sheet;
    }

    /// <summary>Types into a real field as an author would, at the end or over everything in it.</summary>
    private static async Task Type(CreateStoryDialog sheet, TextBox field, string text, bool replacingAll = false)
    {
        field.Focus();
        if (replacingAll) field.SelectAll();
        else field.CaretIndex = (field.Text ?? string.Empty).Length;
        sheet.KeyTextInput(text);
        await Pump();
    }

    private static Button ButtonWith(CreateStoryDialog sheet, string id) =>
        sheet.GetVisualDescendants().OfType<Button>().First(b => AutomationProperties.GetAutomationId(b) == id);

    private static void Press(CreateStoryDialog sheet, Button button)
    {
        button.Focus();
        sheet.KeyPressQwerty(PhysicalKey.Space, RawInputModifiers.None);
        sheet.KeyReleaseQwerty(PhysicalKey.Space, RawInputModifiers.None);
    }

    private string Shown(string path) => HomePath.Abbreviate(path);

    // ── Mirroring, through the real fields ──────────────────────────────────

    [Fact]
    public Task typing_a_title_mirrors_it_into_the_location() =>
        HeadlessShell.RunAsync(async () =>
        {
            var sheet = Sheet();

            await Type(sheet, sheet.TitleField, "The Folly at Fernhill");

            Assert.Equal("The Folly at Fernhill", sheet.TitleField.Text);
            Assert.Equal(Shown(Path.Combine(_root, "The Folly at Fernhill")), sheet.LocationField.Text);
            Assert.True(sheet.IsMirroringLocation);
            Assert.Equal(CreateStoryDialog.TitleFieldId, AutomationProperties.GetAutomationId(sheet.TitleField));
            Assert.Equal(CreateStoryDialog.LocationFieldId, AutomationProperties.GetAutomationId(sheet.LocationField));
            sheet.Close();
        });

    [Fact]
    public Task editing_the_location_stops_the_title_from_moving_it() =>
        HeadlessShell.RunAsync(async () =>
        {
            var sheet = Sheet();
            await Type(sheet, sheet.TitleField, "The Folly");
            await Type(sheet, sheet.LocationField, "/Volumes/Work/Stories", replacingAll: true);
            Assert.Equal("/Volumes/Work/Stories", sheet.LocationField.Text);
            Assert.False(sheet.IsMirroringLocation);

            await Type(sheet, sheet.TitleField, " at Fernhill");

            Assert.Equal("The Folly at Fernhill", sheet.TitleField.Text);
            Assert.Equal("/Volumes/Work/Stories", sheet.LocationField.Text);
            sheet.Close();
        });

    [Fact]
    public Task the_mirroring_write_does_not_itself_cancel_mirroring() =>
        HeadlessShell.RunAsync(async () =>
        {
            var sheet = Sheet();

            await Type(sheet, sheet.TitleField, "A");
            await Type(sheet, sheet.TitleField, "c");
            await Type(sheet, sheet.TitleField, "t");

            Assert.True(sheet.IsMirroringLocation);
            Assert.Equal(Shown(Path.Combine(_root, "Act")), sheet.LocationField.Text);
            sheet.Close();
        });

    [Fact]
    public Task choosing_a_folder_puts_the_story_folder_inside_it_and_keeps_following_the_title() =>
        HeadlessShell.RunAsync(async () =>
        {
            var sheet = Sheet();
            var chosen = Path.Combine(_scratch, "elsewhere");
            sheet.PickFolder = () => Task.FromResult<string?>(chosen);
            await Type(sheet, sheet.TitleField, "The Folly");

            Press(sheet, ButtonWith(sheet, CreateStoryDialog.ChooseId));
            await Until(() => sheet.LocationField.Text == Shown(Path.Combine(chosen, "The Folly")));

            // The pick is the parent: the story's own folder is named inside it.
            Assert.Equal(Shown(Path.Combine(chosen, "The Folly")), sheet.LocationField.Text);
            Assert.True(sheet.IsMirroringLocation);
            await Type(sheet, sheet.TitleField, " Again");
            Assert.Equal(Shown(Path.Combine(chosen, "The Folly Again")), sheet.LocationField.Text);

            // Backing out of the folder dialog changes nothing.
            sheet.PickFolder = () => Task.FromResult<string?>(null);
            Press(sheet, ButtonWith(sheet, CreateStoryDialog.ChooseId));
            await Pump();
            Assert.Equal(Shown(Path.Combine(chosen, "The Folly Again")), sheet.LocationField.Text);
            Assert.True(sheet.IsMirroringLocation);
            sheet.Close();
        });

    [Fact]
    public Task choosing_a_folder_before_typing_a_title_shows_the_folder_and_then_follows_the_title() =>
        HeadlessShell.RunAsync(async () =>
        {
            var sheet = Sheet();
            var chosen = Path.Combine(_scratch, "stories");
            sheet.PickFolder = () => Task.FromResult<string?>(chosen);

            Press(sheet, ButtonWith(sheet, CreateStoryDialog.ChooseId));
            await Until(() => sheet.LocationField.Text == Shown(chosen));
            // No title yet: the bare folder, and no story proposed that nobody named.
            Assert.Equal(Shown(chosen), sheet.LocationField.Text);

            await Type(sheet, sheet.TitleField, "Reflections");

            Assert.Equal(Shown(Path.Combine(chosen, "Reflections")), sheet.LocationField.Text);
            Press(sheet, sheet.CreateButton);
            await Until(() => sheet.Finished.IsCompleted);
            Assert.Equal(new CreateStoryDialog.Request("Reflections", Path.Combine(chosen, "Reflections")), await sheet.Finished);
        });

    [Fact]
    public Task choosing_a_folder_after_typing_a_location_follows_the_title_again_until_the_location_is_typed_in() =>
        HeadlessShell.RunAsync(async () =>
        {
            var sheet = Sheet();
            var chosen = Path.Combine(_scratch, "stories");
            sheet.PickFolder = () => Task.FromResult<string?>(chosen);
            await Type(sheet, sheet.TitleField, "The Folly");
            await Type(sheet, sheet.LocationField, "/Volumes/Work/Stories", replacingAll: true);
            Assert.False(sheet.IsMirroringLocation);

            Press(sheet, ButtonWith(sheet, CreateStoryDialog.ChooseId));
            await Until(() => sheet.LocationField.Text == Shown(Path.Combine(chosen, "The Folly")));

            Assert.Equal(Shown(Path.Combine(chosen, "The Folly")), sheet.LocationField.Text);
            Assert.True(sheet.IsMirroringLocation);

            // Typing in the location after a pick still makes it the author's.
            await Type(sheet, sheet.LocationField, "/Volumes/Work/Elsewhere", replacingAll: true);
            Assert.False(sheet.IsMirroringLocation);
            await Type(sheet, sheet.TitleField, " at Fernhill");
            Assert.Equal("/Volumes/Work/Elsewhere", sheet.LocationField.Text);
            sheet.Close();
        });

    // ── What the sheet reports ──────────────────────────────────────────────

    [Fact]
    public Task create_is_refused_until_there_is_a_title() =>
        HeadlessShell.RunAsync(async () =>
        {
            var sheet = Sheet();
            var create = ButtonWith(sheet, CreateStoryDialog.CreateId);
            Assert.Same(sheet.CreateButton, create);

            Assert.False(create.IsEnabled);
            Assert.Equal(Shown(_root), sheet.LocationField.Text);

            // A title typed and then wiped out goes back to the bare root.
            await Type(sheet, sheet.TitleField, "A");
            Assert.True(create.IsEnabled);
            await Type(sheet, sheet.TitleField, " ", replacingAll: true);
            Assert.Equal(Shown(_root), sheet.LocationField.Text);
            Assert.False(create.IsEnabled);

            // Return is Create's key; with Create disabled it reports nothing.
            sheet.KeyPressQwerty(PhysicalKey.Enter, RawInputModifiers.None);
            await Pump();
            Assert.False(sheet.Finished.IsCompleted);
            Assert.True(sheet.IsVisible);

            await Type(sheet, sheet.TitleField, "The Folly", replacingAll: true);
            Assert.True(create.IsEnabled);
            sheet.Close();
        });

    [Fact]
    public Task create_reports_the_title_as_typed_and_the_location_shown() =>
        HeadlessShell.RunAsync(async () =>
        {
            var sheet = Sheet();
            await Type(sheet, sheet.TitleField, "  Fire/Ice ");

            Press(sheet, sheet.CreateButton);
            await Until(() => sheet.Finished.IsCompleted);

            // The title goes into the story source unsanitised; only the folder is cleaned.
            Assert.Equal(new CreateStoryDialog.Request("Fire/Ice", Path.Combine(_root, "Fire-Ice")), await sheet.Finished);
            await Until(() => !sheet.IsVisible);
            Assert.False(sheet.IsVisible);
        });

    [Fact]
    public Task a_typed_location_is_reported_with_its_tilde_written_out_and_an_emptied_one_falls_back() =>
        HeadlessShell.RunAsync(async () =>
        {
            var home = Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);
            var typed = Sheet();
            await Type(typed, typed.TitleField, "The Folly");
            await Type(typed, typed.LocationField, "~/Stories/Folly", replacingAll: true);
            Press(typed, typed.CreateButton);
            await Until(() => typed.Finished.IsCompleted);
            Assert.Equal(new CreateStoryDialog.Request("The Folly", Path.Combine(home, "Stories", "Folly")), await typed.Finished);

            var emptied = Sheet();
            await Type(emptied, emptied.TitleField, "The Folly");
            emptied.LocationField.Focus();
            emptied.LocationField.SelectAll();
            emptied.KeyPressQwerty(PhysicalKey.Backspace, RawInputModifiers.None);
            emptied.KeyReleaseQwerty(PhysicalKey.Backspace, RawInputModifiers.None);
            await Pump();
            Assert.Equal("", emptied.LocationField.Text ?? "");
            Press(emptied, emptied.CreateButton);
            await Until(() => emptied.Finished.IsCompleted);
            Assert.Equal(new CreateStoryDialog.Request("The Folly", Path.Combine(_root, "The Folly")), await emptied.Finished);
        });

    [Fact]
    public Task cancel_reports_nothing_and_writes_nothing() =>
        HeadlessShell.RunAsync(async () =>
        {
            var sheet = Sheet();
            await Type(sheet, sheet.TitleField, "The Folly");

            Press(sheet, ButtonWith(sheet, CreateStoryDialog.CancelId));
            await Until(() => sheet.Finished.IsCompleted);

            Assert.True(sheet.Finished.IsCompleted);
            Assert.Null(await sheet.Finished);
            Assert.Empty(Directory.EnumerateFileSystemEntries(_root));
        });

    // ── The create the sheet asks for, through the real shell ───────────────

    private ShellWindow Window(List<(string Heading, string Text)> notices, Func<CreateStoryDialog, Task> drive)
    {
        var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false)
        {
            NewStoryRoot = _root,
        };
        window.AskCreateStory = async sheet =>
        {
            sheet.Show();
            await drive(sheet);
            await Until(() => sheet.Finished.IsCompleted);
            return await sheet.Finished;
        };
        window.ShowNotice = (heading, text) => { notices.Add((heading, text)); return Task.CompletedTask; };
        window.Show();
        return window;
    }

    [Fact]
    public Task new_story_writes_the_story_at_the_shown_location_and_opens_it() =>
        HeadlessShell.RunAsync(async () =>
        {
            var notices = new List<(string, string)>();
            var window = Window(notices, async sheet =>
            {
                await Type(sheet, sheet.TitleField, "The Folly at Fernhill");
                Press(sheet, sheet.CreateButton);
            });

            await window.NewStoryAsync();

            var directory = Path.Combine(_root, "The Folly at Fernhill");
            var story = Path.Combine(directory, "the-folly-at-fernhill.story");
            Assert.True(File.Exists(story));
            var contents = File.ReadAllText(story);
            Assert.Contains("title: The Folly at Fernhill", contents);
            Assert.Contains("id: the-folly-at-fernhill", contents);
            Assert.True(File.Exists(Path.Combine(directory, "the-folly-at-fernhill.config.json")));
            Assert.True(File.Exists(Path.Combine(directory, ".gitignore")));
            Assert.False(File.Exists(Path.Combine(directory, "package.json")));
            Assert.Empty(notices);
            // Opened: the shell remembers it as the last story, and the editor holds its text.
            Assert.Equal(story, ShellState.LastStoryFile);
            Assert.Equal(contents, window.Editor.Document.Text);
            window.Close();
        });

    [Fact]
    public Task an_occupied_folder_is_refused_in_a_notice_by_full_path_and_left_untouched() =>
        HeadlessShell.RunAsync(async () =>
        {
            var directory = Directory.CreateDirectory(Path.Combine(_root, "The Folly at Fernhill")).FullName;
            var existing = Path.Combine(directory, "someone-elses.story");
            File.WriteAllText(existing, "story\n  title: Someone Else's Work\n");
            var before = File.ReadAllBytes(existing);
            var notices = new List<(string Heading, string Text)>();
            var window = Window(notices, async sheet =>
            {
                await Type(sheet, sheet.TitleField, "The Folly at Fernhill");
                Press(sheet, sheet.CreateButton);
            });

            var created = await window.CreateStoryProjectAsync();

            Assert.Null(created);
            var notice = Assert.Single(notices);
            Assert.Equal("The story could not be created", notice.Heading);
            Assert.Equal($"A story already exists at {directory}.\nChoose a different title, or open the existing story.", notice.Text);
            Assert.Equal(before, File.ReadAllBytes(existing));
            Assert.Equal(new[] { existing }, Directory.EnumerateFileSystemEntries(directory));
            Assert.Null(ShellState.LastStoryFile);
            window.Close();
        });

    [Fact]
    public Task a_story_is_created_in_its_own_folder_inside_a_chosen_folder_that_already_holds_stories() =>
        HeadlessShell.RunAsync(async () =>
        {
            // An author's stories folder: other stories and a file, none of them the new one.
            var stories = Directory.CreateDirectory(Path.Combine(_scratch, "ifstories")).FullName;
            var older = Directory.CreateDirectory(Path.Combine(stories, "reflections-old")).FullName;
            var olderStory = Path.Combine(older, "reflections.story");
            File.WriteAllText(olderStory, "story\n  title: An Earlier Draft\n");
            var readme = Path.Combine(stories, "README.md");
            File.WriteAllText(readme, "My stories.\n");
            var olderBefore = File.ReadAllBytes(olderStory);
            var readmeBefore = File.ReadAllBytes(readme);
            var notices = new List<(string, string)>();
            var window = Window(notices, async sheet =>
            {
                sheet.PickFolder = () => Task.FromResult<string?>(stories);
                Press(sheet, ButtonWith(sheet, CreateStoryDialog.ChooseId));
                await Until(() => sheet.LocationField.Text == Shown(stories));
                await Type(sheet, sheet.TitleField, "Reflections");
                Press(sheet, sheet.CreateButton);
            });

            await window.NewStoryAsync();

            Assert.Empty(notices);
            var directory = Path.Combine(stories, "Reflections");
            var story = Path.Combine(directory, "reflections.story");
            Assert.True(File.Exists(story));
            Assert.Contains("title: Reflections", File.ReadAllText(story));
            Assert.True(File.Exists(Path.Combine(directory, "reflections.config.json")));
            Assert.Equal(story, ShellState.LastStoryFile);
            // What the folder already held is as it was, with the new story folder beside it.
            Assert.Equal(olderBefore, File.ReadAllBytes(olderStory));
            Assert.Equal(readmeBefore, File.ReadAllBytes(readme));
            Assert.Equal(
                new[] { readme, directory, older }.OrderBy(p => p, StringComparer.Ordinal),
                Directory.EnumerateFileSystemEntries(stories).OrderBy(p => p, StringComparer.Ordinal));
            Assert.Equal(new[] { olderStory }, Directory.EnumerateFileSystemEntries(older));
            Assert.Empty(Directory.EnumerateFileSystemEntries(_root));
            window.Close();
        });

    [Fact]
    public Task create_story_starts_in_the_folder_chosen_in_settings() =>
        HeadlessShell.RunAsync(async () =>
        {
            // No scratch root named on the window: the sheet must read the setting. The
            // setting is a scratch folder, so nothing is proposed in the developer's Documents.
            var stories = Path.Combine(_scratch, "my-stories");
            StoriesFolderPreference.Choose(stories);
            var notices = new List<(string, string)>();
            var shown = string.Empty;
            var window = Window(notices, async sheet =>
            {
                await Type(sheet, sheet.TitleField, "The Folly");
                shown = sheet.LocationField.Text ?? string.Empty;
                Press(sheet, sheet.CreateButton);
            });
            window.NewStoryRoot = null;

            await window.NewStoryAsync();

            Assert.Equal(Shown(Path.Combine(stories, "The Folly")), shown);
            Assert.Empty(notices);
            var story = Path.Combine(stories, "The Folly", "the-folly.story");
            Assert.True(File.Exists(story));
            Assert.Equal(story, ShellState.LastStoryFile);
            Assert.Empty(Directory.EnumerateFileSystemEntries(_root));
            // Creating a story does not change the setting.
            Assert.Equal(stories, StoriesFolderPreference.Chosen);
            window.Close();
        });

    [Fact]
    public Task a_cancelled_sheet_creates_and_opens_nothing() =>
        HeadlessShell.RunAsync(async () =>
        {
            var notices = new List<(string, string)>();
            var window = Window(notices, async sheet =>
            {
                await Type(sheet, sheet.TitleField, "The Folly");
                Press(sheet, ButtonWith(sheet, CreateStoryDialog.CancelId));
            });

            await window.NewStoryAsync();

            Assert.Empty(Directory.EnumerateFileSystemEntries(_root));
            Assert.Empty(notices);
            Assert.Null(ShellState.LastStoryFile);
            window.Close();
        });
}
