# Rulings

Every question the examination put to David, and his answer in his own words. Newest last.

## R1 — What "variant stories" means

- **Asked**: 2026-12-29, session 1a5054. Stories of many different kinds (the plan's reading, which would also approve the revised plan and start Phase 6), one story that plays in different versions, or text and events that vary from one playing to the next.
- **Answer**: "I actually clarified that several ways, so we covered it".
- **Read as**: stories of many different kinds. His messages of the same day that bear on it are the genres he added ("treasure hunt, murder mystery, ancient egypt hieroglyphics, space, …") and "need to throw in every perspective (1st/2nd/3rd person)". Phase 6 started on this reading.

## R2 — Whether the feature ledger is complete and right

- **Asked**: 2026-12-29, sessions 1a5054 and ca71f5. Is any feature missing from the ledger, or described wrongly?
- **Answer**: "the ledger is fine, close Phase 6 and start Phase 7".
- **Read as**: the 225 features stand as written. Phase 6 is closed.

## R3 — Adding `auto-assertion:` to the feature ledger

- **Asked**: 2026-12-29, session ca71f5. The header field was found while the forms were mapped, after the ledger was accepted.
- **Answer**: "yes, add auto-assertion, commit, and start Phase 8".
- **Read as**: it is L226, and the ledger holds 226 features. The same answer starts Phase 8.

## R4 — How a name says which article it takes

- **Asked**: 2026-12-29, session e84ed0, with the Phase 10 report.
- **Why**: `proper` repeats what the `create` line already shows. All 225 corpus people created with no article are `proper`. No form gives a name that always has "the" (eight entries), or a substance (four). Any answer but C reverses part of the ruling of 2026-07-18 in ADR-242, that the article on the `create` line is never read.
- **A, the article is printed as written.** `create a coin` is listed as "a coin", `create the queen` as "the queen", `create some brine` as "some brine", and `create Tobias` as "Tobias". `proper` goes. Every other line may use any article or none, as now. Existing stories change `create the coin` to `create a coin` wherever "a" is wanted, which is nearly every thing: 2,486 blocks in the corpus.
- **B, no article means none, and a new word means "the".** `create Tobias` is "Tobias" and `proper` goes. `create the coin` is still "a coin", and `create the queen` with `a person, unique` is "the queen". Few blocks change. A substance still has no form.
- **C, `proper` stays, and the new word is added beside it.** Nothing existing changes.
- **Recommended**: A.
- **Answer**: 2026-12-29, "print the article as written, then the singular question".
- **Read as**: A. In the reduced syntax the article on the `create` line is what a list prints, a name with none prints with none, and `proper` goes. It is a ruling on the draft: nothing is built, and ADR-242 stands until the plan that builds it.

## R5 — When a block has to say `singular` or `plural`

- **Asked**: 2026-12-29, session e84ed0, after R4.
- **Why**: 2,003 corpus blocks say `singular`, and 266 of them had to write a plural nobody needs. After R4, `create a coin` says already that there is one. `create the clay pots` does not say, and it no longer prints "a clay pots", so a forgotten `plural` is harder to see than the Phase 10 report supposed.
- **A, the compiler asks only where the article does not tell.** `a` and `an` mean one. After `the`, `some` or no article, a thing says `singular` or `plural`.
- **B, only `plural` is ever written.** Anything unmarked is one.
- **C, as now**: every thing says one or the other.
- Under A and B, `singular of` is never asked for, and may be written. `plural of` is asked for as now. A and B reverse part of ADR-409.
- **Recommended**: A.
- **Answer**: 2026-12-29, "a".
- **Read as**: A. In the reduced syntax `a` or `an` on the `create` line means one, and a thing or door created with `the`, `some` or no article says `singular` or `plural`, or the compiler asks. `singular of` is optional. A person, a room and a region say neither, as now. A ruling on the draft: nothing is built, and ADR-409 stands until the plan that builds it.

## R6 — Whether the only `playable` person is the player

- **Asked**: 2026-12-29, session e84ed0, after R5.
- **Why**: 42 of the 43 corpus stories have one `playable` person. All 43 write a start block to name the player, and in 32 it holds that line and nothing else.
- **A, yes.** With one `playable` person, that person is the player, and a start block is written only when there is something to do in it. With two or more, the compiler asks for the start block, as now.
- **B, as now**: every story names the player in its start block.
- A changes ADR-327 D10. `change the player to` stays for the start block and for play.
- **Recommended**: A.
- **Answer**: 2026-12-29, "no we designed actors to be playable and one is the player, but the player can be changed to any playable actor".
- **Read as**: B. `playable` says who may hold the role, and the player is whoever holds it now. They are two facts, and the story states both. ADR-327 D10 stands, the start block stays in every story, and the first survey's reduction 9 is withdrawn.

## R7 — What `unlisted` should mean

- **Asked**: 2026-12-29, session e84ed0, after R6. Withdrawn under R10: `unlisted` keeps its meaning.
- **Why**: today it is a word for a holder: the room does not say what is in or on it (David, 2026-09-06, for the Secret Letter stalls). Eight corpus stories wrote it on a thing or a person that should not be listed itself. It compiles there and does nothing. ADR-369 (I-589, 2026-10-13) had already asked this and recorded that the word is for a holder. David was not told that when he was asked.
- **A, `unlisted` is about the thing that has it**, and `unlisted-contents` is the holder's word. An unlisted thing can still be examined and taken.
- **B, `unlisted` keeps its meaning**, and the compiler refuses it on anything that holds nothing. A thing that should not be listed stays `scenery`, and cannot be taken.
- **Recommended**: A.

## R8 — Whether `opens when unlocked` and `closes when switched off` can go

- **Asked**: not put to him with its code. It was named on 2026-12-29, session e84ed0, as the question after R7.
- **Answer**: "that question is very concerning - that was an older design decision fully implemented".
- **Read as**: the question about these two lines, which ADR-392 D4 decided and which is built. The cut is withdrawn and the form is kept. He may have meant R7, or both, and has been asked.

## R9 — What the whole exercise is for

- **Asked**: 2026-12-29, session e84ed0. The question was how to treat a decision that is already built.
- **Answer**: "the goal of this entire exercise is to build stories that collectively implement every Chord feature".
- **Read as**: the measure is whether the stories, taken together, use every feature. That reading dropped the reduction, and R10 corrects it.

## R10 — What "reduce" means

- **Asked**: 2026-12-29, session e84ed0. He was asked whether to replace the examination with stories that cover every feature.
- **Answer**: "when I said reduce, I meant keep all existing features, but if possible, trim the syntax to the minimum required for an author to use those features - the assumption was that we've been running hard at adding things and I wasn't paying attention to every little detail and now I am".
- **Read as**:
  - Every feature stays. What the platform does for an author is the feature, so writing the same thing out by hand is not keeping it.
  - What is trimmed is what an author has to write or know to use a feature.
  - A form that works badly is noted as left to mend. That is no reason to change its words, and no new word is proposed as a trim.
  - Every trim goes to David with its history: who decided the form, when, and what uses it.
  - R4 and R5 are trims and stand. R6 and R8 stand. R7 is withdrawn.
  - With R9: the stories together use every feature, which is the measure that the trimmed syntax has lost none.

## R11 — Whether the plan is changed as R10 says

- **Asked**: 2026-12-29, session e84ed0, with the four changes: the area phases under the rule, a coverage check, about five stories for the gaps, and the trimmed syntax tested against the stories.
- **Answer**: "yes, change the plan, commit, then the first open trim".
- **Read as**: approval of the four. They are D29 and Phases 20 to 22 of the plan. D27 is settled with them.

## R12 — Whether a name works in every place, with or without its article

- **Asked**: 2026-12-29, session e84ed0, and explained again at his word, "explain first".
- **What is trimmed**: an author no longer has to know which places need an article. No word is added, and every line that compiles today still means the same.
- **Where it is needed today**: `in` and `on` in a `create` block; the other noun of a clause head, straight after the verb; the start of a `must` line; a machine's trigger. A capitalised name in a trait's `entity` field fails in play. The table is `rules/names.md`.
- **Who decided it**: the first design took an article as the mark of a kind or a placement, which is what tells `on the bench` from `on the player taking`. ADR-369 D3 (accepted and built, October 2026) leans on it for `in the Shed` beside `in to the Shed`. The log's row for `must` (2026-07-11) has the line open with a small letter, so that prose is not read as a requirement. ADR-372 D1 has the rule for the other noun.
- **What uses it**: every story. 30 of the 43 met the refusal, and write `in the Exchange Street`.
- **Recommended**: yes.
- **Answer**: 2026-12-29, "I would frame this as helping the author define both with the intended results - not trying to solve edge cases".
- **Read as**: yes. An author names a thing with an article or without one, on any line, and gets what was meant. The draft says that and shows both. It sets out no rules for unusual names. He was told of this reading when it was recorded.
- **For the trims after it**: each is put as what the author writes and what comes of it, without a list of edge cases.

## R13 — Whether a person is placed with `in`, as a thing is

- **Asked**: 2026-12-29, session e84ed0.
- **What is trimmed**: `starts in`. The author places a person with `in`, as everything else is placed.
- **Who decided it**: it is in the language's first design (2026-07-10, for the player's own block). ADR-327 (2026-08-26) kept it when the player became a role: it "stays on the character".
  ADR-289 D4 settled that it is a second spelling and not a second idea: the emphatic one, for something expected to move. The loader treats the two alike (`packages/story-loader/src/build/wiring.ts:96`).
- **What uses it**: 44 people in the corpus, every one of them playable, against 228 people placed with `in`; and most of the repository's stories.
- **What the player sees**: the same. `tn-people` was played both ways on 2026-12-29, and every turn matched.
- **Recommended**: yes.
- **Answer**: 2026-12-29, "both are fine".
- **Read as**: both wordings stay, and nothing is trimmed here. He was told of this reading when it was recorded.

## R14 — How a long list of rooms is written

- **Asked**: 2026-12-29, session e84ed0. It was brought to him as withdrawn, on the ground that no other spelling was shorter than `patrol with route [the Hall, the Porch] and wait-turns 2`.
- **Answer**: "the inline routing is no good for long lists. I'd keep "with route" and then as an indented section route and an indented list of rooms".
- **Read as**: `with route` stays on the trait's line. The rooms go in a section of their own in the block, headed `route`, one room to a line, indented under it. A form is judged by how it reads as well as by how much is written.
- **Asked next**: whether the bracketed list stays for a short route (A, no; B, yes). `allowed-rooms` and `forbidden-rooms` take a list the same way, and were shown in the same form.
- **Answer**: 2026-12-29, "a".
- **Read as**: the section is the only way, for all three. The brackets go. Eight stories have a bracketed list today, Fernhill among them. The section ends where its indent does, as `grammar` does in an action.
- **Who decided the brackets**: the grammar log's row of 2026-07-18 (ADR-215).

## R15 — Whether a list of acts may also name the other thing

- **Asked**: 2026-12-29, session e84ed0, with the Phase 11 report.
- **What is trimmed**: writing one clause twice. `on the player showing, giving the coin` gives one answer to both acts.
- **Who decided it**: ADR-368 (David, 2026-10-13) lets a head list its acts, and ADR-372 (David, 2026-10-14) lets a head name the other thing. ADR-372 D1 refused the two on one head. Its record gives no reason.
- **What uses it**: seven corpus stories tried it and wrote the clause twice. Lists are on 102 corpus lines and the other thing on 256.
- **What the player sees**: the same as the two clauses give today.
- **Recommended**: yes.
- **Answer**: 2026-12-29, "yes".
- **Read as**: a head may list its acts and name the other thing. ADR-372 stands until the plan that builds it.

## R16 — Whether a thing may answer the story's own verb in its own block

- **Asked**: 2026-12-29, session e84ed0, after R15. He first asked how the verb is defined for the parser, and was shown `define action testing` with its `grammar` lines, played.
- **What is trimmed**: a trait written for one thing. `on the player testing` stands in the relay's own block, as `on the player taking` does.
- **Who decided it**: ADR-394 D9 (David, 2026-11-11, "A"). A story action was built to run a thing's `after` clauses and its traits' `on` clauses, and never the thing's own `on`. Such a clause compiled and then failed to load, so the ruling made it a compile error that says what to write. ADR-394's own rule is that a response belongs to the thing that owns it.
- **What uses it**: 23 corpus stories logged that they had to write a trait for this. By the first survey, 149 of the corpus's 307 traits are carried by one thing.
- **What the player sees**: the same as the trait gives today.
- **What building it takes**: a change to the platform and not only to the grammar, because the action has to ask the thing's own clause.
- **Recommended**: yes.
- **Answer**: 2026-12-29, "yes, let a thing answer it in its own block".
- **Read as**: `on the player <verb>` in a thing's own block answers the story's verb as it answers a platform verb. `define action` is as it was. A trait is for what several things share. ADR-394 D9 stands until the plan that builds it.

## R17 — Whether `must` takes whatever a condition takes

- **Asked**: 2026-12-29, session e84ed0, with the Phase 12 report.
- **What is trimmed**: a second list to learn. What can be asked after `when` can be required with `must`: `the coin must be here`, `the player must know the price`, `Rook's coins must be at least 2`, `the player must have any key-ring`.
- **Who decided it**: David approved `must` on 2026-07-11, with the tests of that day: `be`, `have`, `hold`, `wear`, `see`, `reach`. Conditions gained `is here` on 2026-07-12, and later numbers, `knows`, `is at` and `remembers`. `must` was not taken along. No record says that it should not be.
- **What uses it**: `must` is on 341 corpus lines, in 42 stories. Seven stories wrote one of these and were refused, with a message about a missing name or state.
- **What the player sees**: the author's own refusal, as from any other `must`.
- **Recommended**: yes.
- **Answer**: 2026-12-29, "I'm okay with the trim, but the syntax is terrible "the coin must be here: no-coin"".
- **Read as**: `must` takes whatever a condition takes. How the line is written is to be done better, and is R18.

## R18 — How a requirement and a refusal are written

- **Asked**: 2026-12-29, session e84ed0, after R17.
- **Why**: in `the coin must be here: no-coin` nothing says that `no-coin` is what is said when the coin is not here. `refuse when the player wears the mitten: no-mitten` has the same colon. Every other line that speaks puts the phrase after its verb: `phrase bell-rings when …`.
- **A**: `the coin must be here, otherwise refuse no-coin`, and `refuse no-mitten when the player wears the mitten`. All its words are in Chord today: a story action has `otherwise refuse`.
- **B**: only `refuse no-coin when the coin is not here`. `must` goes, and every line that speaks has one shape. It undoes "one form per polarity" (David, 2026-07-11).
- **What uses it**: 341 `must` lines and 655 `refuse when` lines in the corpus, and 336 in the repository's stories. Either way a tool could rewrite them.
- **Recommended**: A.
- **His own form**: 2026-12-29, "why not: on the player touching while holding the coin". Played that day: `while the player has the coin` on the head works, and the platform's own line answers when it is false. `while holding the coin` is refused, and so is a second clause for the same act (`analysis.duplicate-clause`).
- **Asked next**: whether his form stands beside `must` or replaces it. The recommendation was beside it, for a list of requirements.
- **Answer**: 2026-12-29, "I don't like the must have inline "switch statement" - an author has no problem being verbose and pedantic".
- **Read as**: it replaces the list. Each case is a clause of its own, with its situation on the head and what happens under it. A and B above are set aside. More lines are no cost to an author: a form is judged by whether it reads plainly, and not by its length.
- **Shown whole, and confirmed**: 2026-12-29, "yeah we're trying to tighten the syntax up, but clarity overrides that and author-friendly is #1".
- **The form**: one clause for each situation. The first, from the top, whose `while` holds answers; one with no `while` answered the rest of the time as first shown, which he then ruled out (below). `holding` and `wearing` need no name after `the player`. `must … : key` and `refuse when … : key` leave clauses, and `refuse <phrase>` stays. Several lines under one condition are the body of such a clause.
- **What it settles**: R17, since what can be asked is asked after `while`; and `refuse when not` before a condition with a name, which is `while not case-ready`. It changes the rulings of 2026-07-11 on `must` and of 2026-07-12 on `refuse when`.
- **No clause is a fallback**: 2026-12-29, "the second "on" block without a filter could be seen as an assumed piece of logic", and then, shown `otherwise on the player touching`, "no "otherwise" - too much like if-then-else and we don't do that in Chord". So every clause beside another for the same act states its own situation in full, `while holding the coin and not wearing the mitten`. A clause that stands alone means every time.
- **The order for every later question**: author-friendly first, then clear, then tight.

## R19 — How a story's own action says what it needs

- **Asked**: 2026-12-29, session e84ed0, after R18.
- **Why**: `define action` holds the same lines that R18 takes out of clauses, `the player must be in the Shed: not-here` and `refuse when the coin is dull: too-dull`, and has no clauses.
- **Proposed**: the action holds clauses in R18's form, `on the player testing while not holding the meter`. What is said when the thing named has no answer needs a wording that states that, in place of `otherwise refuse`: a plain clause, `otherwise` and `anything else` are all ruled out by R18. `grammar` and `the target must be reachable` stay as they are.
- **Who decided today's form**: David, 2026-07-11 (`must`) and 2026-07-12 (`refuse when` in a body). It is Phase 14's area, and is asked here because it follows from R18.
- **Asked of the last clause**: "what are we trying to say in the "no answer" block?" It is the line for a thing the story says nothing about.
- **His idea**: 2026-12-29, "maybe we include default responses in the action definition?"
- **Read as**: an action carries its stock lines as part of its definition, as a platform verb does, and none of them is a clause. What the action needs of the player stays a clause in R18's form. It was shown to him whole:

```chord
define action testing
  grammar
    test the target
  the target must be reachable

  default responses
    nothing named:
      Test what?
    out of reach:
      You can't quite reach {the target}.
    cannot be tested:
      There is nothing to test about {the target}.

  on the player testing while not holding the meter
    refuse no-meter
  end on
```

- **Answer**: 2026-12-29, "yes, that's the shape, record it".
- **What it replaces**: `refuse without <slot>: <key>` (3 corpus lines) and `otherwise refuse <key>` (188). A default left out is said by the platform in its own words. Phase 14 starts from this.

## R20 — Whether a plural thing takes `are`

- **Asked**: 2026-12-29, session e84ed0, after R19.
- **What it gives an author**: a condition in English. `the pots are in the Yard` for a thing marked `plural`.
- **Who decided it**: ADR-327 (David, 2026-08-26), which took `it` out of the language, says that the spelling `the mercenaries is aggressive` "becomes ubiquitous rather than occasional". It is written there as a cost, and no reason against `are` is given. `are` is in Chord for the sails of a vehicle (ADR-375 D7).
- **What uses it**: 345 corpus blocks say `plural`, and 189 more `plural of`. Eleven stories wrote `are` and were refused.
- **Recommended**: yes.
- **Answer**: 2026-12-29, "yes to are, and keep is working beside it".
- **Read as**: a thing marked `plural` takes `are` wherever a condition takes `is`, and `is` still works for it. No story has to change.

## R21 — Whether each `states:` line is a fact of its own

- **Asked**: 2026-12-29, session e84ed0, with the Phase 13 report.
- **What an author writes**: two `states:` lines for two facts about Rook, `easy, angry` and `unsure, convinced`.
- **What comes of it today**: it compiles, and the two become one list. Rook begins `easy` and not `unsure`, and once he is `convinced` he is neither `easy` nor `angry`. `probes/st-states` plays it. The same goes for a thing's own states beside a trait's (K1), and for the story's.
- **Who decided it**: no record of a ruling that a thing has one list was found. The log's row D8 of 2026-07-11 gives every thing with a trait that trait's states, beside its own. `states:` came in with the first design, and the rulings of 2026-07-11 are about their order and their names.
- **What uses it**: 394 lines in the corpus. Eleven stories wanted two facts and gave one up, kept it as a number, or made a word for each pair.
- **Recommended**: yes.
- **Answer**: 2026-12-29, "yes, each states line is its own fact though maybe we should let the author name the group?" And then, shown `temper states, reversible: easy, angry` with `Rook's temper is angry`, `change Rook's temper to easy` and `select on Rook's temper`: "temper states reads right, and require names for two or more".
- **Read as**: a thing may have several `states` lines, and each is a fact of its own. One line needs no name. With two or more, each is named: `temper states: easy, angry`. The name is how the fact is asked about, changed and selected on, and the bare word still works where only one group has it. It holds for a person, a thing, a trait and the story.
- **With a trait**: R26 settles it. A trait's line always has a name, and the thing's own line needs one beside it.

## R22 — How a long wait is written

- **Asked**: 2026-12-29, session e84ed0, after R21, with `define timer final-call` of `e021-low-gravity-olympics`, whose twenty turns are named `twenty` down to `one`.
- **Proposed**: a name is a stage, and says how long it lasts: `first-call for 5 turns`. A name with no `for` is one turn, as now.
- **Who decided today's form**: David, 2026-08-23 (ADR-325 D3): a story never says a number about a timer.
- **What uses it**: 44 timers in the corpus, with 238 named turns, of which 73 have a line to say. Fifteen stories met it.
- **Answer**: 2026-12-29, "yes - the enumerated list is just bad design".
- **Read as**: as proposed. The timer still does the counting, and the names still carry the meaning.

## R23 — Whether a machine can be asked what state it is in

- **Asked**: 2026-12-29, session e84ed0, after R22, with `the start sequence` of `e020-salvage-rights`.
- **What comes of it today**: nothing outside a machine can ask. Thirteen stories copied its state onto a thing.
- **Who decided it**: no ruling against it was found. ADR-119 and ADR-377 do not speak of reading one from a condition. A timer can be asked, and so can a vehicle's own machine.
- **Recommended**: yes.
- **Answer**: 2026-12-29, "yes, let an author ask a machine its state".
- **Read as**: a machine is asked by its name, `while the start sequence is flowing`, wherever a condition may stand.

## R24 — What to do about a state that means "not yet"

- **Asked**: 2026-12-29, session e84ed0, after R23: whether `states: undug, dug` should be allowed. Twelve stories were refused such a pair and chose a word to get past the rule, among them `resting`, `dusty`, `alone` and `officious`.
- **Who decided the rule**: David, 2026-07-11 (D9): "a state names what the thing IS, never the absence of another state".
- **Answer**: 2026-12-29, "undug is not a word".
- **Asked next**: whether a line `can become dug` would save the author from naming the absence.
- **Answer**: 2026-12-29, "technically we don't care. I would personally use excavate which reads cleaner, but this is a line we might want leave to the author".
- **Read as**: what a state is called is the author's choice. The compiler no longer refuses a pair for being a word and its opposite (`analysis.negated-state`), so `states: unexcavated, excavated` compiles. No new line is added. The refusals of `true`, `false`, `yes`, `no` and of pairs the platform keeps, such as `open` and `closed`, were not part of the question and stay. He was told of this reading when it was recorded.

## R25 — Whether whatever a command names may answer it, and the room when it names nothing

- **Asked**: 2026-12-29, session e84ed0, with the Phase 14 report.
- **What an author writes**: `on the player pouring` in the bowl's block, for POUR JAR INTO BOWL; and `on the player hooting` in the yard's, for HOOT.
- **What comes of it today**: only the first thing named is asked, and a verb that names nothing asks nobody. `probes/tr-verbs` plays both. Nothing warns the author.
- **Who decided it**: for platform verbs a clause on either thing answers (ADR-372), and the room answers a verb that names nothing, as the guide says. For a story's own verb no ruling was found that only the first is asked.
- **What uses it**: nine stories met the first, and three the second.
- **Recommended**: yes. It is R16 carried to whatever the player names.
- **On the way**: 2026-12-29, "I need the new syntax", since `on the player pouring` in the bowl's block does not say whether it is poured out or into. Then, of a jar of water, "I see a gap - the contents of the jar are not defined": Chord has no liquids until ADR-219 is built, and that is recorded as missing. Then, of a verb `fit`, that a player would type `put cog in orrery`, and an invented verb risks a puzzle of guessing the word. The platform's own verbs come first, and `extend action` adds a wording to one.
- **The form shown**: `after the player putting the brass cog in the orrery`, in the orrery's block, and `on the player putting anything in the orrery while not holding the brass cog`.
- **Answer**: 2026-12-29, "yes, that reads right, record it".
- **Read as**: a clause with two things in it is written as the player types it, with the owner named in its place. It holds for the platform's verbs and for a story's own, whose joining word comes from the action's `grammar`. Either thing may answer. The room answers a verb that names nothing. A clause with one thing in it stays as it is.

## R26 — Whether a trait's `states` line is always named

- **Asked**: 2026-12-29, session e84ed0, after R25. R21 left it open.
- **Why**: a trait's states sit beside the states of whatever carries it, and beside other traits'. `probes/tr-traits` has a toy with a trait's `slack, tight` and its own `whole, dented`, and denting it made it no longer tight.
- **Recommended**: yes. The trait's line always carries a name, and the thing's own line needs one when it has a trait with states.
- **Answer**: 2026-12-29, "yes, a trait's states line always has a name".
- **Read as**: as recommended: `spring states, reversible: slack, tight` in the trait, changed as `its spring`. A thing with one `states` line and no trait that brings states needs no name. The bare word still works where only one group has it.

## R27 — How one clause for several acts is written, now that the owner is named

- **Asked**: 2026-12-29, session e84ed0, after R26.
- **Why**: R15 gave `on the player showing, giving the coin`, in Rook's block, before R25 had a clause with two things written as the player types it. By R25 it is `on the player showing the coin to Rook`.
- **Proposed**: `on the player showing or giving the coin to Rook`.
- **Who decided the comma**: ADR-368 (David, 2026-10-13). It refused `and` and `or` between acts.
- **Answer**: 2026-12-29, "yes, that reads right, record it and start Phase 15".
- **Read as**: acts are listed with commas and `or` before the last, `on the player touching, pushing or pulling the hot stove`. A list with commas only still works. It holds with one thing in the clause or two.

## R28 — How a value gets into a sentence

- **Asked**: 2026-12-29, session e84ed0, with the Phase 15 report.
- **What comes of it today**: a value is given a name where the phrase is spoken, and the text asks for it by that name with a word for its kind, `{number:sum}`. The guide shows `{sum}`, which is refused. Two values joined with `and` lose the whole line.
- **What uses it**: 72 corpus lines in 23 stories pass a value. Twelve stories met the first trouble and eight the second.
- **A**: the text names the value itself, `{the purse's pence}`, and nothing is passed.
- **B**: a value is passed as now, `{sum}` prints it, and two are joined with `and`.
- **Recommended**: A, and B for a text that several things share.
- **On the way**: of `It takes {its turns} turns.` in a trait, "this seems odd". Inside a trait the name of the value is enough, `{winds-needed}`, and a value is named for what it holds.
- **Answer**: 2026-12-29, "yes, both read right, record it".
- **Read as**: a text names a value where it stands: `{the purse's pence}` anywhere, `{winds-needed}` in the trait that declares it. No word for its kind is needed. Passing a value with `with` stays for a text that needs it, and there `{sum}` prints it and two are joined with `and`.

## R29 — Whether a thing's own words may depend on its situation

- **Asked**: 2026-12-29, session e84ed0, after R28, with `phrase description while the wall mark is washed:` and `phrase present while the queen is seated:`.
- **What comes of it today**: only `detail` and `present` take a `while`, and `present` only once. Anything else is refused (`analysis.override-gate`). Five stories tried.
- **Who decided it**: no ruling that it should be so. The log's row Z3b (2026-07-12) says "`while` on prose is never artificially restricted". ADR-376 (David, 2026-10-17, Q-3) takes `phrase description while` for a form already shipped, and the guide's page on expanses teaches it.
- **Answer**: 2026-12-29, "yes, that reads right, record it".
- **Read as**: any of a thing's own words may take a `while`, and there may be one for each situation: its description, its presence line, and its words for a trait's line. Each says when it applies. A description with no `while` stands alone, as now.

## R30 — Where a vehicle is, without `otherwise`

- **Asked**: 2026-12-29, session e84ed0, with the Phase 16 report.
- **What comes of it today**: a `position` block says where a vehicle is by the state of things, and its last row must begin with `otherwise` (`analysis.position-no-otherwise`).
- **Who decided it**: ADR-366 D5a, October 2026. R18 of today rules out a fallback of any wording.
- **Proposed**: every row states its situation with `while`, and the `otherwise` row goes. When no row holds, the vehicle stays where it is.
- **Answer**: 2026-12-29, to `the Well Top while the lever is lowered`: "nope: when the lever is raised: the Well Bottom".
- **Read as**: the rows keep today's form, `when <condition>: <stop>`, and each states its situation in full. The `otherwise` row goes. That the vehicle stays where it is when no row holds was in the proposal, and his answer did not speak of it.

## R31 — One direction, two places

- **Asked**: 2026-12-29, session e84ed0, after R30, with a ferry whose `out` leads to the bank it is at.
- **What comes of it today**: the second line is refused (`analysis.duplicate-exit`). Three stories wrote it.
- **Who decided it**: ADR-360 D3a, 2026-10-08, for two exits written by mistake. `while` on an exit came later, in ADR-378.
- **Answer**: 2026-12-29, "yes, both read right, record it".
- **Read as**: a room may have several exits in one direction when each has its own `while`: `out to the Near Bank while the ferry rope is slack`, `out to the Far Bank while the ferry rope is hauled`. Two with no `while` stay an error.

## R32 — Scenery in two regions

- **Asked**: 2026-12-29, session e84ed0, after R31, with one sun `in the Camp and the Road`.
- **What comes of it today**: a list may name rooms only (`analysis.backdrop-not-room`), and one region may stand alone. Five stories wrote two.
- **Who decided it**: ADR-374 D2, 2026-10-15. Nothing was found there against a list of regions.
- **Answer**: 2026-12-29, "yes, that reads right, record it".
- **Read as**: the list on a piece of scenery may name regions, rooms, or both.

## R33 — When a vehicle arrives

- **Asked**: 2026-12-29, session e84ed0, after R32, with a ferry and `when the ferry arrives at the Island`.
- **What comes of it today**: no line says it. `when the ferry moves` compiles and never runs, and `on every turn while the ferry is at the Island, once` speaks a turn late. Four stories wanted it.
- **Who decided it**: nobody. ADR-366 gave vehicles `becomes under way`, and arriving was not taken up. This is an addition, not a trim.
- **On the way**: "need new syntax", answered by showing the line by itself, in the ferry's block, in the island's block, and with a `while`.
- **Answer**: 2026-12-29, "yes, that reads right, record it".
- **Read as**: `when <vehicle> arrives at <place>` … `end when`, in the vehicle's block or the place's, with a `while` if the author wants one. It always names both, and runs on the turn of the arrival, after the platform's own line. Left to mend beside it: `when the ferry moves` should run for a vehicle, and a room's `after the player entering` when the player rides in (K48).

## R34 — A question asked only when it matters

- **Asked**: 2026-12-29, session e84ed0, with the Phase 17 report, and again in session 1e9363 with code from `e004` and `e037`.
- **What comes of it today**: `then asks <key>` takes no `when` (`parse.then-exchange`) and cannot stand in a clause (`parse.then-context`). 17 stories wanted the first and four the second. Inside `select` or `first time` it compiles and then fails in play (K24).
- **Who decided it**: ADR-320 brought `then asks` in August 2026. Nothing was found there against a `when`.
- **Proposed at first**: `then asks a-favour when wardrobe-in-the-way`, and `then asks for-what` in a clause of the person's own.
- **On the way**: 2026-12-29, "this breaks my coding rule: then asks". It is the rule given on the way to the ruling on clauses, "too much like if-then-else and we don't do that in Chord". The line was put again with the person's name first, as other lines name who acts (ADR-329).
- **Answer**: 2026-12-29, "yes, both read right, record it", to `Alf asks a-favour when wardrobe-in-the-way`, in a topic row and in a person's own clause.
- **Read as**: `<person> asks <question>` puts the question, and takes a `when`. It may stand in a row of talk or in a clause of that person's own. `then asks` goes, and no line of Chord starts with `then`. `then invites`, the softer form, which no story uses, becomes `<person> invites <question>`; he was told so, and his answer did not speak of it. Left to mend beside it: the question inside `select` or `first time` (K24). A ruling on the draft: nothing is built, and ADR-320 stands until the plan that builds it.

## R35 — A piece of a tale that waits to be asked for

- **Asked**: 2026-12-29, session 1e9363, after R34, with the gardener machine of `e019`.
- **What comes of it today**: a tale moves on by itself, so `wait` brings the next piece as `go on` does. No condition holds a piece until the player asks. Eleven stories wanted it.
- **Who decided it**: ADR-320 D14, 2026-08-17, from David's requirement that a person carries a tale forward: "Either side can move the conversation; neither must." This is an addition, not a trim.
- **Answer**: 2026-12-29, "yes, that reads right, record it".
- **Read as**: `beat, when asked:` holds a piece until the player says `go on` or one of its fellows, or asks about the tale's subject again. A plain `beat:` still comes by itself, and one tale may have both. The conclusion follows by itself after the last piece, as shown to him. Nothing is built.

## R36 — Being told, as against being asked

- **Asked**: 2026-12-29, session 1e9363, after R35, with the Professor and the swallow of `e016`.
- **What comes of it today**: a topic row begins with `about` and answers ASK and TELL alike. Seven stories wanted them apart.
- **Who decided it**: ADR-239 D1, 2026-07-18, which left rows for one verb to "a future ratchet conversation, not designed here". This is an addition, not a trim.
- **Answer**: 2026-12-29, "yes, both read right, record it".
- **Read as**: `told about "the swallow":` answers TELL, `asked about "the swallow":` answers ASK, and `about` answers both, as now. One subject may have a `told about` row and an `asked about` row. Nothing is built.

## R37 — One situation for all of a person's topics

- **Asked**: 2026-12-29, session 1e9363, after R36, with Mr Lusk of `e004`, who will not talk while he is selling.
- **What comes of it today**: a topic row that matches answers first, and a clause on asking is never reached (K23). Eight stories copied one condition on to every row. `e002`, `e010` and `e028` have the clause.
- **Who decided it**: David, 2026-07-18 (ADR-239 D5): a row that matches "fully owns the response", and the clause with no filter answers only what no row matches. This narrows it.
- **Answer**: 2026-12-29, "yes, it should come first, record it".
- **Read as**: `on the player asking, telling while <situation>` with a `refuse` under it is read before the person's topics. A clause with no `while` still answers only what no row matches. No word is added; the form is R18's. Nothing is built, and ADR-239 D5 stands until the plan that builds it.

## R38 — Whose mood, and whose feeling

- **Asked**: 2026-12-29 and 2026-12-30, session 75dd95, with the Phase 18 report.
- **What comes of it today**: `change mood to` and `change feeling toward` mean the owner of the block. In another thing's block they compile, then fail in play, and the rest of the clause is lost (K42). Eight stories wanted to name the person.
- **Who decided it**: ADR-310 D3, August 2026, which chose one verb, `change`, for a state, a mood and a feeling. Nothing was found there against naming the person. R21 gave a named group of states the same shape: `change Rook's temper to easy`.
- **On the way**: the first example had a goose turned back into a book by one clause on the goose. 2026-12-29, "I think modeling an animal into an inanimate object requires more", and then 2026-12-30, "You would have two objects, one off stage". So one thing becoming another is two things, one of them offstage, moved with `move … offstage` and `move … here`. Nothing is missing for it.
- **Answer**: 2026-12-30, "Yes", to `change Pim's mood to calm` and `change Pim's feeling toward the player to trusts`, in any block.
- **Read as**: a mood and a feeling are changed by naming whose they are, in any block. Whether the line with no name stays for a person's own block was not asked. Left to mend beside it: a mood that drifts off its word on the turn it is set (K2, K3). A ruling on the draft: nothing is built, and ADR-310 D3 stands until the plan that builds it.

## R39 — What a feeling can say

- **Asked**: 2026-12-30, session 75dd95, after R38. It was put first as a trim of wording: `dislikes the rower` in place of `feels dislikes the rower`.
- **On the way**: 2026-12-30, "dislikes is too binary for feelings towards an actor/event/object".
- **What comes of it today**: a feeling is one number from -100 to 100 for each target, read as one of eight words. A second `feels` line for the same target is refused (`analysis.feels-duplicate`), a condition holds only for the exact word, and an event cannot be a target.
- **Who decided it**: ADR-141 (the eight words and their ranges) and ADR-310 D3 (`feels`).
- **What uses it**: 26 corpus stories, 92 lines; 3 repository stories, 35 lines.
- **A**: how strong it is, with the words personality has. **B**: more than one feeling at once. **C**: both. In each, a feeling may also be about an event the person knows of.
- **Recommended**: C.
- **Answer**: 2026-12-30, "C".
- **Read as**: a feeling has a strength, a person may hold several toward one target, and the target may be a person, a thing or an event. The code he chose from is written without `feels`, `somewhat dislikes the rower` and `when Skorri dislikes the rower`, and that is taken as the wording. He was told of this reading when it was recorded. It is an addition and not a trim, and needs a change to the platform as well as the grammar. Nothing is built, and ADR-141 and ADR-310 D3 stand until the plan that builds it.
- **Asked next**: how one feeling among several is changed, with `make Skorri trust the rower`, `make Skorri somewhat dislike the rower` and `make Skorri stop being wary of the wreck`.
- **Answer**: 2026-12-30, "If dislikes is in the feelings enumeration it's fine".
- **Read as**: yes. `dislikes` is one of the eight words, and the feelings stay a fixed list. `make <person> <feeling> <target>` adds a feeling or changes its strength and leaves the others alone, and `make <person> stop …` ends one. It takes the place of the feeling half of R38; the mood half stands. As shown to him, `when Skorri dislikes the rower` holds at any strength, and `strongly` stands before a verb where `very` cannot.

## R40 — A goal that changes something

- **Asked**: 2026-12-30, session 75dd95, after R39, with the factor of `e003`, who walks to Zaynab, complains, and is grumbling from then on.
- **What comes of it today**: `change` is refused as a step (`parse.goal-step`). Nine stories wanted it, and put the change in a clause of its own or in an action made up to hold it.
- **Who decided it**: ADR-310 D8, August 2026, which lists the steps. No reason was found there for leaving `change` out. This is an addition, not a trim.
- **Answer**: 2026-12-30, "Yes", to `change the factor to grumbling` as the last step of his goal.
- **Read as**: `change` is a step of a goal. It happens when the goal reaches it, and takes no turn of its own. As shown to him, the lines of R38 and R39 are steps as well: `change Pim's mood to calm`, `make Skorri trust the rower`. Nothing is built.

## R41 — How often a goal runs

- **Asked**: 2026-12-30, session 75dd95, after R40, with Mr Lindgren's morning (`e042`) and Pim's confession (`e034`).
- **What comes of it today**: a goal runs once each time its `active when` becomes true. 12 stories wanted one that comes round again, and `e034` one that never does.
- **Who decided it**: David, 2026-08-16 (ADR-145's amendment), who turned down a goal that loops by default and one that can run only once. That default stands. This is an addition, not a trim.
- **Answer**: 2026-12-30, "Agreed", to `goal the-morning, low, repeating` and `goal confess, high, once`.
- **Read as**: a goal may say `repeating` or `once` after its priority. A repeating goal starts another round while its `active when` is true, or always when it has none. A goal with `once` never runs again. With neither word it runs as now. Whether a goal stops in the middle when its `active when` stops being true (K15) was not asked. Nothing is built.

## R42 — An influence that holds only while something is so

- **Asked**: 2026-12-30, session 75dd95, after R41, with Vivian's misery of `e008`.
- **What comes of it today**: `while` on the first line of an influence is refused (`parse.influence-header`), so an influence never ends while the person is there. Four stories wrote it there, and a fifth on the influence's phrase.
- **Who decided it**: ADR-310 D9, August 2026. Nothing was found there against a condition. This is an addition, not a trim.
- **Answer**: 2026-12-30, "Yes", to `influence misery, passive, room while Vivian Lace is not cleared`.
- **Read as**: an influence may have a `while`. When it stops being true the influence ends for everybody it was on, and its `on expired` line is said. When it is true again, the influence is back. No word is added. Nothing is built.

## R43 — A person seen to lose face

- **Asked**: 2026-12-30, session 75dd95, after R42, with Ansgar owning up in front of Brite (`e005`).
- **What comes of it today**: `Ansgar admits fault` is refused as a line (`parse.unknown-statement`), and nothing in the platform makes such an act happen (issue 1016). Naming one with `define topic` and asking whether a person knows of it both compile. 12 stories wanted it.
- **Who decided it**: David, 2026-08-15 (ADR-318 D7), who settled the six acts. The platform was to detect them, and that was not built. This is an addition, not a trim.
- **Answer**: 2026-12-30, "Yes", to `Ansgar admits fault` as a line in a clause.
- **Read as**: `<person> <act>` makes one of the six happen, for the player as for anybody else. Those who can see the person come to know of it and can pass it on. It prints nothing. As shown to him, the sixth is written `Mr Sallow is caught lying`. Nothing is built.

## R44 — Adding a line that states a fact to the feature ledger

- **Asked**: 2026-12-30, session 75dd95, after R43. `, claims <fact> is <value>` on a phrase is built and works, and the ledger had no row for it.
- **On the way**: 2026-12-30, "Need more code", answered with the whole of Dunn and his ledger from `probes/il-secrets`, and what it prints.
- **Answer**: 2026-12-30, "Yes".
- **Read as**: it is L227, and the ledger holds 227 features. The same answer closes Phase 18.

## R45 — Kinds of goal, and which of them may use chance

- **Asked**: 2026-12-30, session 79d1b5: when the reason for a goal goes away partway through (K15), does the person stop? The choices were a `while` on the goal's first line, always stopping, or always carrying on.
- **What comes of it today**: a goal carries on to its last step. `e023` needs its goal to stop, and `e033` needs its goal to carry on. ADR-310 D8 says a goal stops. ADR-145 says it keeps the reading that began it, and also that goals "can be deactivated if conditions change".
- **On the way**: he answered with kinds of goal in place of a letter. "one is just patrolling, moving from room to room and back or whatever the game allows … we need leeway on patrolling the character to literally jump rooms without any reason"; "a very specific task at that once completed is over and done with and never can be restarted"; and "a character needs to solve a puzzle, acquire objects, or in a more complex goal use emotional tools to push another character towards a desired state". Two more were put to him from the corpus: answering a cue each time it comes (`e026`), and keeping at something while a situation lasts (`e023`). He added the turtle of Enchanter, which acts on the player's behalf.
- **Then**: "I think all goals need to be deterministic". It was put to him that goals never roll dice, and that random wandering is a habit any goal overrides.
- **Answer**: 2026-12-30, "Yes, patrol routes would be excluded from determinism. I was thinking the kinds of goals that we give an actor that include a number of commands that we check before we ask the actor to start the goal."
- **Read as**: the rule against chance is for a goal made of commands that somebody gives a person. Patrolling and wandering may use chance. Whether a person's own goal may was not settled.
- **Still open**: K15 itself, which now depends on the kind of goal; how each kind is written; and whether the two kinds from the corpus are kinds of their own.

## R46 — The player asks a person to do a list of things

- **Asked**: 2026-12-30, session 79d1b5, after R45, with the turtle.
- **What comes of it today**: `tod, go east` is not understood, and `tell tod to go east` answers "Tell it where?" (`probes/ws-requests`). Five stories wanted it. ADR-225 decided the comma form and ADR-223 is to receive it. Neither is built.
- **On the way**: "Maybe it should be request actor instead of order? And then maybe we allow the PC to create an edit a list of commands as a new goal." Then the list is one "that we check before we ask the actor to start the goal", and "I'm not sure how we tell the PC that a goal is nondeterministic".
- **Proposed**: the person answers in their own voice that they can do it, that they cannot and why, or that they can try and what they are unsure of.
- **A**: the list is checked against the truth. **B**: it is checked against what the person knows.
- **Recommended**: B.
- **Answer**: 2026-12-30, "B".
- **Read as**: it is a request, which the person may turn down. The player makes a list of commands and can edit it, and it becomes the person's goal. The list is checked against what that person knows before it starts. "I can do that" means as far as they know, so a hidden trap is not given away and may still catch them. This is an addition and not a trim, and needs the platform as well as the grammar. Nothing is built.
- **Still open**: whether a single request starts at once; how the lines are written; what happens when a step fails on the way; and how fast a person carries out a list.

## R47 — When a requested goal starts, and a clock

- **Asked**: 2026-12-30, session 79d1b5, after R46: whether a single request starts at once and a list waits, or every request waits to be told.
- **On the way**: "I could see a scenario where the PC has two NPCs start goals in n turns or when the PC shouts or communicates through a radio from another location". So what starts a goal was put to him as a cue: at once, when the player says `begin`, after a time, or on a signal the author names. Then: "I hate turns as a counter - it's one those "IF" fourth wall things, but it's really an author thing...I do want to make sure we include clocks, though they can be defined in any way (1978 Battlestar Gallactica comes to mind)".
- **What comes of it today**: there is no clock. ADR-040 proposed one and it was not built. `e042` makes one from two counters. Nobody in another room can be spoken to, though one sound can set two people going (`probes/ws-far-talk`).
- **The form shown**: `define clock ship-time` with `100 centons make a centar`, `each turn takes 2 centons`, `starts at 3 centars and 40 centons` and a `reads` line; and `define clock the-night` with times that have names and no numbers, and `each lasts 12 turns`. A request says `in 10 centons` or `at midnight`.
- **Answer**: 2026-12-30, "yes".
- **Read as**: the author names the units or the times and says how long a turn is, and requests, goals, timetables and endings read the clock. The player never hears of turns. With no clock there are no timed requests. An addition and not a trim. Nothing is built, and ADR-325, by which a timer names its turns, was not part of the question.
- **Told to him and not answered in so many words**: that a request with no cue starts at once, and that the player may use only the signals the author names.
- **Still open**: speaking to somebody who is elsewhere, by a shout or a radio, which all talking needs.

## R48 — How a person is made to take requests

- **Asked**: 2026-12-30, session 79d1b5, after R47, with Rhea, Dov and two levers that have to be pulled at one moment. The same story with goals the author wrote plays today (`probes/ws-two-levers`).
- **A**: a goal block, with `active when the player requests it` and `do what the player requested`. **B**: one line, `takes requests, high`.
- **On the way**: "explain A and B". It was answered that in A the author can put steps of their own before and after the player's, such as coming back to report, and in B cannot.
- **Recommended**: A.
- **Answer**: 2026-12-30, "a".
- **Read as**: a person takes requests by having a goal that holds `do what the player requested`, with a priority like any other. A person with no such goal takes none. Whether they refuse is a clause, `on the player requesting while …`, in the form of R18. A cue may stand before any command in the player's list. Nothing is built.
- **Shown in the same example and not asked about**: `after anyone pulling`, since a clause today has to name one person; a `signal` line that gives the words for a sound the player may use as a cue; the phrases `request-sure`, `request-doubtful` and `request-impossible`; and the player's `instead`, `forget` and `what will you do?`.

## R49 — When a person's own goal stops partway

- **Asked**: 2026-12-30, session 79d1b5, after R48. It is the question R45 began with (K15), put again with a goal of each of his kinds: Pim's confession, `goal confess, high, once`; Lionel's work on Priya, `goal win-priya-over, medium, repeating while not Priya trusts Lionel Carrow`; and a thief who wanders, and whose goal `stash-the-loot` has the step `move the thief to the Treasure Room`.
- **What comes of it today**: a goal carries on to its last step. `while` on its first line and `when` on a step are refused. `move the thief to the Treasure Room` in a goal compiles and does nothing, since it is read as his putting himself in the room (`probes/ws-goal-jump`).
- **Who decided it**: ADR-310 D8 and ADR-145, which do not agree. R42 gave an influence the same `while`.
- **Answer**: 2026-12-30, "yes, all three read right, record it".
- **Read as**: `active when` starts a goal, which then carries on to its end, as now. A `while` on the goal's first line makes it last only as long as that is true: it stops partway when it is not, and starts from its first step when it is true again. So a goal that works for a result is `repeating while not` that result. A step may take a `when`. `move <person> to <room>` in a goal puts them there with no way between, and `move to` walks, as now. Wandering stays a trait word, which a goal overrides. No word is added. Nothing is built, and ADR-310 D8 and ADR-145 stand until the plan that builds it.
- **Settles**: K15, and what R41 left unasked. Answering a cue (`e026`) is `active when`, and keeping at something while it lasts (`e023`) is `while`, so neither needs a form of its own.

## R50 — Speaking to somebody who is elsewhere

- **Asked**: 2026-12-30, session 79d1b5, after R49. He had raised it on the way to R47: "when the PC shouts or communicates through a radio from another location".
- **What comes of it today**: a person in the next room cannot be spoken to, even through an `audible` exit: "You can't see Tod." (`probes/ws-far-talk`). `e028` and `e033` move the person into the player's room for each call, and the radio of `e029` works only inside the bus.
- **The form shown**: `shout to tod, pull the lever`, which travels through `audible` exits and needs nothing of the author; and `carries voices to the blue handset` in the block of the red handset.
- **Answer**: 2026-12-30, "we may expand communication devices, but this is sufficient".
- **Read as**: yes to both. As shown to him: a shout is heard by whoever is in earshot; a thing that carries voices works both ways while each person has or is beside one end, and only those beside either end hear; and a telephone is the same line on a thing that stays where it is. It serves all talking, and requests with it. More kinds of device may come later. An addition and not a trim. Nothing is built.

## R51 — Paying a score that another thing owns

- **Asked**: 2026-12-30, session 79d1b5, with the Phase 19 report and the green piece of `e005`, whose points are earned in Brite's clause.
- **What comes of it today**: the plain word is refused (`analysis.unknown-score`), with a suggestion of the same word. `award the high bell's rung` compiles, fails in play and loses the rest of its clause (`probes/ws-award`). 11 stories tried to pay another thing's score.
- **Who decided it**: David, 2026-07-11 (D12): a score belongs to its owner, so that the goats' `fed` and the rabbits' `fed` are two. Every score in the corpus and in the repository's stories is written so.
- **A**: always name the owner. **B**: the plain word works when only one thing has that score, and otherwise the owner is named. **C**: as now, with a better message.
- **Recommended**: B.
- **Answer**: 2026-12-30, "b".
- **Read as**: `award fairly-bought` works in any block when one thing alone has a score of that name. When several have, a thing's own comes first, and any other is named with its owner, `award the goats' fed`. It is the rule of R26 for named states. D12 stands: a score still belongs to its owner. Nothing is built.

## R52 — A score on a trait that several things carry

- **Asked**: 2026-12-30, session 79d1b5, after R51, with the five rhyme cards of `e002`.
- **What comes of it today**: the trait has one score for all its carriers, paid once and counted once in the maximum (K35, `probes/ws-scores`). The guide says that a trait owns "a score every entity composed with it can grant". Four stories met it.
- **Who decided it**: David, 2026-07-11 (D12) put a score on its owner, a trait among them. Nothing was found there on several carriers.
- **A**: each thing pays its own. **B**: one for the trait, as now, with the guide put right. **C**: the author says which, with `each`.
- **Recommended**: A.
- **Answer**: 2026-12-30, "a".
- **Read as**: a score on a trait is a score of each thing that carries it. Each pays once, and the maximum counts them all. One prize for a whole set is a score on the story, paid when the set is complete. As told to him, the book's story has two things with `mendable`, worth 5, so its maximum rises by 5 and its ranks need checking when this is built. Nothing is built.

## R53 — Whether the lines under an ending still run

- **Asked**: 2026-12-30, session 79d1b5, after R52, with the doctor of `e007`.
- **What comes of it today**: every line of the clause runs, those under `win`, `lose` and `kill the player` too (K17, issue 675, `probes/ws-ending`). Three stories met it. More than twenty corpus stories have a line under an ending, and nearly all give it a condition of its own. `e010` has one under `win mate` on purpose.
- **Who decided it**: nobody. Issue 675 says that there was no ruling.
- **A**: the clause stops at the ending. **B**: as now, with the guide put right, and Chord Ava may point out a line with no `when` under an ending that has one.
- **Recommended**: B, since under A such a line would mean "otherwise", which R18 rules out.
- **Answer**: 2026-12-30, "b".
- **Read as**: an ending does not stop the clause. Each line says when it applies. The guide's page on endings is to be put right, and so is its example. It settles issue 675 as working as meant; the issue itself is left for Phase 28. Other people who speak or follow after the ending is printed are a fault, and were not part of the question.

## R54 — Whether a grammar file is something authors use

- **Asked**: 2026-12-30, session 36043a, in Phase 21, after one was tried in a story.
- **What comes of it today**: only `repokit grammar` reads a grammar file. A story that imports one compiles, and its commands do nothing.
- **Who decided it**: ADR-269 made the form for the platform's own grammar.
- **Recommended**: count it as a platform form and not an author feature, and ask no story to use it.
- **Answer**: 2026-12-30, "yes, correct L11 and take it off the list".
- **Read as**: L11 is marked `platform` in the ledger, and is off the list for `e068-breadfruit-and-radio`. The form stays, so the reduced syntax still has to carry it.

## R55 — Six features that do not work, or work in part

- **Asked**: 2026-12-30, session 36043a, at the end of Phase 21, with the six from `tallies/coverage-stories.md`: L95 and L205 whole; `protects` (L206), `honor` (L207), `burdened by` (L208) and `template` (L3) in part.
- **Recommended**: record them as faults, file them in Phase 28 with the rest, and let Phase 24 ask about each, whether it is built or dropped.
- **Answer**: 2026-12-30, "Yes".
- **Read as**: all six are faults. Nothing is filed before Phase 28. The reduced syntax may not drop or keep any of the six without asking him. Nothing is built.

## R56 — Whether the draft takes in what is missing

- **Asked**: 2026-12-30, session 124a52, with the Phase 23 document. It lists 78 gaps. David's rulings settle 60 of the 211 entries in full and 8 in part. The others are forms or capabilities that Chord lacks and nobody has ruled on.
- **A**: the draft holds what Chord has and what he has ruled. The gaps are listed beside it, each with the block it would go in, for a later plan.
- **B**: the most-met gaps are put to him one at a time first, and what he rules goes into the draft.
- **Recommended**: A. The draft is for trimming what is there (R10), and every new form makes it harder to see whether it kept everything.
- **Answer**: 2026-12-30, "A".
- **Read as**: the draft of Phase 24 holds what Chord has and what he has ruled, and no other new form. The gaps of `variant-stories.md` are listed beside it, each with the block it would go in, for a later plan. The same answer closes Phase 23, as the question said it would.

## R57 — Answering in another role (L95)

- **Asked**: 2026-12-30, session 58cdca, at the start of Phase 24, as the first of the six faults of R55.
- **What comes of it today**: `anything as the taker` in a trait compiles and the story will not start. In a thing's own block the role words are ignored. No story uses it. `on taking` in the driver's own block of `e059-ice-road-sled` works, and a trait may not say it.
- **A**: the role words go, and a trait may hold a clause that names no actor, `on taking`, which answers for whoever carries the trait. A tool answers by R25, `on the player lighting anything with the fire pot`.
- **B**: the role words stay and are built.
- **C**: the role words go and nothing is added.
- **Recommended**: A.
- **Answer**: 2026-12-30, "a".
- **Read as**: A. The draft has no role tail. L95 is kept by two forms: the clause with no actor, now legal in a trait, and the clause of R25. Neither is built.

## R58 — How a person's mind works (L205)

- **Asked**: 2026-12-30, session 58cdca, after R57, as the second of the six faults of R55.
- **What comes of it today**: `define profile` and `cognitive-profile` compile and change nothing the player reads (`e056-F3`). The Alderman has six lines of it, all `clear-headed`, the default. No guide page describes them.
- **Who decided it**: ADR-310 D4.
- **A**: both forms go. A state chooses between the author's own phrases, as `e056-hospital-in-the-church` already does for Rudd.
- **B**: both stay as written, to be built. What he imagines and what brings him round would need forms Chord lacks, which wait by R56.
- **Recommended**: A.
- **Answer**: 2026-12-30, "a".
- **Read as**: A. The draft has neither form, and L205 is dropped as a feature. This reverses ADR-310 D4 for Chord. The six lines in The Alderman and the block in `e056-hospital-in-the-church` are taken out when a story moves.

## R59 — Whom a person protects (part of L206)

- **Asked**: 2026-12-30, session 58cdca, after R58, as the third of the six faults of R55.
- **What comes of it today**: `protects` and `except to protect` compile and do nothing (`e022-F31`, `e056-F5`). `packages/character/src/arbiter/scope.ts:62` answers that `except to protect` never lifts a principle, and nothing asks about `protects`. Five corpus stories and The Alderman have `protects`; `e056` alone has `except to protect`.
- **Who decided it**: ADR-318 D4 and D5.
- **A**: both go. The person protected answers in their own block, `on the player attacking` with `refuse when Hobart is here: hobart-steps-in`.
- **B**: both stay, to be built, once it is decided what counts as danger and what the protector does.
- **Recommended**: A.
- **Answer**: 2026-12-30, "a".
- **Read as**: A. The draft has neither. `never` stays, with its other `except`. This reverses ADR-318 D5 for `protects`, and D4 for `protects` and `except to protect`.

## R60 — A person's honor (part of L207)

- **Asked**: 2026-12-30, session 58cdca, after R59, as the fourth of the six faults of R55.
- **What comes of it today**: `honor before` and `define honor` compile and change nothing (`e056-F34`, `e038-F24`). `packages/character/src/arbiter/force-feeds.ts:145` reads a list of face-acts that nothing fills (issue 1016). Seven corpus stories and The Alderman have an `honor` line; none has `define honor`.
- **Who decided it**: ADR-318 D7.
- **A**: both go, and `honor` leaves the words `temperament` weighs. The six acts stay as lines an author writes (R43), and a topic row's `when` says who must be out of the room.
- **B**: both stay, to be built, so that a person holds back from such a line while somebody in scope is there.
- **Recommended**: A. By R43 the author makes the act happen, and under B a line could be written and quietly not happen.
- **Answer**: 2026-12-30, "a".
- **Read as**: A. The draft has neither form, and no `honor` in `temperament`. `define code` stays. This reverses ADR-318 D7 apart from the six acts. The ten `temperament honor over` lines in the stories go when a story moves.

## R61 — A burden from before the story (part of L208)

- **Asked**: 2026-12-30, session 58cdca, after R60, as the fifth of the six faults of R55.
- **What comes of it today**: `burdened by` compiles, is stored on the person, and nothing reads it (K11). 22 corpus stories and The Alderman have it. The three bands themselves work, by lies marked `claims`.
- **Who decided it**: ADR-318 D8: "Pre-story guilt is initial state".
- **A**: it stays as written, and the person starts `burdened`, as the ADR says.
- **B**: as A, and each asking about that topic adds weight.
- **C**: it goes, and the author keeps a state or a counter.
- **Recommended**: A. What it should do is already decided. B is new behavior, which waits by R56.
- **Answer**: 2026-12-30, "a".
- **Read as**: A. The form is in the draft unchanged. Nothing is built. By the numbers in `packages/character/src/arbiter/pressure.ts` (read, not played), Dunn of `e056-hospital-in-the-church` would break on the third asking and not the fourth, and `dunn-lies` would never be said. B is listed beside the draft for a later plan. The guide page on conscience promises B in part, and has to stop.

## R62 — The page template (part of L3)

- **Asked**: 2026-12-30, session 58cdca, after R61, as the last of the six faults of R55.
- **What comes of it today**: any name compiles, and the browser build warns and uses its own page (`packages/devkit/src/standalone/browser-core.ts`). `theme:` works. One corpus story has the line.
- **Who decided it**: David, 2026-09-22 (ADR-354 D4): `template:` picks a layout from the story's `.templates` file. Not built; issue 503 holds it for discussion.
- **A**: the field stays, with ADR-354's meaning, and a name with no layout behind it is an error.
- **B**: the field is left out until ADR-354 is built.
- **Recommended**: A.
- **Answer**: 2026-12-30, "a".
- **Read as**: A. The field is in the draft unchanged, marked as waiting for ADR-354. This settles the six faults of R55: L95 is kept in other forms (R57), L205, `protects`, `except to protect` and `honor` go (R58 to R60), `burdened by` and `template:` stay (R61, R62).

## R63 — How a feeling is written when it is not a verb

- **Asked**: 2026-12-30, session 58cdca, after R62, while the grammar draft was written. R39 took `feels` away, and three of the eight feelings are not verbs: `wary of`, `devoted to` and `neutral`.
- **A**: the words stand alone, `wary of Hale`.
- **B**: they take `is`, `is wary of Hale`, `is very devoted to the Guild`.
- **Recommended**: B.
- **Answer**: 2026-12-30, "b".
- **Read as**: B. `dislikes Hale` and `is wary of Hale` are each a sentence about the person, and a condition has the same words, `when Osk is wary of Hale`. A change was shown to him both as `make Osk wary of Hale` and as `make Osk be wary of Hale`; the draft has the first. `neutral` is written `is neutral toward Hale`, which he was not shown.

## R64 — How a story asks a clock the time

- **Asked**: 2026-12-30, session 58cdca, after R63, with the hand-made clock of `e042-elevator-inspector`. R47 settled how a clock is set up and not how a condition reads it.
- **A**: words of time, `is at 8 hours`, `is before 6 hours`, `is after`, and the same for named times, `is at midnight`.
- **B**: the number words Chord has, `is at least 8 hours`, `is less than 6 hours`. Named times could be asked only with `is`.
- **Recommended**: A.
- **Answer**: 2026-12-30, "a".
- **Read as**: A, wherever a condition may stand. What stands after a clock's `reads` was not asked.

## R65 — Turns or time, in the status line and in the story

- **Asked**: 2026-12-31, session 58cdca, after R64: what stands after a clock's `reads`, which R47 showed and the record did not keep.
- **On the way**: 2026-12-31, "some games may just want HH:MM in the status line and only inline references to time as defined by the author". He was then shown `status line: HH:MM` as a line of the clock, no `reads`, and the time in place of the turn count.
- **Answer**: 2026-12-31, "the author should be able to use turns or time in the status line and turns or time in story logic".
- **Read as**: the author chooses, in both places.
  - `reads` goes. A clock with a `status line:` shows the time there, in place of the turn count. A clock without one leaves the turn count, as now. `HH:MM` pads its numbers, and a clock with other units writes its own format.
  - Prose tells the time only where the author writes it, `{the building-time's minutes}`.
  - Wherever Chord takes a number of turns, a story with a clock may write a length of time: `first-call for 5 minutes`, `30 minutes later`, `remembers for 2 hours`. A sequence may also say `at 8 hours` beside `at turn 20`. Turns work everywhere, as now, with a clock or without.
- He was told of this reading when it was recorded. Nothing is built.

## R66 — How every block ends

- **Asked**: 2026-12-31, session 58cdca, after R65, with the influence of Hale in `e038-the-weather-guild`.
- **What comes of it today**: 41 kinds of block have an `end` line and 36 end with their indent, and nothing about a block says which (`rules/block-endings.md`). The compiler caught every `end` line that was left out.
- **Who decided it**: ADR-359 D10 recorded the mixture and left open whether to make one rule, and which.
- **A**: leave it. **B**: no block has an `end` line, and the indent ends everything. **C**: every block has one.
- **Recommended**: B. The cost is that a long clause no longer shows where it closes.
- **Answer**: 2026-12-31, "b".
- **Read as**: B, for every block, the claims block among them. A line that says only `or`, at the indent of the line that opened a block, still carries that block on with another wording. That follows from the ruling and was not put to him separately. Nothing is built.

## R67 — The draft as a whole

- **Asked**: 2026-12-31, session 58cdca, after R66: whether the draft is right as a whole, with its account and its 33 changes, so that Phase 24 can close.
- **Answer**: 2026-12-31, "COMPLETE, then commit".
- **Read as**: the draft is accepted as it stands. The changes were not gone through one by one. Nothing is built, and every ADR it reverses stands until the plan that builds it.

## R68 — Who rewrites the four stories

- **Asked**: 2026-12-31, session 58cdca, after Phase 24 (D28).
- **A**: four agents, one story each, with only the draft and the story. **B**: the main session.
- **Recommended**: A, since the draft has to make sense to somebody who was not in the discussions.
- **Answer**: 2026-12-31, "use four agents, one story each, and start Phase 25".
- **Read as**: A. The main session picks the stories, since he named none, and checks each rewrite against its intent file.

## R69 — How much each clause has to say when an act can fail for several reasons

- **Asked**: 2026-12-31, session 58cdca, in Phase 25. All four paper tests met it. In `e042-elevator-inspector` the nine requirements for signing became ten clauses with 54 conditions (`paper-tests/e042-elevator-inspector/notes.md`, P3).
- **A**: as R18, each clause states its whole situation. **B**: each clause states only its own reason; they are read from the top and the first that holds answers; a last clause with no `while` is what the act does when none of them did. **C**: as B, and the last clause names its situation too.
- **What was found on the way**: of the 512 situations those nine requirements make, A, B and C choose the same clause in all 512. The repeated conditions change nothing.
- **Recommended**: B.
- **On the way**: 2026-12-31, "I need to visualize this problem", answered with a page that shows the three. Then "the explanation seems to say the result will list many things where one thing is needed", answered that the author writes many under A and the player reads one line under any of them. Then "Ah - the author may _want_ the list, like the babelfish puzzle". He was shown that puzzle under B, and a second kind of list, everything that is wrong told at once, as lines with `when` in one clause.
- **Answer**: 2026-12-31, "yes, record it with the babel fish example".
- **The example**, made up and not built:

```chord
create the dispenser button
  a thing, singular, scenery, pushable

  on the player pushing while the gown is not on the hook
    phrase fish-through-the-hole

  on the player pushing while the towel is not on the drain
    phrase fish-down-the-drain

  on the player pushing while the satchel is not in front-of-panel
    phrase fish-swept-up

  on the player pushing while the mail is not on the satchel
    phrase fish-snatched-from-the-air

  on the player pushing
    phrase fish-in-your-ear
    move the babel fish to the player
```

- **Read as**: B. The order of the clauses is part of what they say. Separate clauses tell the first thing that is so, and lines with `when` in one clause tell everything that is so. It narrows R18: a clause no longer states its situation "in full", and a clause with no `while` may stand last, beside others. R18 stands in the rest: there is no `otherwise`, and `must … : key` and `refuse when … : key` stay out of clauses. Which clause is asked first when they stand in a thing, in its trait and in an action was not part of the question.

## R70 — A topic refused only some of the time

- **Asked**: 2026-12-31, session 58cdca, after R69, with the radio operator of `e025-mail-ship-to-tristan`.
- **What comes of it today**: `refuse when … : key` in a topic row, on 104 lines in 19 corpus stories. R18 took it out of clauses, and the draft had nothing for a row (`paper-tests/e025-mail-ship-to-tristan/notes.md`, P1 and P6).
- **A**: a row takes a `while`, as a clause does. Rows on one subject are read from the top and the first that holds answers.
- **B**: `refuse` takes a `when`, as `phrase` does.
- **Recommended**: A. The cost is that the subject's words are written twice.
- **Answer**: 2026-12-31, "a".
- **Read as**: A, for `about`, `told about` and `asked about`, in a person's topics and in an action's. A last row on the subject may have no `while`, as in R69. Nothing is built.

## R71 — What an action says when nothing answers

- **Asked**: 2026-12-31, session 58cdca, after R70, with `praising` of `e009-glasshouse-nine`. All four paper tests met it.
- **Why**: under R19 the heading was `cannot be praised`, which is false where the person was praised and it did nothing. And the text had no name, so nothing could translate it, override it or use it twice.
- **A**: the heading is `no answer`, and a phrase may stand under it. **B**: as R19.
- **Recommended**: A.
- **Answer**: 2026-12-31, "use no answer, with a phrase under it".
- **Read as**: A. `no answer:` takes the place of `cannot be <verb>:`, for every verb. Under any of the three headings stands `phrase <name>` or, as in R19, plain text. It is said when nothing in the story answers the command, a typed word that no topic row lists included. The rest of R19 stands.

## R72 — Where "not" stands with has, knows and the like

- **Asked**: 2026-12-31, session 58cdca, after R71, with the pressed sheet of `e009-glasshouse-nine`. Three paper tests met it.
- **What comes of it today**: `is not` is taken, and with `has`, `knows` and the like `not` stands before the whole sentence, `not the player has examined the brass plate`. 119 corpus lines in 38 stories have it.
- **A**: as English does, `the player has not examined`, `does not have`, `does not know`, `cannot reach`, with `not` in front still working. **B**: as now.
- **Recommended**: A. It is a second way to say the same thing, and it is new wording, which R56 leaves to him.
- **Answer**: 2026-12-31, "a".
- **Read as**: A: `has not seen`, `has not examined`; `does not have`, `hold`, `wear`, `know`, `remember`; `cannot see`, `reach`, `hear`; and `do not` for a plural thing, after R20. The same for a feeling, `does not trust the rower`, was not asked, and is not in the draft. Nothing is built.

## R73 — A time on a clock is a moment

- **Asked**: 2026-12-31, session 58cdca, after R72, with the sky and the opening of the building in `e042-elevator-inspector`: whether `is at 6 hours` means six exactly, or the whole hour.
- **Recommended**: the whole hour.
- **Answer**: 2026-12-31, "when someone sets a time, it only happens at the moment of transition, not "any time the hour is true" - if the deadline set is 6pm, then that is specifically 6:00pm or military 1800. If the author means to allow a trigger for a range of time, they need to specify that".
- **Read as**: against the recommendation. `is at` a time holds on one turn, the turn on which the clock reaches that time. When a turn is long enough to pass over it, that is the turn that passes it, since the transition happened in it. A range of time is said as a range.
- **Told to him with the question, and not spoken of**: that the clock moves before the story's `every turn` clauses run, and that a condition may ask for one figure, `the building-time's minutes`. Both are in the draft.
- **Left open here, and settled by R74**: how a range is written, and whether a time may be written `6:00pm` or `18:00`.

## R74 — How a time and a range of time are written

- **Asked**: 2026-12-31, session 58cdca, after R73, with the clock of `e042-elevator-inspector` written out: `starts at 4:40am`, `while building-time is from 6:00am until 7:00am`, a sequence with `at 6:00am`, and `when building-time is at 8:00am`.
- **Told to him with it**: that `6:00pm` and `18:00` both work; that a clock with no units of its own has hours and minutes; that made-up units and named times stay, and take the same range; and that `1800` with no colon was left out, since it looks like any other number.
- **Answer**: 2026-12-31, "yes, that reads right, record it, but an author may actually want to use military time".
- **Read as**: as shown, and `1800` is a time as well. Four figures are a time only where a time is expected, after `at`, `before`, `after`, `from`, `until` and `starts at`, on a clock with hours and minutes. The status line may show `HH:MM` or `HHMM`. A range holds from its first time until the clock reaches the second. Nothing is built.

## R75 — An act whose name is two words

- **Asked**: 2026-12-31, session 58cdca, after R74, with `asking_for the jumper lead` of `e042-elevator-inspector`. Three paper tests had to guess at it.
- **What comes of it today**: some acts have an underscore, `asking_for`, `looking_under`, `taking_off`, `saying_sorry`. `asking_for` is on 23 lines in 15 corpus stories.
- **A**: no underscores, the words the player types, `asking Ozzie for the jumper lead`, `looking under the settle`, `saying sorry`. **B**: the underscore stays.
- **Recommended**: A. It carries R25 to every act.
- **Answer**: 2026-12-31, "no underscores, write it as the player types it".
- **Read as**: A, for the platform's acts and a story's own, in a clause's head and in `define action saying sorry`. The joining word is part of the act, so a clause on asking somebody *for* a thing never answers asking *about* it, which goes to the topics. Nothing is built.

## R76 — Whether one `after` clause runs, or every one that holds

- **Asked**: 2026-12-31, session 58cdca, after the second pass of the paper tests, with Ozzie's leaving card in `e042-elevator-inspector`. Two rewriters met it (`e042` P28, `e025` P27).
- **What comes of it today**: 4.5.0 refuses a second clause for one act in one block (`analysis.duplicate-clause`), so no story relies on either. The draft had said that every one runs, which nobody had ruled.
- **A**: the first that holds runs, as with `on`. **B**: every one that holds runs.
- **Recommended**: A.
- **Answer**: 2026-12-31, "a".
- **Read as**: A, inside one block. As told to him, a thing and each of its traits still react separately, and every `on every turn` clause that holds runs. Two separate things that follow one act are lines with `when` in one clause.

## R77 — No default beside others, again

- **Asked**: 2026-12-31, session 58cdca, after R76: whether an answer to a question and a greeting take a `while`, as a topic row does. The example had a second row with no `while`, for a lift that is not fit to run.
- **Answer**: 2026-12-31, "I don't like default definitions and I've stated this clearly".
- **Read as**: R18 holds without the exception that R69 made. A clause or a row that stands beside another for the same thing always has its `while`, the last one too. One that stands alone means every time.
- **What it changes**: the last clause with no `while` goes, in R69, R70 and R76. The rest of those rulings stands: the clauses are read from the top, and each states only its own reason. The last states its own as the others do. In the babel fish example it is `on the player pushing while the mail is on the satchel`, and in the certificate `while Ruthanne is plain`. Ozzie's second clause says `while the leaving card is blank`, and the second row on the letter says when the message is no longer fresh.
- **Two more places it reaches**, by the same reading: bare lines in an action that has clauses of its own, which become a clause with a `while`; and the last entry of a goal's `say to` list, which takes a `when`. He was told of both.
- **What it does not touch**: `no answer` in an action's default responses, which is his own form (R19, R71).
- **Not answered**: whether answers and greetings take a `while`.

## R78 — A `while` on an answer and on a greeting

- **Asked**: 2026-12-31, session 58cdca, after R77, put again with every row stating its own situation, `answer "ground", "g" while fit-to-run:` and `while not fit-to-run:`.
- **What comes of it today**: neither takes one (`e042` P30, `e001-F10` for a greeting). In `e042-elevator-inspector` seven answers ask the same thing 21 times.
- **Recommended**: yes, so that clauses, topics, answers and greetings follow one rule.
- **Answer**: 2026-12-31, "yes, let answers and greetings take a while".
- **Read as**: an answer, and any row of a greeting, may have a `while`. By R77, rows for the same words each have one. They are read from the top. Nothing is built.

## R79 — How an afternoon hour is printed

- **Asked**: 2026-12-31, session 58cdca, after the third pass of the paper tests: whether four in the afternoon prints as 4 or 16 when a text names a clock's hours (`e025` P26).
- **A**: the way the author writes the clock's start decides it. **B**: always 0 to 23.
- **Recommended**: A.
- **Answer**: 2026-12-31, ""four in the afternoon" is 1600 military time or 4:00pm".
- **Read as**: A. A clock that starts at `1505` prints `1600`, one that starts at `15:05` prints `16:00`, and one that starts at `3:05pm` prints `4:00pm`. A text that names the clock, `{the ship-time}`, prints the whole time so. `{the ship-time's hours}` is 16 on the first two and 4 on the third. A `status line:` with a pattern of its own prints by that pattern. He was told of this reading.

## R80 — What a person says about something no topic covers

- **Asked**: 2026-12-31, session 58cdca, after R79. Today it is a plain clause on asking, `on the player asking` with `phrase boz-shrugs`, which answers only when no topic does (ADR-239 D5). R77 leaves no room for it, and no `while` can say it (`e020` P22, `e042` P1).
- **Shown to him**: a `no answer` row in the person's topics, or no such line at all.
- **Answer**: 2026-12-31, "this should be a default response, "I don't know anything about {the topic}."".
- **Read as**: it is a default response of asking, in the form of R19 and R71, and not a clause or a row of topics. With nothing written by the author, the person says "I don't know anything about {the topic}." A clause on asking with no `while` no longer stands behind the topics.
- **Not settled by it**: whether one person may have a default response of their own.

## R81 — A default response of one person's own

- **Asked**: 2026-12-31, session 58cdca, after R80, with Boz of `e020-salvage-rights`.
- **A**: a person's block may hold `default responses`, with `no answer:` under it, as an action does. **B**: everybody says the same line.
- **Recommended**: A.
- **Answer**: 2026-12-31, "yes, let a person have their own default response".
- **Read as**: A. It takes the place of the line of R80 for that person. `no answer` is the only heading that means anything for a person. Nothing is built.

## R82 — Whether one thing fits a named condition

- **Asked**: 2026-12-31, session 52dcc2, in Phase 26, with the sign-group of `e016-archaeologists-cipher`. The walk of the feature ledger found it (L128): 4.5.0 has `it must be any taught-sign: no-reason-yet`, R18 took `must` away, and the draft had nothing in its place.
- **Who decided today's form**: David, 2026-07-12, in the grammar log's row on the each package.
- **What uses it**: one line of the corpus, no story of the repository, and the guide's page on requirements.
- **A**: `while it is not a taught-sign`, as a trait is asked about. **B**: `while it is not any taught-sign`. **C**: it goes, and the author writes the condition out.
- **Recommended**: A at first, and C in the end.
- **On the way**: his own form, "can we do this: on the player marking while it has no taught-sign". It was answered that `has` asks what a thing holds. A was put again with another name for the condition, `known-mistake`: "that did not make it better".
- **Answer**: 2026-12-31, "yes, write the condition out, record it".
- **Read as**: C. `on the player marking while the player has not examined its lesson`. `define condition` stays, and so do `any`, `no` and `each` with a condition's name. The guide's page on requirements has to stop teaching `must be any`. Nothing is built.
- **Said on the way, and not asked**: that the draft has no `has no key-ring`, for whether somebody holds any thing of a kind.

## R83 — Whether a thing is on a surface

- **Asked**: 2026-12-31, session 52dcc2, in Phase 26, after R82, with the lantern of `e016-archaeologists-cipher`. A thing is placed `on the low ledge` and asked about `in the low ledge`, and `is on the low ledge` is refused (`e016-F38`, `e044-F50`). The babel fish example of R69 says `is not on the hook`, which the draft could not read.
- **A**: `is on` works for a surface, and `is in` still works there. **B**: `is on` is the only way to ask about a surface, and `is in` is for rooms, regions and containers. **C**: as now.
- **Recommended**: A, since no story has to change under it.
- **Answer**: 2026-12-31, "b".
- **Read as**: B. A thing is asked about with the word it is placed with, and each word is refused for the other sort of holder. A vehicle takes the word of its own `carries:` line, `the player is on the bicycle`; that follows from the ruling and was not asked. A tool can rewrite a story, because the kind of the thing says which word it takes. Nothing is built.

## R84 — `does not` with a feeling

- **Asked**: 2026-12-31, session 52dcc2, in Phase 26, after R83, with Lionel's goal of R49. R72 gave `does not` to `have`, `hold`, `wear`, `know` and `remember`, and left feelings unasked.
- **A**: `while Priya does not trust Lionel Carrow`, for the five feelings that are verbs. **B**: feelings keep `not` in front.
- **Recommended**: A.
- **Answer**: 2026-12-31, "yes, let does not work with feelings too".
- **Read as**: A, for `despise`, `hate`, `dislike`, `like` and `trust`, and `do not` for a plural thing. `not Priya trusts Lionel Carrow` still works. Since `trusts` holds at any strength (R39), `does not trust` holds when there is none. `is not wary of` was in the draft already. Nothing is built.

## R85 — Changes 1 to 4 of the reduced syntax: names

- **Asked**: 2026-12-31, session 7a10ea, in Phase 28. The four changes were put to him together: the article is printed as written, `singular` and `plural` only where the article does not tell, a name with or without its article on any line, and a section for a long list of rooms.
- **The choices**: for each change, approve it for building, hold it or reject it.
- **Recommended**: approve all four.
- **On the way**: the first asking listed what each change costs existing stories. His reply: "I am not at all concerned about existing code". The question was put again without it.
- **Answer**: 2026-12-31, "yes, approve all four for building".
- **Read as**: changes 1, 2, 3 and 4 are approved for building, in a plan of their own. For the changes still to be asked, the cost of converting stories is left out. Nothing is built.

## R86 — Changes 5 to 10 of the reduced syntax: how things answer what the player does

- **Asked**: 2026-12-31, session 7a10ea, in Phase 28, after R85. The six were put to him together: a clause with two things, acts with no underscore, a thing answering the story's own verb, each reason as a clause of its own, an action's default responses, and a trait that answers for the person who acts.
- **Recommended**: approve all six. He was told what change 8 costs: the last clause states its own situation too, and a situation that no clause covers gets no reply from the story.
- **Said with it, and not asked**: that Chord Ava should warn about a situation no clause covers.
- **Answer**: 2026-12-31, "yes".
- **Read as**: changes 5, 6, 7, 8, 9 and 10 are approved for building, in a plan of their own. Nothing is built.

## R87 — Changes 11 to 16 of the reduced syntax: conditions, states and time

- **Asked**: 2026-12-31, session 7a10ea, in Phase 28, after R86. The six were put to him together: `are` for a plural thing, `not` where English puts it, each `states` line a fact of its own, state names of the author's choice, a timer's stage with its length, and a machine that can be asked its state.
- **Recommended**: approve all six. He was told that change 14 reverses his ruling of 2026-07-11 and that change 15 reverses ADR-325 D3.
- **Answer**: 2026-12-31, "yes, approve all six".
- **Read as**: changes 11, 12, 13, 14, 15 and 16 are approved for building, in a plan of their own. Nothing is built.

## R88 — Changes 17 to 22 of the reduced syntax: words and places

- **Asked**: 2026-12-31, session 7a10ea, in Phase 28, after R87. The six were put to him together: a text that names a value where it stands, a thing's own words by situation, a vehicle's position with no `otherwise` row, one direction with two places, scenery in several regions, and a vehicle's arrival.
- **Asked with it**: that a vehicle stays where it is when no row of its position holds. R30 had proposed that, and his answer then did not speak of it.
- **Recommended**: approve all six, with that point.
- **Answer**: 2026-12-31, "yes".
- **Read as**: changes 17, 18, 19, 20, 21 and 22 are approved for building, in a plan of their own. A vehicle stays where it is when no row holds, which settles what R30 left open. Nothing is built.

## R89 — Changes 23 to 29 of the reduced syntax: talking

- **Asked**: 2026-12-31, session 7a10ea, in Phase 28, after R88. The seven were put to him together: a question asked only when it matters, a piece of a tale that waits, being told as against being asked, a `while` on a topic row, a person's own default response, a `while` on answers and greetings, and one clause for all of a person's topics.
- **Asked with it**: that `then invites` becomes `<person> invites <question>`. R34 had told him so, and his answer then did not speak of it.
- **Recommended**: approve all seven, with that point. He was told that changes 26 and 28 have the same quoted words on several rows, which can drift apart.
- **Said with it, and not asked**: that Chord Ava should point out such rows.
- **Answer**: 2026-12-31, "yes, approve all seven, including invites".
- **Read as**: changes 23, 24, 25, 26, 27, 28 and 29 are approved for building, in a plan of their own, and `<person> invites <question>` with them, which settles what R34 left open. Nothing is built.

## R90 — Changes 30 to 34, 36 and 37 of the reduced syntax: a person's inner life

- **Asked**: 2026-12-31, session 7a10ea, in Phase 28, after R89. The seven were put to him together: whose mood it is, what a feeling can say, goals that change something, repeat or stop, an influence with a `while`, losing face as a line, no profile, `protects` or `honor`, and a burden from before the story.
- **Asked with it**: two wordings. `is neutral toward Hale`, which R63 records that he was not shown. And that `change mood to angry`, with nobody named, is no longer allowed even in the person's own block, which R38 left unasked.
- **Recommended**: approve all seven. He was told that change 31 is the largest job of the set, because the platform's feelings have to be rebuilt, and that change 36 is the one that removes features (R58 to R60).
- **Answer**: 2026-12-31, "yes".
- **Read as**: changes 30, 31, 32, 33, 34, 36 and 37 are approved for building, in a plan of their own, with both wordings. That settles what R63 and R38 left open. Nothing is built.

## R91 — Changes 35, 38 and 39 of the reduced syntax: scores, block endings, and surfaces

- **Asked**: 2026-12-31, session 7a10ea, in Phase 28, after R90. The last three were put to him together: the plain name of a score, no `end` line on any block, and a thing asked about with the word it was placed with.
- **Asked with it**: two readings. A line with only `or`, at the indent of the line that opened the block, carries that block on (R66). A vehicle is asked about with the word of its own `carries:` line, `the player is on the bicycle` (R83).
- **Recommended**: approve all three, with both readings. He was told that under change 38 a long clause no longer shows where it closes, and that a wrong indent changes the meaning.
- **Said with it, and not asked**: that Chord Ava could draw indent guides.
- **Answer**: 2026-12-31, "yes, approve all three, including those two readings".
- **Read as**: changes 35, 38 and 39 are approved for building, in a plan of their own, with both readings. That settles what R66 and R83 left open. With R85 to R90, all 39 changes are approved. Nothing is built.

## R92 — Whether the reduced syntax deserves an ADR

- **Asked**: 2026-12-31, session 7a10ea, in Phase 28, after R91: one draft for all 39 changes.
- **Recommended**: yes, one draft.
- **Answer**: 2026-12-31, "yes, write it as one draft ADR".
- **Read as**: ADR-423, a DRAFT. The decisions it replaces stand until it is accepted.
- **Found while writing it, and open there as Q-1**: the clock (R47), a person who takes requests (R46 to R48) and a thing that carries voices (R50) are in the draft grammar and not among the 39 changes, so R85 to R91 do not approve them for building.

## R93 — Where the clock, requests and voices are recorded

- **Asked**: 2026-12-31, session 7a10ea, in Phase 28, after R92, as Q-1 of ADR-423: with the 39 changes, in a record of their own, or later.
- **Recommended**: a record of their own.
- **Answer**: 2026-12-31, "yes, give them a separate ADR".
- **Read as**: ADR-424, one DRAFT for all three. ADR-423 has no open question left. Whether to build the three is still open, as Q-1 of ADR-424.

## R94 — Who changes a person's feelings

- **Asked**: 2026-12-31, session 7a10ea, in the interview on ADR-423, as Q-1. Today the platform adds 10 to a feeling when a person sees something given, and takes 5 away when they see something taken. Change 31 leaves no single number to move.
- **A**: only the author changes feelings. **B**: the platform goes on nudging them.
- **Recommended**: A.
- **Answer**: 2026-12-31, "A for sure, but we should enable mechanisms for feelings to be influenced by the world model and its actors".
- **Read as**: A, and ways for an author to write that the world and its people change a feeling, which is R95. Mood and threat are not affected. Nothing is built.

## R95 — How the world and its people change a feeling

- **Asked**: 2026-12-31, session 7a10ea, after R94, with one story of Bram, Tansy and Hale.
- **The forms shown**: `is wary of Hale while the kitchen lamp is not lit`; `after seeing anyone taking the silver spoon`, with `the one who acts` in its body; and `makes them dislike Hale` in an influence.
- **Recommended**: all three.
- **Answer**: 2026-12-31, "yes".
- **Read as**: all three, as shown. They are D12 of ADR-423. The draft grammar does not have them yet. Nothing is built.

## R96 — The code behind the forms that change 36 removes

- **Asked**: 2026-12-31, session 7a10ea, after R95: whether the platform code for `protects`, `honor` and the cognitive profile goes as well.
- **Recommended**: delete all of it, because no live story uses it.
- **On the way**: "just because we never used something doesn't mean it doesn't hold value. The goal is alignment and elegance, not reduction at all cost". He was then asked whether change 36 itself still stands, with the recommendation to withdraw it.
- **Answer**: 2026-12-31, "if the intent of the code is not complete, it's okay to pull it from Chord and wrap it in a future set of work".
- **Read as**: change 36 stands and R58 to R60 with it. The code stays. Finishing the three features is a later set of work.

## R97 — A clause on asking that does not say what it is about

- **Asked**: 2026-12-31, session 7a10ea, in the second review of ADR-423: what `on the player asking`, with no `while`, does for a person who has topics. R37 left it behind the topics, R80 took it from there, and by R77 a clause that stands alone means every time.
- **Recommended**: the compiler refuses it for a person who has topics.
- **On the way**: "this reads without explicit intent". Three forms were shown: `on the player asking Ozzie about anything` for every question, `default responses` with `no answer:` for those no topic covers, and the first with a `while` for as long as something is so.
- **Answer**: 2026-12-31, "yes, record all three and refuse the bare form".
- **Read as**: the three forms, for asking and for telling. The bare form is refused for everybody, with topics or without, and with a `while` or without. A clause on talking names no subject and stays as it is. Nothing is built.

## R98 — ADR-423 accepted

- **Asked**: 2026-12-31, session 7a10ea, after two reviews and R94 to R97: whether he accepts ADR-423 as it stands, with two small rules of Claude's in D12. `make … stop` ends a feeling that a plain line or a `make` gave, and a feeling with a `while` or from an influence lasts as long as its cause. The stronger of two like feelings counts.
- **Answer**: 2026-12-31, "yes".
- **Read as**: ACCEPTED, with both rules. Seventeen older ADRs have a note naming the part replaced. Nothing is built.

## R99 — Taking what another person holds (fault 218)

- **Asked**: 2026-12-31, session 7a10ea, with the first group of faults. Fault 139, that a person with nothing written about giving keeps what they are given, had been put to him as a fault. "where did we state anything is a gift and has its own logic?" It was answered that nobody had, and that GIVE does what it says.
- **His point**: "however, theft is another issue - the author should be able to enable an actor or the PC to take things from other actors or allow the holder to refuse properly".
- **Shown to him**: what 4.5.0 does, played, and one story of Rook and the silver spoon: `open-inventory while Rook is asleep`; `on the player taking anything from Rook while Rook is awake`, in the holder's block; `after anyone taking anything from Rook`; the default "Rook is holding the silver spoon."; and TAKE SPOON FROM ROOK understood when it is refused.
- **Answer**: 2026-12-31, "yes".
- **Read as**: all of it, filed as #1064. `after anyone <act>` is new wording that ADR-423 does not have. ADR-423 is unchanged. Nothing is built.

## R100 — The faults, group 1: the game says something false, or withholds what the player needs

- **Asked**: 2026-12-31, session 7a10ea, after R99: new issues for faults 18, 38 and 47, comments on #778 for fault 2 and on #781 for fault 98, and fault 139 dropped.
- **Answer**: 2026-12-31, "yes".
- **Read as**: all of it. Filed as #1065, #1066 and #1067.

## R101 — The faults, groups 2 and 3: UNDO, and what compiles and then fails in play

- **Asked**: 2026-12-31, session 7a10ea, after R100: new issues for fault 49, for faults 48, 92, 135 and 142 together, and for 138; comments on #771 for fault 46 and on #647 for fault 97; and faults 21, 37, 65 and 95 marked as covered by ADR-423.
- **Answer**: 2026-12-31, "yes".
- **Read as**: all of it. Filed as #1068, #1069 and #1070. ADR-423 covers `then asks` in fault 21 and not `deflect to`, which stays with #1041.

## R102 — The faults, groups 4 to 6: lost words, refusals that do not refuse, and forms that never worked

- **Asked**: 2026-12-31, session 7a10ea, after R101: ten new issues, for faults 8, 17, 19 with 68, 31, 53, 30, 71, 163 with 261, 106 with 117, and 264; comments on #564, #777, #778 and #1065 for faults 44, 24, 28, 39, 45, 165 and 166; and faults 1, 25 and 149 marked as covered by ADR-423.
- **Answer**: 2026-12-31, "yes".
- **Read as**: all of it. Filed as #1071 to #1080. What rule decides between an author's `on` clause and the platform's own refusal (fault 17) is not decided, and #1072 says so.

## R103 — The faults that a ruling or an open issue already has

- **Asked**: 2026-12-31, session 7a10ea, after R102, of 68 faults: 35 marked as covered by ADR-423; 41 and 61 as working as meant, with #675 closed; new issues for 16, 122 and 283; 244 left to #749 and #783; and 27 marked as already filed, with the number of stories added to #777, #594, #761, #242 and #760.
- **Answer**: 2026-12-31, "yes".
- **Read as**: all of it. Filed as #1081, #1082 and #1083.

## R104 — The faults, group 7: those left that five stories or more met

- **Asked**: 2026-12-31, session 7a10ea, after R103: new issues for faults 4, 9, 11, 14, 20, 23, 26 and 29; comments on #592, #741 and #1059 for faults 6, 33 and 36; and fault 42 held until it was played again.
- **Answer**: 2026-12-31, "yes".
- **Read as**: all of it. Filed as #1084 to #1091. The wording of the line for the dark (#1086) and the place of a gesture (#1090) are not decided. Fault 42 was played again that day and is still there.

## R105 — The faults, group 8: the last 163

- **Asked**: 2026-12-31, session 7a10ea, after R104: 155 faults filed by subject, in 11 issues with a checklist each; fault 247 added to #781; and seven closed out, 73, 94, 141, 193, 194, 201 and 213.
- **Answer**: 2026-12-31, "yes".
- **Read as**: all of it. Filed as #1092 to #1102. Every fault now has a ruling.

## Waiting

- The memory plan stays paused while the examination goes on (D20). Asked and answered 2026-12-29, session 75dd95: "yes, start Phase 18 and keep the memory plan paused".
