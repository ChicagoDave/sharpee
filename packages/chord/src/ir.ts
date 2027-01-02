/**
 * ir.ts — the Story IR wire types (`story language 10`).
 *
 * Purpose: the versioned, JSON-serializable product of Chord compilation
 * (ADR-210: the IR is the product). Everything is resolved — entity
 * references are canonical IDs, phrase keys are validated, event headers
 * are segmented — but statements remain trees: the loader performs the
 * four-phase partition (§5.4) at bind time. Nodes carry source spans for
 * error reporting and IDE tooling.
 *
 * Public interface: StoryIR and every IR* type; IR_FORMAT; the wire's two
 * reserved spellings, PASSAGE_KEY_PREFIX (with passageKeyOfForm) and
 * ADMITS_PUSHING.
 * Owner context: @sharpee/chord owns this schema (ADR-210 Interface
 * Contract 1, owner-confirmed 2026-07-10); @sharpee/ide-protocol re-exports
 * it. Invariant: pure data — JSON.parse(JSON.stringify(ir)) is identity.
 */
import type { ScopeRequirementWord } from './catalog.js';
import type { Remembering } from './memory-words.js';
import type { Span } from './span.js';

/**
 * Format stamp of this IR schema. Consumers refuse unknown formats.
 * `story language 3` (ADR-327, 2026-08-26): `IROnClause.actor` is a new
 * required field and the owner-is-object binding is spelled `object`.
 * `story language 5` (ADR-359 D1, 2026-10-05): a plain object records the
 * kind `thing` in `kinds`; a loader that predates it refuses the format
 * instead of failing inside its kind switch.
 * `story language 6` (ADR-388 D2, D4, 2026-10-29): every `on`/`after`
 * clause and every `select-strategy` carries a head-derived id, and the
 * story carries its identity manifest and stamp in `identity`; a loader
 * refuses IR without them rather than keying a save by position.
 * `story language 7` (ADR-405, 2026-11-19): the story carries its
 * story-event vocabulary in `storyEvents`; a loader refuses IR without it
 * rather than letting a story event print as prose.
 * `story language 8` (ADR-415, 2026-12-17): the phrase table records every
 * use of a phrase name in `phrases.uses`; a loader splices a description's
 * markers from it and refuses IR without it.
 * `story language 9` (ADR-421, 2026-12-25): a goal's `say` step holds a list
 * of entries in `phrases` where it held one `phraseKey`, and every
 * initiative row has an `id`; a loader reading the older step would say
 * nothing.
 * `story language 10` (ADR-423, 2027-01-01): one clause answers for each act
 * in a block, an action holds clauses of its own, a topic row has a
 * `condition`, and the `must` and `refuse when` statements are gone; a
 * loader reading the older form would run every clause. An action's
 * `refusals` and `otherwise` are its `defaultResponses`.
 */
export const IR_FORMAT = 'story language 10';

/**
 * The key prefix a passage exit carries in `IRExit.direction` (ADR-378 D1):
 * `passage:<first form, hyphenated>`. World-model reads the same key with its
 * own `PASSAGE_KEY_PREFIX`; Chord depends on no platform package, so a
 * story-loader test pins the two equal.
 */
export const PASSAGE_KEY_PREFIX = 'passage:';

/**
 * The passage key one written form names: lowercased, words hyphenated.
 * @param form the words as written
 * @returns the key, `passage:<words-hyphenated>`
 */
export function passageKeyOfForm(form: string): string {
  return `${PASSAGE_KEY_PREFIX}${form.toLowerCase().split(' ').join('-')}`;
}

/** The class word an IR `admits` list carries beside entity ids for a pushed thing (ADR-378 D6). */
export const ADMITS_PUSHING = 'pushing';

/**
 * The identity manifest (ADR-388 D4): what a save can hold a key for, and
 * the structural facts a restore reconciler needs to add what a later edit
 * declared. Every family whose order carries no meaning is sorted by its
 * identity; `chapters`, each timer's `turns` and each landing's `rooms`
 * keep declaration order, which is their meaning. Names and structure only
 * — no spans, no prose — so a prose edit leaves `stamp` unchanged.
 */
export interface IRIdentity {
  /** SHA-256, hex, over the JSON of every other field in this order. */
  stamp: string;
  /** Every entity: its id, first kind, its state groups by name and words, and start place (null = offstage). */
  entities: { id: string; kind: string; stateGroups: { name: string | null; states: string[] }[]; startsIn: string | null }[];
  /** Every resolved exit; `destination` is a room id or `outside` (ADR-366 D7). */
  exits: { room: string; direction: string; destination: string }[];
  /** Every `on`/`after` clause id (D2), with its `, once`; a trait's clause once, under its `trait.` prefix. */
  clauses: { id: string; once: boolean }[];
  /** Every `select-strategy` id (D2), under every root. */
  selects: string[];
  /** Chapter names in declaration order (ADR-330). */
  chapters: string[];
  /** Each timer's `qualified` key with its named turns in order (ADR-325 D3a). */
  timers: { qualified: string; turns: string[] }[];
  /** Each region with a landing, with its IR room list in order (ADR-325 D5). */
  landings: { region: string; rooms: string[] }[];
  /** Each declared counter: story-global with `owner` null, per-entity with the entity's id (ADR-264). */
  counters: { name: string; owner: string | null }[];
}

/**
 * One routine of a story's opening (ADR-404 decision 6), spelled as the
 * engine's `Story.opening` spells it, so the loader hands the list over
 * unchanged.
 */
export type IROpeningRoutine = 'show-prologue' | 'show-banner' | 'do-first-look';

/** Root of a compiled story. */
export interface StoryIR {
  format: typeof IR_FORMAT;
  /**
   * The Chord LANGUAGE version that compiled this story (ADR-257 D3, semver
   * from `CHORD_LANGUAGE_VERSION`) — a top-level, additive marker beside
   * `format`. Informational only: `format` is the loader's hard wire gate;
   * consumers may read `languageVersion` for tooling/diagnostics but the loader
   * never warns or refuses on it.
   */
  languageVersion: string;
  /**
   * The story's identity manifest and content stamp (ADR-388 D4): every
   * identity the runtime can persist a key under, and one hash over them.
   * A save records the stamp; a restore whose stamp differs reconciles the
   * save against this manifest (D5). Emitted by the analyzer's last pass,
   * never derived at load — the loader refuses IR without it.
   */
  identity: IRIdentity;
  meta: IRMeta;
  /**
   * Present exactly when the source carried a `grammar` header (ADR-269 D8):
   * the file is a grammar file — `define action` grammar surfaces only,
   * analyzer-gated. Consumers (the standard-grammar build step) read this to
   * switch on grammar-file handling (D10 id derivation); the story loader
   * never sets or reads it. Additive and optional — absent on every story.
   */
  grammarFile?: { name: string };
  /**
   * `extend action <name>` blocks (ADR-270 D2) — story-scoped grammar lines
   * added to an existing action. Target resolution (story-first, else the
   * stdlib id set) and emission are the loader's. Additive and optional —
   * absent when the story declares none.
   */
  grammarExtensions?: IRGrammarExtension[];
  /**
   * `remove from action <name>` blocks (ADR-270 D3) — standard-grammar
   * shapes removed at load via the engine's removal primitive; an unmatched
   * shape is a load error, never a silent no-op (D1). Additive and optional.
   */
  grammarRemovals?: IRGrammarRemoval[];
  /**
   * The story object's declared phases (ownership package D2) and its
   * owned `on every turn` clauses (ADR-236 D7, ratchet R4) — daemons with
   * NO presence gate; `it` is unbound (compile-gated), narration
   * broadcasts.
   */
  story: { stateGroups: IRStateGroup[]; onClauses: IROnClause[]; timerClauses?: IRTimerClause[] };
  /**
   * `use <extension>` names (ADR-215), validated against the manifest
   * registry — the loader registers each against its trusted runtime
   * registry at load (unknown names there are load errors).
   */
  uses: string[];
  /**
   * `use <extension>, announce <mode>` (ADR-262 D3), keyed by extension name.
   * How a metering extension's band crossings narrate — `all` / `collapsed` /
   * `combined` / `silent`. Absent key = the extension's default (`all`). The
   * loader passes the value to the ADR-262 narrator; a non-metering extension's
   * entry is simply never read.
   */
  announceModes: Record<string, string>;
  entities: IREntity[];
  /**
   * `before the game starts …` (ADR-327 D10) — the story's one
   * pre-play block. The loader runs its body at the end of `initializeWorld`,
   * against a fully built world; the role assignment it performs is what
   * `createPlayer` then returns. Null only for a story the analyzer already
   * rejected (`analysis.start-block-missing`), so the loader may treat a null
   * here as a load error rather than a default.
   */
  startBlock: { body: IRStatement[]; span: Span } | null;
  /**
   * `when the game starts …` (ADR-404 decisions 5, 6 and 10) — the
   * story's opening, as the ordered routine names the engine runs once when
   * a new game begins. The list is exactly what the author wrote: a routine
   * left out is not run, and an empty list prints nothing. Null means the
   * story has no block and gets the default routine; IR written before the
   * field existed reads the same way. `validateIR` refuses a list that
   * repeats a routine, names an unknown one, or names `show-prologue` when
   * `meta.fields.prologue` is absent.
   */
  opening: IROpeningRoutine[] | null;
  /**
   * The story-event vocabulary (ADR-405): the event id of every `emit` in
   * the story, each once, sorted by code unit, in Chord's dotless spelling
   * (media statements other than `play sound` lower to `emit`, so their
   * `media-*` ids are here; `play sound` is its own statement and is not). A
   * story event is a signal for channels and machines and is not prose; the
   * loader translates this list to runtime event types and hands it to the
   * engine, whose prose pipeline renders none of them. Recorded by the
   * analyzer's `emitStoryEvents` pass from `collectStoryEvents`; `validateIR`
   * refuses a list that disagrees with the story's `emit` statements.
   */
  storyEvents: string[];
  conditions: IRNamedCondition[];
  phrases: IRPhrases;
  /**
   * ADR-255 standard-action message overrides, keyed by ACL alias per locale
   * (never a dotted platform id — the loader resolves the alias to `if.action.*`
   * via Interface Contract 3). Each entry is a full IRPhrase body, so cycling /
   * variants ride the same phrasebook resolution seam a platform message uses.
   */
  messageOverrides: IRMessageOverrides;
  /**
   * Phrasebooks in arbitration order — file-appearance order of
   * `use phrasebook` (header) and `define phrasebook`/import-spliced
   * blocks (body). First predicate-match in this order, per key, wins;
   * a `condition: null` book is the default (always) book (ADR-250 D3).
   */
  phrasebooks: IRPhrasebook[];
  // `verbs` REMOVED (ADR-270 D7, 2026-07-26): `define verb` is gone from the
  // language; `extend action` grammar lines carry the capability generally.
  // The hatch list and its flag REMOVED (ADR-361 D2, 2026-10-09): Chord has no
  // hatches, so every story is pure IR.
  // Phase B (plan phase 3):
  traits: IRTraitDef[];
  actions: IRActionDef[];
  /** Owner-attached score identities (D12) — names are owner-qualified (`pygmy-goats.fed`). */
  scores: IRScoreDef[];
  /**
   * The `use scoring` rank ladder (ADR-261 D2/D5), sorted ascending by
   * threshold. The loader lowers this through `world.setRanks(...)` beside
   * the `setMaxScore` it already computes — generically, with no knowledge
   * that `scoring` is the extension consuming it.
   */
  ranks: IRRankDef[];
  /** The `use hunger` satiety meter (ADR-263 D1), or absent. */
  hunger?: IRHungerDef;
  /** Story-global numeric counters (ADR-264 D1). */
  counters: IRCounterDef[];
  /** `define chapters` rows in order (ADR-330 D1), present only under `use chapters`. */
  chapters?: IRChapterDef[];
  /**
   * The story's own bracket names, from its `define browser classes` block
   * (ADR-414 D3, D4), in the order written. The loader puts them on the
   * story's config, and every bracket read for the story is given them.
   * Additive and optional: absent when the story registers none, and an IR
   * without the field registers none.
   */
  browserClasses?: string[];
  /** Named-turn timers (ADR-325 D3), every owner — keyed by `qualified`. */
  timers: IRTimerDef[];
  sequences: IRSequenceDef[];
  /** `define machine` blocks (the ADR-119 depth; core under ADR-377). */
  machines: IRMachineDef[];
  /** `define channel` data projections (ADR-216) — pure IR; renderers are platform/extension territory. */
  channels: IRChannelDef[];
  /**
   * `define pronouns` named sets (ADR-242 D7) — declared case forms as
   * DATA. The loader registers each into the language provider through
   * the `extendLanguage` seam; the forms are locale text and render only
   * in lang-{locale}, never here.
   */
  pronounSets: IRPronounSetDef[];
  /**
   * Every `define sound`, with the heard lines its block states. The loader
   * registers each sound's lines with the language provider, and a line the
   * sound does not state is registered empty: a sound prints nothing the
   * story did not write. Additive and optional, absent when the story
   * declares no sound.
   */
  sounds?: IRSoundDef[];
  /**
   * `define fact` declarations (ADR-310 D14) — closed value sets the
   * compiler checked `thinks` lines against and the loader re-checks at
   * load; act detection reads them at runtime (a claim's value lives in a
   * fact's set). Additive and optional — absent when the story declares
   * none.
   */
  facts?: IRFactDef[];
  /**
   * Named force orderings (ADR-318 D3) — `define temperament` blocks plus
   * the defs the compiler synthesizes for inline orderings and `with`
   * overrides (names carry `@`, unreachable from author kebab words).
   * Additive and optional — absent when the story declares none.
   */
  temperaments?: IRTemperamentDef[];
  /**
   * `define topic … as …` witnessed-act aliases (ADR-318 D12a) — the alias
   * is the minted topic's name everywhere. The namespace is closed (actors
   * × detectable acts); derivation of the default name is runtime-owned.
   * Additive and optional.
   */
  witnessedTopics?: IRWitnessedTopicDef[];
  /**
   * `define mood` declarations (ADR-310 D5, Option 2) — the loader lowers
   * each to a custom-mood registration (anchor coordinates + nudge, all
   * runtime-owned numbers). Additive and optional.
   */
  customMoods?: IRMoodDef[];
  /** `define personality` declarations (ADR-310 D5). Additive and optional. */
  customPersonalities?: IRWordDef[];
}

/** A `define mood <name> like <mood>[, but <modifier>]` declaration (ADR-310 D5). */
export interface IRMoodDef {
  name: string;
  /** The platform anchor mood. */
  like: string;
  /** The nudge modifier word, if any. */
  but?: string;
  span: Span;
}

/** A bare custom vocabulary word declaration (`define personality watchful`). */
export interface IRWordDef {
  name: string;
  span: Span;
}

/**
 * A prose-valued meta field (ADR-298 D4): literal text, or a phrase
 * reference the engine resolves at emission time (variants keep their
 * normal semantics). No spans — IR is snapshot-stable.
 */
export interface IRProseValue {
  kind: 'literal' | 'phrase-ref';
  value: string;
}

/**
 * Typed story-block metadata (ADR-298 — closed schema, unknown keys never
 * reach the IR). The client-config fields (`client`/`theme`/`template`/
 * `themes`/`defaultTheme`/`storagePrefix`) are ADR-252 D3's browser-build
 * keys, folded into the closed set by the ADR-298 amendment (GH #221,
 * 2026-08-03) — consumed by devkit's browser build, inert elsewhere.
 */
export interface IRStoryFields {
  id?: string;
  storyVersion?: string;
  ifid?: string;
  authors: string[];
  testers: string[];
  prologue?: IRProseValue;
  description?: IRProseValue;
  client?: string;
  theme?: string;
  template?: string;
  themes: string[];
  defaultTheme?: string;
  storagePrefix?: string;
  /** `publish-source:` — ship the `.story` source in the artifact. Absent = no. */
  publishSource?: boolean;
  /**
   * `auto-assertion:` — transcript auto-assertion policy (Phase 6e, #253).
   * Consumed by the test harness; inert at play time. Absent = "let me decide".
   */
  autoAssertion?: 'all-emitted-text' | 'room-description' | 'room-name-and-description';
}

export interface IRMeta {
  /** Top-level by contract — the IDE's window title reads this directly (ADR-279 A1). */
  title: string;
  /** Typed header fields (ADR-298 D4). */
  fields: IRStoryFields;
}

// --------------------------------------------------------------------------
// entities
// --------------------------------------------------------------------------

/**
 * The movement types a vehicle names, in the order the language lists them:
 * the base types (ADR-366 D5) and `open` under `use expanses` (ADR-376 D3).
 * The parser's closed word list, the AST and IR types and the analyzer's
 * movement table all read this one list.
 */
export const MOVEMENT_TYPES = ['none', 'line', 'streets', 'compass', 'flight', 'open'] as const;
export type IRVehicleMovement = (typeof MOVEMENT_TYPES)[number];

/** One `when <condition>: <stop>` row of a `position` block (ADR-366 D5a), resolved. */
export interface IRPositionRow {
  condition: IRCondition;
  /** Entity id of the stop. */
  stop: string;
}

/**
 * A vehicle's declaration (ADR-366 D2, D5, D5a–D5d, D5i, D7), resolved to
 * entity ids. Only the fields the movement type takes are present; the
 * analyzer has already refused every line outside the type's row, so the
 * loader reads this as true.
 */
export interface IRVehicle {
  movement: IRVehicleMovement;
  /** `carries: in | on` — the player's preposition (`EnterableTrait.preposition`). Absent with rooms aboard. */
  carries?: 'in' | 'on';
  /** `drive:` — absent on `none`. */
  drive?: 'state' | 'control' | 'player';
  /** `commands:` — the player's command sets, `drive: player` only. */
  commands?: string[];
  /** A line's stops, in order (entity ids). */
  stops?: string[];
  direction?: 'both' | 'one-way';
  /** Turns per step (`line` under `control`, `compass`, `open`); a flight's step is the whole trip (ADR-380 D3). */
  pace?: number;
  /** A flight vehicle's destinations (entity ids). */
  destinations?: string[];
  /** The rooms inside the vehicle (entity ids), D7. */
  aboard?: string[];
  /** The boarding room (entity id), D7. */
  boardedThrough?: string;
  /** A `drive: state` line's `position` block: rows top to bottom; with none holding, the vehicle stays where it is. */
  position?: { rows: IRPositionRow[] };
  /** An open vehicle's `stride: <n> unit[s]` (ADR-376 D3): units per step. */
  stride?: number;
  /** An open vehicle's `sight: <n>` (ADR-376 D6): how far one sees from it, in expanse units. */
  sight?: number;
  /** An open vehicle's `seen from afar:` line (ADR-376 D6): what it shows from a distance. */
  seenFromAfar?: string;
  /**
   * The `sailing` block (ADR-375 D5, D7), under `use sailing`: pace by the
   * angle off the wind, each band's cells by setting (`null` for the one
   * cell of a vehicle without sails), and the calm row. Present in place
   * of `pace`.
   */
  sailing?: IRSailing;
  /** `sails:` and `sails start:` (ADR-375 D7): the settings, least to most canvas, and the starting one. */
  sails?: { settings: string[]; start: string };
}

/** A wind (ADR-375 D4): the bearing it comes from, or a calm. A compass word is lowered to its bearing. */
export type IRWind = { bearing: number } | 'calm';

/** One pace cell (ADR-375 D5): turns per step, or `stopped`. */
export type IRSailingPace = number | 'stopped';

/** One band of a `sailing` block (ADR-375 D5, D7): `from` to `to` degrees off the wind, inclusive. */
export interface IRSailingBand {
  from: number;
  to: number;
  /** The pace per setting; the key `null` is the one cell of a vehicle without sails. */
  paces: Array<{ setting: string | null; pace: IRSailingPace }>;
}

export interface IRSailing {
  bands: IRSailingBand[];
  calm: IRSailingPace;
}

/** One `<Room>: <x>, <y>` row of an expanse's `landmarks` block (ADR-376 D2). */
export interface IRLandmark {
  /** The landmark room's entity id. */
  room: string;
  x: number;
  y: number;
}

/**
 * An expanse's declaration (ADR-376 D2, D6, D8, D10): its size, its landmarks,
 * and the optional lines that cap sight and move floating things. Present
 * exactly on `expanse`-kind entities; the edges are the entity's
 * `blockedExits` (unconditional, one of the four sides).
 */
export interface IRExpanse {
  /** `size: <w> by <h>` — coordinates run 0..w-1 east and 0..h-1 north. */
  width: number;
  height: number;
  landmarks: IRLandmark[];
  /** `visibility: <n>` — a cap on every looker's sight in the expanse; absent means no cap. */
  visibility?: number;
  /** `drift: 1 unit every <n> turns` — turns between drift steps; absent means floating things hold still. */
  drift?: number;
  /** `wind: from … | calm` (ADR-375 D4), under `use sailing`; absent means the expanse carries no wind. */
  wind?: IRWind;
}

/** `in <expanse> at <x>, <y>` — a position in an expanse (ADR-376 D3, D10). */
export interface IRCoordinates {
  x: number;
  y: number;
}

/** Where a form came from (ADR-409 D3): the author's `of`, or a locale's suffix rule. */
export type FormOrigin = 'written' | 'worked-out';

/**
 * An entity's singular and plural (ADR-409 D2, D3, Amendment 2). Both are
 * always filled: the name is one of them, and the entity is plural exactly
 * when its name is its plural. A written form outranks a worked-out one
 * wherever the runtime matches (D4).
 */
export interface IREntityForms {
  readonly singular: string;
  readonly plural: string;
  /** Where the form that is not the name came from: the author's `of` (written) or a suffix rule (worked out). */
  readonly origin: FormOrigin;
  /** Worked-out other forms of aka words. Written aka words stay in `aka`. */
  readonly aka: readonly { readonly word: string; readonly form: string }[];
}

/** What a person's `remembers` lines say (ADR-418 A2). It needs no character model. */
export interface IRMemory {
  /** `remembers for <n> turns`: how long a memory lasts. Absent, memory is lasting. */
  turns?: number;
  /** `remembers <subject>`: entity ids, or `player`, remembered from before the story. */
  subjects: string[];
}

export interface IREntity {
  /** Canonical slug (lowercased name words joined with `-`). Unique. */
  id: string;
  /** Display name without article. */
  name: string;
  /** Leading article as written (`the`), or null. */
  article: string | null;
  aka: string[];
  /**
   * The name's singular and plural, and the worked-out forms of its aka
   * words (ADR-409 D2, D3): on every thing and door and on a declared
   * person, absent on rooms, regions and undeclared people. Worked out once here, at compile time; the runtime works
   * nothing out.
   */
  forms?: IREntityForms;
  /**
   * `pronouns <word>` (ADR-242 D5) — a standard set (`he`/`she`/`it`/
   * `they`) or a `define pronouns` set name. Present only when declared:
   * no default is injected (ruled Q-2) — absent means the platform's
   * by-number fallback.
   */
  pronouns?: string;
  /**
   * `playable` (ADR-327 D10) — this character may hold the player role.
   * Replaces the retired `isPlayer`, which named the block (`create the
   * player`) rather than the character. Who actually *holds* the role is a
   * runtime fact the start block decides, never an IR field: the loader
   * gates `change the player to` on this flag, and gives a `playable`
   * character the carrying capacity the role needs.
   */
  isPlayable: boolean;
  /** Kind-noun compositions (`a room`), in declaration order. */
  kinds: IRComposition[];
  /** Trait-adjective compositions (`scenery`, `dark while …`). */
  traits: IRComposition[];
  /**
   * `starts <state>` initializers (ADR-231 D5a), in declaration order —
   * accepted state words (`locked`, `open`, `on`, …) whose pairing with a
   * composed trait the analyzer has already enforced. The loader maps each
   * to the paired trait's initial-value field (`isLocked`, `isOpen`,
   * `isOn`); the state adjective itself is never stored story state.
   */
  startsStates: string[];
  placement: IRPlacement | null;
  /** Entity IDs this entity wears at start (player wears the cloak). */
  wears: string[];

  /** Entity IDs carried at start, not worn (player carries the knife — ADR-230 Phase 6). */
  carries: string[];
  /**
   * Region membership, collected by the analyzer from the region's `rooms`
   * groups and every room's `in the <region>` line (ADR-360 D4/D5) — member
   * room IDs in declaration order (loader: `assignRoom`). Non-empty only on
   * region-kind entities.
   */
  containing: IRContainedMember[];
  /**
   * The region's landing (ADR-325 D5): resolved room ids and how to choose
   * among them (null = a single room). Present only on region-kind
   * entities with a `landing` line; its presence makes the region a place.
   */
  landing?: IRLanding;
  exits: IRExit[];
  blockedExits: IRBlockedExit[];
  /** `<direction> is deadly: <phrase>` lines (ADR-227). */
  deadlyExits: IRDeadlyExit[];
  /** `deadly: <phrase>` no-escape room marker (ADR-227); null = not deadly. */
  deadly: IRDeadlyRoom | null;
  /**
   * The thing's state groups, each a fact of its own (ADR-423 change 13):
   * its own lines first, then every composed trait's in composition order.
   */
  stateGroups: IRStateGroup[];
  /** The person's `remembers` lines (ADR-418 A2). Present only when one is written. */
  memory?: IRMemory;
  /** Per-entity numeric counters (ADR-264 D1) — one value per instance. */
  counters: IRCounterDecl[];
  /**
   * `holds <n>` (ADR-369 D2): how many things a container or supporter can
   * hold, lowered to its trait's `capacity.maxItems`. Additive and optional;
   * absent means unbounded.
   */
  holds?: number;
  /**
   * `servings <n>`: how many bites or sips an edible or drinkable thing has
   * before it is finished, lowered to its edible trait's `servings`.
   * Additive and optional; absent means one. Only an entity that composes
   * `edible` or `drinkable` may carry it (`analysis.servings-owner`).
   */
  servings?: number;
  /**
   * `opens when unlocked` (ADR-392 D4): the thing opens itself when the
   * player unlocks it, lowered to its openable trait's `autoOpenOnUnlock`.
   * Present only when written; absent means false. Only a lockable,
   * openable thing may carry it (`analysis.opens-when-not-lockable`,
   * `analysis.opens-when-not-openable`).
   */
  opensWhenUnlocked?: true;
  /**
   * `closes when switched off` (ADR-392 D4): the thing closes itself when
   * the player switches it off, lowered to its openable trait's
   * `autoCloseOnOff`. Present only when written; absent means false. Only a
   * switchable, openable thing may carry it
   * (`analysis.closes-when-not-switchable`, `analysis.closes-when-not-openable`).
   */
  closesWhenSwitchedOff?: true;
  /**
   * The vehicle's declaration (ADR-366): its movement type and the lines
   * that type takes. Present exactly on `vehicle`-kind entities; the loader
   * builds `VehicleTrait.model` from it and nothing else (D8).
   */
  vehicle?: IRVehicle;
  /**
   * The thing's `pushing` block (ADR-378 D6b) as directed room pairs, by
   * entity id — a `between` row contributes both. The loader stamps the
   * thing's id onto the exit from `from` to `to`. Present only when written.
   */
  pushing?: IRPushingWay[];
  /**
   * `admits: <vehicle>, …` (ADR-366 D6): the steered vehicles that may enter
   * this room, as entity ids, and (ADR-378 D6) the class word `pushing` when
   * a pushed thing may arrive by any of its ways. Rooms only (a region's line
   * is copied to each member room; a group's to each room it creates). Absent
   * means the room admits no vehicle and no pushed thing.
   */
  admits?: string[];
  /**
   * The expanse's declaration (ADR-376 D2): present exactly on `expanse`-kind
   * entities, under `use expanses`.
   */
  expanse?: IRExpanse;
  /**
   * `sight: <n>` off a vehicle (ADR-376 D6): on a landmark room, its outlook
   * over the expanse; on a thing, an instrument's reach. Absent otherwise.
   */
  sight?: number;
  /** `seen from afar:` on a landmark room (ADR-376 D6): what it shows from a distance. */
  seenFromAfar?: string;
  /** `when <timer> expires` clauses on this owner (ADR-325 D3e). */
  timerClauses?: IRTimerClause[];
  /** `when <entity> moves` clauses on this owner (ADR-325 D3h). */
  moveClauses?: IRMoveClause[];
  /** What a person says to ASK or TELL when no topic covers it (ADR-423 change 27). */
  noAnswer?: { body: IRStatement[]; span: Span };
  /** Phrase key of the description in the phrase table, or null. */
  descriptionKey: string | null;
  /**
   * Phrase key of the `first time` (first-visit) description (Z1), or null.
   * Rooms only — the loader binds it to `RoomTrait.initialDescription`.
   */
  initialDescriptionKey: string | null;
  /**
   * Where a room's description comes from (ADR-360 D8). Rooms only, and on
   * every room. Readers — the missing-description warning, the IDE's room
   * lens — take it as written and never derive it again.
   */
  descriptionSource?: IRTextSource;
  /** Where a room's `room name` heading comes from (ADR-360 D8). Rooms only, and on every room. */
  roomNameSource?: IRTextSource;
  onClauses: IROnClause[];
  /**
   * The entity's declared ask/tell topic table (`define topics for …`,
   * ADR-239 D3/D4) — rows in declaration order; empty when no block is
   * declared. Runtime matching is normalized whole-topic lookup, never
   * fuzzy; a miss falls to the owner's `on asking it` catch-all (D5).
   */
  topics: IRTopicRow[];
  /**
   * The entity's declared manner block (`define manner for …`, ADR-320
   * D5) — state-conditioned delivery rows in declaration order; absent
   * when no block is declared (a story with no manner blocks compiles
   * byte-identically to one before the construct existed).
   */
  manner?: IRMannerRow[];
  /**
   * The entity's declared boundary block (`define greetings for …`,
   * ADR-320 D4) — scene boundary rows in declaration order; absent when
   * no block is declared.
   */
  greetings?: IRGreetingRow[];
  /**
   * The entity's declared exchange points (`define exchange <key> for …`,
   * ADR-320 D4) — in declaration order; absent when none are declared.
   * Rows are declarative and therefore enumerable: this shape feeds
   * D12's response-affordance wire data directly.
   */
  exchanges?: IRExchange[];
  /**
   * The entity's declared initiative rows (`define initiative for …`,
   * ADR-320 D7) — occasion rows in declaration order; absent when no
   * block is declared.
   */
  initiative?: IRInitiativeRow[];
  /**
   * The entity's declared conversation threads (`define conversation
   * <key> for …`, ADR-320 D14) — in declaration order; absent when none
   * are declared. Beats are declarative and enumerable: the shape feeds
   * D12's thread continuability wire data directly.
   */
  conversations?: IRConversation[];
  /**
   * The declared character model (ADR-310) — present exactly when the
   * `create` block carries at least one character construct (D7: a person
   * with no character line compiles exactly as today, no model attached).
   */
  character?: IRCharacter;
  span: Span;
}

/**
 * One manner row (ADR-320 D5): a lowered condition, the row's beat phrase
 * keys (minted into the phrase table at compile — deterministic from
 * declaration order, so compiles stay byte-identical), and the optional
 * voice word (open vocabulary, carried as data).
 */
export interface IRMannerRow {
  condition: IRCondition;
  /** Owner-scoped phrase keys, one per `beat` line, in declaration order. */
  beatKeys: string[];
  /** The row's `voice` word, if declared. */
  voice?: string;
  span: Span;
}

/**
 * One greeting (boundary) row (ADR-320 D4): the boundary selector and a
 * statement body, the topic-row idiom. Absence and repetition words are
 * kebab-normalized frozen vocabulary.
 */
export interface IRGreetingRow {
  head:
    | { kind: 'first-time' }
    | { kind: 'return'; absence: 'again-so-soon' | 'after-a-while' | 'after-days' | null }
    | { kind: 'asked'; word: 'once' | 'again' | 'many-times' }
    | { kind: 'leaving' };
  /** The row's `while`; rows of one head are read from the top. Present only when written. */
  condition?: IRCondition;
  body: IRStatement[];
  span: Span;
}

/**
 * One named exchange point (ADR-320 D4): the response set that overlays
 * the owner's topic table while the exchange is open. The opening line
 * lives in the calling row's statements (`then-open`), not here.
 */
export interface IRExchange {
  /** The exchange key (single kebab word), unique per owner. */
  name: string;
  /**
   * The header strength word (ADR-320 D10) — matches `@sharpee/character`'s
   * `ConversationStrength` union exactly; absent = the runtime derives
   * strength from intent.
   */
  strength?: 'passive' | 'assertive' | 'blocking';
  rows: IRExchangeRow[];
  span: Span;
}

/**
 * One exchange response row (ADR-320 D4/D12): what the responder says
 * (`answer`, the topic-key tiers), does (`act`, the event-verb register),
 * or withholds (`silence` — rendered like any response, D8). Input
 * matching no row falls through to the topic table (D16) — fallthrough
 * is the platform's, never authored.
 */
export interface IRExchangeRow {
  head:
    | { kind: 'answer'; filter: { kind: 'entity'; id: string } | { kind: 'text'; primary: string; aliases: string[] } }
    | { kind: 'act'; action: string }
    | { kind: 'silence' };
  /** The row's `while`; rows for one answer are read from the top. Present only when written. */
  condition?: IRCondition;
  body: IRStatement[];
  span: Span;
}

/**
 * One conversation thread (ADR-320 D14): an author-scripted subject the
 * owner carries beat by beat to a defined conclusion, across sittings.
 * The runtime owns the per-pair cursor/status; this shape is the whole
 * authored surface — nothing here may hide behind a computed form (the
 * D12 enumerability discipline).
 */
export interface IRConversation {
  /** The thread key (single kebab word), unique per owner. */
  name: string;
  /**
   * The header strength word (ADR-320 D10/D14) — governs off-thread
   * transitions (blocking = single-topic completion); absent = the
   * runtime derives strength from intent.
   */
  strength?: 'passive' | 'assertive' | 'blocking';
  /** The header priority word (ADR-421 D2): critical / high / medium / low; absent counts as `medium`. */
  priority?: string;
  /**
   * The `about` topic filter (topic-key tiers, the exchange-answer
   * shape); absent when the thread engages only via `opens when`.
   */
  filter?: { kind: 'entity'; id: string } | { kind: 'text'; primary: string; aliases: string[] };
  /** The lowered `opens when` condition; absent = never NPC-opened. */
  opensWhen?: IRCondition;
  /** Ordered beats, declaration order — beat n is `conclusion`, held separately. */
  beats: IRConversationBeat[];
  /** `on parting:` body; absent when unauthored (passive parks silently). */
  onParting?: IRStatement[];
  /** `on resuming:` body; absent when unauthored. */
  onResuming?: IRStatement[];
  /** `on refusing:` body; absent = a blocking refusal re-serves the current beat. */
  onRefusing?: IRStatement[];
  /** The `conclusion:` body — fires once; the thread is then CONCLUDED. */
  conclusion: IRStatement[];
  span: Span;
}

/**
 * One thread beat (ADR-320 D14): an optional hold-gate condition (the
 * beat waits for its world) and a statement body served when the beat
 * advances.
 */
export interface IRConversationBeat {
  /** True for `beat, when asked`: never said on the owner's own turn (ADR-423 change 24). */
  asked?: true;
  /** The `beat, when <condition>` hold-gate; null = always ready. */
  condition: IRCondition | null;
  body: IRStatement[];
  span: Span;
}

/**
 * One initiative row (ADR-320 D7): an authored occasion that forces the
 * seizure when it fires — or suppresses it when the body is the lone
 * `hold-tongue` statement. The occasion kinds mirror the scene runtime's
 * `SceneOccasion` (goal-step deliberately unsurfaced).
 */
export interface IRInitiativeRow {
  /**
   * The row's name in a save (ADR-388 D2, ADR-421): its owner and its head as
   * written, the occasion and its `when`, with `#1`, `#2` among identical
   * heads. Never its position in the block.
   */
  id: string;
  occasion:
    | { kind: 'open-floor' }
    | { kind: 'silence' }
    | { kind: 'subject-change' }
    | { kind: 'act'; action: string };
  /** The priority word after the occasion (ADR-421 D2): critical / high / medium / low; absent counts as `medium`. */
  priority?: string;
  /** The `, when <condition>` refinement; null = the occasion alone. */
  condition: IRCondition | null;
  body: IRStatement[];
  span: Span;
}

/**
 * A person entity's declared character model (ADR-310 D2–D5, D14). The
 * invariant of the shape: WORDS as written, never numbers — the word→value
 * mapping is @sharpee/character's at load time, so the wire carries exactly
 * what the author said. Personality words never join parser vocabulary
 * (D2); nothing here may reach player-facing text (D12). Goal, influence,
 * and propagation declarations (D8–D10) join this shape with their grammar.
 */
export interface IRCharacter {
  /** Personality adjectives (D2), in declaration order. */
  personality: IRPersonalityEntry[];
  /** Starting mood word (`mood nervous`, D3); absent = runtime default. */
  mood?: string;
  /** Feeling lines (ADR-423 change 31), about any person, thing or known event. */
  feels: IRFeelsEntry[];
  /** `knows <topic>, <source>` valueless held topics (D3). */
  knows: IRKnowsEntry[];
  /** `thinks <fact> is <value>, …` valued beliefs (D14). */
  thinks: IRThinksEntry[];
  /**
   * Resolved-COMPLETE cognitive profile (D4) — all five dimensions, kebab
   * keys. Named profiles and partial overrides are inlined at compile time
   * (a profile is always complete at compile time, so `define profile`
   * blocks never reach the wire). Absent = the platform default.
   * No Chord form writes it since ADR-423 change 36; it is kept for the work that finishes the feature.
   */
  profile?: Record<string, string>;
  /** `spreads …` propagation declaration (D10); absent = the runtime default. */
  spreads?: IRSpreads;
  /** `goal` blocks (D8), in declaration order. */
  goals: IRGoalDef[];
  /** `influence` blocks (D9) — defined on the exerter. */
  influences: IRInfluenceDef[];
  /** `resists` lines (D9) — resistance on the target, joined to an influence by name. */
  resists: IRResistsEntry[];
  /** `interrupts` lines (ADR-421 D3), in declaration order: at most one for each person. */
  interrupts: IRInterrupts[];
  /** `temperament` bindings (ADR-318 D3/D7), in declaration order — at most one live per state (compile-checked). */
  temperaments: IRTemperamentBinding[];
  /** `never …` principle lines (ADR-318 D4) — `code` bundles flattened in, categories in infinitive form. */
  principles: IRPrincipleEntry[];
  /** `protects <scope>` / `answers honestly` lines (ADR-318 D4/D5) — compile to standing goals at load. */
  obligations: IRObligationEntry[];
  /** The `honor` declaration (ADR-318 D7); absent = the character carries no honor force. No Chord form writes it since ADR-423 change 36; it is kept for the work that finishes the feature. */
  honor?: IRHonorDecl;
  /** `burdened by <topic>` conscience seeds (ADR-318 D8) — canonical topic strings, each held via `knows`. */
  burdenedBy: string[];
}

/**
 * A scope reference (ADR-310 D9/D10 grammar): everyone, an entity kind by
 * classifier (article `a`/`an`), or a resolved entity. The resists
 * `exceptFrom` idiom, promoted to a shared shape.
 */
export type IRScopeRef =
  | { kind: 'anyone' }
  | { kind: 'classifier'; value: string }
  | { kind: 'entity'; value: string };

/**
 * One principle (ADR-318 D4): a `never` line. The category is the
 * manifest's infinitive spelling (`betray a confidence`), never the
 * third-person surface form. `except.kind` distinguishes the collision
 * carve-out (`to protect <scope>` — yields to the obligation protecting
 * that scope, exp-02's trace) from the object carve-out (`except <scope>`
 * — the act's object in scope is exempt). No Chord form writes `protect` since
 * ADR-423 change 36; it is kept for the work that finishes the feature.
 */
export interface IRPrincipleEntry {
  category: string;
  scope?: IRScopeRef;
  except?: { kind: 'object' | 'protect'; scope: IRScopeRef };
  span: Span;
}

/** One obligation (ADR-318 D4/D5): `answers honestly`, or `protects` (scoped). No Chord form writes `protects` since ADR-423 change 36; it is kept for the work that finishes the feature. */
export interface IRObligationEntry {
  kind: 'protects' | 'answers honestly';
  scope?: IRScopeRef;
  span: Span;
}

/**
 * The honor declaration (ADR-318 D7): audience scope plus the face-acts
 * it binds on — the full platform six for `honor before <scope>`, the
 * named bundle's subset for `honor <name> before <scope>`. Honor sees the
 * room: it binds on declared audience PRESENCE, never anticipation.
 */
export interface IRHonorDecl {
  scope: IRScopeRef;
  /** `except <entities>` — resolved entity ids (the spreads idiom). */
  except: string[];
  faceActs: string[];
  span: Span;
}

/**
 * A named force ordering (ADR-318 D3). Pairs read `[first, second]` =
 * "first over second"; the arbiter applies them as overrides of the D2
 * intensity default for exactly the pairs they name.
 */
export interface IRTemperamentDef {
  /** The `define temperament` name, or a synthesized `<entity-id>@temperament-<n>` for inline/override forms. */
  name: string;
  pairs: Array<[string, string]>;
  span: Span;
}

/**
 * One witnessed-act topic alias (ADR-318 D12a). `act` is the canonical
 * vocabulary word — a face-act as spelled (`backs down`) or an act
 * category in infinitive form (`lie`).
 */
export interface IRWitnessedTopicDef {
  actor: string;
  act: string;
  alias: string;
  span: Span;
}

/** One temperament binding (ADR-318 D3): static (`while` absent) or bound to an entity state. */
export interface IRTemperamentBinding {
  /** The bound def's name in {@link StoryIR.temperaments}. */
  name: string;
  /** The entity state that makes this binding live; absent = unconditional. */
  while?: string;
  span: Span;
}

/** A `goal` block (ADR-310 D8): named, prioritized, an ordered step sequence. */
export interface IRGoalDef {
  /** The author's goal name (kebab word) — unique per entity. */
  id: string;
  /** Priority word (critical / high / medium / low). */
  priority: string;
  /** How often it runs (ADR-423 change 32). Absent: once each time `activeWhen` becomes true. */
  repeat?: 'repeating' | 'once';
  /** `while` on the header (ADR-423 change 32): the goal stops partway when it does not hold, and starts over when it does again. */
  while?: IRCondition;
  /** `active when` — re-evaluated each NPC turn; null = always active. */
  activeWhen: IRCondition | null;
  steps: IRGoalStep[];
  span: Span;
}

/**
 * One goal step (ADR-310 D8) — verbs per ADR-145's step types; entity refs
 * resolved. A `perform` step (ADR-329 D10) is one action the owner performs
 * now, through the execution entry: the action's bare name (the loader
 * qualifies it — a story action or a standard one), the shape that matched,
 * and its slots already sorted into the entry's roles. A `statement` step is
 * one the story runs itself (ADR-423 changes 32 and 34): `change`,
 * `change-player`, `change-mood`, `make-feeling`, `move` or `lose-face`, whose
 * own `stmtWhen` is always null.
 */
export type IRGoalStep = IRGoalStepAct & {
  /** `when` after the step (ADR-423 change 32), asked when the goal reaches it. Absent when none is written. */
  when?: IRCondition;
};

/** What a goal step does, without its `when`. */
export type IRGoalStepAct =
  | { kind: 'seek'; target: string; in?: string; span: Span }
  | { kind: 'acquire'; target: string; span: Span }
  | { kind: 'wait-for'; condition: IRCondition; span: Span }
  | { kind: 'move-to'; target: string; span: Span }
  | { kind: 'act'; phraseKey: string; span: Span }
  | { kind: 'say'; target?: string; phrases: IRSayEntry[]; span: Span }
  | { kind: 'give'; item: string; target: string; span: Span }
  | { kind: 'drop'; item: string; in?: string; span: Span }
  | { kind: 'perform'; action: string; shape: string; slots: IRPerformSlots; span: Span }
  | { kind: 'statement'; statement: IRStatement; span: Span };

/**
 * One entry of a `say` step (ADR-421 D4). The one whose condition holds when
 * the line is said is chosen; a null condition is every other case, and at
 * most one entry has it, the last. `hold-tongue` chosen says nothing and
 * drops the line.
 */
export type IRSayEntry =
  | { kind: 'phrase'; phraseKey: string; condition: IRCondition | null; span: Span }
  | { kind: 'hold-tongue'; condition: IRCondition | null; span: Span };

/**
 * One `interrupts` line (ADR-421 D3): when both are ready to speak in one
 * room, the target's line is held back.
 */
export interface IRInterrupts {
  /** The entity id of the person interrupted. */
  target: string;
  /** `while <condition>`; null = always. */
  condition: IRCondition | null;
  /** The phrase the interrupter cuts in with, said to the person interrupted; absent when none is written. */
  phrase?: string;
  span: Span;
}

/**
 * The roles of a `perform` step's slots (ADR-329 D10), as the execution entry
 * takes them: entity ids (or the `player` sentinel) for the objects, the
 * canonical direction word for a `going` shape.
 */
export interface IRPerformSlots {
  directObject?: string;
  indirectObject?: string;
  instrument?: string;
  direction?: string;
}

/**
 * An `influence` block (ADR-310 D9), defined on the exerter. Effect axes
 * carry vocabulary words (`focus: 'clouded'`, mood and threat words);
 * `witnessed`/`resisted`/`expired` are the author-written phrase keys
 * (D12 — prose about an event, never a readout of state; `expired` is the
 * opt-in release line, default silent — David's ruling 2026-08-16).
 */
export interface IRInfluenceDef {
  /** Author-invented name — the join key `resists` refers to. */
  name: string;
  mode: string;
  range: string;
  /** `while` on the header (ADR-423 change 33): the influence is on nobody when it does not hold. */
  while?: IRCondition;
  effect: Record<string, string>;
  /** The feelings it gives each person it is on, for as long as it is (ADR-423 D12). */
  feelings?: IRGivenFeeling[];
  witnessed?: string;
  resisted?: string;
  expired?: string;
  span: Span;
}

/** One `resists` line (ADR-310 D9) on the target. */
export interface IRResistsEntry {
  influence: string;
  /**
   * `except from a woman` (classifier — article `a`/`an`) or `except from
   * the Duke` (resolved entity ID). Absent = unconditional resistance.
   */
  exceptFrom?: { kind: 'classifier' | 'entity'; value: string };
  span: Span;
}

/**
 * A `spreads` propagation declaration (ADR-310 D10). `nothing` is `mute`
 * said in English; the spreads form implies the chatty tendency, and its
 * topic list (possibly empty = everything held) is the whitelist — listing
 * IS selectivity.
 */
export type IRSpreads =
  | { kind: 'nothing'; span: Span }
  | {
      kind: 'spreads';
      /** Canonical topic strings (normalized like `knows` topics). */
      topics: string[];
      /** Audience word: trusted / anyone / allied. */
      to: string;
      /** `except <entities>` — resolved entity IDs. */
      except: string[];
      span: Span;
    };

/** One personality adjective (D2): trait word plus optional intensity word. */
export interface IRPersonalityEntry {
  trait: string;
  /** Intensity word (`very`) as written; absent = the bare step. */
  intensity?: string;
  span: Span;
}

/** One feeling line of a person's block (ADR-423 change 31). */
export interface IRFeelsEntry {
  /** The feeling's word (`dislikes`, `wary of`), or `neutral`, which gives the person no feeling. */
  feeling: string;
  /** `slightly`, `somewhat`, `very` or `extremely`; absent when none is written. `strongly` is `very`. */
  strength?: string;
  /** A person or a thing by its resolved id, or an event by the topic it is known by. */
  target: { kind: 'entity'; id: string } | { kind: 'event'; topic: string };
  /** The person has the feeling only while this holds (ADR-423 D12). */
  while?: IRCondition;
  span: Span;
}

/** One `makes them <feeling> <target>` line of an influence (ADR-423 D12). */
export type IRGivenFeeling = Omit<IRFeelsEntry, 'while'>;

/** What a feeling is about in a statement or a condition (ADR-423 change 31). */
export type IRFeelingTarget = { kind: 'thing'; value: IRValue } | { kind: 'event'; topic: string };

/** One `knows <topic>, <source>` line (D3) — a valueless held topic. */
export interface IRKnowsEntry {
  /** Canonical topic string (name words joined, article dropped). */
  topic: string;
  /** Fact source word (`witnessed`, `told`, …). */
  source: string;
  /** Confidence word; absent = the runtime default. */
  confidence?: string;
  /** The topic was received in confidence (ADR-318 D4 comma-slot marker). */
  confided?: boolean;
  span: Span;
}

/** One `thinks <fact> is <value>, <confidence>, <source>` line (D14). */
export interface IRThinksEntry {
  /** The `define fact` id this belief addresses. */
  factId: string;
  /** The believed value — canonical: an entity-name value is its resolved id; a plain word stays the word. */
  value: string;
  /** Confidence word; absent = the runtime default. */
  confidence?: string;
  /** Fact source word; absent = the runtime default. */
  source?: string;
  span: Span;
}

/**
 * A `define fact` declaration (ADR-310 D14) — the closed value set that
 * makes valued belief checkable: a `thinks` value outside the set is a
 * compile error, in the same shape as an unknown personality word.
 */
export interface IRFactDef {
  /** Canonical fact id (lowercased name words joined with `-`). Unique. */
  id: string;
  /** Display name without article. */
  name: string;
  /** Leading article as written (`the`), or null. */
  article: string | null;
  /**
   * The closed value set, canonicalized: an entity-name value is the
   * resolved entity ID; a non-entity word (`nobody`) stays the word.
   */
  values: string[];
  span: Span;
}

/**
 * One resolved topic-table row (ADR-239). Entity tier carries the resolved
 * entity id (matched against the platform's `topicEntityId`); free-text
 * tier carries the primary spelling plus declared aliases (matched against
 * the normalized asked text). The body executes with `it` = the owner.
 */
export interface IRTopicRow {
  /** The act the row answers, TELL or ASK alone (ADR-423 change 25). Absent when it answers both. */
  by?: 'told' | 'asked';
  filter:
    | { kind: 'entity'; id: string }
    | { kind: 'text'; primary: string; aliases: string[] };
  /** The row's `while`. Rows on one topic are read from the top, and the first that holds answers. Present only when written. */
  condition?: IRCondition;
  body: IRStatement[];
  span: Span;
}

export interface IRComposition {
  name: string;
  config: IRConfigSetting[];
  /** Conditional composition (`dark while …`), or null. */
  condition: IRCondition | null;
  span: Span;
}

export interface IRConfigSetting {
  /** Setting key words joined with a space (`max items`). */
  key: string;
  value: string;
  /**
   * 'name' = multi-word entity-name value (`with food the handful of
   * feed`, Phase B); 'list' = the rooms of a `route`, `allowed-rooms`
   * or `forbidden-rooms` section — resolved entity IDs in `values`, `value` empty.
   */
  valueKind: 'number' | 'string' | 'word' | 'name' | 'list';
  /** Resolved entity IDs when valueKind is 'list'. */
  values?: string[];
}

/** A region's landing (ADR-325 D5) — see IREntity.landing. */
export interface IRLanding {
  rooms: string[];
  strategy: 'randomly' | 'cycling' | 'stopping' | null;
  span: Span;
}

/**
 * Where a room's text comes from (ADR-360 D8): written in its own block, shared
 * from the `rooms` group that created it, or absent.
 */
export interface IRTextSource {
  readonly from: 'own' | 'group' | 'none';
  /** The region whose group created the room; present only when `from` is 'group'. */
  readonly regionId?: string;
  /** The group's first and last created names, for display; present only when `from` is 'group'. */
  readonly group?: readonly [first: string, last: string];
}

/**
 * One region member (ADR-360 D1/D4): a room created by one of the region's
 * `rooms` groups or placed `in` it by its own block.
 */
export interface IRContainedMember {
  /** Entity ID of the member. */
  id: string;
  span: Span;
}

export interface IRPlacement {
  relation: 'in' | 'on' | 'starts-in';
  /** Entity ID of the containing place. */
  place: string;
  /**
   * ADR-374 D1–D2: a backdrop's rooms, `place` first — every room a listed
   * or region placement names. Absent on a one-place placement.
   */
  places?: string[];
  /**
   * ADR-376 D3, D10: the coordinates of an `in <expanse> at <x>, <y>`
   * placement, on an `open` vehicle or a `floats` thing. Absent otherwise.
   */
  at?: IRCoordinates;
  span: Span;
}

/** One way a thing may be pushed along (ADR-378 D6b): from one room to the next, by id. */
export interface IRPushingWay {
  from: string;
  to: string;
  span: Span;
}

export interface IRExit {
  /**
   * The exit's key: a compass word, or a passage key
   * `passage:<first form, hyphenated>` (ADR-378 D1) — the loader wires a
   * passage under that key and infers no reverse.
   */
  direction: string;
  /**
   * A passage's forms as written, the first canonical (ADR-378 D1, D2): the
   * loader registers each, with and without its articles, as a gated
   * `going` rule for the room. Present only on a passage.
   */
  passage?: string[];
  /**
   * `while <condition>` on the exit line (ADR-378 D3): the exit exists only
   * while this holds — the loader binds it as the `exit.hidden.<room>.<key>`
   * evaluator, and the inferred reverse of a two-way exit carries it too.
   * Present only when written.
   */
  condition?: IRCondition;
  /**
   * `admits <name>, …` on the exit line (ADR-378 D6): steered vehicles by
   * entity id, and the class word `pushing` for a pushed thing. The room's
   * own `admits:` list is `IREntity.admits`. Present only when written.
   */
  admits?: string[];
  /** Where the exit leads: a room, or outside the vehicle the room is aboard. */
  to: IRExitDestination;
  /**
   * Entity ID of the door this exit passes through (`through the <door>`,
   * ADR-234 D1) — null on plain exits. The loader stamps it as `via` on
   * both directions and places the door in the declaring room.
   */
  via: string | null;
  /**
   * `, one-way` (ADR-234 D4, GH #327): the loader stamps the written
   * direction only — no reverse exit, and a door on the line has
   * `bidirectional = false`. Present only when declared (absent keeps IR
   * byte-identical).
   */
  oneWay?: true;
  /**
   * `, audible` (ADR-401 D1): sound carries through this exit, and through
   * its reverse unless the exit is one-way. The loader sets it on the world's
   * exits. Present only when written.
   */
  audible?: true;
  span: Span;
}

/**
 * An exit's destination. `room` names it by entity id. `outside`
 * (`<direction> to outside`, ADR-366 D7) is the room the containing vehicle
 * is in, resolved by the loader on each use — one of the vehicle's
 * candidate rooms (`vehicleCandidateRoomIds`). `unresolved` is the
 * analyzer's error result: the name was reported and the IR never loads.
 */
export type IRExitDestination =
  | { kind: 'room'; id: string }
  | { kind: 'outside' }
  | { kind: 'unresolved' };

/** The room id an exit leads to, or undefined for an outside or unresolved exit. */
export function exitRoomId(exit: IRExit): string | undefined {
  return exit.to.kind === 'room' ? exit.to.id : undefined;
}

/**
 * Every room a vehicle can be in (ADR-366 D7's candidate set), by IR id: a
 * line's stops, a flight's destinations, otherwise each room that admits the
 * vehicle and each member of a region that does. The one rule for where an
 * `outside` exit can lead — the loader and world-index both read it.
 *
 * @param entities the story's entities
 * @param host the vehicle entity
 * @returns the candidate room ids, each once, in declaration order
 */
export function vehicleCandidateRoomIds(entities: readonly IREntity[], host: IREntity): string[] {
  const v = host.vehicle;
  if (!v) return [];
  if (v.movement === 'line') return [...(v.stops ?? [])];
  if (v.movement === 'flight') return [...(v.destinations ?? [])];
  const admitting = new Set<string>();
  for (const e of entities) {
    if (!e.admits?.includes(host.id)) continue;
    if (e.kinds.some((k) => k.name === 'room')) admitting.add(e.id);
    for (const member of e.containing ?? []) admitting.add(member.id);
  }
  return [...admitting];
}

/** The vehicle a room is aboard, or undefined when the room is aboard none. */
export function vehicleAboard(entities: readonly IREntity[], roomId: string): IREntity | undefined {
  return entities.find((e) => e.vehicle?.aboard?.includes(roomId));
}

export interface IRBlockedExit {
  /** A compass word, or a passage key the room declares (ADR-378 D1). */
  direction: string;
  phraseKey: string;
  /** `is blocked while <cond>` — null = always blocked (grammar log 2026-07-10). */
  condition: IRCondition | null;
  span: Span;
}

/** `<direction> is deadly: <phrase>` (ADR-227) — a lethal exit. */
export interface IRDeadlyExit {
  /** A compass word, or a passage key the room declares (ADR-378 D1). */
  direction: string;
  /** Phrase key carrying the death text (also the derived cause). */
  phraseKey: string;
  /** `is deadly while <cond>` — parsed but not yet wired (post-scope). */
  condition: IRCondition | null;
  span: Span;
}

/** `deadly: <phrase>` (ADR-227) — the no-escape room marker. */
export interface IRDeadlyRoom {
  /** Phrase key carrying the death text (also the derived cause). */
  phraseKey: string;
  span: Span;
}

export interface IROnClause {
  /**
   * The clause's compiler-assigned identity (ADR-388 D2): its owner key and
   * its head — `<owner>.<kind>-<action>[-<sound>][-by-<actor>][-to-<value>][-with-<counterpart>][#<n>]`,
   * e.g. `troll.on-attacking-by-player`, `trait.glowing.on-rubbing`,
   * `story.on-every-turn#2`. `#<n>` appears only when the root has several
   * clauses with the same head, numbering them in source order; a `while`
   * guard and `, once` are not part of the head. The loader keys the
   * clause's firing counter by it, so inserting or reordering clauses
   * re-keys nothing but a numbered twin. Assigned by `assignClauseIds`
   * (`clause-ids.ts`); the loader refuses a clause without one.
   */
  id: string;
  /** `on` = intercept (may refuse; primary text), `after` = react (appends; ratchet D3). */
  clauseKind: 'on' | 'after';
  /** `, once` clause modifier — one lifetime firing (ratchet D5). */
  once: boolean;
  /** Action word as written (gerund), e.g. `reading`; `every-turn` for `on every turn`. */
  action: string;
  /**
   * The gerund's own span (ADR-368 D3): where a load error about this
   * clause's action points. A head that lists gerunds expands to one clause
   * per gerund sharing `span`, so `span` alone would name the whole head.
   * Additive and optional; absent in IR compiled before it existed.
   */
  actionSpan?: Span;
  /**
   * Who acts (ADR-327 D1): `{kind:'player'}` for the player ROLE — the loader
   * resolves it against the world's player character at fire time, never a compile-time
   * entity — or `{kind:'entity'}` for a named character, or the slot `actor`
   * for a head on `anyone` (ADR-423 change 7a). Null for `self`
   * (the owner acts) and `every-turn`.
   */
  actor: IRValue | null;
  /**
   * How the clause binds: the owner is the action's object (`object`),
   * every turn, or `self` — the
   * owner's own action (ADR-327 D1's own-block bare head; before ADR-327 only
   * the player's `going`, ADR-325 D3h), which fires on the action's
   * source-room slot with the owner as the actor.
   */
  binding: 'object' | 'every-turn' | 'self';
  /**
   * The `to <value>` head tail (ADR-371 D4) — the hook fires only when the
   * consultation's seeded `value` is this word. Additive and optional.
   */
  valueTail?: string;
  /**
   * The counterpart tail (ADR-372 D1) — the IR id of the other noun; the
   * hook fires only when the consultation's seeded `counterpartId` is it.
   * Additive and optional.
   */
  counterpart?: string;
  /**
   * The head names another thing and says any will do: `pouring anything into
   * the beacon` (ADR-423 change 5). Never beside `counterpart`.
   */
  anyCounterpart?: true;
  /**
   * For a story's own act with both things named: the grammar slot the owner
   * fills and the one the other thing fills, for each pattern line that joins
   * two things with the head's word.
   */
  seats?: Array<{ owner: string; other: string }>;
  /** For a platform act with both things named: where the owner stands in the command. */
  ownerPlace?: 'first' | 'second';
  /**
   * The sound a listener's `after hearing the <sound>` reacts to (ADR-374
   * D6) — the declared `define sound` name, which is the world sound's kind.
   */
  sound?: string;
  /**
   * The spoken line `after hearing <phrase-key>` reacts to (ADR-400 D12):
   * the phrase's key. The clause fires when its owner perceives that line
   * said in a conversation. Never beside `sound`.
   */
  line?: string;
  /**
   * The act a person answers when they see it: `after seeing anyone taking the
   * silver spoon` (ADR-423 D12). `action` is then `seeing`, `actor` is whoever
   * is seen to act, and nothing consults the clause: it is run from what its
   * owner perceived. Only on an `after` clause of a person's block.
   */
  seen?: IRSeenAct;
  /** `while` qualifier (every-turn clauses). */
  condition: IRCondition | null;
  /** Explicit `before`/`after` ordering between traits on the same action. */
  ordering: { relation: 'before' | 'after'; trait: string } | null;
  /**
   * §5.4 compiler rule: clauses on standard-semantics actions compile to
   * ActionInterceptors; clauses on dispatch verbs (`define action`) compile
   * to CapabilityBehaviors. Null for every-turn clauses (daemon-shaped).
   */
  routing: 'interceptor' | 'capability' | null;
  /**
   * Narration scope (decision 10, 2026-07-11): entity/trait-owned clauses
   * are presence-scoped — the loader fires their narration only when the
   * player shares the owner's location (performances need an audience;
   * presence, not sight). Story-owned schedule/sequence bodies broadcast.
   * All on-clauses are owner-attached under the ownership package, so this
   * is always 'presence' — recorded explicitly for the loader (Phase 4) and
   * IDE consumers.
   */
  narration: 'presence' | 'broadcast';
  /**
   * Statement tree in source order. The phase-order rule is enforced at
   * compile time; the loader partitions this into validate/execute/report.
   */
  body: IRStatement[];
  span: Span;
}

/** The act of an `after seeing` clause, and what it is done to (ADR-423 D12). */
export interface IRSeenAct {
  /** The act's name: `taking`, or a story's own. */
  act: string;
  /**
   * The things the head names, in the order the player types them: an entity's
   * id, `player`, or null for `anything`. None when it names none.
   */
  things: Array<string | null>;
  /** For a story's own act with two things: the grammar slots they fill, for each pattern line that joins two with the head's word. */
  seats?: Array<{ first: string; second: string }>;
}

// --------------------------------------------------------------------------
// phrases
// --------------------------------------------------------------------------

export interface IRPhrases {
  /** The story's default locale (Phase A: en-US). */
  defaultLocale: string;
  /** locale → phrase key → phrase. */
  locales: Record<string, Record<string, IRPhrase>>;
  /** Every place a phrase's name is used, in source order (ADR-415 D1). */
  uses: IRPhraseUse[];
}

/**
 * ADR-255 message overrides. Same shape as {@link IRPhrases} but keyed by ACL
 * alias (`taking-fixed-in-place`), not a story phrase key; the loader resolves
 * each alias to its `if.action.*` id and registers the phrase body on the
 * phrasebook resolution seam so strategy/cycling works for a platform message.
 */
export interface IRMessageOverrides {
  defaultLocale: string;
  /** locale → override alias → phrase body. */
  locales: Record<string, Record<string, IRPhrase>>;
}

/**
 * One place a phrase's name is used (ADR-415 D1, D9): a word on a Chord line,
 * or a `{name}` marker inside a description or a first-visit text.
 */
export interface IRPhraseUse {
  /** The name as the author wrote it. */
  name: string;
  /**
   * The key in the default locale's table whose text this use prints: the
   * thing's own text (`<thing>.<name>`) on a line of a clause of a thing that
   * has one, the bare name otherwise. Absent when only a phrasebook supplies
   * the name.
   */
  phrase?: string;
  /** The span of the name itself, never the line's. */
  span: Span;
  place: 'line' | 'marker';
  /** For a marker, the table key of the description or first-visit text it stands in (D11). */
  within?: string;
  /** The thing whose block the use is in, by its IR id. Absent for a use in no thing's block. */
  owner?: string;
  /** What fires the line the use is on. Absent where it is none of these. */
  firedBy?: IRPhraseFiredBy;
}

/** What fires a line that uses a phrase (ADR-415 D9). */
export type IRPhraseFiredBy =
  | { kind: 'on' | 'after'; action: string }
  | { kind: 'topic' }
  | { kind: 'action'; name: string };

export interface IRPhrase {
  /** Choice strategy for multi-variant phrases, or null for a single text (Z5 adverbs, ADR-211 Decision 4). */
  strategy: 'randomly' | 'cycling' | 'stopping' | 'sticky' | 'first-time' | null;
  /**
   * Whitespace-preserving text (`define phrase X, verbatim`, grammar log
   * 2026-07-10) — the loader must exempt it from whitespace collapse.
   * Present only when true (additive field; format stamp unchanged).
   */
  verbatim?: boolean;
  /**
   * Trailing `while <condition>` header gate (Z2/CP1', additive like
   * `verbatim`): at a description-marker site a presence condition compiles
   * to ADR-209 `mentions` and anything else registers on the ADR-211 gate
   * seam keyed `(roomId, marker)`. Absent when ungated.
   */
  condition?: IRCondition;
  /**
   * ADR-318 D9: what delivering this line asserts — `(factId, value)`
   * checked against the fact's declared set. The runtime's mint rule keys
   * on it: delivery contradicting the speaker's held belief mints a ledger
   * entry; honest assertion mints nothing. Absent = the line asserts
   * nothing and carries nothing. Additive field.
   */
  claims?: { factId: string; value: string };
  variants: IRPhraseVariant[];
  span: Span;
  /** The span of the name where the phrase is written. Present only on a phrase the author named. */
  nameSpan?: Span;
  /** The name as the author wrote it, without its thing. Present only on a phrase the author named. */
  name?: string;
  /** The thing whose own text this is, by its IR id. Present only on a thing's own text. */
  thing?: string;
  /**
   * How the author wrote it: an entry in a `define phrases` or phrasebook
   * block, its own `define phrase` block, a `phrase <name>:` block in a
   * thing's body, or a `phrase <name>` line with its text under it in a
   * clause. Present only on a phrase the author named.
   */
  written?: 'entry' | 'block' | 'thing-block' | 'inline';
}

export interface IRPhraseVariant {
  text: string;
  /**
   * `{…}` marker contents appearing in the text, in order. `br` is the
   * built-in hard line break; prose paragraphs arrive as `\n\n` in `text`.
   */
  markers: string[];
  /** The markers that name a value (ADR-423 change 17), in order. Absent when the text names none. */
  values?: IRTextValue[];
  /** The span of this text where it is written. Present whenever the phrase has `written`, and on every text of an override. */
  span?: Span;
}

/**
 * A value a text names where it stands (ADR-423 change 17): `{minute}`,
 * `{the purse's pence}`, `{number:hours words}`. `text` keeps what the author
 * wrote; whoever registers the text writes `param` in the marker's place and
 * binds the value to it.
 */
export interface IRTextValue {
  /** What stands between the braces. */
  marker: string;
  /** The name the value is bound under, one of its own in the whole story. */
  param: string;
  /** The value to read, or the name of one a `with` passes. */
  source: { kind: 'value'; value: IRValue } | { kind: 'passed'; name: string };
  /** How a number is written. Absent when the marker has no `number:`. */
  format?: 'digits' | 'words' | 'ordinal';
  /** True when the marker begins with a capital, `{The rider's stop}`. */
  capitalize?: boolean;
}

/**
 * One phrasebook (ADR-245/ADR-250 D3): a named, predicated collection of
 * story-key phrase entries. `define`d (and import-spliced) books carry
 * their entries; `use`d books carry none — the loader resolves them from
 * the packaged-book data registry at load (manifest keys ≡ data keys,
 * conformance-checked).
 */
export interface IRPhrasebook {
  /** Single kebab-case book name. */
  name: string;
  source: 'define' | 'use';
  /** Activity predicate, evaluated at render time; null = always (the default book). */
  condition: IRCondition | null;
  /** Present for 'define'; absent for 'use'. Keys are story keys (never dotted platform IDs). */
  entries?: Record<string, IRPhrase>;
  /**
   * ADR-310 D16: present (`'character'`) when the `while` gates on an
   * entity's interior state (mood/threat `is`, `feels`, `knows`) — the
   * loader's arbitration reads it: character-scoped beats story-scoped by
   * total override; within a specificity, file order stays the rule.
   */
  specificity?: 'character';
  span: Span;
}

// --------------------------------------------------------------------------
// declarations
// --------------------------------------------------------------------------

export interface IRNamedCondition {
  name: string;
  /**
   * True when the body references `it`/`its` — an OPEN condition, usable as
   * a selection via `any <name>` (grammar log 2026-07-11). Closed conditions
   * are plain truth tests.
   */
  open: boolean;
  condition: IRCondition;
  span: Span;
}

/**
 * One pattern element (ADR-267): a literal word, a `the <name>` slot (D15),
 * or an `or`-alternation of words (D8). `optional` is present only when the
 * element was written `[…]` (D9) — absent otherwise, keeping pre-267 IR
 * byte-identical.
 */
export type IRPatternPart =
  | { kind: 'word'; word: string; optional?: boolean }
  | { kind: 'slot'; word: string; optional?: boolean }
  | { kind: 'alt'; words: string[]; optional?: boolean };

// --------------------------------------------------------------------------
// Phase B declarations
// --------------------------------------------------------------------------

/** One `states` line: the states a thing is in one of at a time (ADR-423 change 13). */
export interface IRStateGroup {
  /** The line's name, or null for a line that gives none. */
  name: string | null;
  /** The states in order. The group starts in the first. */
  states: string[];
  /** `, reversible` — back-transitions allowed (D4). */
  reversible: boolean;
  /** On an entity, the composed trait that declared the group. Absent for the thing's own line. */
  trait?: string;
}

/** `define trait` — data fields, trait-declared states, behavior clauses. */
export interface IRTraitDef {
  name: string;
  data: IRTraitField[];
  /** Trait-declared states (ratchet D8) — every composer gets each group. Always named. */
  stateGroups: IRStateGroup[];
  /** Trait-owned scores (D12); names owner-qualified (`trait.<name>.<score>`). */
  scores: IRScoreDef[];
  onClauses: IROnClause[];
  span: Span;
}

export interface IRTraitField {
  /** Field name words joined with a space (`body part`). */
  name: string;
  type: 'entity' | 'number' | 'name' | 'one-of';
  optional: boolean;
  initial: string | null;
  oneOf: string[] | null;
}

/** `define action` — grammar, scope constraints, requirements, refusal ladder, body. */
export interface IRActionDef {
  name: string;
  /**
   * `define action <name> while <condition>` (ADR-378 D5): the loader
   * attaches it as the `.when()` gate on every rule the action registers;
   * where it is false the input parses as
   * though the action did not exist. Present only when written.
   */
  condition?: IRCondition;
  patterns: IRActionPattern[];
  /** Scope constraints (`the <slot> must be <requirement>`) — requirement words are catalog-validated (ADR-271 D1). */
  constraints: Array<{ slot: string; requirement: ScopeRequirementWord }>;
  /**
   * Greedy slots (`the <slot> takes the rest of the line`, ADR-267 D10) —
   * each compiles to `:slot...` (TEXT_GREEDY) in the emitted pattern string.
   * Present only when declared (absent keeps pre-267 IR byte-identical).
   */
  greedy?: string[];
  /**
   * Typed slots (`the <slot> is an instrument` / `is a topic`, ADR-267 D11)
   * — each emits `.slotType(slot, INSTRUMENT | TOPIC)` on the registered
   * rules. The closed two-word set is analyzer-gated; present only when
   * declared (absent keeps pre-267 IR byte-identical).
   */
  slotTypes?: Array<{ slot: string; type: 'instrument' | 'topic' }>;
  /**
   * `directions` block (ADR-267 D12) — bound to the `direction` slot: every
   * pattern using the slot expands across the set (one rule per alias ×
   * pattern, `direction: <canonical>` as its semantic default); a bare
   * `the direction` pattern registers the standalone forms. Per-action
   * vocabulary, never compass-hardcoded. Present only when declared.
   */
  directions?: Array<{ canonical: string; aliases: string[] }>;
  /** The action's stock lines, in the order written; at most one for each case (ADR-423 change 9). */
  defaultResponses: IRDefaultResponse[];
  /** The action's own clauses: one `on` and one `after` answer, the first of each that holds (ADR-423 D2). */
  onClauses: IROnClause[];
  /**
   * `about …:` rows answering the action's topic slot (ADR-383 D9), matched
   * as a topic table's rows are; a command whose topic no row matches
   * is answered by the `no-answer` default response. Present only when written.
   */
  topics?: IRTopicRow[];
  /** Action-owned scores (D12); names owner-qualified (`action.<name>.<score>`). */
  scores: IRScoreDef[];
  body: IRStatement[];
  span: Span;
}

export interface IRActionPattern {
  parts: IRPatternPart[];
  /** `→ each …` cardinality words, or null. */
  cardinality: string[] | null;
  /**
   * `means <key> <value>` static semantic defaults for THIS pattern's rules
   * (ADR-267 D12) — per-pattern, never action-wide. Present only when
   * declared (absent keeps pre-267 IR byte-identical).
   */
  means?: Array<{ key: string; value: string }>;
}

/**
 * One default response: `nothing-named` is said when the command names nothing,
 * `out-of-reach` when the first thing it names is seen and not reached, and `no-answer` when nothing in the story answers.
 */
export interface IRDefaultResponse {
  case: 'nothing-named' | 'out-of-reach' | 'no-answer';
  phraseKey: string;
  span: Span;
}

/**
 * `extend action <name>` (ADR-270 D2/D6) — the grammar-surface subset of
 * IRActionDef, added to an EXISTING action at story tier. No behavior
 * fields exist here by construction (analyzer-gated).
 */
export interface IRGrammarExtension {
  /** The target action name as written (gerund) — the loader resolves it story-first, else against the stdlib id set. */
  action: string;
  patterns: IRActionPattern[];
  constraints: Array<{ slot: string; requirement: ScopeRequirementWord }>;
  greedy?: string[];
  slotTypes?: Array<{ slot: string; type: 'instrument' | 'topic' }>;
  directions?: Array<{ canonical: string; aliases: string[] }>;
  span: Span;
}

/**
 * `remove from action <name>` (ADR-270 D3/D6) — pattern shapes to remove.
 * Identity is the pattern string; `means`/cardinality never appear here
 * (analyzer-gated).
 */
export interface IRGrammarRemoval {
  action: string;
  patterns: IRActionPattern[];
  span: Span;
}

/** `define score <name> worth <n>` — dedup-by-identity award (ADR-129). */
export interface IRScoreDef {
  name: string;
  worth: number;
  span: Span;
}

/**
 * One rung of the `use scoring` ladder (ADR-261 D2/D5/D7).
 *
 * `id` is the rank name kebab-cased (ADR-254), which makes a rank addressable
 * in diagnostics and in `if.event.band_crossed`'s payload without the author
 * declaring one. Because ranks are configuration rather than saved state
 * (ADR-260 D2), a rank id never reaches a save file — so renaming a rank
 * between releases cannot invalidate one.
 *
 * `phraseKey` lives here and deliberately **not** on the platform's
 * `RankDefinition` (ADR-261 D7): a phrase key is a Chord concept, and a
 * TypeScript story has nothing to put there. The loader keeps the mapping and
 * registers a story-side reaction; the platform never learns the key exists.
 */
export interface IRRankDef {
  id: string;
  name: string;
  /** Absolute points, never a percentage of max (ADR-260 D2's invariant). */
  threshold: number;
  /** `says <key>` — a key in the story's own phrase namespace, or absent. */
  phraseKey?: string;
  span: Span;
}

/**
 * The `use hunger` satiety meter (ADR-263 D1), lowered from the header body.
 * The loader installs `rungs` on the ADR-262 crossing engine, `grows` as an
 * `on every turn` daemon, and `fatal` as a `kill the player` trigger.
 */
export interface IRHungerDef {
  /** `grows N each turn` — per-turn severity gain. Absent = no decay. */
  grows?: number;
  /** `fatal at N` — a raw-value death trigger above the top band. */
  fatal?: number;
  /** Announce bands, sorted ascending by threshold. */
  rungs: IRMeterRung[];
  span: Span;
}

/** One `<band> at <n> [says <key>]` rung of a metering body (ADR-263 D1). */
export interface IRMeterRung {
  /** The band id — the bareword band name (already kebab). */
  id: string;
  threshold: number;
  /** `says <key>` — a story phrase key, or absent (platform fallback). */
  phraseKey?: string;
  span: Span;
}

/**
 * A story-global numeric counter (ADR-264 D1). `starts` is resolved to a
 * concrete initial value (default 0, clamped into bounds); `lo`/`hi` are the
 * declared bounds or null (unbounded). The loader seeds `starts` into world
 * state under `CHORD_COUNTER_PREFIX + name`; mutations clamp to `[lo, hi]`.
 */
export interface IRCounterDef {
  name: string;
  starts: number;
  lo: number | null;
  hi: number | null;
  span: Span;
}

/** The moment a chapter begins (ADR-330 D2), resolved: ids are IR entity ids, timers their `qualified` key. */
export type IRChapterTrigger =
  | { kind: 'game-starts' }
  | { kind: 'first-visit'; room: string }
  | { kind: 'timer-expires'; timer: string }
  | { kind: 'becomes'; owner: string; state: string; group?: string };

/**
 * One chapter (ADR-330 D1/D4): `name` is what conditions say and never
 * prints; `title` and `description` (empty string when the row has none)
 * ride the `story.chapter` packet verbatim; `ordinal` is the row's 0-based
 * position — the chapters' order is declaration order (D3).
 */
export interface IRChapterDef {
  name: string;
  title: string;
  description: string;
  ordinal: number;
  trigger: IRChapterTrigger;
  span: Span;
}

/**
 * A named-turn timer (ADR-325 D3a). `qualified` is the runtime key,
 * `qualifiedTimerKey(name, owner)`. A state's prose, when authored, lives in the
 * phrase table under `<qualified>.<state>`. `define timer … for the player`
 * lowers to one def per playable character, each owned by that character;
 * with no playable character it is owned by `player`, a story that never
 * loads (the role has no holder).
 */
export interface IRTimerDef {
  name: string;
  qualified: string;
  /** The owning entity's IR id, or null for the story. */
  owner: string | null;
  /** The stages in order, each with the turns it lasts (1 or more); `expired` follows the last and is never listed. */
  stages: IRTimerStage[];
  /** `meanwhile[, one chance in n]` body — each turn the timer is running. */
  meanwhile: { chance: number | null; body: IRStatement[] } | null;
  /** `interrupted one chance in n` — per-turn chance of expiring early. */
  interrupted: number | null;
  span: Span;
}

/** One stage of a timer and how many turns it lasts (ADR-423 change 15). */
export interface IRTimerStage {
  name: string;
  turns: number;
}

/**
 * The runtime key of a timer: `<owner-ir-id>.<name>` for an entity's,
 * bare `<name>` for the story's. The one spelling — the analyzer mints
 * `IRTimerDef.qualified` with it and the loader keys a timer read, condition
 * or verb by it once the owner is resolved.
 */
export function qualifiedTimerKey(name: string, ownerIrId: string | null): string {
  return ownerIrId === null ? name : `${ownerIrId}.${name}`;
}

/**
 * The declared timers an owner's named timer may be: the story's or an
 * entity's own, or — for the player role (`player`) — each playable
 * character's, since the role may move to any of them.
 *
 * @param ir the compiled story
 * @param name the timer's name
 * @param ownerIrId an entity id, `player` for the role, or null for the story
 * @returns the qualified keys of the declared timers it may be
 */
export function timerKeysFor(ir: Pick<StoryIR, 'entities' | 'timers'>, name: string, ownerIrId: string | null): string[] {
  if (ownerIrId !== 'player') {
    const key = qualifiedTimerKey(name, ownerIrId);
    return (ir.timers ?? []).some((t) => t.qualified === key) ? [key] : [];
  }
  const playable = new Set(ir.entities.filter((e) => e.isPlayable).map((e) => e.id));
  return (ir.timers ?? []).filter((t) => t.name === name && t.owner !== null && (playable.has(t.owner) || t.owner === 'player')).map((t) => t.qualified);
}

/** `when <timer> expires [, while <cond>]` (ADR-325 D3e) — on the clause owner. */
export interface IRTimerClause {
  /** The timer's `qualified` key. */
  timer: string;
  condition: IRCondition | null;
  body: IRStatement[];
  span: Span;
}

/**
 * `when <entity> moves [, while <cond>]` (ADR-325 D3h) — on the clause owner.
 * The loader chains the actor-moved event and fires when the event's actor
 * is `mover`'s world entity; `it` in the body is the owner.
 */
export interface IRMoveClause {
  /** The mover — an entity reference or the player. */
  mover: IRValue;
  /** `arrives at <room>` (ADR-423 change 22): the room's id, and the mover is a vehicle. Absent for `moves`. */
  place?: string;
  condition: IRCondition | null;
  body: IRStatement[];
  span: Span;
}

/** A per-entity numeric counter (ADR-264 D1) — same shape, carried on IREntity. */
export interface IRCounterDecl {
  name: string;
  starts: number;
  lo: number | null;
  hi: number | null;
  span: Span;
}

/** `define sequence <name>` — chained-fuse timeline. */
export interface IRSequenceDef {
  /** Name words joined with a space (`closing time`). */
  name: string;
  /**
   * Narration scope (decision 10): sequences are story-owned — their
   * narration broadcasts regardless of the player's location.
   */
  narration: 'broadcast';
  steps: IRSequenceStep[];
  span: Span;
}

/** One step: wall-clock (`at turn N`/`N turns later`) or state anchor (D10). */
export interface IRSequenceStep {
  timing: 'at-turn' | 'later' | 'becomes';
  /** Turn count for at-turn/later; 0 for becomes. */
  turns: number;
  /** State anchor for `becomes` steps: owner is `story` or an entity id. */
  anchor?: { owner: string; state: string; group?: string } | null;
  body: IRStatement[];
  span: Span;
}

/** One `define sound`: its name and what the player reads on hearing it. */
export interface IRSoundDef {
  /** The declared name, which is the sound's kind in the world. */
  name: string;
  /** `heard:` — the line when the sound is made in the player's room. */
  heard?: string;
  /** `heard from afar:` — the line when the sound reaches the player from elsewhere. */
  heardFromAfar?: string;
}

/**
 * `define machine` (the ADR-119 depth; spelling A, 2026-07-18; core
 * under ADR-377). The loader lowers onto the ADR-119 plugin: platform machine
 * id `chord.machine.<slug>`, role bindings as `$<role>` refs, Chord
 * conditions as custom guards, Chord bodies as custom effects.
 */
export interface IRMachineDef {
  /** Name words joined with a space (`drawbridge works`). */
  name: string;
  /** Role name → resolved entity id (the machine's bindings). */
  roles: Array<{ name: string; entity: string }>;
  initialState: string;
  states: IRMachineState[];
  span: Span;
}

export interface IRMachineState {
  name: string;
  terminal: boolean;
  transitions: IRMachineTransition[];
  onEnter: IRStatement[];
  onExit: IRStatement[];
  span: Span;
}

export interface IRMachineTransition {
  /** Resolved trigger: action targets are `$<role>` refs or entity ids. */
  trigger:
    | { kind: 'action'; action: string; target: string | null }
    | { kind: 'event'; event: string }
    | { kind: 'condition'; condition: IRCondition };
  /** Optional `while` guard riding the trigger. */
  condition: IRCondition | null;
  /** Target state name. */
  target: string;
  span: Span;
}

/**
 * The construct a channel `return`s (ADR-253 D1). The loader evaluates it
 * against the turn's last matching event to produce the channel's value:
 *  - `field`  — the raw event field value;
 *  - `text`   — a text template whose `(slot)` names project event fields
 *    (the phrase slot spelling), yielding finished text;
 *  - `phrase` — the named phrase's rendered text;
 *  - `record` — a structured object whose members each project one of the
 *    above (ADR-300 D10). This is the Chord side of ADR-300 D7: the platform
 *    could already build record-valued channels (the banner), and until D10
 *    an author could not say so in a `.story` file.
 */
export type IRChannelReturn =
  | { kind: 'field'; field: string }
  | { kind: 'text'; text: string }
  | { kind: 'phrase'; phrase: string }
  | { kind: 'record'; members: IRChannelRecordMember[] };

/**
 * One member of a record-valued channel (ADR-300 D10). `list: true` is the
 * `list of` spelling — the member's value is an array. Members never nest a
 * record; the analyzer guarantees `value.kind !== 'record'`.
 */
export interface IRChannelRecordMember {
  name: string;
  list: boolean;
  value: Exclude<IRChannelReturn, { kind: 'record' }>;
}

/**
 * `define channel` (ADR-216; spelling A, 2026-07-18; ADR-253 replaced
 * `take`/`from event` with `return … from <event>`): a declarative data
 * projection — the loader lowers it to a real IOChannel whose produce
 * evaluates `returns` against the turn's last event of `fromEvent`.
 * `gatedBy` carries the PLATFORM camelCase capability key. The `family`
 * discriminator is ADR-241's additive extension: every data projection
 * reads as `family: 'data'`.
 */
export interface IRDataChannelDef {
  name: string;
  family: 'data';
  mode: 'replace' | 'append' | 'event';
  gatedBy: string | null;
  fromEvent: string;
  returns: IRChannelReturn;
  span: Span;
}

/**
 * A named family channel (ADR-241 D2): `define ambient <word>` /
 * `define layer <word>`, or the implied `main` bed when used. `name` is
 * the author's word (`wind`); the registered id (`ambient:wind`,
 * `image:wind`) and the channel's mode/gate/produce are the loader's
 * business via stdlib's family builders — never carried here.
 */
export interface IRFamilyChannelDef {
  name: string;
  family: 'ambient' | 'layer';
  span: Span;
}

/** Any story-declared dynamic channel (ADR-163 §7 / ADR-241 D1). */
export type IRChannelDef = IRDataChannelDef | IRFamilyChannelDef;

/**
 * One `define pronouns <name>` set (ADR-242 D7) — the five case forms the
 * lang-{locale} assembler's pronoun table keys. Forms are carried as data;
 * they become rendered text only inside the language provider's registry.
 */
export interface IRPronounSetDef {
  name: string;
  forms: {
    subject: string;
    object: string;
    possessive: string;
    possessivePronoun: string;
    reflexive: string;
  };
  span: Span;
}

// --------------------------------------------------------------------------
// statements
// --------------------------------------------------------------------------

export type IRStatement =
  | { kind: 'refuse'; phraseKey: string; params: IRParam[]; span: Span }
  | { kind: 'phrase'; phraseKey: string; params: IRParam[]; stmtWhen?: IRCondition | null; span: Span }
  /** Payload present only when authored (`with …`, ADR-216) — additive field. */
  | { kind: 'emit'; event: string; payload?: IREmitField[]; stmtWhen?: IRCondition | null; span: Span }
  /**
   * `play sound <name>` (ADR-374 D6): one sound, two sides — the cue `src`
   * when the sound has a file (the ADR-216 media event), and always a sound
   * in the world, made from the clause owner's room, which listeners hear
   * through ADR-172's propagation. `sound` is the declared name, the world
   * sound's kind.
   */
  | { kind: 'play-sound'; sound: string; src?: string; stmtWhen?: IRCondition | null; span: Span }
  | { kind: 'set'; target: IRValue; value: IRValue; stmtWhen?: IRCondition | null; span: Span }
  /** `group` is the state group written, or the one the word belongs to where the compiler knows the thing. Absent: the one group that has the word. */
  | { kind: 'change'; entity: IRValue; state: string; group?: string; stmtWhen?: IRCondition | null; span: Span }
  /**
   * `change the player to <entity>` (ADR-327 D9/D10). Read two ways by the
   * loader, discriminated on whether the world has a player character yet: none (inside the
   * start block, before the engine has set a player) assigns the role
   * directly; defined (any turn after load) emits a switch request for the
   * engine to drain at turn end.
   */
  | { kind: 'change-player'; entity: IRValue; stmtWhen?: IRCondition | null; span: Span }
  /** `change <person>'s mood to <word>` (ADR-423 change 30). */
  | { kind: 'change-mood'; person: IRValue; mood: string; stmtWhen?: IRCondition | null; span: Span }
  /**
   * `make <person> <feeling> <target>` and `make <person> stop …` (ADR-423
   * change 31). One feeling begins, or takes the strength written, or ends,
   * and the person's others stay. `make <person> neutral toward <target>` is
   * an `end` with the feeling `neutral`: every feeling toward the target ends.
   * `strength` is as in IRFeelsEntry. Narrates nothing.
   */
  | {
      kind: 'make-feeling';
      person: IRValue;
      act: 'begin' | 'end';
      feeling: string;
      strength?: string;
      target: IRFeelingTarget;
      stmtWhen?: IRCondition | null;
      span: Span;
    }
  /**
   * `<person> <act>` (ADR-423 change 34): the person loses face, and those who
   * see them come to know of it. `act` is one of the manifest's `faceActs`.
   * Narrates nothing.
   */
  | { kind: 'lose-face'; person: IRValue; act: string; stmtWhen?: IRCondition | null; span: Span }
  | { kind: 'move'; entity: IRValue; place: IRValue; stmtWhen?: IRCondition | null; span: Span }
  /**
   * `make <actor> wear <item>` / `make <actor> take off <item>` (ADR-325
   * Amendment W1, additive): a put in the `move` family. `wear` moves the
   * item to the actor through the move lifecycle if not already held, takes
   * it off another wearer first, then `WearableBehavior.wear`; `take-off`
   * runs `WearableBehavior.remove` and leaves the item held. Neither
   * narrates. `actor` is `player` or an entity value.
   */
  | { kind: 'wear' | 'take-off'; actor: IRValue; item: IRValue; stmtWhen?: IRCondition | null; span: Span }
  /**
   * `make <character> know <topic>` (ADR-400 D12, additive): the character's
   * model gains the topic, unless it holds it already. `source` and
   * `confidence` are always present; an unwritten one is `told` and
   * `believes`. Narrates nothing.
   */
  | { kind: 'know'; character: IRValue; topic: string; source: string; confidence: string; stmtWhen?: IRCondition | null; span: Span }
  /**
   * `make <person> remember|forget <subject>` (ADR-418 A2): one memory given
   * or set aside; a null subject is `everything`. Narrates nothing.
   */
  | { kind: 'remember' | 'forget'; person: IRValue; subject: IRValue | null; stmtWhen?: IRCondition | null; span: Span }
  /** `make <person> stop remembering`, `start remembering`, `remember for <n> turns` (ADR-418 A3). Narrates nothing. */
  | { kind: 'set-remembering'; person: IRValue; to: Remembering; stmtWhen?: IRCondition | null; span: Span }
  /**
   * `<actor> <verb> …` (ADR-329 D1): one standard or story action performed
   * NOW as `actor` through the engine's execution entry. `action` is the bare
   * name as clause heads carry it (`taking` — story-first at load, else
   * `if.action.<name>`); `shape` is the matched grammar shape (`give :item to
   * :recipient`); `slots` binds each shape slot in order. A `going` shape's
   * literal direction arrives as a `direction` slot with a literal value.
   */
  | { kind: 'act'; actor: IRValue; action: string; shape: string; slots: Array<{ slot: string; value: IRValue }>; stmtWhen?: IRCondition | null; span: Span }
  /** `remove <entity>` (Z6, ADR-213 Q3) — out of play via `world.removeEntity`; observers fire. */
  | { kind: 'remove'; entity: IRValue; stmtWhen?: IRCondition | null; span: Span }
  | { kind: 'award'; expression: string[]; once: boolean; stmtWhen?: IRCondition | null; span: Span }
  // ADR-264 D2: `raise`/`lower` a counter by an amount. `owner` is the entity
  // IRValue for a per-entity counter, or null for a story-global one.
  | { kind: 'raise' | 'lower'; counter: string; owner: IRValue | null; amount: number; stmtWhen?: IRCondition | null; span: Span }
  /** `set <tally> to <n>` (ADR-325 D4) — absolute assignment, clamped to the counter's bounds. */
  | { kind: 'set-counter'; counter: string; owner: IRValue | null; value: number; stmtWhen?: IRCondition | null; span: Span }
  /** ADR-325 D3c: a timer verb on the named timer of `owner` (null: the story's), keyed `qualifiedTimerKey(name, owner)` at run time. */
  | { kind: 'timer'; verb: 'start' | 'stop' | 'restart' | 'reset' | 'interrupt'; name: string; owner: IRValue | null; stmtWhen?: IRCondition | null; span: Span }
  /**
   * `start <vehicle> [heading <direction>]` (ADR-366 D5a, D5c, D5f): put the
   * vehicle's machine under way; `heading` is present only on a compass
   * vehicle under `drive: control`.
   */
  | {
      kind: 'vehicle-start';
      vehicle: IRValue;
      heading?: string;
      /** `heading <n> degrees` (ADR-375 D2): a bearing, 0..359, on a sailing vehicle. */
      bearing?: number;
      stmtWhen?: IRCondition | null;
      span: Span;
    }
  /** `stop <vehicle>` (ADR-366 D5f): halt the vehicle's machine where it is. */
  | { kind: 'vehicle-stop'; vehicle: IRValue; stmtWhen?: IRCondition | null; span: Span }
  /** `send <vehicle> to <destination>` (ADR-366 D5d): a flight vehicle's voyage; `destination` is one of its destinations. */
  | {
      kind: 'vehicle-send';
      vehicle: IRValue;
      /**
       * Where it goes: a room (`send … to <room>`), or a cell of an open
       * vehicle's expanse (`send … to <x>, <y>`, ADR-376 D3).
       */
      to: { kind: 'room'; room: IRValue } | ({ kind: 'cell' } & IRCoordinates);
      stmtWhen?: IRCondition | null;
      span: Span;
    }
  /** `set the <expanse>'s visibility to <n>` (ADR-376 D6): caps every looker's sight in the expanse. */
  | { kind: 'expanse-visibility'; expanse: IRValue; value: number; stmtWhen?: IRCondition | null; span: Span }
  /** `set the <expanse>'s wind to <direction | n degrees | calm>` (ADR-375 D4). */
  | { kind: 'expanse-wind'; expanse: IRValue; wind: IRWind; stmtWhen?: IRCondition | null; span: Span }
  /** `set the <vehicle>'s sails to <setting>` (ADR-375 D7). */
  | { kind: 'vehicle-sails'; vehicle: IRValue; setting: string; stmtWhen?: IRCondition | null; span: Span }
  | { kind: 'win'; phraseKey: string | null; stmtWhen?: IRCondition | null; span: Span }
  | { kind: 'lose'; phraseKey: string | null; stmtWhen?: IRCondition | null; span: Span }
  | { kind: 'kill'; phraseKey: string | null; stmtWhen?: IRCondition | null; span: Span }
  | { kind: 'select-on'; subject: IRValue; arms: IRSelectArm[]; span: Span }
  | {
      kind: 'select-strategy';
      /**
       * Compiler-assigned stable id keying this select's persisted occurrence
       * counter (ADR-289 D2, re-shaped by ADR-388 D2). Under an `on`/`after`
       * clause it is the clause's id plus the select's index among the
       * selects of that clause's body in document order — `troll.on-attacking-by-player.select#2`
       * — so inserting a statement that is not a select re-keys nothing.
       * Under every other root (a sequence step, a machine state, a topic
       * row, an action body, the start block, a timer's `meanwhile`) it is
       * the root's path plus the statement path, as ADR-289 D2 assigned it.
       * Never bare digits. `select-on` carries no id — it has no persisted
       * state.
       */
      id: string;
      strategy: string;
      alternatives: IRStatement[][];
      span: Span;
    }
  | { kind: 'ordinal'; ordinal: number; body: IRStatement[]; span: Span }
  /**
   * `each <open-condition> …` (ratchet E3, 2026-07-12): run the
   * body once per matching world entity in creation order, `the match`
   * bound to that entity; empty set = no-op.
   */
  | { kind: 'each'; condition: string; body: IRStatement[]; span: Span }
  /**
   * `<person> asks|invites <exchange-key>` (ADR-423 change 23, ADR-320 D4/D8): open the owner's
   * named exchange. The word is data — the wire may render an invitation
   * differently from a question. Conversation bodies only.
   */
  | { kind: 'then-open'; word: 'asks' | 'invites'; exchange: string; stmtWhen?: IRCondition | null; span: Span }
  /**
   * `deflect to <topic>` (ADR-320 D8): the owner redirects to a row of
   * their own topic table — resolved entity id, or the normalized quoted
   * text (empty primary = the entity reference failed to resolve and the
   * miss is already reported).
   */
  | { kind: 'deflect'; target: { kind: 'entity'; id: string } | { kind: 'text'; primary: string }; span: Span }
  /**
   * `leave` (ADR-320 D8): the owner exits the scene — a movement move,
   * world-legality consulted at dispatch, never conversation-only physics.
   */
  | { kind: 'leave'; span: Span }
  /**
   * `hold their tongue` (ADR-320 D7): suppress the seizure the enclosing
   * initiative row would otherwise force. Always a row's only statement.
   */
  | { kind: 'hold-tongue'; span: Span };

export interface IRSelectArm {
  value: string;
  body: IRStatement[];
  span: Span;
}

export interface IRParam {
  /** Parameter name words joined with a space (`other item`). */
  param: string;
  value: IRValue;
  span: Span;
}

/** One resolved emit-payload field (ADR-216): key words joined with a space, passed VERBATIM to the event data. */
export interface IREmitField {
  key: string;
  value: IREmitValue;
}

/**
 * One resolved emit-payload value (ADR-216): a literal, a resolved value
 * expression (evaluated live at emit time — `true`/`false` symbols become
 * booleans), an array, or a nested object.
 */
export type IREmitValue =
  | { kind: 'literal'; value: string; valueType: 'number' | 'string' }
  | { kind: 'value'; value: IRValue }
  | { kind: 'array'; items: IREmitValue[] }
  | { kind: 'object'; fields: IREmitField[] };

// --------------------------------------------------------------------------
// values and conditions
// --------------------------------------------------------------------------

export type IRValue =
  | { kind: 'literal'; value: string; valueType: 'number' | 'string' }
  | { kind: 'entity'; id: string }
  | { kind: 'player' }
  | { kind: 'it' }
  /** The story object (`change the story to after-hours`, ratchet D2). */
  | { kind: 'story' }
  | { kind: 'field'; base: IRValue; field: string }
  /** A numeric counter read (ADR-264 D3) — `owner` is the entity IRValue for a
   *  per-entity counter, or null for a story-global one. */
  | { kind: 'counter'; name: string; owner: IRValue | null }
  /** A timer's current named state (ADR-325 D3d), of `owner` (null: the story's), as a
   *  counter names its owner: `the player's` is the role's holder at run time. Reads
   *  as the state word while running/stopped, `expired` after, nothing before start. */
  | { kind: 'timer'; name: string; owner: IRValue | null }
  /**
   * The state a thing or the story is in, in one group (ADR-423 change 13).
   * `group` is null for a thing with one `states` line, whatever its name.
   */
  | { kind: 'state'; base: IRValue; group: string | null }
  /** The state a `define machine` is in, by the machine's name (ADR-423 change 16). */
  | { kind: 'machine'; name: string }
  /** A grammar-slot / role context value inside an action's clause (`the animal`, `the actor`). */
  | { kind: 'slot'; name: string }
  /** The `each`-block binder `the match` (ratchet E3) — parallel to `it`. */
  | { kind: 'match' }
  | { kind: 'symbol'; name: string }
  /** The analyzer's error result: a name that did not resolve, already reported. An IR carrying it never loads. */
  | { kind: 'unresolved' };

export type IRCondition =
  | { kind: 'and'; operands: IRCondition[] }
  /** ADR-330 D5: the current chapter is (`during`) / has not reached (`before`) / has passed (`after`) the row at `ordinal`. */
  | { kind: 'chapter'; relation: 'during' | 'before' | 'after'; ordinal: number }
  | { kind: 'or'; operands: IRCondition[] }
  | { kind: 'not'; operand: IRCondition }
  | { kind: 'chance'; n: number }
  /** `<timer> has started` / `has expired` (ADR-325 D3d). */
  | { kind: 'timer-has'; name: string; owner: IRValue | null; what: 'started' | 'expired' }
  | { kind: 'condition'; name: string }
  /** The story is in the named phase (`while after-hours`, ratchet D2). */
  | { kind: 'story-state'; state: string; group?: string }
  /**
   * `any <open-condition>` (ratchet E1, 2026-07-12): true iff some world
   * entity satisfies the named open condition; false over the empty set.
   */
  | { kind: 'any-of'; condition: string }
  /**
   * `no <open-condition>` (ratchet E2, 2026-07-12): true iff no entity
   * satisfies the condition; true over the empty set.
   */
  | { kind: 'none-of'; condition: string }
  /**
   * `client has <capability>` (ADR-216): the live negotiated client
   * capability flag, by its PLATFORM camelCase key. Text-only when no
   * client negotiated.
   */
  | { kind: 'client-has'; capability: string }
  | {
      kind: 'predicate';
      /** 'can-see'/'can-reach' land with Phase B (design.md §2.7); 'can-hear' is ADR-401 D5; 'remembers', 'has-seen' and 'has-examined' are ADR-418 A2. */
      pred: 'is' | 'is-a' | 'is-in' | 'is-on' | 'is-here' | 'has' | 'holds' | 'wears' | 'can-see' | 'can-reach' | 'can-hear' | 'remembers' | 'has-seen' | 'has-examined';
      negated: boolean;
      subject: IRValue;
      object: IRValue;
    }
  /** A numeric comparison (ADR-264 D3): `left <op> right`. */
  | {
      kind: 'compare';
      op: 'gte' | 'gt' | 'lte' | 'lt' | 'eq';
      left: IRValue;
      right: IRValue;
    }
  /**
   * `<subject> dislikes <target>` (ADR-423 change 31): the subject has the
   * feeling, at any strength. `neutral` holds when they have none of them.
   */
  | { kind: 'feels'; subject: IRValue; feeling: string; target: IRFeelingTarget }
  /** `<subject> knows <topic>` (ADR-310 D13) — the subject holds the topic. */
  | { kind: 'knows-topic'; subject: IRValue; topic: string }
  /**
   * `<topic> is fresh|recent|stale` (ADR-320 D6) — recency over the
   * holder's ledger turn stamps; the holder is the evaluation context's
   * owner (`it`). The runtime owns the aging curve. Negation wraps in
   * `not`, as everywhere.
   */
  | { kind: 'recency'; topic: string; word: 'fresh' | 'recent' | 'stale' }
  /**
   * `<topic> was discussed` (ADR-320 D9) — per-pair discussed-ness between
   * the evaluation context's owner and the conversation partner, across
   * scenes, any order.
   */
  | { kind: 'discussed'; topic: string }
  /**
   * `asked once|again|many times` (ADR-320 D4) — the current topic's
   * per-pair ask count read as a word; topic and pair come from the
   * evaluation context. The runtime owns the counting.
   */
  | { kind: 'asked'; word: 'once' | 'again' | 'many-times' }
  /**
   * `the subject changes` (ADR-320 D9) — the scene noticed a live thread
   * abandoned this turn; evaluation is the scene runtime's.
   */
  | { kind: 'subject-changes' }
  /**
   * `<thread> is concluded` (ADR-320 D14) — the named conversation
   * thread's conclusion beat has fired between the evaluation context's
   * owner and the conversation partner. Negation wraps in `not`.
   */
  | { kind: 'concluded'; thread: string }
  /** `<vehicle> is under way` (ADR-366 D5e): the vehicle's machine is moving it. Negation wraps in `not`. */
  | { kind: 'vehicle-under-way'; vehicle: IRValue }
  /** `<vehicle> is at <place>` (ADR-366 D5): the vehicle's location is the named stop, room or destination. */
  | { kind: 'vehicle-at'; vehicle: IRValue; place: IRValue }
  /** `<vehicle> is heading <direction>` (ADR-366 D5c): a compass or open vehicle's heading; `bearing` under `use sailing` (ADR-375 D2). */
  | { kind: 'vehicle-heading'; vehicle: IRValue; direction?: string; bearing?: number }
  /** `<vehicle> is in irons` (ADR-375 D5): a sailing vehicle lying still in a `stopped` band. */
  | { kind: 'in-irons'; vehicle: IRValue }
  /** `<vehicle>'s sails are <setting>` (ADR-375 D7). */
  | { kind: 'vehicle-sails'; vehicle: IRValue; setting: string }
  /** `<thing> is in sight` (ADR-376 D7): within the looker's sight in its expanse. Negation wraps in `not`. */
  | { kind: 'in-sight'; thing: IRValue }
  /** `<thing> is close by | in the distance | on the horizon` (ADR-376 D6, D7): the band it is seen in. */
  | { kind: 'sight-band'; thing: IRValue; band: 'close-by' | 'in-the-distance' | 'on-the-horizon' }
  /** `<vehicle> is within <n> of <landmark | x, y>` (ADR-376 D7): an open vehicle's distance from a point. */
  | { kind: 'vehicle-within'; vehicle: IRValue; distance: number; of: IRValue | IRCoordinates };
