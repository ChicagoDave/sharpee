# Known gaps, 2026-12-31

First written on 2026-12-29 (Phase 1), and gone through again on 2026-12-31 (Phase 27). Used only when the findings are put together. Writers and readers do not read it. Issues about Chord Ava and the VS Code extension are left out.

**What changed since 2026-12-29:** nothing in the first list. The searches of Phase 1 (the labels "Other: Chord language" and "Other: Chord tests", and the titles holding "Chord", "sharpee test", "sharpee play", "sharpee claim" or "story-loader") were run over all 407 open issues. All 115 of the first list are still open under the same titles. The searches find one more that is not about an IDE, 799, on the width of listings in the Chord manual's PDF, which bears on nothing here. The index still has 48 OPEN ADRs, the same as then. A second list is added below: open issues those searches do not find, which the grouped faults match or stand near.

## Open issues

- #263: [Temporal Controls] Chord: no surface for an action that costs no time (`takes no time`)
- #268: Chord surface follow-up: character-layer features expressible in TS but not in Chord
- #269: Goal turn-count waits in Chord — blocked on ADR-316 elapsed-time semantics
- #291: Chord + IDE: Annotations — markdown documents attached to a section of code
- #298: Chord + IDE: extensions — shareable units with declared Chord version support, New Extension, and their own testing surface
- #303: Chord: compound phrase strategies and composable stateful terms
- #363: Chord: run-on phrases — join a phrase's text onto the preceding paragraph
- #451: .tmp-* not gitignored at repo root; devkit tests create .tmp-chord-* there
- #465: story-loader statically imports four @sharpee/ext-* packages, so every bundle carries them regardless of the story's 'use'
- #488: Avalonia head: parity audit against the shipping Chord Writer — remaining gaps
- #521: Schedule packages/chord fix: predicate conditions carry no span (analyzer.ts:7235)
- #532: ADR-356's 'delete the move line and exactly that test fails' scenario is not reproducible through sharpee test — the derived tier cannot detect a deleted effect by construction
- #578: Chord: `starts in <region>` on a room gives no membership and no diagnostic
- #579: Rename packages/chord/tests/fixtures/region-nesting.story (now two flat regions)
- #597: Chord manual is not mentioning rooms
- #608: ADR-367 D4's locked-from comment cannot be written: Chord admits `##` only at the top level (ADR-249)
- #621: devkit claim command's duplicate-name check reads 'claim <name>' lines textually instead of using Chord's claims reader
- #624: Build order: repokit manifest reads story-loader dist before the build recompiles it
- #625: wumpus: test tree predates drift-as-a-move — re-record for the current Chord behavior
- #647: A Chord rule that names a fully eaten thing fails instead of reading it as absent
- #650: Chord cannot say a container holds liquid, so a vessel cannot be authored in a .story file
- #654: The generated API reference (genai-api) reaches no author: not in the npm package, not in Chord Writer, though the docs say both
- #673: UNDERGROUND port assessment: the rest of the verbs.chord inventory goes to a proposal
- #674: Chord: in a define action, every refuse arm runs before every requirement regardless of source order
- #675: Chord: win and lose do not stop the body they are written in
- #676: Chord language candidates from the UNDERGROUND assessment: condition membership, counting, conditional exits, a leave-room clause, non-terminal death
- #677: Chord: a define action cannot test the named thing's own declared state (the <slot> is <declared state> is refused)
- #678: Chord: a platform state adjective on a named thing that lacks the trait is silently false (the sword is open, sword not openable)
- #680: Write a Chord primer that David supplies with each new story repository
- #685: Write a Chord manual (book-style) to expose language gaps, as the Sharpee book did
- #716: sharpee claim proposes an expanse as a room, trims things the claim depends on, and proposes verbs the walk cannot type
- #717: The claims walk cannot type a conversation subject, an exchange answer or wait
- #726: An on the player reading clause on a thing with no text prints "The note reads:" and nothing after it
- #728: sharpee play: the TTY prompt after a story ends has no test
- #732: No test pins that the claims walk offers pull for a thing whose only say is a pulling clause
- #733: Chord manual Part III snapshot works around GH #706 and can now count pulls
- #734: Claims cone records a trait-writing change as a story-state write, so a claim reading the trait cannot see it
- #737: world-index does not count a remote change to a platform state word as a way to make the condition hold
- #738: starts open on a door is refused unless the door also says openable
- #739: Chord manual Part IV snapshot works around GH #707, and the Chord guide does not describe change writing a trait
- #740: Walking into a closed door counts a firing for every opening clause on the door, though nothing is opened
- #741: Chord docs do not say what order a thing's clauses and its traits' clauses are consulted in, or describe `, before <trait>` and `, after <trait>`
- #742: Chord manual Part IV snapshot works around GH #708: no wick trait, and each lit thing repeats its requirement line
- #743: Save and restore of the chord.behavior.late marker trait is untested
- #744: No Chord-level test covers a combatant with its own attacking clause beside a combat binding
- #746: A line a character speaks on its own turn gets no manner beat
- #748: Chord manual Part V snapshot works around GH #711
- #749: An unknown theme name passes compose --check and fails only at sharpee build
- #754: Chord manual plan: Phase 6 still lists appendices A to E, and Phase 8 still names tutorials/familyzoo/chord-v4/
- #756: Chord manual: the eight Relighting snapshots predate the gnusto myth
- #757: Chord story header: a repeated field, a malformed id or ifid, and a missing header all pass the gates, and removed-field errors cite an ADR number
- #758: Chord: a playable person with no placement passes the compile gates and fails only when the story loads
- #762: Chord manual chapter 4: the Chord Writer half is pending under D-3 until a Chord Writer release pairs with the edition's pin
- #763: Chord manual Part II: the deadly parapet and the standalone examples are not pinned by a test tree
- #764: Chord manual chapters.md names climbable and open-inventory for chapter 7, and chapter 7 does not teach them
- #765: Chord manual chapters.md lists only title as a required header field; authors is required too
- #768: Chord: a person with conversation blocks and no character model passes the compile gates and fails only when the story loads
- #769: Chord: a while gate on define phrase is ignored by a phrase statement
- #770: Chord: a thing's entered and exited phrases both print on every witnessed move
- #771: Chord trait data fields: starts default not applied, unset field fails at run time, second with dropped
- #773: Chord: two traits answering one story action run in kind-line order; a before modifier fails only at load
- #774: Chord grammar file and diagnostics disagree with the compiler on import, use phrasebook and grammar files
- #775: Chord manual Parts III and IV: standalone examples and grammar-only statements are not pinned by a test tree
- #776: Chord manual: the tracked part-2, part-3 and part-4 relighting snapshots are superseded by the chapter snapshots and await a disposition
- #777: Chord character model: the lines of manual chapters 29 and 30 compile and show no observable effect
- #778: Chord conversations: eleven forms that compile and do not do what they say (manual chapters 27 and 28)
- #779: Chord: a character's own action reports in the player's voice, leaks when unseen, and other acting findings (manual chapter 26)
- #780: Chord manual Phase 4: inventory articles, a carried thing shown as contents, a machine's bare-word trigger, and two more
- #781: Chord manual Part VI: hunger has no relief, a hostile combatant never attacks, and the forms chapters 33 to 35 leave out
- #782: sharpee claim hangs at or after a line's first put, and a claim whose verbs list put hangs sharpee test
- #783: Chord manual Phase 5: theme and template header lines, a hearing clause that ignores sight, tree files with no CLI writer, and three more
- #785: story-loader: typecheck:tests fails with 77 errors across its test files
- #789: Chord manual: "How to read this book" says a few chapters say plainly what they leave out, but chapters 29, 30, 33, 34 and 35 say it only in an HTML comment the PDF does not print
- #790: Archived docs/work folders are still cited by 23 tracked source and site files, including the website's roadmap data and Chord cookbook page
- #792: sharpee test prints an ADR number in its report heading: Derived rule tests (ADR-356)
- #794: sharpee play takes no seed, so a play with rolls in it cannot be repeated
- #817: Chord manual print-on-demand interior: spine width, an embedded Apple Color Emoji font, and Apple system font licences are unsettled
- #827: Chord: a room group cannot give each of its rooms a copy of a thing — proposed `each has the <stem>`
- #830: Chord manual 4.1.0: chapters 11 and 21 now withdraw two promises (a region-crossing clause, the entered and exited phrase keys) that could instead be kept by teaching the forms
- #831: Chord manual 4.1.0: the copyright page CC0 address prints as plain text, and the PDF breaks it after https://
- #832: Sharpee Book v2.0.0: decide whether it gets a revision date like The Chord Manual 4.1.0
- #847: Secret Letter does not compile under Chord 4.2.0: migrate its singular/plural declarations when it comes off hold
- #848: chord: verbLemmas is an English verb-inflection rule in chord source
- #871: Chord: an aka word written in the other number gets a nonsense worked-out form (gate aka gates → gateses)
- #873: Chord manual 4.3.0: D-1 (a) says every quoted sharpee test report carries the lens report, but Phase 4 taught it once in chapter 38
- #876: docs/book/CLAUDE.md says the Chord edition's seven appendices are all generated; 4.3.0 now has a hand-written Appendix H
- #893: World Research: 'Can the story be finished?' has no answer anywhere in Chord Ava
- #919: Chord guide pages and the sharpee test messages still say Chord Writer, Testing tab and <story-id>.tests.json
- #926: Chord: a first time block in a define action body compiles and never runs
- #931: Chord 4.3.0: three limits seen while translating a story, not yet reproduced or ruled defect or design
- #933: Chord: move to its <field>'s location compiles and fails in play
- #934: Chord: a story action cannot say what sort of thing its slot takes, so two things sharing a word always ask which
- #946: Chord: {You} and a bare verb print their braces in a room description, a phrase set into a description, and a present phrase
- #947: Chord: a story cannot declare its narrative viewpoint
- #964: Chord: the parser drops the words after a phrase name on refuse, blocked, deadly and phrase lines, with no error
- #969: sharpee's command list describes test as running transcripts, with --tree and --chain, where the command runs the test tree and refuses --chain
- #976: sharpee test names the test folder <story-id>.tests/ but finds it by the .story file's name
- #979: The about command prints the header description's brackets as typed, where the banner reads them
- #980: website/deploy.sh: the server's pull fails when its own last build rewrote a tracked derived copy (website/public/chord.ebnf)
- #987: The Chord manual's chapter 38 quotes a sharpee test message that 5.8.3 rewords: Testing tab is now Tests tab
- #988: repokit test:npm cannot run transcripts: it calls sharpee test with --chain and .transcript paths, which the author CLI has refused since 5.0.0
- #997: Chord has no relation between things, and a trait field holds one value
- #998: Chord cannot compare or calculate with number fields, count contents, or repeat
- #999: A trait on the second noun of a standard two-noun action is never asked (PUT X IN Y, THROW X AT Y)
- #1014: story-loader and engine: six places decide for themselves whether the player is where something is
- #1016: character: no code detects a face-act, though the Chord guide says witnesses record one
- #1017: story-loader: who witnesses a betrayed confidence is decided by the room's direct contents, not by the perception service
- #1022: chord: an exit through a door cannot take `while`: the condition is read as part of the door's name
- #1040: Chord: a conversation opened by a question misses the first change of subject
- #1041: Chord: `deflect to`, `then asks` and `leave` inside a block compile, and fail when the row runs
- #1044: A story's language line, and playing in a language other than English (needs its own ADR)
- #1055: The weapon setting glows-near-danger is accepted in Chord and no code acts on it
- #1057: Language tab help page: take out the never-prints note and two filter choices when the next Chord Ava ships
- #1061: ADR-418 memory: three branches in story-loader have no test
- #1062: Chord: `must be remembered` added to a standard action by extend action compiles, and the action still refuses a thing out of sight

## Open issues the first searches do not find

Found by reading the titles of all 407 open issues against the faults in [`fault-grouping.md`](fault-grouping.md).

- #242: Entity topics silently fall through to the generic ask reply when the topic entity is out of scope
- #347: ADR-320 D10 unbuilt: conversations with several NPCs in one scene — the runtime opens and grips pairs only
- #564: Phrase templates are parsed and bound at render time; typos surface only as console warnings mid-turn
- #592: branch-tester derived runner: room-consulted intransitive verbs, held-thing arranging, and closed containers skip or fail reactions it could reach
- #594: Inventory list drops the article after the first item ("a route card, tram token")
- #601: NPC movement bypasses traversal gates: NPCs walk through closed doors and blocked exits
- #604: out in a vehicle's boarding room is not rewritten to the to-outside exit; exit and disembark are (ADR-366 D7)
- #606: A define sequence runs once per story, so a repeated voyage cannot be narrated by its becomes-under-way anchor (ADR-366 D5d)
- #607: A vehicle's own narration is sourced at the vehicle's room, so riders in its rooms aboard never see it (ADR-366 D7, ADR-328 D3)
- #618: On the turn the player role moves, presence is tagged for the old player but prose renders for the new one
- #665: talking reads a pre-ADR-320 `customProperties.conversation` surface that no story sets
- #760: Putting a container in itself prints a blank turn; and a room lists the player among the contents of the thing they are sitting on
- #761: Inventory lists drop articles and the final 'and' ("a hat, cap"); a readable thing with no text prints "The notice reads:" and nothing after it
- #795: A silent phrase marker at the end of a description leaves a trailing space
- #815: Role hand-over on a turn that moves the player prints the wrong room heading and "can sees"
- #1000: A TypeScript extension package has no entry point, no grammar tier, and loses its trait classes on restore
- #1010: stdlib: asking, asking for, telling, talking, showing and throwing require the same location, not the same room
- #1015: after hearing <phrase-key> stays silent for lines said outside a modeled conversation
- #1032: stdlib: "show me to alice" prints a blank reply (no text for showing.cant_take_self)
- #1037: derived rule tests: arranging a state writes a word the entity does not declare
- #1056: INSERT or PUT of a held thing in yourself prints "already in the" and the player's name
- #1059: "You can't see any it here.": a story command quotes a pronoun back as a noun

## Decisions not yet built

- ADR-040: Proposes a game clock on the world model that advances by minutes per turn, per-action time costs, a time service and time events; not built (no `TimeService` or clock in `packages/`).
- ADR-057: On hold: story-level before, after and every-turn rules held in a rulebook injected into the command executor, where before rules can prevent or redirect an action; no rulebook exists in `packages/`.
- ADR-127: Deferred: a room intercepting any action performed inside it (Inform's `Before [action] in [Room]`). Not built in general: the lifecycle engine has an implicit actor slot and no implicit room slot, though an intransitive verb such as sleeping consults the actor's room.
- ADR-147: Identical objects (coins, arrows) would share an `equivalenceGroup` on `IdentityTrait` so the parser picks one without disambiguation, listings group them with a count, numeric noun phrases (`take 3 coins`) and a COUNT action work on the group, and every transfer moves real entities. None of it exists in `packages/` (no `equivalenceGroup`, `pluralName` or counting action).
- ADR-217: Chord would reach the whole scheduler: first-class fuses (`in N turns:`, `after N turns as <name>:`), `cancel`, `reschedule … by`, `pause` and `resume` on a lexically scoped handle, `on every N turns`, value-expression delays, entity-bound timers with cleanup, `early`/`normal`/`late` priority bands, and the loader building the real `Daemon`. The Chord IR today carries `timer`, `timer-expires` and `timer-has` kinds, but no `reschedule`, `cancel sequence` or `on every N turns` form is in `packages/chord`; no record says which replaced which.
- ADR-219: A liquids subsystem: pour, fill, empty and mix as standard actions, the container as the one holder of a liquid's amount (`liquidType`, `liquidAmount`), `LiquidTrait` as a substance's identity, `drinkable` implying liquid, and reactions declared by `define reaction: a + b -> c` or an `on mixing with` clause. Not built: no `LiquidTrait`, pouring or mixing action, or `define reaction` exists; only an `emptying` action directory is in stdlib.
- ADR-220: The exit data model does not grow: a direct exit stays `direction → destination`, and richer doors (conditional, concealed, two on one wall, dynamic destination) are logic on the exit through two optional `IExitInfo` fields, `when` and a computed `destination`, that `going` consults. `between` stays the direct-door spelling, and this is the one conditional-exit model (ADR-115's schema is closed). `IExitInfo` today has neither field; an exit-resolver binding exists in `packages/world-model/src/capabilities`, and no record ties it to this one.
- ADR-225: Standard IF parser conveniences belong to the platform (parser-en-us, stdlib, engine, lang-en-us): `take everything`, postposed particles, FIND, OOPS, asking for a missing object, VERBOSE/BRIEF/SUPERBRIEF with no randomness, and comma-address handed to ADR-223's NPC routing.
- ADR-243: A story header line `narration: first person`, `second person` or `third person`, defaulting to second. The `{You}` marker would follow it, 124 literal "You" lines in lang-en-us would move to marker form, and third person needs `pronouns` or `proper` on the player. Tense is out of scope.
- ADR-246: Chord's `can see` and `can reach` ask the world's real visibility and reach services, so hiding, darkness and closed containers count, and a per-observer override (night-vision) must work. Also decided: a `cannot see` spelling, a `hidden` state adjective, and per-sense rules for what breaks concealment.
- ADR-263: `use hunger` and `use sanity` are extensions over ADR-262's engine with plain `<band> at <n> says <key>` rungs. Hunger grows each turn, falls by a food's `nutrition` when eaten, and can be fatal. Sanity rises from the story through ADR-264's counters. Personality and reputation stay as `states:`.
- ADR-316: Research into one command taking several turns (`dig` costing three): what it collides with in the engine, where every step after an action is keyed to a single turn. A proposal only, deferred as "future maybe" with open questions; nothing is built.
- ADR-331: A draft Chord construct for a rotation: an ordered group where exactly one member holds a state and one statement passes it on, so the story cannot leave two holders or none. The shape is agreed; the spelling, and whether it is core or an extension, are not. Nothing is built.
- ADR-381: Attachment is to be removed: `AttachedTrait`, the stock tying and untying actions, and the Chord words `attached to` and `detachable`. A fixed thing is scenery and a hanging thing sits on a supporter. In its place comes a `use connections` extension: a connector with ends, connection points with sockets, the connection held as state on the connector, and `ConnectorBehavior` owning every change. What a connection does, and any tether, is the story's to write.
- ADR-406: Proposes one new line in a Chord room group, `each has the <stem>`, which stamps a copy of a thing into every room of the group, named after the rooms and printed to the player by its stem. Nothing is built, and the printed name of a thing is unsettled.
- ADR-419: `use portals` is a seventh platform-bundled extension. A portal is a thing with the `portal` trait word, of one of three kinds: `linkable`, the only kind a portal user can link (a mirror), and only to one they have seen and whose place they have visited; `gate`, which the story connects to another gate; and neither word, a hole, which leads to a place; a link is its own record joining a portal to another portal or to a place, with an owner and a direction; one owner's links end to end make a chain, and travel through a portal arrives wherever the far end of its chain is now. A link is actor-owned or system-owned: the story makes system-owned links, in its source or with a `connect` statement during play, and a person the story marks as a portal user makes their own. The story declares its own words for a portal user and for a place's address. The author chooses whether a portal shows its far side, which is unseen unless stated. A thing put, dropped, thrown or pushed into a portal goes where a traveller would; reaching through one is left out. A portal is never a door, a container, a supporter or a vehicle, and is never closed or locked. A vehicle passes through a portal only where the author marks the portal, names the vehicles with a story trait and writes the command. A portal is connected for an actor when it is at either end of a link they may use, and disconnected otherwise. Doors and portals are separate concepts. The extension carries nothing of any one story. A shown far side is looked at with `look through <portal>`; a thing there can be named and nothing more, and the player is told to go there. It needs a seam by which a noun finds a thing in a place shown through a portal (D11) and `remembered` from ADR-418. Accepted 2026-12-24 and not built; it waits for ADR-400 and ADR-418.

## Closed issues

Searched in Phase 28, 2026-12-31, session 7a10ea. All 534 closed issues were compared by title with the 213 faults marked new, 31 that looked close were read from the start of their text, and the text of all of them was searched for the distinctive words of about 30 faults. A match that uses other words in both places could have been missed.

**An old fault that is there again, or was closed without covering this case.** Each is said in the new issue, with the old number.

| Fault | Closed issue | What is the same |
|---|---|---|
| 4 | #159, closed 2026-06-23 | Nobody is told that a person came into the room or left it |
| 76 | #569, closed 2026-10-10 | An inferred way back beside a written exit compiles with no message. Case 2 of that issue |
| 122 | #362, closed 2026-09-07 | `on the player waking`. It was refused at load then. Now it compiles, and never runs for another person |

**The fault was mended in one place and is still in another.** These are worth naming in the new issue, because the old mending shows where to look.

| Fault | Closed issue | Mended there | Still here |
|---|---|---|---|
| 19, 68 | #329 | Words lost when a clause moves its owner offstage | The same when the owner or the player goes to another room |
| 31 | #364, #943 | Markers in a thing's description, and in a phrase with variants | A phrasebook's key as a marker |
| 47 | #107 | Blank turns when a thing taken first is fixed in place | The same when the hands are full |
| 48 | #613 | A counter read through `the player's` in an action | A counter read through `its` in a trait |
| 50, 206 | #331 | The room is described after `move the player` | Arriving by vehicle, or moved by a machine |
| 58 | #370 | `select on` a thing's state | An arm that names a room |
| 80 | #572 | `nothing` as a variant of a phrase | `nothing` under a timer's turn |
| 84 | #341 | `on the player entering` on a thing | A trait's clause about entering a room |
| 87 | #1031 | "variantses" from a goal's `say` | "variantses" from an influence |
| 106 | #373 | `when <thing> moves` for a move offstage | The same for a vehicle |
| 118 | #710 | Gestures were never printed | They stop when another person is in the room |
| 185 | #371 | `stopping` kept a count for each clause | It keeps one for each phrasebook |

**Near, and not the same**: 8 and #365, 103 and #712, 121 and #339, 211 and #374 (closed as not planned), 218 and #313, 252 and #343, 257 and #711.
