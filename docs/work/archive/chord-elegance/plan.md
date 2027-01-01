# Session Plan: The Chord elegance test — invented stories played to a win, then a full examination of Chord's syntax and a reduced syntax that keeps every feature

**Created**: 2026-12-29
**Plan Status**: DONE
**Approved**: 2026-12-29, session f393d2: David, "yes, approved, start on Phases 1 to 3", to the plan with the fourteen genres of D14. Work stops at the Phase 3 pilot review.
**Reviewed**: 2026-12-29, session f393d2, against the references below: no contradiction.
**Revised**: 2026-12-29, session 185942, after D19 and David's "we're not in a hurry - I want a full examination" (D20). Phases 1 to 5 are unchanged. Phases 6 to 28 are new or moved. David was asked what he meant by "variant stories", with the note that the first reading also approves this revision and starts Phase 6. He answered, session 1a5054: "I actually clarified that several ways, so we covered it". That is read as the first reading and as approval to start Phase 6 (D20). D27 is still his to rule on.
**Revised**: 2026-12-29, session e84ed0, after David's rulings R9 and R10. He was shown the four changes and answered "yes, change the plan, commit, then the first open trim". D29 holds them. Phases 20 to 22 are rewritten, D27 is settled, and the area phases go on under a stricter rule.
**Overall scope**: Phases 1 to 5 wrote 43 complete Chord stories, each played to a win, each with a log of where the language got in the way. From Phase 6 on, those stories, the grammar, its change log, the guide and small probe stories are used to examine Chord's syntax form by form: what works, what does not, what is awkward, and what an author who wants a different kind of story is missing. The examination ends in a proposed reduced syntax, written as a complete grammar draft, that is shown line by line to keep every feature built since the language's first design. It is analysis and design. No fixes, no grammar change, and nothing in `packages/` changes.
**Bounded contexts touched**: N/A — evaluation and design work. Nothing in `packages/` changes; everything this plan writes is under `docs/work/chord-elegance/`.
**Key domain language**: corpus story, friction entry, natural first attempt, puzzle manifest, reader check, ledger, feature ledger, form, area, verdict, probe story, cross-cutting rule, reduced syntax, paper test.
**Branch**: `every-actor-remembers`. The memory work under test exists only there.
**Paused for this plan**: `docs/work/every-actor-remembers/plan.md`, at its Phase 11 (David, 2026-12-29: "pause that"). It is stamped `**Superseded by**` this plan and stays resumable. Phase 28 here hands the pointer back to it (Phase 10 before the revision). Its Phase 11 has to finish before that branch can land.
**Language phase**: none. Nothing this plan writes is for a person who uses the product. The corpus and the probe stories are never published, and the logs, ledgers, examination documents, the reduced syntax draft, the report and any issues are records of the work or design documents. Nothing under `website/` changes.

## The goal, in David's words

"I want to run a massive elegance test: You will invent 100 stories, each with at least 4 actors; 20 locations; 10 objects, 5 puzzles. You can run any number of these in parallel to be efficient and if we need to run it over multiple sessions."

After Batch B, 2026-12-29: "I don't want fixes - I want to examine the chord syntax, what is working, what is not working, what is awkward, what might be missing for authors to build variant stories - keyword - I want to reduce Chord to the optimal syntax that still provides the features we've developed since June". And, shown a first survey (`syntax-examination.md`): "we're not in a hurry - I want a full examination". How these are read is D20.

On 2026-12-29, after Phase 10: "the goal of this entire exercise is to build stories that collectively implement every Chord feature". And then: "when I said reduce, I meant keep all existing features, but if possible, trim the syntax to the minimum required for an author to use those features - the assumption was that we've been running hard at adding things and I wasn't paying attention to every little detail and now I am". How these are read is D29.

## How the goal is read (told to David; he may correct it)

- **Purpose.** Find where Chord and the platform cannot say plainly what an author means. The product is a ranked findings report. Each finding carries real Chord code: what the author would naturally write, what actually compiled, and what it cost.
- **Each story is complete.** At least 20 rooms, 10 objects, 5 puzzles, and 4 people not counting the player. It compiles clean. A committed test tree plays it to a winning ending with each puzzle solved, and makes at least one wrong attempt at each puzzle.
- **Each story has a friction log, written as the work happens.** The natural first attempt is written down before compiling. Then comes what the compiler said or what play showed, then the final form. Kinds: cannot be said; said awkwardly; compiles and does the wrong thing; diagnostic misled; two ways to say one thing; platform defect. What read well is recorded too, so the report is not only complaints.
- **Diversity is fixed up front.** A catalogue of 100 premises, each assigned puzzle mechanisms, character features and world features. Every guide topic is used by several stories, and no story is a near copy of another.
- **A mechanical checker** counts rooms, objects and people from the compiled story, and puzzles from a per-story manifest tied to tree cards. It has committed fixtures it is known to fail on.
- **A second reader** checks each story's friction log against its source, looking for workarounds the writer did not log.
- **A pilot of five comes first,** reviewed with David, to settle the method and measure the cost per story. Then the rest go in parallel batches. Per-story status lives in a committed ledger, so any session can resume.
- **No changes to `packages/`.** Findings go to David before any GitHub issue is filed. A story-level compile error is part of the writing loop and is fixed freely. A platform build or test failure stops for David.

## Decisions made in this plan

**D1 — The stories live at `docs/work/chord-elegance/corpus/<id>/`, one story to a directory.**
- `test-stories/` does not fit. It allows five rooms at most, and its stories are platform test targets (`test-stories/README.md`).
- `stories/` and `branch-stories/` do not fit either. They hold real stories. Repokit resolves story names in them (`tools/repokit/src/repo.ts:143`: `stories`, then `tutorials`, then `branch-stories`). Every Chord change compiles them, and `test-stories/`, in its census.
- Nothing in the workspace, turbo, repokit or any package test reads `docs/work/`.
- The test-tree gate reads every live tree directory and skips `docs/work/archive/` (`scripts/check-test-trees.mjs:61`). So the trees are checked while this work runs and stop being checked once the plan is archived.
- `./sharpee` finds the one `.story` file in a directory, which is the layout used here.
- The corpus is not a regression floor. A later Chord change does not migrate it and a census does not count it. It records Chord 4.5.0 at the commit named in the ledger. David may rule otherwise.

**D2 — What a writer reads, and what it writes first.** Before opening any Chord document or story, the writer writes `<id>.intent.md`: every puzzle, every person's behavior and every unusual thing in the world, in plain English sentences, the way an author would say it. A writer who has read the grammar shapes its first attempt to fit the grammar, so the intent file is what the final Chord is measured against. It is never edited afterwards. The writer then reads:
1. `docs/work/chord-primer/CHORD-PRIMER.md`, for the way of working, the file shape, the tree format and the common forms. It is pinned to Chord 4.4.0.
2. The rows of `docs/architecture/chord-grammar-changes.md` dated after the 4.4.0 cut of 2026-12-18. They hold everything since, the memory lines among them. `docs/work/every-actor-remembers/release-note-entries.md` says the same for memory in plain terms.
3. The pages under `website/src/app/chord/guide/` for the topics its catalogue entry assigns.
4. `packages/chord/chord.ebnf`, when a form is in doubt.

The compiler wins over every document. Two primer rules are replaced for this corpus. Its rule 6, "stop and tell the user" when Chord cannot say something, becomes "log it, then go on" (Phase 1's writer brief). Its rule 7 does not apply, because the writer is the author here. Writers do not read `known-gaps.md` or other stories' logs, so nothing steers their first attempt.

**D3 — Which program writers run.** Writers run the in-repo `./sharpee`, which runs devkit's built output. At this branch's HEAD it prints "Sharpee 5.8.4 · Chord 4.5.0" (run 2026-12-29). The primer's `npx sharpee` and its 5.8.2 version line do not apply. Writers use these commands:
- `compose --check` after every change, through the compile wrapper (Phase 1).
- `compose -o` for the compiled story.
- `play` for quick, unseeded exploration only.
- `test --json --capture-output` over skip cards, to get seeded output that can be quoted as evidence.
- `test` as the pass/fail gate.

Writers do not run `build` or `register`. They run `claim` only on stories assigned the claims topic, always with a time limit, because issue 782 records `claim` and `test` hanging when a claim's verbs list `put`.

**D4 — Many copies can run at once, under four rules.** Measured 2026-12-29: eight runs at once, over three test stories, all exited 0. Four were `test`, two `compose`, two `play`. The two compose outputs were byte-identical, and `git status` showed nothing changed. `compose` writes only where `-o` points (`packages/devkit/src/commands/compose.ts`), and `play` and `test` write nothing. The rules:
- Each agent writes only inside its own story directory.
- Nobody rebuilds the platform while writers run: no `./repokit build`, no `pnpm build`, nothing that writes a package's `dist/`.
- Agents never write to git.
- Only the main session writes the ledger.

**D5 — Seeds.** Every tree's manifest uses seed 42. Output quoted in a friction log comes from the seeded probe, never from `play`.

**D6 — Size and cost.** No existing story is this size. The largest, counted 2026-12-29:
- Fernhill: 13 rooms, 4 people, 1,136 lines, with a tree of 19 segments and 85 cards.
- Relighting, the book's story: 10 rooms, 4 people, 1,581 lines.
- `stories/vehicles/vehicles.story`: 19 rooms in 308 lines, but it is a fixture with little prose.

Expect 1,000 to 1,800 lines per story, so 100,000 to 180,000 lines in all. The tools are fast: `compose --check` on Fernhill took 0.21 s, and `test` on a two-room test story took 0.35 s. The cost of writing a story is not known. The pilot measures it from the harness's own report for each agent: tool uses, tokens and time. `scripts/perf/survey-test-run.mjs` measures a test run if one turns out slow.

**D7 — What the checker counts.**
- A room is an entity whose kind is `room`. Each numbered room of a region counts once.
- A person is a `person` that is not `playable`.
- An object is a `thing`, `container` or `supporter` that is not `scenery`. Doors and scenery do not count.
- A puzzle is an entry in the story's puzzle manifest.

**D8 — Known gaps are matched when the findings are put together, not given to writers.**
- There are 32 open issues labelled "Other: Chord language" (for example #997, #998, #999, #675, #677, #1062), plus those labelled "Other: Chord tests".
- The OPEN ADRs that describe an unbuilt form are listed in the references below.

A finding that matches one of these is reported as known, with its number, not as new.

**D9 — Who may write this content.** David's instruction of 2026-12-29 is the grant to invent these 100 stories, puzzles and prose included, in the same way the test stories were granted on 2026-11-11. It covers this corpus only. The rules:
- No decision-record references in a story.
- Comments say something about the story's logic, or they are not there.
- Prose is plain English, not Claude shorthand.
- No real people.
- Nothing drawn from David's own works (Reflections, Secret Letter), the repository's stories, or Zork.

**D14 — The genres David named (2026-12-29).** Each has at least five stories in the catalogue, 70 in all. The other 30 are free to be anything else. A story counts toward one genre only.

| Genre | What it is likely to ask of Chord |
|---|---|
| Treasure hunt | clues found in order, maps, digging, hidden things |
| Murder mystery | alibis, who saw what and when, accusing someone, evidence |
| Ancient Egypt and hieroglyphics | signs that read differently once the player has learned them |
| Space | airlocks, air running out, places without gravity, ship systems |
| Sailing across oceans | open water, wind and heading, a crew at work, long passages |
| City with buses, cars and trains | timetables, routes, fares, vehicles that move without the player |
| Magic users | spells learned and cast, one thing turned into another |
| Mechanical engineering | machines with linked parts, settings, power passed along |
| Science and chemistry | mixing, measuring, heating, reactions, liquids |
| Religious (Amish) | community, custom, conscience, work shared by several people |
| American Civil War | divided loyalties, messages, passes and sentries, disguise |
| Northern ice-packed civilization | cold and warmth, thin ice, sleds, dark seasons |
| Tropical islands | tides, travel between islands, foraging, weather |
| Pirates | crews and mutiny, bargaining, ship to ship, buried goods |

Amish life and the Civil War, slavery included, are written with respect and accuracy, with invented people and never as a joke.

**D15 — First, second and third person (David, 2026-12-29).** He asked for every perspective, then narrowed it: "we just need a few of the non-standard perspectives and if Chord hasn't raised all three, we table the missing pieces for now". So 94 stories are in the second person, three in the first and three in the third. The engine has a perspective setting (`packages/engine/src/install/narrative/narrative-settings.ts`), and Chord has no way to set it: ADR-243 (`narration: first person`) is OPEN and not built. That gap is tabled. The six writers write their own prose in their person, log the gap once, and do not replace the platform's lines. The report lists it as known and tabled. The pilot has one of each (e013, e028).

**D16 — David's ruling on the pilot (2026-12-29, session e71aad).** He was asked whether he accepts the pilot's method and catalogue, and whether to run Batch A with ten writers at once, giving the writers the confirmed failures and then stopping to see how many findings are new. He answered: "yes, accepted, run Batch A with ten writers".
- The batches stay at 19 stories, with up to ten writers at once.
- Writers get `confirmed-failures.md`, to be opened only after the intent file and a failed first attempt. A repeat is a short entry with a `Known` field, and the tally counts repeats apart from the rest.
- Work stops after Batch A for David to look at how many findings are new. Batch B does not start without his word.

**D17 — David's ruling after Batch A (2026-12-29, session 185942).** He was asked whether to hold Batch B and discuss fixes for K19 to K22 first, which was recommended, or to run it now. He answered: "run Batch B".
- It runs as Batch A did: 19 stories, up to ten writers at once, on the same build of the platform. K19 to K22 are still in it, so repeats of them are expected.
- The ruling covers Batch B only. Batch C waits for his word.

**D18 — David's ruling after Batch B (2026-12-29, session 185942).** He was asked whether to hold Batch C and discuss fixes for the worst confirmed failures, which was recommended, or to run it now. He chose to hold. Batch C waits. A proposed fix for each of K19 to K22, K40, K42, K45 and K49 goes to him first, and nothing in `packages/` changes until he agrees to it.

**D19 — David redirects the work to the language itself (2026-12-29, session 185942).** Shown the eight proposed fixes, he answered: "I don't want fixes - I want to examine the chord syntax, what is working, what is not working, what is awkward, what might be missing for authors to build variant stories - keyword - I want to reduce Chord to the optimal syntax that still provides the features we've developed since June". So none of the fixes in `fix-proposals.md` is approved, Batch C stays on hold, and the 43 stories written so far are read as evidence about the syntax.

**D20 — How the redirected goal is read (told to David; he may correct it).** Shown a first survey, David asked for "a full examination", and said there is no hurry. The plan reads his two instructions this way:
- **The product changes.** It is now an examination of Chord's syntax, form by form, ending in a proposed reduced syntax that keeps every feature. The 43 stories are evidence. No new corpus story is written unless David rules so under D27.
- **"The features we've developed since June."** The language began with its design of 2026-07-10 (`docs/work/archive/story-language/design.md`). Every form that design set up, and every row of `docs/architecture/chord-grammar-changes.md` since, is a feature. A form removed on purpose, such as `if` and `else` on 2026-07-11, stays removed unless the reduction proposes bringing it back in so many words.
- **"Variant stories."** Read as stories of different kinds and shapes: genres the corpus has not touched, a story told mostly in conversation, one with several player characters, one in the first person, one where time is the puzzle, and so on. Two other readings are possible: one story that plays in several versions (another player character, another opening, another ending), or text that varies from one playing to the next. Asked on 2026-12-29 (session 1a5054), David said he had already clarified it several ways. His own messages of that day that bear on it are the thirteen genres he added and "every perspective (1st/2nd/3rd person)". So the first reading stands.
- **"Optimal."** The fewest forms an author has to learn. One way to write each thing, as the grammar log's "one canonical form per concept" already asks. Every form does what its words say, so the compiler refuses what it would otherwise drop. And nothing that read well in the corpus reads worse.
- **No fixes.** A confirmed failure is evidence of a place where the syntax promises what the platform does not do. None is fixed here.
- **What happens to the phases.** Phases 1 to 5 stand as written. Batches C, D and E move from Phases 6 to 8 to Phases 20 to 22 and are held (D27; settled since, see D29). The findings report and the hand-over, Phases 9 and 10 before, become Phases 27 and 28.
- **When the memory plan comes back.** As planned, Phase 28 hands the pointer back to `docs/work/every-actor-remembers/plan.md`, whose Phase 11 has to finish before that branch lands. The examination will take many sessions. If David would rather finish that Phase 11 and land the memory work first, the pointer goes back to it early, this plan is stamped `**Superseded by**` that plan and stays resumable, and the examination goes on afterwards from where it stopped.

**D21 — Where the examination writes, and what it leaves alone.**
- Everything it writes goes under `docs/work/chord-elegance/examination/`. The two exceptions are this plan and the findings report, `docs/work/chord-elegance/findings.md`, as before. Phases 20 and 21 also write the catalogue, the corpus's new stories, the ledger and the tallies.
- It never changes `packages/`, `website/`, the repository's stories, or the 43 corpus stories, which stay exactly as written.
- No grammar change is made. The reduced syntax is a draft that no compiler reads. The grammar log gains no row in this plan: a change gets its row when David approves it for building, in the plan that builds it.
- No GitHub issue is filed before Phase 28, and then only what David says to file.
- No ADR is written without first asking David whether the decision deserves one.
- A platform build or test failure stops for David (D12).

**D22 — Probe stories.**
- The main session writes them. Each has at most five rooms, like a story in `test-stories/`. Each has its own directory under `docs/work/chord-elegance/examination/probes/`, holding `<id>.story` and `<id>.play`, the layout the tools read (`docs/work/chord-elegance/tools/lib.mjs`, `storyFiles`). Each is played through `write-tree.mjs` at seed 42. Output quoted in any examination document comes from that run, never from `play`.
- Every form the census finds hardly tried (Phase 7) gets at least one probe in its area's phase. This is the answer to whether the forms the corpus hardly tried need stories of their own: small probes, written by the main session, not new twenty-room stories and not agents.
- Probes follow D9's text rules. D9's grant to invent content was given for the corpus. This plan reads it as covering the probes too, as it covered the check stories in `synthesis/checks/`. David may rule otherwise.
- Like the corpus, the probes are not a regression floor. A later Chord change does not migrate them.

**D23 — How David sees the work.**
- Each report is put in front of him as soon as it is written, so he sees findings as they come and not only at the end.
- A question about Chord's design goes to him one at a time, in plain words, with a full code example: a real block from the corpus or a repository story, written out under each option. Anything not built is marked as not built. Where what happens in play differs between options, the example says what happens turn by turn.
- Every question, and his answer with its date and his words, is kept in `docs/work/chord-elegance/examination/rulings.md`.
- The next area may start once he has seen the last area's report. His rulings may come at any time before the reduced syntax is drafted (Phase 24). A question whose answer would change how a later area is examined is asked before that area starts. He may ask instead to rule on each area before the next begins.

**D24 — The ten areas, in the order they are examined.** Every form of Chord 4.5.0 belongs to exactly one area. Phase 7's map decides where each form goes, and these are the main contents:
1. **Things and names** (`things-and-names`): creating things, kinds and trait words, names, articles, singular and plural, aka words, placement, starting state, the player role.
2. **Clauses and statements** (`clauses-and-statements`): `on` and `after`, clause heads, `while`, `once`, `before` and `after` modifiers, what a clause binds, every statement, `select`, `each`, `first time` and the other ordinal blocks, the start and opening blocks, the acting statement.
3. **Conditions** (`conditions`): every predicate, `define condition`, `any`, `each` and `no`, `must`, `refuse when`, the `when` suffix, the state words, the perception words.
4. **States and time** (`states-and-time`): states and `reversible`, story states, counters, machines, timers, sequences, chapters, every-turn clauses.
5. **Traits and actions** (`traits-and-actions`): `define trait` and its data fields, `define action` and its grammar lines, `extend action`, `remove from action`, pronouns, how a thing answers a verb.
6. **Words** (`words`): phrases, phrase sets, phrasebooks, message overrides, a thing's own phrases, prose paragraphs, markers, brackets, browser classes, the room name, the first-visit description, strategies.
7. **Places** (`places`): rooms, exits, blocked exits, doors, passages, hidden exits, regions, room groups, landings, darkness, hearing from room to room, vehicles, position blocks, expanses, sailing.
8. **Talking** (`talking`): topics, greetings, exchanges, initiative, conversation threads, continuation prompts, interruptions, manner, topic recency, who speaks first.
9. **A person's inner life** (`inner-life`): personality, temperament, mood, feelings, what a person knows and thinks, facts, topics, profiles, principles, honor and code, influence and face-acts, `spreads`, `resists`, goals, memory.
10. **The story as a whole** (`whole-story`): the story header, files, comments, `import`, grammar files, `use` and the extensions, scoring, hunger, endings, death, sound, music and images, channels, claims.

The forms most other areas lean on come first. The ten phases do not depend on one another, and David may reorder them.

**D25 — What each form's entry holds, and what a verdict has to show.**
- Every form gets these fields: what it is for; what the guide promises, quoted with its page; what it does in play, from a probe or a row of a cross-cutting table; where it is used, as counts from the census for the corpus and for the repository's stories; every friction entry about it, by id and kind; what else in Chord says the same thing; the verdict, which is keep, reword, merge into a named form, or cut, with its reason; and the feature ledger rows it carries, with where each one goes under the verdict.
- A merge passes only if the two forms are one idea to an author, not only one mechanism underneath. Ideas the story world treats as different stay apart, as doors and portals do (David, 2026-12-22: make explicit what is implicit).
- A cut says where every ledger row it carried goes. A row with nowhere to go blocks the cut.
- A verdict that reverses a recorded decision, an IMPLEMENTED ADR or an approved row of the grammar log, names it. The examination may propose the reversal. David decides.
- No verdict proposes that a story declare its own kinds (David, 2026-12-23) or that authors write extensions (David, 2026-12-22). A need that would take one is recorded as a gap.
- The first survey's figures came from text searches, and its nine reductions are one reader's judgement. Each figure and reduction is checked in the area it falls in: confirmed, corrected, or withdrawn, with the reason.

**D26 — What "keeps every feature" means.**
- Every in-force row of the feature ledger maps to a form of the reduced syntax, with a worked example, or is named as dropped, with David's ruling and its date. A row with neither is a defect in the draft.
- ADR-214's obligation holds: a capability that has a Chord surface today keeps one.
- The check is made by a tool (`ledger.mjs --walk`, Phase 26), so it is shown and not claimed.

**D27 — Batches C, D and E are held, and what becomes of them is David's choice.** Settled on 2026-12-29: about five stories, for the features no story uses (Phases 20 and 21). The rest are not written in this plan. What follows is the choice as it was put.
- The facts. Five of D14's fourteen genres have no story yet: Amish life, the Civil War, the northern ice, tropical islands and pirates. Science and chemistry has one. None of the thirty other premises is written. New faults are down to about three a story (`batch-b-review.md`).
- The measured cost. A batch of 19 stories cost about 9.8 million tokens in Batch A and again in Batch B, about 516,000 a story with its reader.
- The choices:
  - (a) Drop them. The examination rests on 43 stories in nine of the fourteen genres.
  - (b) Cut them down to about twelve stories: one from each genre not yet written, one more science story, and about six of the other premises, chosen for shapes the corpus lacks. They run as one batch in Chord 4.5.0, before the reduced syntax is drafted. About 6.2 million tokens.
  - (c) Write them later, in the reduced syntax, once it is built, as its test. That belongs to the plan that builds it.
  - (d) Run all 57 now, as first planned. About 29 million tokens.
  - (b) and (c) can go together.
- Recommended: (b) and (c). Without (b), what is missing for stories of different kinds would rest on no evidence at all for five of the genres David named. A full run in 4.5.0 would mostly meet known faults again. The premises left are best spent testing the reduced syntax once it can be compiled.
- As it stood until 2026-12-29: until he rules, Phases 20 to 22 stay PENDING and do not start. If he drops them, they are marked ABANDONED with his words. If he cuts them down, Phase 20 is rewritten to his ruling before it starts, and Phases 21 and 22 are marked ABANDONED or carried to the later plan.

**D28 — The examination needs no agents.**
- Phases 6 to 20 and 22 to 28 are done by the main session. The check on citations that the old Phase 9 gave to a separate agent is a script, `evidence.mjs` (Phase 7).
- Two places where agents could help are offered to David, not assumed. One was the stories of D27. David agreed to them on 2026-12-29, and they are Phase 21, by writers and readers under D10, as Batches A and B were. The other is Phase 25: one agent for each story rewritten on paper, given only the reduced draft and that story, so that the person who designed the syntax is not the one testing it.
- No measured figure is for a rewrite on paper. The nearest measured figure is a Batch A or Batch B writer, a mean of about 300,000 to 309,000 tokens a story. It is a guide, not a measurement.

**D29 — Every feature stays, and only the syntax is trimmed (David, 2026-12-29, session e84ed0; R9 and R10).** Where this and an earlier decision differ, this one holds.
- What the platform does for an author is the feature. Having the author write the same thing out by hand does not keep it.
- A trim is something an author no longer has to write or know in order to use a feature. A verdict of reword, merge or cut has to be one, or a ruling of David's that makes a form friendlier or clearer (R18). The examination proposes no new word as a trim.
- A form that works badly is noted as left to mend. That is no reason to change its words. That no story used a form is no reason either: it is a gap for Phase 21.
- Every trim goes to David with its history: who decided the form, when, and what uses it today, in the repository's stories as well as the corpus.
- The order of what matters is David's (2026-12-29, R18): author-friendly first, then clear, then tight. A form is never argued for because it is shorter, nor against because it takes more lines.
- The examination never proposes dropping a feature. D26 and Phase 26 record a drop only if David rules one himself.
- D20's "the compiler refuses what it would otherwise drop" is a fault to mend, and is reported as one.
- The stories together have to use every feature, each in a turn where it shows. Phase 20 checks it and Phase 21 fills the gaps, before the trimmed syntax is drafted in Phase 24. The draft is then measured against the same table: if every feature has its story, and every story can still be written, nothing was lost.

**D10 — The agents.**
- Writers and readers are general-purpose agents, run in parallel under David's authorization of 2026-12-29: "You can run any number of these in parallel".
- Each story gets one writer and one reader, never the same agent.
- An agent's final report is 15 lines at most: status, paths, counts, cost.

**D11 — How findings are ranked.** Kinds come first, in this order:
1. Compiles and does the wrong thing, and platform defects. Both do harm silently.
2. Cannot be said.
3. Diagnostic misled.
4. Said awkwardly.
5. Two ways to say one thing.

Within a kind, findings are ordered by the number of stories they occur in, then by cost. David may reorder.

**D12 — When to stop.**
- A story-level compile error is the writing loop and is fixed freely.
- A failure of `./repokit build`, a package test suite or the CLI bundle stops for David.
- A crash at play time is a platform-defect finding. It is logged with its reproduction and worked around.
- A story that cannot be finished is marked BLOCKED in the ledger, with the reason, and its batch goes on.

**D13 — Memory findings go back to the paused plan.** Phase 11 of `docs/work/every-actor-remembers/plan.md` may still change the memory texts and diagnostics. So any finding about them is copied there when it resumes (Phase 28; Phase 10 before the revision of D20).

## References consulted
- `docs/architecture/adrs/INDEX.md` — the ADR index, rebuilt for this plan on 2026-12-29: 426 records (48 OPEN, 299 IMPLEMENTED, 70 ABANDONED, 9 IGNORE, 0 without a Planning line). 55 were opened: all 48 OPEN records, whose Consequences sections were extracted and read, and the 7 IMPLEMENTED records below. ABANDONED and IGNORE records were not opened. 31 OPEN records govern platform or IDE work this plan does not do and put no constraint on it: 016, 034, 043, 049, 061, 083, 098, 100, 102, 103, 111, 112, 116, 122, 136, 139, 154, 171, 223, 281, 285, 311, 317, 319, 323, 324, 333, 354, 358, 363, 364. Rebuilt again for the revision of D20 on 2026-12-29, session 185942, with the same counts and no record unclassified. The summaries of all 48 OPEN records were read again. Six of the 31 now bear on Phase 23 and are listed below, with ten more IMPLEMENTED records that the examination's proposals would touch.
- `docs/architecture/adrs/adr-395-exploring-tests-run-on-test-stories.md` (IMPLEMENTED) — exploring tests run on test stories of five rooms or fewer, and real stories other than Dungeo do not gate. This corpus is neither kind. Running `./sharpee test` on a corpus story shows that the story is finished, never that the platform is healthy, and no platform test reads the corpus.
- `docs/architecture/adrs/adr-355-the-test-tree-is-segmented.md` (IMPLEMENTED) — a tree is a `<id>.tests/` directory holding a manifest and one segment file per run of cards, in canonical bytes. So trees are written through branch-tester's own writer (Phase 1), never by hand.
- `docs/architecture/adrs/adr-307-testing-tree-model-v2.md` (IMPLEMENTED) — the stored tree is the source of truth, and it is replayed at the document's seed. The puzzle manifest cites card ids in it.
- `docs/architecture/adrs/adr-293-choice-points-per-point-streams.md` (IMPLEMENTED) — one master seed makes a run repeatable, and tests can force an outcome. This is why evidence comes from the seeded probe (D5).
- `docs/architecture/adrs/adr-361-chord-syntax-is-closed-hatches-are-removed.md` (IMPLEMENTED) — Chord's syntax is closed, so every "Chord can't do this" becomes a platform request, "the intent". This test exists to find those requests. A writer may not invent a form; it logs the gap.
- `docs/architecture/adrs/adr-187-devkit-author-only-split-inrepo-build.md` (IMPLEMENTED) — `./sharpee` is the author tool and `./repokit` builds the platform. Writers use only the first (D3), and the platform build happens once, before writers start (Phase 1's entry state).
- `docs/architecture/adrs/adr-418-every-actor-remembers-what-it-perceives.md` (IMPLEMENTED) — the memory work under test. Its guidance holds for every story that uses memory: tell the player when a character's memory is short, and never let a fading memory block the ending.
- `docs/architecture/adrs/adr-359-every-entity-names-its-kind.md` (OPEN) — if built, it migrates "every Chord story and fixture in the repository" in one commit. D1 keeps the corpus out of such sweeps, as a frozen record. If David rules the corpus a floor instead, this ADR's migration reaches it.
- `docs/architecture/adrs/adr-419-portals-are-a-bundled-extension.md` (OPEN) — `use portals` is not built. A premise that wants a mirror or a gate is matched to this ADR at synthesis. Its test story stays under `test-stories/`, and nothing here touches it.
- `docs/architecture/adrs/adr-040-turn-based-time-progression.md` (OPEN) — no game clock is built. A premise that keeps clock time is matched here.
- `docs/architecture/adrs/adr-057-before-after-rules.md` (OPEN) — there are no story-wide before and after rules. An author who reaches for one is matched here.
- `docs/architecture/adrs/adr-127-location-scoped-interceptors.md` (OPEN) — a room cannot intercept every action done in it. Matched here.
- `docs/architecture/adrs/adr-147-equivalent-objects-and-groups.md` (OPEN) — identical objects and counting them (`take 3 coins`) are not built. Matched here.
- `docs/architecture/adrs/adr-217-chord-timer-controls.md` (OPEN) — fuses, cancel, pause and reschedule are not built. A timed puzzle that wants them is matched here.
- `docs/architecture/adrs/adr-219-liquids-and-pouring.md` (OPEN) — pouring, filling and mixing are not built. Matched here.
- `docs/architecture/adrs/adr-220-doors-and-portals.md` (OPEN) — richer doors (conditional, concealed, with a computed destination) are only partly built. Matched here.
- `docs/architecture/adrs/adr-225-parser-meta-verb-layer.md` (OPEN) — OOPS, FIND, asking for a missing object, and BRIEF and VERBOSE are not all built. A player command a tree needs and cannot type is matched here.
- `docs/architecture/adrs/adr-243-chord-story-person.md` (OPEN) — first-person and third-person narration are not built. Matched here.
- `docs/architecture/adrs/adr-246-chord-perception-predicates.md` (OPEN) — `can see` and `can reach` do not yet ask the real visibility service. A story that relies on them in the dark or while hiding is matched here.
- `docs/architecture/adrs/adr-263-standard-meters-hunger-sanity.md` (OPEN) — a sanity meter is not built. Matched here.
- `docs/architecture/adrs/adr-316-multi-turn-actions.md` (OPEN) — an action that takes several turns is not built. Matched here.
- `docs/architecture/adrs/adr-331-chord-rotation.md` (OPEN) — the rotation construct is not built. A state passed from one member of a group to the next is matched here.
- `docs/architecture/adrs/adr-381-connectors-replace-attachment.md` (OPEN) — attachment is due to be removed, and ropes and connectors are not built. A writer told to use `attached to` should know it may go. Matched here.
- `docs/architecture/adrs/adr-406-a-room-group-gives-each-room-its-own-things.md` (OPEN) — `each has the <stem>` is not built. A repeated room's furniture is matched here.
- `docs/context/project-profile.md` — Chord 4.5.0 and Sharpee 5.8.4 in the working tree; trees are segmented directories; tests are Vitest per package. The tools here are plain Node scripts tested with `node --test` beside them, so no package or workspace configuration changes.
- `docs/context/session-20261229-0428-every-actor-remembers.md` — the paused plan's next step is Phase 11. It may change the memory texts and diagnostics in `packages/chord`, so D13 sends memory findings there. Its open items are #1061 and #1062 (memory) and #996.
- `docs/proposals/code-documentation-sweep.md` — holds ACCEPTED items about code headers; none bears on this plan.
- `docs/proposals/publish-readiness-defects.md` — holds ACCEPTED items about publishing defects; none bears on this plan.

Added for the revision of D20 (2026-12-29, session 185942):
- `docs/architecture/adrs/adr-210-story-language.md` (IMPLEMENTED) — the grammar is closed and changes only through owner-approved rows in the grammar log. Published stories freeze the format, and a breaking change needs a way for stories to move. So the reduced syntax is a draft for David's approval, and every change it proposes says how an existing story would move to it (Phase 24).
- `docs/architecture/adrs/adr-214-chord-platform-parity.md` (IMPLEMENTED) — every capability the platform offers has a Chord surface. The reduction may not take away a capability's only surface (D26).
- `docs/architecture/adrs/adr-222-elegance-parity-seam-catalog.md` (IMPLEMENTED) — the story's intended behaviour is the measure, neither surface is made cruder to match the other, and the ADR authorizes no code. The examination measures forms against the corpus's intent files, and changes no code.
- `docs/architecture/adrs/adr-289-chord-routing-decided-once.md` (IMPLEMENTED) — every routing decision in a clause is made once, at its own line. The condition table of Phase 9, and any block form of `when` the examination proposes, are read against it.
- `docs/architecture/adrs/adr-325-chord-presence-and-duration.md` (IMPLEMENTED) — a timer names its turns, and a story never writes a number about one. The first survey's "one clock" (waiting written as `3 turns later`, `define timer` cut) would reverse this and David's ruling of 2026-08-23 that counted turns belong to named timers. Phase 13 puts it to him; nothing assumes it.
- `docs/architecture/adrs/adr-327-explicit-references.md` (IMPLEMENTED) — a clause head names its actor, `it` survives only in traits, the player is a role given by `change the player to`, and writing `is` after a plural name was accepted as the cost. The first survey's reductions 7 and 9 would reverse parts of it.
- `docs/architecture/adrs/adr-330-chord-chapters.md` (IMPLEMENTED) — chapters are an extension with a channel of their own. The first survey's reduction 3 would fold them into the story's states. Examined in Phase 13.
- `docs/architecture/adrs/adr-362-room-blocks-fold-for-density.md` (IMPLEMENTED) — two folds and no more: "two spellings for two things" is a recorded exception to one form for each concept, which the examination weighs rather than overlooks.
- `docs/architecture/adrs/adr-377-state-machines-are-core.md` (IMPLEMENTED) — machines are core Chord. The first survey's reduction 3 would cut `define machine`.
- `docs/architecture/adrs/adr-409-singular-and-plural-forms.md` (IMPLEMENTED) — every thing, person and door is declared singular or plural (Chord 4.2.0). The first survey's reduction 7 would reverse it, and ADR-242's `proper` with it.
- `docs/architecture/adrs/adr-359-every-entity-names-its-kind.md` (OPEN, listed above) — it also proposes that block endings follow one rule. Phase 8's table of block endings is read against that proposal.
- `docs/architecture/adrs/adr-103-choice-based-story-architecture.md`, `docs/architecture/adrs/adr-311-visual-novel-client.md`, `docs/architecture/adrs/adr-319-flashbacks.md`, `docs/architecture/adrs/adr-323-deferred-narration.md`, `docs/architecture/adrs/adr-354-the-page-an-author-lays-out.md` and `docs/architecture/adrs/adr-083-spirit-pc-paradigm.md` (OPEN) — kinds of story an author may want: choices instead of a parser, a visual novel, flashbacks, narration held back, a laid-out page, a spirit as the player. Phase 23 reads them as kinds of story. It plans nothing from them. Multi-world stories are parked until 2027 and active spirits are parked (David, 2026-12-28), so both are listed as parked.
- `docs/architecture/chord-grammar-changes.md` — 185 dated rows from 2026-07-10 to 2026-12-29: a closed set, one canonical form for each concept, every change by David's approval. The removals of 2026-07-11 took out `if`, `else` and `end if` in favour of `must`, the `when` suffix and `select`, and the row of the same date for `must` made `must` and `refuse when` one form for each polarity. The first survey's reduction 1 would bring a block form of `when` back, and its third open question would drop one of the pair. The feature ledger is built from this file (Phase 6).
- `docs/work/archive/story-language/design.md` — the language's first design (2026-07-10) and its givens. The feature ledger starts here.
- `docs/work/archive/schism/sharpee-chord-capability-matrix.md` — ADR-214's capability matrix, read in Phase 6 for any capability with a Chord surface that no log row names.
- `docs/work/chord-elegance/syntax-examination.md` — the first survey: figures from text searches, nine proposed reductions, three open questions, and its own limits. Each figure and reduction is checked again in its area (D25).
- `docs/work/chord-elegance/confirmed-failures.md`, `docs/work/chord-elegance/batch-a-review.md`, `docs/work/chord-elegance/batch-b-review.md`, `docs/work/chord-elegance/synthesis/batch-b-grouping.md`, `docs/work/chord-elegance/synthesis/known-gaps.md` and `docs/work/chord-elegance/tallies/` — the evidence so far: K1 to K59, the grouped faults, the open issues and the unbuilt decisions, and 1,955 friction entries over 43 stories (`tally.mjs --all`, 2026-12-29: 1,671 problems, 176 of them repeats of a confirmed failure, and 284 entries that read well).
- `docs/work/chord-elegance/fix-proposals.md` — set aside by David (D19). Read only for the causes it worked out.
- `docs/work/chord-elegance/catalogue.json` — of the 100 premises, the 43 written cover nine of D14's fourteen genres and none of the thirty other premises. This is the ground for D27.
- `docs/context/session-20261229-0739-every-actor-remembers.md` — the most recent session: Batch B done, Batch C held, nothing filed as an open item.
- `docs/proposals/docs-consolidation.md` — its P-9, ACCEPTED, says `docs/work/` holds the one active plan. This plan keeps everything in its own directory and archives it at the end, which agrees.
- Product ADRs not consulted (no Scope intersection): none

## Phases

Phases 1 and 2 do not depend on each other and may run in either order. Phase 3 needs both. Phases 4 and 5 needed Phase 3's ruling. All five are DONE.

From Phase 6 on (D20):
- Phases 6 and 7 do not depend on each other. Phase 8 needs Phase 7. Phase 9 needs Phase 8, because it extends Phase 8's tool.
- The ten area phases, 10 to 19, need Phases 6 to 9, and not one another (D24).
- Phase 20 needs the area phases, and Phase 21 needs Phase 20 (D29). Phase 22 is abandoned.
- Phase 23 needs Phase 21, so that the new stories' logs are evidence for the draft. Phase 24 needs Phase 23, and an answer from David to every question in `rulings.md`, or his word that a question waits.
- Phases 25 and 26 need Phase 24 and run in that order, because the walk through the ledger takes in what the paper test corrected.
- Phase 27 needs Phase 26, and Phase 28 needs Phase 27.

**What every area phase delivers (Phases 10 to 19).** Each phase names its area and the matters it has to take in. Beyond those, every area phase delivers the same things:
- `docs/work/chord-elegance/examination/areas/<area>.md`, with one entry for each form that `forms.json` puts in the area, holding every field of D25, the verdict among them. The verdict follows D29: a trim gives its history (who decided the form, when, and what uses it today), and what works badly is written as left to mend.
- A probe under `docs/work/chord-elegance/examination/probes/` (D22) for each form of the area that the census found hardly tried, and wherever a form's behaviour in play is not already shown by the tables of Phases 8 and 9.
- The area's summary: what works, with its read-well entries; what does not work; what is awkward; what is missing. Each point carries its entry ids and counts.
- Every friction entry that Phase 7 sorted to the area, cited in the report by its id.
- The first survey's figures and reductions that fall in the area, each confirmed, corrected or withdrawn (D25).
- The questions the area raises, put to David under D23 and kept in `rulings.md` with his answers as they come.
- Its exit state is always the same: `forms.mjs --coverage <area>` finds every form with all its fields and every entry cited, `evidence.mjs` finds every quote and citation in the report matching its source, and the report has been put in front of David.

### Phase 1: The instruments, the briefs and the corpus home
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The tools and written instructions every story is made and checked with
- **Entry state**: The plan is approved and `docs/context/.current-plan` names it. `./repokit build` has been run once at this branch's HEAD and finished clean; a failure stops for David. `./sharpee --version` prints "Sharpee 5.8.4 · Chord 4.5.0".
- **Deliverable**:
  - `docs/work/chord-elegance/README.md` (new). The method, decisions D1 to D15 written as the rules of the corpus, and the layout of one story's directory under `docs/work/chord-elegance/corpus/` (new). The layout is: `<id>.intent.md` (what the author meant, written before any Chord document is read); `<id>.story`; `<id>.tests/`; `<id>.puzzles.json` (the puzzle manifest); `<id>.friction.md` (the friction log); `<id>.compiles.log` (every version the compiler saw); and `<id>.reader.md` (the reader's report).
  - `docs/work/chord-elegance/writer-brief.md` (new). It covers:
    - the intent file first, then what to read (D2) and which commands to run (D3), and the rules for running in parallel (D4);
    - the loop: write one region or one puzzle at a time. Before compiling, write the natural first attempt at anything new or uncertain into the friction log. Compile through the compile wrapper. Copy what the compiler said, or what the seeded probe printed, word for word. Then write the final form, with its line in the story, and what it cost: lines, states, clauses or phrases added, and whether the puzzle had to change;
    - what to do when Chord cannot say something. Log it as "cannot be said", with what the author wanted. Then use the best form that works, or change the puzzle and say so. Never stop the story for it;
    - the six kinds plus "read well", and the fields every entry carries;
    - the text rules of D9, and ADR-418's guidance for stories that use memory.
  - `docs/work/chord-elegance/reader-brief.md` (new). The reader is given the story's intent file, its source, its friction log, its compile log and this brief, and nothing else. It compares each sentence of the intent file with the Chord that carries it out, and it looks for workarounds the log does not name: a state used only as a flag, a clause repeated across owners, a copied phrase, a construct the compile log shows rewritten with no entry, a puzzle whose shape changed between compiles. It checks that each entry's final form is in the source at the line given, and it checks the text rules. It writes `<id>.reader.md`.
  - `docs/work/chord-elegance/tools/compile.mjs` (new). It refuses to run when the story has no intent file, and records that file's hash at the first compile. It runs `./sharpee compose --check` on a story and appends two things to the compile log: the diff from the previous compile and the compiler's output. So the log shows every version of the story, in order, and the first attempt can be seen to come before its compile.
  - `docs/work/chord-elegance/tools/write-tree.mjs` (new). It writes a story's tree from a plain list of cards and branches through branch-tester's own writer (`packages/branch-tester/src/tree-document.ts#segmentTree`), so every tree is in canonical bytes.
  - `docs/work/chord-elegance/tools/check-story.mjs` (new). The mechanical checker, run on one story or on a batch (`--batch <name>`). It checks that:
    - `compose --check` is clean;
    - the counts of D7, taken from the compiled story, meet the thresholds. The defaults are 20 rooms, 4 people, 10 objects and 5 puzzles, and each threshold is an option;
    - the puzzle manifest names at least five puzzles. Each puzzle has a solving card that asserts a state, and at least one wrong-attempt card that asserts text;
    - every card id in the manifest is in the tree;
    - the main line reaches the manifest's winning ending, and the compiled story declares that ending as a win;
    - `./sharpee test` exits 0;
    - the friction log has at least one entry, and every entry has the required fields, the first attempt among them;
    - the intent file is there, and the compile log records its hash at the first compile, unchanged since;
    - the story holds no ADR reference.
  - `docs/work/chord-elegance/tools/check-story.test.mjs` (new), with fixtures in `docs/work/chord-elegance/tools/fixtures/` (new):
    - a small passing fixture, run at lowered thresholds through the real `./sharpee`;
    - failing fixtures, each built to break one rule: too few rooms, too few people, a manifest card id missing from the tree, a puzzle with no wrong attempt, an ending never reached, an ADR reference in the story, a friction entry with no first attempt, an intent file changed after the first compile. Each is asserted to be reported by the rule it breaks.

    Nothing stubs `./sharpee`. The Integration Reality Statement names this suite as the real-path test of the CLI.
  - `docs/work/chord-elegance/tools/tally.mjs` (new). It reads friction logs and counts their entries by kind, by guide topic and by construct, for one batch or for all.
  - `docs/work/chord-elegance/synthesis/known-gaps.md` (new), dated. One line for each open GitHub issue about Chord: the labels "Other: Chord language" and "Other: Chord tests", and a title search for "Chord", "sharpee test", "sharpee play", "sharpee claim" and "story-loader". One line for each OPEN ADR in the references above that describes an unbuilt form. It is used only in Phase 9.
  - `docs/work/chord-elegance/ledger.md` (new). One row per story, with these columns:
    - id, title and batch;
    - status: PENDING, WRITING, WRITTEN, CHECKED, READ, DONE or BLOCKED;
    - the checker's result;
    - entries by kind, and entries the reader found;
    - the writer's and the reader's cost: tool uses, tokens and minutes;
    - story lines and tree cards.

    A resuming session reads the ledger first. A story an ended session left at WRITING is carried on by a new writer from what is on disk.
  - Every tool begins with a header comment and documents its public functions, as `documentationStandard: always` asks.
- **Files**: `docs/work/chord-elegance/README.md` (new), `docs/work/chord-elegance/writer-brief.md` (new), `docs/work/chord-elegance/reader-brief.md` (new), `docs/work/chord-elegance/synthesis/known-gaps.md` (new), `docs/work/chord-elegance/ledger.md` (new), `docs/work/chord-elegance/corpus/` (new), `docs/work/chord-elegance/tools/` (new), `docs/work/chord-elegance/tools/compile.mjs` (new), `docs/work/chord-elegance/tools/write-tree.mjs` (new), `docs/work/chord-elegance/tools/check-story.mjs` (new), `docs/work/chord-elegance/tools/check-story.test.mjs` (new), `docs/work/chord-elegance/tools/tally.mjs` (new), `docs/work/chord-elegance/tools/fixtures/` (new), `docs/work/chord-elegance/plan.md`
- **Exit state**: The checker's suite passes. Each failing fixture is reported by the rule it was built to break, and the passing fixture passes through the real CLI. The README and both briefs are written. The ledger exists, with no rows yet.
- **Demonstration**: `node --test docs/work/chord-elegance/tools/check-story.test.mjs` passes, and its output names each failing fixture with the rule that reported it.
- **Demonstrated**: 2026-12-29, session f393d2: `node --test docs/work/chord-elegance/tools/check-story.test.mjs` gave 22 passing, 0 failures. Each planted defect was reported by its own rule: puzzle-card, puzzle-wrong, puzzle-solve, ending, adr-reference, friction, intent, compile, test, files, rooms, people, objects, puzzles. The passing story ran through the real `./sharpee`. The failing cases are made from the one committed fixture by a planted edit, not kept as seven separate directories. `./repokit build` exited 0 before it. [verified: `node --test docs/work/chord-elegance/tools/*.test.mjs`, 39 pass, 0 fail, rerun 2026-12-29 06:35; the build's exit code is reported by session, unverified, though `dist/cli/sharpee.js` is dated 05:31 that day]
- **Status**: DONE

### Phase 2: The catalogue of 100 premises
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: Spreading the 100 stories across the guide so that no two are near copies
- **Entry state**: The plan is approved. Phase 1 is not needed first.
- **Deliverable**:
  - `docs/work/chord-elegance/catalogue.json` (new), and `docs/work/chord-elegance/catalogue.md` (new) generated from it, so the two cannot disagree. There are 100 entries, with ids e001 to e100, each followed by a short slug. Each entry gives:
    - a premise in two or three plain sentences, the genre (one of D14's fourteen, or `other` with a name for it), the setting, the era, the tone and the player character;
    - at least four people, each with the character feature it uses, from the pages under `website/src/app/chord/guide/characters-and-conversation/`;
    - the world features it uses (regions, doors, vehicles, darkness, sound, open country, and the rest);
    - five puzzles, each with its mechanism from a fixed list and one line saying what the player does. The list includes key and lock, combination, hidden thing, trade, persuasion, timed, light and dark, ordering, something learned and then used, a person's memory, sound, disguise, vehicle, machine with states, and counting;
    - the guide topics it is meant to use.
  - Some premises deliberately want things Chord may not have, such as counting, relations between things, liquids and actions over several turns. That is where findings come from, and every story must still be finishable.
  - Five entries are marked as the pilot. They are chosen together to cover the widest spread of topics and mechanisms, one of them leans on memory, and they come from five different genres of D14.
  - `docs/work/chord-elegance/tools/catalogue-check.mjs` (new), with `docs/work/chord-elegance/tools/catalogue-check.test.mjs` (new) and a failing fixture. The check requires:
    - 100 unique ids;
    - in every entry, at least four people and at least five puzzles, with every mechanism taken from the list;
    - each of the guide's 76 topic pages assigned to at least three stories. The pages about running the CLI count as used by every story;
    - each mechanism used by at least five stories;
    - each of D14's fourteen genres given to at least five stories;
    - no two stories sharing both setting and first mechanism, and no two sharing more than half of their assigned topics and mechanisms.
  - Every premise follows D9.
- **Files**: `docs/work/chord-elegance/catalogue.json` (new), `docs/work/chord-elegance/catalogue.md` (new), `docs/work/chord-elegance/tools/catalogue-check.mjs` (new), `docs/work/chord-elegance/tools/catalogue-check.test.mjs` (new), `docs/work/chord-elegance/tools/fixtures/`, `docs/work/chord-elegance/plan.md`
- **Exit state**: The catalogue passes its check, and the failing fixture is reported for each rule it breaks.
- **Demonstration**: `node docs/work/chord-elegance/tools/catalogue-check.mjs` prints that the catalogue passes, with the number of stories for each topic, each mechanism and each genre. `node --test docs/work/chord-elegance/tools/catalogue-check.test.mjs` passes, with every broken rule in the fixture reported.
- **Demonstrated**: 2026-12-29, session f393d2: `catalogue-check.mjs` printed "the catalogue passes: 100 stories, 83 guide pages" (the guide has 83 pages counting section fronts, not 76), with the spread by genre, mechanism and topic. `node --test docs/work/chord-elegance/tools/*.test.mjs` gave 36 passing, 0 failures, with every planted defect reported by its own rule. [verified: `catalogue-check.mjs` passes and the tool tests give 39 pass, 0 fail (three more than when the phase closed), rerun 2026-12-29 06:35]
- **Status**: DONE

### Phase 3: The pilot — five stories, their cost measured, and the method reviewed with David
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: Settling the method and the real cost of one story before the batches
- **Entry state**: Phases 1 and 2 are DONE.
- **Deliverable**:
  - One pilot story is written first, by one writer agent, then checked and read. The briefs and tools are mended from what it shows. Then the other four are written in parallel, and each is read by its own reader agent.
  - What each reader finds is added to that story's friction log, marked as found by the reader.
  - The ledger holds a row for each of the five, with its measured cost.
  - `docs/work/chord-elegance/pilot-review.md` (new). It holds:
    - the measured cost per story: the writer's and the reader's tool uses, tokens and minutes from the harness's reports; story lines; tree cards; the number of compiles, and the size of the compile log;
    - what the method got wrong, and what was changed;
    - the friction entries so far, by kind;
    - a proposed batch size, and how many writers to run at once;
    - the catalogue, for David to look over.
  - David's ruling on the method, the batch size and the catalogue is recorded in this plan. If he changes the batch size, Phases 4 to 8 are re-cut to match.
- **Files**: `docs/work/chord-elegance/`, `docs/work/chord-elegance/pilot-review.md` (new)
- **Exit state**: All five pilot stories pass the checker. Every reader report has been added to its log. David has ruled on the method.
- **Demonstration**: `node docs/work/chord-elegance/tools/check-story.mjs --batch pilot` reports all five passing. The Demonstrated line names David's ruling and its date.
- **Demonstrated**: 2026-12-29, session e71aad: `node docs/work/chord-elegance/tools/check-story.mjs --batch pilot` gave "5 passing, 0 failures". David ruled on the method the same day: "yes, accepted, run Batch A with ten writers" (D16). [verified: `check-story.mjs --batch pilot` rerun by the summary writer, "5 passing, 0 failures", 2026-12-29 07:26; the ruling is reported by session]
- **Status**: DONE

### Phase 4: Batch A — nineteen stories
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The first nineteen stories after the pilot, in catalogue order
- **Entry state**: Phase 3 is DONE and David's ruling is recorded. No other batch has to come first.
- **Deliverable**:
  - The batch's stories are written by writer agents running in parallel, as many at once as the pilot ruling allows. Each story is checked, then read by its own reader.
  - What the readers find is added to the friction logs, and each story's ledger row is filled in.
  - `docs/work/chord-elegance/tallies/batch-a.md` (new) is written from the tally tool.
  - Any platform defect the batch found is listed for David at its end, not filed.
- **Files**: `docs/work/chord-elegance/corpus/`, `docs/work/chord-elegance/ledger.md`, `docs/work/chord-elegance/tallies/` (new)
- **Exit state**: Every story in the batch is DONE, or BLOCKED with its reason. Every DONE story passes the checker.
- **Demonstration**: `node docs/work/chord-elegance/tools/check-story.mjs --batch a` reports every DONE story in the batch passing, and the batch's tally is written.
- **Demonstrated**: 2026-12-29, session e71aad: `node docs/work/chord-elegance/tools/check-story.mjs --batch a` gave "19 passing, 0 failures", with no story BLOCKED. The tally is in `tallies/batch-a.md`: 757 problems, 83 of them repeats of a confirmed failure. The platform defects are listed in `batch-a-review.md`. [verified: `check-story.mjs --batch a` rerun by the summary writer, "19 passing, 0 failures", exit 0, 2026-12-29 07:26; the counts match `tallies/batch-a.md`]
- **Status**: DONE

### Phase 5: Batch B — nineteen stories
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The next nineteen stories in catalogue order
- **Entry state**: Phase 3 is DONE. Batch A does not have to come first.
- **Deliverable**: As in Batch A, for this batch's stories, with the tally in `docs/work/chord-elegance/tallies/batch-b.md` (new).
- **Files**: `docs/work/chord-elegance/corpus/`, `docs/work/chord-elegance/ledger.md`, `docs/work/chord-elegance/tallies/`
- **Exit state**: Every story in the batch is DONE, or BLOCKED with its reason. Every DONE story passes the checker.
- **Demonstration**: `node docs/work/chord-elegance/tools/check-story.mjs --batch b` reports every DONE story in the batch passing, and the batch's tally is written.
- **Demonstrated**: 2026-12-29, session 185942: `node docs/work/chord-elegance/tools/check-story.mjs --batch b` gave "19 passing, 0 failures", with no story BLOCKED. The tally is in `tallies/batch-b.md`: 703 problems, 93 of them repeats of a confirmed failure. The platform defects are listed in `batch-b-review.md`. [verified: `check-story.mjs --batch b` rerun by the summary writer, "19 passing, 0 failures", 2026-12-29 08:30; the counts match `tallies/batch-b.md`]
- **Status**: DONE

### Phase 6: The feature ledger — every feature built since the first design, and the form that carries it today
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The yardstick the reduced syntax is measured against: what an author can do in Chord, feature by feature, from the design of 2026-07-10 to the memory forms of 2026-12-29
- **Entry state**: David has approved this revision (D20). Phases 1 to 5 are DONE. `./sharpee --version` prints "Sharpee 5.8.4 · Chord 4.5.0". Phase 7 does not have to come first.
- **Deliverable**: `docs/work/chord-elegance/examination/feature-ledger.md` (new), with its check, and the examination's home:
  - `docs/work/chord-elegance/examination/README.md` (new): how the examination is laid out (D21), how a session picks it up where the last one stopped, and D20 to D28 written as its rules.
  - `docs/work/chord-elegance/examination/rulings.md` (new): where every question put to David, and his answer, is kept (D23).
  - The feature ledger. One row for each feature, numbered L1 onward, built from three sources:
    - the language's first design, `docs/work/archive/story-language/design.md`, for the forms it set up;
    - every dated row of `docs/architecture/chord-grammar-changes.md`, 185 at this writing;
    - the Chord ADRs those rows cite, found through `docs/architecture/adrs/INDEX.md`, wherever a row is too short to say what the feature does.
  - Each row gives:
    - what an author can do, in one plain sentence;
    - the log row, by its date and first words, and the ADR;
    - the form that carries it today, as its production name in `packages/chord/chord.ebnf`, with an example of one to three lines;
    - the guide page that promises it, under `website/src/app/chord/guide/`;
    - whether it is in force, changed by a later row, or removed, naming that row.
  - Each removal gets a row of its own, marked removed, with what replaced it: top-level `when` rules, `if` and `else`, `define flag`, the hatches, `create the player`, and the rest. A reduction that brings one back has to say so (D25).
  - Log rows that only cut a version, or that change no syntax, are listed in a closing section without a feature row, so that every log row is accounted for.
  - Any capability in `docs/work/archive/schism/sharpee-chord-capability-matrix.md` that has a Chord surface and that no log row names gets a row of its own.
  - `docs/work/chord-elegance/tools/ebnf.mjs` (new). It reads a grammar file written in the notation of `packages/chord/chord.ebnf` into its productions. It reports names used and never defined, names defined and never reached, and counts of productions, top-level blocks, statements and predicates. The ledger tool uses it, and Phase 24 runs it on the draft.
  - `docs/work/chord-elegance/tools/ledger.mjs` (new). It checks:
    - that every dated row of the grammar log is accounted for in the ledger, as a feature row or in the closing section;
    - that every production a row names is in the grammar it is checked against;
    - that every row has every field.

    Run as `--walk <walk file> --grammar <grammar file>`, it checks a walk of the ledger instead: every in-force row is carried by a form with a worked example, or is dropped by a ruling with its date, and every form named is in the grammar given. Phase 26 uses this.
  - `docs/work/chord-elegance/tools/ebnf.test.mjs` (new) and `docs/work/chord-elegance/tools/ledger.test.mjs` (new), with fixtures in `docs/work/chord-elegance/tools/fixtures/examination/` (new), each known to fail:
    - a grammar with one name used and never defined, and one production never reached;
    - a ledger missing a log row;
    - a row naming a production that does not exist;
    - a row with no in-force field;
    - a walk with an in-force row neither carried nor dropped;
    - a walk naming a form the grammar does not have.

    Each is asserted to be reported by its own rule.
  - Each tool begins with a header comment and documents its public functions, as `documentationStandard: always` asks.
  - The ledger is put in front of David with its counts of features in force, changed and removed. He may add features that no record shows.
- **Files**: `docs/work/chord-elegance/examination/` (new), `docs/work/chord-elegance/examination/README.md` (new), `docs/work/chord-elegance/examination/rulings.md` (new), `docs/work/chord-elegance/examination/feature-ledger.md` (new), `docs/work/chord-elegance/tools/ebnf.mjs` (new), `docs/work/chord-elegance/tools/ebnf.test.mjs` (new), `docs/work/chord-elegance/tools/ledger.mjs` (new), `docs/work/chord-elegance/tools/ledger.test.mjs` (new), `docs/work/chord-elegance/tools/fixtures/examination/` (new), `docs/work/chord-elegance/plan.md`
- **Exit state**: The ledger accounts for every dated row of `docs/architecture/chord-grammar-changes.md`, and every in-force row names a production that exists in `packages/chord/chord.ebnf`. Both suites pass, each fixture reported by the rule it breaks. David has seen the ledger.
- **Demonstration**: `node docs/work/chord-elegance/tools/ledger.mjs` prints that every log row is accounted for, with the number of features in force, changed and removed, and no problem. `node --test docs/work/chord-elegance/tools/ebnf.test.mjs docs/work/chord-elegance/tools/ledger.test.mjs` passes, with each planted defect reported by its own rule.
- **Demonstrated**: 2026-12-29, session 1a5054: `node docs/work/chord-elegance/tools/ledger.mjs` gave "every log row accounted for (185)" and "225 features: 126 in force as first built, 73 in force and changed since, 26 removed. 0 problems". `node --test` on `ebnf.test.mjs` and `ledger.test.mjs` passed 21 of 21, each planted defect reported by its own rule. David saw the ledger on 2026-12-29, session ca71f5: "the ledger is fine, close Phase 6 and start Phase 7". [verified: `ledger.mjs` rerun by the summary writer, 185 rows accounted for, 225 features, 0 problems; `ebnf.test.mjs` and `ledger.test.mjs` 21 pass, 0 fail, 2026-12-29 09:35]
- **Status**: DONE

### Phase 7: The map of forms and the index of evidence — every production in one area, every form counted, every friction entry sorted
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: Making "none skipped" something a tool can check: the forms each area examines, how much each is used, and which friction entries speak of it
- **Entry state**: David has approved this revision. Phase 6 does not have to come first.
- **Deliverable**: `docs/work/chord-elegance/examination/forms.json` (new), the census, and two tools that every later phase uses:
  - The map. Every form of Chord 4.5.0, each with:
    - an id and a plain name;
    - its area, one of the ten of D24;
    - the productions of `packages/chord/chord.ebnf` it covers;
    - a pattern for finding it in a story's source;
    - the guide pages that describe it.

    Productions that are only plumbing, such as tokens and separators, are listed as plumbing. Each guide page belongs to one area, so each friction entry falls in one area by its Topic field. An entry whose topic misleads is placed by hand, and listed in the same file with the reason.
  - `docs/work/chord-elegance/tools/forms.mjs` (new), which runs four ways:
    - `--check`: every production in the grammar file is in exactly one form or listed as plumbing, every form has an area, and every friction entry in the 43 corpus logs is in exactly one area. Problems are reported by rule.
    - `--census`: for each form, how many corpus stories and lines use it, and the same over the repository's stories in `stories/`, `branch-stories/`, `test-stories/` and `tutorials/`. The result is written to `docs/work/chord-elegance/examination/census.md` (new). A form used by fewer than three corpus stories and fewer than three repository stories is listed as hardly tried.
    - `--entries <area>`: every friction entry in the area, by form where the entry names one, with its kind and any `Known` field.
    - `--coverage <area>`: every form of the area has an entry in the area's report with every field of D25, and every friction entry of the area is cited there by its id. Run as `--cited <kind> <document>`, it checks instead that every entry of one kind is cited in a document (Phase 23).
  - `docs/work/chord-elegance/tools/evidence.mjs` (new). Given a document or a directory of documents, it checks two kinds of evidence:
    - it plays every probe the documents cite at seed 42, and checks that every line they quote from it appears in that run's output;
    - it checks that every `path:line` they cite exists, and that a line quoted beside it matches the source.

    How a citation and its quote are written is fixed in this phase and recorded in the examination's README. Every examination document from here on is checked by it. It takes the place of the checking agent the old Phase 9 planned (D28).
  - `docs/work/chord-elegance/tools/forms.test.mjs` (new) and `docs/work/chord-elegance/tools/evidence.test.mjs` (new), with fixtures in `docs/work/chord-elegance/tools/fixtures/examination/`, each known to fail:
    - a production in no form, and one in two forms;
    - a friction entry in no area;
    - an area report with a form that has no verdict, and one that leaves an entry uncited;
    - a probe quote that the run does not print;
    - a cited line past the end of its file;
    - a quoted line that differs from its source.

    Each is asserted to be reported by its own rule. Nothing stubs `./sharpee`: the suite drives the real CLI, which makes it the real-path test of the probe check.
  - The first survey's counts of forms, in `docs/work/chord-elegance/syntax-examination.md`, are worked out again from the census and marked confirmed or corrected in the census.
  - The census and its list of hardly tried forms are put in front of David.
- **Files**: `docs/work/chord-elegance/examination/forms.json` (new), `docs/work/chord-elegance/examination/census.md` (new), `docs/work/chord-elegance/examination/README.md`, `docs/work/chord-elegance/tools/forms.mjs` (new), `docs/work/chord-elegance/tools/forms.test.mjs` (new), `docs/work/chord-elegance/tools/evidence.mjs` (new), `docs/work/chord-elegance/tools/evidence.test.mjs` (new), `docs/work/chord-elegance/tools/fixtures/examination/`
- **Exit state**: The map places every production of `packages/chord/chord.ebnf` and sorts every friction entry, with nothing left over. `docs/work/chord-elegance/examination/census.md` is written, with its list of hardly tried forms. Both suites pass, each fixture reported by the rule it breaks.
- **Demonstration**: `node docs/work/chord-elegance/tools/forms.mjs --check` prints the number of productions, forms and friction entries, every one placed, and no problem. `node --test docs/work/chord-elegance/tools/forms.test.mjs docs/work/chord-elegance/tools/evidence.test.mjs` passes, with each planted defect reported by its own rule.
- **Demonstrated**: 2026-12-29, session ca71f5: `node docs/work/chord-elegance/tools/forms.mjs --check` gave "222 productions, 8 of them plumbing; 212 forms in 10 areas; 1955 friction entries, 130 placed by hand. 0 problems". `node --test` on `forms.test.mjs` and `evidence.test.mjs` passed 32 of 32, each planted defect reported by its own rule, with the probe played by the real `./sharpee`. The first run failed 4 of the 32 on two wrong line numbers in the new fixture document; David approved correcting them. `census.md` lists 29 forms as hardly tried. [verified: `forms.mjs --check` rerun by the summary writer, the same counts, 0 problems, 2026-12-29 10:02; `forms.test.mjs` and `evidence.test.mjs` 32 pass, 0 fail, 2026-12-29 10:03; the first run's 4 failures and David's approval are reported by session]
- **Status**: DONE

### Phase 8: The rules that cut across areas, part one — which statement works in which body, and how every block ends
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The first survey's suspicion that many failures come from one rule that holds in one place and not in another, tested for statements and the bodies that hold them
- **Entry state**: Phase 7 is DONE, so the map lists every kind of body and every statement.
- **Deliverable**: `docs/work/chord-elegance/tools/matrix.mjs` (new) and two tables:
  - The tool works from templates in `docs/work/chord-elegance/examination/matrix/` (new):
    - one for each kind of body that holds statements, as the map lists them: a thing's own `on` and `after`, a trait's, a region's, the story header's every-turn clause, a sequence step, a timer step, a machine's enter and exit, a topic row, an exchange answer, a greeting, an initiative row, a goal step, a conversation beat, an action's body, the start and opening blocks, the inside of `each`, a `select` arm, `first time`, and any others the map holds;
    - one for each statement of the grammar's `statement` production, each written so that what it does can be seen in play.

    For each pair of body and statement it writes a small story in a temporary directory, compiles it, plays it at seed 42, and records one of five outcomes: refused, with the compiler's code; ran, with what was seen; ran in part, with what was lost; silent, accepted with nothing seen; or failed in play, with the words printed. The temporary stories are deleted after the run. The templates and the table are kept.
  - `docs/work/chord-elegance/tools/matrix.test.mjs` (new), with fixtures known to fail: a template whose effect does not show in play has to be recorded as silent, not as ran, and a pair the compiler refuses has to be recorded with its code. It drives the real `./sharpee`.
  - `docs/work/chord-elegance/examination/rules/statements-by-body.md` (new). The whole table, every body against every statement. Each cell that is silent, partial or failing is matched to the confirmed failures (K-numbers) and the friction entries that met it, or marked new. Below the table, in plain sentences, come the rules it shows, such as "a `phrase` is lost wherever the clause also moves its owner", if that is what it shows.
  - `docs/work/chord-elegance/examination/rules/block-endings.md` (new). Every block form in the grammar and how it ends: its own `end` line, a shorter indent, a blank line, or the next top-level block. What the compiler does when the end is missing or wrong is probed. Each form gives its place in `packages/chord/chord.ebnf`. ADR-359's proposal that block endings follow one rule is read against it.
  - Both tables are put in front of David with the rules they show. Any design question they raise goes to him under D23.
- **Files**: `docs/work/chord-elegance/tools/matrix.mjs` (new), `docs/work/chord-elegance/tools/matrix.test.mjs` (new), `docs/work/chord-elegance/examination/matrix/` (new), `docs/work/chord-elegance/examination/rules/` (new), `docs/work/chord-elegance/examination/rules/statements-by-body.md` (new), `docs/work/chord-elegance/examination/rules/block-endings.md` (new), `docs/work/chord-elegance/examination/probes/` (new), `docs/work/chord-elegance/examination/rulings.md`, `docs/work/chord-elegance/tools/fixtures/examination/`
- **Exit state**: Every pair of body and statement has an outcome in `docs/work/chord-elegance/examination/rules/statements-by-body.md`, and every silent, partial or failing cell is matched or marked new. `docs/work/chord-elegance/examination/rules/block-endings.md` covers every block form in the map. The suite passes, each fixture recorded as it was built to be.
- **Demonstration**: `node docs/work/chord-elegance/tools/matrix.mjs --set statements` prints the number of bodies, statements and pairs, with the outcomes counted and no pair left unrecorded. `node --test docs/work/chord-elegance/tools/matrix.test.mjs` passes, with each fixture recorded as it was built to be.
- **Demonstrated**: 2026-12-29, session ca71f5: `node docs/work/chord-elegance/tools/matrix.mjs --set statements` gave "41 bodies, 59 statements, 2419 pairs: 320 refused, 1835 ran, 10 in part, 208 silent, 46 failed. 0 with no outcome. 0 lost with no cause given". `node --test docs/work/chord-elegance/tools/matrix.test.mjs` passed 15 of 15, each fixture recorded as it was built to be. `rules/block-endings.md` covers 77 blocks, made by `matrix.mjs --set endings`, with the claims block compiled by hand. [verified: by the summary writer, the table redrawn from the run's saved results of 10:19 with the same counts and an identical file, 2026-12-29 10:22; `matrix.test.mjs` 15 pass, 0 fail, 2026-12-29 10:21; `matrix.mjs --set endings` rerun, 77 blocks, an identical file, 2026-12-29 10:22; the claims block's compile by hand is reported by session]
- **Status**: DONE

### Phase 9: The rules that cut across areas, part two — where a condition is written and when it is read, where a name is written and how it is matched, and how a value is passed
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The same suspicion, tested for conditions, names and values, the three places where the confirmed failures cluster
- **Entry state**: Phase 8 is DONE, so `docs/work/chord-elegance/tools/matrix.mjs` exists.
- **Deliverable**: Three more sets of templates in `docs/work/chord-elegance/examination/matrix/`, and three tables:
  - **Conditions.** Every place a condition may be written: the `when` suffix, `while` on a clause head, `refuse when`, `must`, `is blocked while`, `dark while`, `phrase … while`, a phrasebook's `while`, `define condition`, `opens when`, a beat's `when`, a goal's `active when` and `wait for`, a sequence step's `when … becomes`, a `select` arm, the arms of a room name, and every other place the map lists. Each is tried against the moment the condition is read. One condition is made true or false by the act itself, as in K49, where "the player has the hat" changes during TAKE HAT. Another changes on a later turn. The outcomes are: read before the act, read after it, read once at the start, read every turn, or never read again.
  - **Names.** Every place a name may be written: the head of a `create` block, placement with `in` and `on`, `starts in`, the object and the second noun of a clause head, `about`, a `select` arm, a trait field's value, `move … to`, the subject of a condition and of `must`, an exit's destination, and `through`. Each is tried with every shape of name: with `the` and without, a person's name, a place whose name has no article (Exchange Street), a plural, an aka word, two words, and a hyphenated key. The outcomes are: matched, refused, never matches, or matches something else.
  - **Values.** Every way a value is passed: `phrase … with`, a trait's settings, `emit … with`, `change … to`, `set … to`, `raise` and `lower`, data fields, and a counter printed in a phrase. Each is tried with one value, two joined by `and`, two with two `with`s, a number, a word, a thing named with and without `the`, and a counter read when the turn prints. The outcome is what arrives.
  - `docs/work/chord-elegance/examination/rules/conditions.md` (new), `docs/work/chord-elegance/examination/rules/names.md` (new) and `docs/work/chord-elegance/examination/rules/values.md` (new). Each holds its full table; the rules it shows, in plain sentences; each surprising cell matched to its K-numbers and friction entries, or marked new; and, wherever the guide promises something different, the guide's own words beside the table's, as with K49, where the guide says an `on` clause runs before the action commits.
  - `docs/work/chord-elegance/tools/matrix.test.mjs` gains a fixture for each new set, known to fail in the same way as Phase 8's.
  - The three tables are put in front of David, with the rules they show.
- **Files**: `docs/work/chord-elegance/tools/matrix.mjs`, `docs/work/chord-elegance/tools/matrix.test.mjs`, `docs/work/chord-elegance/tools/matrix-sheet.mjs` (new), `docs/work/chord-elegance/tools/matrix-conditions.mjs` (new), `docs/work/chord-elegance/tools/matrix-names.mjs` (new), `docs/work/chord-elegance/tools/matrix-values.mjs` (new), `docs/work/chord-elegance/tools/matrix-sets.test.mjs` (new), `docs/work/chord-elegance/examination/README.md`, `docs/work/chord-elegance/examination/matrix/`, `docs/work/chord-elegance/examination/rules/conditions.md` (new), `docs/work/chord-elegance/examination/rules/names.md` (new), `docs/work/chord-elegance/examination/rules/values.md` (new), `docs/work/chord-elegance/examination/rulings.md`, `docs/work/chord-elegance/tools/fixtures/examination/`
- **Exit state**: Every pair in the three sets has an outcome recorded, and every surprising cell is matched or marked new. `docs/work/chord-elegance/tools/matrix.test.mjs` passes.
- **Demonstration**: `node docs/work/chord-elegance/tools/matrix.mjs --set conditions`, `node docs/work/chord-elegance/tools/matrix.mjs --set names` and `node docs/work/chord-elegance/tools/matrix.mjs --set values` each print their counts, with no pair left unrecorded. `node --test docs/work/chord-elegance/tools/matrix.test.mjs` passes.
- **Demonstrated**: 2026-12-29, session e84ed0: `matrix.mjs --set conditions` gave 59 places, 4 moments, 142 pairs tried, 14 not what the words say; `--set names` gave 37 places, 11 shapes, 406 pairs tried, 47 not what the words say; `--set values` gave 20 ways, 11 values, 206 pairs tried, 97 not what the words say. Each printed "0 with no outcome. 0 of those with no cause given". `node --test docs/work/chord-elegance/tools/*.test.mjs` passed 118 of 118, `matrix.test.mjs` among them. The fixtures for the three sets are tested in `matrix-sets.test.mjs`, beside `matrix.test.mjs` and not in it. `evidence.mjs` found 0 problems in the three documents. [verified: by the summary writer, each `--set` run again with the same counts, exit 0 and identical files, 2026-12-29 10:42; `node --test docs/work/chord-elegance/tools/*.test.mjs` 118 pass, 0 fail, 2026-12-29 10:42; `evidence.mjs` on `examination/rules` 5 documents, 95 citations, 0 problems, 2026-12-29 10:42]
- **Status**: DONE

### Phase 10: Things and names — creating things, naming them, and putting them somewhere
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: How an author brings a thing into the story, names it and places it, the awkwardness the corpus logged most often
- **Entry state**: Phases 6 to 9 are DONE.
- **Deliverable**: What every area phase delivers (above), for `things-and-names`. The matters it has to take in:
  - Placing a thing in a place whose name has no `the`, logged by 30 stories (`in Exchange Street` is refused, or never matches), read with Phase 9's table of names.
  - `is` after a plural name, with `are` refused (11 stories), against ADR-327, which accepted `is` after a plural as the cost of naming things outright.
  - The 2,532 `singular` and `plural` words and the 455 corrections with `of` that the first survey counted, against ADR-409; and `proper` (ADR-242) and aka words (ADR-410).
  - The kind named on every block (ADR-359, partly built) and the two folds (ADR-362).
  - The 43 copies of `before the game starts` with `change the player to`, one in every story, against ADR-327 and the player as a role (ADR-390).
  - The confirmed failures about where a thing is: K38, K41 and K58, and the others the map puts here.
  - The first survey's reductions 7 (names as written) and 9 (no opening ritual).
- **Files**: `docs/work/chord-elegance/examination/areas/` (new), `docs/work/chord-elegance/examination/areas/things-and-names.md` (new), `docs/work/chord-elegance/examination/probes/`, `docs/work/chord-elegance/examination/rulings.md`
- **Exit state**: As every area phase, for `things-and-names`. The report is in `docs/work/chord-elegance/examination/areas/things-and-names.md`, and David has seen it.
- **Demonstration**: `node docs/work/chord-elegance/tools/forms.mjs --coverage things-and-names` prints every form of the area with its verdict, and no form or entry missing. `node docs/work/chord-elegance/tools/evidence.mjs docs/work/chord-elegance/examination/areas/things-and-names.md` reports every quote and citation matching.
- **Demonstrated**: 2026-12-29, session e84ed0: `forms.mjs --coverage things-and-names` listed every form with its verdict and ended "41 forms in things-and-names. 0 problems": 24 kept, 14 reworded, 1 merged, 2 cut (35, 6, 0 and 0 since David's rulings R6 to R14). `evidence.mjs` on the report gave "1 documents, 33 source citations, 48 probe citations, 6 probes played. 0 problems". Six probes were written, which take in the six hardly tried forms of the area. The report was put in front of David at the end of the phase, with the first of its five questions (R4). [verified: `forms.mjs --coverage things-and-names` gave "41 forms in things-and-names. 0 problems", and `evidence.mjs` on the report gave "1 documents, 33 source citations, 48 probe citations, 6 probes played. 0 problems", both exit 0, run by the summary writer 2026-12-29 11:03]
- **Status**: DONE

### Phase 11: Clauses and statements — how a story reacts to what happens
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: Clause heads, what a clause binds, and what each statement does in each kind of body
- **Entry state**: Phases 6 to 9 are DONE. David has seen the report of the area before this one (D23).
- **Deliverable**: What every area phase delivers (above), for `clauses-and-statements`. The matters it has to take in:
  - Several statements under one condition, or an "otherwise", which 26 stories logged; and the 456 neighbouring pairs of `… when X` and `… when not X`, and the 241 runs of lines repeating one condition, that the first survey counted. Read against the removal of `if` and `else` on 2026-07-11, and against ADR-289, for what they cost an author. D29 rules out proposing a new block form as a trim, so what is found is put as something missing.
  - The guide's promise that an `on` clause runs before the action commits, against K49 and Phase 9's table of conditions.
  - The confirmed failures about clause bodies: K5, K17, K33, K34, K37, K43, K49, K50, K51, K52, K54, and the others the map puts here.
  - `select` and its arms, `each`, `first time` and the other ordinal blocks, the start and opening blocks (ADR-327, ADR-404), and the acting statement (ADR-329).
  - The first survey's reductions 1 (one branch) and 2 (any verb in any block), each held to D29. The first adds a form, so as it was written it is not a trim.
- **Files**: `docs/work/chord-elegance/examination/areas/clauses-and-statements.md` (new), `docs/work/chord-elegance/examination/probes/`, `docs/work/chord-elegance/examination/rulings.md`
- **Exit state**: As every area phase, for `clauses-and-statements`. The report is in `docs/work/chord-elegance/examination/areas/clauses-and-statements.md`, and David has seen it.
- **Demonstration**: `node docs/work/chord-elegance/tools/forms.mjs --coverage clauses-and-statements` prints every form of the area with its verdict, and no form or entry missing. `node docs/work/chord-elegance/tools/evidence.mjs docs/work/chord-elegance/examination/areas/clauses-and-statements.md` reports every quote and citation matching.
- **Demonstrated**: 2026-12-29, session e84ed0: `forms.mjs --coverage clauses-and-statements` listed every form with its verdict and ended "27 forms in clauses-and-statements. 0 problems": 25 kept, and 2 with a trim to put to David (24 and 3 since R25). `evidence.mjs` on the report gave "1 documents, 24 source citations, 27 probe citations, 4 probes played. 0 problems". Four probes were written, which take in the hardly tried forms `role-tail`, `make-wear` and `opening-block`. The first of them does not load, and is reported as a fault. The report was put in front of David at the end of the phase, with the first trim (R15). [verified: `forms.mjs --coverage clauses-and-statements` 27 forms, 0 problems, and `evidence.mjs` on the report 24 source citations, 27 probe citations, 4 probes played, 0 problems, both run again 2026-12-29 18:08]
- **Status**: DONE

### Phase 12: Conditions — how an author says what is true
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The language of conditions and requirements: predicates, named conditions, `must` and `refuse when`
- **Entry state**: Phases 6 to 9 are DONE. David has seen the report of the area before this one (D23).
- **Deliverable**: What every area phase delivers (above), for `conditions`. The matters it has to take in:
  - Named conditions with `each`, `any` and `no`, which read well in all 43 stories (393 written), and must not read worse.
  - `must` that cannot start with a person's name (23 stories). `must` and `refuse when`, both used in nearly every story, which the grammar log made one form for each polarity on 2026-07-11, with K47 and ADR-394 on the order they are tried in. The first survey's third open question, which asks whether one of them could go.
  - The confirmed failures about conditions: K16, K28, K29, K30, K31, and the others the map puts here.
  - The state words and the perception words (`can see`, `can reach`, `can hear`), with ADR-246, decided and not built.
  - Counting, adding and comparing numbers, which 18 stories wanted (issue 998), and the first survey's second open question.
- **Files**: `docs/work/chord-elegance/examination/areas/conditions.md` (new), `docs/work/chord-elegance/examination/probes/`, `docs/work/chord-elegance/examination/rulings.md`
- **Exit state**: As every area phase, for `conditions`. The report is in `docs/work/chord-elegance/examination/areas/conditions.md`, and David has seen it.
- **Demonstration**: `node docs/work/chord-elegance/tools/forms.mjs --coverage conditions` prints every form of the area with its verdict, and no form or entry missing. `node docs/work/chord-elegance/tools/evidence.mjs docs/work/chord-elegance/examination/areas/conditions.md` reports every quote and citation matching.
- **Demonstrated**: 2026-12-29, session e84ed0: `forms.mjs --coverage conditions` listed every form with its verdict and ended "15 forms in conditions. 0 problems": 12 kept, and 3 with a trim to put to David (since settled by R17 to R20: 12 kept, 2 merged into `clause-while`, 1 reworded). `evidence.mjs` on the report gave "1 documents, 10 source citations, 20 probe citations, 2 probes played. 0 problems". Two probes were written. No form of the area is hardly tried. The report was put in front of David at the end of the phase, with the first trim (R17). [verified: `forms.mjs --coverage conditions` 15 forms, 0 problems, and `evidence.mjs` on the report 10 source citations, 20 probe citations, 2 probes played, 0 problems, both run again 2026-12-29 18:38]
- **Status**: DONE

### Phase 13: States and time — how a thing changes and how time passes
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: States, counters, machines, timers, sequences, chapters and every-turn clauses, the places where the first survey found the most spellings for one idea
- **Entry state**: Phases 6 to 9 are DONE. David has seen the report of the area before this one (D23).
- **Deliverable**: What every area phase delivers (above), for `states-and-time`. The matters it has to take in:
  - Two independent facts about one person (8 stories) and K1; a state invented only to mean "not yet" (9 stories); and a machine's state that nothing outside it can read (13 stories), with K6.
  - A timer of a number of turns, or one that repeats, whose length is a list of made-up names (16 stories), with K7, K36 and K55. Read against ADR-325 and David's ruling of 2026-08-23 that counted turns belong to named timers, and against `define sequence`, which already writes `3 turns later`. Put to David under D23; nothing is assumed.
  - Chapters (ADR-330), hardly tried. ADR-217's timer controls and ADR-331's rotation, both decided and not built.
  - The first survey's reductions 3 (states that move) and 4 (one clock), weighed by D25's test that a merge joins one idea and not only one mechanism.
- **Files**: `docs/work/chord-elegance/examination/areas/states-and-time.md` (new), `docs/work/chord-elegance/examination/probes/`, `docs/work/chord-elegance/examination/rulings.md`
- **Exit state**: As every area phase, for `states-and-time`. The report is in `docs/work/chord-elegance/examination/areas/states-and-time.md`, and David has seen it.
- **Demonstration**: `node docs/work/chord-elegance/tools/forms.mjs --coverage states-and-time` prints every form of the area with its verdict, and no form or entry missing. `node docs/work/chord-elegance/tools/evidence.mjs docs/work/chord-elegance/examination/areas/states-and-time.md` reports every quote and citation matching.
- **Demonstrated**: 2026-12-29, session e84ed0: `forms.mjs --coverage states-and-time` listed every form with its verdict and ended "12 forms in states-and-time. 0 problems": 9 kept, and 3 with something to put to David (since settled by R21 to R24: 9 kept, 3 reworded). `evidence.mjs` on the report gave "1 documents, 8 source citations, 15 probe citations, 2 probes played. 0 problems". Two probes were written, which take in the hardly tried form `chapter-asks`. The report was put in front of David at the end of the phase, with the first question (R21). [verified: `forms.mjs --coverage states-and-time` 12 forms, 0 problems, and `evidence.mjs` on the report 8 source citations, 15 probe citations, 2 probes played, 0 problems, both run again 2026-12-29 19:01]
- **Status**: DONE

### Phase 14: Traits and actions — how a story adds verbs and shared behaviour
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: Traits and their data, story actions and their grammar lines, and how a thing answers a verb
- **Entry state**: Phases 6 to 9 are DONE. David has seen the report of the area before this one (D23).
- **Deliverable**: What every area phase delivers (above), for `traits-and-actions`. The matters it has to take in:
  - A thing that cannot answer the story's own verb in its own block, and needs a trait to (24 stories); and the 149 of 307 traits carried by one thing that the first survey counted. Read against capability dispatch (ADR-090) and the way an `on` clause becomes a dispatch verb's behaviour (ADR-221).
  - The confirmed failures K5, K35, K37, K50 and K57, and issues 999 (a trait on the second noun is never asked), 934, 677 and 674.
  - A trait's data field, which holds one value and no list (issue 997).
  - An order given to a person, such as `tom, open the gate` (5 stories), with ADR-225, decided and not built.
  - `define pronouns`, `extend action` and `remove from action`.
  - The first survey's reductions 2 (any verb in any block) and 8 (one way to pass values).
- **Files**: `docs/work/chord-elegance/examination/areas/traits-and-actions.md` (new), `docs/work/chord-elegance/examination/probes/`, `docs/work/chord-elegance/examination/rulings.md`
- **Exit state**: As every area phase, for `traits-and-actions`. The report is in `docs/work/chord-elegance/examination/areas/traits-and-actions.md`, and David has seen it.
- **Demonstration**: `node docs/work/chord-elegance/tools/forms.mjs --coverage traits-and-actions` prints every form of the area with its verdict, and no form or entry missing. `node docs/work/chord-elegance/tools/evidence.mjs docs/work/chord-elegance/examination/areas/traits-and-actions.md` reports every quote and citation matching.
- **Demonstrated**: 2026-12-29, session e84ed0: `forms.mjs --coverage traits-and-actions` listed every form with its verdict and ended "16 forms in traits-and-actions. 0 problems": 13 kept, 2 merged into `define-action` by R19, and 1 with something to put to David (12, 2 and 2 since R25 and R26). `evidence.mjs` on the report gave "1 documents, 8 source citations, 17 probe citations, 2 probes played. 0 problems". Two probes were written, which take in the hardly tried form `own-directions`. The report was put in front of David at the end of the phase, with the first question (R25). [verified: `forms.mjs --coverage traits-and-actions` 16 forms, 0 problems, and `evidence.mjs` on the report 8 source citations, 17 probe citations, 2 probes played, 0 problems, both run again 2026-12-29 19:22]
- **Status**: DONE

### Phase 15: Words — where the story's text lives and how it varies
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: Phrases, phrase sets, phrasebooks, message overrides, a thing's own phrases, markers and prose
- **Entry state**: Phases 6 to 9 are DONE. David has seen the report of the area before this one (D23).
- **Deliverable**: What every area phase delivers (above), for `words`. The matters it has to take in:
  - The ten or so ways of holding words that the first survey counted, against ADR-245 and ADR-250 (phrasebooks) and ADR-255 and ADR-422 (message overrides).
  - A trait that speaks with each thing's own words (700 overrides, in all 43 stories) and `phrase detail while` (510, in all 43). Both read well and must not read worse.
  - The confirmed failures K31, K32, K40 and K46, and issues 964 (words after a phrase name are dropped), 946, 303 and 363.
  - Printing a number in a sentence (13 stories), choosing at random without repeating the last choice (4 stories), and "the" before a person or a ship known by a title (3 stories).
  - Browser classes and brackets in prose (ADR-414), hardly tried.
  - The first survey's reductions 5 (one way to hold words) and 8 (one way to pass values).
- **Files**: `docs/work/chord-elegance/examination/areas/words.md` (new), `docs/work/chord-elegance/examination/probes/`, `docs/work/chord-elegance/examination/rulings.md`
- **Exit state**: As every area phase, for `words`. The report is in `docs/work/chord-elegance/examination/areas/words.md`, and David has seen it.
- **Demonstration**: `node docs/work/chord-elegance/tools/forms.mjs --coverage words` prints every form of the area with its verdict, and no form or entry missing. `node docs/work/chord-elegance/tools/evidence.mjs docs/work/chord-elegance/examination/areas/words.md` reports every quote and citation matching.
- **Demonstrated**: 2026-12-29, session e84ed0: `forms.mjs --coverage words` listed every form with its verdict and ended "19 forms in words. 0 problems": 16 kept, and 3 with something to put to David (since settled by R28 and R29: 15 kept, 4 reworded). `evidence.mjs` on the report gave "1 documents, 12 source citations, 21 probe citations, 2 probes played. 0 problems". Two probes were written, which take in `verbatim`, which no corpus story uses. The report was put in front of David at the end of the phase, with the first question (R28). [verified: `forms.mjs --coverage words` 19 forms, 0 problems, and `evidence.mjs` on the report 12 source citations, 21 probe citations, 2 probes played, 0 problems, both run again 2026-12-29 19:37]
- **Status**: DONE

### Phase 16: Places — the map, the ways across it, and what carries the player
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: Rooms, exits, doors, passages, regions and room groups, and the vehicles, expanses and sailing the first survey did not look at closely
- **Entry state**: Phases 6 to 9 are DONE. David has seen the report of the area before this one (D23).
- **Deliverable**: What every area phase delivers (above), for `places`. The matters it has to take in:
  - Several `is blocked while` lines on one exit, which read well.
  - One piece of scenery in several regions (5 stories), and being present in several rooms (ADR-374).
  - Regions (ADR-236, issue 578); room groups (ADR-360, with ADR-406 decided and not built); landings (ADR-325); passages and hidden exits (ADR-378); doors (ADR-234, with ADR-220 decided and not built, and issue 1022). All but regions were hardly tried.
  - The confirmed failures K27, K48, K56 and K59, and the reported defects about vehicles: the player listed among a vehicle's contents, no description on arriving, OUT refused aboard.
  - Vehicles and their position blocks (ADR-366), expanses (ADR-376) and sailing (ADR-375).
  - Hearing from room to room (ADR-401, ADR-402), if the map puts it here.
- **Files**: `docs/work/chord-elegance/examination/areas/places.md` (new), `docs/work/chord-elegance/examination/probes/`, `docs/work/chord-elegance/examination/rulings.md`
- **Exit state**: As every area phase, for `places`. The report is in `docs/work/chord-elegance/examination/areas/places.md`, and David has seen it.
- **Demonstration**: `node docs/work/chord-elegance/tools/forms.mjs --coverage places` prints every form of the area with its verdict, and no form or entry missing. `node docs/work/chord-elegance/tools/evidence.mjs docs/work/chord-elegance/examination/areas/places.md` reports every quote and citation matching.
- **Demonstrated**: 2026-12-29, session e84ed0: `forms.mjs --coverage places` listed every form with its verdict and ended "27 forms in places. 0 problems": 23 kept, and 4 with something to put to David (since settled by R30 to R33). `evidence.mjs` on the report gave "1 documents, 19 source citations, 23 probe citations, 3 probes played. 0 problems". Three probes were written, which take in six of the seven forms no corpus story uses; deadly rooms were not played. The report was put in front of David at the end of the phase, with the first question (R30). [verified: `forms.mjs --coverage places` 27 forms, 0 problems, and `evidence.mjs` on the report 19 source citations, 23 probe citations, 3 probes played, 0 problems, both run again 2026-12-29 19:57]
- **Status**: DONE

### Phase 17: Talking — how the player and the people talk
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: Topics, greetings, exchanges, conversations, and who speaks when
- **Entry state**: Phases 6 to 9 are DONE. David has seen the report of the area before this one (D23).
- **Deliverable**: What every area phase delivers (above), for `talking`. The matters it has to take in:
  - Conversation beats with parting and resuming, which read well.
  - The confirmed failures K4, K12, K14, K21, K22, K23, K24, K25, K39, K44, K45 and K53, and issues 778, 1040 and 1041.
  - `then asks`, which takes no condition and works only in a topic row (13 stories); a beat that waits until the player asks (11 stories); and answering TELL differently from ASK (7 stories).
  - `voice`, `on silence` and `on leaving` in an exchange, `on showing`, `blocking` and `arrival`: all accepted, and nothing happens.
  - The six talking blocks (topics, greetings, exchanges, initiative, manner, conversations), against ADR-239, ADR-320 and ADR-421.
  - The first survey's reduction 6 (two talking blocks).
- **Files**: `docs/work/chord-elegance/examination/areas/talking.md` (new), `docs/work/chord-elegance/examination/probes/`, `docs/work/chord-elegance/examination/rulings.md`
- **Exit state**: As every area phase, for `talking`. The report is in `docs/work/chord-elegance/examination/areas/talking.md`, and David has seen it.
- **Demonstration**: `node docs/work/chord-elegance/tools/forms.mjs --coverage talking` prints every form of the area with its verdict, and no form or entry missing. `node docs/work/chord-elegance/tools/evidence.mjs docs/work/chord-elegance/examination/areas/talking.md` reports every quote and citation matching.
- **Demonstrated**: 2026-12-29, session e84ed0: `forms.mjs --coverage talking` listed every form with its verdict and ended "15 forms in talking. 0 problems": 12 kept, and 3 with something to put to David. `evidence.mjs` on the report gave "1 documents, 14 source citations, 19 probe citations, 2 probes played. 0 problems". Two probes were written. The report was put in front of David at the end of the phase, with the first question (R34). [verified: `forms.mjs --coverage talking` 15 forms, 0 problems, and `evidence.mjs` on the report 14 source citations, 18 probe citations, 2 probes played, 0 problems, both run again 2026-12-29 20:02]
- **Status**: DONE

### Phase 18: A person's inner life — what a person is like, and what moves them
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The character model, principles, influence, goals and memory
- **Entry state**: Phases 6 to 9 are DONE. David has seen the report of the area before this one (D23).
- **Deliverable**: What every area phase delivers (above), for `inner-life`. The matters it has to take in:
  - 22 stories logged that personality, temperament, `never`, `protects`, `honor`, `answers honestly` or `knows` made no difference, and in about twenty of them the lines were taken out and the played text did not change. The confirmed failures K2, K3, K11, K13 and K42, and issues 268, 777, 1016 and 1017. Read against ADR-310 and ADR-318.
  - What works: `mood`, `feels`, `knows` and `influence` where the player can see their effect; goals written in the words of actions; gestures chosen by a declared state; `has seen`, `has examined`, `remembers` and `must be remembered`.
  - A goal that repeats, or changes something when it ends (18 stories), with K15; changing another person's mood (12 stories); losing face (12 stories, issue 1016); a principle of the author's own (13 stories); and a follower, or an influence, only while something holds (8 stories).
  - `define fact`, `define profile`, `define code`, `define honor`, `define temperament` and `define topic`, and `spreads`, `resists` and `thinks`, all hardly tried. Each gets a probe.
  - Memory (ADR-418). Findings about it go to the paused plan (D13).
  - The first survey's first open question, on the character words.
- **Files**: `docs/work/chord-elegance/examination/areas/inner-life.md` (new), `docs/work/chord-elegance/examination/probes/`, `docs/work/chord-elegance/examination/rulings.md`
- **Exit state**: As every area phase, for `inner-life`. The report is in `docs/work/chord-elegance/examination/areas/inner-life.md`, and David has seen it.
- **Demonstration**: `node docs/work/chord-elegance/tools/forms.mjs --coverage inner-life` prints every form of the area with its verdict, and no form or entry missing. `node docs/work/chord-elegance/tools/evidence.mjs docs/work/chord-elegance/examination/areas/inner-life.md` reports every quote and citation matching.
- **Demonstrated**: 2026-12-30, session 75dd95: `forms.mjs --coverage inner-life` listed every form with its verdict and ended "19 forms in inner-life. 0 problems": 15 kept, and 4 changed by David's rulings. `evidence.mjs` on the report gave "1 documents, 18 source citations, 30 probe citations, 3 probes played. 0 problems". Three probes were written: `il-secrets`, `il-minds` and `il-goals`. The report's findings were put in front of David on 2026-12-29, and he answered its seven questions, R38 to R44, on 2026-12-30. R44 added L227 to the feature ledger, and `ledger.mjs` gave "227 features" and "0 problems". [verified: the three commands rerun 2026-12-30 03:40 by the summary writer, after the last edit at 03:39, same counts and 0 problems, exit 0; what David saw and answered is reported by session, unverified]
- **Status**: DONE

### Phase 19: The story as a whole — its header, its files, and what frames it
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The story header, files, comments and extensions, and the scoring, endings, media, channels and claims around a story
- **Entry state**: Phases 6 to 9 are DONE. David has seen the report of the area before this one (D23).
- **Deliverable**: What every area phase delivers (above), for `whole-story`. The matters it has to take in:
  - The story header (ADR-298; issues 757 and 758), `import` and stories in several files (ADR-251), comments (ADR-249; issue 608), grammar files (ADR-269), and `use` with the extensions it names (ADR-215, ADR-377).
  - Scoring (ADR-261, with K35), hunger (ADR-263, with sanity not built; issue 781), endings (ADR-347, with K17; issue 675), and death (ADR-224, ADR-227).
  - Sound, music and images (ADR-216), and channels with `define ambient` and `define layer` (ADR-241, ADR-300), hardly tried.
  - Claims (ADR-365, ADR-367; issue 782).
  - The person a story is told in (ADR-243, decided and not built; D15).
- **Files**: `docs/work/chord-elegance/examination/areas/whole-story.md` (new), `docs/work/chord-elegance/examination/probes/`, `docs/work/chord-elegance/examination/rulings.md`
- **Exit state**: As every area phase, for `whole-story`. The report is in `docs/work/chord-elegance/examination/areas/whole-story.md`, and David has seen it.
- **Demonstration**: `node docs/work/chord-elegance/tools/forms.mjs --coverage whole-story` prints every form of the area with its verdict, and no form or entry missing. `node docs/work/chord-elegance/tools/evidence.mjs docs/work/chord-elegance/examination/areas/whole-story.md` reports every quote and citation matching.
- **Demonstrated**: 2026-12-30, session 79d1b5. `forms.mjs --coverage whole-story`: "21 forms in whole-story. 0 problems". `evidence.mjs` on the report and the rulings: "2 documents, 25 source citations, 38 probe citations, 14 probes played. 0 problems". David answered the report's three questions (R51 to R53) and closed the phase: "COMPLETE". R45 to R50, on goals, requests, clocks and speaking from elsewhere, were ruled in the same session. [verified: `forms.mjs --coverage whole-story` gives 21 forms, 0 problems, and `evidence.mjs` on the report and rulings gives 14 probes played, 0 problems, both re-run by the summary writer 2026-12-30 05:39 CST; David's closing word is as the session reported it]
- **Status**: DONE

### Phase 20: The coverage check — a story and a turn for every feature
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: Which of the 200 features in force the 43 stories use, and where a player can see each one work (D29)
- **Entry state**: The area phases, 10 to 19, are DONE, so what each form does in play is known.
- **Deliverable**: `docs/work/chord-elegance/examination/coverage.md` (new) and `docs/work/chord-elegance/tools/coverage.mjs` (new):
  - One row for each in-force row of the feature ledger: the corpus story that uses it, the line, and the turn of that story's test tree in which it shows. A feature that prints nothing by design, such as a header field, says how else it is seen.
  - The features with no story, and the features a story uses and nothing in play shows, each in a list of its own. The census of 2026-12-29 gives 22 forms that no corpus story uses, as a first guess.
  - The tool checks that every in-force row is in the table once, that each cited line holds the feature's form, and that each cited turn prints what is quoted from it. It has fixtures it is known to fail on: a feature left out, a line without the form, and a turn that does not print the words.
  - The gaps are shared out among five premises for Phase 21, one from each genre that has no story: Amish life, the Civil War, the northern ice, tropical islands and pirates. If five stories cannot hold them, David is given the number first.
- **Files**: `docs/work/chord-elegance/examination/coverage.md` (new), `docs/work/chord-elegance/tools/coverage.mjs` (new), `docs/work/chord-elegance/tools/coverage.test.mjs` (new), `docs/work/chord-elegance/tools/fixtures/examination/`, `docs/work/chord-elegance/catalogue.json`, `docs/work/chord-elegance/catalogue.md`
- **Exit state**: Every in-force feature has a row, with a story and a turn, or is on one of the two lists. Every gap is assigned to one of the five premises. David has seen the lists.
- **Demonstration**: `node docs/work/chord-elegance/tools/coverage.mjs` prints how many features have a story and a turn, how many have none, and no row missing or wrong. `node --test docs/work/chord-elegance/tools/coverage.test.mjs` passes, with each fixture reported.
- **Demonstrated**: 2026-12-30. `node docs/work/chord-elegance/tools/coverage.mjs` prints "201 features in force: 161 with a story and a turn, 7 that print nothing by design, 23 no story uses, 10 used and not seen. 31 stories played" and 0 problems. `node --test docs/work/chord-elegance/tools/*.test.mjs`: 127 pass, 0 fail, `coverage.test.mjs` among them, with each fixture reported by its own rule. The 33 gaps are shared among `e053-snow-school`, `e056-hospital-in-the-church`, `e059-ice-road-sled`, `e068-breadfruit-and-radio` and `e072-ghost-of-the-galleon`. David saw the lists and the premises and said to proceed. [verified: `coverage.mjs` gave the same counts and 0 problems, and `node --test` on the tools gave 127 pass, 0 fail, both run again by the summary writer 2026-12-30 06:02 CST, after the last edit to them; what David saw and said is reported by session, unverified]
- **Status**: DONE

### Phase 21: Five stories for the features no story uses
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The five premises chosen in Phase 20, written in Chord 4.5.0 so that together with the 43 they use every feature
- **Entry state**: Phase 20 is DONE, and David has seen the gaps and the five premises.
- **Deliverable**: As in Batch A (Phase 4), for these five stories, by writers and readers under D10. Beyond that, each writer is given the features its story has to use, and each of those has to show in a turn of the story's test tree. A feature that cannot be made to show is logged, and goes to David as a fault. The coverage table is brought up to date, and the tally is in `docs/work/chord-elegance/tallies/coverage-stories.md` (new).
- **Files**: `docs/work/chord-elegance/corpus/`, `docs/work/chord-elegance/ledger.md`, `docs/work/chord-elegance/tallies/`, `docs/work/chord-elegance/examination/coverage.md`
- **Exit state**: Every one of the five stories is DONE and passes the checker, or is BLOCKED with its reason. Every in-force feature has a story and a turn, or has been put to David as a fault.
- **Demonstration**: `node docs/work/chord-elegance/tools/check-story.mjs` passes for each of the five. `node docs/work/chord-elegance/tools/coverage.mjs` prints no feature without a story but those David has been given as faults.
- **Demonstrated**: 2026-12-30, session 36043a: `node docs/work/chord-elegance/tools/check-story.mjs --batch coverage` gave "5 passing, 0 failures", with no story BLOCKED. `node docs/work/chord-elegance/tools/coverage.mjs` printed "200 features in force: 186 with a story and a turn, 12 that print nothing by design, 1 no story uses, 1 used and not seen", and 0 problems. The two are L95 and L205, given to David as faults with four more that work in part, and he answered "Yes" (R55). L11 left the count: it is a platform form (R54). The tally is in `docs/work/chord-elegance/tallies/coverage-stories.md`: 183 problems, 26 of them repeats of a confirmed failure. `node --test` on the tools: 129 pass, 0 fail. [verified: by the summary writer, `check-story.mjs --batch coverage` 5 passing, 0 failures; `coverage.mjs` the same counts, 0 problems, exit 0; `node --test docs/work/chord-elegance/tools/*.test.mjs` 129 pass, 0 fail; the tally's counts read in the file; all 2026-12-30 09:16. David's "Yes" is reported by session, unverified]
- **Status**: DONE

### Phase 22: The other premises — not written in this plan
- **Tier**: N/A
- **Domain focus**: The 52 premises that are left when Phase 21 has taken five
- **Deliverable**: Nothing. David agreed on 2026-12-29 (session e84ed0) to about five stories for the gaps, in place of Batches C, D and E. The premises stay in the catalogue, where a plan that builds the trimmed syntax may take them up as its test (D27, c).
- **Status**: ABANDONED

### Phase 23: What is missing for authors who want stories of different kinds
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: What an author who wants a different kind or shape of story cannot write in Chord today, and whether each gap is a missing form or a missing capability
- **Entry state**: Phases 10 to 19 are DONE. Phases 20 and 21 are DONE. David has said which reading of "variant stories" he meant (D20).
- **Deliverable**: `docs/work/chord-elegance/examination/variant-stories.md` (new), opening with the reading of "variant stories" David confirmed or corrected:
  - A table of kinds of story:
    - the fourteen genres of D14, with what each is likely to ask of Chord (the catalogue's own column) and how many corpus stories each has;
    - the genres of the thirty other premises;
    - shapes beyond genre: a story told mostly in conversation; a single room; several player characters; a story told in the first or third person (ADR-243, D15); a story where time is the puzzle (ADR-040, ADR-217); choices instead of a parser (ADR-103); a laid-out page (ADR-354); flashbacks (ADR-319); a story with no score; a story in another language (issue 1044); and any other shape the evidence shows.
  - For each kind: what it asks of Chord, the forms that carry it today, and what is missing. The evidence is every cannot-be-said entry (180 over the 43 logs, and those of the five new stories, each placed in a kind or under "any story"), and the area reports. Each gap is marked as a missing form, a missing platform capability (under ADR-361, every "Chord cannot say this" is a platform request), or decided and not built (an OPEN ADR in `docs/work/chord-elegance/synthesis/known-gaps.md`).
  - What David has parked is listed as parked and not planned: stories in several worlds (until 2027), active spirits (issue 1058), author-written extensions (issues 1000 and 1001), and kinds a story would declare for itself.
  - Which gaps the reduced syntax has to leave room for is put to David as questions under D23.
- **Files**: `docs/work/chord-elegance/examination/variant-stories.md` (new), `docs/work/chord-elegance/examination/probes/`, `docs/work/chord-elegance/examination/rulings.md`
- **Exit state**: Every cannot-be-said entry is cited in `docs/work/chord-elegance/examination/variant-stories.md`, in a kind or under "any story". Every kind has one of these verdicts: carried, carried awkwardly, a missing form, a missing capability, decided and not built, or parked. David has seen the document.
- **Demonstration**: `node docs/work/chord-elegance/tools/forms.mjs --cited cannot-be-said docs/work/chord-elegance/examination/variant-stories.md` reports every cannot-be-said entry cited. `node docs/work/chord-elegance/tools/evidence.mjs docs/work/chord-elegance/examination/variant-stories.md` reports every quote and citation matching.
- **Demonstrated**: 2026-12-30, session 124a52. `forms.mjs --cited cannot-be-said` on the document: "211 cannot-be-said entries. 0 problems". `evidence.mjs` on it: "9 source citations, 4 probe citations, 2 probes played. 0 problems". A separate count found each entry under exactly one gap. David was given a summary of the document and its path, and answered R56 with "A". [verified: `forms.mjs --cited cannot-be-said` gave 211 entries, 0 problems, and `evidence.mjs` gave 9 source citations, 4 probe citations, 2 probes played, 0 problems, and a count of the gap list found 78 gaps and 211 entries, none twice, all run again by the summary writer 2026-12-30 10:56 CST, after the last edit at 09:42; what David was given and answered is reported by session, unverified]
- **Status**: DONE

### Phase 24: The reduced syntax — a complete grammar draft with worked examples
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: The smallest Chord that keeps every feature, written out fully enough that it could be built from
- **Entry state**: Phase 23 is DONE. Every question in `rulings.md` has David's answer, or his word that it waits.
- **Deliverable**: `docs/work/chord-elegance/examination/reduced/reduced-chord.ebnf` (new) and `docs/work/chord-elegance/examination/reduced/reduced-syntax.md` (new):
  - The grammar draft is complete, in the notation of `packages/chord/chord.ebnf`. Each production carries a comment naming the verdict or ruling it comes from.
  - The account of it holds:
    - every change from 4.5.0, form by form: what goes, what merges into what, what is reworded, and what David's rulings add (a named `states` line, a stage's length, asking a machine its state, an action's default responses, an indented route, a value named in a text, a thing's own words for each situation, several exits in one direction, scenery in several regions, a vehicle's arrival), each with its area verdict and David's ruling;
    - a worked example for each change: the 4.5.0 block from a corpus or repository story, and the same block in the draft, saying turn by turn whatever would play differently;
    - for each change that reverses a recorded decision, the ADR or grammar-log row it reverses;
    - for each change, how an existing story would move to it: by a rule a tool could apply, or by hand (ADR-210);
    - the size before and after, in productions, top-level blocks, lines in a `create` block, statements and predicates, counted by `ebnf.mjs` on both grammars;
    - each rule from the five tables of Phases 8 and 9, restated as it holds in the draft, with the reason wherever one rule cannot hold everywhere;
    - the first survey's scene ("One scene, before and after" in `docs/work/chord-elegance/syntax-examination.md`) written again in the draft.
  - The draft is put to David whole, and then change by change, under D23.
- **Files**: `docs/work/chord-elegance/examination/reduced/` (new), `docs/work/chord-elegance/examination/reduced/reduced-chord.ebnf` (new), `docs/work/chord-elegance/examination/reduced/reduced-syntax.md` (new), `docs/work/chord-elegance/examination/rulings.md`
- **Exit state**: `docs/work/chord-elegance/examination/reduced/reduced-chord.ebnf` has no name used and never defined and no production never reached. Every change in `docs/work/chord-elegance/examination/reduced/reduced-syntax.md` cites its verdict and has a worked example. David has seen the draft.
- **Demonstration**: `node docs/work/chord-elegance/tools/ebnf.mjs docs/work/chord-elegance/examination/reduced/reduced-chord.ebnf` prints the draft's counts, and no undefined or unreached production. `node docs/work/chord-elegance/tools/ebnf.mjs packages/chord/chord.ebnf` prints the 4.5.0 counts that the account compares them with. `node docs/work/chord-elegance/tools/evidence.mjs docs/work/chord-elegance/examination/reduced/reduced-syntax.md` reports every citation matching.
- **Demonstrated**: 2026-12-31, session 58cdca: `node docs/work/chord-elegance/tools/ebnf.mjs docs/work/chord-elegance/examination/reduced/reduced-chord.ebnf` printed "235 productions, 37 top-level blocks, 47 statements, 34 predicates, 0 problems". The same on `packages/chord/chord.ebnf` printed "222 productions, 38 top-level blocks, 50 statements, 32 predicates, 5 problems". `node docs/work/chord-elegance/tools/evidence.mjs docs/work/chord-elegance/examination/reduced/reduced-syntax.md` printed "39 source citations, 2 probe citations, 2 probes played. 0 problems". `node --test` on the tools: 129 pass, 0 fail. The account has 33 changes with a 4.5.0 block beside each, and three additions that have none. David ruled on R57 to R66 on the way, and on the whole draft answered "COMPLETE, then commit" (R67); the changes were not gone through one by one. No compiler reads the draft, so its examples were checked by eye only. [verified: rerun by the summary writer 2026-12-31 01:07 CST, after the last edit to the draft at 01:03: `ebnf.mjs` 235/37/47/34 with 0 problems on the draft and 222/38/50/32 with 5 on 4.5.0; `evidence.mjs` 39 source citations, 2 probes played, 0 problems; `node --test` 129 pass, 0 fail. David's answers and the check by eye are as the session reports them]
- **Status**: DONE

### Phase 25: The reduced syntax tested on paper — four finished stories rewritten in it by hand
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: Finding what the draft cannot carry, by writing whole finished stories in it
- **Entry state**: Phase 24 is DONE. David has said whether the rewrites are done by the main session or by agents (D28).
- **Deliverable**: `docs/work/chord-elegance/examination/paper-tests/` (new), holding four rewritten stories and their notes:
  - Four finished corpus stories of different kinds, chosen from the census so that every area's forms are used by at least one of them: for example a murder mystery for talking and a person's inner life, a machine story for states and time, a sailing story for places, and a story where time runs out. David may name others. Each is rewritten whole, by hand, in the reduced syntax, as `<id>/<id>.reduced.story`.
  - Beside each, `<id>/notes.md`, holding:
    - every sentence of the story's intent file, and the reduced lines that carry it;
    - every place the draft could not carry the story, or carried it worse, with the 4.5.0 lines cited and the draft lines tried;
    - the count of lines before and after, and the forms used.
  - Corrections the rewrites call for are made in the draft grammar and its account, each recorded with the story and line that called for it. A correction that is a design choice goes to David under D23 first.
  - If David has chosen agents (D28), each is given only the draft and its story, and the main session checks each rewrite against the story's intent file.
- **Files**: `docs/work/chord-elegance/examination/paper-tests/` (new), `docs/work/chord-elegance/examination/reduced/reduced-chord.ebnf`, `docs/work/chord-elegance/examination/reduced/reduced-syntax.md`, `docs/work/chord-elegance/examination/rulings.md`
- **Exit state**: Four stories are rewritten whole in `docs/work/chord-elegance/examination/paper-tests/`. Every sentence of their intent files is matched to reduced lines or recorded as not carried. Every gap is corrected in the draft or put to David.
- **Demonstration**: `node docs/work/chord-elegance/tools/evidence.mjs docs/work/chord-elegance/examination/paper-tests/` reports every cited 4.5.0 line matching its source. `node docs/work/chord-elegance/tools/ebnf.mjs docs/work/chord-elegance/examination/reduced/reduced-chord.ebnf` still reports no undefined or unreached production after the corrections. The Demonstrated line names the four stories, their lines before and after, the gaps found, and how each was settled.
- **Demonstrated**: 2026-12-31, session 58cdca. Four stories were rewritten whole by four agents (R68), in non-blank lines: `e009-glasshouse-nine` 997 to 944, `e020-salvage-rights` 1,195 to 1,146, `e025-mail-ship-to-tristan` 1,278 to 1,227, `e042-elevator-inspector` 1,650 to 1,605. The first pass gave 92 findings, and the second and third gave 16 more rows; `paper-tests/README.md` says what became of each, and none is open. They were settled by David's rulings R69 to R81, by what 4.5.0 already does (`probes/pt-prints`), or as corrections to the draft; some are noted as the price of a ruling. `paper-tests/intents.md` sets the 175 items of the four intent files beside their lines; two small things in `e020` are not carried, and 4.5.0 does not carry them either. `node docs/work/chord-elegance/tools/evidence.mjs docs/work/chord-elegance/examination/paper-tests docs/work/chord-elegance/examination/reduced docs/work/chord-elegance/examination/rulings.md` printed "8 documents, 177 source citations, 19 probe citations, 12 probes played. 0 problems". `ebnf.mjs` on the draft printed "236 productions, 37 top-level blocks, 47 statements, 40 predicates, 0 problems". `node --test` on the tools: 129 pass, 0 fail. No compiler reads the draft, so the rewrites were checked by script and by reading, and not played. [verified: rerun by the summary writer 2026-12-31 04:20 CST: `ebnf.mjs` on the draft 236/37/47/40, 0 problems; `evidence.mjs` on `paper-tests/` alone 130 source citations, 5 probe citations, 1 probe played, 0 problems; the four last line counts match. The full `evidence.mjs` run, the 129 tests, the 175 intent items and David's answers are reported by session, unverified]
- **Status**: DONE

### Phase 26: The feature ledger walked line by line against the reduced syntax
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: Showing, row by row, that the reduced syntax keeps every feature built since the first design (D26)
- **Entry state**: Phase 25 is DONE.
- **Deliverable**: `docs/work/chord-elegance/examination/reduced/ledger-walk.md` (new):
  - Every in-force row of the feature ledger, with the draft form that carries it and a worked example in the draft, or "dropped", with David's ruling and its date.
  - Each capability that has a Chord surface today is checked to keep one (ADR-214).
  - Each row is checked against `docs/work/chord-elegance/examination/coverage.md`: the story and turn that show the feature today can still be written in the draft (D29).
  - Any row the walk finds uncarried is either carried by a correction to the draft, recorded with the row that called for it, or put to David under D23. No row is marked dropped without his ruling.
  - The walk, and the draft as corrected, are put in front of David.
- **Files**: `docs/work/chord-elegance/examination/reduced/ledger-walk.md` (new), `docs/work/chord-elegance/examination/reduced/reduced-chord.ebnf`, `docs/work/chord-elegance/examination/reduced/reduced-syntax.md`, `docs/work/chord-elegance/examination/rulings.md`
- **Exit state**: Every in-force row of `docs/work/chord-elegance/examination/feature-ledger.md` is carried by a form of the draft, or dropped by a ruling with its date, and every form the walk names is in the draft grammar. David has seen the walk.
- **Demonstration**: `node docs/work/chord-elegance/tools/ledger.mjs --walk docs/work/chord-elegance/examination/reduced/ledger-walk.md --grammar docs/work/chord-elegance/examination/reduced/reduced-chord.ebnf` prints how many rows are carried and how many dropped, with no row left with neither and no form missing from the draft.
- **Demonstrated**: 2026-12-31, session 52dcc2: `node docs/work/chord-elegance/tools/ledger.mjs --walk docs/work/chord-elegance/examination/reduced/ledger-walk.md --grammar docs/work/chord-elegance/examination/reduced/reduced-chord.ebnf` printed 227 features, 26 of them removed, and 0 problems: of the 201 in force, 200 are carried and one (L205) is dropped by R58. `tools/draft-parse.mjs`, made for this phase, read all 200 examples and the 522 blocks of the four paper tests with the draft grammar, 0 problems. `evidence.mjs` found 0 problems in 379 source citations, and the plan's tools pass 135 of 135 tests. The walk put three lost forms back (L30, L34, L66) and led to R82, R83 and R84. David accepted the walk and the corrected draft: "yes". Nothing was played. [verified: rerun by the summary writer 2026-12-31 05:44 CST, after the last edit to the walk, the draft and the rulings at 05:38: `ledger.mjs --walk` 227 features, 26 removed, 0 problems; `draft-parse.mjs` 200 examples, and 128, 124, 142 and 128 blocks of the four paper tests (522), 0 problems; `evidence.mjs` 10 documents, 379 source citations, 0 problems; `node --test` 135 pass, 0 fail. David's answers are reported by session, unverified]
- **Status**: DONE

### Phase 27: The findings put together
- **Tier**: Large
- **Budget**: 400
- **Domain focus**: One report of what the examination found, and of the faults the stories met, each matched to what is already known
- **Entry state**: Phase 26 is DONE.
- **Deliverable**: `docs/work/chord-elegance/findings.md` (new), with `docs/work/chord-elegance/synthesis/known-gaps.md` refreshed first:
  - The known gaps are refreshed and dated: today's open issues on the labels and searches of Phase 1, and today's OPEN ADRs that describe an unbuilt form.
  - The report has four parts:
    1. **The syntax.** By area, what works, what does not, what is awkward and what is missing; the rules that cut across areas; what stories of different kinds are missing; the reduced syntax in short, with its size before and after; and which of David's rulings shaped it. Each of the first survey's figures and reductions is marked confirmed, changed or withdrawn.
    2. **The faults.** K1 to K59, the grouped silent failures and platform defects from the pilot and Batches A and B, and any the probes found. The pilot's logs are compared now, which the Batch B review said had not been done. The faults are ranked by D11 and each is matched to the known gaps, by issue number or OPEN ADR, or marked new. This part is what may become issues in Phase 28.
    3. **Memory.** The findings meant for the paused plan (D13).
    4. **Limits.** What this examination cannot see: the corpus's topics were assigned, the grouping is one reader's judgement, a paper test is not a compiler, and anything else found on the way.
  - The examination's README says the examination is complete and where each part of it is.
  - The report is put in front of David.
- **Files**: `docs/work/chord-elegance/findings.md` (new), `docs/work/chord-elegance/synthesis/known-gaps.md`, `docs/work/chord-elegance/examination/README.md`
- **Exit state**: `docs/work/chord-elegance/findings.md` is written. Every citation and quote in it matches its source, and its totals match the tally over every log. David has seen it.
- **Demonstration**: `node docs/work/chord-elegance/tools/evidence.mjs docs/work/chord-elegance/findings.md` reports no citation or quote failing. The totals printed by `node docs/work/chord-elegance/tools/tally.mjs --all` match the report's.
- **Demonstrated**: 2026-12-31, session 156de7: `node docs/work/chord-elegance/tools/evidence.mjs docs/work/chord-elegance/findings.md` printed 5 source citations, 2 probe citations, 1 probe played, 0 problems. `node docs/work/chord-elegance/tools/tally.mjs --all` printed 48 stories, 1854 problems, 202 of them repeats and 1652 not, and the seven counts by kind that the report has. `tools/faults.mjs --report`, made for this phase with `synthesis/fault-grouping.md`, printed 284 faults, 260 met by a story, 653 entries placed, 213 marked new, 0 problems. The plan's tools pass 140 of 140 tests. The known gaps were gone through again over 407 open issues and 48 OPEN ADRs. David was shown the report in summary, with its limits, and accepted it: "yes". [verified: rerun by the summary writer 2026-12-31 07:08 to 07:10 CST, after the last edit to the report at 06:12: `evidence.mjs` 5 source citations, 2 probe citations, 1 probe played, 0 problems; `tally.mjs --all` 48 stories, 1854 problems, 202 repeats, 1652 not, and the same seven counts by kind; `faults.mjs --report docs/work/chord-elegance/findings.md` 284 faults, 260 met by a story, 653 entries placed, 213 new, 0 problems; `node --test` 140 pass, 0 fail. The counts of open issues and OPEN ADRs, and David's answer, are reported by session, unverified]
- **Status**: DONE

### Phase 28: David's rulings, issues for what he says to file, and the pointer handed back
- **Tier**: Medium
- **Budget**: 250
- **Domain focus**: Turning what David accepts into tracked work, and returning to the paused plan
- **Entry state**: Phase 27 is DONE.
- **Deliverable**: David's rulings, recorded in `docs/work/chord-elegance/findings.md` and in `docs/work/chord-elegance/examination/rulings.md`, and what follows from them:
  - His rulings on the reduced syntax, as a whole and change by change: approved for building, held, or rejected. And on each fault in Part 2 of the report: file it, add it to an existing issue, drop it, or hold it.
  - Issues are filed with `gh issue create` only for the faults he says to file, each with its Chord code inline. Comments go on the existing issues he names. Each filed number is listed in the report.
  - If he approves any of the reduced syntax for building, he is asked whether it deserves an ADR. If he says yes, it is written as a DRAFT naming the decisions it would supersede. Building it is a plan of its own, which writes each grammar-log row when he approves that change for building (D21). The premises not yet written go to that plan as its test.
  - `docs/work/chord-elegance/for-every-actor-remembers.md` (new) holds the memory findings for that plan's Phase 11. A line pointing to it goes under that plan's header.
  - After this phase is flipped DONE, three closing steps run, in this order:
    1. `bash ~/.claude/scripts/plan-archive.sh chord-elegance` moves this directory, with the examination, the probes and the corpus, to `docs/work/archive/chord-elegance/`.
    2. `docs/context/.current-plan` is set to `docs/work/every-actor-remembers/plan.md`.
    3. The `**Superseded by**` line is removed from that plan. Its Phase 11 is CURRENT, as it was when it was paused, and has to finish before that branch lands.
- **Files**: `docs/work/chord-elegance/findings.md`, `docs/work/chord-elegance/examination/rulings.md`, `docs/work/chord-elegance/for-every-actor-remembers.md` (new), `docs/work/every-actor-remembers/plan.md`, `docs/context/.current-plan`
- **Exit state**: Every change of the reduced syntax and every fault in `docs/work/chord-elegance/findings.md` has David's ruling, and every filed issue is listed there with its number. The note for the paused plan is written. After the flip, the closing steps have run, and the next session starts on the memory plan's Phase 11.
- **Demonstration**: The report shows a ruling beside every change and every fault. Each filed issue number opens with `gh issue view`.
- **Demonstrated**: 2026-12-31, session 7a10ea. `findings.md` has "approved for building" beside all 39 changes (R85 to R91) and a ruling for each of the 284 faults, none missing and none twice (R99 to R105), counted by a script that day. Each of the 56 issue numbers in the ruling table was found in the list from `gh issue list --state all`. 39 issues were filed, #1064 to #1102, and #675 was closed. `faults.mjs --report` gives 0 problems, `evidence.mjs` on the report 0 problems, and the plan's tools 140 pass, 0 fail. ADR-423 is written and accepted, with a note on 17 older ADRs, and ADR-424 is a draft with five open questions. `for-every-actor-remembers.md` is written and named under the memory plan's header. [verified: summary writer, 2026-12-31 20:21 CST: a count of the report gives 39 changes marked "approved for building" and 284 faults with one ruling each; all 56 issue numbers in the table exist; #1064 to #1102 are open, 39 of 39; #675 is closed; `faults.mjs` 0 problems, `evidence.mjs` 0 problems, `node --test` 140 pass, 0 fail]
- **Status**: DONE
