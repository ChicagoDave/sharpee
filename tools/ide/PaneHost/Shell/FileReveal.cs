// How a file is shown, selected, in the platform's own file manager.
//
// ONE ACTION, THREE PLATFORMS. macOS has `open -R`, Windows has `explorer /select,`, and
// Linux has no single program: the file manager is whichever one the desktop runs. What
// Linux desktops do share is the freedesktop FileManager1 interface on the session bus,
// whose ShowItems call opens the containing folder with the file selected. Where no file
// manager answers it (a bare window manager, a container), the fallback opens the
// containing folder with xdg-open, which shows the right place without the selection.
//
// The commands are data, decided by a pure function, so each platform's can be asserted
// on one machine. Running them is ShellWindow's (ShellWindow.Publish.cs).
//
// Public interface: FileReveal (Current, Title, Commands), RevealCommand, RevealAnswer.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Runtime.InteropServices;

namespace PaneHost.Shell;

/// <summary>How a reveal program says whether the reveal happened.</summary>
internal enum RevealAnswer
{
    /// <summary>It does not say: it returns at once and its exit code means nothing, so starting it is the whole act (`open`, `explorer`).</summary>
    StartedIsEnough,

    /// <summary>By exiting 0 within the wait. Any other exit, or no exit in time, means it did not happen (`dbus-send`).</summary>
    MustExitZero,

    /// <summary>
    /// By not failing: exiting 0, or still running when the wait ends, both mean it took;
    /// only a non-zero exit means it did not. For a launcher that reports its errors by
    /// exit code but may stay in the foreground with what it opened (`xdg-open`).
    /// </summary>
    MustNotFail,
}

/// <summary>One program to try when revealing a file.</summary>
/// <param name="Program">The executable, resolved on PATH.</param>
/// <param name="Arguments">Its arguments, each passed as given with no shell. Empty when <paramref name="RawArguments"/> is used.</param>
/// <param name="Answer">How the program says whether the reveal happened.</param>
/// <param name="RawArguments">
/// The whole command line after the program, verbatim, for the one program that parses its
/// own: Explorer's <c>/select,"path"</c> is not an argument list, and passing it as one
/// makes .NET escape the quotes, which Explorer then misreads. Null everywhere else.
/// </param>
internal readonly record struct RevealCommand(
    string Program, IReadOnlyList<string> Arguments, RevealAnswer Answer, string? RawArguments = null);

/// <summary>The reveal action's title and commands, per platform.</summary>
internal static class FileReveal
{
    /// <summary>How long a session-bus reply is waited for, in milliseconds; the same figure is given to dbus-send.</summary>
    public const int BusReplyMilliseconds = 3000;

    /// <summary>The running platform, as one of the three this head ships on.</summary>
    public static OSPlatform Current =>
        OperatingSystem.IsWindows() ? OSPlatform.Windows
        : OperatingSystem.IsLinux() ? OSPlatform.Linux
        : OSPlatform.OSX;

    /// <summary>The button's title: the file manager's own name where the platform has one.</summary>
    /// <param name="platform">The platform.</param>
    /// <returns>"Reveal in Finder", "Show in Explorer", or on Linux "Show in File Manager".</returns>
    public static string Title(OSPlatform platform) =>
        platform == OSPlatform.Windows ? "Show in Explorer"
        : platform == OSPlatform.Linux ? "Show in File Manager"
        : "Reveal in Finder";

    /// <summary>The programs to try, in order, to show <paramref name="path"/> in the file manager.</summary>
    /// <param name="platform">The platform.</param>
    /// <param name="path">The file's fully qualified path.</param>
    /// <returns>One command on macOS and Windows; on Linux the session-bus call, then the folder fallback.</returns>
    /// <exception cref="ArgumentException">The path is not fully qualified.</exception>
    public static IReadOnlyList<RevealCommand> Commands(OSPlatform platform, string path)
    {
        if (!Path.IsPathFullyQualified(path)) throw new ArgumentException("a reveal needs a fully qualified path", nameof(path));

        // Windows: the command line exactly as this head has always passed it.
        if (platform == OSPlatform.Windows)
            return new[] { new RevealCommand("explorer.exe", Array.Empty<string>(), RevealAnswer.StartedIsEnough, "/select,\"" + path + "\"") };
        if (platform != OSPlatform.Linux)
            return new[] { new RevealCommand("open", new[] { "-R", path }, RevealAnswer.StartedIsEnough) };

        var folder = Path.GetDirectoryName(path) ?? path;
        return new[]
        {
            // The reply timeout matches the wait, so a file manager that starts slowly is
            // not left to answer after the fallback has already opened a second window.
            new RevealCommand("dbus-send", new[]
            {
                "--session", "--print-reply", "--reply-timeout=" + BusReplyMilliseconds,
                "--dest=org.freedesktop.FileManager1", "--type=method_call",
                "/org/freedesktop/FileManager1", "org.freedesktop.FileManager1.ShowItems",
                "array:string:" + FileUri(path), "string:",
            }, RevealAnswer.MustExitZero),
            new RevealCommand("xdg-open", new[] { folder }, RevealAnswer.MustNotFail),
        };
    }

    /// <summary>
    /// A file path as a <c>file://</c> URI with every segment percent-encoded. Encoded per
    /// segment, and not through <see cref="Uri"/>, because dbus-send splits an array
    /// argument on commas and <see cref="Uri.AbsoluteUri"/> leaves a comma as it is: a file
    /// named "notes, final.zip" would arrive as two items.
    /// </summary>
    /// <param name="path">An absolute path with forward slashes.</param>
    /// <returns>The URI.</returns>
    internal static string FileUri(string path) =>
        "file://" + string.Join("/", path.Split('/').Select(Uri.EscapeDataString));
}
