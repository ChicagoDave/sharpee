// What the testing surface posts on its `testingSurface` handler, read on the host's side.
//
// The surface posts a handful of keyed JSON objects down one channel: `{run:true}` for the
// Run button, `{tree:{written,removed}}` for the test tree's changed files (ADR-355 — only
// the segment files a change touched, and the names to remove), `{state:{…}}` for the view
// sidecar, and `{openSource:{file,line}}` when a span in the run column is clicked
// (GH #524 Phase 2) — `{openSource:{file,line,column,length}}` when a lens card names its
// phrase (ADR-408 D9), which PhraseSelection places in the document's text. This file reads the tree write and the source request, and lands a
// tree write on disk; the run request stays where it was. A post this host cannot parse is
// view state and not its business, so every reader here answers "not this" rather than
// throwing.
//
// The page also posts `{lock:{args}}` (ADR-367 D7): the `sharpee claim` argument list for one
// step of the lock gesture, which the host spawns and whose one-object stdout it hands back
// through `lockResult`.
//
// Two posts carry the run to the report group's Test run log and back (ADR-411 D4):
// `{runLog:{…}}` is the Testing page's snapshot of its one run, which the host passes to the
// log view as text, reading only the strip's verdict; `{logGesture:{…}}` is what the author
// did in the log, which the host passes to the Testing page the same way.
//
// `{renamed:{cards}}` or `{renamed:{refused}}` is the page's answer when the host asked it to
// rename a phrase in the tree's claims (ADR-415 D6); the changed files arrive before it as an
// ordinary tree write. Either carries the `id` the host gave its request, which is how the
// host knows which request an answer belongs to.
//
// Public interface: TestingSurfacePosts.ReadOpenSource, TestingSurfacePosts.PhraseSelection,
// TestingSurfacePosts.ReadTreeWrite, TestingSurfacePosts.ReadRenamed, RenamedPost,
// TestingSurfacePosts.ReadLock, TestingSurfacePosts.ReadApplyFix, TestingSurfacePosts.ReadViewState,
// TestingSurfacePosts.ReadRunLog, TestingSurfacePosts.ReadLogGesture,
// TestingSurfacePosts.ResolvePostedFile,
// TestingSurfacePosts.IsTreeFileName,
// TestingSurfacePosts.ApplyTreeWrite, TestingSurfacePosts.SnapshotTree,
// TestingSurfacePosts.RestoreTree, OpenSourceRequest, ApplyFixRequest, SourcePhrase, TreeWrite,
// TreeRestore, RunLogPost, LogGesturePost.
// Owner context: tools/ide — the Avalonia desktop head's shell.

using System.Text;
using System.Text.Json;
using System.Text.Json.Nodes;
using PaneHost.Protocol;

namespace PaneHost.Shell;

/// <summary>A span the run column asked the editor to open.</summary>
/// <param name="File">The source file relative to the story folder, or null for the story file itself.</param>
/// <param name="Line">1-based line.</param>
/// <param name="Phrase">
/// The phrase to select on that line (ADR-408 D9), or null for a line-only request, which
/// reveals the line as before (AC-6).
/// </param>
internal readonly record struct OpenSourceRequest(string? File, int Line, SourcePhrase? Phrase = null);

/// <summary>
/// Where a phrase starts on its line and how long it is, as a lens card's source request
/// carries it: a 1-based column and a length, both in UTF-16 code units, the length counting
/// any line break inside the phrase. Both are at least 1; <see cref="TestingSurfacePosts.ReadOpenSource"/>
/// builds one only then.
/// </summary>
/// <param name="Column">1-based column the phrase starts at.</param>
/// <param name="Length">Its length.</param>
internal readonly record struct SourcePhrase(int Column, int Length);

/// <summary>One tree post: the files to write, by name, and the names to remove.</summary>
/// <param name="Written">File name → contents, each a canonical segment file or the manifest.</param>
/// <param name="Removed">File names to delete from the tree directory.</param>
internal sealed record TreeWrite(IReadOnlyDictionary<string, string> Written, IReadOnlyList<string> Removed);

/// <summary>What restoring a tree directory to a snapshot changed.</summary>
/// <param name="Rewritten">Files written back because they differed or were missing.</param>
/// <param name="Removed">Tree files deleted because the snapshot did not hold them.</param>
internal readonly record struct TreeRestore(int Rewritten, int Removed);

/// <summary>A lens card's edit (ADR-409 D7.4): the file its spans name (null = the story file) and the fix.</summary>
internal sealed record ApplyFixRequest(string? File, ComposeFix Fix);

/// <summary>One run as the Testing page posted it for the Test run log (ADR-411 D4).</summary>
/// <param name="SnapshotJson">The snapshot, as JSON text, for the log view; this host does not read inside it.</param>
/// <param name="Verdict">The strip's verdict in the page's own words; empty until a run is made.</param>
/// <param name="Failed">True when the verdict is a failing one.</param>
/// <param name="InFlight">True while a run is in flight.</param>
internal sealed record RunLogPost(string SnapshotJson, string Verdict, bool Failed, bool InFlight);

/// <summary>What the author did in the Test run log, for the Testing page (ADR-411 D4).</summary>
/// <param name="Json">The gesture, as JSON text.</param>
/// <param name="ShowsCard">True when the gesture asks to be shown a card, so the Tests tab comes forward.</param>
internal sealed record LogGesturePost(string Json, bool ShowsCard);

/// <summary>The Testing page's answer to a rename of a phrase in its claims (ADR-415 D6).</summary>
/// <param name="Cards">The ids of the cards it changed; null when it refused.</param>
/// <param name="Refused">Why it changed nothing, in the page's word (`busy`, `locked`, `malformed`); null when it renamed.</param>
/// <param name="Id">The id of the request it answers; null when the answer carries none.</param>
internal sealed record RenamedPost(IReadOnlyList<string>? Cards, string? Refused, string? Id = null);

/// <summary>Readers for the surface's keyed posts.</summary>
internal static class TestingSurfacePosts
{
    /// <summary>
    /// The file a post names, as a path: null is the story file itself (a single-file story's
    /// spans carry no `file`), a rooted path stands, and anything else is relative to the story
    /// folder. The reveal and a lens card's edit both resolve through here.
    /// </summary>
    /// <param name="file">The post's file, or null.</param>
    /// <param name="storyFile">The story file's full path.</param>
    /// <param name="folder">The story folder.</param>
    /// <returns>The full path the post names.</returns>
    public static string ResolvePostedFile(string? file, string storyFile, string folder) => file switch
    {
        null => storyFile,
        var f when Path.IsPathRooted(f) => f,
        var f => Path.Combine(folder, f),
    };

    /// <summary>
    /// The `openSource` request in a post, or null when the post is anything else — a run
    /// request, a document, view state, or something this host cannot parse.
    /// </summary>
    /// <param name="body">The raw JSON the page posted.</param>
    /// <returns>The request, or null.</returns>
    public static OpenSourceRequest? ReadOpenSource(string body)
    {
        try
        {
            if (JsonNode.Parse(body)?["openSource"] is not JsonObject open) return null;
            if (open["line"] is not JsonValue lineValue || !lineValue.TryGetValue<int>(out var line)) return null;
            if (line < 1) return null;
            var file = open["file"] is JsonValue fileValue && fileValue.TryGetValue<string>(out var text)
                && !string.IsNullOrEmpty(text)
                ? text
                : null;
            return new OpenSourceRequest(file, line, ReadPhrase(open));
        }
        catch
        {
            return null;
        }
    }

    /// <summary>
    /// The `state` object in a post — the page's view snapshot, which the host writes to the
    /// view-state sidecar (#586) — or null when the post is anything else (a run request, a
    /// tree write, a lock step, a source request, a fix) or does not parse.
    /// </summary>
    /// <param name="body">The raw JSON the page posted.</param>
    /// <returns>The view snapshot, or null.</returns>
    public static JsonObject? ReadViewState(string body)
    {
        try
        {
            return JsonNode.Parse(body)?["state"] as JsonObject;
        }
        catch (JsonException)
        {
            return null;
        }
        catch (InvalidOperationException)
        {
            // A post whose root is not an object (an array, a bare value) cannot be indexed by key.
            return null;
        }
    }

    /// <summary>
    /// The `applyFix` edit in a post (ADR-409 D7.4): a lens card's edit, shaped as a compose
    /// diagnostic's fix, and the one file its spans name (null for the story file). Null when
    /// the post is anything else, has no edits, or its edits name more than one file.
    /// </summary>
    /// <param name="body">The raw JSON the page posted.</param>
    /// <returns>The fix and its file, or null.</returns>
    public static ApplyFixRequest? ReadApplyFix(string body)
    {
        try
        {
            if (JsonNode.Parse(body)?["applyFix"] is not JsonObject node) return null;
            var fix = node.Deserialize<ComposeFix>();
            if (fix is null || fix.Edits.Count == 0) return null;
            var file = fix.Edits[0].Span.File;
            if (fix.Edits.Any(edit => !string.Equals(edit.Span.File, file, StringComparison.Ordinal))) return null;
            return new ApplyFixRequest(string.IsNullOrEmpty(file) ? null : file, fix);
        }
        catch
        {
            return null;
        }
    }

    /// <summary>
    /// The phrase's place on an `openSource` body: its `column` and `length` when both are
    /// whole numbers of at least 1, otherwise null, so a line-only or malformed range opens
    /// the line as before (AC-6).
    /// </summary>
    private static SourcePhrase? ReadPhrase(JsonObject open)
    {
        if (open["column"] is not JsonValue columnValue || !columnValue.TryGetValue<int>(out var column)) return null;
        if (open["length"] is not JsonValue lengthValue || !lengthValue.TryGetValue<int>(out var length)) return null;
        return column >= 1 && length >= 1 ? new SourcePhrase(column, length) : null;
    }

    /// <summary>
    /// Where a phrase lies in a document's text: the offset of its first character and its
    /// length, for the editor's selection. Lines are counted at `\n`, as SharpeeIDE's
    /// `EditorViewController.phraseRange` counts them, so both heads select the same text.
    /// </summary>
    /// <param name="text">The open document's whole text.</param>
    /// <param name="line">The 1-based line the phrase starts on.</param>
    /// <param name="phrase">Its column and length.</param>
    /// <returns>
    /// The offset and length; null when the line is beyond the text, the column lies past the
    /// line's end, or the phrase runs past the text's end — a range from an older build, which
    /// the caller answers by revealing the line instead.
    /// </returns>
    public static (int Offset, int Length)? PhraseSelection(string text, int line, SourcePhrase phrase)
    {
        if (line < 1 || phrase.Column < 1 || phrase.Length < 1) return null;
        var start = 0;
        for (var current = 1; current < line; current++)
        {
            var newline = text.IndexOf('\n', start);
            if (newline < 0) return null;
            start = newline + 1;
        }
        var lineEnd = text.IndexOf('\n', start);
        var contentsEnd = lineEnd < 0 ? text.Length : lineEnd;
        if (contentsEnd > start && text[contentsEnd - 1] == '\r') contentsEnd--;
        var offset = start + phrase.Column - 1;
        if (offset >= contentsEnd || offset + phrase.Length > text.Length) return null;
        return (offset, phrase.Length);
    }

    /// <summary>
    /// The `tree` write in a post, or null when the post is anything else. Entries that are
    /// not strings, and names failing <see cref="IsTreeFileName"/>, are dropped — the write
    /// never names a file outside the tree directory.
    /// </summary>
    /// <param name="body">The raw JSON the page posted.</param>
    /// <returns>The write, or null.</returns>
    public static TreeWrite? ReadTreeWrite(string body)
    {
        try
        {
            if (JsonNode.Parse(body)?["tree"] is not JsonObject tree) return null;
            var written = new Dictionary<string, string>(StringComparer.Ordinal);
            if (tree["written"] is JsonObject files)
            {
                foreach (var (name, value) in files)
                {
                    if (IsTreeFileName(name) && value is JsonValue text && text.TryGetValue<string>(out var contents))
                        written[name] = contents;
                }
            }
            var removed = new List<string>();
            if (tree["removed"] is JsonArray names)
            {
                foreach (var entry in names)
                {
                    if (entry is JsonValue value && value.TryGetValue<string>(out var name) && IsTreeFileName(name))
                        removed.Add(name);
                }
            }
            return new TreeWrite(written, removed);
        }
        catch
        {
            return null;
        }
    }

    /// <summary>
    /// Whether the page may name this file: a plain `&lt;name&gt;.json` inside the tree
    /// directory — no path component, no parent step, no dotfile.
    /// </summary>
    /// <param name="name">The file name the post carried.</param>
    /// <returns>True for a name the writer may touch.</returns>
    public static bool IsTreeFileName(string name) =>
        name.Length > 0
        && !name.StartsWith('.')
        && !name.Contains('/')
        && !name.Contains('\\')
        && name.EndsWith(".json", StringComparison.Ordinal);

    /// <summary>
    /// Lands a tree write in a directory: each written file (UTF-8, no BOM — the tree is
    /// JSON the CLI walker and the surface both re-read, and a BOM breaks JSON parsers) and
    /// each removed name deleted. Creates the directory when it is missing.
    /// </summary>
    /// <param name="directory">The `&lt;story-id&gt;.tests/` directory.</param>
    /// <param name="write">The write <see cref="ReadTreeWrite"/> produced.</param>
    public static void ApplyTreeWrite(string directory, TreeWrite write)
    {
        Directory.CreateDirectory(directory);
        foreach (var (name, contents) in write.Written)
        {
            if (IsTreeFileName(name)) File.WriteAllText(Path.Combine(directory, name), contents, new UTF8Encoding(false));
        }
        foreach (var name in write.Removed)
        {
            var path = Path.Combine(directory, name);
            if (IsTreeFileName(name) && File.Exists(path)) File.Delete(path);
        }
    }

    /// <summary>
    /// The tree files in a tree directory, by name, as exact bytes: the files
    /// <see cref="IsTreeFileName"/> lets the surface write, and no others. A driver takes
    /// this before it types into the surface, so it can put the author's tree back
    /// (<see cref="RestoreTree"/>). Empty when the directory does not exist.
    /// </summary>
    /// <param name="directory">The `&lt;story-id&gt;.tests/` directory.</param>
    /// <returns>Each tree file's name and contents.</returns>
    public static IReadOnlyDictionary<string, byte[]> SnapshotTree(string directory)
    {
        var files = new Dictionary<string, byte[]>(StringComparer.Ordinal);
        if (!Directory.Exists(directory)) return files;
        foreach (var path in Directory.GetFiles(directory))
        {
            var name = Path.GetFileName(path);
            if (IsTreeFileName(name)) files[name] = File.ReadAllBytes(path);
        }
        return files;
    }

    /// <summary>
    /// Puts a tree directory back to a <see cref="SnapshotTree"/> reading: each recorded
    /// file rewritten when its bytes differ or it is missing, and each tree file the
    /// snapshot does not hold deleted. Touches tree files only — the same set
    /// <see cref="ApplyTreeWrite"/> may touch — so nothing else in the directory moves.
    /// </summary>
    /// <param name="directory">The `&lt;story-id&gt;.tests/` directory.</param>
    /// <param name="snapshot">The reading to restore.</param>
    /// <returns>How many files were rewritten and how many removed.</returns>
    public static TreeRestore RestoreTree(string directory, IReadOnlyDictionary<string, byte[]> snapshot)
    {
        var rewritten = 0;
        var removed = 0;
        if (Directory.Exists(directory))
        {
            foreach (var path in Directory.GetFiles(directory))
            {
                var name = Path.GetFileName(path);
                if (!IsTreeFileName(name) || snapshot.ContainsKey(name)) continue;
                File.Delete(path);
                removed++;
            }
        }
        foreach (var (name, bytes) in snapshot)
        {
            var path = Path.Combine(directory, name);
            if (File.Exists(path) && File.ReadAllBytes(path).AsSpan().SequenceEqual(bytes)) continue;
            Directory.CreateDirectory(directory);
            File.WriteAllBytes(path, bytes);
            rewritten++;
        }
        return new TreeRestore(rewritten, removed);
    }

    /// <summary>
    /// The `runLog` snapshot in a post (ADR-411 D4): the one run as the Testing page hands
    /// it to the Test run log, or null when the post is anything else. This host reads only
    /// the strip's three fields; the snapshot itself is passed on as the text it arrived as,
    /// because its shape is the bundle's (web/testing-surface/src/run-snapshot.ts) and the
    /// log is its reader. A snapshot whose strip is missing or mistyped is "not this".
    /// </summary>
    /// <param name="body">The raw JSON the page posted.</param>
    /// <returns>The snapshot and its strip, or null.</returns>
    public static RunLogPost? ReadRunLog(string body)
    {
        try
        {
            if (JsonNode.Parse(body)?["runLog"] is not JsonObject snapshot) return null;
            if (snapshot["strip"] is not JsonObject strip) return null;
            if (strip["verdict"] is not JsonValue verdictValue || !verdictValue.TryGetValue<string>(out var verdict)) return null;
            if (strip["tone"] is not JsonValue toneValue || !toneValue.TryGetValue<string>(out var tone)) return null;
            if (strip["inFlight"] is not JsonValue flightValue || !flightValue.TryGetValue<bool>(out var inFlight)) return null;
            return new RunLogPost(snapshot.ToJsonString(), verdict, tone == "fail", inFlight);
        }
        catch
        {
            return null;
        }
    }

    /// <summary>
    /// The `logGesture` in a post (ADR-411 D4): what the author did in the Test run log, to
    /// be handed to the Testing page, or null when the post is anything else. The gesture is
    /// passed on as text; this host reads only whether it asks to be shown a card (a row's
    /// `visit`, or a `step` to the next or previous failure), which is when the Tests tab
    /// comes forward.
    /// </summary>
    /// <param name="body">The raw JSON the log posted.</param>
    /// <returns>The gesture, or null.</returns>
    public static LogGesturePost? ReadLogGesture(string body)
    {
        try
        {
            if (JsonNode.Parse(body)?["logGesture"] is not JsonObject gesture) return null;
            return new LogGesturePost(gesture.ToJsonString(), gesture.ContainsKey("visit") || gesture.ContainsKey("step"));
        }
        catch
        {
            return null;
        }
    }

    /// <summary>
    /// The `renamed` answer in a post (ADR-415 D6): what the Testing page did when it was asked
    /// to rename a phrase in the test tree's claims. Null when the post is anything else, or
    /// carries neither a list of card ids nor a reason. An `id` that is not text is read as
    /// no id.
    /// </summary>
    /// <param name="body">The raw JSON the page posted.</param>
    /// <returns>The cards the page changed, or why it changed nothing, with the request's id; or null.</returns>
    public static RenamedPost? ReadRenamed(string body)
    {
        try
        {
            if (JsonNode.Parse(body)?["renamed"] is not JsonObject renamed) return null;
            var request = renamed["id"] is JsonValue idValue && idValue.TryGetValue<string>(out var given) ? given : null;
            if (renamed["refused"] is JsonValue refusedValue && refusedValue.TryGetValue<string>(out var refused))
                return new RenamedPost(null, refused, request);
            if (renamed["cards"] is not JsonArray array) return null;
            var cards = new List<string>(array.Count);
            foreach (var entry in array)
            {
                if (entry is not JsonValue value || !value.TryGetValue<string>(out var id)) return null;
                cards.Add(id);
            }
            return new RenamedPost(cards, null, request);
        }
        catch
        {
            return null;
        }
    }

    /// <summary>
    /// The `lock` request in a post (ADR-367 D7), or null when the post is anything else.
    /// The page writes the whole `sharpee claim` argument list itself — one spelling of the
    /// CLI's flags, in the page — and this host only spawns it; so the list must start with
    /// `claim` and hold strings alone, and the host appends the project. Any other shape is
    /// "not this".
    /// </summary>
    /// <param name="body">The raw JSON the page posted.</param>
    /// <returns>The arguments after the executable, or null.</returns>
    public static IReadOnlyList<string>? ReadLock(string body)
    {
        try
        {
            if (JsonNode.Parse(body)?["lock"] is not JsonObject lock_) return null;
            if (lock_["args"] is not JsonArray array || array.Count == 0) return null;
            var args = new List<string>(array.Count);
            foreach (var entry in array)
            {
                if (entry is not JsonValue value || !value.TryGetValue<string>(out var text)) return null;
                args.Add(text);
            }
            return args[0] == "claim" ? args : null;
        }
        catch
        {
            return null;
        }
    }
}
