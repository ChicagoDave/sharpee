// A whole world-index document for the wording tests, with chosen sections replaced.
//
// The reader is strict (WorldIndexReader): it decodes the generated contract, and a document
// missing a field the contract requires is refused. So a test that wants one finding the test
// stories never raise cannot hand over a fragment; it starts from this clean document — every
// field the schema promises, each list empty — and replaces the sections it is about. A
// fixture that drifts from the contract fails at Read, in the test that uses it.
//
// The clean document's keys are the analyzer's own, copied from test-stories/lodge's real
// output (2026-12-06, `sharpee world-index`), with the lists emptied.
//
// Public interface: WorldIndexFixture (Json, Document), for the test classes only.
// Owner context: tools/ide — the Avalonia desktop head's test suite.

using System.Text.Json.Nodes;
using PaneHost.Protocol;
using PaneHost.Shell;

namespace PaneHost.Tests;

/// <summary>Builds whole world-index documents for the wording tests.</summary>
internal static class WorldIndexFixture
{
    private const string Clean = """
    { "schema": "", "analyzerVersion": "0.0.0", "ok": true,
      "story": { "id": "fixture", "version": null, "start": "hall" },
      "map": { "start": "hall", "positions": [], "unplaced": [], "collisions": [], "skews": [], "connections": [] },
      "reach": { "start": "hall", "rooms": { "total": 3, "reachable": ["hall"], "unreached": [] },
                 "blocked": [], "stranded": [], "brokenExits": [], "nothingToRead": [], "findingCount": 0,
                 "lifted": [], "progression": [] },
      "incomplete": { "counts": { "missingWord": 0, "ambiguous": 0, "noObject": 0, "undescribed": 0 },
                      "notThings": 0, "missingWord": [], "ambiguous": [], "noObject": [], "undescribed": [],
                      "edges": [] },
      "roles": {},
      "vocabulary": { "wordsOf": {}, "exactForms": {} },
      "prose": [],
      "filters": { "headStopwords": [], "minHeadLength": 3, "maxPhraseWords": 4, "abstractSuffixes": [],
                   "physicalExceptions": [], "eventiveHeads": [], "notThingHeads": [] },
      "declarations": {},
      "unnamedTools": [] }
    """;

    /// <summary>The clean document's JSON, with each named top-level section replaced.</summary>
    /// <param name="sections">Top-level key and the JSON to put there.</param>
    /// <returns>The whole document, in the schema this head reads.</returns>
    public static string Json(params (string Key, string Json)[] sections)
    {
        var root = JsonNode.Parse(Clean)!.AsObject();
        root["schema"] = WorldIndexSchema.Current;
        foreach (var (key, json) in sections) root[key] = JsonNode.Parse(json);
        return root.ToJsonString();
    }

    /// <summary>The clean document with sections replaced, read by the real reader.</summary>
    /// <param name="sections">Top-level key and the JSON to put there.</param>
    /// <returns>The document as the shell reads it.</returns>
    public static WorldIndexDocument Document(params (string Key, string Json)[] sections) =>
        WorldIndexReader.Read(Json(sections));
}
