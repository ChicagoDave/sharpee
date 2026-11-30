// The tool-owned story config sidecar (ADR-309): Chord Writer's half of what devkit
// implements in `story-config.ts`. The schema is a WIRE CONTRACT between the hosts — a story
// created on the CLI and opened here, or the reverse, must read as one story — so it is
// written byte for byte as devkit writes it.
//
// `{story-name}.config.json` beside the `.story` file is canon (D1): the header's `ifid:`
// line is the tool's rendering of the config's value, never an input. Reconciliation happens
// on SAVE (D3), the one moment that is prompt and expected, so live typing is never fought.
//
// Ported from SharpeeIDE/Workspace/StoryConfig.swift: absent and broken are different states;
// a broken config never blocks the author's save and is never minted over; an absent one
// adopts the header's value verbatim or mints once; a present one renders the header line.
//
// The macOS head's StoryConfigStore.mint serves its own New Story scaffold; this head
// scaffolds through `sharpee init`, which mints the config itself, so it has no mint of its own.
//
// Public interface: StoryConfig, StoryConfigRead, StoryConfigStore (PathFor, Read, Write,
// Serialize), StoryIdentityOutcome, StoryIdentity.Reconcile.
// Owner context: tools/ide — the Avalonia desktop head's shell (story identity).

using System.Text.Encodings.Web;
using System.Text.Json;

namespace PaneHost.Shell;

/// <summary>The sidecar's contents. Minimal by ruling: no speculative fields.</summary>
/// <param name="Ifid">The story's Treaty of Babel identifier, verbatim — never format-checked, since a legacy IFID is a valid identity.</param>
/// <param name="Version">The schema version.</param>
public sealed record StoryConfig(string Ifid, int Version = StoryConfig.CurrentVersion)
{
    /// <summary>The schema version this tool writes and the only one it reads.</summary>
    public const int CurrentVersion = 1;
}

/// <summary>What a config path holds: nothing, a usable config, or a broken one with the reason.</summary>
/// <param name="Config">The config when it is usable.</param>
/// <param name="Broken">Why it cannot serve as identity, when it is broken.</param>
public sealed record StoryConfigRead(StoryConfig? Config, string? Broken)
{
    /// <summary>No file at the path.</summary>
    public static readonly StoryConfigRead Absent = new(null, null);

    /// <summary>True when there is no file.</summary>
    public bool IsAbsent => Config is null && Broken is null;
}

/// <summary>Reading and writing the sidecar.</summary>
public static class StoryConfigStore
{
    /// <summary><c>harbor.story</c> → <c>harbor.config.json</c> beside it.</summary>
    /// <param name="storyFile">The story's path.</param>
    public static string PathFor(string storyFile) =>
        Path.Combine(Path.GetDirectoryName(storyFile) ?? string.Empty,
            Path.GetFileNameWithoutExtension(storyFile) + ".config.json");

    /// <summary>
    /// Reads without guessing. Malformed JSON, a non-object, an unknown version, or a missing
    /// or empty <c>ifid</c> are all broken — distinct from absent.
    /// </summary>
    /// <param name="path">The config's path.</param>
    public static StoryConfigRead Read(string path)
    {
        if (!File.Exists(path)) return StoryConfigRead.Absent;
        string text;
        try { text = File.ReadAllText(path); }
        catch (Exception error) when (error is IOException or UnauthorizedAccessException) { return new(null, "unreadable"); }

        JsonDocument document;
        try { document = JsonDocument.Parse(text); }
        catch (JsonException) { return new(null, "not valid JSON"); }
        using (document)
        {
            var root = document.RootElement;
            if (root.ValueKind != JsonValueKind.Object) return new(null, "not a JSON object");
            var hasVersion = root.TryGetProperty("version", out var version);
            if (!hasVersion || version.ValueKind != JsonValueKind.Number
                || !version.TryGetInt32(out var number) || number != StoryConfig.CurrentVersion)
            {
                var found = hasVersion ? version.GetRawText() : "none";
                return new(null, $"unknown version {found} (this tool reads version {StoryConfig.CurrentVersion})");
            }
            if (!root.TryGetProperty("ifid", out var ifid) || ifid.ValueKind != JsonValueKind.String
                || ifid.GetString()!.Trim() is not { Length: > 0 } value)
                return new(null, "carries no usable `ifid`");
            return new(new StoryConfig(value), null);
        }
    }

    /// <summary>
    /// The file's exact text — two-space indent, keys sorted, trailing newline — byte-identical
    /// to devkit's <c>writeStoryConfig</c> (<c>JSON.stringify(…, null, 2)</c> plus a newline).
    /// </summary>
    /// <param name="config">The config.</param>
    public static string Serialize(StoryConfig config)
    {
        // JSON.stringify escapes only what JSON requires; the relaxed encoder does likewise.
        var quoted = JsonSerializer.Serialize(config.Ifid, new JsonSerializerOptions { Encoder = JavaScriptEncoder.UnsafeRelaxedJsonEscaping });
        return "{\n  \"ifid\": " + quoted + ",\n  \"version\": " + config.Version + "\n}\n";
    }

    /// <summary>Writes the config to <paramref name="path"/>, replacing the file whole.</summary>
    /// <param name="config">The config.</param>
    /// <param name="path">Where it goes.</param>
    /// <exception cref="IOException">The file could not be written.</exception>
    public static void Write(StoryConfig config, string path)
    {
        var temporary = path + ".tmp-" + Guid.NewGuid().ToString("N");
        File.WriteAllText(temporary, Serialize(config));
        File.Move(temporary, path, overwrite: true);
    }

}

/// <summary>What reconciliation did.</summary>
/// <param name="Source">The source to write — unchanged when nothing was needed.</param>
/// <param name="Ifid">The story's identity, or null when the config is broken or the source has no <c>story</c> block.</param>
/// <param name="SourceChanged">True when <paramref name="Source"/> differs from the input.</param>
/// <param name="ConfigCreated">"adopted" or "minted" when this call created the config; null otherwise.</param>
/// <param name="BrokenConfig">Why the config cannot serve, when it cannot; the save still goes ahead.</param>
public sealed record StoryIdentityOutcome(string Source, string? Ifid, bool SourceChanged, string? ConfigCreated, string? BrokenConfig);

/// <summary>The reconciliation policy: what a story's source must say, given its config.</summary>
public static class StoryIdentity
{
    /// <summary>The <see cref="StoryIdentityOutcome.ConfigCreated"/> value when the header's value was recorded.</summary>
    public const string Adopted = "adopted";

    /// <summary>The <see cref="StoryIdentityOutcome.ConfigCreated"/> value when a fresh identity was minted.</summary>
    public const string Minted = "minted";

    /// <summary>
    /// Reconciles a story's source to its config sidecar — the save moment (D3), the twin of
    /// devkit's <c>reconcileHeader</c>. A broken config returns the source untouched with the
    /// reason; an absent one adopts or mints and writes the config before the header is
    /// touched; a present one renders the header line. The config's bytes are never
    /// rewritten when it already exists.
    /// </summary>
    /// <param name="source">The text about to be written.</param>
    /// <param name="storyFile">Where it is being written; locates the sidecar.</param>
    public static StoryIdentityOutcome Reconcile(string source, string storyFile)
    {
        var configPath = StoryConfigStore.PathFor(storyFile);
        var read = StoryConfigStore.Read(configPath);
        if (read.Broken is { } broken) return new(source, null, false, null, broken);

        string ifid;
        string? created = null;
        if (read.Config is { } config)
        {
            ifid = config.Ifid;
        }
        else
        {
            if (StoryHeaderIFID.Read(source) is { } existing)
            {
                ifid = existing;
                created = Adopted;
            }
            else
            {
                // A grammar file or a fragment has no header to carry an identity.
                if (!StoryHeaderIFID.HasStoryBlock(source)) return new(source, null, false, null, null);
                ifid = StoryHeaderIFID.Mint();
                created = Minted;
            }
            // A failed config write must not go on to rewrite the header: that would put an
            // identity in the source with no canonical home.
            try { StoryConfigStore.Write(new StoryConfig(ifid), configPath); }
            catch (Exception error) when (error is IOException or UnauthorizedAccessException)
            {
                return new(source, null, false, null, $"could not write {Path.GetFileName(configPath)}");
            }
        }

        if (StoryHeaderIFID.Edit(ifid, source) is not { } edit) return new(source, ifid, false, created, null);
        var rewritten = edit.Apply(source);
        return new(rewritten, ifid, !string.Equals(rewritten, source, StringComparison.Ordinal), created, null);
    }
}
