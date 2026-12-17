// Last-good-IR retention behind the Index (parity row 33; ADR-258 D6), case for case with
// SharpeeIDETests/IRTreeStateTests.swift: a clean compile populates; a failed compile retains
// the last good IR marked stale (never blanks, never shows a failed compile's IR); a later clean
// compile un-stales; a story that has never compiled cleanly is empty with a stated reason; a
// switch of story never shows the old story's structure. Plus the Avalonia head's own case — a
// story just opened is "not yet checked", not "failed" — and the whole loop through the real
// compose, which is also how the IRs these cases fold are obtained.
//
// Real path (rule 13a): the in-repo devkit CLI's `compose --json` through ComposeCheck and
// NativeHostServices, as ComposeProblemsTests runs it. No IR here is hand-built.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using PaneHost.Hosting;
using PaneHost.Protocol;
using PaneHost.Shell;

namespace PaneHost.Tests;

public sealed class IRTreeStateTests : IDisposable
{
    private readonly string _folder = Directory.CreateTempSubdirectory("panehost-ir-tree-").FullName;

    public void Dispose() => Directory.Delete(_folder, recursive: true);

    private static string Story(string title) => $$"""
    story
      title: {{title}}
      authors:
        Tests
      id: probe
      story-version: 1.0.0
      ifid: 5A2E4B77-1C3D-4E5F-8A9B-0C1D2E3F4A5B

    create the Lab
      a room

      A small lab.

    create Alex
      a person
      playable
      starts in the Lab

      You.

    before the game starts
      change the player to Alex
    end before

    """;

    /// <summary>A story the analyzer refuses: the player is changed to someone never created.</summary>
    private static readonly string Broken = Story("Broken").Replace("change the player to Alex", "change the player to Nobody");

    private string StoryA => Path.Combine(_folder, "probe.story");

    /// <summary>Composes <paramref name="text"/> as <see cref="StoryA"/> through the real compose.</summary>
    private async Task<ComposeCheck.Result> ComposeAsync(string text)
    {
        await File.WriteAllTextAsync(StoryA, text);
        var cli = Path.Combine(RepoPaths.RepoRoot, "packages", "devkit", "dist", "cli.js");
        return await ComposeCheck.RunAsync(new NativeHostServices(null), RepoPaths.Node, new[] { cli },
            StoryA, new[] { new SourceFile(StoryA, null, text) }, _ => { }, CancellationToken.None);
    }

    private async Task<ComposeStoryIR> CleanIrAsync(string title)
    {
        var result = await ComposeAsync(Story(title));
        Assert.True(result.Exit == 0, $"the clean story did not compose: {string.Join("; ", result.Run?.Records.Select(r => r.Message) ?? Array.Empty<string>())}");
        return Assert.IsType<ComposeStoryIR>(result.Ir);
    }

    [Fact]
    public void a_story_just_opened_is_not_yet_checked()
    {
        var state = new IRTreeState();
        state.Reset(StoryA);
        Assert.Equal(new IRTreeDisplay(null, false, IRTreeState.NotYetCheckedReason), state.Display);
    }

    [Fact]
    public void a_story_that_never_compiled_cleanly_is_empty_with_its_reason()
    {
        var state = new IRTreeState();
        state.Reset(StoryA);
        state.Apply(StoryA, null);
        Assert.Equal(new IRTreeDisplay(null, false, IRTreeState.NeverCompiledReason), state.Display);
    }

    [Fact]
    public async Task a_clean_compile_populates_and_a_failed_one_retains_it_stale_until_a_clean_one_unstales()
    {
        var v1 = await CleanIrAsync("v1");
        var broken = await ComposeAsync(Broken);
        Assert.NotEqual(0, broken.Exit);
        Assert.Null(broken.Ir);
        Assert.Contains(broken.Run!.Records, r => r.Severity == ComposeSeverity.Error);

        var state = new IRTreeState();
        state.Apply(StoryA, v1);
        Assert.Equal(new IRTreeDisplay(v1, false, null), state.Display);

        state.Apply(StoryA, broken.Ir);
        Assert.Same(v1, state.Display.Ir);
        Assert.True(state.Display.Stale, "the Index keeps the last good IR, marked stale");

        var v2 = await CleanIrAsync("v2");
        state.Apply(StoryA, v2);
        Assert.Equal(new IRTreeDisplay(v2, false, null), state.Display);
        Assert.Equal("v2", state.Display.Ir!.Meta.Title);
    }

    [Fact]
    public async Task a_switch_to_a_story_that_never_compiled_never_shows_the_old_storys_structure()
    {
        var state = new IRTreeState();
        state.Apply(StoryA, await CleanIrAsync("A"));
        var storyB = Path.Combine(_folder, "other.story");

        state.Apply(storyB, null);
        Assert.Equal(new IRTreeDisplay(null, false, IRTreeState.NeverCompiledReason), state.Display);
        Assert.Equal(storyB, state.StoryFile);

        state.Reset(StoryA);
        Assert.Null(state.Display.Ir);
    }
}
