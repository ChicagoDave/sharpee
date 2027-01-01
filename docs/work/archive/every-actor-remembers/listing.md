# ADR-418's Chord listing against today's parser

Made 2026-12-28, session f2fa54, on branch `every-actor-remembers` at `b0104bbd4`, with the bundle built at 22:03. 47 small stories were run, each the first listing below with one form added, through `node dist/cli/sharpee.js --story <file> --seed 1 --exec "look/take slate"`.

**Status**: section 4 is the approved listing (2026-12-29). Sections 2 and 3 are the earlier design, kept as a record.

The earlier approval: approved by David, 2026-12-28, session f2fa54: "yes, approve the wording". The approval covers the full listing below and the forms of section 3 that it does not show.

## 1. The listing with every new line taken out

It compiles and plays with no diagnostic. Three things in ADR-418's own listing had to change first, because Chord does not have them:

- A `when … expires` block at the top level is removed grammar. The timer belongs to Ann (`define timer recovering for Ann`), and the block is in hers.
- So the slate says `start Ann's recovering`.
- Ann has `cognitive-profile clear-headed`. Under R1 a person whose memory changes needs a character block, because memory quality is part of the character model (D5).

The `TODO` texts are filled in so that the listing can be played. They are Claude's sample text for a test listing and belong to no story.

```
story
  title: The Cooper's Yard
  authors:
    Nobody
  id: coopers-yard
  story-version: 0.0.1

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
    start Ann's recovering
    phrase struck
  end after

create Hobb
  a person, proper
  pronouns he
  in the Yard
  cognitive-profile clear-headed

  The cooper.

create Ann
  a person, proper
  playable
  pronouns she
  starts in the Yard
  cognitive-profile clear-headed

  You.

  when recovering expires
    phrase cleared
  end when

define timer recovering for Ann
  ache
    Your head is clearing.
end timer

define action fetching
  grammar
    fetch the subject
  the subject must be visible
  phrase sent-for

define phrases en-US
  struck:
    The slate comes away in your hand and catches you on the brow.
  sent-for:
    You send for {the subject}.
  cleared:
    Your head clears.
  key-memory:
    A brass key, down in the cellar.

before the game starts
  change the player to Ann
end before
```

## 2. The full listing, as approved

Lines marked NEW do not compile today.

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
    start Ann's recovering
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
  cognitive-profile clear-headed
  remembers the brass key: key-memory            ## NEW: a memory from before the story

  You.

  when recovering expires
    mark recovery                                ## NEW
    change Ann's memory to lasting               ## NEW
    block Ann's memories from accident to recovery   ## NEW
    phrase cleared
  end when

define timer recovering for Ann
  ache
    Your head is clearing.
end timer

define action fetching
  grammar
    fetch the subject
  the subject must be remembered                 ## NEW: the fourth requirement word
  phrase sent-for

define phrases en-US
  struck:
    The slate comes away in your hand and catches you on the brow.
  sent-for:
    You send for {the subject}.
  cleared:
    Your head clears.

define phrasebook key-unseen
  key-memory:
    There is a brass key somewhere below.
end phrasebook

define phrasebook key-seen while the player has seen the brass key   ## NEW: `has seen`
  key-memory:
    A brass key with a worn bow, down in the cellar.
end phrasebook

before the game starts
  change the player to Ann
end before
```

What it should do when it is built:

1. Ann starts out remembering the brass key, which she has not seen. `remember key` prints "There is a brass key somewhere below."
2. `fetch key` works from the Yard, because Ann remembers the key.
3. She takes the slate. That turn is `accident`, and her memory reaches back 5 turns.
4. Two turns later the timer ends. That turn is `recovery`. Her memory is lasting again, and what she gained between the two is blocked.
5. She goes down and sees the key. `remember key` now prints the other text.

## 3. Each form

| Form | What the compiler says today | What the parser needs | Does it collide with a form there is? |
|---|---|---|---|
| `fading memory: <n> turns`, `fleeting memory: <n> turns` in the header | `parse.header-field` | A header line of its own. A header key is one word today. | none |
| the same two lines in a person's block | `parse.composition-trailing`, `analysis.trait-not-declared` | A person line, tried before composition. | none |
| `cognitive-profile <profile> with memory <value>`; `memory <value>` in `define profile` | parses; `analysis.unknown-dimension` | Nothing in the parser. The dimension joins the manifest (Phase 2). | none |
| `remembers <subject>[, <how>][, <mood>][, lasting][: <key>]` | `analysis.trait-not-declared`; with a key, `parse.composition-trailing` too | A person line, tried before composition. | Read as a trait today, as are the comma words. |
| `witnessing off` | `analysis.trait-not-declared` | A person line, tried before composition. | none |
| `make <person> remember <subject>[, <mood>][, lasting][: <key>]` | `parse.make-verb` | A fourth verb after the actor, beside `wear`, `take off` and `know`. A key after `:` is new to this statement. | none |
| `change <person>'s memory to <value>` | `analysis.unknown-entity` (`Ann's memory`), `analysis.undeclared-state` | A form tried before `change <name> to <state>`. | **Yes.** The existing form takes it. |
| `change <person>'s <value> memory to <n> turns` | `parse.change-state` | The same. | **Yes**, the same form. |
| `change <person>'s feeling about <thing> to <mood>` | `analysis.unknown-entity`, `analysis.undeclared-state` | The same. It stands beside `change feeling toward <name> to <disposition>`, which is a different thing (D13). | **Yes**, the same form. |
| `change <person>'s witnessing to on`, `to off` | `analysis.unknown-entity` | The same. | **Yes**, the same form. |
| `block`, `unblock`, `erase` `<person>'s memory of <thing>` | `parse.unknown-statement` | Three statements. | none |
| the same three with `<person>'s memories [<span>]` | `parse.unknown-statement` | The span words `from … to`, `since`, `before`, `during`. | none |
| `mark <name>` | `parse.unknown-statement` | A statement. | none |
| `<person> remembers <thing>`, and with `as <mood>` | `parse.predicate`; the whole condition is read as a name | `remembers` joins the predicate words and the words that end a noun phrase. `as` ends the thing's name here. | **Yes.** The subject takes the whole condition until `remembers` ends it. |
| `<person> has seen <thing>`, and `heard`, `smelled`, `touched`, `examined` | `analysis.unknown-entity` (`seen the brass key`) | Tried before `has <name>`, when one of the five words comes next. | **Yes.** `has <name>` takes it. |
| `define phrasebook <name> while the player has seen <thing>` | `analysis.unknown-entity` | Nothing more: it is the condition above. | the same |
| `the <slot> must be remembered` | `analysis.unknown-requirement` | The word joins the one table both sides read, with a gate base and a slot level (R10). | none |

**Two new forms take words an existing form reads now**: every `change <person>'s …` and every `has <sense word>`. No story that compiles today changes its meaning by it, unless it has an entity whose name starts with `seen`, `heard`, `smelled`, `touched` or `examined`, or one named like `Ann's memory`. No `.story` or `.chord` file in the repository creates one (searched 2026-12-28).

**Saying that someone does not remember needs no new form.** Chord negates any condition with `not` in front: `not Hobb knows the accident` compiles and plays today, and `Hobb does not know …` is refused. So it is `not Hobb remembers the brass key` and `not the player has seen the brass key`.

**`emit slate-fell`, which D14 builds on, compiles and plays today.**

## 4. The smaller listing, as approved 2026-12-29

This is the listing for ADR-418's Amendment 1. It replaces sections 2 and 3. (David, session c44aec: "yes, approve Amendment 1 and the listing".) Lines marked NEW do not compile today. With all of them taken out and `fetch` asking for `visible`, the listing compiles and plays with no diagnostic on the bundle in `dist/cli/`.

```
story
  title: The Cooper's Yard
  authors:
    Nobody
  id: coopers-yard
  story-version: 0.0.1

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

  on the player remembering                      ## NEW
    phrase key-unseen when not the player has seen the brass key   ## NEW
    phrase key-seen when the player has seen the brass key         ## NEW
  end on                                         ## NEW

create the loose slate
  a thing, singular
  in the Yard

  A slate that has slipped from the roof.

  after the player taking
    make Ann stop remembering                    ## NEW
    start Ann's recovering
    phrase struck
  end after

create Hobb
  a person, proper
  pronouns he
  in the Yard
  remembers for 12 turns                         ## NEW

  The cooper.

create Ann
  a person, proper
  playable
  pronouns she
  starts in the Yard
  remembers the brass key                        ## NEW

  You.

  when recovering expires
    make Ann start remembering                   ## NEW
    phrase cleared
  end when

define timer recovering for Ann
  ache
    Your head is clearing.
end timer

define action fetching
  grammar
    fetch the subject
  the subject must be remembered                 ## NEW
  phrase sent-for

define phrases en-US
  struck:
    The slate comes away in your hand and catches you on the brow.
  sent-for:
    You send for {the subject}.
  cleared:
    Your head clears.
  key-unseen:
    There is a brass key somewhere below.
  key-seen:
    A brass key with a worn bow, down in the cellar.

before the game starts
  change the player to Ann
end before
```

What it should do when it is built:

1. `remember key` prints "There is a brass key somewhere below." Ann was given the memory and has not seen the key.
2. `fetch key` works from the Yard, because she remembers it.
3. She takes the slate, and nothing new goes into her memory until the timer ends.
4. She goes down and sees the key. `remember key` now prints the other text.
5. Hobb forgets a thing 12 turns after he last perceived it. Ann's memory is lasting, because nothing says otherwise.

| Form | What the compiler says today | Does it collide with a form there is? |
|---|---|---|
| `remembers for <n> turns` line | `parse.composition-trailing`, `analysis.trait-not-declared` | none, when tried before composition. `for` is read before a name |
| `remembers <subject>` line | `analysis.trait-not-declared` | none, when tried before composition |
| the five `make` statements | `parse.make-verb` | none. `everything` and `for` are read before a name |
| `<person> remembers <subject>` | `parse.predicate`, `analysis.unknown-entity` | The subject's name has to end at `remembers`. |
| `<person> has seen`, `has examined` | `analysis.unknown-entity` | **Yes.** `has <name>` takes it, so these are tried first. |
| `must be remembered` | `analysis.unknown-requirement` | none |

`on the player remembering` needs no new syntax, only the standard action.
