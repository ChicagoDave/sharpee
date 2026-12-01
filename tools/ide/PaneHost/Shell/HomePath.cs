// Paths as an author reads and types them: the home directory written `~`. The landing
// page's rows and the Create Story sheet's location field both show paths this way, and the
// sheet reads one back.
//
// Public interface: HomePath.Abbreviate, HomePath.Expand.
// Owner context: tools/ide — the Avalonia desktop head's shell.

namespace PaneHost.Shell;

/// <summary>Writes and reads the `~` form of a path under the home directory.</summary>
public static class HomePath
{
    private static string Home => Environment.GetFolderPath(Environment.SpecialFolder.UserProfile);

    /// <summary>The path with a leading home directory written `~`; unchanged when it is elsewhere.</summary>
    /// <param name="path">An absolute path.</param>
    public static string Abbreviate(string path)
    {
        var home = Home;
        if (home.Length == 0) return path;
        if (path == home) return "~";
        return path.StartsWith(home + Path.DirectorySeparatorChar, StringComparison.Ordinal)
            ? "~" + path[home.Length..]
            : path;
    }

    /// <summary>The path with a leading `~` written out as the home directory; unchanged otherwise.</summary>
    /// <param name="text">A path as typed.</param>
    public static string Expand(string text)
    {
        if (text == "~") return Home;
        return text.StartsWith("~/", StringComparison.Ordinal) || text.StartsWith("~" + Path.DirectorySeparatorChar, StringComparison.Ordinal)
            ? Path.Combine(Home, text[2..])
            : text;
    }
}
