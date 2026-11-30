// The window title and its centred strip (parity row 7; GH #188), ported from
// WindowTitleTests.swift and StoryTitleBarTests.swift: the title derives from the composed
// story, falls back to the product name for every degenerate case, stays with the last good
// IR over a failed compile, never carries one story's title onto another, and is drawn on
// the window's centre line clear of the chrome band's buttons.
//
// The window cases run the real ShellWindow on the headless harness's RecordingPaneDoor
// (scaffolding for the panes, which the title does not read) and the real toolchain's
// `compose --json` on a scratch copy of test-stories/scullery.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using Avalonia;
using Avalonia.Controls;
using Avalonia.Threading;
using Avalonia.VisualTree;
using PaneHost.Hosting;
using PaneHost.Protocol;
using PaneHost.Shell;

namespace PaneHost.Tests;

[Collection(AppStateCollection.Name)]
public sealed class WindowTitleTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "title-" + Guid.NewGuid().ToString("N"));

    public WindowTitleTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    private static ComposeStoryIR Ir(string title, bool grammar = false) => new()
    {
        Format = "story language 2",
        LanguageVersion = "3.0.0",
        Meta = new ComposeStoryIRMeta
        {
            Title = title,
            Fields = new ComposeStoryIRFields { Authors = new[] { "A. Author" } },
        },
        GrammarFile = grammar ? new ComposeStoryIRGrammarFile { Name = "standard" } : null,
    };

    private ShellWindow Window()
    {
        var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
        window.Show();
        return window;
    }

    private static async Task WithToolchain(Func<Task> body)
    {
        var previous = HostServices.Current;
        HostServices.Current = new NativeHostServices(CapabilityPaths.ToolchainRoot);
        try { await body(); }
        finally { HostServices.Current = previous; }
    }

    /// <summary>An unbuilt scratch copy of test-stories/scullery, titled "The Scullery".</summary>
    private StoryProject Scullery()
    {
        var folder = Directory.CreateDirectory(Path.Combine(_scratch, "scullery")).FullName;
        File.Copy(Path.Combine(RepoPaths.RepoRoot, "test-stories", "scullery", "scullery.story"),
            Path.Combine(folder, "scullery.story"));
        return StoryProject.Resolve(Path.Combine(folder, "scullery.story"))!;
    }

    /// <summary>An unbuilt story nothing has compiled.</summary>
    private StoryProject Unbuilt(string id)
    {
        var folder = Directory.CreateDirectory(Path.Combine(_scratch, id)).FullName;
        File.WriteAllText(Path.Combine(folder, id + ".story"), "story\n  title: Unseen\n");
        return StoryProject.Resolve(Path.Combine(folder, id + ".story"))!;
    }

    /// <summary>Resizes the window and waits for the platform to apply it, which takes a dispatcher turn.</summary>
    private static async Task ResizeAsync(ShellWindow window, double width, double height)
    {
        window.Width = width;
        window.Height = height;
        for (var i = 0; i < 250 && Math.Abs(window.Bounds.Width - width) > 0.5; i++)
        {
            await Dispatcher.UIThread.InvokeAsync(() => { }, DispatcherPriority.Background);
            await Task.Delay(20);
        }
        Assert.Equal(width, window.Bounds.Width, 1.0);
    }

    /// <summary>The strip's horizontal extent in window coordinates.</summary>
    private static (double Left, double Right, double Middle) StripIn(ShellWindow window)
    {
        window.UpdateLayout();
        var strip = window.StoryTitle;
        var left = strip.TranslatePoint(new Point(0, 0), window)!.Value.X;
        var right = left + strip.Bounds.Width;
        return (left, right, (left + right) / 2);
    }

    // ── The derivation (WindowTitleTests.swift) ─────────────────────────────

    [Fact]
    public void a_composed_story_titles_the_window() =>
        Assert.Equal("The Folly at Fernhill", WindowTitle.For(Ir("The Folly at Fernhill")));

    [Fact]
    public void no_compose_means_the_product_name() =>
        Assert.Equal(AppIdentity.ProductName, WindowTitle.For(null));

    [Fact]
    public void a_grammar_file_is_not_a_story_and_keeps_the_product_name() =>
        Assert.Equal(AppIdentity.ProductName, WindowTitle.For(Ir("standard", grammar: true)));

    [Fact]
    public void a_blank_title_falls_back_to_the_product_name()
    {
        Assert.Equal(AppIdentity.ProductName, WindowTitle.For(Ir("   ")));
        Assert.Equal(AppIdentity.ProductName, WindowTitle.For(Ir("")));
    }

    [Fact]
    public void surrounding_whitespace_is_trimmed_not_displayed() =>
        Assert.Equal("Fernhill", WindowTitle.For(Ir("  Fernhill \n")));

    // ── The window and its strip ────────────────────────────────────────────

    [Fact]
    public Task the_window_and_the_strip_show_the_product_name_until_a_story_is_composed() =>
        HeadlessShell.RunAsync(async () =>
        {
            var window = Window();
            Assert.Equal(AppIdentity.ProductName, window.Title);
            Assert.Equal(AppIdentity.ProductName, window.StoryTitle.Text);

            // Opened but never compiled: the folder's name is not the work's name.
            await window.OpenProjectAsync(Unbuilt("pantry"));
            Assert.Equal(AppIdentity.ProductName, window.Title);
            Assert.Equal(AppIdentity.ProductName, window.StoryTitle.Text);
            window.Close();
        });

    [Fact]
    public Task a_check_titles_the_window_and_a_failed_one_keeps_the_title() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = Window();
            await window.OpenProjectAsync(Scullery());

            await window.ComposeAsync();
            Assert.Equal("gate-clean", window.BuildPill.Text);
            Assert.Equal("The Scullery", window.Title);
            Assert.Equal("The Scullery", window.StoryTitle.Text);

            // A broken edit: the last good IR stays, and the title stays with it.
            window.Editor.Document.Insert(window.Editor.Document.TextLength, "\ncreate the jug\n  a thing\n  in the Nowhere\n");
            await window.ComposeAsync();
            Assert.Equal("gate errors", window.BuildPill.Text);
            Assert.Equal("The Scullery", window.Title);
            Assert.Equal("The Scullery", window.StoryTitle.Text);
            window.Close();
        }));

    [Fact]
    public Task an_edited_title_retitles_the_window_on_the_next_check() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = Window();
            await window.OpenProjectAsync(Scullery());
            await window.ComposeAsync();
            Assert.Equal("The Scullery", window.Title);

            window.Editor.Document.Text = window.Editor.Text.Replace("title: The Scullery", "title: The Larder");
            await window.ComposeAsync();

            Assert.Equal("gate-clean", window.BuildPill.Text);
            Assert.Equal("The Larder", window.Title);
            Assert.Equal("The Larder", window.StoryTitle.Text);
            window.Close();
        }));

    [Fact]
    public Task one_storys_title_never_stays_on_another_or_on_the_empty_shell() =>
        HeadlessShell.RunAsync(() => WithToolchain(async () =>
        {
            var window = Window();
            await window.OpenProjectAsync(Scullery());
            await window.ComposeAsync();
            Assert.Equal("The Scullery", window.Title);

            await window.OpenProjectAsync(Unbuilt("pantry"));
            Assert.Equal(AppIdentity.ProductName, window.Title);
            Assert.Equal(AppIdentity.ProductName, window.StoryTitle.Text);

            await window.OpenProjectAsync(Scullery2());
            await window.ComposeAsync();
            Assert.Equal("The Scullery", window.Title);
            window.ShowEmptyState();
            Assert.Equal(AppIdentity.ProductName, window.Title);
            Assert.Equal(AppIdentity.ProductName, window.StoryTitle.Text);
            Assert.Null(window.IndexState.Display.Ir);
            window.Close();
        }));

    /// <summary>A second scratch copy of scullery, in its own folder.</summary>
    private StoryProject Scullery2()
    {
        var folder = Directory.CreateDirectory(Path.Combine(_scratch, "again", "scullery")).FullName;
        File.Copy(Path.Combine(RepoPaths.RepoRoot, "test-stories", "scullery", "scullery.story"),
            Path.Combine(folder, "scullery.story"));
        return StoryProject.Resolve(Path.Combine(folder, "scullery.story"))!;
    }

    [Fact]
    public Task the_title_is_centred_on_the_window_and_stays_centred_when_it_resizes() =>
        HeadlessShell.RunAsync(async () =>
        {
            var window = Window();
            await ResizeAsync(window, 1400, 900);
            Assert.Equal(700, StripIn(window).Middle, 2.0);

            await ResizeAsync(window, 1000, 700);
            Assert.Equal(500, StripIn(window).Middle, 2.0);
            window.Close();
        });

    [Fact]
    public Task a_long_title_is_trimmed_clear_of_the_bands_buttons() =>
        HeadlessShell.RunAsync(async () =>
        {
            var window = Window();
            await ResizeAsync(window, 700, 500);
            window.StoryTitle.Text = string.Join(" ", Enumerable.Repeat("An Exceedingly Long Title", 12));

            var strip = StripIn(window);
            var compose = window.FindControl<Button>("ComposeButton")!;
            var light = window.FindControl<Button>("LightButton")!;
            var composeRight = compose.TranslatePoint(new Point(compose.Bounds.Width, 0), window)!.Value.X;
            var lightLeft = light.TranslatePoint(new Point(0, 0), window)!.Value.X;

            Assert.True(strip.Left > composeRight, $"the title starts at {strip.Left}, under Compose ending at {composeRight}");
            Assert.True(strip.Right < lightLeft, $"the title ends at {strip.Right}, under Light starting at {lightLeft}");
            Assert.Equal(350, strip.Middle, 2.0);
            window.Close();
        });
}
