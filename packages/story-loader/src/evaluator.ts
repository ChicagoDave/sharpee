/**
 * evaluator.ts — the Chord expression evaluator (design.md §5.5, Phase A).
 *
 * Purpose: evaluate IR conditions and values against a live WorldModel —
 * an AST walk, no eval(), no runtime TS. Covers the closed selector
 * subset cloak.story exercises: possessive access (`the player's
 * location`, `its state`), `is <state/trait>`, `is a`, `is in`,
 * `has`/`holds`/`wears`, named conditions, and/or/not, and
 * `one chance in <n>` through the seeded RNG.
 *
 * Public interface: Evaluator, EvalContext.
 * Owner context: @sharpee/story-loader.
 *
 * Invariants:
 * - Pure reads except the RNG draw (whose cursor persists in world state
 *   under `chord.rng`, so chance streams survive save/restore — AC-5/AC-6).
 * - Unknown constructs throw LoadError: the compiler gates should make
 *   these unreachable; reaching one is a loader bug, not author error.
 */
import { groupNamed, groupsHolding, qualifiedTimerKey, type IRCondition, type IREntity, type IRFeelingTarget, type IRStateGroup, type IRTimerDef, type IRValue, type StoryIR } from '@sharpee/chord';
import { createSeededRandom, type RandomService, type SeededRandom } from '@sharpee/core';
import type { ClientCapabilities } from '@sharpee/if-domain';
import { exitBlockedKey } from '@sharpee/stdlib';
import { classifiesAs, composesAdjective } from './kind-classification.js';
import { HELD_LINE_READS, isWordReader, STATE_ADJECTIVE_READS } from './is-word-readers.js';
import { machineNameOf, type CharacterWordRead, type StatePinRead } from './pin-grammar.js';
import { PLATFORM_STATE_READS, platformStateHolds, type PlatformStateFields } from './platform-state-reads.js';
import {
  AttachedBehavior,
  CharacterModelTrait,
  HearingBehavior,
  LightSourceBehavior,
  LockableBehavior,
  PresenceBehavior,
  RecallBehavior,
  RoomBehavior,
  TraversalBehavior,
  type DirectionType,
  MOOD_AXES,
  PRESSURE_BANDS,
  THREAT_LEVELS,
  TraitType,
  VisibilityBehavior,
  WearableTrait,
  WorldModel,
  applyMoodModifier,
  FeelingBehavior,
  type FeelingWord,
  type Mood,
  type MoodModifier,
  eventFeelingTarget,
} from '@sharpee/world-model';
import { sceneWith } from '@sharpee/world-model';
import { bearingOf, distance, type IFEntity, inSight, isUnderWay, landmarkCellOf, lookoutOf, placeOf, sightingOf, VehicleTrait } from '@sharpee/world-model';
import { directionOfWord } from './direction-words.js';
import { askedWordFor, dialogueTurn, isInterrupted, recencyWordFor } from '@sharpee/character';
import { CHAPTER_CURRENT_KEY } from '@sharpee/ext-chapters';
import { LoadError } from './errors.js';
import { worldIdOf } from './identity.js';
import { CHORD_RNG_KEY, CHORD_TRAIT_PREFIX, IDLE_TIMER_RECORD, adjacentKey, counterKey, landingKey, machineKey, stateGroupKey, timerKey, type AdjacentRecord, type LandingRecord, type TimerRecord } from './state-keys.js';

export interface EvalContext {
  world: WorldModel;
  /** IR entity id bound to `it` (the on-clause owner), when in scope. */
  it?: string;
  /**
   * Bound context values (Phase B dispatch): grammar-slot/role name →
   * WORLD entity id (`animal` → the pet target, `actor` → the actor).
   */
  slots?: Record<string, string>;
  /**
   * WORLD entity id of whoever acts, for a clause about `anyone` on a path
   * that binds no slots. `slots.actor` comes before it.
   */
  actor?: string;
  /**
   * IR entity id bound to `the match` — the innermost enclosing `each`
   * block's current entity (ratchet E3). Nested blocks re-spread the
   * context, so the innermost binding naturally wins; `it` is untouched.
   */
  match?: string;
  /**
   * The conversation frame (ADR-320 Phase 7 design §6): WORLD entity id
   * of the owner's conversation partner, set by the dialogue dispatch
   * paths (the topic arm and the exchange registrant). Pair-dependent
   * predicates (`discussed`, `asked`, `subject-changes`) require it.
   */
  conversationPartnerId?: string;
  /**
   * The canonical topic of the row being served (entity rows: the IR id;
   * text rows: the normalized primary), for `asked`'s per-topic count.
   */
  conversationTopic?: string;
  /**
   * The player has asked `it` for the line now being chosen (ADR-421 D4, D5):
   * what `is asked` reads. Set only while a line is chosen in answer to them.
   */
  asked?: boolean;
}

export class Evaluator {
  private readonly conditions = new Map<string, IRCondition>();
  private readonly rng: SeededRandom;

  /** trait name → its `entity`-typed data-field names (IR→world translation). */
  private readonly entityFields = new Map<string, Set<string>>();

  /**
   * IR entities in declaration order — the quantifier enumeration domain
   * and E3's pinned "creation order" (the loader instantiates in this
   * order; save/restore cannot reorder it, so iteration and the RNG draws
   * inside `each` bodies stay deterministic — AC-5).
   */
  private readonly irEntities: IREntity[];
  private readonly irEntityById = new Map<string, IREntity>();
  /** The story's `define trait` names — the trait half of the classifier set (ADR-394 D1). */
  private readonly storyTraitNames: ReadonlySet<string>;
  /** The resolved story seed — per-region landing streams derive from it (ADR-293). */
  private readonly storySeed: number;
  /** ADR-325 D3: timer definitions by `qualified` key, for state-word reads. */
  private readonly timerDefs = new Map<string, IRTimerDef>();
  /** Chapter name → ordinal, from this compile's `define chapters` rows (ADR-388 D3). */
  private readonly chapterOrdinals = new Map<string, number>();

  /**
   * Live client-capability source for `client has` (ADR-216) — set by the
   * loader at engine-ready from the engine's negotiated capabilities.
   * Null (load time, headless tests) means the text-only default: every
   * gateable flag reads false.
   */
  private capabilitiesProvider: (() => ClientCapabilities | undefined) | null = null;

  /** Wire the live capability source (loader-only; ADR-216). */
  setCapabilitiesProvider(provider: () => ClientCapabilities | undefined): void {
    this.capabilitiesProvider = provider;
  }

  /**
   * The engine's session random service (ADR-293) — set by the loader at
   * engine-ready. Needed only when an adjacent-room draw consults a
   * computed-exit resolver (ADR-326 D6); the draw's own stream is the
   * persisted per-mover seed, not this service. Null headless.
   */
  private randomService: RandomService | null = null;

  /** Wire the engine's random service (loader-only; ADR-326 D6). */
  setRandomService(service: RandomService): void {
    this.randomService = service;
  }

  /**
   * Mood-word coordinate table for interior `is`-values (ADR-310 D16):
   * platform words plus the story's `define mood` customs, whose axes
   * resolve here (anchor mood, one-axis modifier nudge) — the same
   * resolution the compile-time seam applies, so `is <custom-mood>`
   * classifies against the identical coordinates.
   */
  private readonly moodWordAxes: Record<string, { valence: number; arousal: number }>;
  /** The mood words in force (platform + story customs), for the `is <word>` reader table. */
  private readonly moodWords: ReadonlySet<string>;

  /** The story's own state groups. */
  private readonly storyGroups: readonly IRStateGroup[];
  /** Every `define machine`. */
  private readonly machines: StoryIR['machines'];

  constructor(ir: StoryIR, seed?: number) {
    for (const c of ir.conditions) this.conditions.set(c.name, c.condition);
    this.irEntities = ir.entities;
    this.storyGroups = ir.story.stateGroups;
    this.machines = ir.machines;
    for (const e of ir.entities) this.irEntityById.set(e.id, e);
    this.storyTraitNames = new Set(ir.traits.map((t) => t.name));
    for (const t of ir.timers ?? []) this.timerDefs.set(t.qualified, t);
    for (const c of ir.chapters ?? []) this.chapterOrdinals.set(c.name, c.ordinal);
    for (const trait of ir.traits) {
      this.entityFields.set(
        trait.name,
        new Set(trait.data.filter((f) => f.type === 'entity').map((f) => f.name)),
      );
    }
    this.moodWordAxes = { ...MOOD_AXES };
    for (const mood of ir.customMoods ?? []) {
      const anchor = MOOD_AXES[mood.like as Mood];
      this.moodWordAxes[mood.name] = mood.but ? applyMoodModifier(anchor, mood.but as MoodModifier) : anchor;
    }
    this.moodWords = new Set(Object.keys(this.moodWordAxes));
    this.rng = createSeededRandom(seed);
    this.storySeed = this.rng.getSeed();
  }

  /**
   * Axes for a mood word — manifest or story-defined custom (ADR-310 D5).
   * The one table both the predicate side and the `change mood` statement
   * resolve through, so a custom mood means the same thing everywhere.
   *
   * @param word - The mood word to resolve
   * @returns The valence/arousal axes, or undefined for an unknown word
   */
  moodAxesFor(word: string): { valence: number; arousal: number } | undefined {
    return this.moodWordAxes[word];
  }

  // ------------------------------------------------------------ conditions

  evalCondition(cond: IRCondition, ctx: EvalContext): boolean {
    switch (cond.kind) {
      case 'and':
        return cond.operands.every((o) => this.evalCondition(o, ctx));
      case 'or':
        return cond.operands.some((o) => this.evalCondition(o, ctx));
      case 'not':
        return !this.evalCondition(cond.operand, ctx);
      case 'chance':
        return this.drawChance(cond.n, ctx.world);
      case 'chapter': {
        // ADR-330 D5 over ADR-388 D3: the key holds the current chapter's
        // NAME; its ordinal comes from this compile's rows, so a renumbered
        // list still reads right. Absent, or a name this compile does not
        // declare (the reconciler's unmappable case, D5), reads as none
        // begun yet (-1).
        const current = this.chapterOrdinalOf(ctx.world.getStateValue(CHAPTER_CURRENT_KEY));
        return cond.relation === 'during' ? current === cond.ordinal : cond.relation === 'before' ? current < cond.ordinal : current > cond.ordinal;
      }
      case 'condition': {
        const named = this.conditions.get(cond.name);
        if (!named) throw new LoadError(`Unknown condition \`${cond.name}\` at evaluation time.`);
        return this.evalCondition(named, ctx);
      }
      case 'story-state':
        // The story object's phase (`while after-hours`, ratchet D2).
        return this.groupsMeant(this.storyGroups, cond.group ?? null, cond.state).some((group) => ctx.world.getStateValue(stateGroupKey('story', group.name)) === cond.state);
      case 'timer-has': {
        // ADR-325 D3d: `has started` = running, stopped, or expired; `has
        // expired` = over. Idle (never started, or reset) answers no to both.
        const record = this.timerRecord(this.timerKeyOf(cond.name, cond.owner, ctx), ctx);
        return cond.what === 'started' ? record.phase !== 'idle' : record.phase === 'expired';
      }
      case 'client-has': {
        // ADR-216: the live negotiated client capability. Without a
        // provider (load time, headless tests) the engine's text-only
        // default applies: only `text` is true, and `text` cannot be
        // written in a `client has` (the compiler's closed flag set).
        // The compiler lowers the flag to the platform's camelCase key, so
        // the condition names one of the capability fields by name.
        const capabilities = this.capabilitiesProvider?.();
        if (!capabilities) return false;
        return Object.entries(capabilities).some(([flag, held]) => flag === cond.capability && held === true);
      }
      case 'vehicle-under-way': {
        // ADR-366 D5e: the vehicle's machine is moving it — read off the trait.
        const vehicle = ctx.world.getEntity(this.entityValue(cond.vehicle, ctx));
        return vehicle !== undefined && isUnderWay(vehicle);
      }
      case 'vehicle-at':
        // ADR-366 D9: the vehicle's location is the one fact, read here.
        return ctx.world.getLocation(this.entityValue(cond.vehicle, ctx)) === this.entityValue(cond.place, ctx);
      case 'vehicle-heading': {
        // ADR-366 D5c, ADR-376 D3: a compass or open vehicle's heading, null
        // when it has none. ADR-375 D2: a bearing compares as a number, and a
        // compass word names its bearing, so `is heading east` holds a ship
        // on 90 degrees too.
        const model = ctx.world.getEntity(this.entityValue(cond.vehicle, ctx))?.get(VehicleTrait)?.movement;
        if (model?.kind !== 'compass' && model?.kind !== 'open') return false;
        if (model.heading === null) return false;
        const named = cond.direction === undefined ? undefined : directionOfWord(cond.direction);
        if (cond.bearing === undefined && typeof model.heading === 'string') return model.heading === named;
        const want = cond.bearing ?? (named === undefined ? undefined : bearingOf(named));
        const have = bearingOf(model.heading);
        return want !== undefined && have !== undefined && want === have;
      }
      case 'in-irons': {
        // ADR-375 D5: lying still in a `stopped` band under the fullest setting.
        const model = ctx.world.getEntity(this.entityValue(cond.vehicle, ctx))?.get(VehicleTrait)?.movement;
        return model?.kind === 'open' && model.inIrons;
      }
      case 'vehicle-sails': {
        // ADR-375 D7: the current setting.
        const model = ctx.world.getEntity(this.entityValue(cond.vehicle, ctx))?.get(VehicleTrait)?.movement;
        return model?.kind === 'open' && model.sails?.current === cond.setting;
      }
      case 'in-sight': {
        // ADR-376 D6, D7: within the player's sight from where they look —
        // their open vehicle, their own cell out of it, or a landmark room
        // with `sight:`. False when either is positioned in no expanse.
        const player = ctx.world.playerCharacter;
        const thing = ctx.world.getEntity(this.entityValue(cond.thing, ctx));
        return player !== undefined && thing !== undefined && inSight(ctx.world, player, thing);
      }
      case 'sight-band': {
        const player = ctx.world.playerCharacter;
        const thing = ctx.world.getEntity(this.entityValue(cond.thing, ctx));
        const lookout = player ? lookoutOf(ctx.world, player) : undefined;
        const sighting = lookout && thing ? sightingOf(ctx.world, lookout, thing) : undefined;
        return sighting?.band === cond.band;
      }
      case 'vehicle-within': {
        // ADR-376 D7: an open vehicle's straight-line distance from a
        // landmark's cell or a literal cell of its expanse. A vehicle at a
        // landmark measures from that landmark's row (the place system's answer).
        const vehicle = ctx.world.getEntity(this.entityValue(cond.vehicle, ctx));
        const place = vehicle ? placeOf(ctx.world, vehicle) : undefined;
        if (!place) return false;
        const target = 'kind' in cond.of
          ? landmarkCellOf(place.trait, this.entityValue(cond.of, ctx))
          : { x: cond.of.x, y: cond.of.y };
        return target !== undefined && distance(place.cell, target) <= cond.distance;
      }
      case 'any-of':
        // E1 (ratchet 2026-07-12): true iff some entity satisfies the
        // named open condition; false over the empty set. Short-circuits.
        return this.someMatch(cond.condition, ctx);
      case 'none-of':
        // E2: the negated existential — true over the empty set.
        return !this.someMatch(cond.condition, ctx);
      case 'predicate':
        return this.evalPredicate(cond, ctx);
      case 'feels': {
        // ADR-423 change 31: the subject has the feeling, at any strength, or
        // is neutral and has none. No character model = the predicate simply
        // does not hold (ADR-310 D7: no model, no change).
        const subjectId = this.entityValue(cond.subject, ctx);
        const person = ctx.world.getEntity(subjectId);
        if (!person || !this.characterTrait(subjectId, ctx)) return false;
        const target = this.feelingTarget(cond.target, ctx);
        return cond.feeling === 'neutral'
          ? FeelingBehavior.toward(person, target, ctx.world).length === 0
          : FeelingBehavior.has(person, target, cond.feeling as FeelingWord, ctx.world);
      }
      case 'knows-topic': {
        // ADR-310 D13: the subject holds the topic (valueless knowledge).
        const trait = this.characterTrait(this.entityValue(cond.subject, ctx), ctx);
        return trait ? trait.knows(cond.topic) : false;
      }
      case 'compare': {
        // ADR-264 D3: numeric comparison of two values (a counter vs a number).
        const left = Number(this.evalValue(cond.left, ctx));
        const right = Number(this.evalValue(cond.right, ctx));
        switch (cond.op) {
          case 'gte': return left >= right;
          case 'gt': return left > right;
          case 'lte': return left <= right;
          case 'lt': return left < right;
          case 'eq': return left === right;
        }
        return false;
      }
      case 'recency': {
        // ADR-320 D6: recency over the holder's ledger turn stamps — the
        // holder is the context's owner (`it`), the runtime owns the curve
        // (recencyWordFor, clock-seam turns). No trait or no fact: the
        // predicate simply does not hold (the feels/knows-topic precedent).
        const trait = this.characterTrait(this.conversationOwnerId(cond.kind, ctx), ctx);
        const fact = trait?.getFact(cond.topic);
        if (!fact) return false;
        return recencyWordFor(dialogueTurn(ctx.world), fact.turnLearned) === cond.word;
      }
      case 'discussed': {
        // ADR-320 D9: per-pair discussed-ness between the owner and the
        // conversation partner, across scenes, any order. Reads the
        // holder's trait memory directly (the Phase 7 home).
        const trait = this.characterTrait(this.conversationOwnerId(cond.kind, ctx), ctx);
        const partnerId = this.conversationPartnerId(cond.kind, ctx);
        return trait?.conversationMemory?.[partnerId]?.discussedTopics.includes(cond.topic) ?? false;
      }
      case 'asked': {
        // ADR-320 D4: the current topic's per-pair ask count read as a
        // word; topic and pair come from the conversation frame.
        const trait = this.characterTrait(this.conversationOwnerId(cond.kind, ctx), ctx);
        const partnerId = this.conversationPartnerId(cond.kind, ctx);
        if (ctx.conversationTopic === undefined) {
          throw new LoadError(
            '`asked` needs the conversation frame\'s current topic — it holds only inside dialogue dispatch.',
          );
        }
        const count = trait?.conversationMemory?.[partnerId]?.askedCounts[ctx.conversationTopic] ?? 0;
        return askedWordFor(count) === cond.word;
      }
      case 'concluded': {
        // ADR-320 D14: the thread's conclusion beat has fired between the
        // owner and the conversation partner. Reads the holder's trait
        // thread state directly (the Phase 10.2 home, schema v3); pre-v3
        // traits lack the field entirely — absent reads false, never a
        // throw (a thread that never ran is simply not concluded).
        const trait = this.characterTrait(this.conversationOwnerId(cond.kind, ctx), ctx);
        const partnerId = this.conversationPartnerId(cond.kind, ctx);
        return trait?.conversationThreads?.[partnerId]?.[cond.thread]?.status === 'concluded';
      }
      case 'subject-changes': {
        // ADR-320 D9: the scene between owner and partner noticed a live
        // thread abandoned THIS turn (the scene runtime's noteTopicMove
        // stamp). No live scene between the pair: false, not an error.
        const ownerWorldId = worldIdOf(ctx.world, this.requireIt(cond.kind, ctx));
        if (ownerWorldId === undefined) return false;
        const partnerId = this.conversationPartnerId(cond.kind, ctx);
        const scene = sceneWith(ctx.world, ownerWorldId);
        if (!scene || !scene.participantIds.includes(partnerId)) return false;
        return scene.subjectChangedTurn === dialogueTurn(ctx.world);
      }
    }
  }

  /** The conversation owner's WORLD id — `it` resolved (ADR-320 predicates). */
  private conversationOwnerId(kind: string, ctx: EvalContext): string {
    const worldId = worldIdOf(ctx.world, this.requireIt(kind, ctx));
    if (worldId === undefined) {
      throw new LoadError(`\`${kind}\`: the owner \`${ctx.it}\` was never built into the world.`);
    }
    return worldId;
  }

  /** The context's `it`, required (ADR-320 predicates are owner-scoped). */
  private requireIt(kind: string, ctx: EvalContext): string {
    if (ctx.it === undefined) {
      throw new LoadError(`\`${kind}\` needs an owner (\`it\`) in scope — it holds only inside an entity's own rows.`);
    }
    return ctx.it;
  }

  /**
   * The conversation partner from the frame, required (ADR-320
   * pair-dependent predicates hold only inside dialogue dispatch — the
   * analyzer parse-gates them there; arriving without a frame is rogue IR).
   */
  private conversationPartnerId(kind: string, ctx: EvalContext): string {
    if (ctx.conversationPartnerId === undefined) {
      throw new LoadError(
        `\`${kind}\` needs a conversation partner — it holds only inside dialogue dispatch.`,
      );
    }
    return ctx.conversationPartnerId;
  }

  private evalPredicate(
    cond: Extract<IRCondition, { kind: 'predicate' }>,
    ctx: EvalContext,
  ): boolean {
    const raw = (result: boolean) => (cond.negated ? !result : result);
    switch (cond.pred) {
      case 'is': {
        const subject = this.evalValue(cond.subject, ctx);
        if (cond.object.kind === 'symbol') {
          // A state read is a word already, never the id of a thing.
          if (cond.subject.kind === 'state' || cond.subject.kind === 'machine') return raw(subject === cond.object.name);
          return raw(this.symbolHolds(subject, cond.object.name, ctx));
        }
        return raw(String(subject) === String(this.evalValue(cond.object, ctx)));
      }
      case 'is-a': {
        // Classification (landed with the each package, P4): the subject's
        // IR kind-noun compositions (`a marble`, `a room`) and the story
        // traits its block composes (`a treasure`, ADR-394 D1). An entity
        // outside the story's IR classifies as nothing.
        const subjectId = this.entityValue(cond.subject, ctx);
        const irEntity = this.irEntityById.get(subjectId);
        if (!irEntity) return raw(false);
        const classifier =
          cond.object.kind === 'symbol' ? cond.object.name : String(this.evalValue(cond.object, ctx));
        return raw(classifiesAs(irEntity, classifier, this.storyTraitNames));
      }
      // `is on` is the same question with a surface's word (ADR-423 change 39): the compiler checks the word.
      case 'is-in':
      case 'is-on': {
        // ADR-325 D1: the place may be `<owner>'s location`; an offstage
        // owner has none, and `is in` nothing is false, never an error.
        const subjectId = this.entityValue(cond.subject, ctx);
        const placeId = this.evalValue(cond.object, ctx);
        const place = typeof placeId === 'string' ? ctx.world.getEntity(placeId) : undefined;
        if (typeof placeId !== 'string' || !place) return raw(false);
        // A REGION place is a MEMBERSHIP test (GH #339, ADR-236): rooms are
        // not contained by their region — membership is RoomTrait.regionId —
        // so the containment walk below would
        // always answer false. `isInRegion` resolves a non-room subject
        // through its containing room.
        if (place.has(TraitType.REGION)) return raw(ctx.world.isInRegion(subjectId, placeId));
        return raw(this.isWithin(ctx.world, subjectId, placeId));
      }
      case 'is-here': {
        // Z4 deictic — Decision 10 presence semantics, mirroring the
        // runtime's playerPresentAt: a room subject means the player is IN
        // it; anything else shares the player's containing room; a
        // no-location subject is never here (false, not an error).
        const subjectId = this.entityValue(cond.subject, ctx);
        const playerId = ctx.world.playerCharacter.id;
        if (subjectId === playerId) return raw(true);
        const playerRoom = ctx.world.getContainingRoom(playerId)?.id ?? ctx.world.getLocation(playerId);
        if (ctx.world.getEntity(subjectId)?.has(TraitType.ROOM)) return raw(playerRoom === subjectId);
        // A door or backdrop is here wherever it is present (ADR-374 D1).
        const subject = ctx.world.getEntity(subjectId);
        if (subject && playerRoom !== undefined && PresenceBehavior.roomsBeyondHome(subject).includes(playerRoom)) return raw(true);
        const subjectRoom = ctx.world.getContainingRoom(subjectId)?.id ?? ctx.world.getLocation(subjectId);
        return raw(subjectRoom !== undefined && subjectRoom === playerRoom);
      }
      case 'has': {
        const owner = this.entityValue(cond.subject, ctx);
        const thing = this.entityValue(cond.object, ctx);
        return this.isWithin(ctx.world, thing, owner);
      }
      case 'holds': {
        const owner = this.entityValue(cond.subject, ctx);
        const thing = this.entityValue(cond.object, ctx);
        return ctx.world.getLocation(thing) === owner;
      }
      case 'wears': {
        const wearer = this.entityValue(cond.subject, ctx);
        const thing = this.entityValue(cond.object, ctx);
        const entity = ctx.world.getEntity(thing);
        const wearable = entity?.get(TraitType.WEARABLE) as WearableTrait | undefined;
        return wearable?.worn === true && wearable.wornBy === wearer;
      }
      case 'can-see':
      case 'can-reach': {
        // ADR-374 D4: the platform's own answers — light, night vision,
        // containers, presence in many rooms — not co-location.
        const subjectId = this.entityValue(cond.subject, ctx);
        const objectId = this.entityValue(cond.object, ctx);
        return raw(cond.pred === 'can-see' ? ctx.world.canSee(subjectId, objectId) : ctx.world.canReach(subjectId, objectId));
      }
      case 'can-hear': {
        // ADR-401 D5: the hearing system's own answer, at the thing's loudness.
        const subject = ctx.world.getEntity(this.entityValue(cond.subject, ctx));
        const object = ctx.world.getEntity(this.entityValue(cond.object, ctx));
        return raw(subject !== undefined && object !== undefined && HearingBehavior.canHear(subject, object, ctx.world));
      }
      case 'remembers':
      case 'has-seen':
      case 'has-examined': {
        // ADR-418 A2: held now, and for the last two, how it came about.
        const person = ctx.world.getEntity(this.entityValue(cond.subject, ctx))!;
        const subjectId = this.entityValue(cond.object, ctx);
        if (cond.pred === 'remembers') return raw(RecallBehavior.recall(person, subjectId, ctx.world) === 'held');
        return raw(RecallBehavior.hasMark(person, subjectId, cond.pred === 'has-seen' ? 'seen' : 'examined', ctx.world));
      }
    }
  }

  /**
   * `<subject> is <bare-word>`: a declared state, a state adjective read
   * live from world trait state (ratchet D1 — never stored), or the `dark`
   * trait.
   */
  private symbolHolds(subject: unknown, symbol: string, ctx: EvalContext): boolean {
    if (typeof subject === 'string') {
      // A state string read from a `state` field compares directly.
      if (subject === symbol) return true;
      const entity = ctx.world.getEntity(subject);
      if (entity) {
        // ADR-394 D3: every platform word has exactly one reader
        // (is-word-readers.ts), so no word the compiler accepts falls
        // through to false. A declared state wins the word first.
        const reader = isWordReader(symbol, this.moodWords);
        if (reader === 'darkness') {
          // Effective darkness is owned by VisibilityBehavior — it also accounts
          // for a carried lit light source — never the raw `requiresLight` field.
          return VisibilityBehavior.isDark(entity, ctx.world);
        }
        const held = groupsHolding(this.irEntityById.get(subject)?.stateGroups ?? [], symbol);
        if (held.some((group) => ctx.world.getStateValue(stateGroupKey(subject, group.name)) === symbol)) return true;
        switch (reader) {
          case 'state-adjective':
            return this.stateAdjectiveHolds(entity, symbol, ctx.world) ?? false;
          case 'composition': {
            // `the sword is scenery`: the block composes the adjective.
            const irEntity = this.irEntityById.get(subject);
            return irEntity !== undefined && composesAdjective(irEntity, symbol);
          }
          case 'character-model': {
            // ADR-421 D6: whether a line of theirs is held, and asked for.
            // ADR-310 D16 / ADR-318: interior classification — mood, threat,
            // and pressure-band words read the character-model trait, the
            // same pure-read pattern as the state adjectives above.
            // A person who declares a state of the same name keeps the word.
            const read = this.readCharacterWord(ctx.world, subject, symbol);
            if (read?.kind === 'only-while-choosing') return ctx.asked === true && ctx.it === subject;
            return read?.kind === 'holds';
          }
          case null:
            return false;
        }
      }
    }
    return false;
  }

  /**
   * The state an owner is in, in the group a pin means (ADR-423 changes 13
   * and 16). It changes nothing.
   *
   * @param world the live world
   * @param owner an IR entity id, `story`, or a machine's name
   * @param group the group the pin names, or null for the bare word
   * @param word the state the pin claims, which says the group when none is named
   * @returns the reading, or undefined for an owner that declares no states
   */
  readStatePin(world: WorldModel, owner: string, group: string | null, word: string): StatePinRead | undefined {
    const inState = (key: string): StatePinRead => {
      const actual = world.getStateValue(key);
      return typeof actual === 'string' ? { kind: 'state', actual } : { kind: 'no-state' };
    };
    const groups = owner === 'story' ? this.storyGroups : this.irEntityById.get(owner)?.stateGroups;
    if (groups === undefined) {
      const machine = group === null ? this.machines.find(({ name }) => machineNameOf(name) === machineNameOf(owner)) : undefined;
      return machine === undefined ? undefined : { kind: 'state', actual: this.machineState(machine.name, world) };
    }
    if (groups.length === 0) return undefined;
    const meant = this.groupsMeant(groups, group, word);
    if (meant.length > 1) return { kind: 'ambiguous', groups: meant.map((g) => g.name ?? '') };
    const one = meant[0] ?? (group === null && groups.length === 1 ? groups[0] : undefined);
    return one === undefined ? { kind: 'no-state' } : inState(stateGroupKey(owner, one.name));
  }

  /** The state a machine is in, as its registry reads it: the first one when none is stored, or when the story no longer has the stored one. */
  private machineState(name: string, world: WorldModel): string {
    const machine = this.machines.find((m) => m.name === name);
    if (!machine) throw new LoadError(`No machine is named \`${name}\`.`);
    const stored = world.getStateValue(machineKey(name));
    return typeof stored === 'string' && machine.states.some((state) => state.name === stored) ? stored : machine.initialState;
  }

  /** The groups a state word may belong to: the named one, or each that has the word. */
  private groupsMeant(groups: readonly IRStateGroup[], name: string | null, word: string): readonly IRStateGroup[] {
    return name === null ? groupsHolding(groups, word) : groups.filter((group) => group.name === name);
  }

  /**
   * Whether a character's word holds of someone now, and what holds instead
   * (ADR-310 D16, ADR-318 D8, ADR-421 D6). Mood words, the story's own among
   * them, classify by nearest coordinates; threat words read the threat
   * curve's word; band words read the conscience band. The story's `is` test,
   * a test card and a claim all read it here. It changes nothing.
   *
   * @param world the live world
   * @param entityId who is asked about
   * @param word the word after `is`
   * @returns the reading, or undefined when `word` is no character word, or is
   *   a state this entity declares, which keeps the word
   */
  readCharacterWord(world: WorldModel, entityId: string, word: string): CharacterWordRead | undefined {
    if (isWordReader(word, this.moodWords) !== 'character-model') return undefined;
    if (groupsHolding(this.irEntityById.get(entityId)?.stateGroups ?? [], word).length > 0) return undefined;
    if (word === 'asked') return { kind: 'only-while-choosing' };
    const trait = world.getEntity(entityId)?.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait | undefined;
    if (!trait) return { kind: 'no-character' };
    if (word === 'interrupted') return { kind: isInterrupted(world, entityId) ? 'holds' : 'not-interrupted' };
    const now = this.moodWords.has(word) ? this.nearestMoodWord(trait.moodValence, trait.moodArousal)
      : (THREAT_LEVELS as readonly string[]).includes(word) ? trait.getThreat()
        : trait.pressure.band;
    return now === word ? { kind: 'holds' } : { kind: 'other', word: now };
  }

  /** Nearest mood word over the extended (platform + custom) coordinate table — world-model's `nearestMood` metric. */
  private nearestMoodWord(valence: number, arousal: number): string {
    let best = 'calm';
    let bestDist = Infinity;
    for (const [word, axes] of Object.entries(this.moodWordAxes)) {
      const dist = (axes.valence - valence) ** 2 + (axes.arousal - arousal) ** 2;
      if (dist < bestDist) {
        bestDist = dist;
        best = word;
      }
    }
    return best;
  }

  /** The character-model trait of a WORLD entity, if it carries one. */
  private characterTrait(worldId: string, ctx: EvalContext): CharacterModelTrait | undefined {
    return ctx.world.getEntity(worldId)?.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait | undefined;
  }

  /**
   * State adjectives (ratchet D1): `open`/`closed`, `locked`/`unlocked`,
   * `on`/`off`, `worn`, `lit`, `broken`, `attached` — pure reads of world trait state. `worn`,
   * `lit` and `attached` ask a behavior; the rest read one field through PLATFORM_STATE_READS. Null when
   * `symbol` is not a state adjective (or the trait is absent, so the
   * adjective cannot hold either way).
   */
  private stateAdjectiveHolds(entity: NonNullable<ReturnType<WorldModel['getEntity']>>, symbol: string, world: WorldModel): boolean | null {
    switch (symbol) {
      case 'worn': {
        const wearable = entity.get(TraitType.WEARABLE) as WearableTrait | undefined;
        if (!wearable) return null;
        return wearable.worn === true;
      }
      case 'lit':
        // ADR-374 D10: the one reading of "gives light" — lit, switched on
        // and powered — that the room's light check uses.
        if (!entity.has(TraitType.LIGHT_SOURCE)) return null;
        return LightSourceBehavior.givesLight(entity, world);
      case 'attached':
        // ADR-373 D1: one reading of "attached", shared with taking and pulling.
        if (!entity.has(TraitType.ATTACHED)) return null;
        return AttachedBehavior.isAttached(entity);
    }
    // Every other state adjective is one field of its paired trait
    // (`open`, `locked`, `on`, `broken` and their written opposites), read
    // through the table the testing side reads the same words with. The
    // table also carries `unlit` and `whole`, which `change` writes and no
    // condition spells, so the language's own set gates the read.
    const read = STATE_ADJECTIVE_READS.has(symbol) ? PLATFORM_STATE_READS.get(symbol) : undefined;
    if (!read) return null;
    const fields = entity.get(read.traitType) as PlatformStateFields | undefined;
    return fields ? platformStateHolds(read, fields) : null;
  }

  // ---------------------------------------------------------------- values

  evalValue(value: IRValue, ctx: EvalContext): unknown {
    switch (value.kind) {
      case 'literal':
        return value.valueType === 'number' ? Number(value.value) : value.value;
      case 'symbol':
        return value.name;
      case 'player':
        return this.playerId(ctx.world);
      case 'it': {
        if (!ctx.it) throw new LoadError('`it` used outside an entity-scoped clause.');
        return this.worldId(ctx, ctx.it);
      }
      case 'story':
        // The story object is not an entity — only `change` targets it.
        throw new LoadError('The story object has no entity value — use `change the story to <state>`.');
      case 'entity':
        return this.worldId(ctx, value.id);
      case 'field': {
        const base = this.evalValue(value.base, ctx);
        if (typeof base !== 'string') {
          throw new LoadError(`Cannot read \`${value.field}\` of a non-entity value.`);
        }
        return this.readField(base, value.field, ctx);
      }
      case 'state': {
        const owner = value.base.kind === 'story' ? 'story' : this.ownerIrId(value.base, ctx);
        const groups = owner === 'story' ? this.storyGroups : (this.irEntityById.get(owner)?.stateGroups ?? []);
        const group = value.group === null ? (groups.length === 1 ? groups[0] : undefined) : groupNamed(groups, value.group);
        // `the match` and a slot are known only here, and may have no such group: then they are in none of its states.
        return group === undefined ? null : ctx.world.getStateValue(stateGroupKey(owner, group.name));
      }
      case 'machine':
        return this.machineState(value.name, ctx.world);
      case 'timer': {
        // ADR-325 D3d: the timer's current stage, `expired` once over, and no
        // value (null) before it starts or after a reset. Started and not yet
        // counted, it is in its first stage (ADR-423 change 15).
        const qualified = this.timerKeyOf(value.name, value.owner, ctx);
        const record = this.timerRecord(qualified, ctx);
        if (record.phase === 'idle') return null;
        if (record.phase === 'expired') return 'expired';
        return record.turn ?? this.timerDefs.get(qualified)?.stages[0]?.name ?? null;
      }
      case 'counter': {
        // ADR-264 D3: read a counter's current value from world state. The
        // owner resolves through the one resolution the writes use.
        const ownerId = value.owner ? this.ownerIrId(value.owner, ctx) : undefined;
        return Number(ctx.world.getStateValue(counterKey(value.name, ownerId)) ?? 0);
      }
      case 'slot': {
        const bound = ctx.slots?.[value.name] ?? (value.name === 'actor' ? ctx.actor : undefined);
        if (!bound) {
          throw new LoadError(`Context value \`${value.name}\` is not bound here.`);
        }
        return bound;
      }
      case 'match': {
        // The `each`-block binder (ratchet E3) — the analyzer's
        // match-outside-each gate makes an unbound read a loader bug.
        if (!ctx.match) throw new LoadError('`the match` used outside an `each` block.');
        return this.worldId(ctx, ctx.match);
      }
      case 'unresolved':
        // The analyzer's error result: a story that compiled with errors never loads.
        throw new LoadError('A name in this story did not resolve — compile it and fix the reported errors.');
    }
  }

  // ------------------------------------------------------------ quantifiers

  /** The named condition's body, or a loader-bug throw. */
  private namedCondition(name: string): IRCondition {
    const named = this.conditions.get(name);
    if (!named) throw new LoadError(`Unknown condition \`${name}\` at evaluation time.`);
    return named;
  }

  /** True when some domain entity satisfies the open condition (short-circuit). */
  private someMatch(name: string, ctx: EvalContext): boolean {
    const named = this.namedCondition(name);
    return this.irEntities.some(
      (e) => ctx.world.getEntity(e.id) !== undefined && this.evalCondition(named, { ...ctx, it: e.id }),
    );
  }

  /**
   * A region's landing draw (ADR-325 D5): the room something put in the
   * region lands in. One room → that room; `randomly` → the region's own
   * persisted seeded stream; `cycling` / `stopping` → a persisted cursor.
   * Undefined when `worldId` is not a region with a landing.
   * @param worldId the candidate region's world id
   * @returns the landing room's world id, or undefined
   */
  drawLanding(worldId: string, world: WorldModel): string | undefined {
    const irId = worldId;
    const region = this.irEntityById.get(irId);
    if (!region?.landing) return undefined;
    const key = landingKey(irId);
    const record = this.landingRecord(irId, region.landing.rooms, world);
    const n = record.rooms.length;
    if (n === 0) return undefined;
    if (n === 1) return record.rooms[0];
    switch (region.landing.strategy) {
      case 'randomly': {
        const stream = createSeededRandom(record.seed);
        const pick = stream.int(1, n) - 1;
        world.setStateValue(key, { ...record, seed: stream.getSeed() });
        return record.rooms[pick];
      }
      case 'stopping': {
        const at = Math.min(record.cursor, n - 1);
        world.setStateValue(key, { ...record, cursor: Math.min(record.cursor + 1, n - 1) });
        return record.rooms[at];
      }
      case 'cycling':
      default: {
        world.setStateValue(key, { ...record, cursor: record.cursor + 1 });
        return record.rooms[record.cursor % n];
      }
    }
  }

  /**
   * The rooms one traversable exit from `roomWorldId` for `actorId`, in
   * direction order, deduplicated (ADR-326 D1/D6). The read order is
   * going's own (`hasTraversableExit`, stdlib `exit-legality.ts`): every
   * static direction plus computed-exit keys; a direction whose composed
   * blocked evaluator (GH #315) or trait fallback says blocked contributes
   * nothing; a computed direction answers through its resolver — inactive
   * → the static destination, `exit` → its destination (narration dropped:
   * this is a consult, not a traversal), `blocked` → nothing; a static exit
   * whose door is locked contributes nothing.
   * @throws LoadError when a computed direction is met with no random
   *   service wired (headless) — never a silent skip
   */
  adjacentRooms(roomWorldId: string, actorId: string, world: WorldModel): string[] {
    const room = world.getEntity(roomWorldId);
    if (!room || !room.has(TraitType.ROOM)) return [];
    const directions = new Set<string>(RoomBehavior.getAllExits(room).keys());
    for (const trait of room.traits.values()) {
      const computed = (trait as { computedExits?: Record<string, unknown> }).computedExits;
      if (computed) for (const direction of Object.keys(computed)) directions.add(direction);
    }
    const out: string[] = [];
    for (const dir of directions) {
      const direction = dir as DirectionType;
      const derived = world.evaluate(exitBlockedKey(room.id, direction));
      const blocked = typeof derived === 'boolean' ? derived : RoomBehavior.isExitBlocked(room, direction);
      if (blocked) continue;
      if (TraversalBehavior.isExitHidden(world, room, direction)) continue;
      const staticExit = TraversalBehavior.exitOf(world, room, direction);
      let destination: string | undefined = staticExit?.destination;
      if (RoomBehavior.getComputedExitDeclaration(room, direction)) {
        if (!this.randomService) {
          throw new LoadError(
            `Cannot draw an adjacent room from ${room.name}: its ${direction} exit is computed and no random service is wired (headless run).`,
          );
        }
        const resolution = RoomBehavior.resolveExit(room, direction, { world, actorId, random: this.randomService });
        if (resolution?.kind === 'blocked') continue;
        if (resolution?.kind === 'exit') destination = resolution.destination;
      } else if (staticExit?.via) {
        const door = world.getEntity(staticExit.via);
        if (door && door.has(TraitType.LOCKABLE) && LockableBehavior.isLocked(door)) continue;
      }
      if (destination && world.getEntity(destination) && !out.includes(destination)) out.push(destination);
    }
    return out;
  }

  /**
   * `move … to a random adjacent room` (ADR-326 D1/D2): draws one of the
   * mover's traversable neighbours on the mover's own persisted seeded
   * stream — saves round-trip, a pinned seed replays byte-identically.
   * @returns the drawn room's world id, or undefined when no neighbour is
   *   traversable (the caller raises the D3 diagnostic and performs no move)
   */
  drawAdjacentRoom(moverWorldId: string, world: WorldModel): string | undefined {
    const roomId = world.getContainingRoom(moverWorldId)?.id ?? world.getLocation(moverWorldId);
    if (!roomId) return undefined;
    const candidates = this.adjacentRooms(roomId, moverWorldId, world);
    if (candidates.length === 0) return undefined;
    const irId = moverWorldId;
    const key = adjacentKey(irId);
    const record = this.adjacentRecord(irId, world);
    if (candidates.length === 1) return candidates[0];
    const stream = createSeededRandom(record.seed);
    const pick = stream.int(1, candidates.length) - 1;
    world.setStateValue(key, { seed: stream.getSeed() });
    return candidates[pick];
  }

  private adjacentRecord(irId: string, world: WorldModel): AdjacentRecord {
    const stored = world.getStateValue(adjacentKey(irId)) as AdjacentRecord | undefined;
    if (stored) return stored;
    // Per-mover stream: the story seed folded with the mover's id (the
    // landing-record idiom), so two movers never share a sequence.
    let seed = this.storySeed;
    for (const ch of irId) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    return { seed };
  }

  /**
   * `set <region>'s landing to <room>` (ADR-325 D5): replaces the whole
   * landing list with one room and rewinds the cursor.
   * @throws LoadError when `regionWorldId` is not a region with a landing
   */
  setLanding(regionWorldId: string, roomWorldId: string, world: WorldModel): void {
    const irId = regionWorldId;
    const region = this.irEntityById.get(irId);
    if (!region?.landing) {
      throw new LoadError(`\`${world.getEntity(regionWorldId)?.name ?? regionWorldId}\` is not a region with a landing — only a landing can be set.`);
    }
    const record = this.landingRecord(irId, region.landing.rooms, world);
    world.setStateValue(landingKey(irId), { ...record, rooms: [roomWorldId], cursor: 0, authored: true });
  }

  /**
   * The persisted landing record, seeded from the IR on first touch. A
   * seeded list is the IR's own (`authored: false`) until a `set` replaces
   * it, so the reconciler can tell a cache from a choice (ADR-388 D3).
   */
  private landingRecord(irId: string, irRooms: readonly string[], world: WorldModel): LandingRecord {
    const stored = world.getStateValue(landingKey(irId)) as LandingRecord | undefined;
    if (stored) return stored;
    // Only rooms still in the world, the same rule reconcile's reseed applies.
    const rooms = irRooms.filter((id) => world.hasEntity(id));
    // Per-region stream: the story seed folded with the region id, so two
    // regions never share a sequence and a fixed seed pins each one.
    let seed = this.storySeed;
    for (const ch of irId) seed = (seed * 31 + ch.charCodeAt(0)) >>> 0;
    return { rooms, cursor: 0, seed, authored: false };
  }

  /**
   * The ordinal of the chapter a stored current-chapter value names, from
   * this compile's rows; -1 when nothing is stored or the name is not a
   * chapter this compile declares (ADR-388 D3).
   *
   * @param stored the value under `CHAPTER_CURRENT_KEY`
   * @returns the chapter's ordinal in `ir.chapters`, or -1
   */
  private chapterOrdinalOf(stored: unknown): number {
    return typeof stored === 'string' ? (this.chapterOrdinals.get(stored) ?? -1) : -1;
  }

  /**
   * The entities satisfying a named open condition, as IR ids in
   * declaration order — E3's pinned creation-order enumeration. Used by
   * the runtime's `each` execution and its pre-mutation snapshot.
   */
  matchesOf(name: string, ctx: EvalContext): string[] {
    const named = this.namedCondition(name);
    return this.irEntities
      .filter((e) => ctx.world.getEntity(e.id) !== undefined && this.evalCondition(named, { ...ctx, it: e.id }))
      .map((e) => e.id);
  }

  /**
   * The key of the timer a read, condition or verb names: its owner resolved
   * now, through the one owner resolution counters use — so `the player's
   * wound` is the wound of the character holding the role this turn.
   *
   * @throws LoadError when the owner does not resolve to a story entity
   */
  timerKeyOf(name: string, owner: IRValue | null, ctx: EvalContext): string {
    return qualifiedTimerKey(name, owner === null ? null : this.ownerIrId(owner, ctx));
  }

  /** A timer's persisted record (ADR-325 D3g); idle when never written. */
  timerRecord(qualified: string, ctx: EvalContext): TimerRecord {
    const stored = ctx.world.getStateValue(timerKey(qualified)) as TimerRecord | undefined;
    return stored ?? { ...IDLE_TIMER_RECORD };
  }

  /**
   * The IR id of the entity a value names, for keying owned state (a
   * counter, a timer). The one owner resolution: reads and writes both call
   * it, so `the player's` names the character holding the role now.
   *
   * @throws LoadError when `it` is unbound or the value is not a story entity
   */
  ownerIrId(value: IRValue, ctx: EvalContext): string {
    if (value.kind === 'entity') return value.id;
    if (value.kind === 'it') {
      if (!ctx.it) throw new LoadError('`it` used outside an entity-scoped clause.');
      return ctx.it;
    }
    const irId = this.entityValue(value, ctx);
    if (!this.irEntityById.has(irId)) throw new LoadError('Only a story entity owns state.');
    return irId;
  }

  /** The key the character model keeps a feeling's target under: a world id, or an event's topic. */
  feelingTarget(target: IRFeelingTarget, ctx: EvalContext): string {
    return target.kind === 'event' ? eventFeelingTarget(target.topic) : this.entityValue(target.value, ctx);
  }

  /** Evaluate a value that must be an entity (world id). */
  entityValue(value: IRValue, ctx: EvalContext): string {
    const result = this.evalValue(value, ctx);
    if (typeof result !== 'string' || !ctx.world.getEntity(result)) {
      throw new LoadError(`Expected an entity, got \`${String(result)}\`.`);
    }
    return result;
  }

  private readField(worldId: string, field: string, ctx: EvalContext): unknown {
    switch (field) {
      case 'location': {
        // ADR-325 D1: `location` is the containing room, always — a room is
        // its own; a thing carried or on a supporter reads the room around
        // it. Undefined when the entity is offstage. A region with a
        // landing (D5) reads as its landing — one draw per read.
        if (ctx.world.getEntity(worldId)?.has(TraitType.ROOM)) return worldId;
        const landing = this.drawLanding(worldId, ctx.world);
        if (landing !== undefined) return landing;
        return ctx.world.getContainingRoom(worldId)?.id ?? ctx.world.getLocation(worldId);
      }
      default: {
        // Chord trait data fields (Phase B): stored as own properties on
        // the entity's `chord.trait.*` instances. ONLY fields the trait
        // declares as `entity`-typed translate IR id → world id — a plain
        // word value may coincide with an entity id (`kind: parrot` on the
        // parrot itself) and must stay a symbol.
        const value = this.readChordTraitField(worldId, field, ctx);
        if (value !== undefined) {
          if (value.isEntityField && typeof value.value === 'string') {
            const asEntity = worldIdOf(ctx.world, value.value);
            if (asEntity) return asEntity;
          }
          return value.value;
        }
        throw new LoadError(`Field \`${field}\` is not supported here.`);
      }
    }
  }

  /** Read a `define trait` data field off the entity's chord trait instances. */
  private readChordTraitField(
    worldId: string,
    field: string,
    ctx: EvalContext,
  ): { value: unknown; isEntityField: boolean } | undefined {
    const entity = ctx.world.getEntity(worldId);
    if (!entity) return undefined;
    for (const trait of entity.traits.values()) {
      if (!trait.type.startsWith(CHORD_TRAIT_PREFIX)) continue;
      const record = trait as unknown as Record<string, unknown>;
      if (field in record) {
        const traitName = trait.type.slice(CHORD_TRAIT_PREFIX.length);
        return { value: record[field], isEntityField: this.entityFields.get(traitName)?.has(field) ?? false };
      }
    }
    return undefined;
  }

  // --------------------------------------------------------------- helpers

  private playerId(world: WorldModel): string {
    // ADR-390 D3: the role is a world fact from the start block's assignment on.
    if (!world.hasPlayerCharacter) throw new LoadError('No player entity exists yet.');
    return world.playerCharacter.id;
  }

  /**
   * The world id an IR entity reference names, as a value: the id itself,
   * whether or not the entity is still in the world (`entityValue` is the
   * existence check). The unassigned `player` sentinel is the one reference
   * that names nothing, and it fails as a player read does.
   */
  private worldId(ctx: EvalContext, irId: string): string {
    return worldIdOf(ctx.world, irId) ?? this.playerId(ctx.world);
  }

  /** True when `thing` is located inside `container` at any depth. */
  /**
   * Walk the containment chain upward from `thing`, looking for `container`.
   *
   * The visited set (ADR-289 D8) is a termination guard, not a correctness
   * one: a containment CYCLE is rogue world state that no author construct
   * can produce, but `AuthorModel.moveEntity` writes the spatial index with
   * no cycle check, so one bad world-construction step used to spin this loop
   * forever. A hang is the worst failure shape available — a synchronous
   * infinite loop cannot be interrupted by a test timeout or a turn budget,
   * so it takes the whole process with it rather than failing loudly.
   *
   * @param thing     the entity to walk up from
   * @param container the ancestor being looked for
   * @returns true when `container` is an ancestor of `thing`; false on a cycle
   */
  private isWithin(world: WorldModel, thing: string, container: string): boolean {
    const visited = new Set<string>([thing]);
    let current = world.getLocation(thing);
    while (current) {
      if (current === container) return true;
      if (visited.has(current)) return false;
      visited.add(current);
      current = world.getLocation(current);
    }
    return false;
  }

  /**
   * `one chance in <n>`: seeded draw whose cursor persists in world state,
   * so a fixed seed yields a byte-identical stream (AC-5) and restores
   * resume the stream (AC-6).
   */
  private drawChance(n: number, world: WorldModel): boolean {
    if (n <= 1) return true;
    this.rng.setSeed(this.cursorOf(world));
    const hit = this.rng.int(1, n) === 1;
    world.setStateValue(CHORD_RNG_KEY, this.rng.getSeed());
    return hit;
  }

  /**
   * Pick a 0-based index in [0, n) through the seeded story RNG (the same
   * world-state seed chain `chance` uses — deterministic under a fixed
   * seed, AC-5 class). Used by `randomly`/`sticky` phrase selection at
   * point of use (ADR-240's live blocked-message resolution).
   */
  pickIndex(n: number, world: WorldModel): number {
    this.rng.setSeed(this.cursorOf(world));
    const pick = this.rng.int(1, n) - 1;
    world.setStateValue(CHORD_RNG_KEY, this.rng.getSeed());
    return pick;
  }

  /**
   * Run a reading and put the random stream back where it was, so that what
   * it drew moves no later draw.
   *
   * @param world the live world
   * @param read the reading
   * @returns what `read` returned
   */
  withDrawsPutBack<Answer>(world: WorldModel, read: () => Answer): Answer {
    const cursor = this.cursorOf(world);
    try {
      return read();
    } finally {
      if (this.cursorOf(world) !== cursor) world.setStateValue(CHORD_RNG_KEY, cursor);
    }
  }

  /**
   * The random stream's cursor for this world: the one the world stores, or
   * the story seed when it stores none. The world is the stream's only
   * source — a world restored to a point before the story's first draw holds
   * no cursor, and must start the stream over, not continue from wherever
   * the turns since abandoned left the in-memory stream.
   *
   * @param world the live world
   * @returns the cursor the next draw starts from
   */
  private cursorOf(world: WorldModel): number {
    const stored = world.getStateValue(CHORD_RNG_KEY);
    return typeof stored === 'number' ? stored : this.storySeed;
  }
}

