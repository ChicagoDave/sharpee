# ADR-418: Every actor remembers what it perceives

**Planning**: IMPLEMENTED

**Summary**: Every actor keeps a memory of the things, people and places it has perceived, formed automatically from the one perception service's answers (ADR-400) and saved with the world. A remembered thing is at a new scope level, `REMEMBERED`, one rung below `AWARE`, so a slot that asks for it can name the thing when it is out of sight and no existing action changes. Memory is lasting unless a person `remembers for <n> turns`. As amended 2026-12-29, Chord gains the lines `remembers for` and `remembers <thing>`, five `make` statements (remember, forget, stop remembering, remember for, start remembering), the conditions `remembers`, `has seen` and `has examined`, and the requirement word `remembered`. REMEMBER is a standard command, and its text is a clause on the thing. A room's shared visited flag becomes each actor's `been-in` mark; the chapters' arrival key stays. Amendment 1 replaces D4 to D10, D13 to D17 and parts of D20: there is no memory dimension, span, moment, feeling or remembered story event.

**Status**: **ACCEPTED** (David, 2026-12-22, session 07fcef: "yes" to "mark ADR-418 ACCEPTED?", after the open-questions interview and an `adr-review`). The direction and every ruling quoted below are David's, given in that session. The shapes, the field names and the Chord wording not quoted from him are Claude's drafting. Q-1 to Q-7 were resolved in the open-questions interview of 2026-12-22 and folded into D8, D13 and D14, D1, D15, D9, D7, and D16. An `adr-review` the same day scored 12 of 22; D3 was then rewritten on David's ruling, D16 corrected, and D17 to D20 added to answer it. The one question the review raised, Q-8, was resolved the same day and folded into D3. No question is open. The second pass of the review scored 22 of 22; it was made by Claude on its own fixes and is not an independent read. D17's types and event names, D20's edges, the `people` slice in D8 and the reading in D13 that a feeling needs no character model are Claude's drafting and were accepted with the record, not ruled one by one. Nothing was built when it was accepted; the plan at `docs/work/archive/every-actor-remembers/plan.md` says what is built now. **Amended 2026-12-29 by Amendment 1, near the end of this record, which wins where the two differ.**

**Date**: 2026-12-22

**Kind**: technical

**Scope**: packages/world-model, packages/if-services, packages/stdlib, packages/engine, packages/character, packages/chord, packages/story-loader, packages/parser-en-us, packages/lang-en-us, packages/transcript-tester, packages/devkit/fixtures, stories/dungeo/src/regions, docs/book, docs/core-concepts/README.md

## Parent

(Note, 2026-12-29: this section and the Context were written before ADR-400 and ADR-401 were built. Both are built now, so where the text says "not built", or cites a line of code, it is out of date. `docs/work/archive/every-actor-remembers/plan.md` lists what differed under "What has moved since ADR-418's Context".)

- **ADR-400** (perception runs for every actor; ACCEPTED 2026-11-15, not built). Memory is formed from what that record's one perception service says an actor perceived. D1 and D8 there make a sense rule written anywhere else a defect, so this record adds no sense rule of its own. D6 there says who hears. D12 there says a perceived line teaches only what an authored clause says, and adds `make <character> know <topic>`; this record keeps that boundary (D2 here).
- **ADR-401** (hearing is authored; ACCEPTED 2026-11-15, not built). What an actor hears, and so what it remembers by hearing, is that record's.
- **ADR-379** (systems are domain services). The scope question this record changes has one home, and memory is read there and nowhere else.
- **ADR-310** (the character model in Chord). D3 gives `knows <topic>, <source>`, D4 the five cognitive dimensions, D5 the named profiles, D13 the `knows` and `feels` conditions. This record adds a sixth dimension and leaves `knows` as it is.
- **ADR-141** (the character model). The trait the sixth dimension lives on.
- **ADR-330** (chapters). `during <chapter>` is an existing named span; D9 here lets a memory statement take one.
- **ADR-385** and **ADR-386** (one noun matcher; the parser searches). How a phrase comes to name an entity. This record changes which entities the validator lets through, never how a name is matched.
- **ADR-214** (parity). Every platform capability has a Chord surface; D7 is this record's.
- **ADR-213** (`WorldModel.onEntityRemoved`). D20 uses it to drop a memory of a thing that is deleted.
- **Issue 996**, second part (a thing out of sight cannot be named as a noun). This record answers it. The first part (sight of another place) is ADR-419's. (Note, 2026-12-24, session 3e8eb3, on ADR-419's acceptance: ADR-419 no longer gives an actor sight of another place, so the first part stays open and is no record's.)
- **Issue 1001** (the gaps found while porting an extension). The work that led here.

## Context — read in the source at `e0171dbb7`, 2026-12-22

**The platform has the level and nothing that reaches it by memory.** `ScopeLevel.AWARE` is "Player knows entity exists (can think about, ask about, remember)" (`packages/stdlib/src/scope/types.ts:46-47`), between `UNAWARE` and `VISIBLE`. A thing reaches it today only by being heard or smelled (`packages/stdlib/src/scope/scope-resolver.ts:86-88`) or by an author-set minimum scope, which is keyed by the thing and the actor's room and cannot say which actor (`:57-62`). The resolver then says: "TODO: Check witness system for things player has seen before. For now, things out of perception are UNAWARE" (`:90-92`).

**Six standard actions already ask for `AWARE`, and mean "here, by ear or nose".** Talking, telling, asking, asking for, listening and smelling declare `directObjectScope: ScopeLevel.AWARE` (for example `packages/stdlib/src/actions/standard/talking/talking.ts:360`), and the validator admits a thing at that level when the actor can hear or smell it or its level is `AWARE` or higher (`packages/stdlib/src/validation/command-validator.ts:821-825`). So a thing put at `AWARE` by memory alone would let `talk to hobb` through with Hobb rooms away.

**Levels are stored as bare numbers.** An author-set minimum scope is a number on the entity (`packages/world-model/src/entities/if-entity.ts:270`), and three callers write the literal: `packages/world-model/src/world/wall-creation.ts:88` (`2`, commented as `VISIBLE`), `stories/dungeo/src/regions/volcano.ts` and `packages/devkit/fixtures/basic-story/src/index.ts`.

**What a player is told today about a thing that is elsewhere.** A name that matches only things out of scope ends as `ENTITY_NOT_FOUND`, the same as a name that matches nothing. One case differs: when the name matches an out-of-scope thing exactly and the only in-scope match is by a loose word, the exact thing resolves and the action refuses it by scope, "You can't see the thief" (`command-validator.ts:516-532`, GH #206).

**Chord has three requirement words.** A slot's requirement words are `reachable`, `visible` and `held` (`packages/chord/src/catalog.ts:219-223`). Nothing is wider.

**An action cannot ask for less than sight and get it.** The validator reads a slot's level as `metadata.directObjectScope || ScopeLevel.VISIBLE` (`packages/stdlib/src/validation/command-validator.ts:204`, `:219`, and `:233` for the second noun). It narrows candidates to the ids the grammar slot admitted (`:453-456`) and then filters them by that level (`:475`), so a thing in another room is removed whatever the slot admitted.

**A record of what each actor knows about each thing was written once and never used.** `StandardWitnessSystem` holds, per actor and entity, whether it exists, when it was last seen, its last known location, when it was last heard and smelled, and which sense found it (`packages/stdlib/src/scope/types.ts:220-242`). It cannot be used as it is:

- Nothing constructs it but its own test. ADR-400's Context says so too, and that ADR-223 resolved its removal on 2026-07-15.
- The record sits in a private map inside the service (`packages/stdlib/src/scope/witness-system.ts:29`), so save, restore and undo lose it.
- It stamps the real clock (`:312`), which breaks a pinned-seed run.
- It covers sight, hearing and smell, and no touch.
- It records changes an actor witnessed (`recordWitnesses(change)`), never what is simply in view.

**Characters are one kind, and the played one is skipped while it holds the role.** Every character with a character block carries the NPC trait and the character model, played or not (`packages/story-loader/src/build/characters.ts:84-90`). The NPC service skips whoever holds the player role this turn, by a check made each turn and stored nowhere (`packages/stdlib/src/npc/npc-service.ts:309-313`). The list handed to the character tick is filtered by that check (`:350`, `:209`), so the played character observes nothing while played.

**The character model observes acts, as topics.** A modeled character in the player's room turns the player's action events into witnessed facts (`packages/character/src/act-detection/observe-sub-step.ts:50-57`), stored as topic → source, confidence and turn (`packages/world-model/src/traits/character-model/characterModelTrait.ts:102-103`, `:622-626`). A topic is text and never an entity. Chord writes one as `knows the-last-night, witnessed, certain` and tests it with `<subject> knows <topic>`.

**The cognitive profile has five dimensions and no memory.** `perception`, `belief-formation`, `coherence`, `lucidity` and `self-model`, three values each, and eight named profiles (`packages/chord/src/character-manifest.ts:81-97`). The file's header records David's freeze review of 2026-08-15: removing a word breaks stories, and additions stay possible. Chord can change a mood and a feeling during play (`packages/chord/chord.ebnf:2246-2249`); it has no statement that changes a cognitive dimension.

**The model already forgets by distance, without deleting.** A live conversation's marker "Decays by turn distance — never cleared in place" (`characterModelTrait.ts:158`).

**The words are free.** Chord does not use `remembers` or `mark`, and the standard grammar has no `remember`, `recall` or `think` (`packages/parser-en-us/grammar/standard-en-us.story`; the list of standard actions under `packages/stdlib/src/actions/standard/`).

**ADR-400 is not built.** `IPerceptionService` has no `perceive` and no `Percept` (`packages/if-services/src/perception-service.ts`), and `chord.ebnf` has `make <name> wear` and no `make <name> know` (`:2276`).

## Decision

**D1 — Memory is its own concept, kept on every actor.** (David, 2026-12-22: "I would want (now) all actors to automatically remember what they see, smell, hear, or feel (physical or emotional) unless it is blocked by something".) A memory is one actor's record of one thing, one place, or one story event (D14). It holds the senses it came by, whether the actor examined the thing, for a room whether the actor has been in it (D16), the feeling the author attached to it if any (D13), the turn it was first formed, the turn the thing was last perceived, a short history of where the thing was perceived (D9), and whether the author blocked it. It is data on the actor in `packages/world-model`, with a behavior that owns every change to it, and it is saved with the world. It is not the character model's knowledge: that holds topics, which are text, and stays as it is. The two records have two words (David, 2026-12-22, option A of the interview): `remembers` is for what an actor has perceived or was given by the author, and `knows` keeps the meaning ADR-310 D3 gave it, a character holding a topic. A story may have a topic and a thing with the same name. It is named so that it cannot be confused with the model's existing conversation memory (`characterModelTrait.ts:142-146`).

**D2 — A memory forms from what the actor perceives, and only the perception service says what that is.** At the end of each turn, each actor is asked what it perceives now, and a memory is formed or refreshed for each thing and place in the answer. The question is put to ADR-400's one perception service, which gains it; this record writes no co-location or sense rule (ADR-400 D1, D8). So what blocks a sense blocks the memory: darkness, a closed container, concealment, a filtered perception, and for hearing the rules of ADR-400 D6 and ADR-401. Touch forms a memory when the actor touches or takes the thing. The played character is asked like every other actor, so this step does not run inside the NPC tick's filtered list. What is remembered is things and places. An actor learns a topic only where an authored clause says so, as ADR-400 D12 decided, and nothing here changes that.

*Note on D2, 2026-12-29, session f2fa54.* Two readings of what counts as hearing and smelling, for memory. (David, "yes to all three", to a message that put both as questions.) A thing is remembered as heard or smelled only when the story gives it a sound or a scent of its own (`SoundingTrait`, `ScentTrait`). The rules a scope check uses ask whether something could be heard or smelled, and that is true of nearly everything near. And a passing sound is remembered as its source only when it was heard fully, so that a faint noise does not put a name in `remember people`. Four more followed the same day, after a review of the memory step. (David: "1 no, 2 no unless the author enforces it, 3 visited yes, seen no, 4 yes".) A thing picked up and gone again by the end of the turn has not been touched, unless it was touched as such. A constant sound that arrives faintly puts nothing in memory; the author can give the memory. Someone who has only been in a room in the dark has visited it (D16's `been-in`) and has not seen it. A hidden thing that is heard or smelled is remembered.

**D3 — A remembered thing is at a new level, `REMEMBERED`, below `AWARE`.** (David, 2026-12-22, option A when the review of this record found the six actions in Context.) The ladder becomes `UNAWARE`, `REMEMBERED`, `AWARE`, `VISIBLE`, `REACHABLE`, `CARRIED`. The scope resolver answers `REMEMBERED` for a thing the actor remembers and cannot perceive now, which discharges the note at `scope-resolver.ts:90-92`. A slot that asks for `REMEMBERED` gets everything from memory upward, by the comparison the validator already makes, with one more case in its two switches (`command-validator.ts:812-829`, `:1128-1157`). The six actions that ask for `AWARE` are untouched, and `AWARE` keeps meaning heard or smelled now. The fallback `|| ScopeLevel.VISIBLE` is left as it is: `REMEMBERED` is not zero, so it is not swallowed. Chord gains the fourth requirement word, `remembered`, beside `reachable`, `visible` and `held`.

A slot that asks for `REMEMBERED` takes anything the actor can sense at all now, however faintly, as well as what is remembered. (David, 2026-12-29, "b", to a question with two options, the other being only what is seen or remembered.) So a cook who is smelled through an open door can be named there, though the smell leaves no memory of them (the note on D2).

Nothing else about naming changes. A standard action that needs sight still does not find a remembered thing that is elsewhere, and the player is told what they are told today (Context). David ruled that this stays (2026-12-22, option A of three): a refusal does not differ for a thing the character remembers. Resolving a remembered thing that is named exactly, so that the action can refuse it by scope as GH #206 does in one narrow case, would change what players read in every story; it is not part of this record and would be a decision of its own.

**D4 — A memory is out of reach in three ways, and they are three things.**

| State | Cause | Does it come back? |
|---|---|---|
| Faded | Its age against the actor's memory length (D5, D6) | Yes, if the actor's memory improves |
| Blocked | A statement blocked it | When a statement unblocks it |
| Erased | A statement erased it | No; perceiving the thing again forms a new memory |

(David, 2026-12-22: "some trauma might block memories or erase them".) Fading is worked out from the turn the thing was last perceived, and nothing is deleted, as the model already does for a live conversation. A blocked memory is still held: the condition `remembers` is false for it and the thing cannot be named out of sight; while the thing is in front of the actor it is seen and used as usual, and the block still stands when the actor leaves. An erased memory is removed.

**D5 — Memory quality is a sixth cognitive dimension.** (David, 2026-12-22: "this has to tie into the other character modeling...some characters will have excellent memories while others will have terrible memories".) The dimension is `memory` and its values are `lasting`, `fading` and `fleeting` (David: "the three you picked are perfect"). All eight named profiles get `lasting`, so no existing story changes (David: "agreed"). An actor with no character block has a lasting memory: the record is on every actor, and only its quality comes from the model.

**D6 — The author sets how far back `fading` and `fleeting` reach.** (David, 2026-12-22: "defined by author", then "every character has an override for memory length, but story defaults are the start, and the author can change these settings anytime (actor has a concussion)".) One line form serves in the story header, in a character's block, and in a statement. A character's own line wins, and the story's line is used when there is none. The platform ships no number: a character given `fading` or `fleeting` with neither line is a compile error that names the missing line. `lasting` needs no line.

**D7 — What an author writes.** The listing has not been compiled. Lines marked NEW exist only under this record.

```
story
  title: The Cooper's Yard
  authors:
    Nobody
  id: coopers-yard
  story-version: 0.0.1
  fading memory: 40 turns                        ## NEW: the story's default
  fleeting memory: 5 turns                       ## NEW

create the Yard
  a room
  down to the Cellar

  A cobbled yard, and a hatch to the cellar.

create the Cellar
  a room
  up to the Yard

  Barrels, and the smell of old wine.

create the brass key
  a thing, singular
  in the Cellar

  A brass key with a worn bow.

create the loose slate
  a thing, singular
  in the Yard

  A slate that has slipped from the roof.

  after the player taking
    mark accident                                ## NEW: a named moment
    change Ann's memory to fleeting              ## NEW
    start recovering
    phrase struck
  end after

create Hobb
  a person, proper
  pronouns he
  in the Yard
  cognitive-profile clear-headed with memory fading   ## NEW: the sixth dimension
  fading memory: 12 turns                        ## NEW: Hobb's own length

  The cooper.

create Ann
  a person, proper
  playable
  pronouns she
  starts in the Yard
  remembers the brass key: key-memory            ## NEW: a memory from before the story

  You.

define timer recovering
  ache
    Your head is clearing.
end timer

when recovering expires
  mark recovery                                  ## NEW
  change Ann's memory to lasting                 ## NEW
  block Ann's memories from accident to recovery ## NEW
end when

define action fetching
  grammar
    fetch the subject
  the subject must be remembered                 ## NEW: the fourth requirement word
  phrase sent-for

define phrasebook key-unseen
  key-memory:
    TODO: author text
end phrasebook

define phrases en-US
  struck:
    TODO: author text
  sent-for:
    TODO: author text

define phrasebook key-seen while the player has seen the brass key   ## NEW: `has seen`
  key-memory:
    TODO: author text
end phrasebook

before the game starts
  change the player to Ann
end before
```

The forms, with what each is:

| Form | Kind | Meaning |
|---|---|---|
| `fading memory: <n> turns`, `fleeting memory: <n> turns` | header line, character line | D6's lengths |
| `cognitive-profile <profile> with memory <value>`; `memory <value>` in `define profile` | the existing forms | D5's dimension |
| `remembers <thing, place or story event>[, <how>][, <mood>][, lasting][: <phrase-key>]` | character line | a memory held at the start, with an optional way it came about (`seen`, `heard`, `smelled`, `touched`, `examined`; D20), an optional feeling (D13), an optional pin against fading (D15) and an optional detail for REMEMBER. The comma words come in any order, as `knows` slots do |
| `make <person> remember <thing, place or story event>[, <mood>][, lasting][: <phrase-key>]` | statement | gives one memory during play, with the `remembers` line's optional words; in the family of `make <character> know <topic>` (ADR-400 D12). David, 2026-12-22, option A of the interview. Taking one away is `erase`, below |
| `change <person>'s feeling about <thing> to <mood>` | statement | attaches or changes a memory's feeling during play (D13) |
| `<person> remembers <thing> as <mood>` | condition | the memory carries that feeling (D13) |
| `<person> remembers <thing>` | condition | the memory is held, not faded and not blocked |
| `<person> has seen <thing>`, and `has heard`, `has smelled`, `has touched` | condition | the memory came by that sense |
| `<person> has examined <thing>` | condition | the actor examined the thing (D8) |
| `the <slot> must be remembered` | slot requirement | D3's fourth word |
| `change <person>'s memory to <value>` | statement | moves the dimension during play |
| `change <person>'s <value> memory to <n> turns` | statement | changes a length during play |
| `block`, `unblock`, `erase` `<person>'s memory of <thing>` | statements | D4 |
| `block`, `unblock`, `erase` `<person>'s memories [<span>]` | statements | D4 over everything, or over a span (D9) |
| `mark <name>` | statement | D9's moment |
| `change <person>'s witnessing to off`, `to on`; `witnessing off` | statement; character line | D10 |

The possessive is the form Chord already has for a field or counter named outside its owner's block (`chord.ebnf:2645-2652`).

**D8 — REMEMBER is a standard command, and the player says what to recall.** (David, 2026-12-22: "a REMEMBER command that lists the things an actor remembers (but not why unless those details are filled in)", and "I'd want the remember to allow 'remembers and has seen' for an alternate phrase".) A new standard action, `remembering`, answers for the character being played. Its forms:

| The player types | The answer |
|---|---|
| `remember` | asks what to remember and names the slices that have something in them; it never names a memory |
| `remember places` (or `locations`), `remember things` (or `objects`), `remember people`, `remember events` | every remembered place, thing, person or story event |
| `remember <plural word>` | every remembered thing the plural names, by the plural form ADR-409 gives each thing (`remember keys`) |
| `remember <how> <slice>` | the same slice, narrowed to memories that came that way: `seen`, `heard`, `smelled`, `touched` or `examined` (`remember examined keys`) |
| `remember <thing>` | that one memory: its detail when the author wrote one, and a default line when not |

The slices are David's (2026-12-22: "we could slice it: REMEMBER LOCATIONS, REMEMBER OBJECTS", with a third slice for a specific kind of object; then "and then one deeper: remember seen objects, remember examined objects"). The bare command lists nothing, by his ruling on what it does: "we don't want to offer up free advice - they have to ask for it". `people` is Claude's addition, since a character is neither a place nor a thing. A remembered story event (D14) has a name for code and none to print, so it is recalled by its detail. REMEMBER gets an `events` slice, `remember events`. (David, 2026-12-28, session f2fa54: "yes, REMEMBER should list story events too".) Each line of it is the detail the author wrote for that memory, and an event with no detail is not listed. (David, same session, shown two options, the author's text or a short name the author gives the event: "a", the author's text.) So the bare command names the `events` slice only when it has a line to print. The compiler warns about an event that has no text. That was in the option David chose, and where exactly the warning is given is the plan's to settle. `examined` is not a sense: it is a mark the examining action sets on the memory (D1), and no other action sets a mark of its kind in this record. How much of ADR-409 is built was not checked here.

The alternate text needs no form of its own: it is the same key in two phrasebooks, one active while the character has seen the thing and one with no condition. The Chord manual's chapter 22 shows that form working: a phrasebook with a `while` condition and a second without one give one key two texts. An earlier draft used `define phrase <key> while <condition>` for this; that header is a gate at a description marker (`packages/chord/src/ir.ts`, the phrase's `condition` field) and was never shown to choose between two texts of one key, so it is not used here. Every line the action prints is a standard message a story can reword.

REMEMBER takes a turn, as LOOK and INVENTORY do. (David, 2026-12-28, session f2fa54: "REMEMBER should take a turn".) So characters and timers go on, and a memory that is fading is one turn older afterwards.

**D9 — A moment is a named turn, and a span runs between two.** (David, 2026-12-22: "block Ann's memories from accident to recovery".) `mark <name>` stamps the current turn under a name; a moment is that and nothing more. A span is `from <moment> to <moment>`, `since <moment>` or `before <moment>`, and `block`, `unblock` and `erase` take one. A chapter is already a named span (ADR-330), so the same statements take `during <chapter>`.

A statement over a span covers what each memory gained inside it (David, 2026-12-22, option A of the interview). A memory first formed in the span is covered whole. A memory held before the span goes back to what it was when the span began: the actor still remembers the thing, and where it was when last perceived before the span, and loses the senses, the examined mark and the places it gained inside. A `block` hides that part and an `unblock` returns it; an `erase` removes it. So that this can be worked out, each memory keeps a short history of where its thing was perceived, added to only when the place changes, and the turn at which it gained each sense and the examined mark.

**D10 — Witnessing can be turned off.** (David, 2026-12-22: "yes, the author should be able to turn off witnessing".) While an actor's witnessing is off, nothing gets in: no memory forms, and no act becomes a witnessed topic. The actor is not blinded. It sees and acts on what is in front of it and keeps none of it.

**D11 — `StandardWitnessSystem` is removed.** Its file, its types and its test go, in the landing that builds D1. Nothing reads it, and this record replaces what it was for.

**D12 — Order.** ADR-400 lands first, because D2 asks its service. This record lands after it, and before ADR-419, which needs `remembered`.

**D13 — A memory can carry a feeling, and the author attaches it.** (David, 2026-12-22, on what an emotional memory is: "the author can attach feelings to objects/locations/events"; then option A of the interview: the feeling is one character's, written on their memory, in mood words.) Nothing works a feeling out from the character's mood at the time. The author writes it on the memory, as one of the mood words, the platform's or a `define mood` of the story's: `remembers the Cellar, anxious: cellar-memory`. Two characters can remember the same place differently. A statement changes it during play, and a condition reads it; their wording is Claude's and is in D7's table. The existing `feels` line keeps its own job, a character's liking and trust toward an entity in the eight disposition words (`chord.ebnf:1052`), and is not changed. Because the author writes the feeling, it needs no character model: Claude's reading, not ruled.

**D14 — A story event can be remembered.** An event, for this purpose, is one the story raises with `emit` (David, 2026-12-22: "an event would be a defined mutation", then option A of the interview: events the story raises with `emit`). Such an event already has a name the author chose, one hyphenated word (`chord.ebnf:2221`; ADR-405), so it is named in a `remembers` line as a thing is: `remembers slate-fell, panicked`. An actor forms a memory of a story event it perceived, by ADR-400's rules for who perceives an event, and the author can state one held at the start. A standard action's event is not remembered as an event: it leaves memories of the things involved, and for a modeled character a witnessed act already becomes a topic. Whether an emitted event carries a place today, which ADR-400 D2 needs before anyone but the player perceives it, was not checked here and is the plan's to trace.

**D15 — An authored memory fades unless the author pins it, and telling the player is the author's.** (David, 2026-12-22, in the interview: "the author has to define this and hint to the PC that a character's memory is volatile".) A memory written with a `remembers` line follows the character's memory like any other, so it fades for a character whose memory is `fading` or `fleeting`. The author pins one with the dimension's own word on the line: `remembers the brass key, lasting: key-memory`. A pinned memory never fades by age and can still be blocked or erased. The platform adds nothing for the hint (David: option D of the interview, neither a special reply nor a clause that fires when a memory fades): the author writes it with what Chord has, such as a line in the character's description or an `on every turn` clause. The Chord manual says so, and carries David's recommendation: "we'd strongly recommend no fading memory blocks game completion, but that's the author's call". Nothing enforces it.

**D16 — "Visited" becomes two marks on an actor's memory of a room.** (David, 2026-12-22, option A of the interview: the shared records become part of each actor's memory.) Two shared records hold facts of this kind today, and they do not mean the same thing. `RoomTrait.visited` is one flag for every character (`packages/world-model/src/traits/room/roomTrait.ts:51-52`), set and read by the going and looking actions to decide a first visit (`packages/stdlib/src/actions/standard/going/going.ts:491`, `:512`; `looking/looking.ts:145`, `:152`), so a look in the room the story starts in sets it. Chord's `chord.visited.<room>` key is set when the player arrives by walking or by an authored move and never for the start room, and the chapters extension's `visits <room> for the first time` reads it (`packages/story-loader/src/runtime/event-clauses.ts:26-48`; ADR-330 D2). Both go, and each becomes a mark on the actor's memory of the room: `been-in`, set where the flag is set today, and `arrived`, set where the key is set today, each for the actor concerned and no longer for the player alone. The first-visit rule in going and looking and the two readers that print the flag (`packages/stdlib/src/actions/base/snapshot-utils.ts:203`, `packages/transcript-tester/src/trait-formatter.ts:123`) read `been-in`; the chapters trigger reads `arrived`, so the start room is still not an arrival. Remembering a room is neither mark, since a room can be seen from afar and never entered. Each protagonist then has a first visit of their own, and a character whose memory of a room has faded finds it new again.

**D17 — The shapes.** Claude's drafting, for the plan to settle against the code. The memory, in `packages/world-model`:

```typescript
/** What a memory is of: a thing, person or room, or a story event by its `emit` name. */
export type MemorySubject =
  | { kind: 'entity'; id: EntityId }
  | { kind: 'story-event'; name: string };

/** How a memory came about. The first four are senses; the rest are not. */
export type MemoryMark =
  | 'seen' | 'heard' | 'smelled' | 'touched'
  | 'examined'      // set by the examining action (D8)
  | 'been-in'       // a room the actor has stood in (D16)
  | 'arrived'       // a room the actor has arrived in by moving (D16)
  | 'given';        // stated by the author, by a line or a statement

/** Where the subject was when perceived. Added to only when the place changes. */
export interface MemorySighting { turn: number; place: EntityId | null; }

/** A stretch of turns a statement blocked (D4, D9). */
export interface MemoryBlock { fromTurn: number; toTurn: number; }

export interface Memory {
  subject: MemorySubject;
  formedTurn: number;
  lastPerceivedTurn: number;
  /** Each mark the memory holds, with the turn it was gained. */
  marks: Partial<Record<MemoryMark, number>>;
  sightings: MemorySighting[];
  /** A mood word (D13). */
  feeling?: string;
  /** A phrase key for REMEMBER (D8). */
  detail?: string;
  /** `lasting` on the line (D15). */
  pinned: boolean;
  /** Blocked whole. */
  blocked: boolean;
  /** Blocked for these spans only. */
  blockedSpans: MemoryBlock[];
}

/** One actor's memories, and whether it is taking anything in (D10). */
export class MemoryTrait implements ITrait {
  memories: Record<string, Memory>;
  witnessing: boolean;
  /** The actor's own lengths in turns (D6); absent means the story's. */
  fadingLength?: number;
  fleetingLength?: number;
}
```

The perception service's new question, added to ADR-400's `IPerceptionService` in `packages/if-services`:

```typescript
/** One thing, person or place an actor perceives now, with the senses it comes by. */
export interface Sensed { readonly entity: IFEntity; readonly senses: readonly Sense[]; }

export interface IPerceptionService {
  // perceive, presenceOf, canPerceive, filterEvents: ADR-400
  sensedBy(actor: IFEntity, world: IWorldModel): readonly Sensed[];
}
```

A moment (D9) is world state, a name and the turn it was marked, and belongs to no actor. The story's two default lengths (D6) are world state too. An actor gets a `MemoryTrait` when it first forms or is given a memory; an actor without one remembers nothing and is taking things in.

Forming a memory emits no event. It happens for every actor on every turn and is read through the record, so an event for each would be the largest part of every turn's stream and would say nothing a reader needs. Each author statement does emit one, named in the past tense and carrying no message, so that it prints nothing (ADR-405): `if.event.memory_given`, `if.event.memory_blocked`, `if.event.memory_unblocked`, `if.event.memory_erased`, `if.event.memory_changed` (the dimension, a length, or a feeling), `if.event.witnessing_changed` and `if.event.moment_marked`.

*Note on D17, D9 and D4, 2026-12-28, session f2fa54.* The memory above keeps one turn for each mark and one for the last perception, and that is not enough to do what D9 asks: once a stretch of turns is blocked or erased, the record cannot say whether the thing was also perceived in the others. David approved another shape that day ("2 yes"), and it is the one built:

```typescript
/** A run of turns: its first and its last. */
export type Stretch = readonly [fromTurn: number, toTurn: number];

export interface Memory {
  subject: MemorySubject;
  /** For each mark, the turns in which it was gained. */
  marks: Partial<Record<MemoryMark, Stretch[]>>;
  places: (readonly [place: EntityId | null, fromTurn: number, toTurn: number])[];
  feeling?: string;
  detail?: string;
  pinned?: true;
  /** The turns a statement blocked. A block on the whole memory has no end. */
  blocked?: Stretch[];
}
```

(On 2026-12-29 the stretches became pairs of numbers and the defaults stopped being written, with David's "yes": Dungeo's walkthrough had gone from 9 to 16 seconds, nearly all of it in writing memories out each turn.) The turn a memory was formed and the turn its subject was last perceived are worked out from the stretches. A block or an erase over a stretch that includes the current turn also covers what is perceived at the end of that turn. What an actor has forgotten stays forgotten when it perceives the thing again: someone who examined a key, forgot it, and sees it again has not examined it, as far as the game can tell, until their memory improves. (David, same day, "A", to a question with two options, the other being that seeing the thing again brings everything back.) The end of D16 already says this of a room.

**D18 — One home for "does this actor remember this now?".** The scope resolver, the `remembering` action and Chord's `remembers` and `has seen` conditions all ask it, so it is a system under ADR-379 D2 and has one home: a module of static functions over the world in `packages/world-model/src/world/`, beside visibility and reach (ADR-379 D3). It answers `held`, `faded`, `blocked` or `none` for an actor and a subject, from the memory, the actor's memory value and lengths, and the current turn. A memory that is both blocked and faded answers `blocked`, so that unblocking it is what shows it has also faded. No other code compares a memory's turns to a length or reads its blocks. Changes to a memory are the memory trait's own behavior's, in `packages/world-model/src/traits/memory/`, registered in both barrels and in the trait table the save reads. A structural test in the pattern of `traversal-readers.test.ts` lists the allowed readers of the raw record and fails on any other.

**D19 — The turn step.** Memory is formed in one step that is the last thing inside a turn, after the player's action, the actor phase and every plugin phase, so that it sees where everything ended up; and once after the opening routine (ADR-404), so that the first room is remembered before the first command. It runs for every actor, and asks `sensedBy` for each actor whose witnessing is on. It is inside the turn so that undo restores memories with the rest of the world. The exact site in `packages/engine/src/turn/` is the plan's to trace, with ADR-400's funnel and queue drain placed before it.

**D20 — The edges.** Claude's drafting; each is small and David may overrule any of them.

- *A dead or unconscious actor forms no memories.* (David, 2026-12-28, session f2fa54: "dead and unconscious actors cannot remember things".) Whether an actor is alive and awake is asked of `HealthBehavior.canAct` (`packages/world-model/src/traits/health/healthBehavior.ts`), and an actor with no health trait counts as both. The rest of this item is Claude's drafting. Memories the actor already has are kept, and are there when the actor wakes or is revived. A ghost the author writes as a person who is alive in the model forms memories like anyone else. A dead person who goes on acting as a ghost is a state the platform does not have, and is not designed here.
- *An author's statement beats witnessing off.* `make <person> remember …` gives the memory even while the person's witnessing is off. Witnessing off stops only what forms by perceiving.
- *The author can say how a memory from before the story came about.* The `remembers` line takes one or more of `seen`, `heard`, `smelled`, `touched` and `examined`, so `has seen` can be true from the first turn. With none, the memory is only `given`.
- *Moments.* A name used in a span and marked by no `mark` statement anywhere in the story is a compile error. At run time, a span whose first moment has not been marked yet covers nothing, and a span whose second moment has not been marked yet runs to the current turn. Marking a name again moves the moment to the later turn.
- *A thing that leaves play.* A thing moved offstage still exists, and the memory of it stands. A thing deleted with `removeEntity` takes every actor's memory of it with it, through ADR-213's removal observer, because a memory of a deleted entity has nothing to name.
- *A statement that names something that is not a person* is a compile error, as ADR-400 D12 made it for `make … know`.
- *`block`, `unblock` or `erase` for something the person does not remember* changes nothing and emits no event.

*Note, 2026-12-24, session 3e8eb3, on ADR-419's acceptance.* ADR-419 D11 takes the step D3 set aside, resolving a thing that is out of sight so that the refusal can name it, for one case: a thing on a far side that a portal is showing the actor now. A thing the actor only remembers keeps the refusal D3 left it. ADR-419 D6 also sets D16's two marks, `been-in` and `arrived`, for a person who arrives through a portal. No decision in this record changes.

## Consequences

- **No existing refusal moves.** An earlier draft of this record said every story's refusals would change. That was wrong: under D3 a standard action asks for the level it asks for today, and a remembered thing elsewhere is below it. The Dungeo chain is still run once and its census reviewed, for D16 and for the level numbers; a line that moves stops for a ruling.
- **Every scope level above `UNAWARE` moves up by one number.** The three callers that write a literal (Context) are changed to the named level in the same landing, and a saved game's stored minimum scopes are off by one. Save-format versioning is dormant, so no version moves and old saves are not read.
- **First visits become each character's own** (D16). In a story with one player character whose memory is lasting, which is Dungeo, no first-visit line is predicted to move; that is measured in the census, and a line that moves stops for a ruling.
- **Saves grow.** Each actor carries a memory for each thing it has perceived. Save-format versioning is dormant, so no version moves.
- **Each turn costs a perception question per actor.** The plan measures it on Dungeo before it lands.
- **A concussion is reversible unless the author says otherwise.** Moving a character to `fleeting` puts older memories out of reach at once, and moving back returns them, including what was perceived in between. Losing that span for good is a `block` or an `erase` over it, as D7's example does.
- **The character word lists grow by one dimension and three values.** The generated manifest (`packages/chord/src/character-manifest.ts`) is regenerated from its world-model source, and `chord.ebnf` and the language version move. (Note, 2026-12-29: `chord.ebnf` moved with this landing. The language version moves at the next publish, by ADR-257's amendment of 2026-08-29. Under Amendment 1 the word lists do not grow.)
- **The Story IR grows,** so the protocol types generated from it are regenerated. What Chord Ava shows for the new lines and statements is not designed here and was not looked at.
- **The Chord manual gains a chapter section on memory,** with D15's guidance: tell the player when a character's memory is volatile, and do not let a fading memory block the story's completion. (Note, 2026-12-29: the section is a page of the website's Chord guide, `website/src/app/chord/guide/characters-and-conversation/memory/content.mdx`, by David's ruling of 2026-12-28. The manual's editions are each tied to the version they were written for, and none covers this one.)
- **`docs/core-concepts/README.md` gains memory** in its Perception and Scope sections, and its list of scope levels is replaced by the six of D3.
- **Two earlier records get a dated line at landing, and neither is replaced.** ADR-310 D4 and D5 say the cognitive dimensions are five; the session that lands D5 here adds a line under each saying `memory` is the sixth. ADR-330 D2's `visits <room> for the first time` reads the key D16 removes; the session that lands D16 adds a line there. Neither record's `**Planning**` line changes.
- **Issue 996's second part closes at this record's landing.** Its first part stays open for ADR-419. (Note, 2026-12-24: it stays open, and ADR-419 does not answer it.)

## Acceptance criteria

Each names where it is discharged.

1. An actor that perceived a thing and left the room holds a memory of it with the turn and the place; the same actor in the dark, or with the thing in a closed opaque container, holds none (world-model, stdlib).
2. The scope resolver answers `REMEMBERED` for a remembered thing that is out of perception and `UNAWARE` for one never perceived, and for a faded, blocked or erased one. `talk to <person>` and `smell <thing>` are refused for a remembered person or thing in another room exactly as before this record (stdlib).
3. A real-engine test: a story action whose slot is `remembered` accepts a thing in another room that the player saw earlier, and refuses one the player never saw (story-loader test over engine and stdlib).
4. A character with `memory fading` and a length of 3 turns remembers a thing on turn 3 after leaving it and not on turn 4; moved to `lasting`, it remembers it again. The same character loses a memory written with a plain `remembers` line after 3 turns and keeps one written `remembers <thing>, lasting` (world-model, story-loader).
5. A character given `fading` in a story with no `fading memory:` line anywhere is a compile error that names the line (chord).
6. `block … from <moment> to <moment>` puts a memory first formed in that span out of reach, `unblock` returns it, and `erase` removes it so that a save and restore does not bring it back. For a thing the actor remembered before the span and saw moved inside it, the blocked memory gives the place from before the span, and the unblocked one gives the new place (world-model, engine).
7. With witnessing off, an actor in a lit room with a thing forms no memory of it and gains no witnessed topic from an act there; with it on again, it does (world-model, character).
8. The played character forms memories while played, and keeps them when the role moves to another character and back (engine).
9. A save taken with memories, moments and a block restores all three (engine).
10. `remember <thing>` prints the thing's detail, prints the conditional text once the thing has been seen, and prints the default line for a thing with no detail. The bare command names the slices that have something in them and no memory. `remember places`, `remember things`, `remember people` and `remember <plural word>` each list exactly their slice, and `remember examined things` lists a thing only after the player examined it (stdlib, parser-en-us, lang-en-us, story-loader).
11. `StandardWitnessSystem` and its types are gone and the build is clean (stdlib).
12. The Dungeo chain is run once and its census reviewed (repository).
13. A memory written `remembers <thing>, <mood>` satisfies `<person> remembers <thing> as <mood>`, the statement changes it, and a second character's memory of the same thing is unaffected (world-model, story-loader).
14. A real-engine test: a character who perceived an emitted story event remembers it, and a character in another room does not (story-loader test over engine; needs ADR-400).
15. A real-engine test with two playable characters: a room the first has entered gives the second its first-visit description; a chapter that begins when a character `visits <room> for the first time` begins for an arrival and not for the room the story starts in; and `RoomTrait.visited` and the `chord.visited.` key are gone from the source (stdlib, story-loader, world-model).
16. Rejections: a span that names a moment no `mark` statement uses, and a memory statement that names a thing that is not a person, are compile errors that name the word (chord). A span whose first moment is not yet marked covers nothing, and `erase` for a thing the person does not remember changes nothing and emits no event (world-model).
17. `make <person> remember <thing>` gives a memory while that person's witnessing is off; a `remembers <thing>, seen` line makes `has seen` true on the first turn, and a line with no such word does not (story-loader).
18. A thing moved offstage is still remembered, and a thing deleted with `removeEntity` is remembered by nobody afterwards (world-model).
19. The structural test of D18 fails when a second reader of the raw memory record is added (world-model).

## Amendment 1: a smaller design (ACCEPTED 2026-12-29, session c44aec: David, "yes, approve Amendment 1 and the listing")

David asked for this review ("I'm a little concerned we've overcooked it") after Phases 1 to 4 were built. He chose the wording of the statements in A2 the same day: he set aside `set <person>'s memory to off`, asked for the length to be part of a `make` statement, and picked `make Ann remember for 5 turns`. He also set aside a `memory: 12 turns` line for `remembers for 12 turns`, with no default for the whole story. Everything else here is Claude's drafting. Where it differs from D1 to D20, this amendment wins.

**Why.** The approved listing adds 27 forms to Chord. Memory quality is said twice, by a word (`fading`) and by the number of turns the word stands for. Most of the record's complexity serves one statement, a block over a span of turns. Text for REMEMBER has a syntax of its own, though a clause on a thing already replaces what a standard action prints (run 2026-12-29 with `on the player smelling`, with `on Ann smelling`, and with `while` on `examining`).

**A1. What stays.** D1 to D3 as built: every actor, the one perception service, the `REMEMBERED` level and the `remembered` requirement word. D11, D12, D18 and D19. In D20: a dead or unconscious actor forms no memories, a thing offstage is still remembered, a deleted one is not, and a memory form that names something other than a person is a compile error.

**A2. What an author writes.** This replaces D7's table. It has ten rows.

| Form | Kind | Meaning |
|---|---|---|
| `remembers for <n> turns` | person line | How long a memory lasts after the thing was last perceived. Without the line, memory is lasting. |
| `remembers <thing, person or place>` | person line | A memory from before the story. |
| `make <person> remember <subject>`, or `everything` | statement | Gives one memory, or brings back what was forgotten. |
| `make <person> forget <subject>`, or `everything` | statement | Puts memories out of reach. |
| `make <person> stop remembering` | statement | Nothing new goes in. What the person has is kept. |
| `make <person> remember for <n> turns` | statement | Each memory lasts that many turns. |
| `make <person> start remembering` | statement | Back to normal: the person's own `remembers for` line, or lasting without one. |
| `<person> remembers <subject>` | condition | The memory is held now. |
| `<person> has seen <subject>`, `<person> has examined <subject>` | condition | The memory is held and came about that way. |
| `the <slot> must be remembered` | slot requirement | As D3. |

`must` takes none of the three conditions (David, 2026-12-29, session 85b560: asked whether to add `the actor must remember <subject>`, he chose to leave it out). An author puts the condition on a clause or on a phrase line.

The two `has` conditions share a row. The language has no word for lasting memory, because it is what a person has when nothing else is said.

**A3. How a person's memory is set.** It is in one of three settings: normal, a length given by a statement, or stopped. Each of the last three `make` statements in A2 puts it in one of them, so a length given while the person is stopped starts them again. While stopped, the memories they have last as long as they normally would. Stopping also keeps witnessed acts from becoming topics, as D10 says. This needs no character block, so a person without one can have a short memory. It replaces D5, D6 and D10's wording.

**A4. What forgetting does.**
- A memory older than its length is out of reach. It comes back if the length grows, unless the thing was perceived again first. In that case the memory starts afresh from then, and what came before is gone.
- `forget` sets a memory aside. `remember` brings it back with everything it held. `remember everything` does that for all that was forgotten and all that had faded, and none of it fades again.
- A forgotten thing that is perceived again is remembered from then on. So a thing still in front of the person at the end of the turn is remembered again at once.
- A memory the author gave, by the line or the statement, never fades. It can be forgotten. This reverses D15's default and removes the pin.
- A statement does what it says. A story that stops its player from getting on is its author's concern, and Chord does not guard against it. (David, 2026-12-29: "we can't design Chord to challenge every dead end". He added that the IDE might be able to warn.)

**A5. The record.** For each subject: whether it was seen, examined, been in, or given; where it was last perceived; and the last turn it was perceived. Beside the memories, the trait holds those set aside by `forget`, the person's own length, and the setting of A3. Stretches of turns, blocked turns, sealed turns and moments go. The events are `if.event.memory_given`, `if.event.memory_forgotten` and `if.event.memory_changed`. This replaces D4, D9, D17 and the notes on D17.

**A6. REMEMBER.** As D8, with these changes. A thing's text is a clause on the thing, `on the player remembering`, or `on Ann remembering` for one character. With no clause the default line prints. There is no `events` slice. It still takes a turn. Three more things were settled when David saw the grammar (2026-12-29, "yes, approve the shorter grammar and build Phase 7"). There are no how-words: `remember seen things` and `remember examined things` bothered him, and an author has `has seen` and `has examined` for the difference. A plural that fits several remembered things asks "Which do you mean", as it does for every other command, and lists nothing. A name that fits nothing remembered gets a line of REMEMBER's own, "You don't remember any such thing." Scenery is left out of `remember things` unless the character has examined it. Things and people are listed as a room lists them ("a brass key and two coins"), and places with "the".

**A7. First visits, and chapters.** `RoomTrait.visited` becomes the `been-in` mark, as D16 says. The `chord.visited.` key stays, and there is no `arrived` mark: that a chapter's moment has come is a fact about the story and does not depend on what anyone remembers. ADR-419 D6 sets `arrived` for a person who comes through a portal; when portals are built, that arrival sets the key for the player instead.

**A8. What is given up.** Each of these was in the accepted record, most of them at David's word, and can be added when a story needs it:
- memory as a sixth cognitive dimension, with `fading` and `fleeting` (D5, D6);
- a length for the whole story that each person can override (D6). A story in which everyone is forgetful says so on each person;
- blocking, unblocking or erasing a span of past turns, and named moments (D9). The concussion scene is written with `stop remembering` and `start remembering`; what happened in between cannot be brought back later;
- a feeling on a memory (D13);
- memories of story events, and `remember events` (D14, D8). `make <person> know <topic>` says that someone knows of a happening;
- `has heard`, `has smelled` and `has touched`, and every how-word in REMEMBER;
- "what is forgotten stays forgotten until the memory improves" (the note after D17), for a thing perceived again after it faded.

**A9. Acceptance.** Criteria 1 to 3, 8, 11, 12, 18 and 19 stand. Criteria 5, 13 and 14 go. The others are read with the forms above: 4 with `remembers for 3 turns` and a `remembers` line that does not fade; 6 as `forget`, `remember` and a save between them; 7 and 17 with `stop remembering`; 9 with forgotten memories and a length; 10 with the clause of A6, no events, no how-words and no list for a plural; 15 without the key's removal; 16 with the check for a person only.

## Session

Drafted in session 07fcef, 2026-12-22, branch `main`, at David's "write this up as an ADR and the portals work as a second ADR". It grew out of the design of a generic portals extension (ADR-419): linking to a thing out of sight needed a way to say an actor knows of it, David widened that to any thing, and then to automatic memory tied to the character model. Related issues: 996 (second part answered here), 1001.
