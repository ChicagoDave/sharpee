// The editor's bracket matching: the partner of the bracket beside the caret, by a balanced
// scan, and the background layer that marks the pair. A port of
// tools/ide/SharpeeIDE/Editor/BracketMatcher.swift, rule for rule — including its v1 limit:
// brackets inside strings and comments are counted like any other.
//
// Public interface: BracketMatcher.Match; BracketHighlight (Show, Clear, Pair, and the
// IBackgroundRenderer members AvaloniaEdit calls).
// Owner context: tools/ide — the Avalonia desktop head's editor.

using Avalonia.Media;
using AvaloniaEdit.Document;
using AvaloniaEdit.Rendering;
using PaneHost.Theme;

namespace PaneHost.Editor;

/// <summary>The pure bracket-pair scan, the same one the macOS head runs.</summary>
public static class BracketMatcher
{
    /// <summary>
    /// The offsets of the bracket beside <paramref name="caret"/> and its balanced partner.
    /// The character just before the caret is preferred (the usual editor feel), then the one
    /// at it. Brackets are <c>()</c>, <c>[]</c> and <c>{}</c>.
    /// </summary>
    /// <param name="text">The document text.</param>
    /// <param name="caret">The caret's UTF-16 offset.</param>
    /// <returns>The pair, or null when neither side is a bracket with a balanced partner.</returns>
    public static (int Bracket, int Partner)? Match(string text, int caret)
    {
        foreach (var position in new[] { caret - 1, caret })
        {
            if (position < 0 || position >= text.Length) continue;
            var ch = text[position];
            if (CloseOf(ch) is { } close && Forward(text, position, ch, close) is { } after) return (position, after);
            if (OpenOf(ch) is { } open && Backward(text, position, open, ch) is { } before) return (position, before);
        }
        return null;
    }

    private static char? CloseOf(char open) => open switch { '(' => ')', '[' => ']', '{' => '}', _ => null };

    private static char? OpenOf(char close) => close switch { ')' => '(', ']' => '[', '}' => '{', _ => null };

    private static int? Forward(string text, int from, char open, char close)
    {
        var depth = 0;
        for (var i = from; i < text.Length; i++)
        {
            if (text[i] == open) depth++;
            else if (text[i] == close && --depth == 0) return i;
        }
        return null;
    }

    private static int? Backward(string text, int from, char open, char close)
    {
        var depth = 0;
        for (var i = from; i >= 0; i--)
        {
            if (text[i] == close) depth++;
            else if (text[i] == open && --depth == 0) return i;
        }
        return null;
    }
}

/// <summary>
/// Marks a matched bracket pair with a translucent accent behind both characters, as the macOS
/// head's <c>Theme.bracketMatchBackground</c> does, in the alpha of the current appearance.
/// </summary>
public sealed class BracketHighlight : IBackgroundRenderer
{
    // Theme.swift's bracketMatchBackground, both appearances.
    private static readonly IBrush Dark = new SolidColorBrush(Color.FromArgb(71, 138, 179, 250));
    private static readonly IBrush Light = new SolidColorBrush(Color.FromArgb(46, 31, 102, 245));

    /// <summary>The marked pair in <see cref="Document"/>, or null when nothing is marked.</summary>
    public (int Bracket, int Partner)? Pair { get; private set; }

    /// <summary>The document the pair's offsets index.</summary>
    public TextDocument? Document { get; private set; }

    /// <inheritdoc />
    public KnownLayer Layer => KnownLayer.Selection;

    /// <summary>Marks the pair beside <paramref name="caret"/> in <paramref name="document"/>, or clears the mark when there is none.</summary>
    /// <param name="document">The editor's document.</param>
    /// <param name="caret">The caret's offset.</param>
    public void Show(TextDocument document, int caret)
    {
        Document = document;
        Pair = BracketMatcher.Match(document.Text, caret);
    }

    /// <summary>Removes the mark.</summary>
    public void Clear()
    {
        Document = null;
        Pair = null;
    }

    /// <inheritdoc />
    public void Draw(TextView textView, DrawingContext drawingContext)
    {
        if (Pair is not { } pair || Document is null || !ReferenceEquals(textView.Document, Document)) return;
        textView.EnsureVisualLines();
        var brush = ThemeTokens.IsDark ? Dark : Light;
        foreach (var offset in new[] { pair.Bracket, pair.Partner })
        {
            if (offset >= Document.TextLength) continue;
            var segment = new TextSegment { StartOffset = offset, Length = 1 };
            foreach (var rect in BackgroundGeometryBuilder.GetRectsForSegment(textView, segment))
                drawingContext.FillRectangle(brush, rect);
        }
    }
}
