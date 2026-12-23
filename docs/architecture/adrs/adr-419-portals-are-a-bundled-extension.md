# ADR-419: Portals are a bundled extension

**Planning**: OPEN

**Summary**: `use portals` is a seventh platform-bundled extension. A portal is any thing with the `portal` trait word; a link is its own record joining two portals, with an owner and a direction; links end to end make a chain, and travel through a portal arrives wherever the far end of its chain is now. The author chooses who makes links (the story's source, or a person marked `portal-user` during play) and whether a portal shows its far side, which is unseen unless stated. Doors and portals are separate concepts. The extension carries nothing of any one story. It needs sight of another place from the visibility system (issue 996) and `remembered` from ADR-418. DRAFT, with open questions.

**Status**: **DRAFT** (2026-12-22, session 07fcef). The rulings quoted below are David's, given in that session. The concepts' shapes, the Chord wording and the rules in D6 and D7 are Claude's drafting, and D7's rules in particular wait on Q-8. Eight questions are open and listed at the end. Nothing is built.

**Date**: 2026-12-22

**Kind**: technical

**Scope**: packages/chord, packages/story-loader, packages/world-model, packages/stdlib, packages/parser-en-us, packages/lang-en-us, test-stories

## Parent

- **ADR-418** (every actor remembers what it perceives; ACCEPTED 2026-12-22, not built). Linking to a portal that is out of sight requires that the actor remember it, through that record's `remembered` requirement word. That record lands first.
- **ADR-215** (a story opts into a bundled extension with `use <extension>`, resolved against a registry compiled into the runtime). This record adds a name to that registry.
- **ADR-366 D12**, **ADR-375**, **ADR-376** (an extension contributes vocabulary through a manifest; sailing and expanses are the two most recent). The pattern this record follows.
- **ADR-379** (systems are domain services). D9 there says a `use` extension is a system the platform ships, and that the form of a story's own system is not decided. D4 there says a system's story seam is a per-world binding and no other shape; D11 here uses it.
- **ADR-361** (Chord's syntax is closed; hatches are removed). This record keeps that: portals is platform code turned on by one line.
- **ADR-220** (doors and portals; ACCEPTED 2026-07-14). Its portals are exits: a destination computed on a room's exit. This record's portal is a thing a story places, carries and links. ADR-220 is not changed by this record, and D3 here says why the two stay apart.
- **Issue 996**, first part (nothing gives an actor sight of another place). D11 here is its design. **Issue 1001** groups the gaps this work found.

## Context — read in the source at `e0171dbb7`, 2026-12-22

**Where this came from.** A private story of David's needs things that link to one another and carry a traveller between them. It was first tried as story-side Chord, which could not be made generic: a trait field holds one value, a slot's scope stops at what is visible, and nothing repeats until done (issues 996 to 998). David's ruling on the direction, 2026-12-22: "if we can design portals to be generic in-repo, I am okay with that...and I think it has potential for others to use it in different ways (loony toons black holes in the floor)". Nothing of that story is in this record, and nothing of it goes into this repository.

**What this record does not design.** An extension that an author writes, or one shared between authors, is still open (issues 1000 and 1001). David, 2026-12-22: "I think the extensions designs have to wait for completed games". This record adds one bundled extension in the form the six existing ones have.

**The `use` list is closed.** `use <name>` accepts `combat`, `scoring`, `hunger`, `chapters`, `expanses` and `sailing` (`packages/story-loader/src/extension-registry.ts:178-185`), and the comment says "Fixed set — growing it is a grammar change."

**A manifest contributes little, and the rest is gated by name.** A manifest declares trait adjectives with typed fields, kind nouns, movement types and what it requires (`packages/chord/src/manifests/types.ts:33-60`). `expanses` contributes a kind, a movement type and an adjective (`manifests/expanses.ts:22-27`); the lines, statements and conditions it adds are admitted by the analyzer when its name is declared.

**Sight stops at the room, with one exception written into it.** `VisibilityBehavior` sees within the observer's room, and calls `seenAcrossExpanse` directly for sight across an expanse (`packages/world-model/src/world/VisibilityBehavior.ts:179`, `:237`). A door is seen from both of its rooms and "the far room and its contents stay unseen" (`:196-199`). Issue 996 records that scope rules (`world.addScopeRule`) have the right shape and that neither the parser nor the validator reads them; that reading was made in session d5c794 and not repeated here.

**Reach requires sight.** `ReachabilityBehavior.canReach` returns false at once when `VisibilityBehavior.canSee` does (`packages/world-model/src/world/ReachabilityBehavior.ts:53-57`), and otherwise requires the same room for anything not carried. So a place added to an actor's sight is seen and not touched, with no second change.

**A door is one thing in two rooms.** `DoorTrait` holds `room1`, `room2` and `bidirectional` (`packages/world-model/src/traits/door/doorTrait.ts:17-28`). Every way out of a room is found from the room and a direction or passage (`TraversalBehavior.wayFor`, `packages/world-model/src/world/TraversalBehavior.ts:260`).

**The standard grammar already uses the word.** The entering action's slot is called `the portal`: `enter the portal`, `get in the portal` and five more (`packages/parser-en-us/grammar/standard-en-us.story:504-510`). The standard grammar has no `link`, `unlink`, `go through` or `travel through`.

**An extension's text can come from the story.** `use hunger` takes `peckish at 2 says hunger-peckish`, where the key is the story's own phrase; standard messages are reworded with `override message` (ADR-263; the Chord manual, chapters 22 and 35).

## Decision

**D1 — `portals` is the seventh `use` name, and it is generic.** It is platform code in the form the other six have: a manifest in `packages/chord`, a registration in `packages/story-loader`, a trait and a behavior in `packages/world-model`, actions in `packages/stdlib`. It names no kind of object and ships no story's words. The test of generic is two unlike uses written with it, with nothing of either in the extension: things an actor links and sees through, and a hole an author set that shows nothing. The example in D8 is both.

**D2 — Five concepts, each with a name.** (David, 2026-12-22: "remember Evans chapter 9: Make explicit what is implicit".)

| Concept | What it is | How the author says it |
|---|---|---|
| Portal | The thing at one end | the trait word `portal` on any thing |
| Link | A record of its own: a from-portal, a to-portal, an owner, a direction | a line on the from-portal, or a command in play |
| Chain | Links end to end | nothing; it is whatever the links add up to |
| Portal user | A person who has links of their own and may make and cut them | the trait word `portal-user` on a person |
| Far side | What is perceived through a portal | a line on the portal; unseen unless stated |

A link is never a field on a portal. A portal can be the from-end of one link and the to-end of one link for each owner, which is what lets links chain.

**D3 — Doors and portals are separate concepts.** (David, 2026-12-22: "I'd prefer we keep doors and portals separate (DDD)".) A portal has its own trait and its own behavior. Nothing here reads or extends `DoorTrait`, and portal travel is the portal behavior's, not a way found from a room. The resemblance is real and is used only as a checklist: each thing a door answers (closed, locked, a vehicle, a pushed thing, an NPC) is a question the portal design answers for itself (Q-7).

**D4 — The author chooses who makes links.** (David, 2026-12-22, on the two uses: for the first the actors link the portals, and for the second "the author might define links and the PC might not have any control".) A link written in the story's source with no owner belongs to everyone. A link written `for <person>` is that person's own. Only a portal user makes or cuts a link during play, and a link made in play is that person's own. A story with no portal user never gets the linking commands: `link` and `unlink` are not in its vocabulary. Both can hold in one story.

**D5 — A portal shows its far side only when the story says so.** (David, 2026-12-22: "sight through the link would need to be an option the author chooses...the black hole in the floor cannot show the PC what's on the other side".) `far side: seen` on a portal gives whoever has a link from it sight of the place its far end is in: things there are seen and named, and never touched, because reach requires sight and the same room (Context). Without the line nothing passes but the traveller. Seeing and touching through a portal is left out (Q-5).

**D6 — Travel.** `enter`, `go through` and `travel through` a reachable portal take the actor to the place the far end of its chain is in now, by a link that is the actor's own or everyone's. Entering either end of a chain arrives at the other end. From a portal in the middle of a chain the actor says where: `go to <place>`. A one-way link carries a traveller from its from-end only. `enter` on a portal must not take `enter` from a thing a person can get into; that is expected from a rule limited to things with the trait and is proved by acceptance criterion 4.

**D7 — Linking and unlinking.** `link <portal> to <portal>`: the actor is a portal user and is near the first; the second may be out of sight when the actor remembers it (ADR-418). A link the first portal already has as its from-end is replaced. `unlink <portal> from <portal>`: the actor can reach the first, and a distant one is refused. A link made in play runs both ways. Which of these rules are the extension's and which a story overrides is Q-8.

**D8 — What an author writes.** The listing has not been compiled. Lines marked NEW exist only under this record.

```
story
  title: The Mason's Yard
  authors:
    Nobody
  id: masons-yard
  story-version: 0.0.1
  use portals                                    ## NEW

create the Workshop
  a room
  east to the Yard

  Benches, chisels, and stone dust on everything.

create the Yard
  a room
  west to the Workshop

  A cobbled yard with a pit in the middle of it.

create the Loft
  a room

  A long loft under the slates.

create the Cellar
  a room

  A coal cellar. Daylight comes down through a grate overhead.

## Arches. A portal user links them, and an arch shows its far side.

create the amber arch
  a thing, singular, scenery, portal             ## NEW: portal
  in the Workshop
  far side: seen                                 ## NEW
  linked to the birch arch for Ann               ## NEW: Ann's own link, both ways

create the birch arch
  a thing, singular, portal
  in the Yard
  far side: seen

create the cedar arch
  a thing, singular, scenery, portal
  in the Loft
  far side: seen

## The pit. The author set the link, it runs one way, and nothing is seen.

create the pit
  a thing, singular, scenery, portal
  in the Yard
  leads to the grate                             ## NEW: everyone's link, one way

create the grate
  a thing, singular, scenery, portal
  in the Cellar

create Ann
  a person, proper, portal-user                  ## NEW: portal-user
  playable
  pronouns she
  starts in the Workshop
  remembers the cedar arch                       ## ADR-418

  You.

create Bob
  a person, proper
  playable
  pronouns he
  starts in the Yard

  Him.

extend action travelling                         ## NEW action, existing form
  grammar
    jump into or drop into the portal

override messages en-US                          ## existing form, NEW aliases
  travelling-arrived:
    TODO: author text
  unlinking-out-of-reach:
    TODO: author text

before the game starts
  change the player to Ann
end before
```

What the player gets:

| Command | Who | Result |
|---|---|---|
| `enter`, `go through`, `travel through` a reachable portal | anyone, by a link that is theirs or everyone's | arrives where the far end of the chain is now |
| `go to <place>` | anyone at a portal in the middle of a chain | arrives at the place named |
| `link <portal> to <portal>` | a portal user near the first, who sees or remembers the second | makes that user's link |
| `unlink <portal> from <portal>` | a portal user who can reach the first | cuts it |
| looking at, examining and naming things on a seen far side | whoever has the link | seen and named, never touched |

Bob can jump into the pit, because that link is everyone's. He cannot use Ann's links between the arches.

**D9 — What stays in the story.** What a portal is and looks like, every line of text, how a portal comes to be remembered, and any device that belongs to one story. A story refuses travel through a particular portal with a clause on the thing, the form Chord already has (`on the player travelling` with `refuse`), so the extension has no blocking states of its own.

**D10 — Left out.** A thing dropped or thrown through a portal, reaching through one, and a far end that is a place with no portal in it. The pit above needs none of them: its far end is a second portal. Q-5 asks whether that stands.

**D11 — Sight of another place enters through the visibility system's own seam.** The portals extension does not put a call to itself inside `VisibilityBehavior`, as expanses did. The visibility system gains a per-world binding in the shape ADR-379 D4 requires: code registered for one running world that answers, for an observer, which other places it sees into now. `canSee` and `getVisible` read it, so the parser's gate, the validator, `looking`, `examining` and every other reader get one answer. The portals extension registers the binding at install and answers from the observer's links and each portal's far-side line. The call to `seenAcrossExpanse` is not changed by this record. This is the design for the first part of issue 996.

**D12 — Order.** ADR-400, then ADR-418, then this record. Within this record the visibility seam of D11 lands before the extension, as its own change with its own tests. That is the path David stated on 2026-12-22 for work an extension needs from the platform: the platform change first, the Chord syntax second, then the extension.

## Consequences

- **The `use` list grows to seven,** which is a grammar change: `chord.ebnf`, the language version, the manifest list and the registry move together, and the manifest-conformance test in `packages/story-loader` gains a row.
- **The visibility system gains its first story seam.** Every reader of sight pays one more lookup per question. The plan measures it on Dungeo, which registers nothing.
- **A new test story.** The extension's floor is a test story under `test-stories/` with both uses in it (ADR-395; David's rule of 2026-11-11 that real stories do not gate). The private story is never a fixture.
- **The standard entering grammar is read beside a new rule for `enter`.** A line of Dungeo's that moves is a regression unless D6's rule is what moved it, and stops for a ruling.
- **`docs/core-concepts/README.md`** gains the seam in its Systems paragraph, and the Chord manual gains portals in its chapter on the opt-in systems.
- **Issue 996's first part closes at D11's landing.** Issues 997 and 998 are not needed by this record, because the extension is platform code, and stay open as language gaps.

## Acceptance criteria

Each names where it is discharged. The list is a draft and is completed when the open questions close.

1. `use portals` compiles, and `portal`, `portal-user`, `far side:`, `linked to` and `leads to` are compile errors without it (chord).
2. A real-engine test on the test story: entering a portal arrives where the far end of its chain is, after the far portal has been carried to another room (story-loader test over engine and stdlib).
3. A person who is not a portal user travels by a link that is everyone's, and is refused at a portal whose only link is another person's (same suite).
4. `enter <portal>` travels, and `enter <a thing a person can get into>` still gets into it, in one story (same suite).
5. With `far side: seen`, a thing in the far room can be examined and cannot be taken; without the line it cannot be named at all (same suite).
6. The visibility binding's unit tests: an observer with a registered place sees a thing there and cannot reach it, and with nothing registered every existing visibility test is unchanged (world-model).
7. `link` to a portal out of sight succeeds when the actor remembers it and is refused when not (same suite as 2; needs ADR-418).
8. `unlink` at a portal out of reach is refused, and cutting a link in the middle of a chain leaves both parts working (same suite).
9. A story with no portal user answers `link` as an unknown verb (same suite).
10. A save taken with links made in play restores them, per owner (engine).
11. The Dungeo chain is run once and its census reviewed (repository).

## Open Questions

### Q-1: Does the far side belong to the portal or to the link?
- **Why it matters**: D5 puts `far side: seen` on the portal, because it describes what is perceived looking into that thing, and that avoids kinds of link. On the link it would let one portal show one far end and hide another.
- **Blocks**: D2's table; D5; D8's example.

### Q-2: Is `portal-user` the name, and may only the author make a link that belongs to everyone?
- **Why it matters**: D4 gives a person who makes links one word and one rule: links made in play are that person's own. A story where an actor makes a link anyone can use would need another form.
- **Blocks**: D4; the manifest's second adjective.

### Q-3: Does the extension ship default text?
- **Why it matters**: D8 assumes plain default messages that a story rewords with `override message`, as standard actions work. The alternative is no defaults, so a story must write every response, as `use hunger` does with `says <key>`.
- **Blocks**: the message ids in `packages/lang-en-us`; D8's `override messages` block.

### Q-4: The word `portal` is already the entering action's slot name.
- **Why it matters**: `enter the portal` in the standard grammar means "the thing entered" (`standard-en-us.story:504-510`). An author would meet one word with two meanings. The slot could be renamed, or the trait word could be another word.
- **Blocks**: the trait word in D2 and every form that uses it.

### Q-5: Do things dropped through, reaching through, and a far end that is a place stay out?
- **Why it matters**: D10 leaves all three out. Each adds syntax, and the second needs a platform change, because reach requires sight today.
- **Blocks**: D10; the size of the first landing.

### Q-6: Is a seen far side shown in the room description, or only nameable?
- **Why it matters**: D11's binding makes the far place's things visible. Whether `look` lists them, and how, is a decision the binding's readers have to make. Issue 996 lists it as unsettled.
- **Blocks**: D11; acceptance criterion 5.

### Q-7: What of a door's questions does a portal answer?
- **Why it matters**: Whether a portal can be closed or locked, whether a vehicle or a pushed thing can go through, and whether an NPC can travel by one. D3 keeps these as a checklist and decides none.
- **Blocks**: the portal behavior's rules; D6.

### Q-8: Which rules of travel, linking and unlinking are the extension's, and how far does sight run along a chain?
- **Why it matters**: D6 and D7 are drafted from one worked case. A generic extension has to say which of them every story gets and which a story may change. A chain also raises whether a seen far side is the next portal's place only or every place along the chain.
- **Blocks**: D6 and D7; acceptance criteria 2, 7 and 8.

## Session

Drafted in session 07fcef, 2026-12-22, branch `main`, at David's "write this up as an ADR and the portals work as a second ADR". The discussion began in session d5c794 the same day, which filed issues 996 to 1001. Related issues: 996 (first part designed here), 1000 and 1001 (author-written extensions, not designed here).
