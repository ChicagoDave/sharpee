/**
 * catalog.ts — the closed language vocabulary (Phase A slice).
 *
 * Purpose: the *names* of the v1 kinds, trait adjectives, and event verbs —
 * the closed sets the analyzer checks the closed grammar against
 * (design.md §2.7; kinds catalog per prereqs.md §5). Platform *mappings*
 * (kind → trait bundle) live in @sharpee/story-loader; this file is names
 * only so the compiler stays platform-free.
 *
 * Public interface: KIND_NOUNS, TRAIT_ADJECTIVES, STATE_ADJECTIVES,
 * PLATFORM_STATE_PAIRS, STARTS_STATE_PAIRINGS, CHANGE_STATE_PAIRINGS, EVENT_VERBS,
 * PRONOUN_WORDS, PRONOUN_CASES.
 * Owner context: @sharpee/chord (language frontend; browser-safe).
 * Growing any of these sets is a grammar change — owner approval via
 * docs/architecture/chord-grammar-changes.md.
 */

/**
 * v1 kind nouns (take an article: `a room`). A plain object is `a thing`
 * (ADR-359 D1); `thing` is also the parent of every kind but `room` and
 * `region` when a condition classifies (`is a thing`).
 */
export const KIND_NOUNS: ReadonlySet<string> = new Set([
  'thing',
  'room',
  'door',
  'person',
  'container',
  'supporter',
  'region', // ratchet R1 (ADR-236 D1, 2026-07-17) — named room group; membership via `containing`
  'vehicle', // ADR-366 D1 (2026-10-18) — enterable by construction; its movement model is its own lines
]);

/** v1 trait adjectives (bare, no article). */
export const TRAIT_ADJECTIVES: ReadonlySet<string> = new Set([
  'scenery',
  'wearable',
  'readable',
  'openable',
  'lockable',
  'switchable',
  'edible',
  'pushable',
  'pullable',
  'light-source',
  'plural', // ADR-409 D1 — every thing and door is declared `plural` or `singular` (a person may be); `plural of <singular>` writes the other form
  'singular', // ADR-409 D1, D8 — the name is the singular (IdentityTrait.singular and .plural are both filled from the IR's forms); `singular of <plural>` writes the other form
  'dark',
  'enterable', // ADR-218 §1a (ratchet F1) — composes EnterableTrait; always explicit
  'climbable', // ADR-218 §1a (ratchet F2) — composes ClimbableTrait
  'cuttable', // ADR-230 D3c — composes CuttableTrait; `with tool <entity>` config; requires a cut implementation
  'diggable', // ADR-230 Phase 6 — composes DiggableTrait; same tool config + implementation rule as cuttable
  'drinkable', // ratchet G1 (2026-07-17) — composes EdibleTrait with liquid=true (drunk, not eaten)
  'concealed', // ratchet G2 (2026-07-17) — marker: IdentityTrait.concealed = true; searching reveals
  'hiding-spot', // ratchet G3 (2026-07-17) — composes ConcealmentTrait; bare = all positions, `with position <word>` narrows
  'proper', // ratchet H1 (ADR-242 D1, 2026-07-19) — person-only, unconditional: IdentityTrait.properName (bare name, no article)
  'open-inventory', // GH #313 (2026-09-03) — composes OpenInventoryTrait: what the holder carries is reachable, not just visible (ADR-273 D4 opt-in)
  'unlisted', // 2026-09-06 — marker: IdentityTrait.contentsUnlisted = true; a holder whose contents its own prose describes — the room never prints "On/In the X you see …"; the contents stay in scope
  'costs', // ADR-372 D5 — `costs <amount> <currency>`: composes PurchasableTrait; the buying behavior spends the buyer's counter named by the currency
  'flammable', // ADR-371 D2 — composes FlammableTrait; `with the <tool>` config; requires exactly one burning implementation (cutting's shape)
  'settable', // ADR-371 D3 — marker: the thing's own `states, reversible:` line is its dial; the loader registers the setting behavior; requires that line (analyzer gates)
  'transparent', // ADR-369 D1 — marker: ContainerTrait.isTransparent = true; container blocks only, unconditional (analyzer gates); a closed one still shows its contents
  'attached', // ADR-373 D1 — `attached to <the thing>`: composes AttachedTrait; taking refuses it, pulling detaches it when detachable
  'detachable', // ADR-373 D1 — marker beside `attached to` only (analyzer gate): AttachedTrait.detachable = true
  'breakable', // ADR-373 D2 — composes BreakableTrait; attacking breaks it; `broken` reads it
  'powered', // ADR-374 D10 — `powered by <the thing> [and <the thing>]`: SwitchableTrait.powerSourceIds; switchable containers only (analyzer gates); has power while every source is inside it
  'listener', // ADR-374 D6 — composes ListenerTrait (ADR-172): it hears the story's sounds; `after hearing the <sound>` reacts
  'night-vision', // ADR-374 D3 — person-only, unconditional marker: NightVisionTrait; the visibility gates and the observer's own view read it
  'acute-hearing', // ADR-401 D1 — person-only, unconditional marker: AcuteHearingTrait; it hears through every exit and wall, not only the audible ones, and `after hearing the <sound>` reacts
  'fragile', // ADR-373 D4 — marker beside `breakable` only (analyzer gate): BreakableTrait.fragile = true; dropping on a floor or throwing breaks it
  'smelly', // ADR-392 D6 — composes ScentTrait at `strong`: its scent escapes a closed container; no gate
  'loud', // ADR-392 D6 — composes SoundingTrait at `raised` (ADR-172's VolumeTier): it is heard from inside a closed container; no gate
]);

/**
 * Standard pronoun sets (ADR-242 D5) — the four rows the lang-{locale}
 * assembler ships. A `pronouns <word>` person line accepts these or a
 * story-defined named set (`define pronouns <name>`); defining a set that
 * shadows one of these is an error.
 */
export const PRONOUN_WORDS: ReadonlySet<string> = new Set(['he', 'she', 'it', 'they']);

/**
 * The five case rows of a `define pronouns` block (ADR-242 D7, ruled Q-1)
 * — exactly the cases the assembler's pronoun table keys. All five are
 * required; order is free (named rows, not positional).
 */
export const PRONOUN_CASES: ReadonlyArray<string> = ['subject', 'object', 'possessive', 'possessive-pronoun', 'reflexive'];

/**
 * State adjectives (ratchet D1): `is [not] <adj>` predicates read live from
 * world trait state (OpenableTrait.isOpen, LockableTrait.isLocked,
 * SwitchableTrait.isOn, the worn relation, computed light) — derivable,
 * never stored. Same closed-catalog governance as TRAIT_ADJECTIVES.
 */
export const STATE_ADJECTIVES: ReadonlySet<string> = new Set([
  'open',
  'closed',
  'locked',
  'unlocked',
  'on',
  'off',
  'worn',
  'lit',
  'broken', // ADR-373 D2 — BreakableTrait.broken
  'attached', // ADR-373 D1 — AttachedTrait.attachedTo set and not loose
]);

/**
 * Platform-owned state pairs (ratchet D9 ring 2): a declared state set
 * reproducing one of these shadows a derivable fact — the fix-it names the
 * trait to compose instead.
 */
export const PLATFORM_STATE_PAIRS: ReadonlyArray<{ pair: [string, string]; trait: string }> = [
  { pair: ['open', 'closed'], trait: 'openable' },
  { pair: ['locked', 'unlocked'], trait: 'lockable' },
  { pair: ['on', 'off'], trait: 'switchable' },
  { pair: ['lit', 'unlit'], trait: 'light-source' },
  { pair: ['worn', 'unworn'], trait: 'wearable' },
  { pair: ['whole', 'broken'], trait: 'breakable' }, // ADR-373 D2
];

/**
 * `starts <state>` initializer pairings (ADR-231 D5a, approved 2026-07-17):
 * each accepted state word after `starts` on a composition line, mapped to
 * the trait adjective that must be composed on the same entity — the
 * analyzer's pairing gate (`analysis.starts-state-pairing`). The state
 * adjective is an *initializer* of the trait's initial-value field, never
 * stored story state (the shadow-state ratchet survives: `locked`, `open`,
 * `on`, … stay derivable). Future stateful traits extend this table, not
 * the code. Platform field mappings (`isLocked`, `isOpen`, `isOn`) live in
 * @sharpee/story-loader, keeping this file names-only.
 */
export const STARTS_STATE_PAIRINGS: ReadonlyMap<string, string> = new Map([
  ['locked', 'lockable'],
  ['unlocked', 'lockable'],
  ['closed', 'openable'],
  ['open', 'openable'],
  ['off', 'switchable'],
  ['on', 'switchable'],
  ['broken', 'breakable'], // ADR-373 D7
  ['lit', 'light-source'], // ADR-374 D9 — a flame light can begin lit or not
  ['unlit', 'light-source'],
]);

/**
 * `change <thing> to <state>` platform words (GH #707): every `starts` word,
 * plus `whole`, which no initializer needs because a breakable thing begins
 * whole. On a thing that declares no state of that name, the word writes the
 * paired trait's field and so needs that trait composed
 * (`analysis.change-state-pairing`). A declared state of the same name wins
 * the word. `worn` and `attached` are absent: each needs a second thing.
 * The field writes live in @sharpee/story-loader (PLATFORM_STATE_WRITES).
 */
export const CHANGE_STATE_PAIRINGS: ReadonlyMap<string, string> = new Map([
  ...STARTS_STATE_PAIRINGS,
  ['whole', 'breakable'],
]);

/**
 * Event verbs entity `on`/`after` clauses recognize beyond action gerunds
 * (the curated event-selector map's language side; the if.event.* bindings
 * are the loader's side of Interface Contract 2). Gerund register since
 * the ownership package (ratchet D3): `after entering it`.
 * `leaving` (ratchet R3, ADR-236 D6) exists only as a region crossing
 * reaction — the loader refuses it on any other owner.
 */
export const EVENT_VERBS: ReadonlySet<string> = new Set(['entering', 'leaving', 'hearing']);

/**
 * Event verbs whose clause names its object as a tail with no actor before
 * it (ADR-374 D6): `after hearing the depot-klaxon` in a listener's own
 * block — the hearer is the owner, so there is no actor to write. The one
 * exception to the head rule that a tail needs an actor and a gerund
 * before it (parser `splitCounterpartTail`); a closed list, never guessed.
 */
export const TAILED_EVENT_VERBS: ReadonlySet<string> = new Set(['hearing']);

/**
 * Client capability flags (ADR-216 `client has <capability>` and channel
 * `gated by` lines), in Chord spelling — hyphenated words mapping
 * mechanically to the platform's camelCase `ClientCapabilities` boolean
 * keys (`split-pane` → `splitPane`). `text` is excluded: it is always
 * true and cannot gate. The loader-side conformance test pins this list
 * against the platform's real flag set.
 */
export const CLIENT_CAPABILITY_FLAGS: ReadonlySet<string> = new Set([
  'images',
  'animations',
  'video',
  'sound',
  'music',
  'speech',
  'split-pane',
  'status-bar',
  'sidebar',
  'clickable-text',
  'clickable-image',
  'drag-drop',
  'transitions',
  'layers',
  'custom-fonts',
  // ADR-310 D12 / ADR-298-era amendment 2026-08-15: the author-surface
  // gate — lets a story gate its own introspection channels the same way
  // the platform gates the `character` channel.
  'author-channels',
]);


/**
 * ADR-271 D1: the closed set of scope-constraint requirement words —
 * `the <slot> must be <requirement>` in a `define action` — each mapped to
 * the NAME of the parser-side ScopeBuilder predicate it enforces. Chord
 * validates the WORD here (platform-free); a word absent from this table is
 * `analysis.unknown-requirement`. @sharpee/story-loader owns turning the
 * predicate name into the actual `.where()` ScopeBuilder call (Interface
 * Contract, like the chain-alias ACL above). One table, two consumers —
 * the word set and the predicate mapping cannot drift.
 */
export const SCOPE_REQUIREMENT_PREDICATES = {
  reachable: 'touchable',
  visible: 'visible',
  held: 'carried',
  remembered: 'remembered',
} as const;

/** A supported scope-constraint requirement word (ADR-271 D1). */
export type ScopeRequirementWord = keyof typeof SCOPE_REQUIREMENT_PREDICATES;

/** Chord capability word → the platform's camelCase key (`split-pane` → `splitPane`). */
export function capabilityKeyOf(word: string): string {
  return word.replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
}

/**
 * ADR-255 Interface Contract 3 (names side): the closed set of curated kebab
 * aliases valid in `override message <alias>` — one per standard-action message
 * id in lang-en-us. Names only; the alias → `if.action.*` binding lives in
 * `@sharpee/story-loader`. The data (and its generation rule) is in
 * `message-alias-catalog.ts`; re-exported here so the analyzer reads the ACL
 * vocabulary through the single catalog surface.
 */
export { MESSAGE_OVERRIDE_ALIASES } from './message-alias-catalog.js';
