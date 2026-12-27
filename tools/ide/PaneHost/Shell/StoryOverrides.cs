// The messages a story overrides, as the last check found them, and the file the Language tab
// writes new ones in (ADR-422 D4, D5).
//
// WHAT AN EDIT MAY BE MADE ON. A check with no errors, or one whose only errors are overrides
// that break their contract (D4), so that the tab can mend what it reports. Breaks are told
// from other errors as `sharpee overrides` does it: each break is one error of the check.
//
// THE FILE IS FOUND BY ITS IMPORT LINE. No output of the compiler lists a story's imports. An
// import is a whole line at the left margin, so it is looked for in the text of the story file
// and of every file it imports, and a file that nothing in the story reaches counts for nothing.
//
// Public interface: StoryOverrides (From, In, Of, OnlyBreaks, NewErrors, Signature),
// OverrideFile (Find, Path, ImportName, Text, Imported).
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Text.RegularExpressions;
using PaneHost.Protocol;

namespace PaneHost.Shell;

/// <summary>What one check found of the story's overrides.</summary>
/// <param name="All">Every override, in source order, whatever its locale.</param>
/// <param name="Errors">Every error of the check, breaks of a contract among them.</param>
/// <param name="Texts">The text the check read for each source file, by full path.</param>
internal sealed record StoryOverrides(
    IReadOnlyList<ComposeOverride> All,
    IReadOnlyList<ComposeDiagnosticRecord> Errors,
    IReadOnlyDictionary<string, string> Texts)
{
    /// <summary>Reads a finished check.</summary>
    public static StoryOverrides From(ComposeRun run) => new(
        run.Overrides, run.Records.Where(record => record.Severity == ComposeSeverity.Error).ToArray(), run.Composed);

    /// <summary>True when the check had no error but overrides that break their contract.</summary>
    public bool OnlyBreaks => Errors.Count == All.Sum(o => o.Breaks.Count);

    /// <summary>The overrides the story uses when it plays in <paramref name="locale"/>.</summary>
    public IReadOnlyList<ComposeOverride> In(string locale) => All.Where(o => o.Locale == locale).ToArray();

    /// <summary>The override of one message, or null.</summary>
    public ComposeOverride? Of(string name, string locale) => All.FirstOrDefault(o => o.Name == name && o.Locale == locale);

    /// <summary>
    /// The errors here that were not in <paramref name="before"/>. An error that moved to
    /// another line is the same error.
    /// </summary>
    public IReadOnlyList<ComposeDiagnosticRecord> NewErrors(StoryOverrides before)
    {
        var had = before.Errors.Select(Key).ToList();
        return Errors.Where(error => !had.Remove(Key(error))).ToArray();
        static (string, string, string) Key(ComposeDiagnosticRecord error) => (error.Code, error.Message, error.File);
    }

    /// <summary>Everything about an override but its place: two are the same override when these are equal.</summary>
    /// <param name="of">The override.</param>
    /// <param name="index">A text to read as <paramref name="text"/>, from 0; null for none.</param>
    /// <param name="text">What that text is to be, as the author sees it.</param>
    public static string Signature(ComposeOverride of, int? index = null, string? text = null) => Signature(
        of.Name, of.Locale, of.Strategy, of.Verbatim, of.Conditional,
        of.Texts.Select((t, i) => i == index ? text! : OverrideText.ForEditing(t.Text, of.Verbatim)));

    /// <summary>The same, of an override that is not written yet.</summary>
    public static string Signature(string name, string locale, string? strategy, bool verbatim, bool conditional, IEnumerable<string> texts) =>
        string.Join('\u0001', new[] { name, locale, strategy ?? "", verbatim.ToString(), conditional.ToString() }.Concat(texts));
}

/// <summary>The file the tab writes overrides in: beside the story file, named for the package's locale.</summary>
/// <param name="Path">Its full path.</param>
/// <param name="ImportName">What an `import` line calls it.</param>
/// <param name="Text">Its text as it is held now; null when there is no such file.</param>
/// <param name="Imported">True when the story file, or a file it imports, imports it.</param>
internal sealed partial record OverrideFile(string Path, string ImportName, string? Text, bool Imported)
{
    /// <summary>True when the file is there and the story does not read it, so no override may be written yet.</summary>
    public bool Waits => Text is not null && !Imported;

    /// <summary>Looks for the file and for a line that imports it.</summary>
    /// <param name="storyFile">The story file's full path.</param>
    /// <param name="locale">The package's locale: en-US gives en-us-lang.chord.</param>
    /// <param name="textOf">A file's text as it is held now, by full path; null when there is no such file.</param>
    public static OverrideFile Find(string storyFile, string locale, Func<string, string?> textOf)
    {
        var folder = System.IO.Path.GetDirectoryName(storyFile)!;
        var name = locale.ToLowerInvariant() + "-lang";
        var path = Resolve(folder, name);

        var reached = new HashSet<string>(StringComparer.Ordinal) { storyFile };
        var next = new Queue<string>(reached);
        while (next.TryDequeue(out var file))
        {
            if (textOf(file) is not { } text) continue;
            // An import names its file from the story file's folder, whichever file it is in.
            foreach (Match line in ImportLine().Matches(text))
            {
                var imported = Resolve(folder, line.Groups[1].Value);
                if (reached.Add(imported)) next.Enqueue(imported);
            }
        }
        return new OverrideFile(path, name, textOf(path), reached.Contains(path));
    }

    private static string Resolve(string folder, string importName) =>
        System.IO.Path.GetFullPath(System.IO.Path.Combine(folder, importName + ".chord"));

    [GeneratedRegex("^import[ \\t]+\"([^\"\\r\\n]+)\"[ \\t]*\\r?$", RegexOptions.Multiline)]
    private static partial Regex ImportLine();
}
