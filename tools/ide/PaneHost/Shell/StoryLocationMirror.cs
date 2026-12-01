// The Create Story sheet's title-to-location rule (parity row 12): a new story defaults to
// `~/Documents/<title>/`, and the location field follows the title as it is typed until the
// author edits the location, after which mirroring is off for good. Pure value logic, a
// port of StoryLocationMirror.swift: the sheet owns the fields, this owns the rule.
//
// Public interface: StoryLocationMirror (Root, IsMirroring, MirroredLocation,
// AuthorEditedLocation), StoryLocationMirror.FolderName, FallbackFolderName, MaxFolderNameBytes.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Globalization;
using System.Text;

namespace PaneHost.Shell;

/// <summary>Mirrors a story title into a default location until the author takes the location over.</summary>
public sealed class StoryLocationMirror
{
    /// <summary>The folder name used when a title sanitises down to nothing at all.</summary>
    public const string FallbackFolderName = "My Story";

    /// <summary>
    /// The longest folder name in UTF-8 bytes. APFS, NTFS and ext4 all allow 255 per path
    /// component; a longer title is the author's to shorten, the default only has to be creatable.
    /// </summary>
    public const int MaxFolderNameBytes = 255;

    /// <summary>
    /// Where mirrored locations are rooted: the Documents folder, with deliberately no
    /// app-owned folder in between, because an author keeps stories wherever source control
    /// wants them.
    /// </summary>
    public string Root { get; }

    /// <summary>
    /// False once the author has edited the location. It never returns to true: a location
    /// the author chose must not be overwritten by later title edits.
    /// </summary>
    public bool IsMirroring { get; private set; } = true;

    /// <summary>Builds a mirror rooted at <paramref name="root"/>.</summary>
    /// <param name="root">The root; null for <see cref="StoryHome.DefaultRoot"/>.</param>
    public StoryLocationMirror(string? root = null) => Root = root ?? StoryHome.DefaultRoot;

    /// <summary>The location the field should show for a title.</summary>
    /// <param name="title">The raw contents of the title field, unsanitised.</param>
    /// <returns>`&lt;root&gt;/&lt;folder name&gt;`, or null once the author has taken the field over.</returns>
    public string? MirroredLocation(string title) =>
        IsMirroring ? Path.Combine(Root, FolderName(title)) : null;

    /// <summary>
    /// Records that the author edited the location field. Idempotent and one-way. The sheet
    /// must not call this for its own mirroring writes, or the first keystroke in the title
    /// field would cancel mirroring.
    /// </summary>
    public void AuthorEditedLocation() => IsMirroring = false;

    /// <summary>
    /// A single path component derived from a story title. The title is the author's, so
    /// spacing and capitalisation survive ("The Folly at Fernhill") and only what a path
    /// cannot carry is rewritten.
    /// </summary>
    /// <param name="title">The raw title.</param>
    /// <returns>A creatable, non-hidden, non-empty path component.</returns>
    public static string FolderName(string title)
    {
        ArgumentNullException.ThrowIfNull(title);

        var rewritten = new StringBuilder();
        foreach (var rune in title.EnumerateRunes())
        {
            // `/` is the POSIX separator and `:` the one Finder still presents; `\` is the
            // Windows separator. Each becomes a dash, so "Fire/Ice" stays two readable words.
            if (rune.Value is '/' or ':' or '\\') rewritten.Append('-');
            // A control character becomes a space, so a title pasted across two lines does
            // not come back with its words run together.
            else if (Rune.GetUnicodeCategory(rune) is UnicodeCategory.Control or UnicodeCategory.Format) rewritten.Append(' ');
            else rewritten.Append(rune.ToString());
        }

        // Whitespace runs collapse, so a mid-typing "The  Folly" is not a folder with a
        // double space in it.
        var name = string.Join(' ', rewritten.ToString().Split(' ', StringSplitOptions.RemoveEmptyEntries));

        // Dots, dashes and spaces come off both ends. A leading dot would hide the folder; a
        // leading dash is hostile to every command-line tool the author's source control
        // uses; a trailing one reads as a truncation (and Windows drops a trailing dot).
        // Interior ones stay: "Fire/Ice" is meant to come back "Fire-Ice".
        name = TrimEdges(name);
        name = Truncated(name, MaxFolderNameBytes);
        return name.Length == 0 ? FallbackFolderName : name;
    }

    private static string TrimEdges(string name)
    {
        static bool Edge(char c) => c is '.' or '-' || char.IsWhiteSpace(c);
        var start = 0;
        var end = name.Length;
        while (start < end && Edge(name[start])) start++;
        while (end > start && Edge(name[end - 1])) end--;
        return name[start..end];
    }

    /// <summary>
    /// Trims to a byte budget on a character boundary, so a multi-byte title is never cut
    /// into something the filesystem rejects.
    /// </summary>
    private static string Truncated(string name, int limit)
    {
        if (Encoding.UTF8.GetByteCount(name) <= limit) return name;
        var kept = new StringBuilder();
        var bytes = 0;
        var elements = StringInfo.GetTextElementEnumerator(name);
        while (elements.MoveNext())
        {
            var element = elements.GetTextElement();
            var width = Encoding.UTF8.GetByteCount(element);
            if (bytes + width > limit) break;
            kept.Append(element);
            bytes += width;
        }
        return kept.ToString().Trim();
    }
}
