// ChordVersionCheck.swift
// The IDE's Chord language-version dependency (ADR-258 D9): the IDE reports the
// Chord version it was written against and checks it against the installed
// toolchain's `sharpee --version` output (`Sharpee X · Chord Y`, ADR-257). A
// story written for a NEWER Chord than the IDE knows gets a clear, non-blocking
// warning rather than a silent mis-highlight. Pure parse/compare logic here;
// AppDelegate spawns the process and presents the warning.
// Public interface: ChordVersionCheck.supportedLanguageVersion,
// chordVersion(fromVersionOutput:), sharpeeVersion(fromVersionOutput:),
// isNewer(_:thanSupported:), fetch(completion:), fetchVersions(completion:).
// Owner context: tools/ide — Compose.

import Foundation

@MainActor
enum ChordVersionCheck {

    /// The Chord LANGUAGE version this IDE's language surfaces (ChordLexer,
    /// highlighting, golden corpus) were written against. Bump alongside the
    /// golden regeneration when the platform's CHORD_LANGUAGE_VERSION moves.
    ///
    /// Bumping is only honest once `ChordLexerGoldenTests` is green against a
    /// corpus that actually exercises the new version's surface — a green
    /// golden over a corpus missing the new syntax proves nothing.
    ///
    /// 2.2.0 (ADR-289, 2026-07-29): typed slots (ADR-267 D11) are already in
    /// `grammar-surface.story`, the Swift port matches the golden exactly, and
    /// `testGoldenDecodesWithFullTokenKindCoverage` confirms no new TokenKind —
    /// so the language surfaces needed no change, only this constant.
    ///
    /// 3.0.0 (ADR-298, 2026-08-03): the fielded story block. The golden corpus
    /// was migrated to the new surface in the same ADR (commit 12cf92c3), so
    /// `ChordLexerGoldenTests` green against it satisfies the honesty condition
    /// above; the frozen platform constant is `CHORD_LANGUAGE_VERSION = '3.0.0'`
    /// (packages/chord/src/version.ts).
    ///
    /// 3.3.0 (ADR-320, 2026-08-18): the conversation surface, which landed as
    /// three additive minors — 3.1.0 manner/greetings/time words, 3.2.0
    /// exchanges/initiative, 3.3.0 conversation threads. Here the honesty
    /// condition above is met by a NEW corpus file rather than a migrated one:
    /// `conversation-surface.story` exercises all three slices, its constructs
    /// lifted from the shipping syntax in `branch-stories/ides-of-march` and
    /// `stories/character-acceptance` and gate-clean under `sharpee compose
    /// --check` at 3.3.0. The golden was regenerated over it with zero
    /// deletions to the three existing streams, and `ChordLexerGoldenTests` is
    /// green with `ChordLexer.swift` untouched — the token layer absorbed the
    /// entire conversation grammar, exactly as it did at 2.2.0. Only
    /// `SyntaxHighlighter`'s display-only keyword set moved, gaining the five
    /// block nouns and the two row openers.
    ///
    /// 3.6.0 (2026-09-04): everything since the 3.3.0 publish, shipped as one
    /// public minor (the 3.4.0 and 3.5.0 numbers were internal — ADR-257 D2 as
    /// amended): timers and their verbs and reads (ADR-325), the adjacent-room,
    /// `here` and `offstage` move destinations (ADR-326), regions with a
    /// `landing`, `proper` on any create block, `, one-way` exits, the `{bare}`
    /// article hint, a goal step in an action's own words (ADR-329 D10), the
    /// player role (ADR-327), and the `chapters` extension with its
    /// `during`/`before`/`after` reads (ADR-330). Same shape as 3.3.0: a NEW
    /// corpus file, `presence-and-chapters-surface.story`, with every spelling
    /// lifted from sharpee.net guide fences the story-loader docs test compiles,
    /// gate-clean under `sharpee compose --check` at 3.6.0; the golden
    /// regenerated over it with the four existing streams unchanged (the
    /// ADR-327 corpus migration had already re-pinned them on 2026-09-01);
    /// `ChordLexerGoldenTests` green with `ChordLexer.swift` untouched. The
    /// highlighter's keyword set gained the two new `define` block nouns.
    ///
    /// 4.0.2 (2026-11-13): everything since the 3.6.0 pin — the 4.0 surface
    /// and the 4.0.2 trait words. The region surface and the folds were
    /// already in the corpus (`regions-surface.story`, `folds-surface.story`);
    /// two NEW corpus files carry the rest: `chord-4-surface.story` (the
    /// `landmarks`, `sailing`, `position`, `passage` and `pushing` blocks, a
    /// vehicle, `servings`, ADR-392's `wearable on the`, `opens when
    /// unlocked`, `closes when switched off`, `smelly` and `loud`, a story
    /// trait read after `is a`, and a name carrying `&`), gate-clean under
    /// `sharpee compose --check` at 4.0.2, and `chord-4-claims.chord` (the
    /// `claims` block, which is never part of a story). The golden was
    /// regenerated over them with the seven existing streams unchanged. This
    /// time `ChordLexer.swift` DID move: `&` became a word token, as
    /// `lexer.ts` has emitted it since GH #361 — the golden had never carried
    /// the character, so the port's divergence went unseen (GH #656). The
    /// highlighter's keyword set gained the six 4.0 block openers.
    ///
    /// 4.0.3 (2026-11-18, GH #729): the surface that joined after the 4.0.2
    /// pin. One NEW corpus file, `chord-4-0-3-surface.story`, carries it:
    /// the `the story is <state>` and `the story is not <state>` conditions
    /// (GH #705), a `define sound` block with `heard:` and `heard from
    /// afar:` closed by `end sound`, an `emit` whose name is one word, and
    /// the `when the game starts … end when` block with `show-prologue`,
    /// `do-first-look` and `show-banner` (ADR-404). Gate-clean under
    /// `sharpee compose --check` at 4.0.3; the golden was regenerated over
    /// it with the nine existing streams unchanged, and `ChordLexer.swift`
    /// did not move.
    ///
    /// 4.1.0 (2026-11-19, GH #755): the number moves with the cut of
    /// Sharpee 5.7.0 and no surface moves with it. The 4.1.0 surface is the
    /// one the 4.0.3 corpus file already carries, the opening block
    /// included, so the corpus, the golden and `ChordLexer.swift` are
    /// unchanged.
    ///
    /// 4.2.0 (2026-11-24, ADR-409 D7.1): every thing and door is declared
    /// `singular` or `plural`, and `plural of` / `singular of` write the other
    /// form. One NEW corpus file, `chord-4-2-0-surface.story`, carries the
    /// surface; the golden was regenerated over it. The declaration words are
    /// ordinary word tokens, so `ChordLexer.swift` does not move; the
    /// highlighter colors `singular` and `plural`.
    ///
    /// 4.3.0 (2026-12-01, cut alongside Sharpee 5.8.0, ADR-410): the `create`
    /// line holds the name and its aka words. The owner's ruling gave the
    /// change its own number; it had been riding the unpublished 4.2.0. The
    /// lexer-golden corpus has carried the surface since 2026-11-28 ("aka
    /// words on the create line" and "on a rooms group line"), so the corpus,
    /// the golden and `ChordLexer.swift` are unchanged.
    ///
    /// 4.4.0 (2026-12-18, cut alongside Sharpee 5.8.2, ADR-414 D10): the minor
    /// given to `define browser classes`. Only the number moves here, to keep
    /// it level with Chord Ava's pin; this head is retired and its suite was
    /// not run.
    static let supportedLanguageVersion = "4.5.0"

    /// Extracts the Chord version from `sharpee --version` output
    /// ("Sharpee 4.1.1 · Chord 2.1.0" → "2.1.0"). Nil when the shape is foreign.
    static func chordVersion(fromVersionOutput output: String) -> String? {
        guard let range = output.range(of: #"Chord\s+([0-9][0-9A-Za-z.\-]*)"#,
                                       options: .regularExpression) else { return nil }
        let match = output[range]
        return match.split(separator: " ").last.map(String.init)
    }

    /// Extracts the platform version from `sharpee --version` output
    /// ("Sharpee 4.1.1 · Chord 2.1.0" → "4.1.1"). Nil when the shape is foreign.
    static func sharpeeVersion(fromVersionOutput output: String) -> String? {
        guard let range = output.range(of: #"Sharpee\s+([0-9][0-9A-Za-z.\-]*)"#,
                                       options: .regularExpression) else { return nil }
        let match = output[range]
        return match.split(separator: " ").last.map(String.init)
    }

    /// The pair reported by `sharpee --version`; either component is nil when
    /// the toolchain is absent or its output shape is foreign.
    struct ToolchainVersions: Equatable {
        let sharpee: String?
        let chord: String?
    }

    /// True when `found` is a strictly newer semver than `supported` (numeric
    /// dot-component compare; missing components count 0, non-numeric count 0).
    static func isNewer(_ found: String, thanSupported supported: String) -> Bool {
        let f = components(found)
        let s = components(supported)
        for i in 0..<max(f.count, s.count) {
            let a = i < f.count ? f[i] : 0
            let b = i < s.count ? s[i] : 0
            if a != b { return a > b }
        }
        return false
    }

    private static func components(_ version: String) -> [Int] {
        version.split(separator: "-").first.map(String.init).map {
            $0.split(separator: ".").map { Int($0) ?? 0 }
        } ?? []
    }

    /// Runs the resolved `sharpee --version` (PATH, else the workspace shim
    /// enclosing `near`) and reports the installed Chord version (nil when
    /// sharpee is absent or the output is foreign). Best-effort and
    /// non-blocking — a missing toolchain is surfaced by the compose/build
    /// paths, not here.
    static func fetch(near: URL? = nil, completion: @escaping (String?) -> Void) {
        fetchVersions(near: near) { completion($0.chord) }
    }

    /// Runs the resolved `sharpee --version` and reports BOTH the platform and
    /// Chord versions — the pair ADR-279 D1's status bar displays alongside the
    /// app's own version. Same best-effort, non-blocking contract as `fetch`:
    /// a missing toolchain yields `ToolchainVersions(nil, nil)` rather than an
    /// error, because the compose/build paths own that diagnosis.
    static func fetchVersions(near: URL? = nil,
                              completion: @escaping (ToolchainVersions) -> Void) {
        guard let sharpee = ComposeRunner.resolveSharpee(near: near) else {
            completion(ToolchainVersions(sharpee: nil, chord: nil))
            return
        }
        let proc = Process()
        proc.executableURL = sharpee
        proc.arguments = ["--version"]
        proc.environment = ShellEnvironment.buildEnvironment()
        let out = Pipe()
        proc.standardOutput = out
        proc.standardError = Pipe()

        // EOF read + termination coordinated by a group (the ComposeRunner
        // pattern) so the completion never races the pipe read.
        let buffer = VersionBuffer()
        let group = DispatchGroup()
        group.enter()
        DispatchQueue.global(qos: .utility).async {
            buffer.store(out.fileHandleForReading.readDataToEndOfFile())
            group.leave()
        }
        group.enter()
        proc.terminationHandler = { _ in group.leave() }
        group.notify(queue: .main) {
            let text = String(data: buffer.data, encoding: .utf8) ?? ""
            completion(ToolchainVersions(sharpee: sharpeeVersion(fromVersionOutput: text),
                                         chord: chordVersion(fromVersionOutput: text)))
        }
        do {
            try proc.run()
        } catch {
            proc.terminationHandler = nil
            group.leave() // balance the termination enter — the handler never fires
            try? out.fileHandleForWriting.close() // unblock the EOF reader
        }
    }
}

/// Tiny thread-safe byte box for the version read.
private final class VersionBuffer: @unchecked Sendable {
    private let lock = NSLock()
    private var storage = Data()
    func store(_ data: Data) { lock.lock(); storage = data; lock.unlock() }
    var data: Data { lock.lock(); defer { lock.unlock() }; return storage }
}
