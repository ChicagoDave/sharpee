# Session Summary: 2026-12-29 - every-actor-remembers (started 10:24 CST)

## Goals
- Phase 9 of the Chord elegance plan: find out when a condition is read, how a name is matched, and what arrives when a value is passed.
- Phase 10: examine the 41 forms for creating, naming and placing things, and put the report in front of David.
- Change the plan to follow David's rulings on what "reduce" means.
- Get David's answer to every question of the Phase 10 area.
- Phase 11: examine the 27 forms for clauses and statements, and put the report in front of David.
- Phase 12: examine the 15 forms for conditions, put the report in front of David, and get his answer to each of its questions.
- Phase 13: examine the 12 forms for states and time, put the report in front of David, and get his answer to each of its questions.
- Phase 14: examine the 16 forms for traits and actions, put the report in front of David, and get his answer to each of its questions.
- Phase 15: examine the 19 forms for words, put the report in front of David, and get his answer to each of its questions.
- Phase 16: examine the 27 forms for places, put the report in front of David, and get his answer to each of its questions.
- Phase 17: examine the 15 forms for talking, put the report in front of David, and get his answer to each of its questions. The report is done; none of its four questions is answered.

## Phase Context
- **Plan**: `docs/work/chord-elegance/plan.md`: examine Chord's syntax form by form and end in a proposed reduced syntax that keeps every feature.
- **Phases executed**: Phase 9, "The rules that cut across areas, part two — where a condition is written and when it is read, where a name is written and how it is matched, and how a value is passed" (Large), and Phase 10, "Things and names — creating things, naming them, and putting them somewhere" (Large), and Phase 11, "Clauses and statements — how a story reacts to what happens" (Large), and Phase 12, "Conditions — how an author says what is true" (Large), and Phase 13, "States and time — how a thing changes and how time passes" (Large), and Phase 14, "Traits and actions — how a story adds verbs and shared behaviour" (Large), and Phase 15, "Words — where the story's text lives and how it varies" (Large), and Phase 16, "Places — the map, the ways across it, and what carries the player" (Large), and Phase 17, "Talking — how the player and the people talk" (Large). All nine DONE. Eight of the ten areas are now examined.
- **Tool calls used**: 437 for the session when this was written, over the nine phases (each has a budget of 400)
- **Phase outcome**: Completed under budget
- **Out-of-scope changes**: the flips of Phases 11 and 15 reported one each:
  - `out of scope: docs/work/chord-elegance/examination/areas/things-and-names.md`. This is the Phase 10 report, changed to record David's rulings; it landed in ed2761c74.
  - `out of scope: docs/work/chord-elegance/examination/areas/clauses-and-statements.md`. This is the Phase 11 report, changed to record R27.

## Completed

### Phase 9: three more tables
`tools/matrix.mjs` now takes `--set conditions`, `--set names` and `--set values`. Each writes small stories, plays them at seed 42 and records what happened. Every pair has an outcome, and every pair that does not do what its words say has a cause.

| Document in `examination/rules/` | Tried | Pairs | Not what the words say |
|---|---|---|---|
| `conditions.md` | 59 places, 4 moments | 142 | 14 |
| `names.md` | 37 places, 11 shapes of name | 406 | 47 |
| `values.md` | 20 ways, 11 values | 206 | 97 |

All three sets were run again for the first write of this summary (2026-12-29 10:42): the same counts, exit 0, and identical files. The tools have not changed since b0da2b65a.

### What they show
Each document ends with its rules (10, 9 and 9), the guide's words where they differ, and what was not tried. The main ones:
- **Conditions**: in an `on` clause, `refuse when` and `must` are asked before the act, and a `when` in the body is asked after it (K49). A condition about something that changed on an earlier turn is read afresh in 52 of the 55 places the compiler accepts.
- **Names**: in five places a name with no article cannot be written as it is: `in` and `on` in a `create` block, the other noun of a clause head after the verb, a `must` line, and a machine's trigger. `starts in`, exits and `move … to` take it.
- **Values**: `phrase` joins two values with a second `with`, and `emit` and a trait's settings join them with `and`. Each fails in the other's place.

### Faults with no friction entry found
- `while` on an `after` head is read before the act on a thing, and after it on a room.
- A topic row that names a room never answers.
- A trait field's type is never checked: all 40 pairs with a value of the wrong type compiled.
- `refuse … with` prints nothing once the text uses the value.
- A counter that is passed is read after the body has run, so a later `raise` changes what is printed.
- Smaller ones: a machine's trigger reads a name with no article as a condition; a hyphen in a `create` line has to be typed by the player; `{number:…}` prints nothing for a value that is no number; a second `with` on `emit` or a trait's settings is not taken, and in two of the five places tried that shows only in play; `raise` and `change` drop what follows their first value.

### Phase 10: the first area report
`examination/areas/things-and-names.md` covers 41 forms. The verdicts are 35 keep, 6 reword, 0 merge and 0 cut. They were 24, 14, 1 and 2 when the phase closed, and changed with rulings R6 to R14. Every question of the area is answered.
- **Reword**: `names`, `list-setting`, `singular-plural`, `singular-plural-of`, `proper` and `placement`.
- **Merge**: nothing. `starts in` stays beside `in` (R13).
- **Cut**: nothing. `attached to` is kept until the replacement that ADR-381 (accepted, not built) decided is built.
- Six probe stories are in `examination/probes/`: `tn-names`, `tn-where`, `tn-rare`, `tn-common`, `tn-people` and `tn-doors`.

### Phase 11: the second area report
`examination/areas/clauses-and-statements.md` covers 27 forms. The verdicts are 24 keep and 3 reword, with 0 merge and 0 cut. They were 25 and 2 until R25. David has answered both of its questions (R15, R16).
- **Reword**: `verb-list` (R15, R27), `on-clause` (R16) and `counterpart` (R25).
- Four probe stories are in `examination/probes/`: `cl-heads`, `cl-role`, `cl-statements` and `cl-choosing`.
- **A fault found, not filed**: `on the player taking anything as the taker` compiles, and then the story does not load ("not wired yet"). The feature (ledger row L95) was never built past the compiler, so it has never worked in a story. The guide still shows its old spelling, `on taking anything as the taker`, which no longer compiles. It is for Phase 20, not a cut.
- **Noted as left to mend**: a clause on an act the thing cannot take compiles and never answers; a clause that refuses any gift wins over the one that names the right gift; an ordinal block never runs in a story action or a timer.
- **Noted as missing, not proposed**: several statements under one condition (26 stories logged it), and an arm for the rest in `select on`. The first survey's block form of `when` would be a new form, so it is withdrawn as a trim.

### Phase 12: the third area report
`examination/areas/conditions.md` covers 15 forms. The verdicts are 12 keep, 2 merge and 1 reword, with 0 cut. David has answered all of its questions (R17 to R20).
- **Merge**: `must` and `refuse-when`, both into `clause-while` (R18).
- **Reword**: `is-state`, which gains `are` (R20).
- Two probe stories are in `examination/probes/`: `cn-asks` and `cn-requires`.
- **Noted as left to mend**: after `or`, a `must` line is dropped without a word (K29); in a story action `refuse when` is tried before every `must`, whatever order they stand in (K47); two conditions that cannot both hold are often not seen to exclude each other.
- **Noted as missing, not proposed**: counting what a condition holds for, comparing two counters everywhere, adding up, and a refusal that also changes something. Several lines under one condition are still missing in a body that is not a clause; in a clause, R18 gives them.

### Phase 13: the fourth area report
`examination/areas/states-and-time.md` covers 12 forms. The verdicts are 9 keep and 3 reword, with 0 merge and 0 cut. David has answered all of its questions (R21 to R24).
- **Reword**: `states` (R21, R24), `timer` (R22) and `machine` (R23).
- Two probe stories are in `examination/probes/`: `st-states` and `st-time`.
- **Withdrawn from the first survey**: its reductions 3 (machines and chapters go) and 4 (`define timer` goes). Each of the three is a feature.
- **Noted as left to mend**: a change back to an earlier state that only play can reach shows the player a failed rule; no guide page teaches counters; `1 turn later` is refused in a sequence; K6, K7, K36 and K55.
- **Noted as missing, not proposed**: asking whether a thing has got as far as a state, a step that comes round again, moving time on by several turns, and a word for a timer that is running.

### Phase 14: the fifth area report
`examination/areas/traits-and-actions.md` covers 16 forms. The verdicts are 12 keep, 2 merge and 2 reword, with 0 cut. Both of its questions are answered (R25, R26).
- **Merge**: `refuse-without` and `otherwise-refuse`, both into `define-action`, as default responses (R19).
- **Reword**: `define-action` (R16, R18, R19, R25) and `define-trait` (R26).
- Two probe stories are in `examination/probes/`: `tr-verbs` and `tr-traits`.
- **The Phase 11 report changed with R25**: `counterpart`, the form that names the other thing in a clause, is now reworded. That report stands at 24 keep and 3 reword.
- **Noted as left to mend**: a trait's clause about entering a room never runs; one trait cannot answer two different people for one verb, and says so only when the story loads; an action with no body and no answer never reaches a thing's `after` clause; `must be held` for a thing that is only near answers that there is no such thing.
- **Noted as missing, not proposed**: an order given to a person, such as `tom, open the gate` (five stories; ADR-225, decided and not built); a trait field that holds several things (issue 997); a slot for a number or for a sort of thing (issue 934); and liquids. David pointed out the last: Chord cannot say what is in a jar, because ADR-219 is accepted and not built.

### Phase 15: the sixth area report
`examination/areas/words.md` covers 19 forms. The verdicts are 15 keep and 4 reword, with 0 merge and 0 cut. Both of its questions are answered (R28, R29).
- **Reword**: `params` and `markers` (R28), and `own-phrase` and `presence-phrases` (R29).
- Two probe stories are in `examination/probes/`: `wd-words` and `wd-things`. They take in `verbatim`, which no corpus story uses, so it is a gap for Phase 21.
- **Withdrawn from the first survey**: its reduction 5, one way to hold words. Each way does something the others do not.
- **Corrected from the first survey**: a trait speaks with a thing's own words on 184 lines in 23 stories, not 700 in all 43.
- **Noted as left to mend**: a marker that cannot be filled drops the whole line and says nothing; a `{name}` in prose prints its braces where the guide says it finds a phrasebook's text (six stories); a `while` on a phrase is not read when a statement speaks it (K31); a paragraph that begins with `end` hangs the compiler (K9); no guide page explains the presence phrases.
- **Noted as missing, not proposed**: choosing by chance and never the same twice running (four stories), a thing's own answer in place of a line of the platform's, a number written as a word, the time of day, and a phrase inside another phrase (issue 303).

### Phase 16: the seventh area report
`examination/areas/places.md` covers 27 forms. The verdicts are 23 keep and 4 reword, with 0 merge and 0 cut. All four of its questions are answered (R30 to R33).
- **Reword**: `position` (R30), `exit-while` (R31), `region` (R32) and `vehicle-asks` (R33).
- Three probe stories are in `examination/probes/`: `pl-map`, `pl-carry` and `pl-sea`.
- **`pl-map` exits 1 under `./sharpee test`**, and is meant to stay so for now. One derived rule test fails, because what a region says every turn is never printed (K8, which the report cites). Its recorded play passes and its quoted output matches. The other two exit 0.
- **Noted as left to mend**: K8, which is the heaviest matter in the area; walking into the dark speaks of a grue (ten stories); a vehicle lists the player among its contents, does not describe the place it reaches, and refuses OUT; `when the ferry moves` compiles and never runs; K27, K48, K56 and K59.
- **Noted as missing, not proposed**: an expanse in a region, scenery in an expanse, crossing an expanse on foot, and steering by a word the player typed.
- **Used by no corpus story**, so gaps for Phase 21: deadly exits, deadly rooms, room groups, exit tables, landings, a vehicle placed by the state of things, and things that float.

### Phase 17: the eighth area report
`examination/areas/talking.md` covers 15 forms. The verdicts are 12 keep and 3 reword, with 0 merge and 0 cut. It has four questions for David, and none is answered.
- **Reword, if David agrees**: `then-asks` (R34), `conversation` (R35) and `topics` (R36, R37).
- Two probe stories are in `examination/probes/`: `tk-asking` and `tk-pieces`.
- **Withdrawn from the first survey**: its reduction 6, two talking blocks in place of six.
- **Noted as left to mend**: a second TALK TO while the talk is open prints "doesn't respond" (K21, 22 stories); `on silence` and `on leaving` in a question never run (K12, K25); a question the player walks away from is closed (K14); a gesture is printed before the words it goes with; `voice` changes nothing a player can see; `on arrival` never runs.
- **Noted as missing, not proposed**: a `when` on a greeting, `refuse` in an answer (K44), and cutting in on the player or from another room.

**Slips found in the report after this was written, and since fixed**:
- R34 in `rulings.md` now names K24: `then asks` inside `select` or `first time` compiles and then fails in play. Friction notes of five stories record that failure (e001, e008, e009, e015, e028).
- The report now names K23, K24, K39, and issues 778, 1040 and 1041, which the plan lists for this phase.
- The sentence that called a question the player walks away from "dead" is reworded: it cannot be answered until the person asks it again.
- The dates now give ADR-239 (2026-07-18) for topics and ADR-320 (2026-08-17) for the other five blocks.
- `was discussed` works. The probe had named the conversation where it needed a subject. The probe, the report and its count, now 19 probe citations, are corrected.

### The plan changed
David approved the four changes: "yes, change the plan, commit, then the first open trim" (R11).
- D29 is new: every feature stays, and only the syntax is trimmed. Where an earlier decision differs, D29 holds.
- D27 is settled. Batches C, D and E are not written.
- Phase 20 is now a check that every feature in force has a story and a turn where it shows. Phase 21 is five stories for the features that have none. Phase 22 is ABANDONED.
- Phases 24 and 26 were adjusted to match: the draft adds nothing new, and the walk through the ledger is also checked against the coverage table.

## Key Decisions

### 1. What the work is for (R9, R10)
David: "the goal of this entire exercise is to build stories that collectively implement every Chord feature". And: "when I said reduce, I meant keep all existing features, but if possible, trim the syntax to the minimum required for an author to use those features". So a trim is something an author no longer has to write or know. A form that works badly is noted as left to mend, and its words stay. Every trim goes to him with its history: who decided the form, when, and what uses it.

### 2. Rulings on names and the player (R4 to R8)
These are rulings on the draft. Nothing is built.
- **R4**: a list prints the article written on the `create` line, and `proper` goes. This would change ADR-242.
- **R5**: `a` or `an` means one. After `the`, `some` or no article, a thing or door says `singular` or `plural`. This would change ADR-409.
- **R6**: `playable` says who may be the player, and the start block says who is. Both stay, as ADR-327 has it.
- **R7 and R8**: both questions are withdrawn, and `unlisted`, `opens when unlocked` and `closes when switched off` stay as they are.

### 3. Rulings on names, placing people and lists of rooms (R12 to R14)
These are also rulings on the draft, and nothing is built.
- **R12**: a name works on any line, with or without its article. David: "I would frame this as helping the author define both with the intended results - not trying to solve edge cases". Later trims are put to him the same way: what the author writes and what comes of it, with no list of edge cases.
- **R13**: `in` and `starts in` both stay. David: "both are fine".
- **R14**: `with route` stays on the trait's line, and the rooms go in an indented `route` section, one to a line. This is the only way to write it: the bracketed list goes, and `allowed-rooms` and `forbidden-rooms` are written the same way. The session had withdrawn this trim because it found no shorter spelling. David designed the form instead: "the inline routing is no good for long lists. I'd keep "with route" and then as an indented section route and an indented list of rooms". So a form is judged by how it reads as well as by how much is written.

### 4. Rulings on clauses (R15, R16)
These are rulings on the draft too, and nothing is built. The session put each trim to David with its history, and he said yes to both.
- **R15**: a list of acts may also name the other thing, as in `on the player showing, giving the coin`. Seven corpus stories had tried it and wrote the clause twice. This would change ADR-372 D1.
- **R16**: a thing may answer the story's own verb in its own block, as it answers a platform verb. David: "yes, let a thing answer it in its own block". A trait is then for what several things share. 23 corpus stories logged having to write a trait for one thing. This would change ADR-394 D9, and building it needs a change to the platform as well as the grammar.

### 5. Rulings on conditions, requirements and refusals (R17 to R20)
These are rulings on the draft, and nothing is built. The full record, in David's words, is in `examination/rulings.md`.
- **R17**: what can be asked can be required. R18 then settled how.
- **R18, David's own design**: each situation is a clause of its own, with the situation on the head: `on the player touching while holding the coin`. `must … : key` and `refuse when … : key` leave clauses, and `refuse <phrase>` stays. The first clause from the top whose `while` holds answers. No clause is a fallback for the others: each one beside another for the same act states its situation in full, and a clause that stands alone means every time. David: "no "otherwise" - too much like if-then-else and we don't do that in Chord". This changes his rulings of 2026-07-11 on `must` and 2026-07-12 on `refuse when`.
- **R19, also David's idea**: a story's action carries its default responses in its definition, under `default responses`: `nothing named`, `out of reach`, `cannot be tested`. What the action needs of the player is a clause in R18's form. This replaces `refuse without <slot>: <key>` and `otherwise refuse <key>`. Phase 14 starts from it.
- **R20**: a thing marked `plural` takes `are` wherever a condition takes `is`, and `is` still works. No story has to change.

**The order for every later question** is David's, and is in the plan under D29: author-friendly first, then clear, then tight. More lines are no cost: "an author has no problem being verbose and pedantic".

**Set aside by David on the way**, so not to be proposed again: a shorter `must` line (`the coin must be here, otherwise refuse no-coin`), a last clause with no situation, `otherwise`, `anything else`, and a block for "a thing with no answer".

### 6. Rulings on states and time (R21 to R24)
These are rulings on the draft, and nothing is built.
- **R21**: each `states` line is a fact of its own. One line needs no name; with two or more, each is named: `temper states: easy, angry`. The name is David's idea, and is how the fact is asked about, changed and selected on. Today two lines compile into one list, and one fact wipes out the other.
- **R22**: a timer's name is a stage and says how long it lasts: `first-call for 5 turns`. A name with no `for` is one turn, as now. David: "the enumerated list is just bad design". This would change ADR-325 D3, his ruling of 2026-08-23.
- **R23**: a machine can be asked what state it is in, by its name: `while the start sequence is flowing`.
- **R24**: what a state is called is the author's choice, so the compiler no longer refuses a word and its opposite (`analysis.negated-state` goes). The refusals of `true`, `false`, `yes`, `no` and of pairs the platform keeps, such as `open` and `closed`, stay. This would change his ruling of 2026-07-11 (D9). The session's proposal of a new line, `can become dug`, was set aside.

### 7. Rulings on verbs and traits (R25, R26)
These are rulings on the draft, and nothing is built. The answers are quoted in `examination/rulings.md`.
- **R25**: a clause with two things in it is written as the player types it: `after the player putting the brass cog in the orrery`. It holds for platform verbs and for a story's own, whose joining word comes from the action's `grammar`. Either thing may answer, and the room answers a verb that names nothing. Today a story's own verb asks only the first thing named, and nobody when it names nothing, without a warning.
- **R26**: a trait's `states` line always has a name: `spring states, reversible: slack, tight`, changed as `its spring`. This settles what R21 left open, and is an exception to R21's "one line needs no name".
- **Platform verbs come first.** David pointed out that a player would type `put cog in orrery`, and that an invented verb such as `fit` risks a puzzle of guessing the word. `extend action` adds a wording to a platform verb.

### 8. Rulings on lists of acts and on words (R27 to R29)
These are rulings on the draft, and nothing is built. The answers are quoted in `examination/rulings.md`.
- **R27**: several acts in one clause are written with `or` before the last: `on the player showing or giving the coin to Rook`. This settles how R15 is written after R25. It would change ADR-368, which refused `or` between acts.
- **R28**: a text names a value where it stands, `{the purse's pence}`, and in a trait by its own name, `{winds-needed}`. No word for its kind is needed. Passing a value with `with` stays for a text that needs it, with two joined by `and`. David called the session's first example for a trait, `It takes {its turns} turns.`, odd.
- **R29**: any of a thing's own words may take a `while`, one for each situation: `phrase description while the wall mark is washed:`.

### 9. Rulings on places (R30 to R33)
These are rulings on the draft, and nothing is built. The answers are quoted in `examination/rulings.md`.
- **R30**: every row of a vehicle's `position` block says when it holds, and the `otherwise` row goes. David put back today's row form in place of the session's: "nope: when the lever is raised: the Well Bottom". It would change ADR-366 D5a.
- **R31**: a room may have several exits in one direction when each has its own `while`. Two with no `while` stay an error. It would change ADR-360 D3a.
- **R32**: a piece of scenery may be in several regions, rooms, or both: `in the Camp and the Road`. It would change ADR-374 D2.
- **R33**: `when the ferry arrives at the Island` is added, in the vehicle's block or the place's. It runs on the turn of the arrival, after the platform's own line. This is an addition and not a trim. David: "need new syntax".

### 10. Asked and not answered: talking (R34 to R37)
Nothing here is decided.
- **R34**, recorded in `examination/rulings.md` as asked, with no answer: whether a question may be asked only when it matters. The session's proposal is `then asks the-supper when Alf is hungry`, and `then asks` in a clause.
- **R35, R36 and R37** have not been put to David. They are named in the report's list of questions: a piece of a tale that waits until the player asks; being told, as against being asked; and one situation for all of a person's topics.

### 11. Whose work this is
David, today: "Claude is a code gen tool, but not a designer or author of anything". It is a standing rule: no commit carries a Claude co-author line. The designs and rulings here are David's; the session's part is drafts, checks and proposals. ed2761c74 was amended to take the lines out. b0da2b65a and 8c840f757 still have one. David has been told and has not answered.

### 12. Two of the session's own proposals were mistakes
- It proposed cutting `opens when unlocked`, which ADR-392 D4 decided and which is built. David: "that question is very concerning - that was an older design decision fully implemented".
- It asked what `unlisted` should mean without telling him that ADR-369 had settled it.

Look up the decision behind a form before proposing to change it. D29 now requires that.

### 13. The three sets have modules of their own
They are in `matrix-conditions.mjs`, `matrix-names.mjs` and `matrix-values.mjs`, with the table writing they share in `matrix-sheet.mjs`. Their tests are in `matrix-sets.test.mjs`. The plan's deliverable put the fixtures in `matrix.test.mjs`; the phase's Files line was extended to name the new files, and its Demonstrated line says where the tests are.

## Next Phase
- **First**: put R34 to David again, then R35, R36 and R37, one at a time. Each needs complete code, what the player sees, who decided today's form, and a recommendation. For R34, include what happens today inside `select` and `first time` (K24).
- **Phase 18**: "A person's inner life — what a person is like, and what moves them". CURRENT, and not started.
- **Tier**: Large (400 tool-call budget)
- **Entry state**: met. Phases 6 to 9 are DONE, and David has been shown the Phase 17 report.
- **Start from**: the map of forms for `inner-life`, the matters listed under the phase in the plan, and the decision behind each form before any change to it is proposed (D29).

**Waiting on David**:
- R34, then R35 to R37.
- Whether Phase 11 of the paused plan, `docs/work/every-actor-remembers/plan.md`, is finished before the examination goes on (D20).
- Whether to take the co-author line off b0da2b65a and 8c840f757. It would rewrite those two commits and every one after them. None was pushed when this was written, and a push follows this write; after it, the change needs a forced push.

## Open Items

### Short Term
- None filed. The plan files no GitHub issue before Phase 28, and then only what David says to file. The faults above are in the three rules documents, the Phase 10 to 17 reports and `examination/matrix/*-causes.json` until then.

### Long Term
- None filed. Two issues already open are about faults this phase met again: 769 (a `while` on `define phrase` is ignored by a `phrase` statement) and 771 (trait fields). Issue 771 already records two of the faults listed above: a passed value read when the text is printed, and a second `with` on a trait line that is lost. The names and values documents now cite issues 771 and 242 (changed after the first write of this summary); the faults are new to the friction entries only. Its account of the second `with`, dropped without a word, differs from `values.md`, which has it refused or failing in play.

## Files Modified

All under `docs/work/chord-elegance/`:
- `tools/matrix.mjs` - the three new sets
- `tools/matrix-sheet.mjs`, `tools/matrix-conditions.mjs`, `tools/matrix-names.mjs`, `tools/matrix-values.mjs` - new
- `tools/matrix-sets.test.mjs` - new, 9 tests
- `tools/fixtures/examination/` - new: `matrix-conditions.txt`, `matrix-names.txt`, `matrix-values.txt`
- `examination/matrix/` - new for each set: templates (`.txt`), `-base.story`, `-causes.json`, `-results.json`
- `examination/rules/` - new: `conditions.md`, `names.md`, `values.md`
- `examination/areas/things-and-names.md` - new, the Phase 10 report
- `examination/probes/tn-*/` - new, six probe stories with their scripts and trees
- `examination/areas/clauses-and-statements.md` - new, the Phase 11 report
- `examination/probes/cl-*/` - new, four probe stories with their scripts and trees
- `examination/areas/conditions.md` - new, the Phase 12 report
- `examination/probes/cn-*/` - new, two probe stories with their scripts and trees
- `examination/areas/states-and-time.md` - new, the Phase 13 report
- `examination/probes/st-*/` - new, two probe stories with their scripts and trees
- `examination/areas/traits-and-actions.md` - new, the Phase 14 report
- `examination/probes/tr-*/` - new, two probe stories with their scripts and trees
- `examination/areas/words.md` - new, the Phase 15 report
- `examination/probes/wd-*/` - new, two probe stories with their scripts and trees
- `examination/areas/places.md` - new, the Phase 16 report
- `examination/probes/pl-*/` - new, three probe stories with their scripts and trees
- `examination/areas/talking.md` - new, the Phase 17 report
- `examination/probes/tk-*/` - new, two probe stories with their scripts and trees
- `examination/rulings.md` - R4 to R33 answered, R34 asked
- `examination/README.md` - the new tables and commands, and D29
- `plan.md` - Phases 9 to 17 DONE, Phase 18 CURRENT, D29 with David's order, D27, Phases 20 to 22, 24 and 26

The Phase 9 files landed in b0da2b65a. The Phase 10 files and the plan change landed in 8c840f757. R12 to R14 and the changes they made to the Phase 10 report landed in ed2761c74. The Phase 11 report, its four probes, R15 and R16 landed in 1009643e6. The Phase 12 report, its two probes, and R17 to R20 landed in aa58f5207. The Phase 13 report, its two probes, R21 to R24 and the plan's changes landed in e5f451bfa. The Phase 14 report, its two probes, R25 and R26, and the changes they made to the Phase 11 report and the plan landed in ef9544dc3. The Phase 15 report, its two probes, R27 to R29, and the changes to the Phase 11 report and the plan landed in 22f6f2ae8. The Phase 16 report, its three probes, R30 to R33 and the plan's changes landed in 631d23593. The Phase 17 report, its two probes, R34 as asked and the plan's changes are staged by the next commit.

## Notes

**Not run**: the platform's test suites. Nothing in `packages/` or `website/` changed.

**Points the rulings leave open**, found when this summary was written or revised:
- R25 keeps a clause with one thing in it as it is. So it does not say whether `on the player pouring` in the bowl's block still answers POUR JAR INTO BOWL, which is the case David found unclear.
- R25 does not say which thing answers when both have a clause that fits, nor how a trait's clause names its owner.
- R28 does not say what `{winds-needed}` prints when a phrase has the same name as the value. The guide already uses `{weather}` for a phrase.
- R29 does not say which words are printed when two situations hold at once (R18 has the first from the top for clauses), nor whether a trait's own line is printed when none of the thing's situations holds.
- R30 does not say where a vehicle is at the start when no row holds, nor which row wins when two hold. That it stays where it is when no row holds was the session's proposal; David's answer corrected the row's form and did not mention it.
- R31 does not say what happens when two of the conditions hold at once, nor whether one exit with a `while` may stand beside one without. It also needs `while` on an exit through a door, which does not compile today (issue 1022).
- R33 does not say whether it runs for a vehicle that is at the place when the story begins.

**Limit of the search for "new"**: a fault is marked new when no friction entry was found that logs it. Another may describe it in other words.

**Session duration**: about 40 minutes to the second checkpoint at 11:03; the third was at 17:53, the fourth at 18:09, the fifth at 18:38, the sixth at 19:01, the seventh at 19:22, the eighth at 19:38, the ninth at 19:58 and this last write at 20:03

**Approach**: templates and a tool first, with fixtures it must report as faulty; then the tables; then the rules, written by hand from the tables. Phases 10 to 17 used those tables, the census and twenty-three probes.

---

## Session Metadata

- **Session**: e84ed0
- **Status**: INCOMPLETE
- **Blocker**: the four questions of the talking report wait for David's answers. The plan itself has ten phases left.
- **Blocker Category**: Other: waiting on rulings
- **Estimated Remaining**: four answers, then ten phases (18 to 21 and 23 to 28; 22 is ABANDONED). No figure in hours: the pace depends on David's rulings.
- **Rollback Safety**: safe to revert
- **Commits**: b0da2b65a (Phase 9), 8c840f757 (Phase 10 and the plan change), ed2761c74 (R12 to R14), 1009643e6 (Phase 11), aa58f5207 (Phase 12), e5f451bfa (Phase 13), ef9544dc3 (Phase 14), 22f6f2ae8 (Phase 15), 631d23593 (Phase 16) — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261229-1024-every-actor-remembers.md`

## Dependency/Prerequisite Check

- **Prerequisites met**: Phase 8's `tools/matrix.mjs`, and the K-numbers and friction entries the causes are matched to; for Phases 10 to 17, the map of forms and the tables of Phases 8 and 9
- **Prerequisites discovered**: the decision record behind each form has to be read before a change to it is proposed (D29)

## Architectural Decisions

- No ADR was written or changed.
- R4 and R5 would change ADR-242 and ADR-409, R12 would change ADR-369 D3, R14 would change the bracketed list that came with ADR-215, R15 would change ADR-372 D1 and R16 would change ADR-394 D9, and R17 to R20 would change the grammar-log rows for `must`, `refuse when` and story actions, R22 would change ADR-325 D3, and R24 the ruling of 2026-07-11 on state names (D9), and R25 the way ADR-372 D1 writes the other thing, and R27 the comma list of ADR-368, and R30 would change ADR-366 D5a, R31 ADR-360 D3a and R32 ADR-374 D2, but only in a later plan that builds them. All stand until then.
- ADR-327 D10, ADR-369 (on `unlisted`) and ADR-392 D4 were confirmed.

## Mutation Audit

- Files with state-changing logic modified: `tools/matrix.mjs` and `tools/matrix-sheet.mjs`, which write the results files and the tables
- Tests verify actual state mutations (not just events): NO, in part. `matrix-sets.test.mjs` tests that `writeSheet` writes a file and keeps its hand-written part (it calls `writeSheet` twice on one file; passed 2026-12-29 11:02). No test covers the `--set` runs that write the results files.
- If NO: a test that a `--set` run writes its results file

## Test Coverage Delta

- Tests added: 9 (counted in `matrix-sets.test.mjs`)
- Tests passing before: 109 (118 less the 9 added) → after: 118 (evidence: `node --test docs/work/chord-elegance/tools/*.test.mjs`, 118 pass, 0 fail, run again 2026-12-29 20:02, after the last change to the tools at 10:39)
- Citations: `evidence.mjs` on `examination/rules`, 5 documents, 95 citations, 0 problems, 2026-12-29 10:42
- Phase 10 report: `forms.mjs --coverage things-and-names`, 41 forms, 0 problems; `evidence.mjs`, 33 source citations, 48 probe citations, 6 probes played, 0 problems; run again 2026-12-29 17:53 after R12 to R14 were folded in, with the same counts
- Phase 11 report: `forms.mjs --coverage clauses-and-statements`, 27 forms, 0 problems; `evidence.mjs`, 24 source citations, 27 probe citations, 4 probes played, 0 problems; run 2026-12-29 18:08
- Phase 12 report: `forms.mjs --coverage conditions`, 15 forms, 0 problems; `evidence.mjs`, 10 source citations, 20 probe citations, 2 probes played, 0 problems; run 2026-12-29 18:38
- Phase 13 report: `forms.mjs --coverage states-and-time`, 12 forms, 0 problems; `evidence.mjs`, 8 source citations, 15 probe citations, 2 probes played, 0 problems; run 2026-12-29 19:01
- Phase 11 report again, after R25: the same counts, 0 problems; run 2026-12-29 19:22
- Phase 14 report: `forms.mjs --coverage traits-and-actions`, 16 forms, 0 problems; `evidence.mjs`, 8 source citations, 17 probe citations, 2 probes played, 0 problems; run 2026-12-29 19:22
- Phase 11 report again, after R27: `evidence.mjs`, the same counts, 0 problems; run 2026-12-29 19:37
- Phase 15 report: `forms.mjs --coverage words`, 19 forms, 0 problems; `evidence.mjs`, 12 source citations, 21 probe citations, 2 probes played, 0 problems; run 2026-12-29 19:37
- Phase 16 report: `forms.mjs --coverage places`, 27 forms, 0 problems; `evidence.mjs`, 19 source citations, 23 probe citations, 3 probes played, 0 problems; run 2026-12-29 19:57
- Phase 16 probes under `./sharpee test`, run 2026-12-29 about 19:58: `pl-map` exit 1 (1 derived failure, K8), `pl-carry` exit 0, `pl-sea` exit 0
- Phase 17 report: `forms.mjs --coverage talking`, 15 forms, 0 problems; `evidence.mjs`, 14 source citations, 19 probe citations, 2 probes played, 0 problems; run again after the slips were fixed (18 probe citations at 20:02, before)
- Phase 17 probes under `./sharpee test`: `tk-asking` exit 0, `tk-pieces` exit 0; run 2026-12-29 about 20:05
- Known untested areas: the writing of results files by the `--set` runs

---

**Progressive update**: checkpoint 2026-12-29 10:43 — first write; Phase 9 done, Phase 10 not started

**Progressive update**: checkpoint 2026-12-29 11:03 — Phase 10 done, R4 to R12 recorded, the plan changed by D29, Phase 11 not started

**Progressive update**: checkpoint 2026-12-29 17:53 — R12 to R14 answered, the Phase 10 report now 35 keep and 6 reword, Phase 11 agreed and not started

**Progressive update**: checkpoint 2026-12-29 18:09 — Phase 11 done, R15 and R16 recorded, the co-author rule recorded, Phase 12 not started

**Progressive update**: checkpoint 2026-12-29 18:38 — Phase 12 done, R17 to R20 and David's order recorded, Phase 13 not started

**Progressive update**: checkpoint 2026-12-29 19:01 — Phase 13 done, R21 to R24 recorded, Phase 14 not started

**Progressive update**: checkpoint 2026-12-29 19:22 — Phase 14 done, R25 and R26 recorded, the Phase 11 report now 24 keep and 3 reword, Phase 15 not started

**Progressive update**: checkpoint 2026-12-29 19:38 — Phase 15 done, R27 to R29 recorded, Phase 16 not started

**Progressive update**: checkpoint 2026-12-29 19:58 — Phase 16 done, R30 to R33 recorded, Phase 17 not started

**Progressive update**: session completed 2026-12-29 20:03 — Phase 17 done, R34 asked and not answered, R35 to R37 not yet put to David, Phase 18 not started

## Activity Log (auto-captured)
```
[16:25:41] BUILD: Build passed — npx tsc --noEmit 2>&1 | tail -20
[16:26:55] EDIT: File changed via Bash — docs/context/session-20261229-1024-every-actor-remembers.md
[16:28:34] EDIT: File changed via Bash — docs/work/chord-elegance/examination/matrix/conditions-base.story
[16:28:34] EDIT: File changed via Bash — docs/work/chord-elegance/examination/matrix/conditions.txt
[16:29:42] EDIT: File changed via Bash — docs/work/chord-elegance/examination/matrix/conditions-results.json
[16:29:42] EDIT: File changed via Bash — docs/work/chord-elegance/examination/rules/conditions.md
[16:29:42] EDIT: File changed via Bash — docs/work/chord-elegance/tools/matrix-conditions.mjs
[16:29:42] EDIT: File changed via Bash — docs/work/chord-elegance/tools/matrix-sheet.mjs
[16:29:42] EDIT: File changed via Bash — docs/work/chord-elegance/tools/matrix.mjs
[16:32:16] EDIT: File changed via Bash — docs/work/chord-elegance/examination/matrix/names-base.story
[16:33:57] EDIT: File changed via Bash — docs/work/chord-elegance/examination/matrix/names-results.json
[16:33:57] EDIT: File changed via Bash — docs/work/chord-elegance/examination/matrix/names.txt
[16:33:57] EDIT: File changed via Bash — docs/work/chord-elegance/examination/rules/names.md
[16:33:57] EDIT: File changed via Bash — docs/work/chord-elegance/tools/matrix-names.mjs
[16:35:20] EDIT: File changed via Bash — docs/work/chord-elegance/examination/matrix/values-base.story
[16:35:20] EDIT: File changed via Bash — docs/work/chord-elegance/examination/matrix/values-results.json
[16:35:20] EDIT: File changed via Bash — docs/work/chord-elegance/examination/matrix/values.txt
[16:35:20] EDIT: File changed via Bash — docs/work/chord-elegance/examination/rules/values.md
[16:35:20] EDIT: File changed via Bash — docs/work/chord-elegance/tools/matrix-values.mjs
[16:38:31] EDIT: File changed via Bash — docs/work/chord-elegance/examination/matrix/conditions-causes.json
[16:38:31] EDIT: File changed via Bash — docs/work/chord-elegance/examination/matrix/names-causes.json
[16:38:31] EDIT: File changed via Bash — docs/work/chord-elegance/examination/matrix/values-causes.json
[16:39:25] EDIT: File changed via Bash — docs/work/chord-elegance/tools/fixtures/examination/matrix-conditions.txt
[16:39:25] EDIT: File changed via Bash — docs/work/chord-elegance/tools/fixtures/examination/matrix-names.txt
[16:39:25] EDIT: File changed via Bash — docs/work/chord-elegance/tools/fixtures/examination/matrix-values.txt
[16:39:25] EDIT: File changed via Bash — docs/work/chord-elegance/tools/matrix-sets.test.mjs
[16:40:48] EDIT: File changed via Bash — docs/work/chord-elegance/examination/README.md
[16:41:15] EDIT: File changed via Bash — docs/work/chord-elegance/plan.md
[16:44:41] GIT: Git operation — cd /Users/david/repos/sharpee && python3 -I - <<'E'
p='docs/context/session-2026
[16:45:34] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tn-common/tn-common.play
[16:45:34] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tn-common/tn-common.story
[16:45:34] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tn-common/tn-common.tests/3ri129n3.json
[16:45:34] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tn-common/tn-common.tests/manifest.json
[16:45:34] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tn-names/tn-names.play
[16:45:34] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tn-names/tn-names.story
[16:45:34] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tn-names/tn-names.tests/3ri129n3.json
[16:45:34] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tn-names/tn-names.tests/manifest.json
[16:45:34] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tn-people/tn-people.play
[16:45:35] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tn-people/tn-people.story
[16:45:35] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tn-people/tn-people.tests/3ri129n3.json
[16:45:35] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tn-people/tn-people.tests/manifest.json
[16:45:35] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tn-rare/tn-rare.play
[16:45:35] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tn-rare/tn-rare.story
[16:45:35] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tn-rare/tn-rare.tests/3ri129n3.json
[16:45:35] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tn-rare/tn-rare.tests/manifest.json
[16:45:35] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tn-where/tn-where.play
[16:45:35] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tn-where/tn-where.story
[16:45:35] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tn-where/tn-where.tests/3ri129n3.json
[16:45:35] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tn-where/tn-where.tests/manifest.json
[16:48:20] EDIT: File changed via Bash — docs/work/chord-elegance/examination/areas/things-and-names.md
[16:48:20] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tn-doors/tn-doors.play
[16:48:20] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tn-doors/tn-doors.story
[16:48:20] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tn-doors/tn-doors.tests/3ri129n3.json
[16:48:20] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tn-doors/tn-doors.tests/manifest.json
[16:48:50] EDIT: File changed via Bash — docs/work/chord-elegance/examination/rulings.md
[16:49:07] EDIT: File changed via Bash — docs/work/chord-elegance/plan.md
[17:01:50] EDIT: File changed via Bash — docs/work/chord-elegance/examination/README.md
[17:04:01] EDIT: File changed via Bash — docs/context/session-20261229-1024-every-actor-remembers.md
[17:05:09] GIT: Git operation — { echo docs/context/session-20261229-1024-every-actor-remembers.md; echo docs/wo
[23:36:39] EDIT: File changed via Bash — docs/work/chord-elegance/examination/areas/things-and-names.md
[23:36:39] EDIT: File changed via Bash — docs/work/chord-elegance/examination/rulings.md
[23:50:08] EDIT: File changed via Bash — docs/work/chord-elegance/plan.md
[23:54:10] EDIT: File changed via Bash — docs/context/session-20261229-1024-every-actor-remembers.md
[23:54:35] EDIT: File written — .commit-files
[23:54:35] EDIT: File written — .commit-msg
[23:54:37] GIT: Git operation — bash /Users/david/.claude/scripts/git-commit.sh
[23:55:13] BUILD: Build failed — cd /Users/david/repos/sharpee/docs/work/chord-elegance/examination; mk(){ mkdir 
[23:55:13] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/cl-choosing/cl-choosing.play
[23:55:13] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/cl-choosing/cl-choosing.story
[23:55:13] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/cl-choosing/cl-choosing.tests/3ri129n3.json
[23:55:13] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/cl-choosing/cl-choosing.tests/manifest.json
[23:55:13] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/cl-heads/cl-heads.play
[23:55:13] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/cl-heads/cl-heads.story
[23:55:13] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/cl-heads/cl-heads.tests/3ri129n3.json
[23:55:13] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/cl-heads/cl-heads.tests/manifest.json
[23:55:13] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/cl-statements/cl-statements.play
[23:55:13] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/cl-statements/cl-statements.story
[23:55:13] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/cl-statements/cl-statements.tests/3ri129n3.json
[23:55:13] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/cl-statements/cl-statements.tests/manifest.json
[23:55:33] TEST: Tests ran (status unverified) — cd /Users/david/repos/sharpee; E=docs/work/chord-elegance/examination; python3 -
[23:55:33] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/cl-role/cl-role.play
[23:55:33] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/cl-role/cl-role.story
[23:55:33] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/cl-role/cl-role.tests/3ri129n3.json
[23:55:33] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/cl-role/cl-role.tests/manifest.json
[23:56:36] EDIT: File changed via Bash — docs/work/chord-elegance/examination/areas/clauses-and-statements.md
[23:56:55] EDIT: File changed via Bash — docs/work/chord-elegance/examination/rulings.md
[23:56:55] EDIT: File changed via Bash — docs/work/chord-elegance/plan.md
[00:05:11] GIT: Git operation — cd /Users/david/repos/sharpee; S=/private/tmp/claude-501/s/565719766862/scratchp
[00:09:39] EDIT: File changed via Bash — docs/context/session-20261229-1024-every-actor-remembers.md
[00:10:08] EDIT: File written — .commit-files
[00:10:08] EDIT: File written — .commit-msg
[00:10:09] GIT: Git operation — bash /Users/david/.claude/scripts/git-commit.sh
[00:10:41] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/cn-asks/cn-asks.play
[00:10:41] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/cn-asks/cn-asks.story
[00:10:41] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/cn-asks/cn-asks.tests/3ri129n3.json
[00:10:41] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/cn-asks/cn-asks.tests/manifest.json
[00:10:41] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/cn-requires/cn-requires.play
[00:10:41] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/cn-requires/cn-requires.story
[00:10:41] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/cn-requires/cn-requires.tests/3ri129n3.json
[00:10:41] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/cn-requires/cn-requires.tests/manifest.json
[00:11:23] EDIT: File changed via Bash — docs/work/chord-elegance/examination/areas/conditions.md
[00:11:39] EDIT: File changed via Bash — docs/work/chord-elegance/examination/rulings.md
[00:11:39] EDIT: File changed via Bash — docs/work/chord-elegance/plan.md
[00:39:19] EDIT: File changed via Bash — docs/context/session-20261229-1024-every-actor-remembers.md
[00:39:50] EDIT: File written — .commit-files
[00:39:50] EDIT: File written — .commit-msg
[00:39:52] GIT: Git operation — bash /Users/david/.claude/scripts/git-commit.sh
[00:40:11] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/st-states/st-states.play
[00:40:11] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/st-states/st-states.story
[00:40:11] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/st-states/st-states.tests/3ri129n3.json
[00:40:11] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/st-states/st-states.tests/manifest.json
[00:40:11] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/st-time/st-time.play
[00:40:11] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/st-time/st-time.story
[00:40:11] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/st-time/st-time.tests/3ri129n3.json
[00:40:11] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/st-time/st-time.tests/manifest.json
[00:40:45] EDIT: File changed via Bash — docs/work/chord-elegance/examination/areas/states-and-time.md
[00:41:01] EDIT: File changed via Bash — docs/work/chord-elegance/examination/rulings.md
[00:41:01] EDIT: File changed via Bash — docs/work/chord-elegance/plan.md
[01:02:20] EDIT: File changed via Bash — docs/context/session-20261229-1024-every-actor-remembers.md
[01:03:18] GIT: Git operation — cat > /private/tmp/claude-501/s/565719766862/scratchpad/fix.py <<'EOF'
p='docs/c
[01:03:37] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tr-traits/tr-traits.play
[01:03:37] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tr-traits/tr-traits.story
[01:03:37] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tr-traits/tr-traits.tests/3ri129n3.json
[01:03:37] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tr-traits/tr-traits.tests/manifest.json
[01:03:37] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tr-verbs/tr-verbs.play
[01:03:37] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tr-verbs/tr-verbs.story
[01:03:37] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tr-verbs/tr-verbs.tests/3ri129n3.json
[01:03:37] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tr-verbs/tr-verbs.tests/manifest.json
[01:04:13] EDIT: File changed via Bash — docs/work/chord-elegance/examination/areas/traits-and-actions.md
[01:04:29] EDIT: File changed via Bash — docs/work/chord-elegance/examination/rulings.md
[01:04:29] EDIT: File changed via Bash — docs/work/chord-elegance/plan.md
[01:18:24] EDIT: File changed via Bash — docs/work/chord-elegance/examination/areas/clauses-and-statements.md
[01:23:32] EDIT: File changed via Bash — docs/context/session-20261229-1024-every-actor-remembers.md
[01:24:20] EDIT: File edited — docs/context/session-20261229-1024-every-actor-remembers.md
[01:24:21] EDIT: File edited — docs/context/session-20261229-1024-every-actor-remembers.md
[01:24:21] EDIT: File written — .commit-files
[01:24:21] EDIT: File written — .commit-msg
[01:24:23] GIT: Git operation — bash /Users/david/.claude/scripts/git-commit.sh
[01:27:07] EDIT: File changed via Bash — docs/work/chord-elegance/examination/areas/clauses-and-statements.md
[01:27:07] EDIT: File changed via Bash — docs/work/chord-elegance/examination/rulings.md
[01:27:29] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/wd-things/wd-things.play
[01:27:29] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/wd-things/wd-things.story
[01:27:29] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/wd-things/wd-things.tests/3ri129n3.json
[01:27:29] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/wd-things/wd-things.tests/manifest.json
[01:27:29] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/wd-words/wd-words.play
[01:27:29] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/wd-words/wd-words.story
[01:27:29] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/wd-words/wd-words.tests/3ri129n3.json
[01:27:29] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/wd-words/wd-words.tests/manifest.json
```

## Activity Log (auto-captured)
```
[01:28:03] EDIT: File changed via Bash — docs/context/session-20261229-1024-every-actor-remembers.md
[01:28:03] EDIT: File changed via Bash — docs/work/chord-elegance/examination/areas/words.md
[01:28:25] EDIT: File changed via Bash — docs/work/chord-elegance/plan.md
[01:39:29] GIT: Git operation — cd /Users/david/repos/sharpee; { echo docs/context/session-20261229-1024-every-a
[01:39:52] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/pl-carry/pl-carry.play
[01:39:52] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/pl-carry/pl-carry.story
[01:39:52] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/pl-carry/pl-carry.tests/3ri129n3.json
[01:39:52] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/pl-carry/pl-carry.tests/manifest.json
[01:39:52] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/pl-map/pl-map.play
[01:39:52] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/pl-map/pl-map.story
[01:39:52] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/pl-map/pl-map.tests/3ri129n3.json
[01:39:52] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/pl-map/pl-map.tests/manifest.json
[01:39:52] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/pl-sea/pl-sea.play
[01:39:52] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/pl-sea/pl-sea.story
[01:39:52] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/pl-sea/pl-sea.tests/3ri129n3.json
[01:39:52] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/pl-sea/pl-sea.tests/manifest.json
[01:41:38] EDIT: File changed via Bash — docs/work/chord-elegance/examination/areas/places.md
[01:42:03] EDIT: File changed via Bash — docs/work/chord-elegance/examination/rulings.md
[01:42:03] EDIT: File changed via Bash — docs/work/chord-elegance/plan.md
[01:58:08] EDIT: File changed via Bash — docs/context/session-20261229-1024-every-actor-remembers.md
[01:58:53] EDIT: File edited — docs/context/session-20261229-1024-every-actor-remembers.md
[01:58:58] GIT: Git operation — git status --porcelain --untracked-files=all | cut -c4- > .commit-files && cat >
[01:59:28] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tk-asking/tk-asking.play
[01:59:28] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tk-asking/tk-asking.story
[01:59:28] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tk-asking/tk-asking.tests/3ri129n3.json
[01:59:28] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tk-asking/tk-asking.tests/manifest.json
[01:59:28] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tk-pieces/tk-pieces.play
[01:59:28] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tk-pieces/tk-pieces.story
[01:59:28] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tk-pieces/tk-pieces.tests/3ri129n3.json
[01:59:28] EDIT: File changed via Bash — docs/work/chord-elegance/examination/probes/tk-pieces/tk-pieces.tests/manifest.json
[02:00:40] EDIT: File changed via Bash — docs/work/chord-elegance/examination/areas/talking.md
[02:00:58] EDIT: File changed via Bash — docs/work/chord-elegance/examination/rulings.md
[02:00:58] EDIT: File changed via Bash — docs/work/chord-elegance/plan.md
[02:03:56] EDIT: File changed via Bash — docs/context/session-20261229-1024-every-actor-remembers.md
[02:05:26] GIT: Git operation — bash /Users/david/.claude/scripts/git-commit.sh && echo "--- trailer check (betw
[02:05:30] GIT: Git operation — git push origin every-actor-remembers; git status; git log -1 --format='%H'
```
