// The undoable story-header edits behind Build ▸ Shipped Themes and Test ▸ Auto-Assertion
// (parity row 43). Ported from SharpeeIDETests/StoryHeaderThemesTests.swift,
// StoryHeaderAutoAssertionTests.swift and ShippedThemesRealPathTests.swift: every case asserts
// on the resulting source text, the window cases on the editor buffer and the disk, and the
// real-path case on what the vendored toolchain's own build ships.
//
// Public interface: xunit test classes, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

public sealed class StoryHeaderThemesTests
{
    private const string Header = "story\n  title: Harbor\n  authors: T\n  id: harbor\n\ncreate the Quay\n  a room\n";

    private static string? Writing(IReadOnlyList<string> ids, string source) => StoryHeaderThemes.Edit(ids, source)?.Apply(source);

    [Fact]
    public void an_absent_field_reads_as_empty() => Assert.Empty(StoryHeaderThemes.Read(Header));

    [Fact]
    public void a_comma_separated_list_reads_in_order_trimmed() =>
        Assert.Equal(new[] { "system-6", "paper" },
            StoryHeaderThemes.Read(Header.Replace("  id: harbor", "  id: harbor\n  themes:  system-6 ,paper, ")));

    [Fact]
    public void a_key_outside_the_header_is_not_the_field()
    {
        Assert.Empty(StoryHeaderThemes.Read("story\n  title: T\n\ncreate the Quay\n  themes: paper\n"));
        Assert.Empty(StoryHeaderThemes.Read("create the Quay\n  themes: paper\n"));
    }

    [Fact]
    public void a_new_line_goes_after_the_last_header_field_at_its_indent() =>
        Assert.Equal("story\n  title: Harbor\n  authors: T\n  id: harbor\n  themes: paper, system-6\n\ncreate the Quay\n  a room\n",
            Writing(new[] { "paper", "system-6" }, Header));

    [Fact]
    public void a_new_line_goes_after_a_list_valued_field_not_inside_it() =>
        Assert.Equal("story\n  authors:\n    Ann\n    Bo\n  themes: paper\n",
            Writing(new[] { "paper" }, "story\n  authors:\n    Ann\n    Bo\n"));

    [Fact]
    public void a_header_without_a_trailing_newline_gets_the_break_supplied() =>
        Assert.Equal("story\n  title: T\n  themes: paper\n", Writing(new[] { "paper" }, "story\n  title: T"));

    [Fact]
    public void replacing_keeps_the_authors_field_order()
    {
        var source = Header.Replace("  authors: T", "  themes: paper\n  authors: T");
        Assert.Equal(Header.Replace("  authors: T", "  themes: paper, modern-dark\n  authors: T"),
            Writing(new[] { "paper", "modern-dark" }, source));
    }

    [Fact]
    public void an_empty_list_removes_the_line_entirely()
    {
        var source = Header.Replace("  id: harbor", "  id: harbor\n  themes: paper");
        Assert.Equal(Header, Writing(Array.Empty<string>(), source));
    }

    [Fact]
    public void no_edit_with_no_story_block_an_unchanged_list_or_empty_over_absent()
    {
        Assert.Null(StoryHeaderThemes.Edit(new[] { "paper" }, "create the Quay\n"));
        Assert.Null(StoryHeaderThemes.Edit(new[] { "paper" }, Header.Replace("  id: harbor", "  id: harbor\n  themes: paper")));
        Assert.Null(StoryHeaderThemes.Edit(Array.Empty<string>(), Header));
    }

    [Fact]
    public void toggling_appends_an_added_theme_and_leaves_the_rest_in_place_when_removing()
    {
        var on = StoryHeaderThemes.Toggle("paper", Header)!.Apply(Header);
        var both = StoryHeaderThemes.Toggle("system-6", on)!.Apply(on);
        Assert.Equal(new[] { "paper", "system-6" }, StoryHeaderThemes.Read(both));
        var off = StoryHeaderThemes.Toggle("paper", both)!.Apply(both);
        Assert.Equal(new[] { "system-6" }, StoryHeaderThemes.Read(off));
    }
}

public sealed class StoryHeaderAutoAssertionTests
{
    private const string Header = "story\n  title: Harbor\n  id: harbor\n\ncreate the Quay\n  a room\n";

    private static string? Writing(AutoAssertionPolicy? policy, string source) =>
        StoryHeaderAutoAssertion.Edit(policy, source)?.Apply(source);

    [Fact]
    public void an_absent_field_reads_as_the_default() => Assert.Null(StoryHeaderAutoAssertion.Read(Header));

    [Theory]
    [InlineData("all-emitted-text", AutoAssertionPolicy.AllEmittedText)]
    [InlineData("room-description", AutoAssertionPolicy.RoomDescription)]
    [InlineData("Room-Name-And-Description", AutoAssertionPolicy.RoomNameAndDescription)]
    public void a_declared_policy_reads_back(string spelling, AutoAssertionPolicy expected) =>
        Assert.Equal(expected, StoryHeaderAutoAssertion.Read(Header.Replace("  id: harbor", "  id: harbor\n  auto-assertion: " + spelling)));

    [Fact]
    public void a_value_the_compiler_rejects_and_a_key_outside_the_header_read_as_the_default()
    {
        Assert.Null(StoryHeaderAutoAssertion.Read(Header.Replace("  id: harbor", "  id: harbor\n  auto-assertion: everything")));
        Assert.Null(StoryHeaderAutoAssertion.Read("story\n  title: T\n\ncreate the Quay\n  auto-assertion: room-description\n"));
        Assert.Null(StoryHeaderAutoAssertion.Read("create the Quay\n"));
    }

    [Fact]
    public void the_menu_names_are_davids_wording() =>
        Assert.Equal(new[] { "All Emitted Text", "Room Description", "Room Name and Description" },
            StoryHeaderAutoAssertion.Policies.Select(StoryHeaderAutoAssertion.DisplayName));

    [Fact]
    public void choosing_inserts_after_the_last_field_changing_replaces_and_the_default_removes()
    {
        var chosen = Writing(AutoAssertionPolicy.RoomDescription, Header)!;
        Assert.Equal(Header.Replace("  id: harbor", "  id: harbor\n  auto-assertion: room-description"), chosen);
        var changed = Writing(AutoAssertionPolicy.AllEmittedText, chosen)!;
        Assert.Equal(Header.Replace("  id: harbor", "  id: harbor\n  auto-assertion: all-emitted-text"), changed);
        Assert.Equal(Header, Writing(null, changed));
    }

    [Fact]
    public void no_edit_for_the_default_over_absent_the_declared_policy_or_no_story_block()
    {
        Assert.Null(StoryHeaderAutoAssertion.Edit(null, Header));
        Assert.Null(StoryHeaderAutoAssertion.Edit(AutoAssertionPolicy.RoomDescription,
            Header.Replace("  id: harbor", "  id: harbor\n  auto-assertion: room-description")));
        Assert.Null(StoryHeaderAutoAssertion.Edit(AutoAssertionPolicy.RoomDescription, "create the Quay\n"));
    }
}

[Collection(AppStateCollection.Name)]
public sealed class HeaderEditRouteTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "header-edit-" + Guid.NewGuid().ToString("N"));

    public HeaderEditRouteTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    private string StoryFile(string id, string text)
    {
        var folder = Path.Combine(_scratch, id);
        Directory.CreateDirectory(folder);
        var story = Path.Combine(folder, id + ".story");
        File.WriteAllText(story, text);
        return story;
    }

    private ShellWindow Window()
    {
        var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
        window.Show();
        return window;
    }

    private const string Harbor = "story\n  title: Harbor\n  id: harbor\n\ncreate the Quay\n  a room\n";

    [Fact]
    public Task a_toggle_edits_the_buffer_undoably_leaves_it_dirty_and_the_disk_untouched() =>
        HeadlessShell.RunAsync(async () =>
        {
            var story = StoryFile("harbor", Harbor);
            var window = Window();
            await window.OpenProjectAsync(StoryProject.Resolve(story)!);

            Assert.True(await window.ToggleShippedThemeAsync("paper"));

            Assert.Contains("  themes: paper\n", window.Editor.Document.Text);
            Assert.Equal(new[] { "paper" }, window.ShippedThemeIds());
            Assert.Equal(Harbor, File.ReadAllText(story));
            Assert.True(window.IsDirty(story));

            window.Editor.Undo();
            Assert.Equal(Harbor, window.Editor.Document.Text);
            window.Close();
        });

    [Fact]
    public Task the_menus_read_the_unsaved_buffer_not_the_disk() =>
        HeadlessShell.RunAsync(async () =>
        {
            var story = StoryFile("harbor", Harbor);
            var window = Window();
            await window.OpenProjectAsync(StoryProject.Resolve(story)!);
            window.Editor.Document.Text = Harbor.Replace("  id: harbor", "  id: harbor\n  auto-assertion: all-emitted-text\n  themes: retro-terminal");

            Assert.Equal(AutoAssertionPolicy.AllEmittedText, window.CurrentAutoAssertion());
            Assert.Equal(new[] { "retro-terminal" }, window.ShippedThemeIds());

            Assert.True(await window.SelectAutoAssertionAsync(null));
            Assert.Null(window.CurrentAutoAssertion());
            Assert.DoesNotContain("auto-assertion", window.Editor.Document.Text);
            Assert.Equal(Harbor, File.ReadAllText(story));
            window.Close();
        });

    [Fact]
    public Task with_no_story_block_the_menus_do_not_apply_and_an_edit_says_why() =>
        HeadlessShell.RunAsync(async () =>
        {
            var story = StoryFile("verbs", "grammar\n  verb take\n");
            var window = Window();
            Assert.False(window.HeaderEditsApply);
            await window.OpenProjectAsync(StoryProject.Resolve(story)!);

            Assert.False(window.HeaderEditsApply);
            Assert.Null(window.ShippedThemeIds());
            Assert.False(await window.ToggleShippedThemeAsync("paper"));
            Assert.Contains("Couldn’t update shipped themes", window.BottomText.Text);
            Assert.Equal("grammar\n  verb take\n", window.Editor.Document.Text);
            window.Close();
        });

    [Fact]
    public Task choosing_what_the_header_already_says_is_no_edit_and_no_dirty_tab() =>
        HeadlessShell.RunAsync(async () =>
        {
            var source = Harbor.Replace("  id: harbor", "  id: harbor\n  auto-assertion: room-description");
            var story = StoryFile("harbor", source);
            var window = Window();
            await window.OpenProjectAsync(StoryProject.Resolve(story)!);

            Assert.False(await window.SelectAutoAssertionAsync(AutoAssertionPolicy.RoomDescription));
            Assert.Equal(source, window.Editor.Document.Text);
            Assert.False(window.IsDirty(story));
            window.Close();
        });

    [Fact]
    public Task a_real_build_ships_exactly_the_themes_the_menu_toggled_on() =>
        HeadlessShell.RunAsync(async () =>
        {
            var folder = Path.Combine(_scratch, "lodge");
            Directory.CreateDirectory(folder);
            var story = Path.Combine(folder, "lodge.story");
            File.Copy(Path.Combine(RepoPaths.RepoRoot, "test-stories", "lodge", "lodge.story"), story);
            Assert.Empty(StoryHeaderThemes.Read(File.ReadAllText(story)));
            var previous = HostServices.Current;
            HostServices.Current = new NativeHostServices(CapabilityPaths.ToolchainRoot);
            try
            {
                var window = Window();
                await window.OpenProjectAsync(StoryProject.Resolve(story)!);
                Assert.True(await window.ToggleShippedThemeAsync("paper"));
                Assert.True(await window.ToggleShippedThemeAsync("system-6"));
                await window.SaveAsync();
                await window.BuildAsync();

                var shipped = Directory.EnumerateFileSystemEntries(Path.Combine(folder, "dist", "web", "lodge", "themes"))
                    .Select(Path.GetFileName).ToList();
                Assert.Contains("paper.css", shipped);
                Assert.Contains("system-6.css", shipped);
                Assert.Contains("system-6", shipped); // the theme's asset directory travels with it
                Assert.DoesNotContain("modern-dark.css", shipped);
                Assert.DoesNotContain("retro-terminal.css", shipped);
                window.Close();
            }
            finally
            {
                HostServices.Current = previous;
            }
        });
}
