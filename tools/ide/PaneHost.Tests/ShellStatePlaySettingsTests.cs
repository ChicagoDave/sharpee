// The Play header's two remembered settings in ShellState — Play after build and the theme
// pick — and the rule that writing one key keeps every other: before they existed, setting
// LastStoryFile rewrote the whole file.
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
    public void play_after_build_is_on_until_turned_off_and_remembered()
    {
        Assert.True(ShellState.PlayAfterBuild);
        ShellState.PlayAfterBuild = false;
        Assert.False(ShellState.PlayAfterBuild);
        Assert.False(Stored()["playAfterBuild"]!.GetValue<bool>());
        ShellState.PlayAfterBuild = true;
        Assert.True(ShellState.PlayAfterBuild);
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
        ShellState.PlayAfterBuild = false;

        ShellState.LastStoryFile = story;

        Assert.Equal("modern-dark", ShellState.PlayThemeChoice);
        Assert.False(ShellState.PlayAfterBuild);
        Assert.Equal(story, ShellState.LastStoryFile);
        Assert.Equal(new[] { story }, ShellState.Recent);

        ShellState.PlayThemeChoice = "paper";
        Assert.Equal(story, ShellState.LastStoryFile);
    }

    [Fact]
    public void an_unreadable_file_reads_as_the_defaults()
    {
        File.WriteAllText(Path.Combine(_dir, "shell-state.json"), "{ not json");
        Assert.True(ShellState.PlayAfterBuild);
        Assert.Null(ShellState.PlayThemeChoice);
    }
}
