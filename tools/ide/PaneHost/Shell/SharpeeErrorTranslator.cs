// Translates a raw JavaScript runtime error message into author-facing "Sharpee speak": a
// plain title, what happened, and how to fix it, for the patterns IF authors commonly hit.
// An unknown error falls back to its own message, so the translation is never worse than
// showing the original (ADR-181: a curated rule table, each rule tested, the raw kept).
//
// Ported from SharpeeIDE/Play/SharpeeErrorTranslator.swift with the same three rules, in the
// same order, and the same wording, curly quotes included.
//
// Public interface: TranslatedError, SharpeeErrorTranslator.Translate.
// Owner context: tools/ide — the Avalonia desktop head's shell (Play errors).

using System.Text.RegularExpressions;

namespace PaneHost.Shell;

/// <summary>An error rendered for an author: what the Game errors tab's row and its explanation show.</summary>
/// <param name="Title">A short plain-language restatement.</param>
/// <param name="Explanation">What happened, in IF-authoring terms; null when no rule matched.</param>
/// <param name="Fix">How to fix it; null when no rule matched.</param>
/// <param name="Raw">The original message, always kept whole.</param>
public sealed record TranslatedError(string Title, string? Explanation, string? Fix, string Raw);

/// <summary>The curated rule table that turns a runtime error into a <see cref="TranslatedError"/>.</summary>
public static class SharpeeErrorTranslator
{
    /// <summary>
    /// Translates one raw error line. The first rule that matches wins; with none, the
    /// title is the message with its prefixes stripped and there is no explanation or fix.
    /// </summary>
    /// <param name="message">The raw error line, prefixes and all.</param>
    /// <param name="sourceLine">The offending story-source line, when known (context for future rules).</param>
    /// <returns>The translation; its <see cref="TranslatedError.Raw"/> is always <paramref name="message"/>.</returns>
    public static TranslatedError Translate(string message, string? sourceLine = null)
    {
        ArgumentNullException.ThrowIfNull(message);
        var cleaned = StripPrefix(message);
        var matched = NotAFunction(cleaned) ?? ReadingPropertyOfUndefined(cleaned) ?? NotDefined(cleaned);
        // The rules see the cleaned form; the record keeps the true original.
        return matched is not null
            ? matched with { Raw = message }
            : new TranslatedError(cleaned, null, null, message);
    }

    /// <summary><c>world.foo is not a function</c> / <c>x.y is not a function</c>.</summary>
    private static TranslatedError? NotAFunction(string message)
    {
        if (FirstMatch(@"^(.*?) is not a function", message) is not { } callee) return null;
        // Swift's split drops empty pieces by default; so does this, so "a..b" reads as a, b.
        var parts = callee.Split('.', StringSplitOptions.RemoveEmptyEntries);
        if (parts.Length >= 2 && parts[0] == "world")
        {
            var method = parts[1];
            return new TranslatedError(
                $"The world has no {method} method",
                $"While your story was building its world, it called world.{method}(). "
                    + "The Sharpee world model has no such method, so the call fails the moment the "
                    + "world is set up — which is why the game won’t start.",
                "Use the entity each create-call returns instead of looking it back up. For example, "
                    + "capture it:\n\n    const item = createSceneryItem(world, …);\n"
                    + "    world.moveEntity(item.id, RoomIds.foyer);\n\n"
                    + $"rather than calling a world.{method}()-style lookup afterwards.",
                message);
        }
        var name = parts.Length > 0 ? parts[^1] : callee;
        return new TranslatedError(
            $"{name} is not a function",
            $"Your story called {callee}(), but {callee} isn’t a function at that point — "
                + "it’s undefined, or it’s a value of another kind.",
            $"Check {callee} for a typo or a missing import, and confirm it’s actually a function "
                + "where you call it.",
            message);
    }

    /// <summary><c>Cannot read properties of undefined (reading 'id')</c> / <c>undefined is not an object (evaluating '…id')</c>.</summary>
    private static TranslatedError? ReadingPropertyOfUndefined(string message)
    {
        var property = FirstMatch(@"reading '([^']+)'", message)
            ?? FirstMatch(@"evaluating '[^']*\.([A-Za-z0-9_]+)'", message);
        var isUndefined = message.Contains("undefined", StringComparison.Ordinal)
            && (message.Contains("Cannot read propert", StringComparison.Ordinal)
                || message.Contains("is not an object", StringComparison.Ordinal));
        if (!isUndefined) return null;
        var prop = property is not null ? $"‘{property}’" : "a property";
        return new TranslatedError(
            $"Something was undefined when reading {prop}",
            $"Your story tried to read {prop} from a value that was undefined. In IF terms "
                + "this usually means an entity you expected wasn’t there — an id that didn’t match, an "
                + "entity that was never created, or a trait that wasn’t added.",
            "Check the entity/value just before this line: make sure it was created and (if you "
                + "looked it up) that the id is correct, and that any trait you read was added to it.",
            message);
    }

    /// <summary><c>foo is not defined</c> (a ReferenceError).</summary>
    private static TranslatedError? NotDefined(string message)
    {
        if (FirstMatch(@"^(.*?) is not defined", message) is not { } name) return null;
        return new TranslatedError(
            $"{name} isn’t defined",
            $"Your story used {name}, but nothing by that name is in scope here — it was "
                + "never declared, or it lives in another file that isn’t imported.",
            $"Add an import for {name}, or fix the spelling to match where it’s defined.",
            message);
    }

    /// <summary>Drops a leading "Unhandled rejection: " / "Uncaught ", then an error-class label like "TypeError: ".</summary>
    private static string StripPrefix(string message)
    {
        var text = message;
        foreach (var prefix in new[] { "Unhandled rejection: ", "Uncaught " })
            if (text.StartsWith(prefix, StringComparison.Ordinal)) text = text[prefix.Length..];
        return Regex.Replace(text, @"^[A-Z][A-Za-z]*Error: ", string.Empty);
    }

    /// <summary>The first capture group of the first match, or null.</summary>
    private static string? FirstMatch(string pattern, string text)
    {
        var match = Regex.Match(text, pattern);
        return match.Success && match.Groups.Count >= 2 && match.Groups[1].Success ? match.Groups[1].Value : null;
    }
}
