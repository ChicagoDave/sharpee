// The World tab's candidate list, made actionable: what text to change, and where, when
// the author accepts one of a card's offers (ADR-321 Amendment 3, D23 and D24).
//
// It computes edits; it never applies them. The window applies each through the editor's
// document as one undo step, so an accepted offer is an ordinary typing edit the author can
// undo, see in the buffer, and save when they choose — the path the Problems fix takes.
//
// IT NEVER WRITES PROSE. Adding `stout` to a door's aka words uses a word the author already
// wrote about that door; defining scenery writes the declaration and stops at the
// description, which is the author's to write.
//
// ADR-410: aka words live on the `create` line. Chord 4.2.0 (ADR-409 D1): a declared scenery
// thing is `singular`. Where that bare `singular` meets an ending the language cannot work a
// plural out for (`roof`), compose refuses it and supplies the `of` form as a fix; the window
// takes that fix straight after declaring (#845). Nothing here works a word form out.
//
// Ported from SharpeeIDE/World/WorldSourceEdit.swift, wording included. Offsets are UTF-16,
// as the Swift head's NSRange is and as this head's editor document is.
//
// Public interface: WorldRoomPlacement, WorldSourceEdit (AddingWord, DefiningScenery,
// OpeningDescription, DeclarationFix, IndexOfCreateLine, IndexOfBlockEnd, ApplyTo).
// Owner context: tools/ide — the Avalonia desktop head's shell.

namespace PaneHost.Shell;

/// <summary>
/// Where a new thing goes: which room it is in, and what it is written beside. Two different
/// questions — *the pen* named in a poet's topic list belongs in the poet's room AND next to
/// the poet in the file.
/// </summary>
/// <param name="Room">The room's authored name for the `in the …` line, when one can be named.</param>
/// <param name="Host">The authored name of the thing whose prose named it — the file anchor.</param>
internal sealed record WorldRoomPlacement(string? Room, string Host);

/// <summary>One text change, ready for the editor.</summary>
/// <param name="Offset">Where the change starts, as a UTF-16 offset.</param>
/// <param name="Length">How many characters it replaces; zero for an insertion.</param>
/// <param name="Text">What to put there.</param>
/// <param name="Line">Where to leave the author afterwards, 1-based.</param>
/// <param name="Summary">What the offer was, for the sentence a surface shows.</param>
internal sealed record WorldSourceEdit(int Offset, int Length, string Text, int Line, string Summary)
{
    /// <summary>The text after this edit, for tests and for the probe's own check.</summary>
    /// <param name="text">The text the edit was computed against.</param>
    /// <returns>The edited text.</returns>
    public string ApplyTo(string text) => text[..Offset] + Text + text[(Offset + Length)..];

    /// <summary>
    /// Teaches an existing thing one more word the prose already calls it, on its `create`
    /// line: appended to its aka words when it has some, opening them after the name when it
    /// has none. Found by the `create` line, not by line number — the analysis describes the
    /// story as it was built, and the buffer moves the moment the author types.
    /// </summary>
    /// <param name="word">The word to add, as the prose spells it.</param>
    /// <param name="name">The thing's authored name, e.g. `tiring-house door`.</param>
    /// <param name="text">The text that will be edited — the open buffer, not the file.</param>
    /// <returns>The edit; null when the block cannot be found or already answers to the word.</returns>
    public static WorldSourceEdit? AddingWord(string word, string name, string text)
    {
        var lines = text.Split('\n');
        if (IndexOfCreateLine(name, lines) is not { } start) return null;
        var head = lines[start];

        // Already answers to it, WORD by word: `aka cock, water valve` is four words, and the
        // parser resolves on the words. The name's own words count too.
        var known = SplitWords(head.ToLowerInvariant());
        if (known.Contains(word.ToLowerInvariant())) return null;

        var offset = OffsetOfLine(start, lines) + head.Length;
        return head.Contains(" aka ", StringComparison.Ordinal)
            ? new WorldSourceEdit(offset, 0, $", {word}", start + 1, $"add “{word}” to its aka words")
            : new WorldSourceEdit(offset, 0, $" aka {word}", start + 1, $"give it the aka word “{word}”");
    }

    /// <summary>
    /// Declares a phrase as scenery. A NEW THING GOES NEXT TO WHAT NAMED IT (David's ruling):
    /// after the host's own block and the blank lines it ends on. Only a passage that belongs
    /// to nothing has no better place than the end of the file.
    /// </summary>
    /// <param name="phrase">The phrase the prose used, as written.</param>
    /// <param name="placement">The room it goes in and the declaration it goes beside, or null.</param>
    /// <param name="text">The text that will be edited — the open buffer, not the file.</param>
    /// <returns>The edit, always — a story can always take one more declaration.</returns>
    public static WorldSourceEdit DefiningScenery(string phrase, WorldRoomPlacement? placement, string text)
    {
        var block = $"create {ArticleFor(phrase)} {phrase}\n  a thing, singular, scenery\n";
        if (placement?.Room is { } room) block += $"  in the {room}\n";

        var lines = text.Split('\n');
        if (placement is null || IndexOfCreateLine(placement.Host, lines) is not { } start)
            return AtEnd(text, lines, block, $"declare “{phrase}” as scenery");

        var summary = placement.Room is { } named
            ? $"declare “{phrase}” as scenery in the {named}"
            : $"declare “{phrase}” as scenery beside {placement.Host}";
        var after = IndexOfBlockEnd(start, lines);
        while (after < lines.Length && lines[after].Trim(' ', '\t').Length == 0) after++;
        // The host is the last block in the file: nothing follows it to sit in front of, so
        // the declaration goes at the end. (Measured as the start of a line past the last,
        // the offset would fall one beyond the text.)
        if (after >= lines.Length) return AtEnd(text, lines, block, summary);
        return new WorldSourceEdit(OffsetOfLine(after, lines), 0, block + "\n", after + 1, summary);
    }

    /// <summary>
    /// The fix a declaration needs from the language, out of a compose of the edited text:
    /// the record whose every fix edit lies inside the block the declaration wrote — never a
    /// fix for something else in the story (#845). The Swift head's
    /// `WorldSourceEdit.declarationFix(in:for:inFile:)` is the same rule.
    /// </summary>
    /// <param name="records">The compose's diagnostics, run over the text after <paramref name="edit"/>.</param>
    /// <param name="edit">The declaration, as <see cref="DefiningScenery"/> returned it.</param>
    /// <param name="path">The story file the declaration went into.</param>
    /// <returns>The record whose fix to apply, or null when the block compiles as written.</returns>
    public static PaneHost.Protocol.ComposeDiagnosticRecord? DeclarationFix(
        IEnumerable<PaneHost.Protocol.ComposeDiagnosticRecord> records, WorldSourceEdit edit, string path)
    {
        var first = edit.Line;
        var last = edit.Line + edit.Text.Trim('\n').Count(c => c == '\n');
        return records.FirstOrDefault(r =>
            string.Equals(r.File, path, StringComparison.Ordinal) && r.Fix is { } fix && fix.Edits.Count > 0
            && fix.Edits.All(e => e.Span.Line >= first && e.Span.Line <= last
                                  && e.Span.EndLine >= first && e.Span.EndLine <= last));
    }

    /// <summary>
    /// `a` or `an` for a new thing's `create` line, by how the phrase sounds. The article is
    /// printed as it is written (ADR-423 change 1), so it is the author's to change.
    /// </summary>
    /// <param name="phrase">The phrase the prose used.</param>
    private static string ArticleFor(string phrase)
    {
        bool Opens(params string[] starts) => starts.Any(s => phrase.StartsWith(s, StringComparison.OrdinalIgnoreCase));
        if (Opens("hour", "honest", "honour", "honor", "heir")) return "an";
        if (Opens("unin", "unim")) return "an"; // `uninhabited`, `unimpressive`: the prefix, not the sound of `unit`
        if (Opens("uni", "use", "usu", "uku", "eu", "ewe", "one ", "one-", "once")) return "a";
        return Opens("a", "e", "i", "o", "u") ? "an" : "a";
    }

    /// <summary>A declaration appended to the end of the text, after one blank line.</summary>
    private static WorldSourceEdit AtEnd(string text, string[] lines, string block, string summary)
    {
        var endsCleanly = text.EndsWith('\n');
        return new WorldSourceEdit(text.Length, 0, (endsCleanly ? "\n" : "\n\n") + block,
            lines.Length + (endsCleanly ? 1 : 2), summary);
    }

    /// <summary>
    /// Opens the line a thing's description goes on: a blank line and an indent after the
    /// block's last clause, and nothing else — what goes on it is the author's prose.
    /// </summary>
    /// <param name="name">The thing's authored name.</param>
    /// <param name="text">The text that will be edited — the open buffer, not the file.</param>
    /// <returns>The edit; null when the block cannot be found.</returns>
    public static WorldSourceEdit? OpeningDescription(string name, string text)
    {
        var lines = text.Split('\n');
        if (IndexOfCreateLine(name, lines) is not { } start) return null;
        var end = IndexOfBlockEnd(start, lines);
        var last = Math.Max(start, end - 1);
        var indent = last > start ? LeadingWhitespace(lines[last]) : "  ";
        return new WorldSourceEdit(OffsetOfLine(last, lines) + lines[last].Length, 0, "\n\n" + indent,
            last + 3, $"open a description line for {name}");
    }

    /// <summary>
    /// Where a thing of this name is declared: an unindented `create` line, article optional,
    /// the name ending at ` aka `.
    /// </summary>
    /// <param name="name">The authored name.</param>
    /// <param name="lines">The text, split on newlines.</param>
    /// <returns>The 0-based index of its `create` line, or null.</returns>
    public static int? IndexOfCreateLine(string name, IReadOnlyList<string> lines)
    {
        var wanted = name.ToLowerInvariant();
        for (var index = 0; index < lines.Count; index++)
        {
            var line = lines[index];
            if (line.StartsWith(' ') || line.StartsWith('\t')) continue;
            var trimmed = line.Trim(' ', '\t').ToLowerInvariant();
            if (!trimmed.StartsWith("create ", StringComparison.Ordinal)) continue;
            trimmed = trimmed["create ".Length..];
            foreach (var article in new[] { "the ", "a ", "an ", "some " })
            {
                if (!trimmed.StartsWith(article, StringComparison.Ordinal)) continue;
                trimmed = trimmed[article.Length..];
                break;
            }
            var aka = trimmed.IndexOf(" aka ", StringComparison.Ordinal);
            if (aka >= 0) trimmed = trimmed[..aka];
            if (trimmed == wanted) return index;
        }
        return null;
    }

    /// <summary>
    /// Where a block stops: one past its last indented, non-blank line, before the next line
    /// at column 0 — a `create`, a `define`, a `##` divider, or the end of the text.
    /// </summary>
    /// <param name="start">The 0-based index of the block's opening line.</param>
    /// <param name="lines">The text, split on newlines.</param>
    /// <returns>The 0-based index one past the block's last content line.</returns>
    public static int IndexOfBlockEnd(int start, IReadOnlyList<string> lines)
    {
        var end = start + 1;
        var lastContent = start + 1;
        while (end < lines.Count)
        {
            var line = lines[end];
            var blank = line.Trim(' ', '\t').Length == 0;
            if (!blank && !line.StartsWith(' ') && !line.StartsWith('\t')) break;
            end++;
            if (!blank) lastContent = end;
        }
        return lastContent;
    }

    /// <summary>The words of a `create` line, split as the Swift head splits them.</summary>
    private static HashSet<string> SplitWords(string head)
    {
        var words = new HashSet<string>(StringComparer.Ordinal);
        var current = new System.Text.StringBuilder();
        foreach (var c in head)
        {
            if (char.IsLetter(c) || c == '-' || c == '\'') { current.Append(c); continue; }
            if (current.Length > 0) { words.Add(current.ToString()); current.Clear(); }
        }
        if (current.Length > 0) words.Add(current.ToString());
        return words;
    }

    /// <summary>The offset where a 0-based line begins.</summary>
    private static int OffsetOfLine(int index, IReadOnlyList<string> lines)
    {
        var offset = 0;
        for (var i = 0; i < index && i < lines.Count; i++) offset += lines[i].Length + 1;
        return offset;
    }

    /// <summary>A line's leading indentation, or two spaces when it has none.</summary>
    private static string LeadingWhitespace(string line)
    {
        var length = 0;
        while (length < line.Length && (line[length] == ' ' || line[length] == '\t')) length++;
        return length == 0 ? "  " : line[..length];
    }
}
