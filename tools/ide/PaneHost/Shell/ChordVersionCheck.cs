// The app's Chord language-version dependency (ADR-258 D9, ADR-409 D7), ported from
// ChordVersionCheck.swift (parity row 20). The app names the Chord version its language
// surfaces were written against and checks it against the toolchain's `sharpee --version`
// line (`Sharpee X · Chord Y`, ADR-257). A toolchain that speaks a NEWER Chord gets a
// clear, non-blocking warning rather than a silent mis-highlight. The same read feeds the
// status bar's toolchain half and the About window (ADR-279 D1).
//
// The pin moves with the language, in both heads at once: when
// packages/chord/src/version.ts's CHORD_LANGUAGE_VERSION moves, SupportedLanguageVersion
// here and in ChordVersionCheck.swift move with it. ChordVersionCheckTests' real-path case
// fails on drift in either direction.
//
// Public interface: ChordVersionCheck.SupportedLanguageVersion, ToolchainVersions,
// ChordVersion(...), SharpeeVersion(...), IsNewer(...), FetchAsync(...), WarningHeading,
// WarningText(...).
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Text.RegularExpressions;
using PaneHost.Hosting;

namespace PaneHost.Shell;

/// <summary>Parses, compares and fetches the toolchain's Sharpee and Chord versions.</summary>
public static partial class ChordVersionCheck
{
    /// <summary>
    /// The Chord language version this app's language surfaces (the lexer bridge, the
    /// colorizer's rules) were written against. 4.2.0 is ADR-409 D7.1's `singular`/`plural`
    /// surface, the macOS head's pin on the same date. 4.3.0 (2026-12-01, the cut alongside
    /// Sharpee 5.8.0) is ADR-410's create line, aka words on the head. No corpus or lexer
    /// change came with the bump: the lexer-golden corpus has carried that surface since
    /// 2026-11-28 ("aka words on the create line" and "on a rooms group line"). 4.4.0
    /// (2026-12-18, the cut alongside Sharpee 5.8.2) is the minor given to `define browser
    /// classes`. No corpus or lexer change came with the bump: the lexer-golden corpus has
    /// carried that block since 2026-12-16 (`browser-classes-surface.story`). Chord Ava
    /// 3.1.0 was released before this cut and is pinned at 4.3.0. 4.5.0 (2026-12-25, the
    /// cut alongside Sharpee 5.8.4) carries ADR-400's `after hearing` and `make … know`,
    /// ADR-401's sound forms and ADR-421's `interrupts`, `say` lists and priorities.
    /// The lexer-golden corpus has no story that uses these forms yet.
    /// </summary>
    public const string SupportedLanguageVersion = "4.5.0";

    /// <summary>The pair `sharpee --version` reports; either is null when absent or foreign.</summary>
    /// <param name="Sharpee">The platform version, e.g. `5.8.0`.</param>
    /// <param name="Chord">The Chord language version, e.g. `4.2.0`.</param>
    public sealed record ToolchainVersions(string? Sharpee, string? Chord)
    {
        /// <summary>No toolchain, or one whose output was not a version line.</summary>
        public static ToolchainVersions None { get; } = new(null, null);
    }

    /// <summary>Extracts the Chord version: "Sharpee 4.1.1 · Chord 2.1.0" → "2.1.0".</summary>
    /// <param name="output">`sharpee --version`'s stdout.</param>
    /// <returns>The version, or null when the output has no `Chord X` component.</returns>
    public static string? ChordVersion(string output) => Component(ChordPattern(), output);

    /// <summary>Extracts the platform version: "Sharpee 4.1.1 · Chord 2.1.0" → "4.1.1".</summary>
    /// <param name="output">`sharpee --version`'s stdout.</param>
    /// <returns>The version, or null when the output has no `Sharpee X` component.</returns>
    public static string? SharpeeVersion(string output) => Component(SharpeePattern(), output);

    /// <summary>
    /// True when <paramref name="found"/> is strictly newer than <paramref name="supported"/>:
    /// numeric per dot component, a missing or non-numeric component counts 0, and a
    /// pre-release suffix (`-beta`) is ignored.
    /// </summary>
    /// <param name="found">The toolchain's version.</param>
    /// <param name="supported">The version this app supports.</param>
    /// <returns>Whether the toolchain is ahead.</returns>
    public static bool IsNewer(string found, string supported)
    {
        var f = Components(found);
        var s = Components(supported);
        for (var i = 0; i < Math.Max(f.Length, s.Length); i++)
        {
            var a = i < f.Length ? f[i] : 0;
            var b = i < s.Length ? s[i] : 0;
            if (a != b) return a > b;
        }
        return false;
    }

    /// <summary>
    /// Runs the host's toolchain shim with `--version` and reads both versions. Best-effort:
    /// no shim, a failed spawn or foreign output yields <see cref="ToolchainVersions.None"/>,
    /// because a missing toolchain is diagnosed by the compose and build paths, not here.
    /// </summary>
    /// <param name="host">The process host whose <see cref="IHostServices.ToolchainShim"/> is run.</param>
    /// <param name="cancellation">Stops the run.</param>
    /// <returns>The versions the toolchain reported.</returns>
    public static async Task<ToolchainVersions> FetchAsync(IHostServices host, CancellationToken cancellation)
    {
        if (host.ToolchainShim is not { } shim) return ToolchainVersions.None;
        var stdout = new System.Text.StringBuilder();
        try
        {
            await host.RunAsync(shim, new[] { "--version" }, null, line => stdout.AppendLine(line), _ => { }, cancellation);
        }
        catch (Exception ex) when (ex is InvalidOperationException or IOException
                                       or System.ComponentModel.Win32Exception or PlatformNotSupportedException)
        {
            return ToolchainVersions.None;
        }
        var text = stdout.ToString();
        return new ToolchainVersions(SharpeeVersion(text), ChordVersion(text));
    }

    /// <summary>The warning's heading, the macOS head's alert title.</summary>
    public const string WarningHeading = "This IDE is behind the installed Chord";

    /// <summary>The warning's explanation, the macOS head's informative text.</summary>
    /// <param name="installed">The toolchain's Chord version.</param>
    /// <returns>The text.</returns>
    public static string WarningText(string installed) =>
        $"The Sharpee toolchain speaks Chord {installed}; this IDE was written for Chord "
        + $"{SupportedLanguageVersion}. Editing works, but highlighting and the project tree may "
        + "lag newer syntax — update the IDE when you can.";

    private static string? Component(Regex pattern, string output) =>
        pattern.Match(output) is { Success: true } match ? match.Groups[1].Value : null;

    private static int[] Components(string version) =>
        version.Split('-')[0].Split('.').Select(part => int.TryParse(part, out var n) ? n : 0).ToArray();

    [GeneratedRegex(@"Chord\s+([0-9][0-9A-Za-z.\-]*)")]
    private static partial Regex ChordPattern();

    [GeneratedRegex(@"Sharpee\s+([0-9][0-9A-Za-z.\-]*)")]
    private static partial Regex SharpeePattern();
}
