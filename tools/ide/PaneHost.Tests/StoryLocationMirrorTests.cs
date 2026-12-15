// The Create Story sheet's title-to-location rule (parity row 12), ported from
// StoryLocationMirrorTests.swift: what a title becomes as a folder name, that the location
// follows the title only until the author edits it, and that a chosen folder is the parent
// of the story folder and sets the location following the title again.
//
// Public interface: xunit test class, no production surface.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using System.Text;
using PaneHost.Shell;

namespace PaneHost.Tests;

public sealed class StoryLocationMirrorTests
{
    private static readonly string Root = Path.Combine(Path.GetTempPath(), "story-root");

    [Fact]
    public void the_title_is_kept_as_the_author_wrote_it()
    {
        Assert.Equal("The Folly at Fernhill", StoryLocationMirror.FolderName("The Folly at Fernhill"));
        Assert.Equal("Émile & Co", StoryLocationMirror.FolderName("Émile & Co."));
    }

    [Fact]
    public void path_separators_become_dashes_and_never_nested_folders()
    {
        Assert.Equal("Fire-Ice", StoryLocationMirror.FolderName("Fire/Ice"));
        Assert.Equal("Act 1- Arrival", StoryLocationMirror.FolderName("Act 1: Arrival"));
        // This head also runs on Windows, where the backslash is the separator.
        Assert.Equal("Fire-Ice", StoryLocationMirror.FolderName("Fire\\Ice"));
    }

    [Fact]
    public void control_characters_and_whitespace_runs_are_cleaned_up()
    {
        Assert.Equal("A Pasted Title", StoryLocationMirror.FolderName("A\tPasted\nTitle"));
        Assert.Equal("The Long Night", StoryLocationMirror.FolderName("The   Long    Night"));
        Assert.Equal("Padded", StoryLocationMirror.FolderName("  Padded  "));
    }

    [Fact]
    public void leading_and_trailing_separators_are_trimmed_and_interior_ones_kept()
    {
        Assert.Equal("secret", StoryLocationMirror.FolderName(".secret"));
        Assert.Equal("hidden", StoryLocationMirror.FolderName("..hidden"));
        Assert.Equal("Chapter 1", StoryLocationMirror.FolderName("Chapter 1."));
        Assert.Equal("Draft", StoryLocationMirror.FolderName("-Draft-"));
        Assert.Equal("Fire-Ice", StoryLocationMirror.FolderName("Fire/Ice"));
    }

    [Fact]
    public void an_overlong_title_is_truncated_on_a_character_boundary()
    {
        var name = StoryLocationMirror.FolderName(new string('é', 400)); // 800 UTF-8 bytes

        Assert.True(Encoding.UTF8.GetByteCount(name) <= StoryLocationMirror.MaxFolderNameBytes);
        Assert.Equal(new string('é', 127), name);
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    [InlineData("...")]
    [InlineData("/")]
    [InlineData(":")]
    public void a_title_that_sanitises_to_nothing_falls_back_and_never_names_the_root(string title)
    {
        Assert.Equal("My Story", StoryLocationMirror.FolderName(title));
    }

    [Fact]
    public void the_location_follows_the_title_until_the_author_edits_it()
    {
        var mirror = new StoryLocationMirror(Root);

        Assert.True(mirror.IsMirroring);
        Assert.Equal(Path.Combine(Root, "The Folly"), mirror.MirroredLocation("The Folly"));
        Assert.Equal(Path.Combine(Root, "The Folly at Fernhill"), mirror.MirroredLocation("The Folly at Fernhill"));

        mirror.AuthorEditedLocation();

        Assert.False(mirror.IsMirroring);
        Assert.Null(mirror.MirroredLocation("A Different Title"));
    }

    [Fact]
    public void editing_the_location_again_leaves_mirroring_off()
    {
        var mirror = new StoryLocationMirror(Root);
        mirror.AuthorEditedLocation();
        mirror.AuthorEditedLocation();

        Assert.False(mirror.IsMirroring);
        Assert.Null(mirror.MirroredLocation("Anything"));
    }

    [Fact]
    public void a_chosen_root_holds_the_story_folder_and_the_location_follows_the_title_again()
    {
        var chosen = Path.Combine(Path.GetTempPath(), "chosen-stories");
        var mirror = new StoryLocationMirror(Root);
        mirror.AuthorEditedLocation();
        Assert.Null(mirror.MirroredLocation("Reflections"));

        mirror.ChooseRoot(chosen);

        Assert.Equal(chosen, mirror.Root);
        Assert.True(mirror.IsMirroring);
        // The pick is the parent of the story folder, never the story folder itself.
        Assert.Equal(Path.Combine(chosen, "Reflections"), mirror.MirroredLocation("Reflections"));
        Assert.Equal(Path.Combine(chosen, "Reflections Again"), mirror.MirroredLocation("Reflections Again"));
    }

    [Theory]
    [InlineData("")]
    [InlineData("   ")]
    public void a_blank_chosen_root_is_refused_and_changes_nothing(string root)
    {
        var mirror = new StoryLocationMirror(Root);
        mirror.AuthorEditedLocation();

        Assert.Throws<ArgumentException>(() => mirror.ChooseRoot(root));

        Assert.Equal(Root, mirror.Root);
        Assert.False(mirror.IsMirroring);
    }

    [Fact]
    public void the_default_root_is_documents_itself_with_no_app_owned_folder()
    {
        // The platform's Documents folder where it reports one. .NET reports an empty string
        // on Linux when ~/Documents does not exist yet (a fresh account, a container), and
        // there the root is ~/Documents all the same: the first story creates it.
        var reported = Environment.GetFolderPath(Environment.SpecialFolder.MyDocuments);
        var documents = reported.Length > 0
            ? reported
            : Path.Combine(Environment.GetFolderPath(Environment.SpecialFolder.UserProfile), "Documents");

        Assert.Equal(documents, new StoryLocationMirror().Root);
        Assert.Equal(documents, StoryHome.DefaultRoot);
        Assert.Equal("Documents", Path.GetFileName(documents));
    }
}
