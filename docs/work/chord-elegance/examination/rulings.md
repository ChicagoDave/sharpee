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

## Waiting

- Whether the paused memory plan's Phase 11 is finished before the examination goes on (D20).
