/**
 * event-clauses.ts — the runtime's event clauses section.
 *
 * Event clauses: an entity's `after entering it` and its kin bound to the
 * event stream per the selector contract, a region owner re-homing the verb
 * onto the crossing events, a character's `after hearing <phrase-key>` bound
 * to the events that carry a spoken line, seen or heard, and the firing that runs a clause's body when
 * its event arrives with the actor and place it names.
 *
 * Public interface: EventClausesSection.
 * Owner context: @sharpee/story-loader (one section of the Chord runtime).
 *
 * References:
 * - ADR-400 D12 — a perceived line fires its hearer's clause; the engine's
 *   perception service says who perceived it.
 * - ADR-401 D6 — so does a line heard with its words, whoever it was said to.
 * - ADR-335 D1 — one module per runtime section over a shared core.
 */
import type { IREntity, IROnClause } from '@sharpee/chord';
import type { ISemanticEvent } from '@sharpee/core';
import type { IPerceptionService } from '@sharpee/stdlib';
import { SOUND_EVENT_TYPES } from '@sharpee/if-domain';
import { SPOKEN_LINE_EVENTS, spokenLineOf, WorldModel } from '@sharpee/world-model';
import { crossingRegionId, enteringDestination, EVENT_TRIGGERS, heardLine, heardSound, LISTENER_EVENT_TRIGGERS, movedActorId, REGION_EVENT_TRIGGERS } from '../event-contract.js';
import { worldIdOf } from '../identity.js';
import { CHORD_VISITED_PREFIX } from '../state-keys.js';
import { chooseClause, recordAnswer } from './clause-choice.js';
import { ExecContext, type RuntimeCore } from './core.js';

export class EventClausesSection {
  constructor(private readonly core: RuntimeCore) {}

  /** ADR-400 D12: the engine's perception service, set at engine-ready. */
  setPerceptionService(service: IPerceptionService): void {
    this.core.perceptionService = service;
  }

  /**
   * Stamp the visited fact on every WALKED arrival of the player (GH #368):
   * `chord.visited.<room>` is set off the same actor-moved event the room's
   * entering clauses ride — registered once, ahead of the clauses, so a clause
   * that moves the player on still leaves the fact behind. An authored move
   * stamps it in the statements section's move lifecycle. The chapters
   * extension's `visits <room> for the first time` reads it (ADR-330 D2), so
   * a row holds even when the arrival turn ends somewhere else. The start
   * room is not an arrival: nothing stamps it at the start itself.
   *
   * @param world the world being bound
   */
  bindVisitedFact(world: WorldModel): void {
    world.chainEvent(
      EVENT_TRIGGERS.entering,
      (event, w) => {
        const toRoom = enteringDestination(event.data);
        if (toRoom !== undefined && movedActorId(event) === (w as WorldModel).playerCharacter.id) {
          (w as WorldModel).setStateValue(CHORD_VISITED_PREFIX + toRoom, true);
        }
        return null;
      },
      { key: 'chord.visited' },
    );
  }

  /**
   * Bind an event clause (`after entering it` on a room or region) to its
   * trigger event per the selector contract — the ownership package's
   * replacement for floating `when` rules: the same firing semantics,
   * owned by the entity the event is about.
   */
  bindEventClauses(world: WorldModel, entity: IREntity): void {
    for (const { key, triggers, clauses } of this.eventBlocksOf(entity)) {
      for (const trigger of triggers) {
        world.chainEvent(trigger, (event, w) => this.fireFirstOf(entity, clauses, event, w as WorldModel), { key });
      }
    }
  }

  /**
   * The owner's event clauses, those for one act and one kind of event
   * together: they are read from the top and one answers (clause-choice.ts).
   */
  private eventBlocksOf(entity: IREntity): Array<{ key: string; triggers: readonly string[]; clauses: IROnClause[] }> {
    const blocks = new Map<string, { key: string; triggers: readonly string[]; clauses: IROnClause[] }>();
    entity.onClauses.forEach((clause, index) => {
      if (clause.binding === 'every-turn') return;
      const triggers = this.eventTriggersFor(entity, clause);
      if (triggers.length === 0) return;
      const act = `${clause.clauseKind}|${clause.action}|${triggers.join(',')}`;
      const block = blocks.get(act) ?? { key: `chord.clause.${entity.id}.${clause.action}.${index}`, triggers, clauses: [] };
      block.clauses.push(clause);
      blocks.set(act, block);
    });
    return [...blocks.values()];
  }

  /** The event types a clause reacts to, by its head and its owner's kind; empty for non-event clauses. */
  eventTriggersFor(entity: IREntity, clause: IROnClause): readonly string[] {
    // A spoken line, however it came out, and its sound where only that arrives.
    if (clause.line !== undefined) return [...SPOKEN_LINE_EVENTS, SOUND_EVENT_TYPES.AUDIBILITY_HEARD];
    const trigger = this.eventTriggerFor(entity, clause);
    return trigger === undefined ? [] : [trigger];
  }

  private eventTriggerFor(entity: IREntity, clause: IROnClause): string | undefined {
    // ADR-374 D6: a listener hears what ADR-172's propagation delivers to it,
    // whatever kind of thing it is.
    const heard = LISTENER_EVENT_TRIGGERS[clause.action];
    if (heard) return heard;
    const isRegionOwner = entity.kinds.some((k) => k.name === 'region');
    if (isRegionOwner) return REGION_EVENT_TRIGGERS[clause.action];
    // GH #341: the arrival event is a ROOM's story of a move. A THING's
    // `entering` clause means "someone enters this thing" and rides the
    // entering action's interceptor instead — bound to the arrival event it
    // could never fire (the event's destination is a room, never the thing).
    const isRoomOwner = entity.kinds.some((k) => k.name === 'room');
    return isRoomOwner ? EVENT_TRIGGERS[clause.action] : undefined;
  }

  /** Test/debug entry: run every event clause bound to this event type. */
  fireEventClauses(world: WorldModel, event: ISemanticEvent): ISemanticEvent[] {
    return this.core.ir.entities.flatMap((entity) =>
      this.eventBlocksOf(entity)
        .filter((block) => block.triggers.includes(event.type))
        .flatMap((block) => this.fireFirstOf(entity, block.clauses, event, world) ?? []),
    );
  }

  /**
   * Whether the clause's owner perceived this line: saw it said (ADR-400
   * D12), or heard it with its words (ADR-401 D6). Nobody hears their own.
   */
  private perceivesLine(entity: IREntity, phraseKey: string, event: ISemanticEvent, world: WorldModel): boolean {
    const said = spokenLineOf(event) ?? heardLine(event);
    if (!said || said.phraseKey !== phraseKey) return false;
    const hearerId = worldIdOf(world, entity.id);
    const hearer = hearerId === undefined ? undefined : world.getEntity(hearerId);
    if (!hearer || hearer.id === said.speakerId) return false;
    if (!this.core.perceptionService) {
      throw new Error('A line was said before the engine was ready: the runtime has no perception service to ask.');
    }
    return this.core.perceptionService.perceive(event, hearer, world).perceived;
  }

  /** Run the first of an act's clauses that holds for this event; null when none does. */
  private fireFirstOf(entity: IREntity, clauses: readonly IROnClause[], event: ISemanticEvent, world: WorldModel): ISemanticEvent[] | null {
    const ctx: ExecContext = { world, it: entity.id, actor: movedActorId(event) };
    const chosen = chooseClause(this.core, clauses, { ctx, fits: (clause) => this.clauseFitsEvent(entity, clause, event, world) });
    if (!chosen) return null;
    recordAnswer(world, chosen);
    // Single pass — routing decided live, nothing recorded (ADR-289 D1).
    return this.core.statements.execStatements(chosen.clause.body, { ...ctx, occurrence: chosen.occurrence });
  }

  /** Whether this event is the one the clause's head names, for this owner. */
  private clauseFitsEvent(entity: IREntity, clause: IROnClause, event: ISemanticEvent, world: WorldModel): boolean {
    // The clause is about its owner. Region owners (ADR-236 D6): the
    // crossing event names which boundary was crossed — fire only for this
    // region's own boundary (the emitter's getRegionCrossings already made
    // parent reactions crossing-accurate; no transitive widening here).
    if (clause.line !== undefined) {
      if (!this.perceivesLine(entity, clause.line, event, world)) return false;
    } else if (LISTENER_EVENT_TRIGGERS[clause.action]) {
      // ADR-374 D6: this listener heard this sound, read through the contract.
      const heard = heardSound(event);
      if (!heard || heard.listenerId !== entity.id || heard.kind !== clause.sound) return false;
    } else if (entity.kinds.some((k) => k.name === 'region')) {
      if (crossingRegionId(event.data) !== entity.id) return false;
    } else if (clause.action === 'entering' && enteringDestination(event.data) !== entity.id) {
      // Room/enterable owners: `after the player entering` fires when the
      // movement's destination IS the owner — read through the AC-9 payload
      // guard, never a blind cast (the stdlib event is a foreign surface).
      return false;
    }
    // ADR-327 D1: the head names who arrives — the event's actor (the
    // walker, or the `move`d entity under D5) must be the head's actor.
    return this.core.moveClauses.actorMatches(clause.actor, movedActorId(event), world);
  }
}
