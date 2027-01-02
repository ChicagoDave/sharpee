/**
 * arrange.ts — the arrange primitive: a pin expression performed as a
 * write against a live world.
 *
 * Purpose: a derived rule test (ADR-356) proves a rule IN a state, and it
 * gets there by arranging the state directly — never by playing to it.
 * `arrange(world, expression)` takes an expression in the pin grammar
 * (`./pin-grammar.ts`, the same parser the assertion core reads claims
 * with) and performs the one write it names: a loader state key, a move,
 * or a trait flag. Nothing else. The runner that calls it never touches a
 * `chord.*` key itself, which keeps the promise `state-keys.ts` makes.
 *
 * The floor, and exactly the floor:
 *   story.state = <phase>                     → the story-phase key
 *   [the] <name> is <state>                   → the entity's declared-state key — or the
 *                                               trait's field, when <state> is a platform
 *                                               state word (open/closed, locked/unlocked,
 *                                               on/off, lit/unlit, broken/whole) and the
 *                                               entity has the trait (those words are read
 *                                               off the trait, so the write goes there too,
 *                                               as `change` writes it)
 *   [the] <owner>'s <group> is <state>        → the key of that state group (ADR-423 change 13)
 *   [machine] <machine> is <state>            → the machine's key (ADR-423 change 16)
 *   the story is <state>                      → the story-phase key
 *   <entity>.location = <place>               → a placement — into the place, or, when
 *                                               the place is a region, into the first
 *                                               room declared in it (the documented
 *                                               witness, as an `or` is arranged by its
 *                                               leftmost operand; GH #538)
 *   <entity>.inventory|contents contains <x>  → a placement into the entity
 *   <entity>.isOpen|isLocked|isOn = true|false → the trait flag
 *   <timer> has started|expired               → the timer's record
 *   [the] <owner> [trait <t>] <head> [#n] occurrence = <k>
 *                                             → the clause's firing counter, so its
 *                                               next firing is the (k+1)-th (ordinal
 *                                               bodies; 2026-10-11; the head spelling
 *                                               since ADR-388 D7)
 *
 * A timer write mirrors the runtime's own verbs (`runtime/timers.ts`).
 * `has started` on an idle timer writes a running record stamped with the
 * current turn — `context.turn`, which the caller supplies, since a world
 * does not know what turn it is — so the timer, like one a story `start`
 * began, steps for the first time on the turn after; on a timer already
 * started it writes nothing, as `start` writes nothing. `has expired`
 * keeps the record and flips its phase, as expiry does; on an idle timer
 * it writes the expired record `interrupt` never would, because arranging
 * means making the state hold. A timer the story does not declare cannot
 * be told from the world alone — an absent record is what idle looks like
 * — so the write is honoured as named; a caller's expressions come from
 * the IR, which declares every timer they name.
 *
 * A placement is world construction, as it is at load: it goes through the
 * author model, which bypasses runtime containment rules (a closed trunk
 * may be arranged to hold its contents), and a placed entity that a Chord
 * `remove` had taken offstage is revived, exactly as the runtime's own
 * `move` revives it.
 *
 * `arrange` never throws and never guesses. A result is `{ arranged: true }`
 * or `{ arranged: false, shape, detail? }`, where `shape` names the form:
 * one of the two non-floor shapes the grammar recognizes and this floor
 * does not write (`topic-history`, `timer-position`), or the
 * two read-only claim kinds (`emitted`, `gone`);
 * `negation` for a negated form, which names no single
 * state to arrange; or `unrecognized`, for text no form matches and for a
 * floor form the world cannot honour — an entity the story does not
 * declare, a state on an entity that declares none, a flag on an entity
 * without the trait. `detail` says which. The runner owns the distinction
 * between a SKIPPED branch and a failed one: it built the expression, so
 * an `unrecognized` on a form it knows it wrote is a fact about the world,
 * not the grammar.
 *
 * Names resolve against the world alone: `player` is the role holder; any
 * other name is tried as a compiled IR id (the attribute the loader stamps
 * on every entity it builds), then a world id, then a display name or
 * alias.
 *
 * Public interface: arrange(), ArrangeContext, ArrangeResult, ArrangeShape.
 * Owner context: @sharpee/story-loader — the owner of the keys and the
 * grammar; ADR-356 Q-1 put the primitive here for that reason.
 *
 * References: ADR-356 D2 (arrange, never play; the floor; never throws,
 * never guesses), Q-1 (home), Q-2 (the floor and the SKIPPED shapes; timer
 * phase joined the floor by the amendment of 2026-09-27), AC-5 (no writer
 * of loader keys outside this package); ADR-325 D3 (timer verbs and
 * records), Z6 as amended (a move back into the world revives a gone
 * entity).
 */

import {
  AuthorModel,
  IdentityTrait,
  LockableTrait,
  OpenableTrait,
  RoomTrait,
  SwitchableTrait,
  TraitType,
  type IFEntity,
  type WorldModel,
} from '@sharpee/world-model';
import { clauseHeadId, groupsHolding, type IRStateGroup, type StoryIR } from '@sharpee/chord';
import { machineNameOf, parsePin, type ParsedPin } from './pin-grammar.js';
import { PLATFORM_STATE_WRITES } from './platform-state-writes.js';
import {
  CHORD_GONE_PREFIX,
  CHORD_IR_ID_ATTRIBUTE,
  CHORD_TRAIT_PREFIX,
  IDLE_TIMER_RECORD,
  clauseOccurrenceKey,
  machineKey,
  stateGroupKey,
  timerKey,
  type TimerRecord,
} from './state-keys.js';
import { PLAYER_SENTINEL } from './state-keys.js';

/** The named reasons an expression is not arranged. */
export type ArrangeShape =
  | 'topic-history'
  | 'timer-position'
  | 'emitted'
  | 'gone'
  | 'negation'
  | 'unrecognized';

/** The outcome of one arrange call. */
export type ArrangeResult =
  | { arranged: true }
  | { arranged: false; shape: ArrangeShape; detail?: string };

/** What a write may need beyond the world. */
export interface ArrangeContext {
  /** The engine's current turn: a timer started now is stamped with it and steps first on the turn after. */
  turn?: number;
  /**
   * The story the world was built from. A state write needs it: the world
   * holds the state a thing is in, and only the story says which states it
   * may be in, and in which group (issue 1037).
   */
  ir?: Pick<StoryIR, 'entities' | 'story' | 'machines'>;
}

/** The three trait flags the floor writes, by the pin property that names each. */
const FLAG_WRITERS: Record<string, (entity: IFEntity, value: boolean) => boolean> = {
  isOpen(entity, value) {
    const trait = entity.get(TraitType.OPENABLE) as OpenableTrait | undefined;
    if (!trait) return false;
    trait.isOpen = value;
    return true;
  },
  isLocked(entity, value) {
    const trait = entity.get(TraitType.LOCKABLE) as LockableTrait | undefined;
    if (!trait) return false;
    trait.isLocked = value;
    return true;
  },
  isOn(entity, value) {
    const trait = entity.get(TraitType.SWITCHABLE) as SwitchableTrait | undefined;
    if (!trait) return false;
    trait.isOn = value;
    return true;
  },
};

/**
 * Perform one pin expression as a write against the world.
 *
 * @param world the live world — freshly booted, for a derived test
 * @param expression a pin expression in the floor grammar
 * @param context the current turn, for a timer start; nothing else needs it
 * @returns `{ arranged: true }`, or the named reason it was not
 */
export function arrange(world: WorldModel, expression: string, context: ArrangeContext = {}): ArrangeResult {
  const pin = parsePin(expression);
  switch (pin.kind) {
    case 'unrecognized':
      return { arranged: false, shape: 'unrecognized', detail: `no form matches "${expression}"` };
    case 'topic-history':
    case 'timer-position':
      return { arranged: false, shape: pin.kind };
    case 'timer-phase':
      return arrangeTimerPhase(world, pin, context);
    case 'occurrence':
      return arrangeOccurrence(world, pin);
    case 'gone':
      // A group's own state called `gone` is a state like any other.
      if (pin.group && !pin.negated && !resolveEntity(world, pin.name)) return arrangeDeclaredState(world, { ...pin, kind: 'declared-state', state: 'gone' }, context);
      return { arranged: false, shape: pin.kind, detail: `"${expression}" is a claim, not a state to arrange` };
    case 'emitted':
      // A claim the assertion core reads (ADR-356 D3); nothing arranges it.
      return { arranged: false, shape: pin.kind, detail: `"${expression}" is a claim, not a state to arrange` };
    case 'story-state':
      if (pin.operator === '!=') return negation(expression);
      return arrangeGroup(world, 'story', context.ir?.story.stateGroups, undefined, pin.state);
    case 'declared-state':
      if (pin.negated) return negation(expression);
      if (pin.name === 'story') return arrangeGroup(world, 'story', context.ir?.story.stateGroups, undefined, pin.state);
      return arrangeDeclaredState(world, pin, context);
    case 'location':
      if (pin.operator === '!=') return negation(expression);
      return arrangePlacement(world, pin.entity, pin.place);
    case 'contains':
      if (pin.operator === 'not-contains') return negation(expression);
      if (pin.collection !== 'inventory' && pin.collection !== 'contents') {
        return unrecognized(`"${pin.collection}" is not a collection the floor arranges (inventory, contents)`);
      }
      return arrangePlacement(world, pin.item, pin.entity);
    case 'property':
      if (pin.operator === '!=') return negation(expression);
      return arrangeFlag(world, pin);
  }
}

function negation(expression: string): ArrangeResult {
  return { arranged: false, shape: 'negation', detail: `"${expression}" names no single state to arrange` };
}

function unrecognized(detail: string): ArrangeResult {
  return { arranged: false, shape: 'unrecognized', detail };
}

/**
 * Put one state group of an owner in a state. Refused when the owner has no
 * such group, when the group does not have the word, and when the bare word
 * is in two groups.
 */
function arrangeGroup(world: WorldModel, owner: string, groups: readonly IRStateGroup[] | undefined, named: string | undefined, state: string): ArrangeResult {
  if (groups === undefined) return unrecognized(`no story was given, so what states "${owner}" has is not known`);
  if (groups.length === 0) return unrecognized(owner === 'story' ? 'this story declares no states' : `"${owner}" declares no states`);
  const meant = named === undefined ? groupsHolding(groups, state) : groups.filter((g) => g.name === named && g.states.includes(state));
  if (meant.length === 0) return unrecognized(`"${owner}${named === undefined ? '' : `'s ${named}`}" has no state "${state}"`);
  if (meant.length > 1) return unrecognized(`"${state}" is a state in more than one group of "${owner}": ${meant.map((g) => `"${owner}'s ${g.name}"`).join(', ')}`);
  world.setStateValue(stateGroupKey(owner, meant[0].name), state);
  return { arranged: true };
}

/**
 * `[the] <name> is <state>` — the trait's field when the word is a platform
 * state word of a trait the entity carries, else the declared-state key of
 * a Chord entity that declares states.
 *
 * A platform state word is never stored as story state (ratchet D1), so
 * arranging one writes the trait, and the declared state beside it — a
 * furnace's `hot` next to its `closed` — survives. The write is the
 * `change` statement's own row of PLATFORM_STATE_WRITES, so an arranged
 * `lit` is the `lit` a story's clause would have written: the switch and
 * the flame of a switchable light move together.
 */
function arrangeDeclaredState(world: WorldModel, pin: Extract<ParsedPin, { kind: 'declared-state' }>, context: ArrangeContext): ArrangeResult {
  const { name, state } = pin;
  const whole = resolveEntity(world, name);
  if (!whole && pin.group) {
    if (pin.group.owner === 'story') return arrangeGroup(world, 'story', context.ir?.story.stateGroups, pin.group.name, state);
    const owner = resolveEntity(world, pin.group.owner)?.attributes[CHORD_IR_ID_ATTRIBUTE];
    if (typeof owner !== 'string') return unrecognized(`entity "${pin.group.owner}" not found`);
    return arrangeGroup(world, owner, groupsOf(context, owner), pin.group.name, state);
  }
  const machine = whole ? undefined : context.ir?.machines.find((m) => machineNameOf(m.name) === machineNameOf(name));
  if (machine) {
    if (!machine.states.some((s) => s.name === state)) return unrecognized(`the machine "${machine.name}" has no state "${state}"`);
    world.setStateValue(machineKey(machine.name), state);
    return { arranged: true };
  }
  const entity = whole;
  if (!entity) return unrecognized(`entity "${name}" not found`);
  const platformWrite = PLATFORM_STATE_WRITES.get(state);
  if (platformWrite && entity.has(platformWrite.traitType)) {
    platformWrite.set(entity);
    return { arranged: true };
  }
  const irId = entity.attributes[CHORD_IR_ID_ATTRIBUTE];
  if (typeof irId !== 'string') {
    return unrecognized(`"${name}" is not a Chord entity (no IR id), so it has no states`);
  }
  return arrangeGroup(world, irId, groupsOf(context, irId), undefined, state);
}

/** A thing's state groups, as the story declares them. */
function groupsOf(context: ArrangeContext, irId: string): readonly IRStateGroup[] | undefined {
  return context.ir?.entities.find((e) => e.id === irId)?.stateGroups;
}

/**
 * A placement: `thing` goes into `place` through the author model, and a
 * gone flag on the thing is cleared, as the runtime's `move` clears it.
 *
 * A region is a place a thing can be IN (the evaluator answers `is in
 * <region>` by membership) but not a place a thing can be MOVED to: rooms
 * join it by `RoomTrait.regionId`, and nothing is contained by it. So the
 * write lands in the region's first room — the first, in the world's own
 * order, which is the loader's declaration order — one witness, stated
 * here, never chosen afresh. A region holding no rooms is refused by name.
 */
function arrangePlacement(world: WorldModel, thingName: string, placeName: string): ArrangeResult {
  const thing = resolveEntity(world, thingName);
  if (!thing) return unrecognized(`entity "${thingName}" not found`);
  let place = resolveEntity(world, placeName);
  if (!place) return unrecognized(`entity "${placeName}" not found`);
  if (place.has(TraitType.REGION)) {
    const regionId = place.id;
    const firstRoom = world.getAllEntities().find((entity) => (entity.get(TraitType.ROOM) as RoomTrait | undefined)?.regionId === regionId);
    if (!firstRoom) return unrecognized(`"${placeName}" is a region holding no rooms`);
    place = firstRoom;
  }
  const author = new AuthorModel(world.getDataStore(), world);
  author.moveEntity(thing.id, place.id);
  const irId = thing.attributes[CHORD_IR_ID_ATTRIBUTE];
  if (typeof irId === 'string' && world.getStateValue(CHORD_GONE_PREFIX + irId) === true) {
    world.setStateValue(CHORD_GONE_PREFIX + irId, false);
  }
  return { arranged: true };
}

/**
 * `<timer> has started|expired` — the timer's record, written as the
 * runtime's verbs write it: a start stamps the current turn, expiry keeps
 * the record and flips its phase. A phase that already holds is left as
 * it is.
 */
function arrangeTimerPhase(world: WorldModel, pin: Extract<ParsedPin, { kind: 'timer-phase' }>, context: ArrangeContext): ArrangeResult {
  const key = timerKey(pin.timer);
  const record = (world.getStateValue(key) as TimerRecord | undefined) ?? IDLE_TIMER_RECORD;
  if (pin.what === 'started') {
    if (record.phase !== 'idle') return { arranged: true };
    if (context.turn === undefined) {
      return unrecognized(`starting ${pin.timer} needs the current turn, and the caller supplied none`);
    }
    const started: TimerRecord = { phase: 'running', turn: null, spent: 0, startedTurn: context.turn };
    world.setStateValue(key, started);
    return { arranged: true };
  }
  if (record.phase === 'expired') return { arranged: true };
  const expired: TimerRecord = { ...record, phase: 'expired' };
  world.setStateValue(key, expired);
  return { arranged: true };
}

/**
 * `[the] <owner> [trait <trait>] <head> [#n] occurrence = <k>`: the clause's
 * firing counter set to k, so its next firing is the (k+1)-th. The owner
 * is `story` or an entity the loader built; a trait clause's owner must
 * carry the trait. The head is honoured as named — a world holds no clause
 * list to check it against, and a caller's expressions come from the IR,
 * which gives every clause they name its head (ADR-388 D2, D7).
 */
function arrangeOccurrence(world: WorldModel, pin: Extract<ParsedPin, { kind: 'occurrence' }>): ArrangeResult {
  if (pin.ordinal !== undefined && (!Number.isInteger(pin.ordinal) || pin.ordinal < 1)) {
    return unrecognized(`"#${pin.ordinal}" is not a clause ordinal (the first identical head is #1)`);
  }
  let owner: string;
  if (pin.owner === 'story') {
    owner = 'story';
  } else {
    const entity = resolveEntity(world, pin.owner);
    if (!entity) return unrecognized(`entity "${pin.owner}" not found`);
    const irId = entity.attributes[CHORD_IR_ID_ATTRIBUTE];
    if (typeof irId !== 'string') return unrecognized(`"${pin.owner}" is not a Chord entity, so it has no clauses`);
    if (pin.trait !== undefined && !entity.has(CHORD_TRAIT_PREFIX + pin.trait)) {
      return unrecognized(`"${pin.owner}" does not carry the trait ${pin.trait}`);
    }
    owner = irId;
  }
  const head = clauseHeadId(pin.head, pin.ordinal);
  const key = pin.trait === undefined ? clauseOccurrenceKey(`${owner}.${head}`) : clauseOccurrenceKey(`trait.${pin.trait}.${head}`, owner);
  world.setStateValue(key, pin.count);
  return { arranged: true };
}

/** `<entity>.isOpen|isLocked|isOn = true|false`. */
function arrangeFlag(world: WorldModel, pin: Extract<ParsedPin, { kind: 'property' }>): ArrangeResult {
  const writer = FLAG_WRITERS[pin.property];
  if (!writer) {
    return unrecognized(`"${pin.property}" is not a flag the floor arranges (isOpen, isLocked, isOn)`);
  }
  if (pin.value !== 'true' && pin.value !== 'false') {
    return unrecognized(`"${pin.value}" is not a flag value (true, false)`);
  }
  const entity = resolveEntity(world, pin.entity);
  if (!entity) return unrecognized(`entity "${pin.entity}" not found`);
  if (!writer(entity, pin.value === 'true')) {
    return unrecognized(`"${pin.entity}" has no trait carrying ${pin.property}`);
  }
  return { arranged: true };
}

/**
 * Resolve a pin name against the world: the player, an IR id, a world id,
 * a display name, an alias — in that order.
 */
function resolveEntity(world: WorldModel, name: string): IFEntity | undefined {
  if (name === PLAYER_SENTINEL && world.hasPlayerCharacter) return world.playerCharacter;
  const byWorldId = world.getEntity(name);
  if (byWorldId) return byWorldId;
  let byName: IFEntity | undefined;
  for (const entity of world.getAllEntities()) {
    if (entity.attributes[CHORD_IR_ID_ATTRIBUTE] === name) return entity;
    if (byName) continue;
    if (entity.name === name) {
      byName = entity;
      continue;
    }
    const identity = entity.get(TraitType.IDENTITY) as IdentityTrait | undefined;
    if (identity && (identity.name === name || identity.aliases?.includes(name))) byName = entity;
  }
  return byName;
}
