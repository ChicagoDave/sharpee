# 5.5.0 - Chord 4.0: every `create` block names its kind, vehicles, locked claims, and a rebuilt parser

**Status**: PUBLISHED
**Published**: 2026-10-27
**Chord language**: 4.0.0
**Traces to**: ADR-355 · ADR-356 · ADR-357 · ADR-359 · ADR-360 · ADR-361 · ADR-362 · ADR-365 · ADR-366 · ADR-367 · ADR-368 · ADR-369 · ADR-370 · ADR-371 · ADR-372 · ADR-373 · ADR-374 · ADR-375 · ADR-376 · ADR-377 · ADR-378 · ADR-379 · ADR-380 · ADR-382 · ADR-383 · ADR-384 · ADR-385 · ADR-386 · ADR-387 · [#633](https://github.com/ChicagoDave/sharpee/pull/633) · [#549](https://github.com/ChicagoDave/sharpee/issues/549) · [#507](https://github.com/ChicagoDave/sharpee/issues/507) · [#560](https://github.com/ChicagoDave/sharpee/issues/560) · [#570](https://github.com/ChicagoDave/sharpee/issues/570)

## What shipped

Chord moves to 4.0.0, its first major version since 3.0.0, and the platform under it to 5.5.0.
Three changes make it a major version, and an author meets them first. Every `create` block names
its kind, and the kind comes first in the block (`a thing`, `a room`, `a container, openable`). The
three "hatch" forms that let a story call TypeScript are removed. And a region lists its rooms,
where rooms used to be nested inside it. The language also gains a vehicle kind with six ways of
moving, with sailing and open-field expanses as extensions built on it. It gains passages named by
a command and exits that exist while a condition holds. It gains backdrops, night vision and
listeners, and things that are attached, breakable or lit. It gains clauses with two nouns and
clauses for conversation. A dozen standard verbs that had no action behind them, such as jump,
kiss, wave and empty, now work, and print a stock line that a story's clause can replace.
State machines are part of the core language. A test tree can lock a state it has reached as a
claim, and the lock proposes the claim's necessary set from the line that reached the state. Under
all of this, the English parser was reviewed from end to end and rebuilt in seven steps. It now
tries the different places each slot of a command could begin and end, and ranks the readings by
the nouns they find. Every slot declares its seat. Rules are no longer ranked by a confidence
number. One noun matcher decides which thing a phrase means, wherever that is asked. Every English
word the parser used to hold is now in the language package, in one place, and each parser
instance keeps its own state.

## Details

- **Every `create` block names its kind, and the kind comes first** (ADR-359). `thing` is a kind.
  A block with no kind reports `analysis.missing-kind-noun`, and a kind written after a trait
  reports `analysis.kind-not-first`. The one-line form `create the Potting Shed, a room` is
  allowed.
- **Hatches are removed** (ADR-361). `define text … from`, `define action … from` and
  `define chain … from` are parse errors, each with a suggested fix. Every Chord story now
  compiles to IR alone.
- **A region lists its rooms** (ADR-360). A `rooms` group, and an `in` line on a room, replace
  `containing` and nesting. A region no longer adds a part to the location heading. A region's
  room group can have an exit table.
- **Shorter forms for blocks** (ADR-362): `create <name>, <composition>` on one line, and the
  `exits:` and `exits, one-way:` lines.
- **A vehicle is a kind, and each vehicle has a movement model** (ADR-366): line, streets, flight,
  compass, open or none. With it come `admits`, `to outside`, boarding, and the statements and
  conditions for driving. The conveyances in UPPS are now vehicles. **Sailing** (ADR-375,
  `use sailing`: bearings in degrees, the naval commands, wind and sails) and **expanses**
  (ADR-376, `use expanses`: open movement on coordinates, landmarks, drift, edges,
  `start <vehicle> heading <direction>`) are extensions built on it.
- **State machines are part of the core language** (ADR-377). `define machine` needs no `use`
  line. Writing `use state-machines` is a compile error, and the message says the line is no
  longer needed.
- **Passages and hidden exits** (ADR-378, ADR-380). A passage is a block with its own grammar
  (`passage to <room> … end passage`, with `while`, `blocked` and `deadly` lines). An exit can
  exist only while a condition holds. `admits` can be written on a way. A thing's own `pushing`
  block moves it between rooms. A flight's trip time is its `pace:`. A pattern can hold `[the]`.
- **A rule about the whole world is kept in one place** (ADR-379). Whether a way can be taken and
  whether something can be seen are each decided by one piece of code, and it gives the same
  answer for the walking player, a vehicle, a pushed thing and an NPC.
- **A clause head can list several gerunds** (ADR-368): `on the player taking, touching`.
- **Containers** (ADR-369): `transparent` is new, capacity is written `holds <n>` and no other
  way, and `in` and `out` are exit directions.
- **More standard verbs** (ADR-370): kissing, waving, jumping, saying yes, no and sorry, looking
  under, and emptying. Each prints a standard line until a story's own clause replaces it.
- **Words for the thing an action is done to** (ADR-371). For lowering and raising, the body of
  the thing's clause is what the action does. `flammable [with the <tool>]` says whether a thing
  can be burned, and with what. `settable` turns a thing's reversible states into a dial, and a
  `setting` clause head takes `to <value>`.
- **Clauses with two nouns, and clauses for conversation** (ADR-372). A clause head can name the
  second noun (`on the player throwing at the sorting machine`). `ask <person> for <thing>` is a
  request. A readable thing can have `define topics` and answers `consult`. `costs <n> <currency>`
  gives a thing a price, and buying checks it.
- **Physical states the platform enforces** (ADR-373): `attached to` and `detachable`;
  `breakable`, `fragile`, `starts broken`, `broken` as a state, and `after the player breaking`.
  Tying is a standard action.
- **Scope and senses** (ADR-374). A backdrop is one scenery thing that is in many rooms.
  `night-vision`, `can see` and `can reach` use the platform's own rules for sight and reach.
  Sound gains `listener`, `after hearing the <sound>`, and `define sound` without a file. Lamps
  gain `light`, `put out`, `light-source with`, `starts lit` and `powered by`. `dark` cannot be
  used as a state name except on a room. A condition about the client on `play sound` is refused,
  so the sound always happens in the world.
- **A state that a test line reaches can be locked as a claim** (ADR-367).
  `sharpee claim <line> "<fact>"` proposes the claim's necessary set from the line that was
  played, leaves out what cannot affect the fact, writes the claim and pins the card. When a
  locked claim breaks, its card fails, and the failure is reported in the claim's own words.
  **A claim with a necessary set** (ADR-365) limits the explorer to the path that reaches it, and
  a claim's `needs` is checked against what can affect its condition
  (`analysis.claim-inert-needs`).
- **The test tree is stored as a folder of files** (ADR-355): `<story>.tests/`, with a manifest
  and card ids that do not change. A tree that is not in canonical form is refused. **Derived
  rule tests** (ADR-356): `arrange()`; END STATE cards check endings; `sharpee test` reports
  branches, endings and rooms; and the derived runner reaches every noun a command names (#549).
  The IDE's Testing tab keeps results that are out of date and no longer drops them, names the
  cause of each failed card, and steps through failures one at a time (ADR-357).
- **The parser review** (ADR-382 to ADR-387), in seven steps.
  A grammar rule is passed from Chord to the matcher as structured parts, not as text to be split
  again, and `→` cardinality is refused until it is implemented (382).
  Every slot declares its seat, so `hand the recipient the item` and
  `give the item to the recipient` put each noun in the same seat, and a missing object is asked
  for by its seat (383).
  Rules are ranked by how specific their literal words are, then by tier, then by the order they
  were defined. Confidence is removed (384).
  One noun matcher is used by the check at parse time, by the validator and by the expansion of
  lists. Articles and determiners are separated once. A pronoun is a whole item. When the
  parse-time check fails, the message names the phrase and the reason (385).
  The parser tries the different places each slot could begin and end, and ranks the readings by
  their nouns, so `give the old man the sword`, `put jack in the box in chest` and
  `take salt and pepper shaker` are read correctly. `and` and a comma can be read as a list, and
  `unlock door with` asks for the key (386).
  Each language has one table of words. It holds the articles, determiners, self words, list
  separators, manner adverbs, directions and number words. A possessive is read by person
  (`your lantern` is the player's own in the second-person voice). The sentences printed when a
  parse fails belong to the language. A parser instance has its own vocabulary and pronoun
  context, so two parsers in one process share nothing (387).
- **Not in this release**: ADR-381 (connectors replace attachment) is accepted, but the change
  has not been made. `attached to`, `detachable` and the tying actions are still as ADR-373
  describes them above.
- **Smaller platform fixes**: one function works out the location heading for the room's prose
  and for the status line (ADR-349); a chapter's title is printed before the room (ADR-330 D4);
  the repokit bundle resolves `@sharpee/*` through exports maps (#542); a pin's verdict names
  entities by their display names (#533); `X.location = offstage` is true for an entity that is
  in no place (#548); and the platform fixes from the Secret Letter port are included (#543).

## Upgrading

Breaking for stories, each with a diagnostic that names the fix:

- A `create` block without a kind, or with a trait before the kind, stops compiling (ADR-359).
  Add `a thing` (or the kind) as the first line under the name.
- `define text|action|chain … from "<module>"` stops compiling (ADR-361). Write the text as a
  `define phrase` with a strategy, and the action as a `define action` block.
- `containing` and nested regions stop compiling (ADR-360). A region's `rooms` group lists its
  rooms, and a room's membership is `in <region>`.
- `use state-machines` is an error (ADR-377). Remove the line. `define machine` is part of the
  core language.
- A vehicle's `passage:` line becomes a `passage … end passage` block (ADR-380), and a flight's
  time is `pace:`.
- `with max items N` and `with max weight N` are removed (ADR-369). Write `holds <n>`.

Breaking for TypeScript code that uses the platform packages:

- `IParseError` loses `message` and gains `params`. The engine renders a parse failure through
  the language provider (ADR-387 D3).
- The `vocabularyRegistry` singleton, `setPronounContextManager` / `getPronounContextManager`,
  the engine's `VocabularyManager`, `updateEntityVocabulary` and `updateScopeVocabulary`, and
  stdlib's `parser` re-export are removed (ADR-387 D4). A parser has its own registry and pronoun
  context. Import `Parser`, `ParserFactory` and `Token` from `@sharpee/if-domain`.
- `ParserLanguageProvider` gains `getListSeparators`, `getMannerAdverbs`, `parseCardinal` and
  `getOrdinalNumbers`. `getDeterminers` returns each determiner with its possessive person.
  `LanguageProvider.getNarrativePerson` and `getLanguageWords` are required (ADR-387 D1, D2). A
  provider that lacks a getter fails to compile, and nothing falls back to English.
- `WorldModel.setLanguageWords` must be called before a name is derived. `installStory` does it.
  A test that builds a bare `WorldModel` adds the line (ADR-387 D2).
- `GrammarMatch.confidence`, `experimentalConfidence` and `minConfidence` are removed (ADR-384).
  `GrammarBuilder.rule(spec)` takes structured parts (ADR-382). Every entity slot carries a `seat`
  (ADR-383).
