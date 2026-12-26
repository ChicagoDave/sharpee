# What the speech step moved

One entry for each line or test that Phase 3 moved, with the rule that moved it. Nothing is
re-recorded before David has ruled on it.

## Phase 3, 2026-12-25, session b5461b

Built on `9303f173c`, with Phases 2 and 3 uncommitted. Outputs are in `logs/who-speaks-first/p3/`.

| Floor | Result | Against Phase 1's outputs |
|---|---|---|
| Package suites | 74 of 74 tasks | 74 of 74 |
| Repository scripts | 195 passed | 195 |
| Testing surface | 386 passed | 386 |
| PaneHost.Tests | 1349 of 1349 | 1349 of 1349 |
| Dungeo chain and units, each also with every actor shown | 10 known unit failures, as in the baseline | no line moved |
| Test stories: ferry, lodge, orchard, quay, scullery, stationer | exit 0 each | no line moved |
| The Alderman, Character Acceptance (for information) | `b3-seek-out-recycle` fails, as in the baseline | no line moved |
| Ides of March tree (for information) | 36 cards passed, 2 failed | 38 passed at `9303f173c` |

Ides of March was not among the baseline's floors. The plan's list of stories with goals,
reactions or threads left it out. It was run at `9303f173c` in a scratch worktree on this date,
and that output is now `baseline/branch-ides.txt`. The floor script runs it from here on.

### Stories

| Where | Before | Now | Rule | Ruling |
|---|---|---|---|---|
| Ides of March, cards `yes` and `no` | Kemp answers, and his thread's conclusion prints in the same turn | The conclusion waits for his next turn | D1: someone who has just answered the player says nothing more until the next turn | the story moves: David, 2026-12-25: "I'd discount existing test stories current state and move the stories to match the new rules". Each branch gains a `wait` card that claims the closing line; 40 cards pass |

### Tests changed to follow a rule

| Test | Before | Now | Rule | Ruling |
|---|---|---|---|---|
| `adr-320-phase10-threads`, a parked thread resumes | On the turn Kemp answers another question | On his next turn | D1 | accepted: David, "a", 2026-12-25 |
| `adr-401-hearing-is-authored` and `scene-sub-step`, a line to someone in another room | Said to a room they are not in | Waits until they are together | D4 | listed for David with the note that his reply would count as accepting it; he replied with the ruling above and did not object |
| `scene-sub-step`, two people see one act | The first by id reacts | Both react | D2, ruling 1 | follows from the accepted ADR |
| `scene-sub-step`, a subject changed by facts | Answered the same turn | Answered the next turn | Phase 3 choice A | accepted: David, "a", 2026-12-25 |
| `gh-275-subject-change-occasion`, was skipped | The row never ran | It runs that turn; the line is said on the next | Choice A, then D1 | as the row above |
| `character-model-phase`, event order | A passed fact's told event came before goals' events | It comes after them | D7 | follows from the accepted ADR |
| `character-dialogue` and `selector`, the conversation marker | Partner and turn | Also `duringCommand` | Phase 3 interface 1 | accepted: David, "a", 2026-12-25 |

## Phase 5, 2026-12-25, session e8a778

Built on `a3bb3cb3f`, with Phase 5 uncommitted. Outputs are in `logs/who-speaks-first/p5/`
(`floors-2`, `turbo.txt`), compared with Phase 4's last run (`p4/floors-last`).

| Floor | Result | Against Phase 4's outputs |
|---|---|---|
| Package suites | 74 of 74 tasks | 74 of 74 |
| Repository scripts | 195 passed | 195 |
| Testing surface | 386 passed | 386 |
| PaneHost.Tests, on the toolchain staged for this branch | 1,352 of 1,352 | 1,352 |
| Dungeo chain and units, each also with every actor shown | 10 known unit failures (11 with every actor shown) | no line moved |
| Test stories: ferry, lodge, orchard, quay, scullery, stationer | exit 0 each | no line moved |
| The Alderman, Character Acceptance, Ides of March (for information) | `b3-seek-out-recycle` fails, as before (issue 1034) | no line moved |

No story line moved, so there is nothing to rule on.

### Tests changed to follow a rule

| Test | Before | Now | Rule | Ruling |
|---|---|---|---|---|
| `who-speaks-tick`, someone ends the player's conversation and is then interrupted | His beat does not run | It runs once, and its line is held | D4 | accepted: David, "yes", 2026-12-25 |
| `who-speaks-tick`, `scene-sub-step`, `thread-interruption`, `goal-builder`, `compiled-roundtrip`, `id-translation` | The old shapes of a seizure, a thread turn and a `say` step | The shapes in the plan's "Phase 5's interfaces" | no behaviour moved | approved with the interfaces |

## Phase 6, 2026-12-25, session 9daf73

Built on `63f565846`, with Phase 6 uncommitted. Outputs are in `logs/who-speaks-first/p6/`
(`floors-1`, `turbo.txt`), compared with Phase 5's last run (`p5/floors-2`).

| Floor | Result | Against Phase 5's outputs |
|---|---|---|
| Package suites | 74 of 74 tasks | 74 of 74 |
| Repository scripts | 195 passed | 195 |
| Testing surface | 386 passed | 386 |
| PaneHost.Tests, on this branch's toolchain, staged again | 1,352 of 1,352 | 1,352 |
| Dungeo chain and units, each also with every actor shown | the known unit failures | no line moved |
| Test stories: ferry, lodge, orchard, quay, scullery, stationer | exit 0 each | no line moved |
| Test story `drawing-room`, new | 6 of 6 cards | new |
| The Alderman, Character Acceptance, Ides of March (for information) | `b3-seek-out-recycle` fails, as before (issue 1034) | no line moved |

No story line moved, so there is nothing to rule on.

### Tests changed to follow a rule

| Test | Before | Now | Rule | Ruling |
|---|---|---|---|---|
| `character-dialogue`, `selector`, the conversation marker | `duringCommand` on the marker | `saidDuringCommand` beside it | Phase 6 interface 2 | approved: David, "approve the revised interfaces and build Phase 6", 2026-12-25 |

## Phase 7, 2026-12-25, session 9daf73

Built on `231e91a0f`, with Phase 7 uncommitted. Outputs are in `logs/who-speaks-first/p7/`
(`floors-1`, `turbo.txt`), compared with Phase 6's (`p6/floors-1`).

| Floor | Result | Against Phase 6's outputs |
|---|---|---|
| Package suites | 74 of 74 tasks | 74 of 74 |
| Repository scripts | 195 passed | 195 |
| Testing surface | 386 passed | 386 |
| PaneHost.Tests, on this branch's toolchain, staged again | 1,352 of 1,352 | 1,352 |
| Dungeo chain and units, each also with every actor shown | the known unit failures | no line moved |
| Test stories: ferry, lodge, orchard, quay, scullery, stationer | exit 0 each | no line moved |
| Test story `drawing-room` | 6 of 6 cards, 2 of 2 claims | gains four state lines and its claims |
| The Alderman, Character Acceptance, Ides of March (for information) | `b3-seek-out-recycle` fails, as before (issue 1034) | no line moved |

No story line moved, so there is nothing to rule on. No existing claim or card changed its verdict.

### Tests changed to follow a rule

| Test | Before | Now | Rule | Ruling |
|---|---|---|---|---|
| `claim-set`, a claim with no predicate | The message lists seven kinds | It lists eight, `character` among them | Phase 7's claim | approved with the interfaces; the change named to David, "proceed", 2026-12-25 |
