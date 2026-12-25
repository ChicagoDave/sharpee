# Session Summary: 2026-12-24 - hearing-is-authored

**Session**: 69ba9d
**Goal**: Record David's ruling on issue 1025 and open the pull request for the hearing work.
**Status**: IN-FLIGHT
**Outcome**: David accepted all four points of issue 1025 as built, and the ruling is recorded under D3 of ADR-401. The pull request from `hearing-is-authored` to `main` is the next step.

**Files modified**: `docs/architecture/adrs/adr-401-hearing-is-authored.md`
**Commits**: none before this write — this write is staged by the next commit (rule 18); its hash is in `git log -- docs/context/session-20261224-2201-hearing-is-authored.md`

**Notes**:

The four points that stand as built (David: "accept all four"):

- The sound of a walk names both the departure and the arrival. A hearer who perceives either one gets no footsteps.
- Speech that arrives without its words prints "You hear voices nearby.", at any loudness.
- An act that comes to nothing, such as an attack that does nothing, is silent, as a refused act is.
- An NPC that overhears a TELL learns from it one turn later than an NPC that sees it.

No code changed and no tests were run this session. The last test results are those of session 7e5e73, in `docs/work/archive/hearing-is-authored/census-floor.md`. There is no active plan; the hearing plan is archived.

Issue 1025 is closed with the ruling. Next: open the pull request. The merge waits for David.

Open items:

- I-1025: closed this session, with David's ruling.
- I-751, I-753, I-1009: close when the pull request merges.
- I-1015: `after hearing <phrase-key>` stays silent for lines said outside a modeled conversation
- I-1021: engine: two weak assertions in the sound propagation tests
- I-1022: chord: an exit through a door cannot take `while`: the condition is read as part of the door's name
- I-1023: `play sound` is always normal, so a loud thing in a closed container is not heard when it plays a sound, though `can hear` says it is
- I-1024: Attacking with a weapon picked up on the way loses the "first taking" line
- I-1026: character: a goal's say is lost, and the goal still advances, when something else seats either person earlier in the turn
- I-1027: character: a line said by someone who is in no room makes no sound, and probably prints to the player
- I-1028: character: a goal's say has its speaker param only when it is said outside a conversation

**Progressive update**: checkpoint 2026-12-24 22:15 — The ruling on issue 1025 is recorded in ADR-401; the pull request is next.
