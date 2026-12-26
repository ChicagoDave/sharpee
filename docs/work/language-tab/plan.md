# Session Plan: Build ADR-422, the Language tab and the message contract

**Created**: 2026-12-26
**Plan Status**: ACTIVE
**Overall scope**: Build ADR-422 (issue 1046). Every message of the English package gets a contract that the compiler tests every override against; every message gets a name and every place that prints a message applies the story's override; the `sharpee` tool lists, previews and checks the messages; Chord Ava gains a Language tab that writes overrides into an imported file, and exports and imports the whole list. David rules once, on material Phase 1 produces, before anything under `packages/` changes.
**Release** (David, 2026-12-26): "the version for the IDE will bump but the sharpee/chord versions stay - all three will publish together". This work ships in Sharpee 5.8.4 and Chord 4.5.0, which are cut and not published, together with a new version of Chord Ava. So the publish in issue 1043 comes after this plan, and no phase changes the Sharpee or Chord version.
**Bounded contexts touched**: N/A (technical plan). Areas: the Chord compiler (`packages/chord`), the loader (`packages/story-loader`), the engine's prose pipeline (`packages/engine`), the English package and its interface (`packages/lang-en-us`, `packages/if-domain`), the `sharpee` tool (`packages/devkit`, `packages/ide-protocol`), `tools/repokit`, Chord Ava (`tools/ide/PaneHost`), the guide and the book.
**Key domain language**: message, alias (a message's name in Chord), override, contract (a message's variables, each marked required or not required), Language tab.

## References consulted

- `docs/architecture/adrs/INDEX.md`: the ADR index, rebuilt for this plan: 426 records (50 OPEN, 297 IMPLEMENTED, 70 ABANDONED, 9 IGNORE, 0 unclassified); no product records. 19 opened (6 OPEN, 13 IMPLEMENTED; 174, 192 and 250 were added by the plan review). The Consequences of all 50 OPEN records were scanned for this plan's packages and terms; 358, 323, 281 and 122 matched and hold nothing binding here. ABANDONED and IGNORE records were not opened.
- `docs/architecture/adrs/adr-422-chord-ava-shows-a-language-packages-phrases.md`: the specification. D1 to D11 are settled and not reopened; every change under `packages/` is discussed with David before it is built; the required marks, the 210 names and the engine-given values that join the contract are shown to him first; the two messages that may never print get no name until he rules.
- `docs/architecture/adrs/adr-255-message-override-acl.md`: aliases are hand-maintained, never generated from the language package (D2); the bijection test pins them (D5); an override is the story-wide default, below `on` refusals and per-entity phrases (D6).
- `docs/architecture/adrs/adr-335-story-loader-decomposition.md`: D4, one curated table (`message-alias-map.ts`), Chord's name list derived from it by `repokit aliases`, "Nothing is generated from the language pack". ADR-422 D11 now generates the contract table from the package; the alias names stay hand-written, and the earlier records take a dated note.
- `docs/architecture/adrs/adr-333-prose-provenance-and-play-to-write.md`: D4a made `sharpee messages` for a click in Play; that editing is not in Chord Ava and is not built here.
- `docs/architecture/adrs/adr-411-chord-ava-right-side-layout.md`: D1, no surface opens in the editor's place; the Language tab lives in the right column.
- `docs/architecture/adrs/adr-415-the-compiler-reports-phrase-uses-and-chord-ava-edits-phrases.md`: D5/D6, every edit is computed from the compiler's spans, landed as a transaction, followed by a check, and taken back when the check does not give back what was written; every kind of edit has a test that composes the edited story with the real compiler.
- `docs/architecture/adrs/adr-416-chord-ava-holds-a-map-of-the-storys-files-and-every-change-is-a-transaction.md`: a transaction can create a file and cannot delete one; `StoryFiles` is the only thing that lands one.
- `docs/architecture/adrs/adr-251-chord-generalized-import.md`: D3/D4, an import is pasted at its line before analysis and may hold any whole declaration but `story`; no Chord change is needed for the imported overrides file.
- `docs/architecture/adrs/adr-279-chord-writer-packaging.md`: D4, the first `sharpee` on PATH wins over the bundled copy, so the tab must handle an older tool.
- `docs/architecture/adrs/adr-352-protocol-type-generation.md`: a wire change is TypeScript, then `repokit protocol`, then the regenerated targets; `repokit verify` fails on drift. The message catalog is not in the generator's spec today.
- `docs/architecture/adrs/adr-174-decoration-and-prose-pipeline.md`: turn-end events become text blocks in one place, the engine's prose pipeline; Phase 3 changes handlers inside it and adds no second path. Brackets are not variables and stay outside the contract.
- `docs/architecture/adrs/adr-192-phrase-algebra-phrase-model-assembler-core.md`: a bare `{item}` on the phrase path is a noun with an article, and the assembler owns articles, capitals and spacing. A message moved from the plain string path can therefore print differently, which is why Phase 3 pins each one.
- `docs/architecture/adrs/adr-250-chord-phrasebook-design.md`: the phrase path asks a phrasebook before the registered text. Phrasebook keys are the story's own names and dotted ids are refused, so no book can cover a message Phase 3 moves. The loader puts a story's overrides on this same lookup.
- `docs/architecture/adrs/adr-395-exploring-tests-run-on-test-stories.md`: tests that explore a story run on `test-stories/`; a plan that adds a Chord error compiles `test-stories/`, `stories/` and `branch-stories/` in its census.
- `docs/architecture/adrs/adr-257-chord-language-version.md`: the language version moves once per publish, never per phase.
- `docs/architecture/adrs/adr-418-every-actor-remembers-what-it-perceives.md`: OPEN, touches `lang-en-us`, `chord` and the IR; if it lands during this plan, its new messages need names and contract entries.
- `docs/architecture/adrs/adr-419-portals-are-a-bundled-extension.md`: OPEN, adds `lang-en-us` messages and touches `PaneHost`; same coordination as ADR-418.
- `docs/architecture/adrs/adr-243-chord-story-person.md`: OPEN, narration person; the preview voices ("you", "I", another character) must not assume it is built.
- `docs/architecture/adrs/adr-324-ide-error-surfaces.md`: OPEN; its right-column paragraph is replaced by ADR-411 for Chord Ava; nothing binding.
- `CLAUDE.md`: packages/ changes are discussed first; never auto-retry a failed build or test; `./repokit` for platform builds; the bundle for transcript runs; one Dungeo chain run is enough; Dungeo is a floor only up to its own requirements; real stories other than Dungeo do not gate; never `2>&1` with pnpm.
- `docs/context/project-profile.md`: gates are `pnpm exec turbo run test:ci`, `pnpm test:scripts` (after `./repokit build dungeo`), the Dungeo chain, and `dotnet test` for `PaneHost.Tests` with its three real-path variables; `documentationStandard` is `always`.
- `packages/lang-en-us/CLAUDE.md`: all user-facing text lives in the package; the parser's failure ids are templates there; a capitalised placeholder (`{Verb}`) is a documented convention, which D11's case rule conflicts with (R-5f).
- `docs/book/CLAUDE.md`: each edition is tied to its platform version and a later release adds no work to it; the Chord appendices are generated by `scripts/generate-chord-appendices.cjs`. This conflicts with ADR-422's Consequences on chapter 22 (R-7).
- `test-stories/README.md`: five rooms at most, a test-set file per story, Claude writes them, they are tree stories that the transcript harness never reads.
- Issues 1046 (this plan), 1045 (an override that names a story phrase prints nothing; D11 refuses it), 1044 (a story's language line; out of scope), 897 (shortcut keys; out of scope), 803 (`./repokit verify` fails at its randomness gate; not fixed here), 878 (a build step that read an old build of lang-en-us; bears on R-5c).
- `docs/context/session-20261226-0400-main.md`: the latest session record; ADR-422 accepted, Sharpee 5.8.4 and Chord 4.5.0 cut and not published (issue 1043; that publish now waits for this plan, see Release above).
- Product ADRs not consulted (no Scope intersection): none

## Phases

### Phase 1: Census of the English package's messages, and the material for David's ruling
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The facts D7 and D11 say David sees before anything is built: what each message's text uses, what the engine gives each message, which messages are printed, and the names and shapes still to be decided. Nothing under `packages/` changes in this phase.
- **Entry state**: ADR-422 accepted; `./repokit build` and `./repokit build dungeo` done on the current tree, so the packages' built output and the bundle exist.
- **Deliverable**:
  - Census scripts under `docs/work/language-tab/census/` (new), entry point `docs/work/language-tab/census/run-census.cjs` (new), which read the built packages and change none of them:
    - Text census: for each of the 1,095 messages the package registers, the variables its text uses, by D11's forms, with each variable's kind.
    - Recording: every test story under `test-stories/` is played through its test tree, and Dungeo's walkthrough chain is played, on the real engine. For each message id it records the names of the values the engine gave it each time it was printed, and how many times it was printed. It wraps the English package's render methods in the same process, and notes the message id when an override or phrasebook supplies the template.
    - Code census: every call in `packages/engine/src` and `packages/devkit/src` that reads a package message (getMessage, renderMessage, renderTemplate, getTemplate), each marked as one of three: prints a package message without the story's override, reads a story's own id, or reads an id the package does not register. Already found: the handler at `packages/engine/src/prose-pipeline/handlers/revealed.ts:56` prints looking's container line through getMessage, so its override is not applied when a container is opened. The ADR does not name this place.
    - Printed or not: for each message no run printed, whether any code path can print it. Already likely: core.ambiguous_reference and game.started.banner (D7), and also the parser's own failure ids. The command-failed handler prints core ids for parse failures and drops the parser's id for every code except a scope violation (`packages/engine/src/command/command-executor.ts:747`).
    - Contract trial: every `override message` and `override messages` block in `test-stories/`, `stories/`, `branch-stories/`, `docs/book/` (every edition) and `website/src/app/` is checked against the drafted contract and marks, and every block that would stop compiling is listed.
  - A review page, `docs/work/language-tab/review/gate-a.html` (new), that David rules from. It proposes a rule with listed exceptions for each item, so he can rule by rule and not line by line. Items R-1 to R-7 are listed under "Gate A" at the end of this plan.
  - `docs/work/language-tab/rulings.md` (new): R-1 to R-7, each with an empty ruling line.
- **Files**: `docs/work/language-tab/census/` (new), `docs/work/language-tab/census/run-census.cjs` (new), `docs/work/language-tab/review/` (new), `docs/work/language-tab/review/gate-a.html` (new), `docs/work/language-tab/rulings.md` (new)
- **Exit state**: The review page covers all 1,095 messages, each with its text's variables, the values recorded for it and its print count. Every message no run printed is listed with the code-path finding. Every item R-1 to R-7 has a proposal, and rulings.md lists them all unanswered. `git status --short packages` shows no change.
- **Demonstration**: `node docs/work/language-tab/census/run-census.cjs` runs on the real engine and prints: the messages covered (equal to the package's own count, 1,095 today), the messages printed in the runs, the messages no code path prints (each named), and how many override blocks the trial checked and how many would break. `git status --short packages` prints nothing. The Demonstrated line records the four numbers.
- **Demonstrated**: 2026-12-26, session e29bed. `node docs/work/language-tab/census/run-census.cjs` ran on the real engine, about 33 seconds, and printed: 1,095 messages covered, equal to the package's own count; 85 printed in the stories played, and 428 more reached in the stdlib, story-loader and engine suites, which were added because the stories alone reach so few; 317 that no code was found to print, each named (first counted as 254; the search was corrected the same day, because it took tables and type lists of ids for code that prints); 54 override blocks tried, 0 would break. `git status --short packages` printed nothing. [reported by session, unverified]
- **Status**: DONE

### Phase 2: The message contract in the English package and the compiler (D11)
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: D11. The English package states each message's variables, kinds and marks. Chord holds a table generated from that, and one function decides whether a text keeps a message's contract. The compiler calls it for every override.
- **Entry state**: Phase 1 DONE. Gate A ruled: every item in `docs/work/language-tab/rulings.md` carries David's ruling (R-1 marks, R-4 engine-given values, R-5 shapes, R-6, R-7 at least; R-2 and R-3 are needed by Phase 3).
- **Deliverable**:
  - First, the two faults of issue 1047, so that the contract does not record a wrong name: dropping onto a supporter (`packages/stdlib/src/actions/standard/dropping/`, the text asks for `surface` and the action gives `supporter`) and the last drink from a container (`packages/stdlib/src/actions/standard/drinking/drinking.ts`, which does not give `liquidType` for `empty_now`). Each gets a test that prints the line.
  - `packages/if-domain/src/language-provider.ts`: `MessageVariable` and `PreviewVoice`, and the five optional LanguageProvider members of D10.
  - `packages/lang-en-us/src/message-contract.ts` (new): the contract table. Every registered message has an entry; every variable has a name, a kind and the mark David ruled; the engine-given values he admitted (R-4) are included. getMessageVariables reads it. The package's own `{Verb}` text is written as R-5f rules.
  - `packages/lang-en-us/tests/message-contract.test.ts` (new): AC-25, including a fixture message added without an entry that fails the test.
  - `tools/repokit/src/commands/aliases.ts` also generates `packages/chord/src/message-contract-table.ts` (new): each alias with its variables, the verbs the package's texts use, and the 23 words the package never reads as a verb. `--check` fails when the table is behind (AC-26), with cases in `tools/repokit/src/commands/aliases.test.ts`. Alias names are still read from the hand-written map and never generated.
  - `packages/chord/src/message-contract.ts` (new): the one test, a function of an alias and a text, returning D11's errors and warnings, exported from `packages/chord/src/index.ts`. `packages/chord/src/analyzer.ts` calls it for every text of every override, in both block forms and any locale. The errors name the message's variables; the warnings cover a word read as a verb that the package's texts do not use (offering the nearest variable), an unclosed brace, braces in a `verbatim` override, and an `override messages` block for a locale the story does not use. Each override text carries its span in the IR (`packages/chord/src/ir.ts`), as ADR-415 did for phrases, if R-5a rules so.
  - `packages/chord/tests/message-contract.test.ts` (new): AC-24, through the real compiler.
  - Brought forward from Phase 3, because the rewritten texts cannot print without it: the parser's replies and the two questions (`command-failed.ts`, `client-query.ts`) go through the override path, and the engine's own English in those two files is gone (R-8). The marker reader is in `packages/text-blocks/src/markers/reader.ts`, because the compiler may import only types from `if-domain` (ADR-382 D1); David approved it.
  - The compile census ADR-395 requires: every story under `test-stories/`, `stories/` and `branch-stories/`, and every Chord snippet the book checks, compiled with the contract in force. A story that newly fails stops the phase for a ruling.
  - `packages/lang-en-us/CLAUDE.md`: a new message needs a contract entry; the capitalised-placeholder paragraph follows R-5f. Dated notes under `docs/architecture/adrs/adr-335-story-loader-decomposition.md` D4 and `docs/architecture/adrs/adr-255-message-override-acl.md` D2: the contract table is generated from the package by ADR-422 D11, and the alias names are still hand-written.
- **Files**: `packages/stdlib/src/actions/standard/dropping/`, `packages/stdlib/src/actions/standard/drinking/drinking.ts`, `packages/if-domain/src/`, `packages/lang-en-us/src/message-contract.ts` (new), `packages/lang-en-us/src/language-provider.ts`, `packages/lang-en-us/tests/message-contract.test.ts` (new), `packages/lang-en-us/CLAUDE.md`, `packages/chord/src/message-contract.ts` (new), `packages/chord/src/message-contract-table.ts` (new), `packages/chord/src/analyzer.ts`, `packages/chord/src/ir.ts`, `packages/chord/src/index.ts`, `packages/chord/tests/message-contract.test.ts` (new), `tools/repokit/src/commands/aliases.ts`, `tools/repokit/src/commands/aliases.test.ts`, `docs/architecture/adrs/adr-335-story-loader-decomposition.md`, `docs/architecture/adrs/adr-255-message-override-acl.md`
- **Exit state**: AC-24, AC-25 and AC-26 tests pass. `./repokit aliases --check` is clean, and `./repokit verify` stops at that check when one row of the generated table is changed by hand (shown, then reverted). A whole clean `verify` is not asked for: it fails later, at the randomness gate, until issue 803 is fixed. The compile census shows no story or book snippet newly failing, or each one carries a ruling. Test suites pass for chord, lang-en-us, story-loader and devkit. An override such as "GOT IT. {my-aside}" (issue 1045) is refused at compile time.
- **Demonstration**: The chord suite (pnpm --filter '@sharpee/chord' test) passes with the AC-24 cases, each a real compile refusing one break and passing each warning. The lang-en-us suite passes with AC-25. `./repokit aliases --check` exits 1, and `./repokit verify` names the stale table, after a hand edit to the generated table, and 0 once the edit is reverted. The Demonstrated line names the census's count of stories and snippets compiled.
- **Demonstrated**: 2026-12-26, session e29bed. The chord suite passes (2,294) with AC-24's cases, each a real compile; the lang-en-us suite passes (603) with AC-25; `./repokit aliases --check` exited 1 and `./repokit verify` named the stale table after a hand edit, and the check exited 0 once it was reverted (AC-26). `compile-census.cjs` compiled 218 stories with 0 contract errors, and every Chord snippet of the 4.3.0 and 4.4.0 books is proven; the 4.1.0 edition fails for older reasons, none of them the contract's. `turbo run test:ci`: 74 of 74 tasks; `pnpm test:scripts`: 195. Dungeo's chain passes at 949 with one line re-recorded at David's "yes, and commit": "the rank of a Master Adventurer" is now "the rank of Master Adventurer" (wt-15, issue 1048). `./repokit verify` as a whole still stops at its randomness gate (issue 803). [verified: run again by the summary writer, 2026-12-26 06:00 to 06:02: chord 2,294 passed, lang-en-us 603 passed, `./repokit aliases --check` exit 0, `compile-census.cjs` 218 stories and 0 contract errors, turbo test:ci 74 of 74 (72 cached), test:scripts 195 passed, Dungeo chain 949 passed; the hand edit of the table and the book snippets were not run again: reported by session, unverified]
- **Status**: DONE

### Phase 3: Every message has a name, and every place that prints one applies the override (D7)
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: D7. The 176 messages that print and have no alias get the names David ruled (34 of the 210 never print and get none, R-3), and the engine and devkit places that print a message without looking for the story's override are changed to look first, through the one function the override path already uses.
- **Entry state**: Phase 2 DONE. R-2 (naming rule and names), R-3 (messages that are never printed) and R-5e (the list of places) ruled.
- **Deliverable**:
  - `packages/story-loader/src/message-alias-map.ts`: a hand-written alias for each of the 176, by the ruled rule. A message ruled never printed gets none until David names it. The header's count is corrected (it says 748; the map holds 885).
  - `tools/repokit/src/commands/aliases.ts`: its row pattern reads ids outside if.action (today it matches if.action rows only). `packages/chord/src/message-alias-catalog.ts` and the contract table are regenerated. The unknown-alias error in `packages/chord/src/analyzer.ts` no longer calls every alias a standard-action message.
  - `packages/story-loader/tests/message-alias-map.test.ts`: the ADR-255 D5 bijection widens to every registered message, with the ruled exceptions listed by id (AC-12).
  - Each place R-5e lists looks for the story's override first, through the function in `packages/engine/src/prose-pipeline/phrase-render.ts`: `packages/engine/src/prose-pipeline/handlers/command-failed.ts`, `packages/engine/src/prose-pipeline/handlers/client-query.ts`, `packages/engine/src/turn/render-prose.ts` (both prompts), `packages/engine/src/prose-pipeline/handlers/audibility.ts` (the words of a line heard from another room), `packages/engine/src/prose-pipeline/handlers/revealed.ts`, and the end prompt in `packages/devkit/src/commands/play.ts`. A message moved from the plain string path onto the phrase path must print the package's own text exactly as before, which a test pins for each one.
  - The engine's own English goes (R-8): `packages/engine/src/prose-pipeline/handlers/client-query.ts` gives the choices as a list phrase and no longer writes "the", "or" and commas; the fallback sentences in `command-failed.ts`, `client-query.ts` and `revealed.ts` are removed; the "Story v" line of `packages/engine/src/prose-pipeline/handlers/banner.ts` becomes a new message of the English package, with a name and a contract entry. A test fails when a handler holds a sentence of its own. The room heading's import stays with issue 622.
  - An override that cannot be printed gives way to the package's own text, with a warning in the log, and never to a blank turn (R-4), in `packages/engine/src/prose-pipeline/phrase-render.ts`, with a test.
  - A test story, `test-stories/typesetter/` (new), with its test set `test-stories/typesetter/typesetter.test-set.md` (new) and a row in `test-stories/README.md`. It has five rooms at most: a character with a line, a sound heard from another room, two things with one name, a story rule that fails, and an ending.
  - `packages/story-loader/tests/override-reach.test.ts` (new), AC-13. On the real engine with the typesetter story, an override is what the player reads for every print AC-13 names. A structural part lists the files that may call getMessage or renderMessage for a player's text, each with its reason (a story id, an unregistered id, the world-less fallback), and fails when another file starts to.
  - `packages/lang-en-us/CLAUDE.md`: the sentence about which path prints the parser's failure ids follows what this phase leaves.
- **Files**: `packages/story-loader/src/message-alias-map.ts`, `packages/story-loader/tests/message-alias-map.test.ts`, `packages/story-loader/tests/override-reach.test.ts` (new), `packages/chord/src/message-alias-catalog.ts`, `packages/chord/src/message-contract-table.ts`, `packages/chord/src/analyzer.ts`, `tools/repokit/src/commands/aliases.ts`, `packages/engine/src/prose-pipeline/`, `packages/engine/src/turn/render-prose.ts`, `packages/engine/tests/`, `packages/devkit/src/commands/play.ts`, `packages/lang-en-us/CLAUDE.md`, `test-stories/typesetter/` (new), `test-stories/typesetter/typesetter.test-set.md` (new), `test-stories/README.md`
- **Exit state**: AC-12 and AC-13 pass. `./repokit aliases --check` is clean. The engine, story-loader, chord and devkit suites pass. The Dungeo walkthrough chain passes with the same count as before the phase; a line that moves stops the phase for a ruling.
- **Demonstration**: The story-loader suite (pnpm --filter '@sharpee/story-loader' test) passes, with override-reach and message-alias-map run against the real engine and the real package. `./repokit aliases --check` exits 0. After `./repokit build dungeo`, `node dist/cli/sharpee.js --test --chain stories/dungeo/walkthroughs/wt-*.transcript` passes with the count recorded before the phase. The Demonstrated line names both counts.
- **Demonstrated**: 2026-12-26, session 5d5d84. The story-loader suite passes (2,015), with `override-reach` (AC-13) playing the typesetter story on the real engine with and without its overrides, and `message-alias-map` (AC-12) reading the real package: every message has a name but the 34 of R-3, which are listed by id. `./repokit aliases --check` exits 0, with 1,065 names. After `./repokit build dungeo`, Dungeo's walkthrough chain passes at 949, the count recorded before the phase (949, session e29bed). Engine 969, devkit 284, chord 2,294, lang-en-us 603, stdlib 2,067, `pnpm test:scripts` 195. Four names were added to the 176, because the engine held more English than R-8 lists: `banner-story-version`, `banner-story-version-built`, `banner-author` and `implicit-take`; David approved them ("a", 2026-12-26). `scripts/generate-chord-appendices.cjs` now takes a message that is no action's, brought forward from Phase 5. Issue 1050 is filed: golden recordings find the build-date line by its English words. [verified: `turbo run test:ci` 2026-12-26 06:30 to 06:32, after the last code or test edit at 06:26: 74 of 74 tasks (29 cached), story-loader 2,015, engine 969, devkit 284, chord 2,294, lang-en-us 603, stdlib 2,067; `./repokit aliases --check` exit 0, run again by the summary writer at 06:32, 1,065 names counted in the map; Dungeo chain 949 passed, log of 06:25, and test:scripts 195, log of 06:25, both after the last source edit at 06:24]
- **Status**: DONE

### Phase 4: The contract held to the platform: the recording test (D11, last bullet)
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: D11's check that a package does not promise a variable the platform never gives. It records what the engine gives each message while the test stories and Dungeo's chain play.
- **Entry state**: Phase 3 DONE, so every print goes through the one override function. R-5d (the recording seam and how it reaches Dungeo's chain) and R-5h (how slot variables count) ruled.
- **Deliverable**:
  - The recording seam R-5d rules, built where it rules.
  - `packages/story-loader/tests/contract-recording.test.ts` (new): plays every test story's tree and Dungeo's chain by R-5d's route. It fails when a message is printed without a variable its contract states. It lists the messages no run printed, and each value a message was given that its contract does not state. A fixture message printed without a stated variable makes it fail (AC-29).
  - A finding this phase makes that the Phase 1 census did not show stops the phase for a ruling, and is not marked away.
- **Files**: `packages/story-loader/tests/contract-recording.test.ts` (new), `packages/story-loader/tests/`
- **Exit state**: AC-29 passes. Its list of never-printed messages matches the census of Phase 1, or each difference is explained in the phase's work summary.
- **Demonstration**: The story-loader suite passes with contract-recording. Run once with a fixture contract entry that states a variable no action gives, it fails and names that message. The Demonstrated line records the number of messages printed and never printed.
- **Demonstrated**: 
- **Status**: CURRENT (since 2026-12-26)

### Phase 5: The sharpee tool's side: the catalog, the preview and the override check
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: D2, D3, D10 and the `sharpee overrides` part of D11. These are the three commands Chord Ava reads, and the wire shapes they speak.
- **Entry state**: Phase 3 DONE (Phase 4 is not needed). R-5a, R-5b and R-5i ruled.
- **Deliverable**:
  - `packages/ide-protocol/src/messages.ts`: D10's catalog at schema version 2, the preview request and answer lines, and the override list shape R-5b rules. The guard checks version 2.
  - `packages/lang-en-us/src/message-preview.ts` (new): languageName joins the interface (the class already has it), describeMessage (the groups and sections of the review page), getPreviewVoices ("you", "I", another character), and previewTemplate. previewTemplate gives sample values only for the variables the contract states, and the sample values stay in the package.
  - `packages/devkit/src/commands/messages.ts`: the builder takes the language package as an argument and lists every message the package registers, with its alias, group, section, template and contract, in the tab's order. The command gives it the English package.
  - A test language package, `packages/devkit/tests/fixtures/test-language-package/` (new): a few messages, D10's members, no parser. Its catalog and preview answers are written by the real builder to a fixture that `PaneHost.Tests` reads, with a check that fails when that fixture is stale (R-5i).
  - `packages/devkit/src/commands/preview.ts` (new), `sharpee preview`: stays running and answers one JSON line per request. It calls Chord's contract function before rendering, and answers `problem`, or `text` with D11's warnings, or `error` for a line it cannot read.
  - `packages/devkit/src/commands/overrides.ts` (new), `sharpee overrides` with `--json`: lists every override in the saved story with its file, line and contract result. It exits 1 when any override breaks its contract, and works on a story that has other errors.
  - `packages/devkit/src/cli.ts` registers both commands and their help lines.
  - The compose payload carries the story's overrides as R-5a rules (`packages/ide-protocol/src/compose-diagnostics.ts`, which declares the payload, and `packages/devkit/src/commands/compose.ts`). If R-5a puts them in the Story IR instead, `tools/repokit/src/commands/protocol-projection.ts` gains them (ADR-352 D3).
  - `./repokit protocol` regenerates both committed targets, `tools/ide/PaneHost/Generated/SharpeeProtocol.cs` and `tools/ide/SharpeeIDE/Generated/SharpeeProtocol.swift` (the generator writes and checks both, though the Swift app is retired), with the catalog, the preview lines, the override list and the compose change, after the spec in `tools/repokit/src/commands/protocol-spec.ts` names them.
  - `scripts/generate-chord-appendices.cjs` and `scripts/__tests__/generate-chord-appendices.test.ts` read schema 2. Today the generator stops on any id outside if.action, so `pnpm test:scripts` would fail once the command lists all messages. No published edition's appendix is regenerated by this phase.
  - Tests: `packages/devkit/src/commands/messages.test.ts` (AC-1 against the package itself, AC-2 against the test package), `packages/devkit/tests/preview.test.ts` (new) (AC-4: the preview equals what the engine prints with the same values; AC-32: for each D11 break and warning, the same reason the compiler gives), `packages/devkit/tests/overrides.test.ts` (new) (AC-27, including a story checked against a table with one variable taken out).
- **Files**: `packages/ide-protocol/src/messages.ts`, `packages/ide-protocol/src/compose-diagnostics.ts`, `packages/ide-protocol/src/index.ts`, `packages/lang-en-us/src/message-preview.ts` (new), `packages/lang-en-us/src/`, `packages/devkit/src/commands/messages.ts`, `packages/devkit/src/commands/messages.test.ts`, `packages/devkit/src/commands/preview.ts` (new), `packages/devkit/src/commands/overrides.ts` (new), `packages/devkit/src/commands/compose.ts`, `packages/devkit/src/cli.ts`, `packages/devkit/tests/fixtures/test-language-package/` (new), `packages/devkit/tests/preview.test.ts` (new), `packages/devkit/tests/overrides.test.ts` (new), `tools/repokit/src/commands/protocol-spec.ts`, `tools/repokit/src/commands/protocol-projection.ts`, `tools/ide/PaneHost/Generated/SharpeeProtocol.cs`, `tools/ide/SharpeeIDE/Generated/SharpeeProtocol.swift`, `scripts/generate-chord-appendices.cjs`, `scripts/__tests__/generate-chord-appendices.test.ts`, `test-stories/typesetter/`
- **Exit state**: AC-1, AC-2, AC-4, AC-27 and AC-32 pass. `./repokit protocol --check` and `./repokit aliases --check` are clean. `pnpm test:scripts` passes. `pnpm exec turbo run test:ci --continue` reports no failed task.
- **Demonstration**: `./sharpee messages` prints schema 2 JSON with one entry for each message the package registers (1,095 today), each with a group, a section and its variables. `./sharpee overrides` on a seeded copy of the typesetter story, with one good and one broken override, lists both with file and line and exits 1; with the broken one mended, it exits 0. The devkit suite passes with AC-4 and AC-32 against the real package and the real compiler. The Demonstrated line names the turbo summary and the test:scripts count.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 6: The Language tab lists, searches and previews the package's phrases
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: D1, D2, D3 and D8 on Chord Ava's side: a second phrase tab, Language, beside Phrases. It shows the story's own phrases under "Your story" and then every phrase of the package by group, each with its name, its text and a preview, and it names no language itself.
- **Entry state**: Phase 5 DONE. The test toolchain restaged from this plan's packages (`bash tools/ide/vendor-toolchain.sh ~/Library/Caches/net.sharpee.panehost/stage`), and the three PaneHost real-path variables set.
- **Deliverable**:
  - `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs`: the right column's tab list gains Language beside Phrases, for eight tabs.
  - `tools/ide/PaneHost/Shell/LanguageCatalog.cs` (new): runs `sharpee messages` through the resolved toolchain and reads schema 2. A toolchain too old to have it, or the other two commands, gives the found version and no package phrases.
  - `tools/ide/PaneHost/Hosting/PhrasePreviewService.cs` (new): keeps `sharpee preview` running and returns only the latest answer, as `tools/ide/PaneHost/Hosting/ChordCompletionService.cs` does for completion.
  - `tools/ide/PaneHost/Shell/LanguageTabView.cs` (new) and `tools/ide/PaneHost/Shell/ShellWindow.Language.cs` (new): the "Your story" section first, with a note that those phrases are also in Phrases; the package's groups; search by words (the preview's words included), by name or by id; a filter; a jump to a group; the voice switch. The language's name, groups, voices and sample values come from the package.
  - The Phrases tab and its modal are unchanged.
  - `tools/ide/PaneHost.Tests/LanguageTabRealPathTests.cs` (new): AC-3 against the real command and a real check; AC-6 against the test language package's fixture; AC-7; AC-19; AC-31, with a published Sharpee older than this plan staged as the first `sharpee` on PATH.
- **Files**: `tools/ide/PaneHost/Shell/ShellWindow.axaml.cs`, `tools/ide/PaneHost/Shell/LanguageCatalog.cs` (new), `tools/ide/PaneHost/Hosting/PhrasePreviewService.cs` (new), `tools/ide/PaneHost/Shell/LanguageTabView.cs` (new), `tools/ide/PaneHost/Shell/ShellWindow.Language.cs` (new), `tools/ide/PaneHost.Tests/LanguageTabRealPathTests.cs` (new), `tools/ide/PaneHost/Shell/`, `tools/ide/PaneHost/Hosting/`, `tools/ide/PaneHost.Tests/`
- **Exit state**: AC-3, AC-6, AC-7, AC-19 and AC-31 pass under `dotnet test` with the real toolchain. No previously passing PaneHost test fails.
- **Demonstration**: `dotnet test tools/ide/PaneHost.Tests --filter LanguageTab` passes, with the real-path variables set and the toolchain restaged from this plan's packages. The full PaneHost suite then runs, and its pass count is recorded on the Demonstrated line beside the count before the phase.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 7: Editing in the Language tab: overrides in the imported file, Undo Override, Check Overrides
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: D4, D5 and the tab's side of D11. An edit to a package phrase writes an `override message` into the story's imported file (named for the locale, "en-us-lang.chord" for English). An edit to a story phrase changes it where it is defined. Every change is a transaction that the compiler confirms.
- **Entry state**: Phase 6 DONE.
- **Deliverable**:
  - `tools/ide/PaneHost/Shell/OverrideSourceEdit.cs` (new) computes the edits from the compiler's spans and lands them through `StoryFiles`:
    - The first edit creates the file (its locale in lower case, then -lang.chord) and adds the import line at the end of the story file, in one transaction.
    - A later edit adds to the file. An override that exists anywhere is changed where it is, in either block form, keeping the other texts, the strategy and the condition.
    - A line break is written as `{br}`. The five phrases that begin or end with a space carry a note.
    - The import is found by looking for an import line in the story's files as the editor holds them. A file that is present and not imported holds every package edit until the offered import line is added. No second import line is ever written.
  - Undo Override, drawn as a button with a border and fill: removes the override wherever it is written, as one transaction. A line of an `override messages` block leaves the block, and the block goes with its last line. The file and its import line stay.
  - The overridden mark is read from the compiler's report of the story's overrides (R-5a). An overridden phrase shows the story's text with the package's beside it. A block for another locale is not marked.
  - A text that breaks the contract is not written. The reason, the message's variables and which of them are required show beside the box as the author types, from the preview service.
  - An edit needs a clean check and is followed by one. It is taken back when the check is not clean or does not give back the text written. The one exception: when the only errors are contract breaks, overrides can still be edited and undone, and a change that adds no new error stays.
  - Story phrases are edited by ADR-415 D6's rules, reusing `tools/ide/PaneHost/Shell/PhraseSourceEdit.cs`.
  - Check Overrides runs `sharpee overrides --json`, lists the breaks, and opens the override chosen. It says when a file holding overrides has unsaved changes, and saves nothing, so it does not go through `RunToolchainAsync`, which saves every open file first (ADR-416 D3 and its note of 2026-12-26).
  - Seeded copies of the typesetter story under `test-stories/typesetter/seeded/` (new): no imported file; the file present and not imported; an override typed in the story file; two broken overrides; a broken override beside another error.
  - `tools/ide/PaneHost.Tests/LanguageTabEditRealPathTests.cs` (new): AC-5, AC-8, AC-9, AC-10, AC-11, AC-17, AC-18, AC-28, AC-30, and the editing half of AC-23, each with a real check and, where the criterion says so, a real play.
- **Files**: `tools/ide/PaneHost/Shell/OverrideSourceEdit.cs` (new), `tools/ide/PaneHost/Shell/LanguageTabView.cs`, `tools/ide/PaneHost/Shell/ShellWindow.Language.cs`, `tools/ide/PaneHost.Tests/LanguageTabEditRealPathTests.cs` (new), `test-stories/typesetter/seeded/` (new), `tools/ide/PaneHost/Shell/`, `tools/ide/PaneHost.Tests/`
- **Exit state**: Every criterion listed passes under `dotnet test` with the real toolchain. Every edit kind has a test that composes the edited story with the real compiler and reads the result back. One undo restores every file after each transaction. No previously passing PaneHost test fails.
- **Demonstration**: `dotnet test tools/ide/PaneHost.Tests --filter LanguageTabEdit` passes with the real-path variables set. In AC-8 the edited story compiles and a real play prints the new text, and one undo removes the file, the import line and the mark. The full PaneHost suite's count is recorded on the Demonstrated line.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 8: Exporting and importing the whole phrase list (D9, D10)
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: D9 and D10's file shapes. The whole list goes out as CSV or JSON and comes back as one transaction that writes, changes and undoes overrides, after a summary the author confirms.
- **Entry state**: Phase 7 DONE.
- **Deliverable**:
  - `tools/ide/PaneHost/Shell/PhraseListFile.cs` (new):
    - Writes JSON (format sharpee-phrases, version 1, with the language) and CSV (UTF-8 with a byte order mark, RFC 4180 quoting) with name, group, section, original and text, one entry per package message in the tab's order.
    - Reads either format. A CSV is read with or without the mark, either line ending, columns in any order and extra columns ignored. A JSON file for another language is refused, and a file with neither format or no `name`, `original` or `text` is refused whole.
  - The import plan follows D9's rules:
    - Spaces at either end are ignored when comparing.
    - A text equal to the file's `original` undoes the override. A phrase missing from the file is left alone.
    - The skip reasons: an unknown name, a name twice, an empty text, a contract break, a refusal or change by the compiler, and a changed text for an override with several texts or a condition.
    - The changed files are checked by the compiler before anything changes in the editor.
  - `tools/ide/PaneHost/Shell/PhraseImportSummary.cs` (new): how many overrides will be written, changed and undone, the skipped entries with reasons, and the warnings, then Import or Cancel.
  - The import is one transaction, and none is made when nothing would change. The export reads unsaved text and needs a clean check, or one whose only errors are contract breaks.
  - `tools/ide/PaneHost.Tests/PhraseListFileRealPathTests.cs` (new): AC-14, AC-15, AC-16, AC-20, AC-21, AC-22 and the export half of AC-23, against the real command, a real check and a real play.
- **Files**: `tools/ide/PaneHost/Shell/PhraseListFile.cs` (new), `tools/ide/PaneHost/Shell/PhraseImportSummary.cs` (new), `tools/ide/PaneHost.Tests/PhraseListFileRealPathTests.cs` (new), `tools/ide/PaneHost/Shell/`, `tools/ide/PaneHost.Tests/`, `test-stories/typesetter/`
- **Exit state**: Every criterion listed passes under `dotnet test`. An import of an unedited export makes no transaction. One undo restores every file after an import. No previously passing PaneHost test fails.
- **Demonstration**: `dotnet test tools/ide/PaneHost.Tests --filter PhraseListFile` passes with the real-path variables set. In AC-16 the imported story compiles, a real play prints all three texts, and one undo restores every file. The full PaneHost suite's count is recorded on the Demonstrated line.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 9: Documentation: the guide, Chord Ava's pages, the book as ruled, and the release note
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: ADR-422's Consequences: the guide describes the contract, every message's name and the new commands; the book changes only as R-7 rules.
- **Entry state**: Phases 2 to 8 DONE. R-7 ruled.
- **Deliverable**:
  - `website/src/app/chord/guide/vocabulary/define-phrase/content.mdx`: the override section describes the contract (variables, required and not required, the errors and warnings) and that every message can be overridden by name.
  - `website/src/app/chord/guide/vocabulary/define-phrases/content.mdx`: the `override messages` block, its locale warning, and that it is held to the same contract.
  - A tooling page for `sharpee overrides`: `website/src/app/chord/guide/tooling/sharpee-overrides/content.mdx` (new) and `website/src/app/chord/guide/tooling/sharpee-overrides/page.tsx` (new), linked from `website/src/app/chord/guide/tooling/content.mdx` and `website/src/lib/nav.ts`.
  - Chord Ava's page for the tab: `website/src/app/chord-writer/language/content.mdx` (new) and `website/src/app/chord-writer/language/page.tsx` (new), linked from `website/src/app/chord-writer/content.mdx` and the nav.
  - `README.md`: the command table names `sharpee overrides` and `sharpee preview`, and what `sharpee messages` now lists.
  - The book, only as R-7 rules: chapter 22 and Appendix F of the edition it names (for chord-v4.4.0, `docs/book/chord-v4.4.0/parts/part-4/22-changing-the-standard-messages.md` and the generated `docs/book/chord-v4.4.0/backmatter/appendix-f-message-aliases.md`), or no book change.
  - `docs/work/language-tab/release-note.md` (new): the paragraph for the release that ships this. It covers the new commands, that an override which breaks its contract now stops a story compiling, and that taking out a variable or marking one required is a contract change.
  - The site is built locally and not deployed. It describes behavior that ships in Sharpee 5.8.4, Chord 4.5.0 and the new Chord Ava, which publish together (issue 1043), and goes up with them.
- **Files**: `website/src/app/chord/guide/vocabulary/define-phrase/content.mdx`, `website/src/app/chord/guide/vocabulary/define-phrases/content.mdx`, `website/src/app/chord/guide/tooling/sharpee-overrides/content.mdx` (new), `website/src/app/chord/guide/tooling/sharpee-overrides/page.tsx` (new), `website/src/app/chord/guide/tooling/content.mdx`, `website/src/app/chord-writer/language/content.mdx` (new), `website/src/app/chord-writer/language/page.tsx` (new), `website/src/app/chord-writer/content.mdx`, `website/src/lib/nav.ts`, `README.md`, `docs/book/chord-v4.4.0/parts/part-4/22-changing-the-standard-messages.md`, `docs/book/chord-v4.4.0/backmatter/appendix-f-message-aliases.md`, `docs/work/language-tab/release-note.md` (new)
- **Exit state**: Every Chord example on the changed pages compiles with the real compiler. The website builds clean. The book builds clean if R-7 changed it. Every statement about the contract on these pages matches what the compiler and `sharpee overrides` do.
- **Demonstration**: `pnpm test:scripts` passes, including the check that compiles the guide's and the book's Chord snippets. The website's production build completes with no error. If R-7 changed the book, `./scripts/build-book.sh chord-v4.4.0 html` (or the edition R-7 names) completes clean. The Demonstrated line names each build run.
- **Demonstrated**: 
- **Status**: PENDING

### Phase 10: Language phase for the tab's text, the compiler's and the tool's messages, and the documentation
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: The wording of the user-facing material this plan produces (ADR-0065)
- **Entry state**: Every other phase is DONE
- **Deliverable**: The procedure, in order:
  1. Run the `language-verification` agent on the files of the Files line. Give it the list of files and nothing else: no account of what the text means and no note about which lines are new. If an earlier phase put user-facing text in a file not on the Files line, add that file to the line first.
  2. Rewrite each sentence the agent reported that stands in the plan's own lines. The plan's own lines are every line of a file the plan created, and, in a file that already existed, the lines that differ from the commit that added this plan's `docs/work/language-tab/plan.md`. If the plan is not committed yet, they are the lines that differ from the last commit.
  3. Leave every other sentence the agent reported exactly as it is. No sentence the plan did not write is changed by this phase.
  4. Run the agent a second time on the same files, again with only the list.
  5. List for David each sentence the second reading still reports in the plan's own lines, with its file and its pattern, and ask for a ruling on each one, to keep it or to have it rewritten, in a selective prompt (ADR-0058). Never keep a reported sentence on the session's own judgement, whatever the reason. What David said before the second reading is not a ruling, so a sentence he asked to keep is left as it is, listed with the others, and held for his answer to the prompt. The phase stays CURRENT until he has ruled on every one.
  6. When the phase completes, list for David what the agent reported in text the plan did not write. Those findings are left unchanged and do not hold the phase open.
- **Files**: `packages/chord/src/message-contract.ts`, `packages/chord/src/analyzer.ts`, `packages/lang-en-us/src/message-preview.ts`, `packages/lang-en-us/src/language-provider.ts`, `packages/devkit/src/commands/preview.ts`, `packages/devkit/src/commands/overrides.ts`, `packages/devkit/src/commands/messages.ts`, `packages/devkit/src/cli.ts`, `tools/ide/PaneHost/Shell/LanguageTabView.cs`, `tools/ide/PaneHost/Shell/ShellWindow.Language.cs`, `tools/ide/PaneHost/Shell/OverrideSourceEdit.cs`, `tools/ide/PaneHost/Shell/PhraseListFile.cs`, `tools/ide/PaneHost/Shell/PhraseImportSummary.cs`, `website/src/app/chord/guide/vocabulary/define-phrase/content.mdx`, `website/src/app/chord/guide/vocabulary/define-phrases/content.mdx`, `website/src/app/chord/guide/tooling/sharpee-overrides/content.mdx`, `website/src/app/chord/guide/tooling/sharpee-overrides/page.tsx`, `website/src/app/chord/guide/tooling/content.mdx`, `website/src/app/chord-writer/language/content.mdx`, `website/src/app/chord-writer/language/page.tsx`, `website/src/app/chord-writer/content.mdx`, `website/src/lib/nav.ts`, `README.md`, `docs/book/chord-v4.4.0/parts/part-4/22-changing-the-standard-messages.md`, `docs/work/language-tab/release-note.md`
- **Exit state**: Nothing the reader reported in the plan's own lines is left without a rewrite or David's ruling; what it reported in other text is listed for him and unchanged. The book chapter is on the line only if R-7 changed it; otherwise it is taken off the line before the first reading.
- **Demonstration**: The agent's two reports. The Demonstrated line names: the files read; how many instances of each pattern the agent reported and the session rewrote; how many were listed for David and left; each ruling David gave, with its sentence; and that nothing the agent reported in the plan's own lines is left without a rewrite or a ruling.
- **Demonstrated**: 
- **Status**: PENDING

## Gate A: what David rules on, once, before anything under packages/ changes

Phase 1 produces the material for every item; Phase 2's entry state needs every item ruled. The review page proposes each answer, and rulings.md records each ruling in his words.

- **R-1. The mark on every variable of the package** (D11): required or not required, proposed as a rule per kind and message family with listed exceptions. The page shows the contract trial beside it: every override block in `test-stories/`, `stories/`, `branch-stories/`, the book editions and the website that the proposed marks would stop compiling. Pinned book editions cannot be edited, so a break in one needs his ruling too.
- **R-2. The names for the 210 messages that have no alias** (D7): the naming rule (ADR-255's `<action>-<key>` does not fit a message with no action), and the list it gives.
- **R-3. Messages that are never printed** (D7): core.ambiguous_reference and game.started.banner, and any other message the census finds no code path prints. The parser's own failure ids are likely, because the command-failed handler prints core ids in their place. A message ruled never printed gets no name until he says.
- **R-4. Values the engine gives that no package text uses** (D11): the recorded list (for taking-taken: item, itemId, actor, actorId, previousLocation, container and the engine's actor key), with ids and the actor key proposed out. Also the list of messages no run printed.
- **R-5. Package changes the ADR leaves open**, each with a proposed shape:
  - a. Where Chord Ava reads the story's overrides and their places. Today compose's JSON drops the IR on a failed compile (`packages/devkit/src/commands/compose.ts:188`), its projection for Chord Ava carries no overrides, and override texts carry no span. D4's exception (editing while the only errors are contract breaks) needs them on a failed compile. Proposal: each override text gets its span in the IR, as ADR-415 did for phrases, and compose's payload carries the overrides beside its diagnostics, outside the IR, on a failed compile too. The page says that this differs from ADR-415 D4, where David chose the Story IR for phrase uses and accepted that they are known only from a clean check; ADR-422 D4's exception cannot work on those terms.
  - b. The JSON shape of `sharpee overrides --json`.
  - c. The home and format of the English contract table, and how `repokit aliases` reads it. The precedent is either `repokit manifest` (built modules, with its stale-dist fallback) or the source-text reading `repokit aliases` uses today. Reading built modules is what broke a site deploy in issue 878 (chord is built before lang-en-us, so the step read an old build), so the proposal is source reading unless the build order changes.
  - d. The seam the permanent recording test (AC-29) uses, and how it reaches Dungeo's chain, which runs through the bundle.
  - e. The full list of places D7 changes, including the reveal on opening a container (`packages/engine/src/prose-pipeline/handlers/revealed.ts:56`), which the ADR does not name, and moving the plain-string messages onto the phrase path.
  - f. The package's own text for parser.error.missingIndirect is "{Verb} it where?". The capitalised `{Verb}` breaks D11's case rule, and AC-25 requires every package text to keep its own contract. Proposal, corrected by the census: write it as `{capitalize bare verb}` and pin that it prints the same; `{capitalize verb}` prints "A put it where?".
  - g. `{quote:…}`, a form the renderer has (ADR-201), is not in D11's table of forms. No package text uses it. Which kind does it count as?
  - h. A `{slot:…}` variable is filled by contributors and never appears among the values given, so the recording test needs a rule for slots.
  - i. How AC-6 gets the test language package's catalog and previews into `PaneHost.Tests`. Proposal: a fixture the real builder writes, with a freshness check.
  - j. Found by the census: a bare `{reason}` holding plain words prints an article before them, though D11 allows it for a text variable. Proposal: `{verbatim:reason}` and `{bare reason}` are the forms, a bare one is an error, and the package's own texts are rewritten to match (issue 1048).
  - k. Found by the census: D11 has no kind for a list. Proposal: add one, `list`.
- **R-6. Issue 1045**: Phase 2 refuses an override that names a story phrase (D11). Close the issue when that lands, or keep it open for making such overrides work?
- **R-7. The book**: ADR-422 says chapter 22 and its appendix change. `docs/book/CLAUDE.md` (David, 2026-12-19) ties each edition to its platform version and says a later release adds no work to it. Which: a new edition, an exception for chord-v4.4.0, or the guide only? The appendix generator changes in Phase 5 whichever is chosen.

**Standing stops, not planned gates**: a Dungeo line that moves (Phase 3); a story or book snippet that newly fails to compile (Phase 2); a recording finding the census did not show (Phase 4); a build or test that fails, which is reported and not retried.

## Acceptance criteria by phase

| AC | Phase | AC | Phase | AC | Phase | AC | Phase |
|---|---|---|---|---|---|---|---|
| 1 | 5 | 9 | 7 | 17 | 7 | 25 | 2 |
| 2 | 5 | 10 | 7 | 18 | 7 | 26 | 2 |
| 3 | 6 | 11 | 7 | 19 | 6 | 27 | 5 |
| 4 | 5 | 12 | 3 | 20 | 8 | 28 | 7 |
| 5 | 7 | 13 | 3 | 21 | 8 | 29 | 4 |
| 6 | 6 | 14 | 8 | 22 | 8 | 30 | 7 |
| 7 | 6 | 15 | 8 | 23 | 7 (edit and play), 8 (export and import) | 31 | 6 |
| 8 | 7 | 16 | 8 | 24 | 2 | 32 | 5 |

Out of scope: a story's language line and any second language (issue 1044, D8); shortcut keys (issue 897, D6); fixing the faults the preview shows (Consequences); the publish itself (issue 1043), which comes after this plan and carries it; Chord Ava's new version number, which is set at that publish.
