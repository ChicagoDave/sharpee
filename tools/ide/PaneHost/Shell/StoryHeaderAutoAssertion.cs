// Reads and writes the `auto-assertion:` story-header field: the policy a bare command's first
// test run writes, behind Test ▸ Auto-Assertion. Absent means the platform default (room name
// and description). The menu is a view over this field, so `sharpee test` from a terminal
// reads the same policy.
//
// Ported from SharpeeIDE/Workspace/StoryHeaderAutoAssertion.swift: the closed value set and
// its menu names; an unparseable value reads as the default, never as the nearest policy;
// choosing the default removes the line.
//
// Public interface: AutoAssertionPolicy, StoryHeaderAutoAssertion (Key, Policies, DefaultTitle,
// Spelling, DisplayName, Read, Edit).
// Owner context: tools/ide — the Avalonia desktop head's shell (story header edits).

namespace PaneHost.Shell;

/// <summary>The policies the Chord parser accepts; the default is the field's absence, so it is not one of them.</summary>
public enum AutoAssertionPolicy
{
    /// <summary><c>all-emitted-text</c>.</summary>
    AllEmittedText,

    /// <summary><c>room-description</c>.</summary>
    RoomDescription,

    /// <summary><c>room-name-and-description</c>.</summary>
    RoomNameAndDescription,
}

/// <summary>The <c>auto-assertion:</c> header field.</summary>
public static class StoryHeaderAutoAssertion
{
    /// <summary>The field's key.</summary>
    public const string Key = "auto-assertion";

    /// <summary>The menu's first item, which removes the line.</summary>
    public const string DefaultTitle = "Default (Room Name and Description)";

    /// <summary>Every policy, in the menu's order.</summary>
    public static readonly IReadOnlyList<AutoAssertionPolicy> Policies = Enum.GetValues<AutoAssertionPolicy>();

    /// <summary>The header spelling of a policy.</summary>
    /// <param name="policy">The policy.</param>
    public static string Spelling(AutoAssertionPolicy policy) => policy switch
    {
        AutoAssertionPolicy.AllEmittedText => "all-emitted-text",
        AutoAssertionPolicy.RoomDescription => "room-description",
        AutoAssertionPolicy.RoomNameAndDescription => "room-name-and-description",
        _ => throw new ArgumentOutOfRangeException(nameof(policy)),
    };

    /// <summary>The menu name of a policy, David's wording.</summary>
    /// <param name="policy">The policy.</param>
    public static string DisplayName(AutoAssertionPolicy policy) => policy switch
    {
        AutoAssertionPolicy.AllEmittedText => "All Emitted Text",
        AutoAssertionPolicy.RoomDescription => "Room Description",
        AutoAssertionPolicy.RoomNameAndDescription => "Room Name and Description",
        _ => throw new ArgumentOutOfRangeException(nameof(policy)),
    };

    /// <summary>The declared policy, or null for an absent field, no <c>story</c> block, or a value the parser rejects.</summary>
    /// <param name="source">The whole `.story` text.</param>
    public static AutoAssertionPolicy? Read(string source) =>
        StoryHeaderLines.Locate(StoryHeaderLines.Split(source), Key) is { } found ? Parse(found.Field.Value) : null;

    /// <summary>The edit that declares <paramref name="policy"/>, or removes the line for null (the default).</summary>
    /// <param name="policy">The policy, or null.</param>
    /// <param name="source">The whole `.story` text.</param>
    /// <returns>The edit, or null with no <c>story</c> block or when the field already reads so.</returns>
    public static StoryHeaderEdit? Edit(AutoAssertionPolicy? policy, string source) =>
        StoryHeaderLines.SetField(source, Key, policy is { } p ? Spelling(p) : null,
            existing => Parse(existing) == policy);

    private static AutoAssertionPolicy? Parse(string value)
    {
        var lowered = value.ToLowerInvariant();
        foreach (var policy in Policies)
            if (Spelling(policy) == lowered) return policy;
        return null;
    }
}
