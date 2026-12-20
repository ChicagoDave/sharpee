# Language phase: what the reader reported in text this plan did not write

This is step 6 of Phase 12 of `docs/work/update-all-docs/plan.md`. The
`language-verification` agent read 117 site and repository files twice on
2026-12-19 (session d61a3a). Every sentence below stands in a line that is
older than the commit that added the plan (`db68ceee1`), checked with
`git blame`. None was changed. The list is for David, who decides whether any
of it is worth a plan of its own.

84 sentences in 52 files. "R1" and "R2" say which reading reported the
sentence. Paths are under `website/src/app/` unless they begin with `docs/`.

## The repository's documents

| File and line | Pattern | Sentence | Reading |
|---|---|---|---|
| `docs/work/chord-primer/CHORD-PRIMER.md:31` | The aphorism closer | "A gap is a finding." | R1, R2 |
| `docs/work/chord-primer/CHORD-PRIMER.md:38` | The colon reveal; announced profundity | "## 1. The one rule that shapes everything: ownership" | R1, R2 |
| `docs/work/chord-primer/CHORD-PRIMER.md:644` | Personified abstractions | "A timer names its turns and never sees a number." | R2 |

## The Chord Ava pages

| File and line | Pattern | Sentence | Reading |
|---|---|---|---|
| `chord-writer/content.mdx:11` | Announced profundity | "That is the whole list." | R1, R2 |
| `chord-writer/content.mdx:14` | The aphorism closer; personified abstractions | "Building works on a machine that has never seen a terminal." | R1, R2 |
| `chord-writer/publishing/content.mdx:19` | The aphorism closer | "Build is a loop step you hit all day. Publishing is something you decide to do." | R1, R2 |
| `chord-writer/publishing/content.mdx:48` | The aphorism closer | "Publishing your source is a choice you make, not a default you have to notice." | R1, R2 |

## The Chord landing page, cookbook and getting started

| File and line | Pattern | Sentence | Reading |
|---|---|---|---|
| `chord/content.mdx:67` | Announced profundity | "## "Modeling language" is the important part" | R1, R2 |
| `chord/content.mdx:74` | Personified abstractions | "That constraint is what buys the checking." | R2 |
| `chord/content.mdx:81` | Announced profundity | "The trade is real and worth stating plainly:" | R1, R2 |
| `chord/content.mdx:107` | The aphorism closer | "No terminal required." | R1, R2 |
| `chord/cookbook/content.mdx:53` | The aphorism closer | "That is the drift protection." | R1, R2 |
| `chord/cookbook/devices-and-tools/turning/content.mdx:1` | Personified abstractions | "the platform refuses to invent what turning *means*" | R2 |
| `chord/getting-started/compose-and-run/content.mdx:138` | The aphorism closer | "A story that composes gate-clean loads." | R1, R2 |
| `chord/getting-started/first-story/content.mdx:109` | Staccato negation | "No quotes, no keywords; prose is a first-class part of the language." | R1, R2 |
| `chord/getting-started/first-story/content.mdx:112` | The aphorism closer | "There are no braces and no statement terminators; the layout is the structure." | R1, R2 |
| `chord/getting-started/install/content.mdx:6` | The one-line mic-drop paragraph | "Everything you need arrives with one command-line tool." | R2 |

## The Chord guide

| File and line | Pattern | Sentence | Reading |
|---|---|---|---|
| `chord/guide/behavior/on-and-after/content.mdx:25` | Personified abstractions | "If a reaction wants to stop something, it is not a reaction; move it to `on`." | R1 |
| `chord/guide/flow/timers/content.mdx:41` | Personified abstractions | "A timer knows nothing but turns." | R1, R2 |
| `chord/guide/tooling/migrating-from-removed-constructs/content.mdx:80` | The aphorism closer | "The removed `if` had all three jobs; Chord gives each its own, clearer form." | R2 |
| `chord/guide/vocabulary/comments/content.mdx:13` | Staccato negation | "There is no block-comment form and no end-of-line comment: one form, whole lines only." | R2 |
| `chord/guide/vocabulary/use/content.mdx:147` | The aphorism closer | "The Sargasso's unwritten edges are weather for her; the written one is ice." | R1, R2 |
| `chord/guide/world/exits-and-blocked-exits/content.mdx:87` | The colon reveal | "The mine proper: timber, damp, and silence." | R2 |
| `chord/guide/world/expanses/content.mdx:77` | Fragment triplets | "A skiff: one seat, one console, a hull you can see through." | R2 |
| `chord/guide/world/expanses/content.mdx:163` | The aphorism closer | "A voyage of a hundred turns is as eventful as the author makes it." | R1, R2 |
| `chord/guide/world/kinds-traits-and-settings/content.mdx:210` | The colon reveal | "The blank line matters: composition lines come before the first blank line in the block, and prose comes after it." | R1 |
| `chord/guide/world/people/content.mdx:10` | The colon reveal (R1); announced profundity (R2) | "Absent means absent: without the line, a person renders by number ("it"/"they"); nothing is inferred from a name." | R1, R2 |
| `chord/guide/world/per-entity-phrase-overrides/content.mdx:1` | Personified abstractions | "When a trait or the platform speaks for an entity, the entity can talk back in its own voice." | R1, R2 |
| `chord/guide/world/starting-state/content.mdx:1` | Personified abstractions | "A stateful trait opens for business in its default state" | R1, R2 |
| `chord/guide/world/starting-state/content.mdx:26` | The aphorism closer | "`starts in` names where something begins; `starts <state>` names how." | R1, R2 |
| `chord/guide/world/states/content.mdx:23` | Personified abstractions | "the compiler holds you to it" | R1 |
| `chord/guide/world/the-story-header/content.mdx:3` | Personified abstractions | "an unknown one is an error rather than a fact that quietly rides along" | R1, R2 |
| `chord/guide/world/the-story-header/content.mdx:174` | The aphorism closer | "There is nothing here to maintain, and nothing to fix." | R1, R2 |
| `chord/guide/world/the-story-header/content.mdx:176` | Announced profundity | "Two things worth knowing." | R1, R2 |
| `chord/guide/world/the-story-header/content.mdx:177` | Personified abstractions | "a clone without it is a story that has lost its name." | R2 |
| `chord/guide/world/vehicles/content.mdx:6` | The aphorism closer | "Nothing about a vehicle is implied by its type." | R2 |

## The stdlib pages

| File and line | Pattern | Sentence | Reading |
|---|---|---|---|
| `chord/stdlib/content.mdx:17` | Personified abstractions | "the platform notes that remain are honest gaps." | R1 |
| `chord/stdlib/content.mdx:73` | Personified abstractions | "Standard actions never speak English" | R1 |
| `chord/stdlib/containers/locking-and-unlocking/content.mdx:12` | The colon reveal (R1); announced profundity | "One quirk worth knowing: on a *keyless* lock a named object is neither required nor checked" | R1, R2 |
| `chord/stdlib/containers/opening-and-closing/content.mdx:95` | The colon reveal | "Three seams and the chain in one scene:" | R1 |
| `chord/stdlib/devices/switching-on-and-off/content.mdx:93` | The colon reveal | "Four seams in one scene:" | R1 |
| `chord/stdlib/devices/switching-on-and-off/content.mdx:113` | The colon reveal | "One subtlety: `is lit` reads the stored flag strictly" | R1 |
| `chord/stdlib/manipulation/cutting-and-digging/content.mdx:1` | The colon reveal | "Two tool verbs with one design (ADR-230 D3c): the platform action gates eligibility and validates the tool; the *outcome* belongs to the entity." | R1 |
| `chord/stdlib/manipulation/lowering-and-raising/content.mdx:6` | The aphorism closer | "Never expect a default here; there is none." | R1, R2 |
| `chord/stdlib/manipulation/lowering-and-raising/content.mdx:109` | Personified abstractions | "TURN left this family on its own terms" | R1, R2 |
| `chord/stdlib/manipulation/pushing-pulling-touching/content.mdx:19` | The aphorism closer | "The trait carries no fields: the thing says it can be pushed, the way says whether a push moves it." | R1, R2 |
| `chord/stdlib/manipulation/putting-and-inserting/content.mdx:107` | The colon reveal | "The delegation in one scene:" | R1 |
| `chord/stdlib/manipulation/removing/content.mdx:80` | The aphorism closer | "naming the source dodges nothing." | R1, R2 |
| `chord/stdlib/manipulation/taking-and-dropping/content.mdx:78` | The colon reveal | "Three seams in one scene:" | R1 |
| `chord/stdlib/movement/climbing/content.mdx:76` | Announced profundity | "There are two honest footnotes." | R1, R2 |
| `chord/stdlib/movement/entering-and-exiting/content.mdx:80` | Personified abstractions | "One trait draws the line (the mangle turns you away, the chest lets you in)" | R1, R2 |
| `chord/stdlib/movement/entering-and-exiting/content.mdx:82` | Faux-casual pivots | "(revealing, honestly, yourself)" | R1 |
| `chord/stdlib/npcs/attacking-and-combat/content.mdx:87` | Personified abstractions | "One `use` line buys the whole combat layer: `combatant` and `weapon` compose with typed fields, and the attack resolves through real dice." | R2 |
| `chord/stdlib/npcs/eating-and-drinking/content.mdx:124` | Personified abstractions | "The biscuit is a story that wants something else." | R2 |
| `chord/stdlib/npcs/eating-and-drinking/content.mdx:132` | The colon reveal | "One thing to plan for: once a thing has been eaten or drunk away it no longer exists, and a later rule that names it fails." | R1 |
| `chord/stdlib/npcs/hiding/content.mdx:71` | The colon reveal | "Two spots, two seams: the hamper's `on the player hiding` guard refuses with its own phrase, …" | R1 |
| `chord/stdlib/npcs/hiding/content.mdx:86` | Announced profundity | "Three more honest flags remain." | R1, R2 |
| `chord/stdlib/npcs/talking-asking-telling/content.mdx:5` | Personified abstractions | "A bare person answers `no_response`, which is honest: talk is shallow by design." | R1 |
| `chord/stdlib/npcs/talking-asking-telling/content.mdx:105` | The colon reveal | "The whole dispatch order in one scene: `not_actor` for a non-person, …" | R1 |
| `chord/stdlib/npcs/talking-asking-telling/content.mdx:106` | Personified abstractions | "the honest `no_response` on bare talk" | R1 |
| `chord/stdlib/plugins/npc-and-state-machine-plugins/content.mdx:180` | The colon reveal | "Two trigger kinds in two turns: the action trigger fires the turn the capstan turns …" | R1 |
| `chord/stdlib/plugins/npc-and-state-machine-plugins/content.mdx:186` | Announced profundity | "It is worth being precise that **Chord's `states:`/`change`/`select on` still do not use it.**" | R1 |
| `chord/stdlib/plugins/scheduler/content.mdx:194` | The colon reveal | "Three daemons, one gate: on the Jetty only the story-global tide speaks; …" | R1 |
| `chord/stdlib/senses/listening-and-smelling/content.mdx:66` | Personified abstractions | "where no clause answers, the platform's own misses are honest rather than errors." | R1 |
| `chord/stdlib/traits/structural-traits/content.mdx:66` | The colon reveal | "One word each way: `proper` (person-only) renders Tobias bare-named in the room listing …" | R1 |
| `chord/stdlib/traits/structural-traits/content.mdx:172` | Announced profundity; the colon reveal (R1) | "One honest gap: the trait's ambient-sound/smell fields are declared but nothing reads them yet (dormant)." | R1, R2 |
| `chord/stdlib/wearing/wearing-and-taking-off/content.mdx:14` | Faux-casual pivots | "(Yes, bare `remove X` means undressing, which is why take-from-container needed its own action.)" | R1, R2 |
| `chord/stdlib/wearing/wearing-and-taking-off/content.mdx:93` | The colon reveal | "Three seams in one scene: `wears` starts the player dressed in the tunic, …" | R1 |

## The Fernhill tutorial

| File and line | Pattern | Sentence | Reading |
|---|---|---|---|
| `learn/fernhill/browser/content.mdx:1` | Personified abstractions | "This chapter is the layer that only the browser can hear and see, and the discipline that keeps text players whole." | R2 |
| `learn/fernhill/browser/content.mdx:9` | The aphorism closer | "A text client reads every gate as false, so nothing breaks, nothing leaks, and nobody gets a lesser story: they get the story." | R1, R2 |
| `learn/fernhill/browser/content.mdx:157` | The aphorism closer | "Test the degradation in the text run; trust the browser only after you've seen it." | R1, R2 |
| `learn/fernhill/browser/content.mdx:164` | The aphorism closer | "All of it is fact." | R1, R2 |
| `learn/fernhill/endings/content.mdx:20` | Personified abstractions | "The `, once` modifier keeps repeats honest." | R1 |
| `learn/fernhill/endings/content.mdx:60` | Personified abstractions | "The cold finds you the moment you step out, and means it." | R1 |
| `learn/fernhill/endings/content.mdx:68` | Personified abstractions | "The dark keeps its own time." | R1 |
| `learn/fernhill/things/content.mdx:89` | Faux-casual pivots | "The half-burned letter, incidentally, is a red herring: it points to the bank, and it is wrong." | R1 |
| `learn/fernhill/time/content.mdx:19` | Personified abstractions | "Note the story-state flip at turn 14: header `states:` plus `change the story to …` is how the world knows what hour it is." | R1, R2 |
| `learn/fernhill/time/content.mdx:50` | The aphorism closer | "Both branches are real: the game will kill you." | R1, R2 |
| `learn/fernhill/time/content.mdx:73` | Fragment triplets | "The brass plate says FILL. PRIME. LIGHT, and the machine enforces it." | R1 |
| `learn/fernhill/time/content.mdx:118` | Personified abstractions | "Out-of-order attempts get their own voices, authored as refusals on the entities themselves" | R1 |
| `learn/fernhill/world/content.mdx:71` | The aphorism closer | "There is nothing else to wire: darkness is a fact about the room, and light is a fact about the lamp." | R1, R2 |

## The home page and the platform pages

| File and line | Pattern | Sentence | Reading |
|---|---|---|---|
| `page.tsx:32` | The colon reveal | "a TypeScript platform you can also author against directly — one engine, two surfaces." | R1 |
| `sharpee/actions-and-traits/content.mdx:65` | The colon reveal | "It is written for exactly two readers: you, and the AI assistant sitting next to you." | R1, R2 |
| `sharpee/content.mdx:34` | Announced profundity | "Not a single string." | R1, R2 |
