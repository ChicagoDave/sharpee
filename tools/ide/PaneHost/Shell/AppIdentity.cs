// The Avalonia head's own identity and version line, ported from AppIdentity.swift
// (ADR-279 D1). The product is "Chord Ava" (David's ruling on #480, 2026-11-30): a name of
// its own, so that it can sit beside the Swift "Chord Writer" until that app retires at
// parity. The app version is its own line; the toolchain's Sharpee and Chord versions are
// shown alongside it, never encoded into it.
//
// Public interface: AppIdentity.ProductName, Copyright, Version, StatusBarLabel(...),
// AboutToolchainLine(...).
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Reflection;

namespace PaneHost.Shell;

/// <summary>The product name and version line every surface of the app shows.</summary>
public static class AppIdentity
{
    /// <summary>
    /// The user-facing product name. The project, assembly and executable stay `PaneHost`,
    /// an internal identifier that never reaches the UI.
    /// </summary>
    public const string ProductName = "Chord Ava";

    /// <summary>The About window's copyright line: the Swift app's `NSHumanReadableCopyright`.</summary>
    public const string Copyright = "Copyright © 2026 David Cornelson";

    /// <summary>
    /// The app's version line, read from the assembly's informational version, which
    /// `package-avalonia.sh` sets from `project.yml`'s `CFBundleShortVersionString`. A
    /// checkout build carries the project file's `0.0.0`. The SDK's `+<commit>` source
    /// revision suffix is dropped: the version line is what the author reads, not a build id.
    /// </summary>
    public static string Version { get; } = ReadVersion(typeof(AppIdentity).Assembly);

    /// <summary>
    /// The status-bar version line: the app's version, then whatever the resolved toolchain
    /// reported. An unknown toolchain component is left out rather than shown as a
    /// placeholder, because a missing toolchain is diagnosed by the compose and build paths,
    /// not by the status bar.
    /// </summary>
    /// <param name="appVersion">The app's own version.</param>
    /// <param name="sharpeeVersion">The toolchain's Sharpee version, or null when unknown.</param>
    /// <param name="chordVersion">The toolchain's Chord version, or null when unknown.</param>
    /// <returns>For example `Chord Ava 1.4.0 · Sharpee 4.2.0 / Chord 2.1.0`, or `Chord Ava 1.4.0`.</returns>
    public static string StatusBarLabel(string appVersion, string? sharpeeVersion, string? chordVersion)
    {
        var line = $"{ProductName} {appVersion}";
        var toolchain = new List<string>();
        if (sharpeeVersion is not null) toolchain.Add($"Sharpee {sharpeeVersion}");
        if (chordVersion is not null) toolchain.Add($"Chord {chordVersion}");
        return toolchain.Count == 0 ? line : $"{line} · {string.Join(" / ", toolchain)}";
    }

    /// <summary>
    /// The toolchain line the About window shows beneath the app version. Unlike the status
    /// bar it states the absence outright: a window the author deliberately opened should
    /// answer "which toolchain?", not go quiet.
    /// </summary>
    /// <param name="sharpeeVersion">The toolchain's Sharpee version, or null when unknown.</param>
    /// <param name="chordVersion">The toolchain's Chord version, or null when unknown.</param>
    /// <returns>For example `Sharpee 4.2.0 · Chord 2.1.0`, or `No Sharpee toolchain resolved.`</returns>
    public static string AboutToolchainLine(string? sharpeeVersion, string? chordVersion)
    {
        var parts = new List<string>();
        if (sharpeeVersion is not null) parts.Add($"Sharpee {sharpeeVersion}");
        if (chordVersion is not null) parts.Add($"Chord {chordVersion}");
        return parts.Count == 0 ? "No Sharpee toolchain resolved." : string.Join(" · ", parts);
    }

    /// <summary>The assembly's informational version without its `+<commit>` suffix.</summary>
    internal static string ReadVersion(Assembly assembly)
    {
        var informational = assembly.GetCustomAttribute<AssemblyInformationalVersionAttribute>()?.InformationalVersion;
        if (string.IsNullOrWhiteSpace(informational)) return "0.0.0";
        var plus = informational.IndexOf('+');
        return plus < 0 ? informational : informational[..plus];
    }
}
