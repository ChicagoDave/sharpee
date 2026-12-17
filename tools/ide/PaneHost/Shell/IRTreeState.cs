// The last-good-IR retention behind the Index tab (parity row 33; ADR-258 D6): a port of
// tools/ide/SharpeeIDE/Compose/IRTreeState.swift. Chord's load is atomic — a failed compile
// yields no IR — and source under active editing fails to compile most of the time, so the
// Index keeps showing the most recent good IR, marked stale, while Problems tracks the current
// source. A story that has never compiled cleanly shows an empty Index with a stated reason,
// and a retained IR never stands in for another story's structure.
//
// One addition the macOS head has no need of: a story just opened and not yet checked or built
// is empty with its own reason, because the Avalonia Index also reads a build's IR, and "has
// not compiled cleanly" would be untrue of a story nothing has compiled yet.
//
// Public interface: IRTreeState (Apply, Reset, Display, StoryFile), IRTreeDisplay.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using PaneHost.Protocol;

namespace PaneHost.Shell;

/// <summary>What the Index should show: an IR (perhaps stale), or nothing with a reason.</summary>
/// <param name="Ir">The IR to index, or null when there is none.</param>
/// <param name="Stale">True when <paramref name="Ir"/> is retained over source that has since failed to compile.</param>
/// <param name="EmptyReason">Why there is nothing to show; null when <paramref name="Ir"/> is set.</param>
/// <param name="SourceTexts">The text of each source file <paramref name="Ir"/> was compiled from, by full path, when it came from a check; null when it came from a build.</param>
public sealed record IRTreeDisplay(
    ComposeStoryIR? Ir, bool Stale, string? EmptyReason, IReadOnlyDictionary<string, string>? SourceTexts = null);

/// <summary>The retention state machine; pure, so its rules are tested without a window.</summary>
public sealed class IRTreeState
{
    /// <summary>The reason shown for a story whose every compile so far has failed.</summary>
    public const string NeverCompiledReason =
        "Story hasn't compiled cleanly yet — fix the problems to populate the index";

    /// <summary>The reason shown for a story just opened that nothing has compiled yet.</summary>
    public const string NotYetCheckedReason = "Check or build the story to index it.";

    private ComposeStoryIR? _ir;
    private bool _stale;
    private bool _failed;
    private IReadOnlyDictionary<string, string>? _sourceTexts;

    /// <summary>The story the retained IR (or empty state) belongs to.</summary>
    public string? StoryFile { get; private set; }

    /// <summary>What the Index should show now.</summary>
    public IRTreeDisplay Display => _ir is { } ir
        ? new IRTreeDisplay(ir, _stale, null, _sourceTexts)
        : new IRTreeDisplay(null, false, _failed ? NeverCompiledReason : NotYetCheckedReason);

    /// <summary>
    /// Folds one compile outcome in: an IR is adopted (and un-stales); no IR for the same story
    /// retains the last good one, marked stale; anything for a different story starts that
    /// story fresh.
    /// </summary>
    /// <param name="storyFile">The story the compile was of.</param>
    /// <param name="ir">The IR it produced, or null when it failed (or the pipeline did).</param>
    /// <param name="sourceTexts">The texts the check read, kept with the IR it produced; null for a build's IR.</param>
    public void Apply(string storyFile, ComposeStoryIR? ir, IReadOnlyDictionary<string, string>? sourceTexts = null)
    {
        if (ir is not null)
        {
            StoryFile = storyFile;
            _ir = ir;
            _sourceTexts = sourceTexts;
            _stale = false;
            _failed = false;
            return;
        }
        if (string.Equals(storyFile, StoryFile, StringComparison.Ordinal))
        {
            if (_ir is not null) _stale = true;
            else _failed = true;
            return;
        }
        StoryFile = storyFile;
        _ir = null;
        _stale = false;
        _failed = true;
    }

    /// <summary>Starts <paramref name="storyFile"/> with nothing compiled yet — a story just opened with no built IR.</summary>
    public void Reset(string? storyFile)
    {
        StoryFile = storyFile;
        _ir = null;
        _stale = false;
        _failed = false;
    }
}
