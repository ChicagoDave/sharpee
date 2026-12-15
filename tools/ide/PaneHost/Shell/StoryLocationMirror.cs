// The Create Story sheet's title-to-location rule (parity row 12): a new story defaults to
// `~/Documents/<title>/`, and the location field follows the title as it is typed until the
// author types in the location, after which title edits leave it alone. A folder picked
// with Choose… is the PARENT: the story still gets its own `<title>` folder inside it, and
// the location follows the title again under that folder. (Until 2026-12-15 the pick was
// taken as the story folder itself, so an author's stories folder, which is never empty,
// was refused as "already exists".) Pure value logic, begun as a port of
// StoryLocationMirror.swift: the sheet owns the fields, this owns the rule.
//
// Public interface: StoryLocationMirror (Root, IsMirroring, MirroredLocation,
// AuthorEditedLocation, ChooseRoot), StoryLocationMirror.FolderName (for the running
// platform, or a named one), FallbackFolderName, MaxFolderNameBytes.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Globalization;
using System.Runtime.InteropServices;
using System.Text;

namespace PaneHost.Shell;

/// <summary>Mirrors a story title into a location under a root, until the author types a location of their own.</summary>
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
    /// wants them; or the folder the author last picked with <see cref="ChooseRoot"/>.
    /// </summary>
    public string Root { get; private set; }

    /// <summary>
    /// False once the author has typed in the location: a location the author wrote must
    /// not be overwritten by later title edits. Only <see cref="ChooseRoot"/>, the author
    /// picking a folder, turns it back on; no title edit does.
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
    /// Records that the author typed in the location field. Idempotent. The sheet must not
    /// call this for its own mirroring writes, or the first keystroke in the title field
    /// would cancel mirroring.
    /// </summary>
    public void AuthorEditedLocation() => IsMirroring = false;

    /// <summary>
    /// Records that the author picked <paramref name="root"/> as the folder to keep the
    /// story in. The story's own folder goes inside it, so mirrored locations are rooted
    /// there from now on and the location follows the title again, whatever the author had
    /// typed in the location before.
    /// </summary>
    /// <param name="root">The picked folder, the parent of the story folder.</param>
    /// <exception cref="ArgumentException"><paramref name="root"/> is empty or blank. Nothing changes.</exception>
    public void ChooseRoot(string root)
    {
        ArgumentException.ThrowIfNullOrWhiteSpace(root);
        Root = root;
        IsMirroring = true;
    }

    /// <summary>
    /// A single path component derived from a story title. The title is the author's, so
    /// spacing and capitalisation survive ("The Folly at Fernhill") and only what a path
    /// cannot carry is rewritten.
    /// </summary>
    /// <param name="title">The raw title.</param>
    /// <returns>A creatable, non-hidden, non-empty path component, by the running platform's rule.</returns>
    public static string FolderName(string title) => FolderName(title, FileReveal.Current);

    /// <summary>
    /// <see cref="FolderName(string)"/> for a named platform. This is the one folder-naming
    /// rule (ADR-280 A1); the platform is its parameter, not a second rule beside it.
    /// macOS and Linux share one answer. Windows adds what NTFS and the Win32 path layer
    /// refuse: the characters <c>&lt; &gt; " | ? *</c>, a trailing dot or space, and the
    /// reserved device names (CON, PRN, AUX, NUL, COM1 to COM9, LPT1 to LPT9, and the
    /// rest of <see cref="IsWindowsDeviceName"/>).
    /// </summary>
    /// <param name="title">The raw title.</param>
    /// <param name="platform">The platform whose filesystem the folder is made on.</param>
    /// <returns>A creatable, non-hidden, non-empty path component on that platform.</returns>
    /// <exception cref="ArgumentNullException"><paramref name="title"/> is null.</exception>
    public static string FolderName(string title, OSPlatform platform)
    {
        ArgumentNullException.ThrowIfNull(title);
        var windows = platform == OSPlatform.Windows;

        var rewritten = new StringBuilder();
        foreach (var rune in title.EnumerateRunes())
        {
            // `/` is the POSIX separator and `:` the one Finder still presents; `\` is the
            // Windows separator. Each becomes a dash, so "Fire/Ice" stays two readable words.
            if (rune.Value is '/' or ':' or '\\') rewritten.Append('-');
            // Windows only. `<`, `>` and `|` sit between words like a separator, so they
            // become a dash too ("Cat|Dog" is "Cat-Dog"). `"`, `?` and `*` are attached to
            // a word, so they are dropped ("Who Goes There?" keeps its words and loses
            // only the mark).
            else if (windows && rune.Value is '<' or '>' or '|') rewritten.Append('-');
            else if (windows && rune.Value is '"' or '?' or '*') { }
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
        if (windows)
        {
            // Truncation can cut just after an interior dot, and Windows silently drops a
            // trailing dot or space, so the folder made would not be the folder named.
            name = name.TrimEnd('.', ' ');
            // "Con" is a fine title and no folder at all: the device name wins, whatever
            // the case and whatever follows a dot. An underscore after the device name
            // makes it an ordinary name ("Con_", "Aux_.Power").
            if (IsWindowsDeviceName(name))
            {
                var dot = name.IndexOf('.');
                var stem = (dot < 0 ? name : name[..dot]).TrimEnd(' ');
                name = stem + "_" + (dot < 0 ? "" : name[dot..]);
            }
        }
        return name.Length == 0 ? FallbackFolderName : name;
    }

    /// <summary>
    /// True when Windows would open a device instead of a file of this name: the part before
    /// the first dot, trailing spaces aside and whatever its case, is CON, PRN, AUX, NUL,
    /// CONIN$, CONOUT$, or COM or LPT followed by one of 1 to 9 or the superscript digits
    /// ¹ ² ³ (which Windows also reserves).
    /// </summary>
    /// <param name="name">A single path component.</param>
    /// <returns>Whether the name is reserved.</returns>
    internal static bool IsWindowsDeviceName(string name)
    {
        var dot = name.IndexOf('.');
        var stem = (dot < 0 ? name : name[..dot]).TrimEnd(' ').ToUpperInvariant();
        if (stem is "CON" or "PRN" or "AUX" or "NUL" or "CONIN$" or "CONOUT$") return true;
        return stem.Length == 4
            && (stem.StartsWith("COM", StringComparison.Ordinal) || stem.StartsWith("LPT", StringComparison.Ordinal))
            && stem[3] is (>= '1' and <= '9') or '¹' or '²' or '³';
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
