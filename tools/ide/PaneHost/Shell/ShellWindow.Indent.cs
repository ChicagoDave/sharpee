// The window's half of how indentation looks and is typed (Editor/WideIndent.cs): the editor
// draws each leading space wide, Tab inserts spaces to the next level and Shift+Tab takes a
// level away, and no tab character is ever written, since Chord refuses one in indentation.
//
// The headless tests measure the widening in the headless text layout
// (EditorHighlightRouteTests); the `--app-exit-state` probe here measures it in the real one,
// where a run of nothing but spaces could be given no width at all. check-real-pages.sh reads
// its line.
//
// Public interface (internal): none beyond the wiring; ProbeIndentationAsync writes the log line.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using AvaloniaEdit;
using AvaloniaEdit.Rendering;
using PaneHost.Editor;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    /// <summary>Sets the editor to spaces-only indentation, drawn wide.</summary>
    private void WireIndentation()
    {
        Editor.Options.ConvertTabsToSpaces = true;
        Editor.Options.IndentationSize = WideIndent.LevelSize;
        Editor.TextArea.TextView.ElementGenerators.Add(new WideIndentGenerator());
    }

    /// <summary>
    /// The `--app-exit-state` probe for the drawn indentation: on the story's first line that
    /// is indented one level or more and has four characters of text, it logs how wide the
    /// first level draws beside how wide four characters of that line's own text draw. In a
    /// fixed-pitch face the two are the same.
    /// </summary>
    /// <param name="project">The story the run opened.</param>
    private async Task ProbeIndentationAsync(StoryProject project)
    {
        await OpenAsync(project.StoryFile);
        var document = Editor.Document;
        var view = Editor.TextArea.TextView;
        for (var number = 1; number <= document.LineCount; number++)
        {
            var line = document.GetLineByNumber(number);
            var indent = WideIndent.LeadingSpaces(document, line);
            if (indent < WideIndent.LevelSize || line.Length - indent < 5) continue;
            var text = document.GetText(line.Offset + indent, 4);
            if (text.Contains(' ')) continue;

            Editor.ScrollToLine(number);
            view.EnsureVisualLines();
            double X(int column) => view.GetVisualPosition(new TextViewPosition(number, column), VisualYPosition.LineTop).X;
            var level = X(1 + WideIndent.LevelSize) - X(1);
            var four = X(indent + 5) - X(indent + 1);
            _log.Line($"  editor indent: line {number}, one {WideIndent.LevelSize}-space level draws {level:0.#} px, "
                      + $"four characters (“{text}”) draw {four:0.#} px, font {FontPreference.DisplayName(FontPreference.Family)}; "
                      + $"level as wide as four characters={four > 0 && Math.Abs(level - four) < 1}");
            return;
        }
        _log.Line("  editor indent: the story has no indented line to measure");
    }
}
