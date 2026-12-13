// The story scaffold and where new stories land (parity row 12), ported from
// StoryScaffoldTests.swift and StoryHomeTests.swift: what Create writes and refuses, that the
// folder is the author's title and the file a kebab id, and that an occupied folder is
// refused by its full path and left untouched.
//
// REAL PATH (rule 13a): every case writes real files on real disk. The template is a
// hand-written one where a case pins the substitution itself, and devkit's own
// `story.story.template` where it pins what ships: from the checkout, and from the staged
// toolchain (SHARPEE_IDE_TOOLCHAIN), whose scaffold is then composed by the real
// `sharpee compose --json`. Those two cases fail, and do not skip, when the variable is unset.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using System.Diagnostics;
using System.Text.Json;
using System.Text.RegularExpressions;
using PaneHost.Hosting;
using PaneHost.Shell;

namespace PaneHost.Tests;

public sealed class StoryScaffoldTests : IDisposable
{
    private const string IfidLine = "ifid: [0-9A-F]{8}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{4}-[0-9A-F]{12}";

    private readonly string _scratch = Path.Combine(Path.GetTempPath(), "panehost-scaffold-" + Guid.NewGuid().ToString("N"));
    private readonly string _templates;
    private readonly string _root;

    public StoryScaffoldTests()
    {
        _templates = Directory.CreateDirectory(Path.Combine(_scratch, "template")).FullName;
        _root = Path.Combine(_scratch, "home");
        File.WriteAllText(Path.Combine(_templates, StoryScaffold.TemplateName),
            "story\n  title: {{STORY_TITLE}}\n  authors:\n    {{AUTHOR}}\n  id: {{STORY_ID}}\n"
            + "  story-version: 0.1.0\n  ifid: {{IFID}}\n  description: {{DESCRIPTION}}\n");
        // The real devkit template directory holds this sibling; the scaffold must ignore it.
        File.WriteAllText(Path.Combine(_templates, "package.json.template"), "{\"name\":\"{{STORY_ID}}\"}");
    }

    public void Dispose()
    {
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    private static StoryScaffold.Info Info(string title) => new(title, "Ada", "An adventure");

    private static string RealTemplates => Path.Combine(RepoPaths.RepoRoot, "packages", "devkit", "templates", "story-chord");

    private static List<string> Entries(string directory) =>
        Directory.EnumerateFileSystemEntries(directory).Select(Path.GetFileName).OfType<string>()
            .OrderBy(name => name, StringComparer.Ordinal).ToList();

    // ── The scaffold ────────────────────────────────────────────────────────

    [Fact]
    public void the_story_id_is_kebab_case()
    {
        Assert.Equal("the-lost-key", StoryScaffold.StoryId("The Lost Key"));
        Assert.Equal("spaces-symbols", StoryScaffold.StoryId("  Spaces & Symbols!! "));
        Assert.Equal("my-story", StoryScaffold.StoryId("***"));
    }

    [Fact]
    public void create_writes_the_substituted_story_its_config_and_a_gitignore_and_nothing_else()
    {
        var directory = Path.Combine(_scratch, "the-lost-key");

        var storyFile = StoryScaffold.Create(directory, Info("The Lost Key"), _templates);

        Assert.Equal(Path.Combine(directory, "the-lost-key.story"), storyFile);
        var story = File.ReadAllText(storyFile);
        Assert.Contains("title: The Lost Key", story);
        Assert.Contains("authors:\n    Ada", story);
        Assert.Contains("id: the-lost-key", story);
        Assert.Contains("description: An adventure", story);
        Assert.Matches(IfidLine, story);
        Assert.DoesNotContain("{{", story);
        // No package.json, no src/, no tsconfig: a `.story` needs none of them.
        Assert.Equal(new[] { ".gitignore", "the-lost-key.config.json", "the-lost-key.story" }, Entries(directory));
        Assert.Equal("dist/\n*.log\n.DS_Store", File.ReadAllText(Path.Combine(directory, ".gitignore")));
    }

    [Fact]
    public void create_writes_the_config_sidecar_and_the_header_renders_the_same_ifid()
    {
        var directory = Path.Combine(_scratch, "the-lost-key");

        var storyFile = StoryScaffold.Create(directory, Info("The Lost Key"), _templates);

        using var config = JsonDocument.Parse(File.ReadAllText(Path.Combine(directory, "the-lost-key.config.json")));
        Assert.Equal(1, config.RootElement.GetProperty("version").GetInt32());
        var ifid = config.RootElement.GetProperty("ifid").GetString();
        // One mint, two renderings: two mints would be two identities for one story.
        Assert.Equal(ifid, StoryHeaderIFID.Read(File.ReadAllText(storyFile)));
        Assert.Equal(ifid, StoryConfigStore.Read(StoryConfigStore.PathFor(storyFile)).Config?.Ifid);
    }

    [Fact]
    public void an_occupied_folder_is_refused_and_left_as_it_was()
    {
        var directory = Directory.CreateDirectory(Path.Combine(_scratch, "occupied")).FullName;
        File.WriteAllText(Path.Combine(directory, "existing.txt"), "x");

        var refusal = Assert.Throws<StoryDirectoryNotEmptyException>(() => StoryScaffold.Create(directory, Info("X"), _templates));

        Assert.Contains("occupied", refusal.Message);
        Assert.Equal(new[] { "existing.txt" }, Entries(directory));
    }

    [Fact]
    public void a_missing_template_is_refused_before_anything_is_created()
    {
        var directory = Path.Combine(_scratch, "new");
        var empty = Directory.CreateDirectory(Path.Combine(_scratch, "empty-templates")).FullName;

        var refusal = Assert.Throws<StoryTemplateMissingException>(() => StoryScaffold.Create(directory, Info("X"), empty));

        Assert.Equal("Story template is missing: story.story.template", refusal.Message);
        Assert.False(Directory.Exists(directory));
    }

    // ── What ships ──────────────────────────────────────────────────────────

    [Fact]
    public void the_default_template_directory_is_the_toolchains_and_a_scaffold_from_it_composes_clean()
    {
        var toolchain = CapabilityPaths.ToolchainRoot;
        // No template directory passed: the path the running app takes.
        Assert.Equal(Path.Combine(toolchain, "devkit", "templates", "story-chord"), RepoPaths.StoryTemplates);
        var directory = Path.Combine(_scratch, "Fresh Adventure");

        var project = StoryScaffold.CreateAt(directory, "Fresh Adventure");

        Assert.Equal("fresh-adventure", project.Id);
        var rendered = File.ReadAllText(project.StoryFile);
        Assert.Contains("title: Fresh Adventure", rendered);
        Assert.Contains("authors:\n    " + StoryScaffold.DefaultAuthor(), rendered);
        Assert.Contains("description: An interactive fiction adventure", rendered);
        Assert.Matches(IfidLine, rendered);
        Assert.DoesNotContain("{{", rendered);
        Assert.Equal(new[] { ".gitignore", "fresh-adventure.config.json", "fresh-adventure.story" }, Entries(directory));

        // Template, scaffold and compiler agree: the real CLI composes it with no diagnostics.
        var shim = Path.Combine(toolchain, "bin", CapabilityPaths.ShimLeaf);
        using var compose = Process.Start(new ProcessStartInfo(shim)
        {
            ArgumentList = { "compose", project.StoryFile, "--json" },
            RedirectStandardOutput = true,
            RedirectStandardError = true,
            UseShellExecute = false,
        })!;
        var stdout = compose.StandardOutput.ReadToEnd();
        var stderr = compose.StandardError.ReadToEnd();
        Assert.True(compose.WaitForExit(60_000), "compose did not finish");
        Assert.True(compose.ExitCode == 0, $"compose exited {compose.ExitCode}: {stdout}{stderr}");
        using var payload = JsonDocument.Parse(stdout);
        Assert.Equal(0, payload.RootElement.GetProperty("diagnostics").GetArrayLength());
        var meta = payload.RootElement.GetProperty("ir").GetProperty("meta");
        Assert.Equal("Fresh Adventure", meta.GetProperty("title").GetString());
        Assert.Equal("fresh-adventure", meta.GetProperty("fields").GetProperty("id").GetString());
    }

    [Fact]
    public void the_toolchains_template_is_the_checkouts_own_byte_for_byte()
    {
        var vendored = Path.Combine(CapabilityPaths.ToolchainRoot, "devkit", "templates", "story-chord", StoryScaffold.TemplateName);

        Assert.Equal(File.ReadAllBytes(Path.Combine(RealTemplates, StoryScaffold.TemplateName)), File.ReadAllBytes(vendored));
    }

    [Fact]
    public void the_default_author_is_never_blank()
    {
        Assert.False(string.IsNullOrWhiteSpace(StoryScaffold.DefaultAuthor()));
    }

    // ── Where new stories land (StoryHomeTests.swift) ───────────────────────

    [Fact]
    public void the_project_directory_is_the_title_under_the_root()
    {
        Assert.Equal(Path.Combine(_root, "The Lost Key"), StoryHome.ProjectDirectory("The Lost Key", _root));
        Assert.Equal(Path.Combine(StoryHome.DefaultRoot, "The Lost Key"), StoryHome.ProjectDirectory("The Lost Key"));
    }

    [Theory]
    [InlineData("The Lost Key", "The Lost Key")]
    [InlineData("  Spaces & Symbols!! ", "Spaces & Symbols!!")]
    [InlineData("Act 1: Arrival", "Act 1- Arrival")]
    [InlineData("   ", "My Story")]
    public void the_project_directory_uses_the_one_folder_naming_rule(string title, string folder)
    {
        // Spelled out, not compared with the function the implementation calls.
        Assert.Equal(folder, Path.GetFileName(StoryHome.ProjectDirectory(title, _root)));
        Assert.Equal(folder, StoryLocationMirror.FolderName(title));
    }

    [Fact]
    public void the_project_directory_takes_the_running_platforms_side_of_that_rule()
    {
        // Until 2026-12-13 this was a row above that expected "***" everywhere. Windows
        // cannot make that folder, so there the title sanitises to nothing.
        var folder = OperatingSystem.IsWindows() ? "My Story" : "***";

        Assert.Equal(folder, Path.GetFileName(StoryHome.ProjectDirectory("***", _root)));
    }

    [Fact]
    public void resolve_then_scaffold_writes_the_story_under_a_root_that_did_not_exist()
    {
        Assert.False(Directory.Exists(_root));

        var target = StoryHome.ResolveNewProjectDirectory("The Lost Key", _root);
        Assert.False(Directory.Exists(_root), "resolving creates nothing");
        StoryScaffold.Create(target, Info("The Lost Key"), _templates);

        // The folder is the author's title; the file inside keeps the kebab id.
        var story = Path.Combine(_root, "The Lost Key", "the-lost-key.story");
        Assert.True(File.Exists(story));
        var contents = File.ReadAllText(story);
        Assert.Contains("title: The Lost Key", contents);
        Assert.Contains("id: the-lost-key", contents);
    }

    [Fact]
    public void an_occupied_target_is_refused_with_its_full_path_and_left_untouched()
    {
        var target = Directory.CreateDirectory(Path.Combine(_root, "The Lost Key")).FullName;
        var existing = Path.Combine(target, "the-lost-key.story");
        File.WriteAllText(existing, "story\n  title: Someone Else's Work\n");
        var before = File.ReadAllBytes(existing);

        var byTitle = Assert.Throws<StoryAlreadyExistsException>(() => StoryHome.ResolveNewProjectDirectory("The Lost Key", _root));
        var created = Assert.Throws<StoryAlreadyExistsException>(() => StoryScaffold.CreateAt(target, "The Lost Key", RealTemplates));

        Assert.Equal(target, byTitle.Directory);
        Assert.Equal($"A story already exists at {target}.", byTitle.Message);
        Assert.Equal("Choose a different title, or open the existing story.", byTitle.RecoverySuggestion);
        Assert.Equal(target, created.Directory);
        Assert.Equal(before, File.ReadAllBytes(existing));
        // No .gitignore, no config, no second story file.
        Assert.Equal(new[] { "the-lost-key.story" }, Entries(target));
    }

    [Fact]
    public void a_hidden_only_folder_is_not_a_collision()
    {
        var target = Directory.CreateDirectory(Path.Combine(_root, "The Folly")).FullName;
        File.WriteAllText(Path.Combine(target, ".DS_Store"), "");

        Assert.Equal(target, StoryHome.ResolveNewProjectDirectory("The Folly", _root));
        var project = StoryScaffold.CreateAt(target, "The Folly", RealTemplates);

        Assert.Equal(Path.Combine(target, "the-folly.story"), project.StoryFile);
        Assert.True(File.Exists(project.StoryFile));
    }

    [Fact]
    public void an_intermediate_folder_the_author_named_is_created()
    {
        var directory = Path.Combine(_root, "Work", "2026", "Fernhill");

        var project = StoryScaffold.CreateAt(directory, "Fernhill", RealTemplates);

        Assert.Equal(Path.Combine(directory, "fernhill.story"), project.StoryFile);
        Assert.True(File.Exists(project.StoryFile));
        Assert.True(File.Exists(Path.Combine(directory, ".gitignore")));
    }
}
