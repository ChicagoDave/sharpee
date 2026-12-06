# Session Summary: 2026-12-06 - chord-ava-right-side-layout (started 05:41 CST)

## Goals
- Recap the previous session (d45e72).
- Run the plan's Phase 6, "World becomes Map and Research, read from one generated document" (David: "phase 6").

## Phase Context
- **Plan**: Build ADR-411, the Chord Ava right-side layout (`docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md`).
- **Phase executed**: Phase 6 — "World becomes Map and Research, read from one generated document" (Large).
- **Tool calls used**: 166 / 400 (state file at this write).
- **Phase outcome**: Completed under budget; flipped DONE by the session, and Phase 7 advanced to CURRENT (since 2026-12-06).
- **Out-of-scope changes** (the flip's lines, verbatim):
  - out of scope: tools/ide/PaneHost/README.md
  - out of scope: tools/ide/PaneHost/Theme/ThemeTokens.cs
  - out of scope: tools/ide/SharpeeIDE/Generated/SharpeeProtocol.swift
  - out of scope: tools/repokit/src/commands/protocol-csharp.ts
  - out of scope: tools/repokit/src/commands/protocol-model.ts
  - out of scope: tools/repokit/src/commands/protocol-refusal-fixture.ts
  - out of scope: tools/repokit/src/commands/protocol-swift.ts
  - out of scope: tools/repokit/src/commands/protocol.test.ts
  - out of scope: tools/repokit/src/commands/protocol.ts

## Completed

### Session start
- `/devarch:recap` of d45e72's summary; pre-session-audit ran and its five lines were relayed; project profile 5 days old (2026-12-01), not regenerated; gate cleared; `docs/core-concepts/README.md` read.
- The pin re-read: 4.3.0 in `tools/ide/PaneHost/Shell/ChordVersionCheck.cs:34` and in `packages/chord/src/version.ts:431`.

### Phase 6, the entry gate (read-only; nothing in the repository edited)
- The generator was run against the world-index document's types from a scratch script that loads `tools/repokit/dist/commands/protocol-model.js` with a trial spec (2026-12-06, `node …/scratchpad/probe-generator.js`). Results:
  - `WorldIndexResponse` as a root: refused ("a type alias to something other than a union of string literals"). Avoidable with no change: the spec roots `WorldIndexDocument` and `WorldIndexFailure` separately.
  - `ok: true` and `ok: false`: refused ("unsupported type 'true'").
  - `SerializedMap.connections.rooms`, a `[string, string]` tuple: refused.
  - `declarations` and `roles` (`Record<string, …>`): accepted as maps. They are not index signatures in the generator's sense.
  - `LiftedObstacle extends BlockedEdge` and `MentionEdge extends ResolvedMention`: accepted, and the inherited fields are dropped without an error (`LiftedObstacle: pass, requires`; `MentionEdge: role`). The generator reads `declaration.members` only (`tools/repokit/src/commands/protocol-model.ts:247`).
  - Everything else in the document was accepted: reach, incomplete, vocabulary, filters, declarations, unnamed tools, prose sites.
- All three refusals and the dropped fields can be fixed in the generator (`tools/repokit`), with no change under `packages/`.
- Form (iii) of R-9 would need, under `packages/`: a new `packages/ide-protocol/src/world-index.ts` re-exporting the document's types, an export line in its `index.ts`, `@sharpee/world-index` in its `dependencies` and its `tsconfig.json` references. No TypeScript on the IDE side reads the world-index document (`grep -rl "world-index" tools/ide/web` is empty), so that file's only reader would be the generator.
- The generator emits Swift and C# from one model. The retired Swift head has its own `struct WorldIndexDocument` (`tools/ide/SharpeeIDE/World/WorldIndexDocument.swift:705`), so the same root name in the generated Swift file would collide there.

### Phase 6, built (after David's "a" on R-9)
- **Generator** (`tools/repokit/src/commands`): the reader flattens an interface's inherited fields, reads a same-typed tuple as an array and a literal `true`/`false` as a boolean, and carries the constant of a `typeof CONST` field, which both emitters write beside the field. The spec gained `packages/world-index/src/document.ts` and 27 roots. `protocol.test.ts`: 23 passing (14 before; evidence: event log `test` row "Tests passed — 1 passed 23 passed", 2026-12-06T11:51:21Z, after the last edit to `protocol.test.ts` at 11:51:02Z); a new refusal fixture, `protocol-refusal-fixture.ts`.
- **One reader** (`tools/ide/PaneHost/Shell/WorldIndexDocument.cs`): `WorldIndexReader.Read` decodes the generated `PaneHost.Protocol.WorldIndexDocument`. The hand-typed wire records and the untyped reads in `WorldReachView.cs` and `WorldMapView.cs` are gone. The schema gate's constant is the generated one.
- **Research** (`WorldResearch.cs`, `WorldResearchView.cs`, `ExplainerView.cs`): D7's eight questions, one counting rule, the findings list (`WorldReachView`) for questions 1, 2 and 5 to 8 and the candidate list (`WorldIncompleteView`) for 3 and 4, the yellow explainer, and the open question kept across tab switches and a new analysis.
- **World** is Map and Research (`ShellWindow.axaml`, `ShellWindow.axaml.cs`, `ShellWindow.Incomplete.cs`); the exit-state probe logs both.
- **Found by the typed read:** the old Reach view compared an unnamed tool's role with `progressionInfo`; the analyzer writes `progression-info`, so "the story cannot be finished without it" never showed.
- **Dated notes:** ADR-411 D7 (R-6) and its issue-892 Consequence, ADR-411's Scope, ADR-352's Scope; `adr-index.sh` re-run. A comment on issue 896 about the Swift head's generated file (it now collides with its hand-written `struct WorldIndexDocument`).
- **Gates on the final code** (this session's own runs, 2026-12-06):
  - Mac `dotnet test tools/ide/PaneHost.Tests/PaneHost.Tests.csproj`: 851 passing, 0 failures (839 before) [reported by session, unverified].
  - Linux `bash tools/ide/linux/run-in-container.sh test`: 851 passing, 0 failures [reported by session, unverified].
  - `./repokit protocol --check` clean [reported by session, unverified].
  - `npx vitest run` in `tools/repokit`: 152 passing, 1 skipped, 0 failures (evidence: event log `test` row "Tests passed — 14 passed 152 passed", 2026-12-06T12:17:42Z, after the last `tools/repokit` edit at 11:51:02Z).
  - `bash tools/ide/check-real-pages.sh --timeout 420` printed its three passed lines (exit code not seen because the command was piped); a second exit-state run with the log kept was judged by `check-real-pages.sh --log`, exit 0 [reported by session, unverified].
- **mutation-verification:** 0 RED, 2 YELLOW, 7 unasserted mutations or rejections, one defect (`WorldResearchView.Open` with no analysis). All closed in the phase.
- **Phase 6 flipped to DONE; Phase 7 is CURRENT.** `checkpoint-due.sh`: "not due — 41 of 60 minutes and 126 of 150 tool calls since the last summary write".
- **Issue 892** closed by the main session at David's ruling ("a", to "Close 892 as answered. No `packages/world-index` change is needed."); recorded in ADR-411's amended Consequence and in the plan.

## Key Decisions

### David's words this session
- "phase 6" — start Phase 6.
- "a" — R-9: the generator reads `packages/world-index/src/document.ts` directly; nothing changes under `packages/`.
- "b" — for the rest of Phase 6, a compile error in a file written or changed this session is fixed and rebuilt without asking, and each is named. One was: a missing `using Avalonia.Controls.Primitives;` in `WorldResearchView.cs`.
- "a" — issue 892 closed as answered.

### Claude's choices, not David's rulings
- The generated records are used directly in the shell; the shell's own copies of them (`WorldProseSite`, `WorldIncomplete`, `WorldMentionRole` and the rest) are gone. `WorldSourceSpan` stays as the shell's own region type.
- The read is strict: a document of the right schema that lacks a field, or carries an unlisted role or passage kind, is refused. The hand-typed reader defaulted some of those.
- Both emitters write the constant of every `typeof CONST` field, so the manifest's and the compose payload's generated types gained a `SchemaVersionValue` too.
- A new colour token, `explainerBackground` (the canvas's `#FFF3BF`, and a dimmed yellow for dark).
- The seven explainers the canvas does not draw, and every row's wording, are Claude's, for David to read at AC-12.
- World's two tabs carry no counts ("Map", "Research").
- An unreadable analysis hides Research's open question without forgetting it.

## Next Phase
- **Phase 7**: "Question 4 — the nouns list in D7's words" — the kinds read Synonyms, Ambiguous and Not in the game; the list is grouped under "In item descriptions" and "In room and scenery descriptions"; the Story, Tools and Atmosphere tabs and the class row go.
- **Tier**: Medium (250 tool-call budget).
- **Entry state**: R-7 ruled; if (a) and David gives his go, the `packages/world-index` field and its schema bump land first (which will fail `WorldIndexSchemaTests.cs`, issue 902). Phase 6's exit holds.

## Open Items

### Short Term
- 902: Chord Ava: WorldIndexSchemaTests asserts the retired Swift head's hand-written world-index schema constant equals Chord Ava's, so a schema bump fails it
- 903: Chord Ava: David's ruling on six WorldReachViewTests cases removed in Phase 6, not on the approved deletion list

### Long Term
- 896: Swift head: its local gate and release path cannot build once Chord Ava's assets move out of tools/ide/SharpeeIDE/Resources (commented this session: the generated Swift file now collides with the head's hand-written `struct WorldIndexDocument`)

## Files Modified

**Generator** (7 files):
- `tools/repokit/src/commands/protocol-model.ts` - inherited fields flattened, same-typed tuples as arrays, literal booleans, `typeof CONST` constants
- `tools/repokit/src/commands/protocol-csharp.ts`, `protocol-swift.ts` - emit the carried constant beside the field
- `tools/repokit/src/commands/protocol-spec.ts` - world-index document and 27 roots
- `tools/repokit/src/commands/protocol.ts` - generator wiring
- `tools/repokit/src/commands/protocol.test.ts`, `protocol-refusal-fixture.ts` - 9 new cases and the refusal fixture

**Generated** (2 files):
- `tools/ide/PaneHost/Generated/SharpeeProtocol.cs`, `tools/ide/SharpeeIDE/Generated/SharpeeProtocol.swift`

**Shell** (13 files):
- `tools/ide/PaneHost/Shell/WorldIndexDocument.cs`, `WorldIndexSchema.cs` - one typed reader; generated schema constant
- `WorldResearch.cs`, `WorldResearchView.cs`, `ExplainerView.cs` (new) - Research's eight questions and the yellow explainer
- `WorldReachView.cs`, `WorldMapView.cs`, `WorldIncompleteView.cs`, `WorldCandidates.cs` - read the generated records
- `ShellWindow.axaml`, `ShellWindow.axaml.cs`, `ShellWindow.Incomplete.cs` - World is Map and Research
- `tools/ide/PaneHost/Theme/ThemeTokens.cs` - `explainerBackground`; `tools/ide/PaneHost/README.md`

**Tests** (3 files):
- `tools/ide/PaneHost.Tests/WorldIncompleteRealPathTests.cs` - 9 real-path cases over lodge and scullery, plus the mutation-check closures
- `tools/ide/PaneHost.Tests/WorldReachViewTests.cs` - 10 cases to 13
- `tools/ide/PaneHost.Tests/WorldIndexFixture.cs` (new)

**Records** (5 files):
- `docs/architecture/adrs/adr-411-chord-ava-right-side-layout.md`, `adr-352-protocol-type-generation.md`, `INDEX.md`
- `docs/work/chord-ava-right-side-layout/plan-20261205-build-adr-411.md` - Phase 6 Demonstrated, DONE; Phase 7 CURRENT
- this summary

## Notes

**Session duration**: ~51 minutes (05:41 to 06:32 CST).

**Approach**: entry-gate probe of the generator before any edit, R-9 put to David with the forms' costs, then generator, reader, Research and tests in that order, closed by the gates on both platforms and a mutation check.

- One Bash call used `$?`, against the no-shell-expansion rule; it was not repeated.
- Phase 6's `**Demonstrated**` line carries no `[verified]` or `[reported]` mark: the invoker asked that the plan not be edited at this write. Its `tools/repokit` counts match event-log rows; its dotnet, `protocol --check` and real-page claims have none (the hooks log no `dotnet test` row).
- `docs/context/session-20261205-2254-…md` and `session-20261205-2354-…md` show in the state file's `files`; their only change is the harness's appended Activity Log blocks, not this session's work.
- The explainers and question rows were read back in a headless window and not looked at in the app; David reads them at AC-12 (Phase 9).

---

## Session Metadata

- **Session**: e052e2
- **Status**: IN-FLIGHT
- **Blocker**: N/A
- **Blocker Category**: N/A
- **Estimated Remaining**: N/A
- **Rollback Safety**: safe to revert
- **Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261206-0541-chord-ava-right-side-layout.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: R-9 ruled ("a"); R-6 ruled; Phase 3's exit held; the 4.3.0 pin matched in both places.
- **Prerequisites discovered**: the generator could not read the world-index document (three refusals, dropped inherited fields) until fixed in `tools/repokit`.

## Architectural Decisions

- ADR-411 D7 amended per R-6, its issue-892 Consequence amended, and its Scope dated; ADR-352's Scope dated to include the world-index document.
- Pattern applied: co-located wire types shared by generation (ADR-352) — Chord Ava reads the world-index document only through the generated records.

## Mutation Audit

- Files with state-changing logic modified: `WorldResearchView.cs`, `WorldResearch.cs`, `ShellWindow.Incomplete.cs`, `WorldIncompleteView.cs`, `WorldMapView.cs`.
- Tests verify actual state mutations (not just events): YES [reported by session, unverified] — mutation-verification's 0 RED, 2 YELLOW, 7 gaps and one defect were closed with five added cases; the dotnet run that covers them has no event-log row.

## Test Coverage Delta

- Tests added: PaneHost.Tests net +12 (839 → 851); `tools/repokit` `protocol.test.ts` +9 (14 → 23).
- Tests passing before: PaneHost.Tests 839 → after: 851 on Mac and Linux [reported by session, unverified]; `protocol.test.ts` 14 → 23 and `tools/repokit` 152 passing, 1 skipped (evidence: event-log `test` rows 2026-12-06T11:51:21Z and 12:17:42Z).
- Known untested areas: the explainer and question rows seen in the running app (AC-12); question 4's ignore case and headings (Phase 7).

---

**Progressive update**: checkpoint 2026-12-06 06:32 — Phase 6 done and Phase 7 current recorded in full form; open items filed as 902 and 903; gate claims marked against the event log.
