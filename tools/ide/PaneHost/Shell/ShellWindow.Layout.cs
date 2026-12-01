// The shell's half of its remembered visual state (parity row 15a; ShellLayout): applying
// the stored window frame and pane widths when the window is built, replaying pane
// visibility and the right panel's tab onto the story they were saved with, and saving a
// snapshot whenever one of them changes and when the window closes.
//
// A SNAPSHOT, NOT A DIFF. Every save writes the whole current state, as the macOS head's
// persistSession does, so no single change has to know about the others.
//
// QUIET WHILE A STORY OPENS. Opening a story moves the right panel's tab on its own (Docs,
// then Play); those moves are the shell's, not the author's, and must not overwrite the
// stored tab before it has been replayed. Saving is held for the length of an open and done
// once at its end.
//
// Public interface: none beyond ShellWindow; the route tests read CurrentLayout.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using Avalonia;
using Avalonia.Controls;

namespace PaneHost.Shell;

public partial class ShellWindow
{
    /// <summary>The body grid's project pane column and right panel column.</summary>
    private const int ProjectColumn = 1, RightColumn = 5;

    /// <summary>The right panel's tab as last shown; what a snapshot records.</summary>
    private RightTab _rightTab = RightTab.Build;

    /// <summary>Above zero while a story is opening, when the shell's own tab moves must not be saved.</summary>
    private int _layoutQuiet;

    /// <summary>The frame last seen while the window was in its normal state, kept through a zoom or minimize.</summary>
    private ShellLayout.WindowFrame? _normalFrame;

    /// <summary>
    /// Applies the stored window frame and pane widths. Called while the window is built,
    /// before it is shown and before any story opens: geometry is the window's, not a story's.
    /// A size or width no window could sensibly take is ignored, and a position that is on
    /// no screen now (a display since unplugged) leaves the platform to place the window.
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
        if (ShellLayout.UsablePaneWidth(layout.ProjectPaneWidth) is { } project)
        {
            _projectWidth = project;
            Body.ColumnDefinitions[ProjectColumn].Width = new GridLength(project, GridUnitType.Pixel);
        }
        if (ShellLayout.UsablePaneWidth(layout.PlayPaneWidth) is { } play)
            Body.ColumnDefinitions[RightColumn].Width = new GridLength(play, GridUnitType.Pixel);

        _log.Line($"layout: restored window {Width:0}x{Height:0}, project pane {_projectWidth:0}px, "
                  + $"right panel {Body.ColumnDefinitions[RightColumn].Width.Value:0}px");
    }

    /// <summary>True when the frame's title-bar corner lies on a screen that is connected now.</summary>
    private bool IsOnAScreen(ShellLayout.WindowFrame frame)
    {
        var grip = new PixelPoint(frame.X + 40, frame.Y + 10);
        return Screens.All.Any(screen => screen.Bounds.Contains(grip));
    }

    /// <summary>
    /// Replays the stored pane visibility and right-panel tab onto <paramref name="project"/>
    /// when they were saved with that story open; any other story opens as the window stands.
    /// </summary>
    /// <param name="stored">The layout as it was stored before this open began.</param>
    /// <param name="project">The story now open.</param>
    private async Task ReplayLayoutAsync(ShellLayout? stored, StoryProject project)
    {
        if (stored is null || !stored.ReplaysFor(project.StoryFile)) return;

        SetProjectPaneVisible(stored.ProjectPaneVisible);
        SetBottomPanelVisible(stored.BottomPanelVisible);
        if (stored.RightPanelTab is { } index && Enum.IsDefined(typeof(RightTab), index))
        {
            RightTabs.ActiveIndex = index;
            await ShowRightTabAsync((RightTab)index);
        }
        _log.Line($"layout: replayed for {project.Id} — project pane {(stored.ProjectPaneVisible ? "shown" : "collapsed")}, "
                  + $"bottom panel {(stored.BottomPanelVisible ? "shown" : "hidden")}, right tab {_rightTab}");
    }

    /// <summary>The shell's visual state at this moment, as it would be stored.</summary>
    internal ShellLayout CurrentLayout
    {
        get
        {
            if (WindowState == WindowState.Normal && Bounds.Width > 0 && Bounds.Height > 0)
                _normalFrame = new ShellLayout.WindowFrame(Position.X, Position.Y, Bounds.Width, Bounds.Height);

            // A collapsed project pane measures zero; what is kept is the width it reopens at.
            var projectMeasured = Body.ColumnDefinitions[ProjectColumn].ActualWidth;
            var project = ProjectPane.IsVisible && projectMeasured > 0 ? projectMeasured : _projectWidth;
            var rightMeasured = Body.ColumnDefinitions[RightColumn].ActualWidth;
            var right = rightMeasured > 0 ? rightMeasured : Body.ColumnDefinitions[RightColumn].Width.Value;

            var stored = ShellState.Layout;
            var frame = _normalFrame ?? stored?.Frame;

            // With no story open (the empty shell behind the landing page) the panes and the
            // tab are nobody's working arrangement: only the geometry is this moment's, and
            // what the last story was saved with is carried forward untouched. Without this
            // the empty shell's own Docs tab replaced it at every launch.
            if (_project is null && stored is not null)
                return stored with { Frame = frame, ProjectPaneWidth = project, PlayPaneWidth = right };

            return new ShellLayout(
                frame,
                project,
                right,
                ProjectPane.IsVisible,
                BottomPanel.IsVisible,
                (int)_rightTab,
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

    /// <summary>Saves on the changes that have no method of their own to hook: a dragged splitter, and the window closing.</summary>
    private void WireLayout()
    {
        ProjectSplitter.DragCompleted += (_, _) => PersistLayout();
        RightSplitter.DragCompleted += (_, _) => PersistLayout();
        // The frame is read here, while the window still has one; by Closed it is gone.
        Closing += (_, _) => PersistLayout();
    }
}
