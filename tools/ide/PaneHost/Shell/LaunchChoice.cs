// Which story a launch opens (parity row 4): the rule the macOS head's LaunchCoordinator.begin
// applies, as a decision with no window in it.
//
// THE ORDER. A story the OS launched the app to open wins over everything. Then the last
// story, but only when the author asked for that in Settings ("Reopen last story at launch")
// and it still resolves. Otherwise the launch gate: the development story when running from
// a checkout, else nothing. The gate is where the landing page goes (parity row 11, GH #479).
//
// Public interface: LaunchChoice.Choose, LaunchChoice.Reason.
// Owner context: tools/ide — the Avalonia desktop head's shell.

namespace PaneHost.Shell;

/// <summary>What a launch opens, and why.</summary>
/// <param name="Project">The story to open, or null to open the empty shell.</param>
/// <param name="Why">Which rule chose it.</param>
public sealed record LaunchChoice(StoryProject? Project, LaunchChoice.Reason Why)
{
    /// <summary>The rule that decided a launch.</summary>
    public enum Reason
    {
        /// <summary>The OS launched the app to open this story.</summary>
        Requested,

        /// <summary>The author asked for the last story to be reopened, and it still exists.</summary>
        ReopenedLast,

        /// <summary>Running from a checkout, with nothing else to open.</summary>
        Development,

        /// <summary>Nothing to open: the empty shell.</summary>
        Nothing,
    }

    /// <summary>Chooses what this launch opens.</summary>
    /// <param name="requested">The story the app was launched to open, if any.</param>
    /// <param name="last">The story open when the app last closed, if it still resolves.</param>
    /// <param name="reopenLast">The author's "Reopen last story at launch" setting.</param>
    /// <param name="development">The checkout's development story; null in a bundle.</param>
    /// <returns>The story to open, or none, with the rule that chose it.</returns>
    public static LaunchChoice Choose(StoryProject? requested, StoryProject? last, bool reopenLast, StoryProject? development)
    {
        if (requested is not null) return new LaunchChoice(requested, Reason.Requested);
        if (reopenLast && last is not null) return new LaunchChoice(last, Reason.ReopenedLast);
        if (development is not null) return new LaunchChoice(development, Reason.Development);
        return new LaunchChoice(null, Reason.Nothing);
    }
}
