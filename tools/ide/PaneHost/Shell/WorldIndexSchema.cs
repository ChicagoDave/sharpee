// The world-index schema this head reads, and the refusal of any other (#657).
//
// `sharpee world-index` stamps its document with `schema` (WORLD_INDEX_SCHEMA in
// packages/world-index/src/document.ts). The Swift head refuses a document whose schema is
// not the one it reads (SharpeeIDE/World/WorldIndexDocument.swift, `worldIndexSchema`); this
// is the same gate for the Avalonia head, with the same wording. The schema's name is the
// generated protocol's own constant (the value of WORLD_INDEX_SCHEMA, emitted by `repokit
// protocol`), so it moves when the analyzer's does and is never bumped here by hand.
//
// Public interface: WorldIndexSchema (Current, Require), WorldIndexSchemaException.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Text.Json;
using PaneHost.Protocol;

namespace PaneHost.Shell;

/// <summary>A world-index document whose schema this version of Chord Writer does not read.</summary>
internal sealed class WorldIndexSchemaException : IOException
{
    /// <summary>The schema the document carried, or null when it carried none.</summary>
    public string? Found { get; }

    /// <param name="found">The document's schema, or null.</param>
    /// <param name="message">The refusal, naming both schemas.</param>
    public WorldIndexSchemaException(string? found, string message) : base(message) => Found = found;
}

/// <summary>The world-index schema gate.</summary>
internal static class WorldIndexSchema
{
    /// <summary>The schema this head decodes.</summary>
    public const string Current = WorldIndexDocument.SchemaValue;

    /// <summary>
    /// Refuses a world-index document whose <c>schema</c> is not <see cref="Current"/>.
    /// </summary>
    /// <param name="root">The document's root element.</param>
    /// <exception cref="WorldIndexSchemaException">
    /// The document carries another schema, or none; the message names both sides.
    /// </exception>
    public static void Require(JsonElement root)
    {
        var found = root.ValueKind == JsonValueKind.Object
            && root.TryGetProperty("schema", out var schema)
            && schema.ValueKind == JsonValueKind.String
                ? schema.GetString()
                : null;
        if (found == Current) return;
        throw new WorldIndexSchemaException(found, found is null
            ? $"The analyzer's document names no schema; this version of Chord Writer reads {Current}. Update one to match the other."
            : $"The analyzer speaks {found}; this version of Chord Writer reads {Current}. Update one to match the other.");
    }
}
