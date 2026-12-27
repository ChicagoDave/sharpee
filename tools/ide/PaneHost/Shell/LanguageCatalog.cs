// The language package's messages, as the resolved toolchain lists them (ADR-422 D2). Chord
// Ava keeps no list of its own: it runs `sharpee messages`, and shows what that printed or
// says why there is nothing to show.
//
// ONE TOOL, ONE VERSION. The list's schema 2 came in the same Sharpee as `sharpee preview` and
// `sharpee overrides`, so a toolchain that prints it has all three, and one that does not is
// too old for the tab (D3).
//
// Public interface: LanguageCatalog (NeededSharpee, Messages, Why, ReadAsync).
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.ComponentModel;
using System.Text;
using System.Text.Json;
using PaneHost.Hosting;
using PaneHost.Protocol;

namespace PaneHost.Shell;

/// <summary>The package's messages, or why there are none.</summary>
/// <param name="Messages">What `sharpee messages` printed; null when it could not be used.</param>
/// <param name="Why">Why there is no list, as sentences for the author; null when there is one.</param>
internal sealed record LanguageCatalog(MessageCatalog? Messages, string? Why)
{
    /// <summary>The first Sharpee whose `messages` prints the list this app reads.</summary>
    public const string NeededSharpee = "5.8.4";

    /// <summary>Runs `sharpee messages` and reads the list.</summary>
    /// <param name="host">The host whose toolchain is asked.</param>
    /// <param name="cancellation">Stops the run.</param>
    /// <returns>The list, or the reason there is none.</returns>
    /// <exception cref="OperationCanceledException">The token fired.</exception>
    public static async Task<LanguageCatalog> ReadAsync(IHostServices host, CancellationToken cancellation)
    {
        if (host.ToolchainShim is not { } shim)
            return None("Chord Ava found no Sharpee on this computer, so it can’t list the phrases your story’s language gives it.");

        var printed = new StringBuilder();
        string? lastError = null;
        try
        {
            var exit = await host.RunAsync(shim, new[] { "messages" }, null, line => printed.AppendLine(line),
                line => { if (!string.IsNullOrWhiteSpace(line)) lastError = line; }, cancellation);
            if (exit == 0 && Read(printed.ToString()) is { } messages) return new LanguageCatalog(messages, null);
        }
        catch (Exception ex) when (ex is InvalidOperationException or IOException or Win32Exception)
        {
            lastError = ex.Message;
        }

        // Asked only now: a toolchain that printed the list has no need to say its version.
        var found = (await ChordVersionCheck.FetchAsync(host, cancellation)).Sharpee;
        if (found is not null && ChordVersionCheck.IsNewer(NeededSharpee, found))
        {
            return None($"This tab needs Sharpee {NeededSharpee} or newer. Chord Ava is using Sharpee {found}, from {shim}. "
                + "Update that Sharpee, then open this tab again.");
        }
        return None($"Chord Ava could not read the list of phrases from Sharpee {found ?? "at"} {(found is null ? shim : $"({shim})")}."
            + (lastError is null ? "" : $" It said: {lastError}"));
    }

    private static LanguageCatalog None(string why) => new(null, why);

    /// <summary>The printed list; null when it is not one, or is of another schema version.</summary>
    private static MessageCatalog? Read(string printed)
    {
        try
        {
            using var document = JsonDocument.Parse(printed);
            var root = document.RootElement;
            return root.ValueKind == JsonValueKind.Object
                   && root.TryGetProperty("schemaVersion", out var version)
                   && version.ValueKind == JsonValueKind.Number
                   && version.GetInt32() == MessageCatalog.SchemaVersionValue
                ? root.Deserialize<MessageCatalog>()
                : null;
        }
        catch (JsonException) { return null; }
    }
}
