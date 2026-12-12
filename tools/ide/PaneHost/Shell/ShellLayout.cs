// The shell's remembered visual state, as Chord Ava 3.0.0 stores it (ADR-411 D11): the
// window's frame, where the divide between the editor and the right column sits, whether
// the Project and Index group is open, and which work tab is selected.
//
// NOTHING 2.0.2 SAVED IS READ. 2.0.2 kept its layout under the state file's `layout` entry,
// in another shape (two pane widths, two shown flags, a tab index). This record is stored
// under `windowLayout`, so an old entry can never be read as a new one, and no code reads,
// writes or translates `layout`.
//
// TWO KINDS OF STATE. The frame and the divide are the window's and apply at every launch,
// whatever opens. The top group's fold and the work tab were saved with a story open and
// are replayed only when that same story is the one opening (ReplaysFor); any other story
// opens at the defaults.
//
// THE WORK TAB IS STORED BY NAME, never by index, so a tab added, removed or moved in a
// later version cannot make a stored value name a different tab.
//
// NOT STORED: whether the report group is open (a story opens with it folded), which of
// Project and Index is showing, and the groups' heights.
//
// Public interface: ShellLayout, ShellLayout.WindowFrame, ShellLayout.ReplaysFor,
// ShellLayout.UsableSize, ShellLayout.UsableDivide; stored through ShellState.Layout.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Text.Json.Nodes;

namespace PaneHost.Shell;

/// <summary>The shell's visual state as it is stored between runs.</summary>
/// <param name="Frame">The window's position and size, or null before one was ever saved.</param>
/// <param name="Divide">
/// The editor's share of the width the editor and the right column have between them, from
/// 0 to 1, or null before one was saved.
/// </param>
/// <param name="TopGroupOpen">Whether the Project and Index group showed its body.</param>
/// <param name="WorkTab">The selected work tab's name as the strip shows it, or null.</param>
/// <param name="StoryFile">The story open when this was saved, or null when none was.</param>
public sealed record ShellLayout(
    ShellLayout.WindowFrame? Frame,
    double? Divide,
    bool TopGroupOpen,
    string? WorkTab,
    string? StoryFile)
{
    /// <summary>The narrowest and shortest a restored window may be; a stored size below it is not used.</summary>
    public const double MinimumWidth = 600, MinimumHeight = 400;

    /// <summary>The widest and tallest a stored size may claim to be and still be believed.</summary>
    public const double MaximumExtent = 20000;

    /// <summary>The divide a window starts at: the editor and the right column half each (ADR-411 D2).</summary>
    public const double DefaultDivide = 0.5;

    /// <summary>The least and the most of the width a restored divide may give the editor.</summary>
    public const double MinimumDivide = 0.15, MaximumDivide = 0.85;

    /// <summary>A window's place on the desktop.</summary>
    /// <param name="X">The left edge, in the platform's screen pixels.</param>
    /// <param name="Y">The top edge, in the platform's screen pixels.</param>
    /// <param name="Width">The width, in device-independent units.</param>
    /// <param name="Height">The height, in device-independent units.</param>
    public sealed record WindowFrame(int X, int Y, double Width, double Height);

    /// <summary>
    /// True when the top group's fold and the work tab in this layout belong to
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

    /// <summary>A stored divide when it leaves both the editor and the column room, else null.</summary>
    /// <param name="stored">The stored share.</param>
    public static double? UsableDivide(double? stored) =>
        stored is >= MinimumDivide and <= MaximumDivide ? stored : null;

    /// <summary>Writes the layout as the JSON object ShellState stores.</summary>
    internal JsonObject ToJson()
    {
        var json = new JsonObject
        {
            ["topGroupOpen"] = TopGroupOpen,
        };
        if (Frame is { } frame)
            json["frame"] = new JsonObject { ["x"] = frame.X, ["y"] = frame.Y, ["width"] = frame.Width, ["height"] = frame.Height };
        if (Divide is { } divide) json["divide"] = divide;
        if (WorkTab is not null) json["workTab"] = WorkTab;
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
        static string? Words(JsonNode? node) => node is JsonValue value && value.TryGetValue<string>(out var text) ? text : null;

        WindowFrame? frame = null;
        if (json["frame"] is JsonObject window
            && Whole(window["x"]) is { } x && Whole(window["y"]) is { } y
            && Number(window["width"]) is { } width && Number(window["height"]) is { } height)
            frame = new WindowFrame(x, y, width, height);

        return new ShellLayout(
            frame,
            Number(json["divide"]),
            Flag(json["topGroupOpen"], otherwise: true),
            Words(json["workTab"]),
            Words(json["storyFile"]));
    }
}
