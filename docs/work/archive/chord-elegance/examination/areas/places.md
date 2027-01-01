# Places

The map, the ways across it, and what carries the player. Written in Phase 16, 2026-12-29, for Chord 4.5.0, by David's rules: every feature stays (R10), and a form is judged by whether it is friendly to the author, then clear, then tight (R18). "What it does in play" is quoted from three probes under [`../probes/`](../probes/).

## In short

The area has 27 forms. 23 are kept, and 4 change by David's rulings (R30 to R33). No feature is dropped.

**What works.**
- Several `is blocked while` lines on one exit, each with its own reason.
- Exits, and the way back that is inferred.
- Vehicles, open water and sailing, as things to write.

**What an author means and does not get.**
- A region that says something every turn. Thirteen stories, and nothing is printed (K8).
- Scenery in two regions. Five stories.
- Something that happens when a vehicle arrives. Four stories.
- One direction that leads to different places at different times. Three stories.

**What goes wrong in play.**
- Walking into the dark speaks of a grue. Ten stories.
- A vehicle lists the player among its contents, and does not describe the place it reaches.

**What no corpus story uses**, for Phase 21: deadly exits, deadly rooms, room groups, exit tables, landings, a vehicle placed by the state of things, and things that float.

## The forms

### `exit` — Exits
- What it is for: to join two rooms.
- What the guide promises: `website/src/app/chord/guide/world/exits-and-blocked-exits/content.mdx:1` reads `Rooms connect with direction lines. Twelve directions exist: the eight`
- What it does in play: `probes/pl-map` prints `Loft`
- Where it is used: 43 corpus stories, 1061 lines; 24 repository stories, 328 lines.
- Friction: e001-F31 (read-well), e001-F36 (said-awkwardly), e003-F32 (read-well), e005-F16 (said-awkwardly), e007-F21 (said-awkwardly), e008-F1 (read-well), e017-F10 (said-awkwardly), e018-F1 (said-awkwardly), e023-F1 (said-awkwardly), e025-F21 (platform-defect), e026-F2 (wrong-silently), e026-F3 (cannot-be-said), e026-F26 (cannot-be-said), e030-F8 (read-well), e031-F21 (wrong-silently), e032-F26 (read-well), e033-F12 (read-well), e033-F35 (platform-defect), e039-F45 (two-ways), e042-F3 (said-awkwardly), e042-F22 (wrong-silently), e042-F26 (wrong-silently)
- What else says the same: `exits-line`, for a room with many.
- Verdict: keep. Left to mend: two rooms that each infer a way back in one direction, of which one is dropped in silence (`e042-F26`, `e017-F11`), and the message for a direction Chord does not have, which speaks of a trait (`e018-F1`, `e023-F1`, `e026-F20`).
- Ledger rows: L60, L61.

### `exit-marks` — One-way exits, and exits that carry sound
- What it is for: to say that there is no way back, or that sound carries.
- What the guide promises: `website/src/app/chord/guide/world/exits-and-blocked-exits/content.mdx:13` reads `southwest to the Fruit Stall, one-way`
- What it does in play: not played here. `e001-F31` read well.
- Where it is used: 20 corpus stories, 62 lines; 4 repository stories, 45 lines.
- Friction: e001-F31 (read-well), e026-F26 (cannot-be-said)
- What else says the same: nothing.
- Verdict: keep.
- Ledger rows: L62, L220.

### `exits-line` — All of a room's exits on one line
- What it is for: to write a room's exits on one line.
- What the guide promises: `website/src/app/chord/guide/world/exits-and-blocked-exits/content.mdx:81` reads `` A room with several exits can list them on one `exits:` line, separated ``
- What it does in play: `probes/pl-map` prints `Loft` was reached from a room written so.
- Where it is used: 2 corpus stories, 8 lines; 1 repository stories, 1 lines.
- Friction: none that names it.
- What else says the same: `exit`, one to a line.
- Verdict: keep. ADR-362 made it for ports of older games with many exits.
- Ledger rows: L63.

### `exit-while` — Exits that come and go
- What it is for: to have a way there only sometimes.
- What the guide promises: `website/src/app/chord/guide/world/exits-and-blocked-exits/content.mdx:198` reads `` A single compass exit line takes a `while <condition>` tail, and a ``
- What it does in play: `probes/pl-map` prints `You can't go that way.` and, once the ladder is down, `probes/pl-map` prints `Loft`
- Where it is used: 9 corpus stories, 11 lines; 0 repository stories, 0 lines.
- Friction: e001-F31 (read-well), e017-F10 (said-awkwardly), e026-F2 (wrong-silently), e026-F3 (cannot-be-said), e033-F12 (read-well)
- What else says the same: `blocked-exit`, which says why not.
- Verdict: reword. David ruled on 2026-12-29 (R31): there may be several exits in one direction when each has its own `while`. Three stories wrote that and were refused (`e005-F16`, `e017-F10`, `e026-F3`).
- Ledger rows: L65.

### `blocked-exit` — Blocked exits
- What it is for: to stop the player, and say why.
- What the guide promises: `website/src/app/chord/guide/world/exits-and-blocked-exits/content.mdx:38` reads `in is blocked while the shed door is locked: shed-locked`
- What it does in play: `probes/pl-map` prints `The gate is shut.` and then `probes/pl-map` prints `Not with the coin.` from two lines on one exit.
- Where it is used: 27 corpus stories, 131 lines; 13 repository stories, 250 lines.
- Friction: e001-F28 (read-well), e003-F32 (read-well), e008-F1 (read-well), e020-F29 (read-well), e028-F23 (two-ways), e029-F10 (read-well), e030-F8 (read-well), e031-F21 (wrong-silently), e032-F26 (read-well), e033-F12 (read-well), e033-F13 (read-well), e033-F35 (platform-defect)
- What else says the same: `exit-while`, which says nothing.
- Verdict: keep. Nine of its 12 entries read well, more than for any other form here. Left to mend: the guide does not say that there may be several lines for one exit (`e028-F23`), and a line meant for the player also stops other people, and prints their refusal (`e031-F21`, `e033-F35`).
- Ledger rows: L64.

### `deadly-exit` — Deadly exits
- What it is for: to have a way that kills.
- What the guide promises: the page on exits names it.
- What it does in play: `probes/pl-map` prints `You step into the well.`
- Where it is used: 0 corpus stories, 0 lines; 3 repository stories, 6 lines.
- Friction: none that names it.
- What else says the same: an `after` clause that ends the story.
- Verdict: keep. No corpus story uses it, so it is a gap for Phase 21.
- Ledger rows: L66.

### `deadly-room` — Deadly rooms
- What it is for: to have a room that kills whoever acts in it.
- What the guide promises: no page was found that shows it.
- What it does in play: not played here.
- Where it is used: 0 corpus stories, 0 lines; 1 repository stories, 1 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep. No corpus story uses it, so it is a gap for Phase 21.
- Ledger rows: L66.

### `passage` — Exits named by a command
- What it is for: to have a way that is taken by a command and not a direction.
- What the guide promises: `website/src/app/chord/guide/world/exits-and-blocked-exits/content.mdx:157` reads `A passage is one-way by construction, since there is no opposite of`
- What it does in play: `climb through the window` led from the yard into the shed.
- Where it is used: 5 corpus stories, 16 lines; 2 repository stories, 2 lines.
- Friction: e018-F2 (cannot-be-said)
- What else says the same: nothing.
- Verdict: keep. Left to mend: a door cannot be used by a passage from both sides, and the message asks for something that cannot be written (`e018-F2`).
- Ledger rows: L67.

### `door` — Doors
- What it is for: to put a door between two rooms.
- What the guide promises: `website/src/app/chord/guide/world/doors/content.mdx:1` reads `` A door is its own entity, referenced from an exit line with `through`: ``
- What it does in play: `probes/pl-map` prints `You open the shed door.`
- Where it is used: 26 corpus stories, 101 lines; 5 repository stories, 26 lines.
- Friction: e002-F24 (diagnostic-misled), e009-F34 (said-awkwardly), e014-F23 (diagnostic-misled), e016-F29 (read-well), e018-F2 (cannot-be-said)
- What else says the same: nothing.
- Verdict: keep. Left to mend: `starts open` is refused on a door until it is also `openable`, though the guide says a door takes it (`e002-F24`, `e014-F23`).
- Ledger rows: L69.

### `pushing` — Things pushed from room to room
- What it is for: to let a thing be pushed from room to room.
- What the guide promises: the page on exits shows `admits … pushing`.
- What it does in play: `probes/pl-carry` prints `You push the trolley north.`
- Where it is used: 1 corpus stories, 1 lines; 1 repository stories, 1 lines.
- Friction: e042-F22 (wrong-silently), e042-F23 (wrong-silently)
- What else says the same: `admits`, written on the way and not on the thing.
- Verdict: keep. One corpus story. Left to mend: pushing out of a vehicle's room (`e042-F22`).
- Ledger rows: L70.

### `admits` — What may take a way or enter a place
- What it is for: to say which vehicles may take a way, or whether a thing may be pushed along it.
- What the guide promises: `website/src/app/chord/guide/world/exits-and-blocked-exits/content.mdx:230` reads `` A room's `admits:` line names the steered vehicles that may enter it ``
- What it does in play: not played here.
- Where it is used: 6 corpus stories, 38 lines; 1 repository stories, 3 lines.
- Friction: e042-F22 (wrong-silently)
- What else says the same: `pushing`.
- Verdict: keep.
- Ledger rows: L70, L84.

### `region` — Regions
- What it is for: to say something once for many rooms.
- What the guide promises: `website/src/app/chord/guide/world/regions/content.mdx:1` reads `A region groups rooms and owns behavior for all of them. A room joins a`
- What it does in play: the rooms joined their region. The line its `on every turn` speaks was not printed (K8).
- Where it is used: 33 corpus stories, 97 lines; 5 repository stories, 14 lines.
- Friction: e001-F20 (said-awkwardly), e001-F26 (wrong-silently), e003-F24 (said-awkwardly), e003-F46 (cannot-be-said), e005-F17 (read-well), e005-F26 (said-awkwardly), e005-F34 (said-awkwardly), e006-F21 (wrong-silently), e007-F6 (wrong-silently), e007-F7 (wrong-silently), e007-F22 (said-awkwardly), e009-F23 (wrong-silently), e011-F22 (wrong-silently), e011-F31 (read-well), e015-F34 (said-awkwardly), e017-F55 (wrong-silently), e020-F3 (cannot-be-said), e021-F29 (wrong-silently), e025-F26 (said-awkwardly), e026-F7 (wrong-silently), e026-F8 (wrong-silently), e027-F16 (wrong-silently), e028-F33 (read-well), e028-F44 (said-awkwardly), e032-F8 (wrong-silently), e033-F40 (wrong-silently), e033-F46 (wrong-silently), e035-F11 (wrong-silently), e035-F12 (said-awkwardly), e037-F27 (wrong-silently), e038-F18 (said-awkwardly), e038-F19 (wrong-silently), e039-F21 (said-awkwardly), e041-F17 (wrong-silently), e042-F3 (said-awkwardly)
- What else says the same: nothing.
- Verdict: reword. David ruled on 2026-12-29 (R32): scenery may be in several regions, `in the Camp and the Road`. Five stories wrote it and were refused. Left to mend, and the heaviest matter in the area: what a region says every turn is never printed. Thirteen stories met it. Also: a region cannot be `dark while`, as a room can (`e020-F3`), and `on` clauses of a region are accepted and never run (`e021-F29`, `e026-F8`, `e027-F16`, `e032-F8`).
- Ledger rows: L71.

### `region-crossing` — Entering and leaving a region
- What it is for: to have something happen on the way in or out of a region.
- What the guide promises: `website/src/app/chord/guide/world/regions/content.mdx:6` reads `` `after the player entering` / `after the player leaving` bind to boundary ``
- What it does in play: not seen: the player was moved in by a statement, and nothing was printed.
- Where it is used: 6 corpus stories, 6 lines; 2 repository stories, 2 lines.
- Friction: e005-F17 (read-well), e005-F34 (said-awkwardly)
- What else says the same: a room's own clause.
- Verdict: keep. Left to mend: nothing is said when the story begins inside the region (`e033-F40`).
- Ledger rows: L73.

### `room-group` — Many rooms alike
- What it is for: to make many rooms alike.
- What the guide promises: `website/src/app/chord/guide/world/regions/content.mdx:39` reads `Identical rooms, such as the rooms of a maze, are declared once with their`
- What it does in play: `probes/pl-map` prints `Vault 2`
- Where it is used: 0 corpus stories, 0 lines; 2 repository stories, 2 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep. No corpus story uses it, so it is a gap for Phase 21.
- Ledger rows: L74.

### `exit-table` — A table of exits
- What it is for: to join the rooms of a region in one place.
- What the guide promises: the page on regions shows it.
- What it does in play: `east` led from the first vault to the second, and `south` from there to the yard.
- Where it is used: 0 corpus stories, 0 lines; 1 repository stories, 1 lines.
- Friction: none that names it.
- What else says the same: `exit`.
- Verdict: keep. No corpus story uses it, so it is a gap for Phase 21. Rooms made by a `rooms` line have no block, so this is the only place for their exits.
- Ledger rows: L75.

### `landing` — Landing in a region
- What it is for: to say where in a region something arrives.
- What the guide promises: `website/src/app/chord/guide/world/regions/content.mdx:56` reads `` A region becomes a *place* once it says where things land. `landing the ``
- What it does in play: `probes/pl-map` prints `Vault 1`
- Where it is used: 0 corpus stories, 0 lines; 0 repository stories, 0 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep. No story in the repository uses it, so it is a gap for Phase 21.
- Ledger rows: L76.

### `dark` — Dark rooms
- What it is for: to have a room with no light.
- What the guide promises: the page on trait words has it.
- What it does in play: `probes/pl-map` prints `It is pitch dark. You are likely to be eaten by a grue.`
- Where it is used: 16 corpus stories, 44 lines; 8 repository stories, 18 lines.
- Friction: e007-F18 (platform-defect), e009-F26 (platform-defect), e011-F36 (platform-defect), e013-F25 (platform-defect), e016-F29 (read-well), e019-F25 (platform-defect), e020-F3 (cannot-be-said), e020-F22 (platform-defect), e023-F35 (platform-defect), e031-F23 (platform-defect), e032-F25 (platform-defect), e039-F16 (platform-defect)
- What else says the same: nothing.
- Verdict: keep. Left to mend: that line. Ten stories met it, and in none was there a grue.
- Ledger rows: L79.

### `vehicle` — Vehicles
- What it is for: to have something that carries the player.
- What the guide promises: `website/src/app/chord/guide/world/vehicles/content.mdx:1` reads `A vehicle is a kind: a thing the player gets into or onto that moves`
- What it does in play: `probes/pl-carry` prints `You board the ferry.`
- Where it is used: 15 corpus stories, 19 lines; 6 repository stories, 14 lines.
- Friction: e003-F23 (platform-defect), e015-F18 (platform-defect), e015-F26 (diagnostic-misled), e015-F43 (platform-defect), e020-F6 (wrong-silently), e020-F7 (platform-defect), e020-F42 (platform-defect), e023-F2 (said-awkwardly), e023-F10 (said-awkwardly), e024-F2 (platform-defect), e024-F5 (diagnostic-misled), e024-F6 (platform-defect), e024-F44 (platform-defect), e025-F19 (said-awkwardly), e026-F1 (platform-defect), e026-F12 (cannot-be-said), e026-F14 (cannot-be-said), e026-F29 (said-awkwardly), e027-F23 (platform-defect), e027-F24 (diagnostic-misled), e027-F25 (platform-defect), e027-F41 (platform-defect), e027-F42 (wrong-silently), e028-F9 (wrong-silently), e028-F11 (platform-defect), e028-F12 (said-awkwardly), e028-F14 (said-awkwardly), e028-F34 (platform-defect), e028-F36 (platform-defect), e029-F26 (cannot-be-said), e029-F27 (platform-defect), e030-F8 (read-well), e030-F23 (platform-defect), e031-F9 (wrong-silently), e031-F18 (platform-defect), e031-F22 (platform-defect), e032-F1 (said-awkwardly), e033-F6 (said-awkwardly), e033-F8 (read-well), e033-F13 (read-well), e033-F19 (platform-defect), e033-F20 (platform-defect), e033-F31 (wrong-silently), e033-F39 (wrong-silently), e033-F41 (platform-defect), e042-F6 (said-awkwardly)
- What else says the same: nothing.
- Verdict: keep. It has the most entries of any form here, 46, and 28 of them are faults of the platform and not of the wording: 22 defects, and 6 things that go wrong in silence. Left to mend: the player is listed among what is in the vehicle (`e020-F7`, `e024-F6`, `e027-F25`, `e030-F23`, `e033-F20`); a place reached by vehicle is not described (`e003-F23`, `e015-F43`, `e027-F42`, `e033-F41`); OUT is refused (`e015-F18`, `e026-F1`, `e027-F23`, `e033-F19`).
- Ledger rows: L80.

### `position` — A vehicle placed by the state of things
- What it is for: to have a vehicle be wherever the state of things puts it.
- What the guide promises: `website/src/app/chord/guide/world/vehicles/content.mdx:18` reads `` `position` block says, and no statement moves it; under `drive: control` ``
- What it does in play: `probes/pl-carry` prints `The bucket pulls away.` and it was at the quay.
- Where it is used: 0 corpus stories, 0 lines; 2 repository stories, 2 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: reword. David ruled on 2026-12-29 (R30): each row says when, `when the lever is raised: the Well Bottom`, and the `otherwise` row goes. No corpus story uses it, so it is a gap for Phase 21.
- Ledger rows: L81.

### `rooms-aboard` — Vehicles with rooms inside
- What it is for: to have rooms inside a vehicle.
- What the guide promises: the page on vehicles shows it.
- What it does in play: `probes/pl-carry` prints `Cabin`
- Where it is used: 6 corpus stories, 16 lines; 2 repository stories, 4 lines.
- Friction: e023-F2 (said-awkwardly), e025-F21 (platform-defect), e026-F1 (platform-defect), e028-F9 (wrong-silently), e042-F22 (wrong-silently), e042-F41 (platform-defect)
- What else says the same: nothing.
- Verdict: keep. Left to mend: a clause of the vehicle's does not speak to those aboard (`e028-F9`).
- Ledger rows: L84.

### `send` — Sending a vehicle
- What it is for: to have the story send a vehicle somewhere.
- What the guide promises: the page on vehicles shows it.
- What it does in play: `probes/pl-carry` prints `The ferry arrives at the Island.`
- Where it is used: 4 corpus stories, 21 lines; 1 repository stories, 2 lines.
- Friction: e032-F2 (said-awkwardly)
- What else says the same: `start`, for a vehicle on a line.
- Verdict: keep.
- Ledger rows: L82.

### `vehicle-asks` — Asking where a vehicle is
- What it is for: to ask where a vehicle is.
- What the guide promises: `website/src/app/chord/guide/world/vehicles/content.mdx:160` reads `` `<vehicle> is under way` and `<vehicle> is at <stop>` are the conditions, ``
- What it does in play: `probes/pl-carry` prints `The ferry is under way.`
- Where it is used: 9 corpus stories, 72 lines; 3 repository stories, 18 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: reword. David ruled on 2026-12-29 (R33): `when the ferry arrives at the Island` is added, beside `becomes under way` for setting off. Four stories tried to write it. Left to mend: `when the ferry moves` compiles and never runs.
- Ledger rows: L83.

### `expanse` — Open ground on a grid
- What it is for: to have open ground or water, with places on it.
- What the guide promises: `website/src/app/chord/guide/world/expanses/content.mdx:1` reads `An expanse is a bounded space with coordinates: a sea, an asteroid belt,`
- What it does in play: `probes/pl-sea` prints `Grey water.`
- Where it is used: 7 corpus stories, 21 lines; 4 repository stories, 14 lines.
- Friction: e003-F19 (cannot-be-said), e003-F21 (platform-defect), e003-F22 (cannot-be-said), e003-F23 (platform-defect), e003-F46 (cannot-be-said), e015-F18 (platform-defect), e015-F25 (cannot-be-said), e015-F26 (diagnostic-misled), e015-F53 (platform-defect), e023-F39 (read-well), e024-F2 (platform-defect), e024-F3 (said-awkwardly), e024-F4 (wrong-silently), e024-F5 (diagnostic-misled), e025-F21 (platform-defect), e027-F43 (platform-defect)
- What else says the same: nothing.
- Verdict: keep. Missing: an expanse in a region (`e003-F46`), scenery in one (`e003-F22`), and crossing one on foot (`e003-F19`).
- Ledger rows: L85.

### `expanse-asks` — Asking how far off something is
- What it is for: to ask how near a thing is, or whether it is in sight.
- What the guide promises: `website/src/app/chord/guide/world/expanses/content.mdx:143` reads `` The same bands are conditions — `<thing> is in sight`, `is close by`, ``
- What it does in play: `probes/pl-sea` prints `The lighthouse is in sight.`
- Where it is used: 3 corpus stories, 11 lines; 3 repository stories, 5 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep.
- Ledger rows: L86.

### `sight` — Seeing from a distance
- What it is for: to say how far can be seen, and what a place looks like from there.
- What the guide promises: `website/src/app/chord/guide/world/expanses/content.mdx:118` reads `Whoever looks sees in bands, and out of sight is out of scope. From the`
- What it does in play: `probes/pl-sea` prints `a white tower`
- Where it is used: 7 corpus stories, 38 lines; 4 repository stories, 28 lines.
- Friction: e023-F37 (said-awkwardly), e024-F5 (diagnostic-misled)
- What else says the same: nothing.
- Verdict: keep. Left to mend: what is seen from afar is printed without a capital or a full stop when examined (`e015-F53`).
- Ledger rows: L86.

### `floats` — Things that float
- What it is for: to have a thing drift on open water.
- What the guide promises: the page on expanses shows it.
- What it does in play: `probes/pl-sea` prints `The skiff comes alongside the cask.`
- Where it is used: 0 corpus stories, 0 lines; 2 repository stories, 2 lines.
- Friction: none that names it.
- What else says the same: nothing.
- Verdict: keep. No corpus story uses it, so it is a gap for Phase 21.
- Ledger rows: L85.

### `sailing` — Sailing
- What it is for: to have a vessel go by the wind.
- What the guide promises: `website/src/app/chord/guide/world/sailing/content.mdx:42` reads `` The `sailing` block gives the pace by the angle between the heading and ``
- What it does in play: `probes/pl-sea` prints `You steer the skiff east.` and `probes/pl-sea` prints `You bring the skiff to port, to 0 degrees.`
- Where it is used: 5 corpus stories, 10 lines; 2 repository stories, 8 lines.
- Friction: e023-F9 (said-awkwardly), e023-F39 (read-well), e024-F3 (said-awkwardly), e025-F2 (said-awkwardly), e025-F20 (wrong-silently), e026-F14 (cannot-be-said)
- What else says the same: nothing.
- Verdict: keep. Missing: steering by a word the player typed (`e026-F14`).
- Ledger rows: L87.

## Entries that name no form of the area

- **Directions, and the way back.** `e003-F20` South is off the map; `e008-F26` The same stage from the other side; `e010-F6` A wrong turning in the vaults; `e017-F11` The servant who was left on the boat; `e026-F20` Forward and aft.
- **Vehicles.** `e027-F22` Rowing the gig; `e028-F10` Boarding a tram does not enter its room; `e029-F9` Nobody drives with the doors open.

These name a form of another area, and touch this one: `e023-F38` a ship whose sea is a few named rooms: Five patches of sea; `e027-F40` arrival line for a room with a proper name: Arrives at the Alongside; `e031-F1` refuse arrival in a room, or going by the kind of the destination: You will not walk from street to street; `e021-F10` walk away from an enterable supporter: Standing on the white line; `e026-F32` moving everybody at each landfall: Where the story and the intent differ; `e029-F2` when the bus moves: The bell reacts when the bus moves.

## The confirmed failures the plan names

| | What fails | Today's way round |
|---|---|---|
| K27 | `when the Yard` in `select on the player's location` never matches | `when yard` |
| K48 | a room's `after the player entering` does not run when the player rides in, and the room is not described | `after going` in the player's own block, or a region's clause |
| K56 | `remove` on scenery in a region leaves it there | a state, and a clause that says it is gone |
| K59 | `out to outside` from a room aboard an open-water vehicle prints "The undefined can't go that way." | an exit to a named room |

None is a matter of wording. All four are left to mend.

## Questions for David

1. **Where a vehicle is, without `otherwise`.** Answered: every row has its `when` (R30).
2. **One direction, two places.** Answered: yes, each with its `while` (R31).
3. **Scenery in two regions.** Answered: yes (R32).
4. **When a vehicle arrives.** Answered: `when the ferry arrives at the Island` (R33).
