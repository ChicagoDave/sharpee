// The Play header's remembered setting in ShellState — the theme pick — and the rule that
// writing one key keeps every other: before it existed, setting LastStoryFile rewrote the
// whole file. That rule is also what leaves 2.0.2's `playAfterBuild` entry where it is,
// unread, now that its setting is gone (ADR-411 D11, D13).
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using System.Text.Json.Nodes;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class ShellStatePlaySettingsTests : IDisposable
{
    private readonly string _dir = Path.Combine(HeadlessShell.ScratchRoot, "state-play-" + Guid.NewGuid().ToString("N"));

    public ShellStatePlaySettingsTests()
    {
        Directory.CreateDirectory(_dir);
        ShellState.DirectoryOverride = _dir;
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_dir, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    private JsonObject Stored() => (JsonObject)JsonNode.Parse(File.ReadAllText(Path.Combine(_dir, "shell-state.json")))!;

    [Fact]
    public void an_entry_2_0_2_wrote_for_the_setting_that_is_gone_is_left_as_it_was()
    {
        File.WriteAllText(Path.Combine(_dir, "shell-state.json"), "{\"playAfterBuild\":false}");

        ShellState.PlayThemeChoice = "paper";

        Assert.Equal("paper", ShellState.PlayThemeChoice);
        Assert.False(Stored()["playAfterBuild"]!.GetValue<bool>());
    }

    [Fact]
    public void the_theme_pick_is_remembered_and_story_default_removes_it()
    {
        Assert.Null(ShellState.PlayThemeChoice);
        ShellState.PlayThemeChoice = "paper";
        Assert.Equal("paper", ShellState.PlayThemeChoice);
        ShellState.PlayThemeChoice = null;
        Assert.Null(ShellState.PlayThemeChoice);
        Assert.False(Stored().ContainsKey("playThemeChoice"));
    }

    [Fact]
    public void writing_one_setting_keeps_the_others()
    {
        var story = Path.Combine(_dir, "harbor.story");
        File.WriteAllText(story, "story\n");
        ShellState.PlayThemeChoice = "modern-dark";
        ShellState.ReopenLastStory = true;

        ShellState.LastStoryFile = story;

        Assert.Equal("modern-dark", ShellState.PlayThemeChoice);
        Assert.True(ShellState.ReopenLastStory);
        Assert.Equal(story, ShellState.LastStoryFile);
        Assert.Equal(new[] { story }, ShellState.Recent);

        ShellState.PlayThemeChoice = "paper";
        Assert.Equal(story, ShellState.LastStoryFile);
    }

    [Fact]
    public void an_unreadable_file_reads_as_the_defaults()
    {
        File.WriteAllText(Path.Combine(_dir, "shell-state.json"), "{ not json");
        Assert.False(ShellState.ReopenLastStory);
        Assert.Null(ShellState.PlayThemeChoice);

        // And a setting written over it starts a readable file, holding that setting.
        ShellState.PlayThemeChoice = "paper";
        Assert.Equal("paper", ShellState.PlayThemeChoice);
        Assert.Equal("paper", Stored()["playThemeChoice"]!.GetValue<string>());
    }
}
