// The shell's remembered visual state (parity row 15a): the window's frame, the two pane
// widths, whether the project pane is shown, and the right panel's tab. The rest of what
// the macOS head's SessionState.swift keeps; open files and the active tab are ShellState's
// per-story `openFiles` (rows 15 and 31).
//
// NO BOTTOM PANEL. The record held a `bottomPanelVisible` flag until the panel was removed
// (ADR-411 D2). The key is neither written nor read now; one left in a stored entry is
// ignored like any key this record does not know. Whether the report group is open is not
// stored either: a story opens with it folded (ADR-411 D11).
//
// TWO KINDS OF STATE, AS IN THE macOS HEAD. Geometry (the frame, the pane widths) is the
// window's and applies at every launch, whatever opens. Pane visibility and the right
// panel's tab were saved with a story open and are replayed only when that same story is
// the one opening (ReplaysFor): replaying them onto a different story would give it another
// story's working arrangement.
//
// The project tree's expanded folders, which SessionState also keeps, have no counterpart:
// this head's project pane is a flat list in typed groups with nothing to expand.
//
// Public interface: ShellLayout, ShellLayout.WindowFrame, ShellLayout.ReplaysFor,
// ShellLayout.UsableSize; stored through ShellState.Layout.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Text.Json.Nodes;

namespace PaneHost.Shell;

/// <summary>The shell's visual state as it is stored between runs.</summary>
/// <param name="Frame">The window's position and size, or null before one was ever saved.</param>
/// <param name="ProjectPaneWidth">The project pane's width when shown, or null before one was saved.</param>
/// <param name="PlayPaneWidth">The right panel's width, or null before one was saved.</param>
/// <param name="ProjectPaneVisible">Whether the project pane was shown.</param>
/// <param name="RightPanelTab">The right panel's selected tab index, or null.</param>
/// <param name="StoryFile">The story open when this was saved, or null when none was.</param>
public sealed record ShellLayout(
    ShellLayout.WindowFrame? Frame,
    double? ProjectPaneWidth,
    double? PlayPaneWidth,
    bool ProjectPaneVisible,
    int? RightPanelTab,
    string? StoryFile)
{
    /// <summary>The narrowest and shortest a restored window may be; a stored size below it is not used.</summary>
    public const double MinimumWidth = 600, MinimumHeight = 400;

    /// <summary>The widest and tallest a stored size may claim to be and still be believed.</summary>
    public const double MaximumExtent = 20000;

    /// <summary>The narrowest a restored pane may be.</summary>
    public const double MinimumPaneWidth = 80;

    /// <summary>A window's place on the desktop.</summary>
    /// <param name="X">The left edge, in the platform's screen pixels.</param>
    /// <param name="Y">The top edge, in the platform's screen pixels.</param>
    /// <param name="Width">The width, in device-independent units.</param>
    /// <param name="Height">The height, in device-independent units.</param>
    public sealed record WindowFrame(int X, int Y, double Width, double Height);

    /// <summary>
    /// True when the pane visibility and right-panel tab in this layout belong to
    /// <paramref name="storyFile"/> and may be replayed onto it.
    /// </summary>
    /// <param name="storyFile">The story being opened.</param>
    public bool ReplaysFor(string storyFile) =>
        StoryFile is not null && string.Equals(Path.GetFullPath(StoryFile), Path.GetFullPath(storyFile), StringComparison.Ordinal);

    /// <summary>The stored frame's size when it is one a window can sensibly take, else null.</summary>
    public (double Width, double Height)? UsableSize =>
        Frame is { } frame
        && frame.Width is >= MinimumWidth and <= MaximumExtent
        && frame.Height is >= MinimumHeight and <= MaximumExtent
            ? (frame.Width, frame.Height)
            : null;

    /// <summary>A stored pane width when it is one a pane can sensibly take, else null.</summary>
    /// <param name="stored">The stored width.</param>
    public static double? UsablePaneWidth(double? stored) =>
        stored is >= MinimumPaneWidth and <= MaximumExtent ? stored : null;

    /// <summary>Writes the layout as the JSON object ShellState stores.</summary>
    internal JsonObject ToJson()
    {
        var json = new JsonObject
        {
            ["projectPaneVisible"] = ProjectPaneVisible,
        };
        if (Frame is { } frame)
            json["window"] = new JsonObject { ["x"] = frame.X, ["y"] = frame.Y, ["width"] = frame.Width, ["height"] = frame.Height };
        if (ProjectPaneWidth is { } project) json["projectPaneWidth"] = project;
        if (PlayPaneWidth is { } play) json["playPaneWidth"] = play;
        if (RightPanelTab is { } tab) json["rightPanelTab"] = tab;
        if (StoryFile is not null) json["storyFile"] = StoryFile;
        return json;
    }

    /// <summary>
    /// Reads a stored layout. A key that is absent or of the wrong kind takes its default,
    /// as an entry saved before that key existed does; it never fails the whole read.
    /// </summary>
    /// <param name="json">The stored object.</param>
    internal static ShellLayout FromJson(JsonObject json)
    {
        static double? Number(JsonNode? node) => node is JsonValue value && value.TryGetValue<double>(out var number) ? number : null;
        static int? Whole(JsonNode? node) => node is JsonValue value && value.TryGetValue<int>(out var number) ? number : null;
        static bool Flag(JsonNode? node, bool otherwise) => node is JsonValue value && value.TryGetValue<bool>(out var flag) ? flag : otherwise;

        WindowFrame? frame = null;
        if (json["window"] is JsonObject window
            && Whole(window["x"]) is { } x && Whole(window["y"]) is { } y
            && Number(window["width"]) is { } width && Number(window["height"]) is { } height)
            frame = new WindowFrame(x, y, width, height);

        return new ShellLayout(
            frame,
            Number(json["projectPaneWidth"]),
            Number(json["playPaneWidth"]),
            Flag(json["projectPaneVisible"], otherwise: true),
            Whole(json["rightPanelTab"]),
            json["storyFile"] is JsonValue story && story.TryGetValue<string>(out var path) ? path : null);
    }
}
