// The shell's half of its remembered visual state (ADR-411 D11; ShellLayout): applying the
// stored window frame and divide when the window is built, arranging the top group's fold
// and the work tab for the story that opens, and saving a snapshot whenever one of them
// changes and when the window closes.
//
// A SNAPSHOT, NOT A DIFF. Every save writes the whole current state, so no single change
// has to know about the others.
//
// QUIET WHILE A STORY OPENS. Opening a story moves the work tab on its own (Docs, then
// Play); those moves are the shell's, not the author's, and must not overwrite the stored
// tab before it has been replayed. Saving is held for the length of an open and done once
// at its end.
//
// THE DIVIDE IS A SHARE, NOT A WIDTH. The editor and the right column are both star-sized,
// so what is stored is the editor's share of the two, and a window of any size opens with
// the divide in the same place.
//
// Public interface: none beyond ShellWindow; the route tests read CurrentLayout and Divide.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia;
using Avalonia.Controls;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    /// <summary>The body grid's editor column and right column, by index. The right column's own grid is <c>RightColumn</c>.</summary>
    private const int EditorColumnIndex = 0, RightColumnIndex = 2;

    /// <summary>The narrowest the divide can be dragged to leave the editor or the right column.</summary>
    private const double MinimumColumnWidth = 240;

    /// <summary>The work tab as last shown; what a snapshot records.</summary>
    private RightTab _rightTab = RightTab.Play;

    /// <summary>Above zero while a story is opening, when the shell's own tab moves must not be saved.</summary>
    private int _layoutQuiet;

    /// <summary>The frame last seen while the window was in its normal state, kept through a zoom or minimize.</summary>
    private ShellLayout.WindowFrame? _normalFrame;

    /// <summary>
    /// Applies the stored window frame and divide. Called while the window is built, before
    /// it is shown and before any story opens: geometry is the window's, not a story's. A
    /// size or divide no window could sensibly take is ignored, and a position that is on
    /// no screen now (a display since unplugged) leaves the platform to place the window.
    /// With nothing stored, the window keeps its defaults: the editor and the right column
    /// half each (ADR-411 D2).
    /// </summary>
    private void ApplyStoredGeometry()
    {
        if (ShellState.Layout is not { } layout) return;

        if (layout.UsableSize is { } size)
        {
            Width = size.Width;
            Height = size.Height;
            if (layout.Frame is { } frame && IsOnAScreen(frame))
            {
                WindowStartupLocation = WindowStartupLocation.Manual;
                Position = new PixelPoint(frame.X, frame.Y);
            }
        }
        if (ShellLayout.UsableDivide(layout.Divide) is { } divide) ApplyDivide(divide);

        _log.Line($"layout: restored window {Width:0}x{Height:0}, divide {Divide:0.###}");
    }

    /// <summary>Puts the divide where the editor has <paramref name="divide"/> of the width and the right column the rest.</summary>
    /// <param name="divide">The editor's share, between <see cref="ShellLayout.MinimumDivide"/> and <see cref="ShellLayout.MaximumDivide"/>.</param>
    /// <exception cref="ArgumentOutOfRangeException"><paramref name="divide"/> would leave one side no room.</exception>
    private void ApplyDivide(double divide)
    {
        if (ShellLayout.UsableDivide(divide) is null)
            throw new ArgumentOutOfRangeException(nameof(divide), divide,
                $"a divide is between {ShellLayout.MinimumDivide} and {ShellLayout.MaximumDivide}.");

        Body.ColumnDefinitions[EditorColumnIndex].Width = new GridLength(divide, GridUnitType.Star);
        Body.ColumnDefinitions[RightColumnIndex].Width = new GridLength(1 - divide, GridUnitType.Star);
    }

    /// <summary>
    /// The editor's share of the width the editor and the right column have between them:
    /// as laid out when the window has been, as the columns are weighted before that.
    /// </summary>
    internal double Divide
    {
        get
        {
            var columns = Body.ColumnDefinitions;
            var editor = columns[EditorColumnIndex].ActualWidth;
            var right = columns[RightColumnIndex].ActualWidth;
            if (editor <= 0 || right <= 0)
            {
                editor = columns[EditorColumnIndex].Width.Value;
                right = columns[RightColumnIndex].Width.Value;
            }
            return Math.Round(editor / (editor + right), 4);
        }
    }

    /// <summary>True when the frame's title-bar corner lies on a screen that is connected now.</summary>
    private bool IsOnAScreen(ShellLayout.WindowFrame frame)
    {
        var grip = new PixelPoint(frame.X + 40, frame.Y + 10);
        return Screens.All.Any(screen => screen.Bounds.Contains(grip));
    }

    /// <summary>The work tab a stored name names, or null when it names none of them.</summary>
    /// <param name="name">A work tab's name as the strip shows it, or null.</param>
    private static RightTab? WorkTabNamed(string? name) =>
        name is not null && Array.IndexOf(Enum.GetNames<RightTab>(), name) >= 0 ? Enum.Parse<RightTab>(name) : null;

    /// <summary>
    /// Arranges the column for <paramref name="project"/>. When the stored layout was saved
    /// with that story open, its top-group fold and its work tab are replayed. Any other
    /// story opens at the defaults (ADR-411 D11): Project and Index open, and the work tab
    /// where the open itself left it (Play for a built story).
    /// </summary>
    /// <param name="stored">The layout as it was stored before this open began.</param>
    /// <param name="project">The story now open.</param>
    private async Task ReplayLayoutAsync(ShellLayout? stored, StoryProject project)
    {
        if (stored is null || !stored.ReplaysFor(project.StoryFile))
        {
            SetTopGroupOpen(true);
            return;
        }

        SetTopGroupOpen(stored.TopGroupOpen);
        // A name that is no work tab's (a tab a later version added, a hand edit) is not
        // replayed; the tab stays where the open left it.
        if (WorkTabNamed(stored.WorkTab) is { } tab)
        {
            RightTabs.ActiveIndex = (int)tab;
            await ShowRightTabAsync(tab);
        }
        _log.Line($"layout: replayed for {project.Id} — top group {(stored.TopGroupOpen ? "open" : "folded")}, "
                  + $"work tab {_rightTab}");
    }

    /// <summary>The shell's visual state at this moment, as it would be stored.</summary>
    internal ShellLayout CurrentLayout
    {
        get
        {
            if (WindowState == WindowState.Normal && Bounds.Width > 0 && Bounds.Height > 0)
                _normalFrame = new ShellLayout.WindowFrame(Position.X, Position.Y, Bounds.Width, Bounds.Height);

            var stored = ShellState.Layout;
            var frame = _normalFrame ?? stored?.Frame;

            // With no story open (the empty shell behind the landing page) the fold and the
            // tab are nobody's working arrangement: only the geometry is this moment's, and
            // what the last story was saved with is carried forward untouched. Without this
            // the empty shell's own Docs tab replaced it at every launch.
            if (_project is null && stored is not null)
                return stored with { Frame = frame, Divide = Divide };

            return new ShellLayout(
                frame,
                Divide,
                TopGroupOpen,
                _rightTab.ToString(),
                _project?.StoryFile);
        }
    }

    /// <summary>Stores a snapshot of the visual state, unless a story is in the middle of opening.</summary>
    private void PersistLayout()
    {
        if (_layoutQuiet > 0) return;
        ShellState.Layout = CurrentLayout;
        LayoutSaves++;
    }

    /// <summary>How many snapshots this window has stored; a route test counts the saves an open makes.</summary>
    internal int LayoutSaves { get; private set; }

    /// <summary>
    /// Gives the divide's two columns their floors, and saves on the changes that have no
    /// method of their own to hook: a dragged divide, and the window closing.
    /// </summary>
    private void WireLayout()
    {
        Body.ColumnDefinitions[EditorColumnIndex].MinWidth = MinimumColumnWidth;
        Body.ColumnDefinitions[RightColumnIndex].MinWidth = MinimumColumnWidth;
        RightSplitter.DragCompleted += (_, _) => PersistLayout();
        // The frame is read here, while the window still has one; by Closed it is gone.
        Closing += (_, _) => PersistLayout();
    }
}
