// Colors an AvaloniaEdit document from the real Chord lexer's token stream.
//
// The curated keyword/property sets and the colouring rules mirror
// tools/ide/SharpeeIDE/Editor/SyntaxHighlighter.swift, and the colours are ThemeTokens'
// shared brushes (Theme.swift's light and dark pairs), so an Appearance flip recolours the
// editor along with the chrome (ADR-297, ADR-351 R17). Keyword-ness is a display choice, not
// language surface — the lexer has no keyword kind, which is exactly why the set is curated
// here and not invented.
//
// Public interface: ChordColorizer (Apply, Clear, TokenCount, RunCount, CommentLineCount).
// Owner context: tools/ide — the Avalonia desktop head. Ported from the O6
// evaluation spike 2026-09-16; the evidence for its shape is that evaluation's record.

using Avalonia.Media;
using AvaloniaEdit.Document;
using AvaloniaEdit.Rendering;
using PaneHost.Hosting;
using PaneHost.Theme;

namespace PaneHost.Editor;

/// <summary>One styled run on one source line: columns are 1-based, end exclusive.</summary>
internal readonly record struct StyledRun(int Column, int EndColumn, IBrush Brush);

/// <summary>A line transformer driven by a token index the host rebuilds after every change.</summary>
public sealed class ChordColorizer : DocumentColorizingTransformer
{
    /// <summary>
    /// Structural keywords colored as keywords when they appear as word tokens. Internal so
    /// ChordColorizerTests can hold this hand copy equal to SyntaxHighlighter.swift's set.
    /// </summary>
    internal static readonly HashSet<string> Keywords = new(StringComparer.OrdinalIgnoreCase)
    {
        "story", "grammar", "create", "define", "extend", "remove",
        "action", "actions", "use", "means", "directions",
        "phrase", "phrases", "starts", "announce",
        "state", "states", "counter", "counters", "channel", "channels",
        "score", "scores", "rank", "ranks", "sequence", "machine",
        "topics", "pronouns", "trait", "traits",
        "manner", "greetings", "exchange", "initiative", "conversation",
        "beat", "conclusion",
        "timer", "chapters",
        "claims", "landmarks", "passage", "position", "pushing", "sailing",
        "singular", "plural",
    };

    /// <summary>
    /// The declarations whose written-form `of` is coloured with them (ADR-409 D3, D7.1; #844).
    /// `of` itself is not a keyword: it is the commonest prose word of all, so it is coloured
    /// only as the word straight after one of these.
    /// </summary>
    internal static readonly HashSet<string> FormDeclarations = new(StringComparer.OrdinalIgnoreCase)
    {
        "singular", "plural",
    };

    /// <summary>
    /// Header property keys — a `name:` field rather than a structural keyword. Internal for
    /// the same parity test as Keywords.
    /// </summary>
    internal static readonly HashSet<string> Properties = new(StringComparer.OrdinalIgnoreCase)
    {
        "title", "authors", "testers", "ifid", "id", "story-version",
        "prologue", "description", "client", "theme", "template",
        "themes", "default-theme", "storage-prefix", "publish-source",
    };

    /// <summary>
    /// One lexed token as the colouring rules read it: its kind, where it sits, and where its
    /// text starts in the document snapshot the pass took (-1 when the rules never read it).
    /// </summary>
    private readonly record struct Token(string Kind, int Line, int Column, int EndColumn, int TextStart)
    {
        public int Length => EndColumn - Column;
    }

    // Span lookups into the sets, so a word is tested against them without allocating a string.
    private static readonly HashSet<string>.AlternateLookup<ReadOnlySpan<char>> KeywordLookup =
        Keywords.GetAlternateLookup<ReadOnlySpan<char>>();
    private static readonly HashSet<string>.AlternateLookup<ReadOnlySpan<char>> FormDeclarationLookup =
        FormDeclarations.GetAlternateLookup<ReadOnlySpan<char>>();
    private static readonly HashSet<string>.AlternateLookup<ReadOnlySpan<char>> PropertyLookup =
        Properties.GetAlternateLookup<ReadOnlySpan<char>>();

    private Dictionary<int, List<StyledRun>> _runsByLine = new();
    private HashSet<int> _commentLines = new();

    public int TokenCount { get; private set; }
    public int CommentLineCount => _commentLines.Count;

    /// <summary>Runs actually built — the styling work, as opposed to the tokens read.</summary>
    public int RunCount { get; private set; }

    /// <summary>
    /// Drops all styling, so a document that is not a Chord source is drawn plain rather
    /// than wearing the colours of whatever was open before it.
    /// </summary>
    public void Clear()
    {
        _runsByLine = new Dictionary<int, List<StyledRun>>();
        _commentLines = new HashSet<int>();
        TokenCount = 0;
        RunCount = 0;
    }

    /// <summary>
    /// The brush a 1-based line and column is drawn with, or null when it keeps the base
    /// foreground. A comment line answers the comment brush at every column. For the tests:
    /// the editor itself reads the runs through <see cref="ColorizeLine"/>.
    /// </summary>
    internal IBrush? BrushAt(int line, int column)
    {
        if (_commentLines.Contains(line)) return ThemeTokens.TokenComment;
        if (!_runsByLine.TryGetValue(line, out var runs)) return null;
        foreach (var run in runs)
            if (column >= run.Column && column < run.EndColumn) return run.Brush;
        return null;
    }

    /// <summary>
    /// Rebuilds the whole styling index from a lex result. The document is read
    /// for token text because the service sends spans only, not text.
    /// </summary>
    /// <param name="lex">The service's flat token array and comment lines for <paramref name="document"/>.</param>
    /// <param name="kinds">The service's kind order, which the flat array's kind indexes point into.</param>
    /// <param name="document">The document that was lexed.</param>
    public void Apply(LexResult lex, IReadOnlyList<string> kinds, TextDocument document)
    {
        var runs = new Dictionary<int, List<StyledRun>>();
        var comments = new HashSet<int>(lex.CommentLines);
        // One snapshot of the text for the whole pass: reading each word back out of the
        // document's rope was half the index rebuild's cost.
        var text = document.Text;
        var flat = lex.Tokens;
        var lineOffsets = new LineOffsets(document);
        var runCount = 0;

        Token? previous = null;
        var at = SingleLineFrom(flat, 0);
        Token? current = at + 4 < flat.Length ? Read(flat, at, kinds, lineOffsets, text) : null;
        while (current is { } token)
        {
            at = SingleLineFrom(flat, at + 5);
            Token? next = at + 4 < flat.Length ? Read(flat, at, kinds, lineOffsets, text) : null;

            if (token.EndColumn > token.Column)
            {
                var brush = BrushFor(token,
                    previous is { } p && p.Line == token.Line ? p : null,
                    next is { } n && n.Line == token.Line ? n : null,
                    text);
                if (brush is not null)
                {
                    if (!runs.TryGetValue(token.Line, out var list)) runs[token.Line] = list = new List<StyledRun>();
                    list.Add(new StyledRun(token.Column, token.EndColumn, brush));
                    runCount++;
                }
            }

            previous = token;
            current = next;
        }

        _runsByLine = runs;
        _commentLines = comments;
        TokenCount = lex.TokenCount;
        RunCount = runCount;
    }

    /// <summary>
    /// The flat index of the first single-line token at or after <paramref name="i"/>, or an
    /// index past the end. A multi-line token is skipped: no kind spans lines today.
    /// </summary>
    private static int SingleLineFrom(int[] flat, int i)
    {
        while (i + 4 < flat.Length && flat[i + 1] != flat[i + 3]) i += 5;
        return i;
    }

    /// <summary>The single-line token at flat index <paramref name="i"/>, with where its text starts when it is a word.</summary>
    private static Token Read(int[] flat, int i, IReadOnlyList<string> kinds, LineOffsets lineOffsets, string text)
    {
        var kind = kinds[flat[i]];
        int line = flat[i + 1], column = flat[i + 2], endColumn = flat[i + 4];
        var textStart = -1;
        if (kind == "word" && lineOffsets.Start(line) is { } lineStart)
        {
            var start = lineStart + column - 1;
            if (start >= 0 && endColumn > column && start + (endColumn - column) <= text.Length) textStart = start;
        }
        return new Token(kind, line, column, endColumn, textStart);
    }

    /// <summary>
    /// Document line start offsets, looked up once per line rather than once per token: the
    /// tokens arrive in line order, so the last line asked for is nearly always the next one.
    /// </summary>
    private sealed class LineOffsets(TextDocument document)
    {
        private int _line = -1;
        private int? _offset;

        public int? Start(int line)
        {
            if (line == _line) return _offset;
            _line = line;
            _offset = line >= 1 && line <= document.LineCount ? document.GetLineByNumber(line).Offset : null;
            return _offset;
        }
    }

    /// <summary>
    /// SyntaxHighlighter.swift's `color(for:precededBy:followedBy:)`, rule for rule:
    /// a number fused to a word is part of an identifier (an IFID's `8221EC69`) and stays
    /// plain; a known property name fused to its colon is a property; a keyword is a keyword;
    /// and `of` straight after `singular` or `plural` is coloured with them (#844).
    /// </summary>
    private static IBrush? BrushFor(Token token, Token? previous, Token? next, string text)
    {
        switch (token.Kind)
        {
            case "string": return ThemeTokens.TokenString;
            case "compare": return ThemeTokens.TokenKeyword;
            case "number":
                if ((previous is { Kind: "word" } p && Fused(p, token))
                    || (next is { Kind: "word" } n && Fused(token, n))) return null;
                return ThemeTokens.TokenNumber;
            case "word":
                if (token.TextStart < 0) return null;
                var word = text.AsSpan(token.TextStart, token.Length);
                if (KeywordLookup.Contains(word)) return ThemeTokens.TokenKeyword;
                if (PropertyLookup.Contains(word) && next is { Kind: "colon" } colon && Fused(token, colon))
                    return ThemeTokens.TokenType;
                if (word.Equals("of", StringComparison.OrdinalIgnoreCase)
                    && previous is { Kind: "word", TextStart: >= 0 } declaration
                    && FormDeclarationLookup.Contains(text.AsSpan(declaration.TextStart, declaration.Length)))
                    return ThemeTokens.TokenKeyword;
                return null;
            default:
                return null;
        }
    }

    /// <summary>True when <paramref name="left"/> ends exactly where <paramref name="right"/> begins.</summary>
    private static bool Fused(Token left, Token right) => left.EndColumn == right.Column;

    /// <summary>Colors one visual line: a comment line whole, otherwise run by run.</summary>
    protected override void ColorizeLine(DocumentLine line)
    {
        if (_commentLines.Contains(line.LineNumber))
        {
            if (line.Length > 0)
                ChangeLinePart(line.Offset, line.EndOffset,
                    e => e.TextRunProperties.SetForegroundBrush(ThemeTokens.TokenComment));
            return;
        }
        if (!_runsByLine.TryGetValue(line.LineNumber, out var runs)) return;

        foreach (var run in runs)
        {
            var start = line.Offset + run.Column - 1;
            var end = line.Offset + run.EndColumn - 1;
            if (start < line.Offset || end > line.EndOffset || end <= start) continue;
            ChangeLinePart(start, end, e => e.TextRunProperties.SetForegroundBrush(run.Brush));
        }
    }
}
