// File ▸ New Import… and Edit ▸ Extract Selection to Import… (parity row 30, GH #288).
// Ported from SharpeeIDETests/ImportRefactorTests.swift and EditorImportCommandTests.swift,
// fixture for fixture, plus a real-path case: a declaration extracted from a copy of lodge
// in the real window, saved, and composed gate-clean by the vendored toolchain, so the
// import line resolves to the fragment the command wrote.
//
// Public interface: xunit test classes, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using PaneHost.Hosting;
using PaneHost.Protocol;
using PaneHost.Shell;

namespace PaneHost.Tests;

public sealed class ImportRefactorTests
{
    private const string Source =
        "story\n  title: Harbor\n  id: harbor\n\n" +
        "create the Quay\n  a room\n\n  Salt air.\n\n" +
        "define phrase gull-cry\n  A gull cries.\nend phrase\n\n" +
        "create the Pier\n  a room\n\n  Planks.\n";

    private static ImportExtraction Extract(string source, int start, int length, string name = "x")
    {
        var extraction = ImportRefactor.Extraction(source, start, length, name, out var refusal);
        Assert.True(extraction is not null, refusal?.Message);
        return extraction!;
    }

    private static ImportRefusal Refused(string source, int start, int length)
    {
        Assert.Null(ImportRefactor.Extraction(source, start, length, "x", out var refusal));
        return refusal!;
    }

    [Fact]
    public void a_name_is_trimmed_and_otherwise_kept_as_typed()
    {
        Assert.Equal("regions/harbor", ImportRefactor.ValidatedName("  regions/harbor ", out _));
        Assert.Equal("regions/harbor", ImportRefactor.ValidatedName("regions/harbor/", out _));
        Assert.Equal("npc-teisha", ImportRefactor.ValidatedName("npc-teisha", out _));
    }

    [Theory]
    [InlineData("harbor.chord")]
    [InlineData("harbor.CHORD")]
    [InlineData("harbor.story")]
    public void an_extension_is_refused_because_the_compiler_appends_it(string raw)
    {
        Assert.Null(ImportRefactor.ValidatedName(raw, out var refusal));
        Assert.Contains("extension", refusal!.Message);
    }

    [Theory]
    [InlineData("")]
    [InlineData("/abs")]
    [InlineData("~/x")]
    [InlineData("../up")]
    [InlineData("a/../b")]
    [InlineData("a//b")]
    [InlineData("a/./b")]
    [InlineData("say \"hi\"")]
    [InlineData("back\\slash")]
    public void names_that_leave_the_story_folder_or_break_the_line_are_refused(string raw)
    {
        Assert.Null(ImportRefactor.ValidatedName(raw, out var refusal));
        Assert.NotNull(refusal);
    }

    [Fact]
    public void the_fragment_lives_under_the_story_folder_and_the_line_has_no_extension()
    {
        Assert.Equal(Path.Combine("/s", "regions", "harbor.chord"), ImportRefactor.FragmentPath("regions/harbor", "/s"));
        Assert.Equal("import \"regions/harbor\"", ImportRefactor.ImportLine("regions/harbor"));
    }

    [Fact]
    public void a_selection_inside_one_declaration_snaps_to_the_whole_of_it()
    {
        var extraction = Extract(Source, Source.IndexOf("Salt", StringComparison.Ordinal), 4, "quay");
        Assert.Equal("create the Quay\n  a room\n\n  Salt air.\n", extraction.FragmentText);
        Assert.Equal("import \"quay\"\n", extraction.Replacement);
        Assert.Equal(extraction.FragmentText, Source.Substring(extraction.Offset, extraction.Length));
    }

    [Fact]
    public void a_selection_spanning_two_declarations_takes_both_whole()
    {
        var start = Source.IndexOf("Salt", StringComparison.Ordinal);
        var end = Source.IndexOf("A gull", StringComparison.Ordinal) + 2;
        Assert.Equal("create the Quay\n  a room\n\n  Salt air.\n\ndefine phrase gull-cry\n  A gull cries.\nend phrase\n",
            Extract(Source, start, end - start).FragmentText);
    }

    [Fact]
    public void a_selection_starting_on_a_blank_line_starts_at_the_next_declaration()
    {
        var start = Source.IndexOf("\n\ndefine phrase", StringComparison.Ordinal) + 1;
        var end = Source.IndexOf("end phrase", StringComparison.Ordinal) + 3;
        Assert.Equal("define phrase gull-cry\n  A gull cries.\nend phrase\n", Extract(Source, start, end - start).FragmentText);
    }

    [Fact]
    public void a_selection_in_the_last_declaration_runs_to_the_end_of_the_file()
    {
        var extraction = Extract(Source, Source.IndexOf("the Pier", StringComparison.Ordinal), 8);
        Assert.Equal("create the Pier\n  a room\n\n  Planks.\n", extraction.FragmentText);
        Assert.Equal("import \"x\"\n", extraction.Replacement);
    }

    [Fact]
    public void the_import_line_drops_its_newline_when_the_moved_text_had_none()
    {
        const string tail = "create the Pier\n  a room\n\n  Planks.";
        var extraction = Extract(tail, 0, 6);
        Assert.Equal(tail + "\n", extraction.FragmentText);
        Assert.Equal("import \"x\"", extraction.Replacement);
    }

    [Fact]
    public void a_comment_run_moves_as_its_own_construct() =>
        Assert.Equal("## The harbour.\n## Two lines.\n",
            Extract("## The harbour.\n## Two lines.\n\ncreate the Quay\n  a room\n", 3, 2).FragmentText);

    [Fact]
    public void an_empty_selection_is_refused() => Assert.Contains("Select", Refused(Source, 40, 0).Message);

    [Fact]
    public void a_selection_of_only_blank_lines_is_refused()
    {
        const string source = "create the Quay\n  a room\n\n\n\ncreate the Pier\n  a room\n";
        Refused(source, source.IndexOf("\n\n\n", StringComparison.Ordinal) + 1, 1);
    }

    [Fact]
    public void a_selection_reaching_the_story_header_is_refused_in_plain_words()
    {
        var refusal = Refused(Source, Source.IndexOf("title: Harbor", StringComparison.Ordinal), 13);
        Assert.Contains("story header", refusal.Message);
        Assert.DoesNotContain("ADR", refusal.Message);
    }

    [Fact]
    public void an_import_line_inside_the_selection_moves_too_because_imports_nest()
    {
        const string source = "create the Quay\n  a room\n\nimport \"npcs/teisha\"\n\ncreate the Pier\n  a room\n";
        Assert.Equal(source, Extract(source, 0, source.Length).FragmentText);
    }
}

[Collection(AppStateCollection.Name)]
public sealed class ImportCommandTests : IDisposable
{
    private readonly string _scratch = Path.Combine(HeadlessShell.ScratchRoot, "imports-" + Guid.NewGuid().ToString("N"));

    public ImportCommandTests()
    {
        Directory.CreateDirectory(_scratch);
        ShellState.DirectoryOverride = Path.Combine(_scratch, "state");
    }

    public void Dispose()
    {
        ShellState.DirectoryOverride = null;
        try { Directory.Delete(_scratch, recursive: true); } catch { /* a leftover temp dir is not a failure */ }
    }

    private const string Harbor =
        "story\n  title: Harbor\n  id: harbor\n\ncreate the Quay\n  a room\n\n  Salt air.\n\ncreate the Pier\n  a room\n\n  Planks.\n";

    private async Task<(ShellWindow Window, string Story)> OpenHarborAsync()
    {
        var folder = Path.Combine(_scratch, "harbor");
        Directory.CreateDirectory(folder);
        var story = Path.Combine(folder, "harbor.story");
        File.WriteAllText(story, Harbor);
        var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
        window.Show();
        await window.OpenProjectAsync(StoryProject.Resolve(story)!);
        return (window, story);
    }

    [Fact]
    public Task new_import_imports_an_empty_unsaved_file_at_the_carets_line_and_opens_it() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, story) = await OpenHarborAsync();
            Assert.True(window.ImportCommandsApply);
            window.Editor.CaretOffset = Harbor.IndexOf("Salt", StringComparison.Ordinal) + 2;

            var fragment = await window.NewImportNamedAsync("regions/harbor");

            Assert.Equal(Path.Combine(Path.GetDirectoryName(story)!, "regions", "harbor.chord"), fragment);
            // The new file is in view, empty and unsaved; nothing is on disk for it, folder included.
            Assert.Equal(string.Empty, window.Editor.Document.Text);
            Assert.True(window.IsDirty(fragment!));
            Assert.False(Directory.Exists(Path.GetDirectoryName(fragment!)));
            // The story's buffer took the line at the start of the caret's line.
            await window.OpenAsync(story);
            Assert.Contains("  a room\n\nimport \"regions/harbor\"\n  Salt air.\n", window.Editor.Document.Text);
            Assert.True(window.IsDirty(story));
            Assert.Equal(Harbor, File.ReadAllText(story));
            window.Close();
        });

    [Fact]
    public Task new_import_refuses_to_overwrite_a_fragment_and_leaves_the_buffer_alone() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, story) = await OpenHarborAsync();
            var existing = Path.Combine(Path.GetDirectoryName(story)!, "quay.chord");
            File.WriteAllText(existing, "create the Bollard\n  a thing\n");

            Assert.Null(await window.NewImportNamedAsync("quay"));

            Assert.Contains("quay.chord already exists", window.LastImportRefusal?.Message);
            Assert.Equal("create the Bollard\n  a thing\n", File.ReadAllText(existing));
            Assert.Equal(Harbor, window.Editor.Document.Text);
            window.Close();
        });

    [Fact]
    public Task extract_moves_whole_declarations_to_a_new_file_and_leaves_the_import_line_in_place() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, story) = await OpenHarborAsync();
            window.Editor.Select(Harbor.IndexOf("Salt", StringComparison.Ordinal), 4);

            var fragment = await window.ExtractSelectionNamedAsync("quay");

            Assert.Equal("create the Quay\n  a room\n\n  Salt air.\n", window.CurrentText(fragment!));
            Assert.False(File.Exists(fragment));
            await window.OpenAsync(story);
            Assert.Equal(Harbor.Replace("create the Quay\n  a room\n\n  Salt air.\n", "import \"quay\"\n"), window.Editor.Document.Text);
            window.Close();
        });

    [Fact]
    public Task one_undo_takes_back_a_new_import_from_the_new_files_tab() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, story) = await OpenHarborAsync();
            var fragment = (await window.NewImportNamedAsync("quay"))!;

            window.UndoInEditor();

            Assert.Null(window.CurrentText(fragment));
            Assert.False(File.Exists(fragment));
            Assert.Equal(Harbor, window.CurrentText(story));
            window.Close();
        });

    [Fact]
    public Task one_undo_and_one_redo_move_an_extract_from_the_story() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, story) = await OpenHarborAsync();
            window.Editor.Select(Harbor.IndexOf("Salt", StringComparison.Ordinal), 4);
            var fragment = (await window.ExtractSelectionNamedAsync("quay"))!;
            var moved = window.CurrentText(fragment);
            var importing = window.CurrentText(story);
            await window.OpenAsync(story);

            window.UndoInEditor();

            Assert.Equal(Harbor, window.CurrentText(story));
            Assert.Null(window.CurrentText(fragment));

            window.RedoInEditor();

            Assert.Equal(importing, window.CurrentText(story));
            Assert.Equal(moved, window.CurrentText(fragment));
            Assert.False(File.Exists(fragment));
            window.Close();
        });

    [Fact]
    public Task extract_refuses_the_story_header_before_touching_anything() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, story) = await OpenHarborAsync();
            window.Editor.Select(Harbor.IndexOf("title: Harbor", StringComparison.Ordinal), 5);

            Assert.Null(await window.ExtractSelectionNamedAsync("header"));

            Assert.Contains("story header", window.LastImportRefusal?.Message);
            Assert.False(File.Exists(Path.Combine(Path.GetDirectoryName(story)!, "header.chord")));
            Assert.Equal(Harbor, window.Editor.Document.Text);
            window.Close();
        });

    [Fact]
    public Task extract_from_a_fragment_nests_the_new_import_inside_it() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, story) = await OpenHarborAsync();
            var folder = Path.GetDirectoryName(story)!;
            var regions = Path.Combine(folder, "regions.chord");
            File.WriteAllText(regions, "create the Dock\n  a room\n\n  Tar.\n");
            await window.OpenAsync(regions);
            window.Editor.Select(2, 3);

            var fragment = await window.ExtractSelectionNamedAsync("regions/dock");

            Assert.Equal(Path.Combine(folder, "regions", "dock.chord"), fragment);
            await window.OpenAsync(regions);
            Assert.Equal("import \"regions/dock\"\n", window.Editor.Document.Text);
            window.Close();
        });

    [Fact]
    public Task the_commands_do_not_apply_to_a_file_that_is_not_chord() =>
        HeadlessShell.RunAsync(async () =>
        {
            var (window, story) = await OpenHarborAsync();
            var notes = Path.Combine(Path.GetDirectoryName(story)!, "notes.md");
            File.WriteAllText(notes, "# Notes\n");
            await window.OpenAsync(notes);

            Assert.False(window.ImportCommandsApply);
            Assert.Null(await window.NewImportNamedAsync("x"));
            Assert.False(File.Exists(Path.Combine(Path.GetDirectoryName(story)!, "x.chord")));
            window.Close();
        });

    [Fact]
    public Task an_extracted_declaration_compiles_from_its_fragment_on_the_real_toolchain() =>
        HeadlessShell.RunAsync(async () =>
        {
            var folder = Path.Combine(_scratch, "lodge");
            Directory.CreateDirectory(folder);
            var story = Path.Combine(folder, "lodge.story");
            File.Copy(Path.Combine(RepoPaths.RepoRoot, "test-stories", "lodge", "lodge.story"), story);
            var window = new ShellWindow(new RecordingPaneDoor(), Path.Combine(_scratch, "app-data"), runStartup: false);
            window.Show();
            await window.OpenProjectAsync(StoryProject.Resolve(story)!);

            // The first `create` after the header: a whole room declaration to move.
            var text = window.Editor.Document.Text;
            var at = text.IndexOf("\ncreate ", StringComparison.Ordinal) + 1;
            Assert.True(at > 0);
            window.Editor.Select(at, 6);
            var fragment = await window.ExtractSelectionNamedAsync("places/first");
            Assert.NotNull(fragment);
            // The new file is in view: it is saved, then the story.
            await window.SaveAsync();
            Assert.StartsWith("create ", File.ReadAllText(fragment!));
            await window.OpenAsync(story);
            await window.SaveAsync();
            Assert.Contains("import \"places/first\"", File.ReadAllText(story));
            window.Close();

            // The shell's own check, on the saved story: the import must resolve and nothing err.
            var host = new NativeHostServices(CapabilityPaths.ToolchainRoot);
            var errors = new List<string>();
            var check = await ComposeCheck.RunAsync(host, host.ToolchainShim!, Array.Empty<string>(), story,
                new[] { new SourceFile(story, null, null) }, errors.Add, CancellationToken.None);
            Assert.True(check.Run is not null, "compose printed no payload:\n" + string.Join('\n', errors));
            Assert.DoesNotContain(check.Run!.Records, r => r.Severity == ComposeSeverity.Error);
            Assert.Equal(0, check.Exit);
        });
}
