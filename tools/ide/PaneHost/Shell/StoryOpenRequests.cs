// Stories the operating system asked the shell to open: a `.story` double-clicked in
// Finder or Explorer, chosen with "Open With", dropped on the Dock icon, or passed on the
// command line.
//
// WHY A QUEUE. A cold launch hands the app its file before the shell window exists — on
// macOS the open-documents event arrives during startup, on Windows and Linux the path is
// in argv — so a request is held until the window is ready to take it, and goes straight
// to the window after that. Without this the only way into a story was File ▸ Open
// Project… (T-1, GH #850).
//
// Every request resolves through StoryProject.Resolve, the same rule the Open Project
// dialog and Open Recent use, so there is no second notion of "what this path opens".
//
// Public interface: StoryOpenRequests — Request, TakePending, Attach, StoryArgument.
// Owner context: tools/ide — the Avalonia desktop head's shell.

namespace PaneHost.Shell;

/// <summary>Holds an open request until the shell can act on it, then hands it over.</summary>
public sealed class StoryOpenRequests
{
    private StoryProject? _pending;
    private Action<StoryProject>? _handler;

    /// <summary>The app's one queue: App feeds it, ShellWindow drains it.</summary>
    public static StoryOpenRequests Shared { get; } = new();

    /// <summary>
    /// Asks for <paramref name="path"/> to be opened. Delivered to the attached handler
    /// when there is one; otherwise held, replacing any earlier held request, because the
    /// most recent ask is the one the author is waiting on.
    /// </summary>
    /// <param name="path">A `.story` file or a folder holding one.</param>
    /// <returns>False, and nothing held or delivered, when the path resolves to no story.</returns>
    public bool Request(string? path)
    {
        var project = StoryProject.Resolve(path);
        if (project is null) return false;

        if (_handler is { } handler) handler(project);
        else _pending = project;
        return true;
    }

    /// <summary>Takes the held request, if any, leaving nothing held.</summary>
    /// <returns>The project a request named before the shell was ready, or null.</returns>
    public StoryProject? TakePending()
    {
        var pending = _pending;
        _pending = null;
        return pending;
    }

    /// <summary>
    /// Routes every later request straight to <paramref name="handler"/>. Called once the
    /// shell has opened its startup story, after it has taken the pending request.
    /// </summary>
    /// <param name="handler">Opens a resolved project in the shell.</param>
    public void Attach(Action<StoryProject> handler) => _handler = handler;

    /// <summary>
    /// The story named on the command line, as Windows and Linux pass an opened file.
    /// Switches (anything starting with '-', including the harness flags and macOS's old
    /// `-psn_` process serial number) are skipped.
    /// </summary>
    /// <param name="args">The arguments the app was started with, not including the program.</param>
    /// <returns>The first argument that names a story, or null.</returns>
    public static string? StoryArgument(IEnumerable<string>? args) =>
        args?.FirstOrDefault(a => !a.StartsWith('-') && StoryProject.Resolve(a) is not null);
}
