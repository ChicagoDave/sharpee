# ADR-419: Portals are a bundled extension

**Planning**: OPEN

**Summary**: `use portals` is a seventh platform-bundled extension. A portal is a thing with the `portal` trait word, of one of three kinds: `linkable`, the only kind a portal user can link (a mirror), and only to one they have seen and whose place they have visited; `gate`, which the story connects to another gate; and neither word, a hole, which leads to a place; a link is its own record joining a portal to another portal or to a place, with an owner and a direction; one owner's links end to end make a chain, and travel through a portal arrives wherever the far end of its chain is now. A link is actor-owned or system-owned: the story makes system-owned links, in its source or with a `connect` statement during play, and a person the story marks as a portal user makes their own. The story declares its own words for a portal user and for a place's address. The author chooses whether a portal shows its far side, which is unseen unless stated. A thing put, dropped, thrown or pushed into a portal goes where a traveller would; reaching through one is left out. A portal is never a door, a container, a supporter or a vehicle, and is never closed or locked. A vehicle passes through a portal only where the author marks the portal, names the vehicles with a story trait and writes the command. A portal is connected for an actor when it is at either end of a link they may use, and disconnected otherwise. Doors and portals are separate concepts. The extension carries nothing of any one story. A shown far side is looked at with `look through <portal>`; a thing there can be named and nothing more, and the player is told to go there. It needs a seam by which a noun finds a thing in a place shown through a portal (D11) and `remembered` from ADR-418. Accepted 2026-12-24 and not built; it waits for ADR-400 and ADR-418.

**Status**: **ACCEPTED** (David, 2026-12-24, session 3e8eb3: "yes, mark it accepted", after the open questions interview and two `adr-review`s in that session). Drafted 2026-12-22, session 07fcef. The rulings quoted below are David's, given in sessions 07fcef, f7ad29, 7fcac3, ec14a6, ddc513 and 3e8eb3. The concepts' shapes and the Chord spellings are Claude's drafting, and each decision says which of its rules David ruled and which Claude drafted. The open questions interview closed in session 7fcac3. An `adr-review` in that session, run by the session that drafted the folds, scored 12 of 22. In session ec14a6 (2026-12-23) the record was tested on paper: four dummy stories, 178 steps, ruled on by readers who had only the record, in two rounds. David ruled on what came out of the first round, and the rest was settled in Claude's drafting and merged into the decisions it touches. In session ddc513 (2026-12-23) an `adr-review` by a session that did not draft the record scored 17 of 22. Its findings that needed no ruling are fixed in the text, each marked with that session, and three needed David's. He answered them in session 3e8eb3 (2026-12-24): Q-9 in D2b, Q-10 in D5b and Q-11 in D5b and D7. An `adr-review` in that session, run by the session that folded those answers in, scored 20 of 22, and a second one 21 of 22; what they found is fixed in the text. The names of the default lines are the plan's to write. Nothing is built, and no listing has been compiled.

**Date**: 2026-12-22

**Kind**: technical

**Scope**: packages/chord, packages/story-loader, packages/world-model, packages/stdlib, packages/parser-en-us, packages/lang-en-us, packages/engine, packages/ide-protocol, packages/world-index, docs/core-concepts, docs/architecture/chord-grammar-changes.md, test-stories, tools/ide/PaneHost, website/src/app/chord/guide

## Parent

- **ADR-418** (every actor remembers what it perceives; ACCEPTED 2026-12-22, not built). Linking to a portal that is out of sight requires that the actor remember it, through that record's `remembered` requirement word. That record lands first.
- **ADR-215** (a story opts into a bundled extension with `use <extension>`, resolved against a registry compiled into the runtime). This record adds a name to that registry.
- **ADR-366 D12**, **ADR-375**, **ADR-376** (an extension contributes vocabulary through a manifest; sailing and expanses are the two most recent). The pattern this record follows.
- **ADR-379** (systems are domain services). D9 there says a `use` extension is a system the platform ships, and that the form of a story's own system is not decided. D4 there says a system's story seam is a per-world binding and no other shape; D11 here uses it.
- **ADR-361** (Chord's syntax is closed; hatches are removed). This record keeps that: portals is platform code turned on by one line.
- **ADR-220** (doors and portals; ACCEPTED 2026-07-14). Its portals are exits: a destination computed on a room's exit. This record's portal is a thing a story places, carries and links. ADR-220 is not changed by this record, and D3 here says why the two stay apart.
- **Issue 996**, first part (nothing gives an actor sight of another place). D11 was its design in the first draft and no longer is: a far thing is named and not seen, so that part of the issue stays open. **Issue 1001** groups the gaps this work found.

## Context — read in the source at `e0171dbb7`, 2026-12-22

**Where this came from.** A private story of David's needs things that link to one another and carry a traveller between them. It was first tried as story-side Chord, which could not be made generic: a trait field holds one value, a slot's scope stops at what is visible, and nothing repeats until done (issues 996 to 998). David's ruling on the direction, 2026-12-22: "if we can design portals to be generic in-repo, I am okay with that...and I think it has potential for others to use it in different ways (loony toons black holes in the floor)". Nothing of that story is in this record, and nothing of it goes into this repository.

**What this record does not design.** An extension that an author writes, or one shared between authors, is still open (issues 1000 and 1001). David, 2026-12-22: "I think the extensions designs have to wait for completed games". This record adds one bundled extension in the form the six existing ones have.

**The `use` list is closed.** `use <name>` accepts `combat`, `scoring`, `hunger`, `chapters`, `expanses` and `sailing` (`packages/story-loader/src/extension-registry.ts:178-185`), and the comment says "Fixed set — growing it is a grammar change."

**A manifest contributes little, and the rest is gated by name.** A manifest declares trait adjectives with typed fields, kind nouns, movement types and what it requires (`packages/chord/src/manifests/types.ts:33-60`). `expanses` contributes a kind, a movement type and an adjective (`manifests/expanses.ts:22-27`); the lines, statements and conditions it adds are admitted by the analyzer when its name is declared.

**Sight stops at the room, with one exception written into it.** `VisibilityBehavior` sees within the observer's room, and calls `seenAcrossExpanse` directly for sight across an expanse (`packages/world-model/src/world/VisibilityBehavior.ts:179`, `:237`). A door is seen from both of its rooms and "the far room and its contents stay unseen" (`:196-199`). Issue 996 records that scope rules (`world.addScopeRule`) have the right shape and that neither the parser nor the validator reads them; that reading was made in session d5c794 and not repeated here.

**Reach requires sight.** `ReachabilityBehavior.canReach` returns false at once when `VisibilityBehavior.canSee` does (`packages/world-model/src/world/ReachabilityBehavior.ts:53-57`). After that, a carried thing is in reach, a thing in an expanse is in reach only from its own cell, and a thing in a closed container or held by another actor without an open inventory is not (`:59-107`, read again 2026-12-23). There is no separate test for the room: sight has already required it, or the presence of a door or a backdrop.

**A door is one thing in two rooms.** `DoorTrait` holds `room1`, `room2` and `bidirectional` (`packages/world-model/src/traits/door/doorTrait.ts:17-28`). Every way out of a room is found from the room and a direction or passage (`TraversalBehavior.wayFor`, `packages/world-model/src/world/TraversalBehavior.ts:260`).

**The standard grammar already uses the word.** The entering action's slot is called `the portal`: `enter the portal`, `get in the portal` and five more (`packages/parser-en-us/grammar/standard-en-us.story:504-510`). The standard grammar has no `link`, `unlink`, `go through` or `travel through`.

**An extension's text can come from the story.** `use hunger` takes `peckish at 2 says hunger-peckish`, where the key is the story's own phrase; standard messages are reworded with `override message` (ADR-263; the Chord manual, chapters 22 and 35).

## Decision

**D1 — `portals` is the seventh `use` name, and it is generic.** It is platform code in the form the other six have: a manifest in `packages/chord`, a registration in `packages/story-loader`, a trait and a behavior in `packages/world-model`, actions in `packages/stdlib`. It ships no story's words, and the three kinds of portal it knows (D2b) are kinds of behaviour. The test of generic is two unlike uses written with it, with nothing of either in the extension: things an actor links and sees through, and a hole an author set that shows nothing. The example in D8 is both.

**D2 — Seven concepts, each with a name.** (David, 2026-12-22: "remember Evans chapter 9: Make explicit what is implicit".)

| Concept | What it is | How the author says it |
|---|---|---|
| Portal | The thing at one end, of one of three kinds: linkable, a gate, or a hole (D2b) | the trait word `portal` on a thing, with `linkable` beside it for one a portal user can link, `gate` for a gate, and neither for a hole |
| Link | A record of its own: a from-portal, a far end (a portal or a place), an owner (an actor, or the system), a direction | a line on the from-portal, or a command in play |
| Chain | One owner's links, end to end | nothing; it is whatever the links add up to |
| Portal user | A person who has links of their own and may make and cut them | a line under `use portals` names what a portal user has (D4) |
| Far side | What `look through` shows of the place beyond a portal | a line on the portal; nothing is shown unless stated |
| Connected | Whether the portal is at either end of a link the actor may use; a portal that is not connected is disconnected, and so is one whose far end is in no place | a condition the story tests: `the gate is connected` |
| Address | A code on a place, by which a command names the place whose gate is the far end | a line on the room, under a word the story declares (D7a) |

A link is never a field on a portal. A portal can be the from-end of one link and the to-end of one link for each owner, which is what lets links chain. A chain is made of one owner's links only. (David, session ec14a6, 2026-12-23, asked whether a person's links and the system's join into one chain: "no".) Where the actor's own chain and the system's both lead out of a portal, the game asks which way, as it does in the middle of a chain (D5b), and names the ends of both. A thing sent through there is not asked about and follows the actor's own link. The question was in the option David answered; the rule for a thing is Claude's drafting.

The from-end of a link is the first portal named, in `link`, `connect` and `linked to` alike, and it stays the from-end when the link runs both ways. (David, same session, asked which end of a two-way link is its from-end: "first named".)

**D2a — `portal` is the trait word, and the entering action's slot is renamed `target`.** (David, session 7fcac3, 2026-12-23, shown three options, rename the slot, choose another trait word, or leave both: "a", the option that renames the slot.) The standard grammar's entering action calls its slot `the portal`, where the word has only ever meant the thing entered (Context). Its seven lines become `enter the target`, `get in the target` and so on, with `target` being the slot word other standard actions use (`smell the target`, `packages/parser-en-us/grammar/standard-en-us.story:499`). After that `portal` has one meaning in Chord: a thing with the trait word. The extension's own actions name their slot `the portal`, as D8's `jump into the portal` does, because there the slot takes a portal. No story under `test-stories` or `stories/dungeo/src` uses the word today (searched 2026-12-23), so nothing in the repository extends entering by the old slot name. The choice of `target` as the new name was in the option David chose and is Claude's drafting.

**D2b — A portal is physical or linkable, and the author says which.** (David, session 7fcac3, 2026-12-23, on the last of Q-8's rules: "this infers there are types of portals (linkable and unlinkable) the portal like a black hole on a floor is only connected to a location and in that to-location, the portal exists there too - no you can't link that kind of portal because it's physical, not magical". Asked how an author marks one, with two options, a second trait word with unlinkable as the default or inferring it from a `leads to` line, he chose the first: "a".) A portal without `linkable` is physical, and is a gate or a hole (next paragraph). Where it goes is set by the author with a `leads to` line, or by the story's statements during play (D7a), and its links are the system's. `link` and `unlink` are refused on it at either end, with a default line. `portal, linkable` is the kind a portal user links and unlinks, and only linkable portals join into the chains a portal user builds. The word `linkable` is David's. The default follows the rule he set for the far side and for vehicles: the author states what a portal allows, and without the statement it does not. A hole in the floor, a gate the story dials and the wardrobe's back are physical. The arches of D8 are linkable.

There are three kinds of portal, and each has its own behaviour. (David, session 3e8eb3, 2026-12-24, asked how the game tells a gate from a hole: "gates are a specific kind of portal, mirrors are mirrors, and holes are holes - they all have their own behaviors".) So the author states the kind and nothing infers it. A mirror is `portal, linkable`. A gate is `portal, gate`: the story connects it to another gate, and the address of a place finds it (D7a). A portal with neither word is a hole: it leads to a place and never to another portal. A hole is a hole with or without a `leads to` line, and wherever it is put. An earlier draft told a gate from a hole by the absence of a `leads to` line, and that is withdrawn. The word `gate` for the mark, a hole being the kind with no second word, and the compile errors that follow are Claude's drafting: `gate` without `portal`, `gate` with `linkable`, `gate` on a thing that is not `scenery` (David, session 7fcac3: "gates (always scenery)"), and `leads to` or `attaches to:` on a gate. A thing may be called `the gate` and carry a trait word `gate`: a scratch story with its own `define trait gate`, a thing `the gate` that carries it, and a condition `it is a gate and it is here` loads and runs, and the condition holds (`node dist/cli/sharpee.js --story probe.story --seed 1 --exec "look/examine gate/dial"`, 2026-12-24). The extension's own word `gate` has not been compiled.

What a portal that leads straight to a place shows at that place is the author's to say, and so is the way back. Claude first read "in that to-location, the portal exists there too" as every such portal being at its far place, and wrote that here. David corrected it later in the session: "A black hole just connects directly to the to-location and nothing says if there is a return route or even if the black hole is observable in the to-location. If we go by Green Lantern's rules, the black hole is in both places. If we go by Loony Tunes rules, it is a one way gag." Before that, shown three options for the way back, always one way, always both ways, or the author says, he had chosen the third: "C". So that reading is withdrawn, and the line has three forms. `leads to <place>` alone is the one-way gag: a traveller arrives, and nothing of the portal is at the far place. A second form also puts the portal at the far place, where it is seen, named and examined and cannot be entered. A third makes it passable from both places. A portal that is at its far place is one thing present in two rooms, which is how a door is already present in both of its rooms (`packages/world-model/src/world/VisibilityBehavior.ts:196-200`). The two new spellings are Claude's drafting, in the comma form Chord uses for a modifier on a line. The listing has not been compiled.

```
create the pit
  a thing, singular, scenery, portal
  in the Yard
  leads to the Cellar                            ## one way, and nothing of the pit is in the Cellar
```

```
  leads to the Cellar, seen there                ## NEW: the pit is in the Cellar too, and still one way
  leads to the Cellar, both ways                 ## NEW: in both places, and passable from both
```

A portal that is in two rooms has its home where it stands, and its presence in the far room belongs to the link and ends with it. It is listed in both rooms, and a clause on it runs in both. From the far room it can be entered and looked through whatever holds it at home, and D6 decides whether a traveller fits. It can be taken from the far room only when it could also be taken at home, so a locked box still protects it. Presence is read through `PresenceBehavior` (`packages/world-model/src/world/PresenceBehavior.ts:29`), as a door's is, and that class has to change for it. `roomsBeyondHome` takes the entity alone and reads its door or backdrop trait, while a portal's far room is in the link, which is world state (D13b). So it takes the world as well, `presentAt` (`:59`) counts portals whose link puts them in the room, and the callers pass the world: `VisibilityBehavior.ts:200` and Chord's `is here` (`packages/story-loader/src/evaluator.ts:469`). The callers of `presentAt` (`VisibilityBehavior.ts:313`, `WorldModel.ts:1989`) already do. This paragraph is Claude's drafting, and the change to `PresenceBehavior` was added in session ddc513. `leads to` on a linkable portal is a compile error, because a portal that leads to a place is a hole.

A hole that can be carried is connected only while it is attached to something. (David, session ddc513, first: "A picked up hole drops its connection but its link is authored (might change might not)". Then, 2026-12-24: "i think we need a deliberate verb for holes like attach hole to floor, attach hole to wardrobe back panel - this is to allow an actor to carry or place the hole in a container or satchel without it "activating"".) So a hole that is held, dropped, or put in a satchel or a box is a thing like any other: it is disconnected for everyone, nothing goes through it, it is not present at its far place, and a thing that holds things keeps it as it keeps anything. Attaching it connects it, and it stays connected until it is taken or pulled away. Where it leads is the author's and is kept throughout: attached again, wherever that is, it leads to the same place unless the story has changed it. The story changes it with `connect <hole> to <place>`, which may run while the hole is loose and then says where it leads once it is attached, or with `disconnect`, after which it leads nowhere until it is connected again.

The verb and the state are ones the platform has (ADR-373). `attach`, `fasten` and `tie <thing> to <thing>` run the tying action, which puts the thing where its anchor is and attaches it (`packages/stdlib/src/actions/standard/tying/tying.ts:129-139`), so a hole attached to a panel in a wardrobe is in the wardrobe, as D3's wardrobe back is. `is attached` is a condition Chord has, and `attached to <thing>` on the block starts a hole attached (`packages/chord/chord.ebnf:1553`). The rest of this paragraph is Claude's drafting. "Connected" for a hole reads that attached state, so there is no second record of it. The default line for attaching a portal is the extension's own, because the tying action's says "You tie the pebble to the hole." (run 2026-12-24). Taking an attached hole detaches it and takes it in one command, by David's first ruling, where any other attached thing refuses to be taken until it is pulled free (ADR-373 D1); a hole that is `attached to` something without `detachable` keeps that refusal. A hole that is no longer in the place its anchor is in is detached. A hole that is `scenery`, as D8's pit is, cannot be carried and needs no anchor: it is connected from the start. Attaching and detaching emit the connecting and disconnecting events of D13b. A linkable portal and a gate are not touched by any of this: a linkable portal's links hold while it is carried (D6).

The author enables every placement. (David, session ddc513, 2026-12-24, on what a hole can be attached to: "the author would need to enable every placement of a hole".) The platform gives a room no floor, and the extension adds none: `attach pebble to floor` is answered "You can't see any such thing." (run 2026-12-24). So a floor, a wall or a wardrobe's back panel is a thing the author creates, and a hole attaches only to one the author has enabled. Attaching it to anything else is refused with a default line (D8a), and the hole stays where it was. The way to say it is Claude's drafting: a line on the hole, `attaches to:`, names a story trait, and the author gives that trait to each surface, as `admits:` names the vehicles a portal lets through (D6b). A hole that can be carried and has no such line can be attached to nothing by a player. An `attached to` line on the block is the author's own placement and needs no enabling. The listing has not been compiled.

```
define trait hole-surface                        ## existing form
end trait

create the portable hole
  a thing, singular, portal
  in the Yard
  leads to the Cellar
  attaches to: hole-surface                      ## NEW: the things this hole can be attached to

create the Yard floor aka floor, ground
  a thing, singular, scenery, hole-surface
  in the Yard

create the back panel
  a thing, singular, scenery, hole-surface
  in the wardrobe
```

| Command | Result |
|---|---|
| `put the hole in the satchel` | the hole is in the satchel, and disconnected |
| `attach the hole to the floor` | the hole is on the Yard floor and leads to the Cellar |
| `take the hole` | the actor has the hole, and it is disconnected |
| `attach the hole to the back panel` | the hole is in the wardrobe, and still leads to the Cellar |
| `attach the hole to the satchel` | refused, because the author has not enabled the satchel |

David named the other kind in the same answer: "Mirrors and Stargates always have a physical object in both linked locations." For the arches that is two portals joined by a link, and for a gate it is the same: the author defines a gate at each end. (David, same session, asked where the far object comes from for a gate the story connects, and correcting his answer of session f7ad29 that the far gate is never defined: "I misread that question - the author would define all mirrors (potentially mobile) and gates (always scenery) so the far gate would always be physically defined in the world model".) So a story's statement that connects a gate links it to another portal the author wrote, and nothing is conjured at the far place. A far end that is a place stays for the portal that leads straight to one. D7a was drafted on the earlier answer and is redrawn to match: an address leads to the place where a gate stands, and the link ends at that gate.

**D3 — Doors and portals are separate concepts.** (David, 2026-12-22: "I'd prefer we keep doors and portals separate (DDD)".) A portal has its own trait and its own behavior. Nothing here reads or extends `DoorTrait`, and portal travel is the portal behavior's, not a way found from a room. One thing is never both. (David, session 7fcac3, 2026-12-23, in the interview on Q-7: "doors and portals cannot be composed".) The trait word `portal` on a block whose kind is `a door` is a compile error (acceptance criterion 19). A portal is also never closed or locked. (Asked in the same session whether that answer also rules out `openable` and `lockable` on a portal: "yes".) Either trait word beside `portal` is a compile error, and a story that wants to stop travel through a portal writes its own clause on the thing (D9).

A portal is also never the thing a person or a thing goes into. (David, session 7fcac3, 2026-12-23, on the second of Q-8's rules, shown the option that one thing is never both: "A wardrobe would need to be a normal container with its back assigned the portal.") `portal` on a container, a supporter or a vehicle, or beside `enterable`, is a compile error, so `put in` and `enter` never have two meanings for one thing. David named the container; that the rule reaches a supporter, a vehicle and `enterable` was in the option he answered and is Claude's drafting. A thing that holds things and also leads somewhere is written as two things, the second placed in the first, which is what D6 has for a portal aboard a vehicle. The listing has not been compiled, and only the trait word is new.

```
create the wardrobe
  a container, singular, openable, enterable
  in the Spare Room

create the wardrobe back
  a thing, singular, scenery, portal
  in the wardrobe
```

The resemblance between a door and a portal is real and is used only as a checklist: each thing a door answers (closed, locked, a vehicle, a pushed thing, an NPC) is a question the portal design answers for itself. The answers, given in session 7fcac3, are in this decision and in D6, D6a, D6b and D10.

**D4 — A link is owned by an actor or by the system.** (David, 2026-12-22, on the two uses: for the first the actors link the portals, and for the second "the author might define links and the PC might not have any control". In session f7ad29, on a gate that carries everyone: "the stargate kind would be system owned, not actor owned".) An actor-owned link carries its owner and no one else. A system-owned link belongs to no actor and carries anyone. A link written in the story's source with no owner is system-owned, and one written `for <person>` is that person's. A link a person makes during play with `link` is that person's own, and only a portal user makes or cuts one. A link the story makes is system-owned unless it says `for <person>`, whether it is written in the source or made during play by a statement (D7a, D7b). Such a line or statement may name any person; being a portal user matters only for the commands. A `linked to` line runs both ways, with or without an owner, and may be written once for each owner. (David, session f7ad29, on how a gate becomes connected in play: "the actor would DIAL GATE ADDRESS FOR PH-4587 and the gate would connect to the gate on PH-4587".) The command in that example is the story's own action, and a statement in it makes the link. Ownership follows from who made the link, so a portal carries no ownership line. That reading of David's example is Claude's.

A `linked to` line joins two linkable portals or two gates, and the source is held to the limits that hold in play (D7, D13). These are compile errors: a `linked to` line that joins portals of different kinds or names a hole; one with `for <person>` that names a physical portal at either end; lines that put a gate in more than one link; and lines of one owner that form a ring, or that give a portal two links as its from-end or two as its to-end. A line between two gates makes the system's link, both ways. These rules are Claude's drafting, added in session ddc513.

What makes a person a portal user is the story's to name. One line under `use portals`, `portal users have <name>`, names something the story defines, and whoever has it makes their own links. Asked whether the word is `portal-user` in every story or one each story declares, David answered in session f7ad29 with his private story's own name for the power, which is not recorded here, and accepted the line's spelling ("yes"). The name is a story trait as Chord is today (`define trait`, `packages/chord/chord.ebnf:1738-1749`), given to a person on the kind line. It stays a story trait: a story does not declare kinds of its own (ADR-420, drafted in session f7ad29 and abandoned on 2026-12-23 by David's ruling). Recording who has a thing is relations work, which is not being defined now (issue 997), and this record does not wait on it. "Portal user" stays this record's name for the concept. A story that does not write the line has no portal user and never gets the linking commands: `link` and `unlink` are not in its vocabulary. Both kinds of ownership can hold in one story.

**D5 — A portal shows its far side only when the story says so, and the line is the portal's.** (David, 2026-12-22: "sight through the link would need to be an option the author chooses...the black hole in the floor cannot show the PC what's on the other side".) `far side: seen` on a portal lets whoever has a link from it that they may use look through it (D5b). What that actor gets of the far place is the names of the things there and no more. (David, session 7fcac3, 2026-12-23, asked whether a seen far side is listed in the room description: "no the PC has to LOOK THROUGH {portal name}". Then, shown the choice between far things staying in sight and `look through` being the whole of it, he chose the second, "b", and gave the reply for "trying to look at a thing in the far location": "You can see the {thing} but need to be in {location} for more details.") So `look` and `examine <portal>` print nothing of the far side. A far thing can be named, and a command that tries to look at one is answered with David's line, which names the thing and the place it is in and is the extension's default text (D8a). A far thing is never examined, never listed and never touched. The first draft said a far thing was "seen and named"; that is withdrawn, and D11 is rewritten to match. A far thing answers to its name only once the actor has seen it through the portal. (David, same session, on the seventh of Q-8's rules, shown two options, nameable whenever the portal shows its far side or only once the actor has seen the thing through it: "b - this is just normal scope behavior".) It is named when the actor remembers it (ADR-418) and it is on a far side shown to that actor now. Before the actor has looked through, its name finds nothing, as it does today, and a player who guesses a name learns nothing. David gave his line for looking at a far thing, and that is what it answers. A command that needs to touch the far thing gets the standard out-of-reach line, "You can't reach the ladder." (`packages/lang-en-us/src/language-provider.ts:120`). (David, same session, on the eighth of Q-8's rules, shown two options, his line for every command or his line for looking and the standard line for touching: "b is probably safer".) So the reply depends on what the command needed, as scope refusals already do. Which commands count as looking is Claude's drafting: one whose action asks for reach or for the thing to be held gets the out-of-reach line, and every other gets David's line. So `smell`, `listen to` and `talk to`, whose actions ask only that the thing be perceived (`ScopeLevel.AWARE`), get David's line too. Without the `far side` line nothing is shown through the portal; a traveller passes, and so does a thing sent through (D6a). Touching through a portal is left out (D10).

The line is stated on the portal and not on the link. What differs from one actor to the next comes from whose link it is. (David, 2026-12-22, session f7ad29: "for mirror magic, it's per actor...but for something like a Stargate, everyone can see the portal though only whether it's on or off".) A mirror with `far side: seen` and a link that is Ann's shows Ann its far side and shows Bob a mirror. A gate with no `far side` line shows no one its far side, and what everyone perceives of it is D5a's.

**D5a — A portal is connected or disconnected, for each actor.** (David, 2026-12-22, session f7ad29: "the actual language is connected/disconnected or not connected".) A portal is connected for an actor when it has a link that actor may use: the actor's own, or the system's. Otherwise it is disconnected. A link between two portals is cut when either one leaves play. (David, session ddc513, 2026-12-23, on a gate whose partner has been moved offstage: "if one connected gate is destroyed, the connection is dropped".) Claude reads that as covering `move … offstage` as well as `remove`, a portal inside something that leaves play, and linkable portals as well as gates. Nothing is restored when the portal comes back: it is disconnected until it is linked or connected again. The earlier draft kept the links of a portal moved `offstage`, and that is withdrawn. A `leads to` link joins a portal to a place and not to another portal, so a hole moved `offstage` is detached and still leads where it did once it is back and attached again, and `remove` ends it with the hole; that is Claude's drafting. A portal that was never placed reads as disconnected, and so does the portal it is linked to in the source, until it is placed. A gate whose link is the system's is connected for everyone, and a mirror whose only link is Ann's is connected for Ann and disconnected for Bob. Connected says nothing of the far side: the extension prints nothing of its own about a connected portal, and the story's text that varies by the condition shows it. The story tests it in the condition form Chord has for a thing's state (`while the lamp is on`, in the test stories): `the gate is connected`, `the gate is not connected`, `the gate is disconnected`. The words are David's. The rule for whom a portal is connected is Claude's reading, put to David in session f7ad29; his answer corrected the words and nothing else. A portal at the to-end of a one-way link is connected too. (David, session 7fcac3, 2026-12-23, asked whether the far gate counts as connected while another gate is dialed to it: "in the stargate sense, the to-gate sees an incoming connection as it's being connected".) So both ends of a live link are connected, and whether an actor can step through from a given end is the link's direction, a separate matter: entering the to-end of a one-way link is refused with a default line that says the way runs the other way. A story's dialing action that refuses a connected gate therefore cannot dial out from a gate that is being dialed into. The record and the commands keep the words `link` and `unlink`.

A story can test which end of a link a portal is. (David, session ec14a6, 2026-12-23, asked whether a story should be able to test which end of a one-way link a gate is, and shown two options, a pair of conditions beside `is connected` or none: "all the tests are author-driven: the DHD is dark on incoming side, the PC can radio the opposite side, but if an actor enters the event horizon, they dead".) Claude reads that as the first option with a limit on it. The extension gives the story the conditions, and does nothing with the direction itself beyond the default refusal above. Each of the three things he names is the story's to write. `the field gate is incoming` holds at the to-end of a link the actor may use, and `the field gate is outgoing` at its from-end. Both hold at each end of a link that runs both ways, and neither at a portal that is disconnected. They report which ways can be travelled, and not which portal was named first (D2). A story that connects gates both ways decides for itself what its incoming clause does there. (David, session ec14a6, 2026-12-23, asked whether an end of a two-way gate should count as incoming: "this would stray from Stargate logic but if the author wanted two way gates then they design the consequences".) Such a story writes `is incoming and is not outgoing` where it means an end that cannot be entered, so no further condition is added; that reading is Claude's. Where nobody is acting, as in a timer or an every-turn clause, all of these conditions count the system's links only. (David, same session: "agreed".) "Incoming" is David's word, here and in his answer of session 7fcac3; `outgoing` and the form of both conditions are Claude's drafting. The first draft of this decision said the record gives a story no such condition, and that is withdrawn. For a story's clause to decide what entering the incoming end means, the clause on the portal is consulted before the extension's own refusal for a link that runs the other way. That order is a requirement on the build and is Claude's drafting. A story's action for speaking to the other side tests `is connected` and needs neither new condition. The listing adds a console and a clause to the Landing Field of D7a's example, where `gate-scatters` is the story's phrase for the death and `kill the player` is the statement Chord has for it (`packages/chord/chord.ebnf:2329`). It has not been compiled, and the two lines marked NEW are the conditions.

```
create the field console
  a thing, singular, scenery
  in the Landing Field

  on the player pushing
    refuse when the field gate is incoming: console-is-dark     ## NEW condition
  end on

create the field gate
  a thing, singular, scenery, portal, gate
  in the Landing Field

  on the player travelling
    kill the player gate-scatters when the field gate is incoming    ## NEW condition
  end on
```

**D5b — `look through <portal>` shows a far side.** At a portal with `far side: seen` that is connected for the actor (D5a), `look through <portal>` names the place its far end is in and the things that `look` would list for someone standing there. `look` leaves scenery out (`packages/stdlib/src/actions/standard/looking/looking-data.ts:378`), so a fixed portal at the far place is not named, whether or not it is the far end. The actor who made the link knows the far end already (David, session 3e8eb3, 2026-12-24: "you would already know that since you connected them"), and looking is not how an actor comes to be able to link to any other (D7). It does not print that place's description, because the detail is for someone who is there. At a portal with no `far side` line, or one that is disconnected for the actor, it prints a default line that says nothing is seen through it. What is shown is always the place entering would arrive in, so the same line prints wherever the extension itself would refuse entry, with one exception: a portal the actor is holding. (David, session 3e8eb3, 2026-12-24, asked whether someone holding a linked hand mirror can look through it and see the far place, shown two options, yes while still not able to step through, or no until it is put down: "a", the first.) So a linkable portal with `far side: seen` that the actor carries shows its far place, and entering it is still refused (D6). A held hole is disconnected and shows nothing (D2b). Where the actor carries the portal at the far end, the nothing-seen line still prints; that limit is Claude's drafting. A story's own refusing clause does not affect looking. A dark far place gets a line that it is too dark to make anything out and is not named. A lit one with nothing to list is named and no more. What exactly is named and the wording of both lines are Claude's drafting, and the story rewords them (D8a).

A chain makes no difference to what is seen. (David, session 7fcac3, on the ninth of Q-8's rules, asked what `look through` shows along a chain. He first proposed a line that refuses and says the portal is linked in a chain, and withdrew it in his next message as breaking the effect: whoever looks "would see the end location the same as if it were a direct link".) From an end of a chain, `look through` names the place at the other end and the things there, exactly as it does through one link, and nothing tells the player that other portals lie between. That is the place entering would arrive in (D6), so looking and travelling agree. A thing seen there answers to its name by D5's rules.

From a portal in the middle of a chain the actor chooses an end, for looking and for travel alike. (David, same session, drew the case, here with this record's arches in place of his example's things, and put two ways: "We could offer both OR force the PC to choose an end-mirror name." Shown both played out, he chose the second: "B".)

```
(Workshop)[amber arch] <--> (Yard)[birch arch] <--> (Loft)[cedar arch] <--> (Cellar)[deal arch]
```

The birch and cedar arches are in the middle, and from either the ends are the amber arch and the deal arch. `look through the birch arch` and `enter the birch arch` each need an end, named by the portal that stands at it. When the command names none, the game asks, and the question names both end portals, so an actor on a chain they did not build still learns the names. The answer completes the command, and one look shows one place. Both can also be said in one line.

```
> look through the birch arch
Which end, the amber arch or the deal arch?
> the deal arch
[what is seen in the Cellar]

> look through the birch arch to the deal arch
[what is seen in the Cellar]
```

Naming an end portal in the one-line form is ordinary naming of a distant thing: the actor has to remember it, as `link` requires (D7). The question's wording is a default line (D8a). `enter`, `go through` and `travel through <portal> to <portal>` are the same form for travel. The question uses the platform's held command (`packages/engine/src/turn/held-command.ts`): another command drops it, and an answer runs the whole command again, so the chain is read afresh. That code adds an answer at the end as typed, so the extension joins it as the chosen end. Two things are new in the engine for this (added in session ddc513). A command is held today only by the executor, after a parse failure or an ambiguous noun (`packages/engine/src/command/command-executor.ts:360`, `:390`), and an action has no way to hold one, so an action's refusal gains a way to ask a question and hold its command. And `HeldCommand` (`packages/engine/src/types.ts:168-175`) gains the word that joins the answer, here `to`, because `look through the birch arch the deal arch` does not parse. An end the question named counts as known for that one answer. A name that is not an end gets the question again. The question is asked only when there are two or more different ends; when the chain has changed and one is left, a name that is not it is refused. These rules and the one-line wordings are Claude's drafting. A thing sent through from a middle portal is not asked about: it follows the portal's own link (D6a).

`look through the target` is a line of the standard searching action today (`packages/parser-en-us/grammar/standard-en-us.story:26-32`), so `look through the amber arch` would search the arch. The extension takes that wording for a thing with the `portal` trait and for nothing else, which acceptance criterion 18 proves, as criterion 4 does for `enter`. One kind of thing already answers it in its own way: an instrument, a thing with a `sight:` line (ADR-376 D6), whose trait claims the whole searching action (`packages/stdlib/src/actions/standard/searching/look-through-behavior.ts`). A portal does not claim the action that way, because `search the amber arch` has to go on searching the arch. Only the `look through` wording is taken. `sight:` on a block with `portal` is a compile error, so the wording never has two meanings for one thing. This was added in session ddc513 and is Claude's drafting. What an actor is shown through a portal counts as perceived, so ADR-418 remembers it. An earlier draft said that `link` to a portal first seen this way works; David's ruling in D7 withdraws that, because the actor also has to have been there. That what is shown is remembered was in the option David chose, and how the perception service is told is the plan's to settle.

**D6 — Travel.** `enter`, `go through` and `travel through` a reachable portal take the actor to the place the far end of its chain is in now, by a link that is the actor's own or the system's. Entering either end of a chain arrives at the other end. From a portal in the middle of a chain the actor chooses an end by naming the portal at it, and is asked when they do not (D5b); the first draft's `go to <place>` is withdrawn. A one-way link carries a traveller from its from-end only. `enter` on a portal must not take `enter` from a thing a person can get into; that is expected from a rule limited to things with the trait and is proved by acceptance criterion 4.

A portal can be aboard a vehicle. (David, session 7fcac3, 2026-12-23, in the interview on Q-7: "for vehicles, I could imagine a scenario where a portal "black hole" is dropped onto the floor or ceiling of a vehicle allowing an expedient exit".) An actor aboard who enters it arrives where the far end of its chain is and is no longer aboard, with no `exit` command. The other direction is Claude's drafting: a traveller whose chain ends at a portal aboard a vehicle arrives aboard that vehicle, because that is where the far portal is. A far portal that is not standing in a room has its own rule. (David, session 7fcac3, on the fourth of Q-8's rules: "carried by person -> carriers location, closed container -> the container if it's large enough".) When another person is carrying the far portal, the traveller arrives where that person is. When the far portal is on a supporter, the traveller arrives where the supporter is. When the far portal is in a container, the traveller arrives inside the container if it is large enough. Claude reads "large enough" as a container a person can be in and that has room for one more, and reads the rule as holding for an open container as it does for a closed one, which is what puts a traveller inside the wardrobe of D3. When the container is not large enough, travel is refused with a default line (D8a), and the traveller stays where they are until the far portal is taken out. (David, same session, shown two options for that case, arrive beside the container or be refused: "b", refused.) A thing sent through (D6a) lands by the same rule: where the carrier is, or in the container when the container can hold it, and otherwise the command is refused and the thing does not move. That a thing follows the traveller's rule is Claude's drafting.

Entering is refused when the traveller carries the portal, or the portal at the far end, directly or inside anything they carry, and this is checked before the size of a container. A thing can be sent through a portal the actor holds, unless it is a hole, which is disconnected until it is attached (D2b). A thing or a vehicle that is itself either end of the chain, or that holds either end, is not sent through it. Entering a hole that leads to the room it lies in is allowed. The arrival place is described whenever the extension moves the player to a different room. A person who arrives through a portal, by a travel command, by `send … through`, or aboard a vehicle that was sent, has been to the arrival room: the extension sets ADR-418 D16's two marks, `been-in` and `arrived`, on that person's memory of it. ADR-418 sets `been-in` only where the going and looking actions set the flag it replaces (`packages/stdlib/src/actions/standard/going/going.ts:504-512`, `looking/looking.ts:139-152`), and portal travel runs neither action, so without this a person who reached a room only by portal could be refused when linking to a portal there (D7). These are Claude's drafting. (Note, 2026-12-29: ADR-418 landed without an `arrived` mark (its Amendment 1, A7). A portal arrival sets `been-in` through `MemoryBehavior.mark`, as going and looking do. For the player it also sets the chapters' key, `chord.visited.<room>`, which stays.)

A vehicle passing through a portal is a different case, and D6b has it.

An NPC travels by entering a portal exactly as the player does, by a link that is its own or the system's. (David, session 7fcac3, 2026-12-23, asked whether that is right: "yes".) An acting statement that uses one of the `travelling` action's verbs on a portal runs that action as the NPC; any other verb runs its own. Where the player would be asked which end, the NPC's act names it in the one-line form, remembered or not, or is refused. An NPC who is a portal user can `link` and `unlink`. An onlooker reads that an NPC left or arrived only when the author gave it `announces-movement`, as for walking (`packages/stdlib/src/actions/standard/going/going.ts:553-569`); that follows David's rule that the author decides the consequences (D13), and its application here is Claude's. An NPC that follows someone does not follow them through a portal (D10).

**D6a — A thing can be sent through a portal.** (David, session 7fcac3, 2026-12-23, shown three options, leave out both sending things through and reaching through, take in the first only, or take in both: "b", the option that things sent through are in and reaching stays out.) Pushing is in as well, and the extension sets no limit of its own on what goes through. (David, later in the same interview, on Q-7: "I would argue anything can be thrown or pushed through a portal".) Whatever the standard action lets an actor put, drop, throw or push can be sent, and that reading of "anything" is Claude's. Putting, dropping, throwing or pushing a thing into or through a reachable portal sends it where a traveller entering that portal would arrive: the place the far end of its chain is in now, by a link that is the actor's own or the system's. A one-way link takes a thing from its from-end only. At a portal in the middle of a chain the thing follows the link that portal is the from-end of, on to the end of the chain in that direction, and the player names no place. (David, session 7fcac3, 2026-12-23, on the first of Q-8's rules, shown three options, follow that link, name the place as a traveller does, or refuse at a middle portal: "a", the first.) A thing pushed through goes alone, and the actor who pushed it stays. (David, session 7fcac3, on the third of Q-8's rules, shown that a push in a direction takes the pusher with the thing, `packages/stdlib/src/actions/standard/pushing/pushing.ts:182-200` and `:227`: "b", the option that only the thing goes.) So pushing through a portal sends a thing as putting, dropping and throwing do, and it is not the directional push. At a portal that is disconnected for the actor the command is refused with a default line (D8a) and the thing stays where it was. The four wordings run one action of the extension's, `sending`, and a portal's `on the player sending` clause is consulted before the extension's own refusal. That clause can be narrowed to one named thing, as in `on the player sending the brick` (ADR-372 D1), so `sending` names its other noun as the standard two-noun actions do. It cannot refer to whatever thing was sent. That is ADR-372 D2's decision, and this record does not change it. A thing that goes through gets a default success line, and the arrival is not shown. Where the portal shows its far side, `look through` names the thing there afterwards (D5b). The extension answers these commands itself, because where a thing sent through arrives is part of what a link does (D13). An earlier draft gave issue 999 as the reason, that a thing cannot answer for being put into or thrown at. That does not hold on the present code. Run in session ddc513, 2026-12-23, on the CLI bundle built 2026-12-21: a scratch story whose hole carries a story trait with clauses for `putting`, `inserting` and `throwing`, and `node dist/cli/sharpee.js --story probe.story --seed 1 --exec "take pebble/put pebble in hole/insert pebble into hole/throw pebble at hole"`. The trait's `inserting` clause answered the first two and its `throwing` clause the third. `drop pebble in hole` and `push pebble through hole` were answered "You can't see any such thing.", so those two wordings are new.

The rules in this paragraph are Claude's drafting. The wordings are `put`, `drop`, `throw` and `push` with `in`, `into` or `through` and the portal; the plan settles the exact lines beside the standard putting, inserting, throwing and pushing grammar. The standard pushing action takes a direction and no second thing today (`packages/parser-en-us/grammar/standard-en-us.story:157-160`), so `push <thing> through <portal>` is a new wording. A thing that is a container and not a portal keeps `put in` exactly as it is, which acceptance criterion 17 proves, as criterion 4 does for `enter`. How the extension joins those actions is the plan's to read: putting consults the thing in its second seat (`packages/stdlib/src/actions/standard/putting/putting.ts:84`), and inserting, dropping and throwing were not read for this record.

**D6b — A vehicle passes through a portal only as the story defines it.** (David, session 7fcac3, 2026-12-23, in the interview on Q-7: "in the stargate scenario, a ship (puddle jumper re Atlantis) could pass through an open stargate". Asked whether every portal lets a vehicle through or only one the author marks, he chose the second, "b", and added: "I'd say the author has to specifically define the type of ship and the mechanism to move through a portal (fly puddle jumper through gate)".) Three things are the author's. The portal carries a line that says which vehicles it lets through. The vehicles are named by a story trait, which is how a story groups things of its own. The command is the story's own action, and a statement in it takes the vehicle through, as `connect` does for dialing (D7a). The extension has no command of its own for this, and a portal without the line lets no vehicle through. The portal is outside the vehicle and in the place the vehicle is in. The vehicle arrives where the far end of the chain is, with everyone and everything aboard still aboard. A portal that is aboard a vehicle is the other case (D6), and only the actor passes through that one.

Three spellings below are Claude's drafting: the `admits` line, that it names a story trait and not the vehicles one by one, and the `send … through` statement. At a portal that is disconnected, or for a vehicle the portal does not admit, the statement refuses (D7b). The listing has not been compiled. It continues the gate example in D7a, and the lines marked NEW exist only under this record.

```
define trait gate-craft                          ## existing form
end trait

create the gate
  a thing, singular, scenery, portal, gate
  in the Gate Room
  admits: gate-craft                             ## NEW: the vehicles this portal lets through

create the puddle jumper
  a vehicle, singular, gate-craft
  movement: none
  carries: in
  in the Gate Room

define action flying-through
  grammar
    fly the craft through the portal
  refuse when the craft is not a gate-craft: cannot-fly-that
  refuse when the portal is not connected: gate-is-closed
  send the craft through the portal              ## NEW: the vehicle and all aboard arrive at the far end
  phrase jumper-goes-through
```

A vehicle whose pilot cannot see the portal is the author's to equip. (David, session 7fcac3, on the fifth of Q-8's rules, which asked about a vehicle with rooms aboard: "I think you're talking about a scenario where a supposed puddle jumper has no window or the PC is flying it from the back enclosed area. The author would need to supply controls to navigate anywhere, including dialing a gate and traveling through an open gate.") The statements name the vehicle and the portal themselves and do not need the actor to see either, so a control in a room aboard can run them, as the lever in D7a runs `disconnect`. The extension adds nothing for this case, and a vehicle with rooms aboard (ADR-366 D7) is taken through a portal the same way as any other. The second listing has not been compiled either, and its one new line is the statement.

```
create the flight console
  a thing, singular, scenery
  in the Jumper Cabin

  on the player pushing
    send the puddle jumper through the gate      ## NEW
    phrase jumper-goes-through
  end on
```

**D7 — Linking and unlinking.** `link <portal> to <portal>`: both portals are linkable (D2b), the actor is a portal user and is near the first; the second may be out of sight when the actor remembers it (ADR-418), and the actor has to have seen it and been to the place it is in. (David, session 3e8eb3, 2026-12-24: "Ann can't link a mirror unless she's seen it and visited its location".) So a portal known only from looking through another one is refused, with a default line of its own (D8a). The rest of this rule is Claude's drafting. The place is the room the actor last saw the portal in, so a refusal does not give away that it has been moved since. "Been to" is the `been-in` mark on the actor's memory of that room, which ADR-418 D17 defines as a room the actor has stood in, so the room a person starts in counts, and so does one reached through a portal (D6). A portal the author says a person remembers, as D8's listing says of Ann and the cedar arch, counts as seen and visited, because the author is stating what the person knows. That holds for a `remembers` line and for a statement that gives the memory during play (ADR-418 D20). The rule is the command's, for the player and for an NPC alike, and the story's `link … for <person>` statement is not held to it (D7b). Links already there are replaced as the checks below say. `unlink <portal> from <portal>`: the actor can reach the first, and a distant one is refused. A link made in play runs both ways. `link` and `unlink` are a portal user's commands, and the far end of a link made with them is a portal the actor sees or remembers, and has been to. (David, session f7ad29: "In the mirrors scenario, we would be using the known, distant mirror to link".) `connect` and `disconnect` are the story's statements (D7a) and are not commands. These rules are the extension's and are the same in every story (D7b).

Linking has none of a gate's refusals. (David, session ec14a6, 2026-12-23, while the rules for `connect` at a gate that is already in a link were being settled, said that the linkable kind is "idempotent - very different logic".) `link` is never refused because a portal is already linked. Said again with the same two portals, it leaves the one link as it was. D7a's refusal at a far gate that is already in a link is a rule for `connect` and system-owned links, and no part of it is a rule for a linkable portal. That reading of "idempotent" is Claude's. The checks run in this order, which is Claude's drafting. (1) The same portal named twice is refused. (2) Two portals that the actor's own link already joins, named in either order, are left as they are, with a line that says so. (3) The links are worked out as they would stand after replacement, and the command is refused if the actor's own links would then form a ring. (4) Only then is the link the first portal has as its from-end replaced, and the link the second portal has as its to-end, and the new link made. The default line names each portal that was let go. A refusal cuts nothing. `link` and `unlink` touch the actor's own links and no one else's. `unlink` takes its two names in either order, and with no link of the actor's own between them it is refused with a line that does not mention another person's link. Its second portal is found when it is seen, remembered, or at the other end of one of the actor's own links at the first. Otherwise, as for `link`, the ordinary not-seen line prints.

**D7a — The story connects and disconnects portals with statements.** `connect <portal> to <place>` makes a system-owned link during play. `disconnect <portal>` cuts the link that portal is the from-end of, and refuses at the receiving end, as D7b has for a statement that cannot act. (David, session ec14a6, 2026-12-23, asked whether `disconnect` can be run from the receiving gate: "no".) The statement names the portal, so a device anywhere can close a link by naming the gate that made it. A physical link that runs both ways has no receiving end in that sense, and `disconnect` cuts it from either gate. (David, same session: "a two-way gate is not the same as mirrors. If the author implemented that they would probably make a disconnect available from either side.") Whether a story puts a device at both gates is the author's to say. A two-way link between gates is still the system's, carries everyone and never chains (D13). A gate that is connected is not dialed again until it is disconnected. (David, session f7ad29: "you can't dial the gate when it's connected...it has to be disconnected first, then a new dialing".) The example below states that in the story's action with a `refuse when` line, a form Chord has (`refuse when the lamp is off: too-dark`, in the test stories), so the refusal's text is the story's. That rule is the story's and not the extension's. (David, session f7ad29, asked whether it is every portal's rule or the gate story's: "disconnect is specifically story-related".) When and how a portal is disconnected, and whether a connected portal may be connected again, are written by the story. Where the story does not refuse, `connect` replaces the system-owned link the portal has as its from-end, as `link` replaces a portal user's own (D7); that default is Claude's drafting. An address leads to the place where a gate stands, and the link ends at that gate. (David, session 7fcac3, 2026-12-23, asked whether the address stays on the room or moves onto the gate: "semantics - the address is literally the whole planet and a planet can only have one working gate, so the location is where the gate is and the address leads to the location of the gate".) So the address stays on the room, as ruled in session f7ad29, and `connect` to an addressed place links to the one gate that stands there, which the author defined (D2b). A hole in the same place has nothing to do with the gate's connection. (David, session ec14a6, 2026-12-23, on a portable hole dropped in a gate's room, shown the option of a trait that marks which portals are gates: "no. Dropping a hole in the location of a gate is separate from a gate connection".) He said no to that option then, and in session 3e8eb3 made the gate a kind of its own (D2b), which the author marks. So the gate at an address is the portal there marked `gate`, and no other portal is counted. `connect` from a hole to an addressed place ends at the place itself, and the gate there is neither used nor tied up. An addressed room with no gate, or more than one, is a compile error, and `connect` looks again when it runs and refuses in the same two cases, because the story can move a gate. `is connected` on the slot is false unless exactly one gate stands there. A gate is scenery (D2b), so a player cannot carry one into another gate's room. Both checks are Claude's drafting, from "a planet can only have one working gate". The first draft of this decision said no portal is defined at the far end, on David's answer in session f7ad29 ("we'd never define the "far gate" in this scenario"), which he corrected in session 7fcac3 as a misreading of the question. `connect` to a place that carries no address ends at the place itself, for the portal that leads straight to a place (D2b), and it takes the two modifiers `leads to` takes. A link from gate to gate runs one way, from the gate that was connected. (David, same session: "in the stargate sense, the link is one way when connected".) `connect … , both ways` makes it passable from the far gate too, for a story that wants that; the modifier on the statement is Claude's drafting. The extension allows either, and the author decides what follows from it. (David, session ec14a6, 2026-12-23: "So the extension allows for one-way or two-way connections. The author decides consequences.") The author can also set the default for the story. (David, same session: "The author can set the default".) One line under `use portals`, `connections run both ways` or `connections run one way`, says how `connect` runs on both kinds of portal when the statement does not say, and `, one way` or `, both ways` on a statement overrides it. A story without the line has one way, which is David's Stargate rule above. The line's spelling, the `, one way` modifier and what holds without the line are Claude's drafting. It does not change `leads to`, `linked to` or the `link` command. Between two linkable portals it makes the system's link by D7's four checks, applied to the system's links. Between portals of different kinds, between two holes, and from a linkable portal or a gate to a bare place, it refuses. That application is Claude's drafting. The `connections run` line is for links between two portals. A `connect` that ends at a bare place runs as `leads to` does, one way unless the statement says `, both ways`. `, seen there` is for a link that ends at a bare place, since a link that ends at a portal already has something to see there: where the statement ends at a portal it is a compile error if the compiler can tell, and otherwise the statement refuses. A statement or a line takes one of `, one way`, `, seen there` and `, both ways`, and two together are a compile error. These rules on the modifiers were added in session ddc513 and are Claude's drafting. `connect <portal> to <portal>` is accepted as well. The statements are in every story with `use portals`, with or without a portal user.

A gate that is already in a link is not connected to. (David, session ec14a6, 2026-12-23, asked what `connect` does when the far gate is already at either end of another system-owned link, and shown two options, the statement refuses or the new link replaces the far gate's old one: "a", the first.) `connect` between physical portals refuses when the portal it would end at is the from-end or the to-end of a system-owned link other than the one the statement is replacing. It refuses as D7b has for a statement that cannot act: the action or clause stops there with a default line the story rewords (D8a), nothing after it runs, and no link is made or cut, so the gate that was being connected keeps the link it had. This holds for `connect <portal> to <portal>` and for `connect` from a gate to an addressed place, and not for a far end that is a place with no address, where no portal stands at the far end. D2 lets a portal be the from-end of one link and the to-end of another, and under this rule `connect` never makes that at the far gate. The near end follows: `connect` on a physical portal that is the to-end of another system-owned link refuses in the same way, so a physical portal is in one link at a time (D13). David ruled the far end, and the near end is Claude's drafting from that ruling and from D2b, where chains belong to the linkable kind. A story that wants its own text for a busy gate tests the far gate before the statement. Where the action names the far portal, the condition is D5a's: `refuse when the ice gate is connected: gate-busy`. Where the action's slot holds a place by its address, `is connected` on that slot asks about the gate that stands there, as `connect` to that slot ends at it. That reading of the condition on a slot is Claude's drafting, and so is the rule that the link being replaced does not count. A gate whose partner has left play is in no link (D5a), so `connect` does not refuse at it. `connect` that names a portal which is itself in no place refuses. A link in the source to a portal not yet placed does not count as another link, and `connect` replaces it. The last two rules were added in session ddc513 and are Claude's drafting. The line below goes in the dialing action before its `connect` statement, and it has not been compiled.

```
  refuse when the destination is connected: gate-busy          ## NEW: asks about the gate that stands at the destination
```

The code a player dials belongs to the place it names. (David, session f7ad29: "why can't I create a room with a gate-location?") A room carries its address on a line of its own, and a slot of the story's action takes a place by that address, so the place is found from the player's words wherever the actor is. A story with forty destinations writes forty rooms, a gate in each, and one action. The address is the seventh concept in D2.

Each story chooses its own word for the address and declares it once, under `use portals`, where `use scoring` takes its rank lines. (David, session f7ad29, asked whether the line is `gate-location` in every story, a neutral word in every story, or a word each story chooses: "C".) The extension ships no word for an address, which keeps D1: `gate-location` below is this example's word. The declared word becomes a line on a room and a type for an action's slot. A story may declare more than one word, and a slot names the one it takes. Two rooms carrying the same code under one word are a compile error, and so is a declared word that Chord already uses. David accepted the declaring line's spelling in session f7ad29 ("yes"). A story with mirrors and no gate writes only D4's `portal users have` line, a story with a gate and no power writes only this one, and a story with neither writes `use portals` alone. The listing has not been compiled, and the lines marked NEW exist only under this record.

```
story
  title: The Gate Room
  authors:
    Nobody
  id: gate-room
  story-version: 0.0.1
  use portals
    rooms have a gate-location                   ## NEW: the story's word for an address

create the Gate Room
  a room

  A gate room.

create the gate
  a thing, singular, scenery, portal, gate       ## NEW: portal, and gate (D2b)
  in the Gate Room

create the Landing Field
  a room
  gate-location: PH-4587                         ## NEW: the place's address

  A landing field.

create the field gate                            ## the far gate is a thing the author defines
  a thing, singular, scenery, portal, gate
  in the Landing Field

create the Ice Shelf
  a room
  gate-location: PK-0092

  An ice shelf.

create the ice gate
  a thing, singular, scenery, portal, gate
  in the Ice Shelf

define action dialing
  grammar
    dial the destination
  the destination is a gate-location             ## NEW: the slot takes a place by its address
  refuse when the gate is connected: gate-already-connected    ## NEW condition, existing form
  otherwise refuse unknown-code
  connect the gate to the destination            ## NEW: a system-owned link to the gate that stands there
  phrase gate-connects

create the lever
  a thing, singular, scenery
  in the Gate Room

  on the player pulling
    disconnect the gate                          ## NEW
    phrase gate-closes
  end on
```

| Command, in the Gate Room | Result |
|---|---|
| `dial QQ-1111` | refused with the story's `unknown-code` text, and the gate stays disconnected |
| `dial PH-4587` | the gate is connected to the field gate in the Landing Field, for everyone |
| `dial PK-0092` | refused with the story's `gate-already-connected` text, and the gate still leads to the field gate |
| `pull the lever` | the gate is disconnected |
| `dial PK-0092` | the gate is connected to the ice gate on the Ice Shelf |
| `enter the gate` | the actor arrives on the Ice Shelf, where the ice gate stands; this link runs one way, so the ice gate does not take them back |

A story can also map codes itself with forms Chord has today, a slot declared `is a topic` (`packages/chord/src/ir.ts:1609-1614`) and `about` rows on the action (`ir.ts:1629-1633`), each row holding its own `connect` statement. That needs nothing new but `connect`, and it repeats the statement for every code.

**D7b — The commands' rules are fixed, and the statements are the way round them.** (David, session 7fcac3, 2026-12-23, shown two options, fixed rules with statements for a story that wants others, or settings under `use portals`: "a", the first.) `enter` and the other travel commands, `link`, `unlink`, `look through`, and putting, dropping, throwing or pushing a thing through behave the same in every story with `use portals`. The extension has no settings that change them. A story narrows one for a particular portal with a clause on the thing (D9). A story that wants different rules writes its own action and uses the extension's statements, as the dialing, lever and flying examples do with `connect`, `disconnect` and `send … through` (D7a, D6b). For that the statements need to cover what the commands do, so a story's action can also make and cut a person's own link: `link <portal> to <portal> for <person>` and `unlink <portal> from <portal> for <person>`. `link … for` refuses on a physical portal, and is a compile error where the source names one. Those two spellings are Claude's drafting, and they reuse the `for <person>` form D4 has for a link in the story's source.

A statement that cannot act refuses. (David, session 7fcac3, on the sixth of Q-8's rules, shown three options, refuse, stop the run as an error in the story, or do nothing: "a", the first.) `send … through` at a portal that is disconnected or with a vehicle the portal does not admit, and `disconnect` or `unlink` where there is no link to cut, stop the action or clause at that statement, as `refuse` does, with a default line the story can reword (D8a). Nothing after the statement runs. Where the compiler can already tell, as when a vehicle named in the statement does not have the trait the named portal admits, it is a compile error. `send … through` also refuses when what is sent is not in a place where the portal is present, and `disconnect` at the receiving end of a one-way link. What the body did before the refusal stays done, in every kind of body. A statement that succeeds prints nothing of its own. `connect`, `disconnect` and `send` take the `when` ending other statements have, so a clause that closes every gate says `disconnect the match when the match is connected`. `link` replaces the link that is there (D7). `connect` replaces the link its own portal has as its from-end, and refuses where it would put a physical portal in a second link: when the portal it would end at is already in another system-owned link, or when its own portal is the to-end of one (D7a, D13).

`send … through` takes a person or a thing as well as a vehicle, and only a vehicle needs the portal's `admits:` line.

The refusal of a statement that cannot act is the floor for a story that decided nothing. What a failed attempt means is the story's, and it may differ from one portal to the next. (David, with the same answer: "the stargate is disconnected and the puddle jumper attempts to fly through it. If the gate is on a planet, it will just fly through the disconnected gate. If it's somewhere where the gate has a wall behind it, travel is refused.") The story writes both outcomes in its own action, before the statement, with forms Chord has: a `refuse when` line for the gate with a wall behind it, and its own phrase for the gate in the open, where the craft passes through the ring and stays in the same place. The extension knows nothing of walls.

**D8 — What an author writes.** The listing has not been compiled. Lines marked NEW exist only under this record.

```
story
  title: The Mason's Yard
  authors:
    Nobody
  id: masons-yard
  story-version: 0.0.1
  use portals                                    ## NEW
    portal users have arch-sense                 ## NEW: what a portal user has

define trait arch-sense                          ## existing form
end trait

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

  A coal cellar with a heap of slack in one corner.

## Arches. They are linkable, a portal user links them, and an arch shows its far side.

create the amber arch
  a thing, singular, scenery, portal, linkable   ## NEW: portal, and linkable (D2b)
  in the Workshop
  far side: seen                                 ## NEW
  linked to the birch arch for Ann               ## NEW: Ann's own link, both ways

create the birch arch
  a thing, singular, portal, linkable
  in the Yard
  far side: seen

create the cedar arch
  a thing, singular, scenery, portal, linkable
  in the Loft
  far side: seen

## The pit. It is physical: the author set where it goes, nobody links it, and nothing is seen.

create the pit
  a thing, singular, scenery, portal
  in the Yard
  leads to the Cellar                            ## NEW: the system's link, to a place

create Ann
  a person, proper, arch-sense                   ## the story's trait makes her a portal user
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
    jump into the portal
    drop into the portal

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
| `enter`, `go through`, `travel through` a reachable portal | anyone, by a link that is theirs or the system's | arrives where the far end of the chain is now |
| the same commands, or `look through`, at a portal in the middle of a chain | the same | the game asks which end, naming both end portals, and the answer completes the command |
| `link <portal> to <portal>` | a portal user near the first, who has seen the second and been to its place | makes that user's link |
| `unlink <portal> from <portal>` | a portal user who can reach the first | cuts it |
| `put`, `drop`, `throw` or `push` a thing into or through a reachable portal | anyone, by a link that is theirs or the system's | the thing arrives where a traveller would |
| `look through <portal>` | whoever has a link from it that they may use, where the portal has `far side: seen` | names the far place and the things in it |
| a command that looks at a thing the actor has seen on a shown far side | the same | "You can see the {thing} but need to be in {location} for more details." |
| a command that would touch such a thing | the same | the standard out-of-reach line |

Bob can jump into the pit, because that link is the system's. He cannot use Ann's links between the arches.

**D8a — The extension ships plain default text, and a story rewords it.** (David, session 7fcac3, 2026-12-23, shown the two options, defaults a story overrides or no text at all: "a", the option that it ships defaults.) Travel, linking and unlinking, and each refusal they have, carry a default line in `packages/lang-en-us`, and a story changes any of them with `override message`, as D8's listing does. A story with `use portals` and no text of its own plays. This is what the bundled extensions already do: sailing ships every refusal (`packages/lang-en-us/src/actions/steering.ts:1-25`), and hunger ships a neutral line that is spoken when a rung has no `says` phrase (`packages/lang-en-us/src/actions/hunger.ts:19-29`). A default names a thing by its own name and never uses the word "portal", so the defaults carry nothing of any one story and D1 holds. That wording rule was in the option David chose and is Claude's drafting.

**D9 — What stays in the story.** What a portal is and looks like, every line of text beyond the extension's plain defaults, which the story rewords (D8a), how a portal comes to be remembered, and any device that belongs to one story. A story refuses travel through a particular portal with a clause on the thing, the form Chord already has (`on the player travelling` with `refuse`), so the extension has no blocking states of its own. That clause does not affect a thing sent through; `on the player sending` is the clause for those.

**D10 — Left out.** Reaching through a portal: a thing on a shown far side is named and never examined or touched (D5). Taking it in would need a platform change of its own, because reach requires sight and the same room (Context). An NPC following someone through a portal is also left out (David, session 7fcac3, "yes"); how an NPC that follows or patrols chooses its moves was not read for this record. Two things the first draft left out are in: a far end that is a place with no portal in it (D2b), and a thing put, dropped, thrown or pushed through a portal (D6a).

**D11 — A thing on a shown far side is found by name through a seam of its own, and is never in sight.** The first draft of this decision put the far place into the actor's sight, through a binding that `canSee` and `getVisible` read. Q-6's answer rules that out: a thing in sight can be examined, and a far thing cannot (D5). What the extension needs is narrower. The part of the platform that finds the thing a noun names gains a per-world binding in the shape ADR-379 D4 requires: code registered for one running world that answers, for an actor, which other places that actor is shown now. The validator's noun search and the parser's gate read it. A thing in such a place is a candidate when the player names it, the actor remembers it, and nothing in scope answers to the same words; the command is then refused as D5 says, with one of its two lines, before any action runs. This is for a slot that asks for more than memory. In a slot that asks for `remembered` (ADR-418 D3) the thing is already in scope, so the binding is not asked and the action gets it. That is what lets `link` take a far portal the actor is being shown (D7), and the one-line form take an end portal (D5b). The exception was added in session ddc513 and is Claude's drafting. Whether the actor remembers it is asked of ADR-418's one home for that question (ADR-418 D18), and the extension keeps, in saved world state, which things each portal has shown each actor, because ADR-418's memory does not keep the portal (its D17). The binding answers only for a portal that is where the actor is or that the actor holds (D5b), is connected for them, and has shown them the thing, while the thing is still in the far place. The binding is registered on the world, in `packages/world-model`, and read by the validator in `packages/stdlib`; it changes ground ADR-385 covers. For far things `canSee`, `getVisible`, `looking` and every standard action are unchanged, so a far thing is never listed, examined or touched. The portals extension registers the binding at install and answers from the actor's links and each portal's `far side` line. The call to `seenAcrossExpanse` is not changed by this record. The shape of this seam is Claude's drafting, made in session 7fcac3 when the answer came, and the plan settles it against the validator's noun search (`packages/stdlib/src/validation/command-validator.ts:433-476`) and the parser's gate (`packages/parser-en-us/src/grammar-scope-resolver.ts`).

The validator already has one rule that resolves a thing out of scope, and the seam must not go through it. When a phrase names an out-of-scope thing exactly and only a weaker match is in scope, the validator picks the out-of-scope thing, skips its own scope check and hands it to the action (`command-validator.ts:262-265`, `:529-555`). Several standard actions then act on what they are given: issue 1005 records `kiss`, `search`, `listen to`, `smell` and `look under` succeeding on a region reached that way (run 2026-12-23). A far thing is an ordinary entity in another room, so the same rule reaches it today, with or without this record. Run in session ddc513, 2026-12-23, on the CLI bundle built 2026-12-21: with an iron ladder, also called `ladder`, in another room and a bent spoon, also called `ladder spoon`, in the player's, `kiss ladder` was answered "You kiss the iron ladder. Nothing comes of it." D11's refusal therefore comes before that rule: a thing the binding answers for is refused by the validator itself and is never handed to an action whose slot asks for more than memory, and a thing in scope that answers to the words keeps them. This paragraph is Claude's drafting, added after the session's checkpoint found the conflict.

This is the step ADR-418 D3 set aside as "a decision of its own": resolving a thing that is out of sight so that the refusal can name it. It is taken here for one case, a thing on a far side that is shown to the actor now. A thing the actor only remembers keeps the refusal ADR-418 D3 left it. The first part of issue 996, sight of another place, is no longer designed by this record and stays open.

**D12 — Order.** ADR-400, then ADR-418, then this record. Within this record the noun-resolution seam of D11 lands before the extension, as its own change with its own tests. That is the path David stated on 2026-12-22 for work an extension needs from the platform: the platform change first, the Chord syntax second, then the extension.

**D13 — Every behaviour is part the extension's and part the story's, and this is where the line is.** (David, session ec14a6, 2026-12-23: "the behaviors are part portals and part story".) The extension's part is what a link is and what it does, and it is true in every story: the link record and the limits on it, where a traveller or a thing arrives, what is shown through a portal, and the conditions that report a link's state. The story's part is when a link is made or cut, who does it and with what device, and what it means when something cannot happen. Earlier answers drew the same line one case at a time: "disconnect is specifically story-related" (D7a), "the author has to specifically define the type of ship and the mechanism" (D6b), and "all the tests are author-driven" (D5a). The extension knows three kinds of portal (D2b) and two kinds of owner, and its rules are stated in those terms. (David, same session, said of the two example uses that both are "story facts".) A gate and a hole are physical portals whose links are the system's, and a story's arch is a linkable portal whose links are a person's.

The physical kinds differ from the linkable kind in one limit that the extension keeps. A physical portal is in one link at a time: `connect` replaces the link its own portal has as its from-end, and refuses where it would put a physical portal in a second link (D7a). A linkable portal has no such limit: its links chain, and `link` is never refused because a portal is already linked (D7). David ruled the refusal at the far end. Stating it as one limit on the physical kind, which also covers the near end, is Claude's drafting.

A case that comes up later is placed by the same test: a fact about links that holds in every story is the extension's, and a test or what follows from it is the story's.

**D13a — The story's part, split by the three uses, as the check that the extension holds each.** (David, session ec14a6, 2026-12-23: "we need to split the story's part into mirrors and stargates and black holes to validate the extension holds all three".) The three names are his: first as three uses, and in session 3e8eb3 as three kinds of portal, each with its own behaviour (D2b). Each cell says what a story of that kind writes or relies on, and is taken from his rulings in the decision named in the first column. The table is Claude's drafting. No story of any of the three kinds has been compiled or run.

| Behaviour | The extension's part | Mirrors | Stargates | Black holes |
|---|---|---|---|---|
| What the portal is (D2b) | `portal`, with `linkable`, with `gate`, or with neither for a hole | linkable things, and some can be carried | physical and scenery, one in each place that has an address | physical, fixed in a place as scenery, or carried and connected only while it is attached to something |
| How a link is made (D4, D7, D7a) | `link`, `connect`, `linked to`, `leads to` | a portal user links one to another they have seen, in a place they have been to, and the story says who is a portal user | the story's dialing action runs `connect` with the code the player gives | the author writes `leads to`, and the player has no control |
| Whose link it is (D4, D5a) | an owner on each link, and connected for each actor | the person's own, which carries only that person | the system's, which carries everyone | the system's, which carries everyone |
| Direction and the way back (D2b, D5a, D7a) | a direction on each link, the default refusal at the incoming end, `is incoming` and `is outgoing` | both ways | one way from the gate that dialed, and the story says what the incoming end does: the dialing device is dark, and entering kills | the author chooses: one way, seen at the far place, or both ways |
| What is seen through it (D5, D5b) | `far side: seen`, `look through`, a far thing named and not examined | the far place, for the link's owner only | nothing, and everyone sees only whether it is connected | nothing |
| More than one link (D7, D7a, D13) | a physical portal is in one link at a time, and linkable portals chain | chains, an end chosen from the middle, and `link` said again changes nothing | a gate already in a link is refused, with the story's text if it tests first | several may lead to one place |
| Cutting a link (D7, D7a) | `unlink` and `disconnect` | the portal user unlinks at the thing | the story disconnects, by its own device and after its own time, and refuses to dial while connected | the story, if it ever does |
| Things sent through (D6a) | a thing put, dropped, thrown or pushed in arrives where a traveller would | yes | from the dialing end only | yes |
| Vehicles (D6, D6b) | `admits`, `send … through`, and a portal aboard a vehicle | none | craft the story marks, taken through by the story's own command | one attached aboard a vehicle is a way out of it |
| Where the far end is (D2b, D6) | arrival follows the far portal: its carrier's place, or its container when that is large enough | the far one may have been moved or carried off | a gate that stands where the address leads | a place, with nothing of the portal there unless the author says so |

**D13b — What a story can build on.** Claude's drafting, settled by the paper test.

- The extension's statements and conditions take any value that names a portal or a place: a name, an action's slot, `the match` of a named condition (`chord.ebnf:1706`, `:2470-2474`), `it` in a story trait, and an entity field of a story trait (`:1750-1753`).
- `<portal>'s far place` is the place at the other end of the link or chain, whichever way it runs, so an action that speaks across works from the incoming end. It can be set into an entity field. With no one place to name, as at a disconnected portal or in the middle of a chain, a condition that reads it is false and a statement refuses.
- For a portal in two rooms the conditions are read from where it stands, and `far place` read from the far room is the place it stands in.
- Leaving through, arriving through, sending, connecting and disconnecting are each an event, which a story can react to. The names and what each carries are Claude's drafting, added in session ddc513:

  | Event | When | What it carries |
  |---|---|---|
  | `if.event.portal_left` | a person or a vehicle goes in | the traveller, the portal, the place left |
  | `if.event.portal_arrived` | the same traveller comes out | the traveller, the far portal if there is one, the place arrived in |
  | `if.event.portal_thing_sent` | a thing goes through | the thing, the actor if there is one, the portal, the place it arrived in |
  | `if.event.portal_connected` | a link is made, by a command or a statement, or a hole is attached (D2b) | the from-portal, the far portal or place, the owner (none for the system), the direction |
  | `if.event.portal_disconnected` | a link is cut, replaced links included, or a hole is detached | the same as for the link that was made |
- The links are kept in saved world state as one set for each owner, with the system as one more owner, in `packages/world-model`. The rules on rings and replacement hold across one owner's links, so that set is what keeps them.

Three limits. A code entered in pieces has no way to become a place, and is written with one `connect` for each destination; a whole code that acts later is kept in an entity field and connected when a timer expires. `kill the player` is the player's alone, so a clause that kills another person is written once for each. Chord cannot count what a condition matches, so a story with two gates in one room refuses by naming them.

The listing is the dialing action of D7a written once for every gate. The story gives its gates a trait of its own as well, for its named conditions to test. Every form in it exists today except the word `gate` (D2b) and the three lines marked NEW, which D5a and D7a already add.

```
define trait star-gate                           ## existing form
end trait

define condition gate-here: it is a star-gate and it is here
define condition busy-gate-here: it is a star-gate and it is here and it is connected    ## NEW condition, in a named condition

create the Gate Room
  a room
  gate-location: PX-0001                         ## NEW: the home gate has an address too

  A gate room.

create the gate
  a thing, singular, scenery, portal, gate, star-gate
  in the Gate Room

create the Ice Shelf
  a room
  gate-location: PK-0092

  An ice shelf.

create the ice gate
  a thing, singular, scenery, portal, gate, star-gate
  in the Ice Shelf

define action dialing
  grammar
    dial the destination
  the destination is a gate-location
  refuse when no gate-here: no-gate-here
  refuse when any busy-gate-here: gate-already-connected
  refuse when the destination is connected: gate-busy
  otherwise refuse unknown-code
  each gate-here
    connect the match to the destination         ## NEW statement, taking `the match`
  end each
  phrase gate-connects
```

| Command | Where | Result |
|---|---|---|
| `dial PK-0092` | the Gate Room | the gate is connected to the ice gate, one way |
| `enter the gate` | the Gate Room | the actor arrives on the Ice Shelf |
| `dial PX-0001` | the Ice Shelf | refused with `gate-already-connected`, because the ice gate is the incoming end of a link |
| `dial PX-0001`, after the story has disconnected the gate | the Ice Shelf | the ice gate is connected to the gate in the Gate Room |
| `enter the ice gate` | the Ice Shelf | the actor arrives in the Gate Room |

The listings in this record mark new lines with `##` at the end of a line. Chord has no end-of-line comments (`chord.ebnf:73`), so the marks are for the reader and are removed before a listing is used. Chord already has an `admits:` line for rooms (`chord.ebnf:611`), and the portal's line is spelled the same way.

## Consequences

- **The `use` list grows to seven,** which is a grammar change: `chord.ebnf`, the language version, the manifest list and the registry move together, and the manifest-conformance test in `packages/story-loader` gains a row.
- **A `use` setting adds a word to the story's vocabulary.** The line under `use portals` that declares an address word gives the story a new line name for rooms and a new slot type. The plan reads whether any setting of the six existing extensions does the same, and builds on it if one does.
- **Noun resolution gains a story seam (D11), and the visibility system does not.** The validator's noun search and the parser's gate pay one more lookup when a noun is resolved. The plan measures it on Dungeo, which registers nothing.
- **`look through` is read beside the searching action's line (D5b).** A line of Dungeo's that moves is a regression unless D5b's rule is what moved it, and stops for a ruling.
- **A new test story.** The extension's floor is a test story under `test-stories/` with all three kinds of portal in it (ADR-395; David's rule of 2026-11-11 that real stories do not gate). The private story is never a fixture.
- **The entering action's slot changes its name (D2a),** which is a grammar change with its own row in `docs/architecture/chord-grammar-changes.md`. The seven lines in `standard-en-us.story` move, the two generated files follow them (`packages/parser-en-us/src/grammar.ts` through `./repokit grammar`, and `packages/chord/src/stdlib-manifest.ts:329-335` and `:958`), and so do the parser test that names the slot (`packages/parser-en-us/tests/adr-231-d2b-specificity.test.ts`) and the slot list in the Chord guide (`website/src/app/chord/guide/vocabulary/define-action/content.mdx:270`). A story outside this repository that extends entering with `the portal` stops compiling; nothing keeps the old name working.
- **Putting, dropping, throwing and pushing are read beside the extension's rules for a portal (D6a).** A line of Dungeo's that moves is a regression unless D6a's rule is what moved it, and stops for a ruling.
- **The standard entering grammar is read beside a new rule for `enter`.** A line of Dungeo's that moves is a regression unless D6's rule is what moved it, and stops for a ruling.
- **`docs/core-concepts/README.md`** gains the seam in its Systems paragraph, and the Chord manual gains portals in its chapter on the opt-in systems.
- **ADR-418 takes a dated note when this record is accepted** (added 2026-12-24). It gives the first part of issue 996 to this record in two places (its Parent section and its Consequences), and its D3 sets aside the step D11 here takes for one case. Whoever flips this record to ACCEPTED adds the note in the same change; ADR-418 is not edited before that.
- **Issue 996's first part stays open.** This record no longer gives an actor sight of another place. Issues 997 and 998 are not needed by this record, because the extension is platform code, and stay open as language gaps.

## Implementation

In the order of D12, once ADR-400 and ADR-418 are built. Each step is its own change with its own tests.

| Step | Where |
|---|---|
| 1. The noun-resolution seam (D11) | `packages/world-model`, `packages/stdlib`, `packages/parser-en-us` |
| 2. The entering slot renamed (D2a) | `packages/parser-en-us`, `packages/chord`, the grammar change log |
| 3. The trait, the links, their saved state and the portal behavior; `PresenceBehavior` reads the world, with its callers (D2b) | `packages/world-model`, `packages/story-loader` |
| 4. Travel, sending, looking through and linking; an action can ask a question and hold its command (D5b) | `packages/stdlib`, `packages/engine`, `packages/lang-en-us` |
| 5. The manifest, lines, statements and conditions, and their loading; the new words in Chord Ava's colouring (`Editor/ChordColorizer.cs`) | `packages/chord`, `packages/story-loader`, `packages/ide-protocol`, `packages/world-index`, `tools/ide/PaneHost` |
| 6. The test story, then the manual and core concepts | `test-stories`, `website`, `docs/core-concepts` |

## Acceptance criteria

Each names where it is discharged. 

1. `use portals` compiles, and `portal`, `linkable`, `gate`, `far side:`, `linked to`, `leads to`, `attaches to:`, `admits`, `connect`, `disconnect`, `send … through`, the `link` and `unlink` statements and the lines under `use portals` are compile errors without it (chord).
2. A real-engine test on the test story: entering a portal arrives where the far end of its chain is, after the far portal has been carried to another room (story-loader test over engine and stdlib).
3. A person who is not a portal user travels by a link that is the system's, and is refused at a portal whose only link is another person's (same suite).
4. `enter <portal>` travels, and `enter <a thing a person can get into>` still gets into it, in one story (same suite).
5. With `far side: seen` and a link the actor may use, `look through <portal>` names the far place and a thing in it; `look` and `examine <portal>` print nothing of the far side; before the actor has looked through, `examine <far thing>` finds nothing; after it, `examine <far thing>` prints the line that names the thing and its place; and `take <far thing>` prints the standard out-of-reach line and leaves it where it is. Without the `far side` line, `look through` prints the nothing-seen line and the far thing's name finds nothing (same suite).
6. The binding's unit tests: with a place registered for an actor, a thing there is found by name and the command is refused with the far-side line, `canSee` is false for it and `getVisible` does not hold it; a thing in scope that answers to the same words is chosen over it, including when the far thing's name matches exactly and the near thing's does not; no standard action whose slot asks for more than memory receives the far thing, which the test proves with `kiss`, `search` and `smell`, and a slot that asks for `remembered` does receive it; and with nothing registered every existing validator and parser test is unchanged (stdlib and parser-en-us).
7. `link` to a portal out of sight succeeds when the actor has seen it and been in the room it was seen in, succeeds when the author's `remembers` line names it, and is refused when the actor does not remember it (same suite as 2; needs ADR-418).
8. `unlink` at a portal out of reach is refused, and cutting a link in the middle of a chain leaves both parts working (same suite).
9. A story that does not write the `portal users have` line answers `link` as an unknown verb (same suite).
10. A save taken with links made in play restores them, per owner (engine).
11. The Dungeo chain is run once and its census reviewed (repository).
12. A portal whose link is the system's is connected for every actor; a portal whose only link is one person's is connected for that person and disconnected for another; cutting the link leaves it disconnected for all; and while one gate is connected to another by a one-way link, both are connected, entering the far one is refused, and a dialing action that refuses a connected gate refuses at the far one (same suite as 2).
13. A story's own action whose slot takes a place by its address makes a system-owned link to the gate that stands in the place the player's code names, a code no room carries is refused, a person who is not a portal user then travels by the link, and `disconnect` cuts it (same suite as 2).
14. An address line under a word the story has not declared, two rooms with the same code under one word, a declared word that Chord already uses, and a room that carries an address and holds no gate or more than one, are each a compile error; and an addressed room that holds one gate and a hole, with or without a `leads to` line, compiles (chord).
15. In a story with `use portals` and no `override messages` block, travel, `link`, `unlink` and each of their refusals print a default line that names the thing by its own name and does not contain the word "portal"; with an override, the story's text prints in its place (lang-en-us, and the same suite as 2).
16. The entering action's seven lines read `the target`, `./repokit grammar --check` passes, the parser's tests for entering pass with the renamed slot, and a test story extends entering with a line that ends in `the target` (parser-en-us and chord).
17. A thing put, dropped, thrown or pushed into a portal the actor has a usable link from is afterwards in the place a traveller would arrive in, and the actor who pushed one is still where they pushed from; at a portal that is disconnected for the actor the command is refused and the thing has not moved; at the to-end of a one-way link it is refused; and `put <thing> in <a container that is not a portal>` still puts it in the container, in one story (same suite as 2).
18. `look through <a thing that is not a portal>` still searches it, in the same story as criterion 5 (same suite as 2).
19. A block that is `a door`, `a container`, `a supporter` or `a vehicle` and carries the trait word `portal`, and a block that carries `portal` with `openable`, `lockable` or `enterable`, are each a compile error that names the line; and a portal placed in a container compiles (chord).
20. A real-engine test with a portal that admits a story trait: the story's own action takes a vehicle with that trait through the connected portal, and afterwards the vehicle and the actor aboard are in the far place with the actor still aboard; a vehicle without the trait is refused by the story's line; a portal with no `admits` line lets no vehicle through; and a control in a room aboard a vehicle, whose clause uses `send … through`, takes that vehicle through with the actor still in the room aboard (same suite as 2).
21. A real-engine test with a portal aboard a vehicle: an actor aboard who enters the portal is afterwards in the far place and not aboard, and a traveller who enters the other end of a two-way link arrives aboard the vehicle (same suite as 2).
22. An NPC that enters a portal whose link is the system's is afterwards in the far place, and one that enters a portal whose only link is another person's is refused (same suite as 2).
23. A traveller whose chain ends at a portal that a person is carrying is afterwards in the room that person is in, one whose chain ends at a portal inside a closed container that a person can be in is afterwards inside that container, and one whose chain ends at a portal inside a container no person can be in is refused and has not moved (same suite as 2).
24. A story's own action that uses `link … for <person>` makes a link for a person who is not a portal user, that person then travels by it, and `unlink … from … for <person>` cuts it; and a clause on one portal refuses travel through it while travel through another portal in the same story still works (same suite as 2).
25. A clause that runs `send … through` at a disconnected portal with no check before it stops at the statement: the default line prints, the phrase after the statement does not, and the vehicle has not moved. A statement that names a vehicle without the trait the named portal admits is a compile error (story-loader test, and chord).
26. At an end of a chain of three portals, `look through` names the place at the other end and a thing in it, as it does through one link, and its output does not differ from the single-link case in any other way (same suite as 2).
27. At a portal in the middle of a chain of four, `look through <portal>` and `enter <portal>` with no end named each ask which end and name both end portals; answering with one shows that end's place, or takes the actor there; the one-line form does the same; and the one-line form naming an end portal the actor does not remember is refused (same suite as 2).
28. `link` that names a portal without `linkable`, as its first portal or its second, is refused with a default line and makes no link, and `linkable` on a block without `portal` is a compile error (same suite as 2, and chord).
29. A hole that is scenery, with `leads to <place>` alone, is not seen and cannot be named at the far place; with `, seen there` it is seen and named in both places, and entering it from the far place is refused and the actor has not moved; and with `, both ways`, entering it from the far place arrives in the place it stands in (same suite as 2).
30. In a story where two gates each run a dialing action: while the first gate is connected to a third, `connect` from the second gate to the third stops the action at the statement, prints the default line and not the phrase after the statement, and leaves the second gate disconnected and the first link in place; the same holds when the second gate dials the first, which is the from-end of a link, and when the third gate, which is the to-end of that link, dials any other; with a `refuse when the destination is connected` line before the statement the story's text prints in place of the default line; and after the first gate is disconnected, the second gate connects to the third (same suite as 2).
31. While one gate is connected to another by a one-way link, `is outgoing` holds at the first and not at the second, and `is incoming` at the second and not at the first; with `, both ways` both hold at both gates; at a disconnected gate neither holds; a clause on the far gate that ends the story when the gate is incoming runs when the player enters it, and the default refusal does not print; and without the clause the default refusal prints and the player has not moved (same suite as 2).
32. `link` said a second time with the same two portals, in either order, is not refused and leaves one link between them, and travel by it works as before (same suite as 2).
33. A portal where a person's own chain and the system's both lead out asks that person which way and names both ends, a chain never continues from one owner's link to another's, and another person there travels by the system's link without being asked (same suite as 2).
34. A `link` that would close a ring of the actor's own links, and one that names a portal twice, are refused and leave every link as it was; one that replaces an older link names the portal that was let go (same suite as 2).
35. A hole with no `leads to` line, dropped or attached in a gate's room, leaves the gate connected and able to be dialed; and `connect` from a hole to that room leads to the room, and the gate there stays disconnected and can still be dialed (same suite as 2).
36. `disconnect` at the receiving end of a one-way link refuses and the link stands, and at the from-end it cuts the link; on a two-way link between gates it cuts the link from either end (same suite as 2).
37. In a timer clause, a portal whose only link is one person's reads as disconnected, and one with a link of the system's reads as connected (same suite as 2).
38. Entering a portal the traveller carries, or one whose far end they carry, at any depth, is refused; a portal whose far end is in no place is disconnected; and `send … through` naming a person who is not where the portal is refuses (same suite as 2).
39. In a story with no `connections run` line, `connect` runs one way, and with `, both ways` runs both; in a story with `connections run both ways` it runs both, and with `, one way` runs one; this holds for two linkable portals and for two gates; and between portals of different kinds, between two holes, and from a gate or a linkable portal to a place with no address it refuses (same suite as 2).
40. An NPC with `announces-movement` that goes through is reported at both ends, and one without it is not (same suite as 2).
41. A two-way hole attached to a thing inside a closed container can be entered from the far room when the container is large enough, is refused when it is not, and cannot be taken from there (same suite as 2).
42. An answer to "Which end?" that names an end the actor has never seen completes the command (same suite as 2).
43. `link` to a portal that is not scenery, seen by looking through another portal, in a room the actor has never been in, is refused with the not-visited line and makes no link; after the actor has been in that room, and while the other portal still shows it, the same command succeeds and is not refused with the far-side line; and `look through` does not name a portal that is scenery at the far place (same suite as 2; needs ADR-418).
44. A story action that prints or moves something by `<portal>'s far place` gets the other end's place from either end of a link and from an end of a chain; at a disconnected portal and in the middle of a chain a condition that reads it is false and a statement refuses (same suite as 2).
45. Each of the five events of D13b is emitted with what its row names, and the state it reports is true in the world afterwards; replacing a link emits both the disconnecting and the connecting event; and a refused command or statement emits none of them (same suite as 2).
46. `look through` a portal whose far place is dark prints the too-dark line, names neither the place nor a thing in it, and leaves the things there unnamed to the actor (same suite as 2).
47. Each of D4's compile errors for `linked to` is reported on its line, and so are `sight:` with `portal`, two modifiers on one line or statement, and `, seen there` where the statement names a portal as its far end; two gates joined by `linked to` compile and can be entered from both sides (chord, and same suite as 2).
48. In a story with `connections run both ways`, `connect` to a place with no address runs one way (same suite as 2).
49. `smell`, `listen to` and `talk to`, naming something the actor has seen on a shown far side, each print the far-side line; and `search <portal>` searches the portal (same suite as 2).
50. When one of two connected gates is removed or moved offstage, the link is cut and the disconnecting event is emitted; the other gate reads as disconnected and `connect` makes a new link with it; and the first gate, brought back, is still disconnected. A hole with a `leads to` line, moved offstage, brought back and attached, still leads to its place (same suite as 2).
51. A hole that is held, dropped, or put in a satchel reads as disconnected, cannot be entered, and passes nothing through; attached to a thing in the room that has the trait its `attaches to:` line names, it is connected and can be entered; attaching it to a thing without that trait is refused and moves nothing; attached to a panel inside a wardrobe, it is in the wardrobe and can be entered from there; taken again, it is disconnected, and one written `, both ways` is no longer in its far place; and where the story ran `connect` on it while it was loose, it leads to the new place once it is attached (same suite as 2).
52. `attach` a thing that is not a portal still ties it with the standard line, and taking such a thing is still refused, in the same story as criterion 51 (same suite as 2).
53. `gate` without `portal`, with `linkable`, or on a thing that is not scenery, and `leads to` or `attaches to:` on a gate, are each a compile error that names the line (chord).
54. `look through` a linked portal the actor is holding, with `far side: seen`, names the far place and a thing in it, and `enter` on the same portal is refused and the actor has not moved (same suite as 2).
55. A portal user who reaches a room only by entering a portal, sees a second portal there and goes back can link to that second portal from where they started; and the room gives its first-visit description on that arrival and not on the next (same suite as 2; needs ADR-418).

## Session

Drafted in session 07fcef, 2026-12-22, branch `main`, at David's "write this up as an ADR and the portals work as a second ADR". The discussion began in session d5c794 the same day, which filed issues 996 to 1001. The open questions interview resumed in session f7ad29, 2026-12-22, where Q-1 and Q-2 were resolved, and again in session 7fcac3, 2026-12-23, from Q-3. Session ec14a6, 2026-12-23, added the ruling on a far gate that is already in a link (D7a) and the conditions for the two ends of a link (D5a), and wrote D13 to D13b: the line between the extension and the story, the story's part split by three uses, and what a story can build on. It ran the paper test and merged the results. Session ddc513, 2026-12-23, which had not drafted any of it, reviewed the record, fixed what needed no ruling, and opened Q-9 to Q-11. David then ruled that a link between two gates is dropped when one is destroyed (D5a) and that a hole is connected only while it is attached to something the author has enabled (D2b). In session 3e8eb3, 2026-12-24, David answered Q-9: gates, mirrors and holes are three kinds of portal, each with its own behaviour (D2b). He answered Q-10: a person can look through a portal they are holding (D5b). On Q-11 he ruled that a person links only to a portal they have seen and whose place they have visited (D7), so `look through` keeps to what `look` lists (D5b). Related issues: 996 (its first part was designed here in the first draft and no longer is; see D11), 1005 (an entity out of scope can be handed to an action, which D11 must not allow for a far thing), 1000 and 1001 (author-written extensions, not designed here).
