/**
 * pin-grammar.ts — the one parser of the `states:` pin grammar.
 *
 * Purpose: turn a pin expression — the text a tree-document card, a
 * `[STATE:]` line, or a derived rule test writes — into a structured form,
 * so that the assertion core can READ it as a claim and `arrange()` can
 * WRITE it as a command from one recognition step. Two consumers, one
 * grammar, one parser: the read direction lives in
 * `@sharpee/transcript-tester`'s assertion core, the write direction in
 * `./arrange.ts`, and neither carries a regex of its own.
 *
 * This module is pure and dependency-free: no world, no IR, no platform
 * import. It is published on its own subpath (`@sharpee/story-loader/
 * pin-grammar`) so the browser-bundled assertion core can import it without
 * pulling the loader's runtime in behind it.
 *
 * The forms, tried in this order (a timer is its one-token qualified key,
 * `player.bell`; a topic is a name):
 *   story.state = <phase> / story.state != <phase>         → story-state
 *   [the] <owner> [trait <trait>] <on|after> <action> [<sound>] [by <actor>]
 *       [to <value>] [with <counterpart>] [#<n>] occurrence = <k>
 *                                                          → occurrence
 *   <topic> asked once|again|many times                    → topic-history
 *   <topic> was discussed                                  → topic-history
 *   <timer> has started / <timer> has expired              → timer-phase
 *   <timer> at <named-turn>                                → timer-position
 *   <entity>.location = <place> (or !=)                    → location
 *   <entity>.<property> = <value> (or !=)                  → property
 *   <entity>.<collection> contains <item> (or not-contains) → contains
 *   emitted <message-id>                                   → emitted
 *   [the] <name> is gone / is not gone                     → gone
 *   [the] <name> is <state> / [the] <name> is not <state>  → declared-state
 *   [the] <owner>'s <group> is [not] <state>               → declared-state, with `group`
 *     (`are` is read as `is` in both, for a plural thing)
 *   machine <name> is [not] <state>                        → declared-state; the word
 *     `machine` says it is the machine, where a thing has the name too
 *   anything else                                          → unrecognized
 *
 * An entity head in the dotted forms is any text up to the LAST dot before
 * the property — a display name with spaces (`silver brooch.location`, the
 * Chord spelling), a single word (`player`, `lamp`), or a compiled IR id
 * (`silver-brooch`); `\w+` admitted neither of the first two (GH #375). Two
 * non-floor shapes (topic-history, timer-position) are recognized so that
 * a consumer can NAME them; no consumer writes them yet, and the assertion
 * core does not read them. `timer-phase` left that list on 2026-09-27 and
 * `occurrence` on 2026-10-11 (ADR-356 D2 as amended): the assertion core
 * reads each and `arrange` writes each. An occurrence names a clause by its
 * owner (an entity, or `story`), the trait it is declared on when it is a
 * trait clause, and its head as the author would say it — kind, action,
 * the sound heard, `by` the actor, `to` the value, `with`
 * the counterpart, and `#n` when the root has several clauses with that
 * head (ADR-388 D7); the count is the number of firings so far. The head
 * is returned as words; composing the clause id from them is
 * `@sharpee/chord`'s `clauseHeadId`, which this grammar does not import —
 * it stays dependency-free. `emitted` and `gone` are
 * the two claim kinds ADR-356 D3 adds: read by the assertion core (`gone`
 * off the world, `emitted` off the turn's events), written by nothing —
 * `arrange` names them as it names the non-floor shapes.
 *
 * An `emitted` id is written in the Chord spelling (`media-ambient-play`)
 * while the platform emits its dotted type (`media.ambient.play`), so this
 * subpath also re-exports `translateEventId` — `./event-id-map.ts`, as pure
 * as this file — for the assertion core to read an `emitted` claim with
 * (GH #714). It is the one relative import here.
 *
 * Public interface: parsePin(), ParsedPin, CharacterWordRead, StatePinRead, PinClauseHead, PinOperator,
 * PinShape; translateEventId() (re-exported).
 * Owner context: @sharpee/story-loader — the loader owns the state this
 * grammar addresses, so it owns the grammar.
 *
 * References: ADR-356 D2 (the arrange grammar is the pin grammar the
 * assertion core evaluates, and exactly those forms); ADR-340 D1 (one
 * evaluator); GH #355 (the Chord-spelled state claim); recurrence #425
 * (hand-duplicated parsers of one grammar — the reason this file exists).
 */

export { translateEventId } from './event-id-map.js';

/**
 * What the story answers when asked whether a character's word holds of
 * someone (`Alice is angry`): a mood, a threat, a pressure band,
 * `interrupted` or `asked`. A `<name> is <state>` pin is read through it.
 */
export type CharacterWordRead =
  | { kind: 'holds' }
  /** Another word of the same sort holds: `calm`, asked about `angry`. */
  | { kind: 'other'; word: string }
  | { kind: 'not-interrupted' }
  /** A thing, or a person with none of the lines that give one a character. */
  | { kind: 'no-character' }
  /** `asked`, which holds only while a character's line is being chosen. */
  | { kind: 'only-while-choosing' };

/**
 * What the story answers when a pin asks which state an owner is in: the
 * state of the group the pin means, or why no one group is meant (ADR-423
 * change 13).
 */
export type StatePinRead =
  | { kind: 'state'; actual: string }
  /** The bare word is a state in more than one group; the pin has to name one. */
  | { kind: 'ambiguous'; groups: string[] }
  /** The owner has no group of that name, or several groups and the word is in none. */
  | { kind: 'no-state' };

/** The equality operators the dotted forms take. */
export type PinOperator = '=' | '!=';

/** Every shape the grammar recognizes, plus the one it does not. */
export type PinShape = ParsedPin['kind'];

/** A pin expression, recognized. */
export type ParsedPin =
  /** `story.state = <phase>` — the story's own phase. */
  | { kind: 'story-state'; operator: PinOperator; state: string }
  /** `<entity>.location = <place>` — where the entity is. */
  | { kind: 'location'; entity: string; operator: PinOperator; place: string }
  /** `<entity>.<property> = <value>` — any other property, the flags included. */
  | { kind: 'property'; entity: string; property: string; operator: PinOperator; value: string }
  /** `<entity>.<collection> contains <item>` — inventory or contents. */
  | { kind: 'contains'; entity: string; collection: string; operator: 'contains' | 'not-contains'; item: string }
  /**
   * `[the] <name> is [not] <state>` — a Chord entity's declared state, a
   * machine's, or `the story is <state>`. `group` is there when the name
   * reads as `<owner>'s <group>` (ADR-423 change 13). A thing may have such
   * a name itself (`Walter's hat`), and only the story can say, so `name` is
   * always the whole text: a consumer tries it first, then `group`.
   */
  | { kind: 'declared-state'; name: string; negated: boolean; state: string; group?: { owner: string; name: string } }
  /** `emitted <message-id>` — the turn emitted this phrase, refusal or event (ADR-356 D3). Read, not written. */
  | { kind: 'emitted'; messageId: string }
  /** `[the] <name> is [not] gone` — a Chord `remove` has taken the entity out of play (ADR-356 D3). Read, not written. `group` as in `declared-state`: a group may have a state called `gone`. */
  | { kind: 'gone'; name: string; negated: boolean; group?: { owner: string; name: string } }
  /**
   * `[the] <owner> [trait <trait>] <head> [#<n>] occurrence = <k>` — a clause's
   * firing counter (ordinals). A floor form since 2026-10-11; the head
   * spelling since ADR-388 D7. `head` has the shape of `@sharpee/chord`'s
   * `ClauseHeadWords`, declared structurally here so this module imports
   * nothing.
   */
  | { kind: 'occurrence'; owner: string; trait?: string; head: PinClauseHead; ordinal?: number; count: number }
  /** `<topic> asked once|again|many times` / `<topic> was discussed`. Named, not written. */
  | { kind: 'topic-history'; topic: string; history: 'once' | 'again' | 'many-times' | 'discussed' }
  /** `<timer> has started|expired` — the timer's phase. A floor form since 2026-09-27. */
  | { kind: 'timer-phase'; timer: string; what: 'started' | 'expired' }
  /** `<timer> at <named-turn>` — a timer-driven position. Named, not written. */
  | { kind: 'timer-position'; timer: string; turn: string }
  /** No form matched. */
  | { kind: 'unrecognized' };

/** A clause head as words — the same shape as `@sharpee/chord`'s `ClauseHeadWords`. */
export interface PinClauseHead {
  clauseKind: 'on' | 'after';
  action: string;
  actor?: string;
  sound?: string;
  valueTail?: string;
  counterpart?: string;
}

const STORY_STATE = /^story\.state\s*(=|!=)\s*(\S+)$/;
// Owner (non-greedy, may hold spaces), optional trait, then the head: kind,
// action, an optional bare sound word (anything that is not a marker), then
// the marked tails in the id's order, then an optional `#n`.
const OCCURRENCE =
  /^(?:the\s+)?(.+?)(?:\s+trait\s+([\w-]+))?\s+(on|after)\s+([\w-]+)(?:\s+(?!by\s|to\s|with\s|#|occurrence\s)([\w-]+))?(?:\s+by\s+([\w-]+))?(?:\s+to\s+([\w-]+))?(?:\s+with\s+([\w-]+))?(?:\s+#(\d+))?\s+occurrence\s*=\s*(\d+)$/;
const ASKED = /^(.+?)\s+asked\s+(once|again|many times)$/;
const DISCUSSED = /^(.+?)\s+was\s+discussed$/;
const TIMER_PHASE = /^([\w.-]+)\s+has\s+(started|expired)$/;
const TIMER_POSITION = /^([\w.-]+)\s+at\s+([\w-]+)$/;
const EMITTED = /^emitted\s+(\S+)$/;
const GONE = /^(?:the\s+)?(.+?)\s+is\s+(not\s+)?gone$/;
const DOTTED_EQUALITY = /^(.+)\.([\w-]+)\s*(=|!=)\s*(.+)$/;
const DOTTED_CONTAINS = /^(.+)\.([\w-]+)\s+(contains|not-contains)\s+(.+)$/;
const DECLARED_STATE = /^(?:the\s+)?(.+?)\s+(?:is|are)\s+(not\s+)?(\S+)$/;
const GROUP_OF = /^(?:the\s+)?(.+?)(?:'s|(?<=s)')\s+([\w-]+)$/;

/**
 * A machine's name as a pin or a story may write it: with or without its
 * article, and with or without the word `machine` in front.
 *
 * @param name the name as written
 * @returns the name to compare, in lower case
 */
export function machineNameOf(name: string): string {
  return name.toLowerCase().replace(/^machine\s+/, '').replace(/^(?:the|a|an|some)\s+/, '');
}

/** The owner and the group a name reads as, `<owner>'s <group>`; empty for any other name. */
function groupIn(name: string): { group?: { owner: string; name: string } } {
  const of = name.match(GROUP_OF);
  return of ? { group: { owner: of[1], name: of[2].toLowerCase() } } : {};
}

/**
 * Parse one pin expression.
 *
 * Pure: the same text always yields the same structure, and nothing about
 * the world is consulted — whether the entity exists, whether the state is
 * declared, is the consumer's question. Never throws.
 *
 * @param expression the pin text, as written
 * @returns the recognized form, or `{ kind: 'unrecognized' }`
 */
export function parsePin(expression: string): ParsedPin {
  const storyState = expression.match(STORY_STATE);
  if (storyState) {
    return { kind: 'story-state', operator: storyState[1] as PinOperator, state: storyState[2] };
  }

  const occurrence = expression.match(OCCURRENCE);
  if (occurrence) {
    const [, owner, trait, clauseKind, action, sound, actor, valueTail, counterpart, ordinal, count] = occurrence;
    const head: PinClauseHead = {
      clauseKind: clauseKind as 'on' | 'after',
      action,
      ...(actor === undefined ? {} : { actor }),
      ...(sound === undefined ? {} : { sound }),
      ...(valueTail === undefined ? {} : { valueTail }),
      ...(counterpart === undefined ? {} : { counterpart }),
    };
    return {
      kind: 'occurrence',
      owner: owner.trim(),
      ...(trait === undefined ? {} : { trait }),
      head,
      ...(ordinal === undefined ? {} : { ordinal: Number(ordinal) }),
      count: Number(count),
    };
  }
  const asked = expression.match(ASKED);
  if (asked) {
    const word = asked[2] === 'many times' ? 'many-times' : (asked[2] as 'once' | 'again');
    return { kind: 'topic-history', topic: asked[1].trim(), history: word };
  }
  const discussed = expression.match(DISCUSSED);
  if (discussed) {
    return { kind: 'topic-history', topic: discussed[1].trim(), history: 'discussed' };
  }
  const timerPhase = expression.match(TIMER_PHASE);
  if (timerPhase) {
    return { kind: 'timer-phase', timer: timerPhase[1].trim(), what: timerPhase[2] as 'started' | 'expired' };
  }

  const emitted = expression.match(EMITTED);
  if (emitted) {
    return { kind: 'emitted', messageId: emitted[1] };
  }

  const equality = expression.match(DOTTED_EQUALITY);
  if (equality) {
    const [, rawEntity, property, operator, value] = equality;
    const entity = rawEntity.trim();
    if (property === 'location') {
      return { kind: 'location', entity, operator: operator as PinOperator, place: value.trim() };
    }
    return { kind: 'property', entity, property, operator: operator as PinOperator, value: value.trim() };
  }

  const contains = expression.match(DOTTED_CONTAINS);
  if (contains) {
    const [, rawEntity, collection, operator, item] = contains;
    const entity = rawEntity.trim();
    return { kind: 'contains', entity, collection, operator: operator as 'contains' | 'not-contains', item: item.trim() };
  }

  // `gone` is a reserved state word: `is gone` is the removal claim, never a
  // declared state spelled "gone".
  const gone = expression.match(GONE);
  if (gone) {
    return { kind: 'gone', name: gone[1].trim(), negated: gone[2] !== undefined, ...groupIn(gone[1].trim()) };
  }

  // Tried after the dotted forms so those keep their exact behaviour; the
  // name may carry spaces (`first partner`).
  const declared = expression.match(DECLARED_STATE);
  if (declared) {
    const [, name, negation, state] = declared;
    return {
      kind: 'declared-state',
      name: name.trim(),
      negated: negation !== undefined,
      state,
      ...groupIn(name.trim()),
    };
  }

  // Last, so a declared-state pin whose name contains "at" is never read
  // as a timer; a timer's key is one dotted token (`player.bell`), never a
  // phrase.
  const timerPosition = expression.match(TIMER_POSITION);
  if (timerPosition) {
    return { kind: 'timer-position', timer: timerPosition[1].trim(), turn: timerPosition[2] };
  }

  return { kind: 'unrecognized' };
}
