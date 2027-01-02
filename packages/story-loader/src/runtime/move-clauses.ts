/**
 * move-clauses.ts — the runtime's move clauses section.
 *
 * `when <entity> moves` and `when <vehicle> arrives at <room>` clauses: bound at bind to every move fact (an
 * arrival, walked or carried; a drift; a wash-up), each firing when the
 * named entity is the mover and the clause's condition holds.
 *
 * Public interface: MoveClausesSection.
 * Owner context: @sharpee/story-loader (one section of the Chord runtime).
 *
 * References:
 * - ADR-335 D1 — one module per runtime section over a shared core.
 */
import type { IREntity, IRMoveClause, IRValue } from '@sharpee/chord';
import type { ISemanticEvent } from '@sharpee/core';
import { VEHICLE_EVENT_TYPES, WorldModel } from '@sharpee/world-model';
import { MOVE_TRIGGERS, moverOf, roomReached } from '../event-contract.js';
import { worldIdOf } from '../identity.js';
import { CHORD_OCCURRENCE_PREFIX } from '../state-keys.js';
import { ExecContext, type RuntimeCore } from './core.js';

export class MoveClausesSection {
  constructor(private readonly core: RuntimeCore) {}

  /**
   * Bind step: `when <entity> moves` clauses, and `when <vehicle> arrives at
   * <room>` ones, on every move fact. Each bound rule has one key, so its
   * occurrence count is one count across them.
   */
  bindMoveClauses(world: WorldModel): void {
    for (const rule of this.rules()) {
      for (const trigger of MOVE_TRIGGERS) {
        // An arrival has a line of the platform's, and the story's comes after it (ADR-423 change 22).
        const slot = trigger === VEHICLE_EVENT_TYPES.ARRIVED ? { slot: 'afterEverything' as const } : {};
        world.chainEvent(trigger, (event, w) => this.fireRule(rule, event, w as WorldModel), { key: rule.key, ...slot });
      }
    }
  }

  /** Every move and arrival rule this event fires, in order. */
  fireMoveClauses(world: WorldModel, event: ISemanticEvent): ISemanticEvent[] {
    if (!MOVE_TRIGGERS.includes(event.type)) return [];
    return this.rules().flatMap((rule) => this.fireRule(rule, event, world) ?? []);
  }

  /**
   * The story's rules. A `moves` clause is a rule by itself. The arrival
   * clauses of one block about one vehicle and one room are a rule together
   * (ADR-423 change 22): the first that holds runs. The vehicle's own block
   * is asked before the room's.
   */
  private rules(): MoveRule[] {
    const moves: MoveRule[] = [];
    const arrivals = new Map<string, MoveRule>();
    for (const entity of this.core.ir.entities) {
      (entity.moveClauses ?? []).forEach((clause, clauseIndex) => {
        const key = `chord.moves.${entity.id}.${clauseIndex}`;
        if (clause.place === undefined) {
          moves.push({ entity, clauses: [clause], key });
          return;
        }
        const about = JSON.stringify([entity.id, clause.mover, clause.place]);
        const rule = arrivals.get(about);
        if (rule) rule.clauses.push(clause);
        else arrivals.set(about, { entity, clauses: [clause], key });
      });
    }
    const inVehicle = (rule: MoveRule): boolean => rule.clauses[0].mover.kind === 'entity' && rule.clauses[0].mover.id === rule.entity.id;
    const both = [...arrivals.values()];
    return [...moves, ...both.filter(inVehicle), ...both.filter((rule) => !inVehicle(rule))];
  }

  /**
   * ADR-327 D1: does this actor satisfy a clause head? `the player` is the
   * ROLE — compared against `world.playerCharacter` at fire time, never cached,
   * so a head follows a PC switch (ADR-132/D9); a named actor is its world
   * entity. A null head (bare / every-turn) is gated by its own path.
   * @param actor the IR head actor, or null
   * @param actorId the acting entity's world id, if the path knows one
   * @param world the live world (for the player role)
   */
  actorMatches(actor: IRValue | null, actorId: string | undefined, world: WorldModel): boolean {
    if (actor === null) return true;
    if (actorId === undefined) return false;
    // `anyone`: whoever acts (ADR-423 change 7a).
    if (actor.kind === 'slot') return true;
    if (actor.kind === 'player') return actorId === world.playerCharacter.id;
    if (actor.kind === 'entity') return actorId === worldIdOf(world, actor.id);
    return false;
  }

  /**
   * Run a rule's first clause that holds (ADR-325 D3h): the mover is the one
   * who moved, and for an arrival the room is the one reached. The completed
   * move only — a refused go emits no such fact. `it` is the owner.
   */
  private fireRule({ entity, clauses, key }: MoveRule, event: ISemanticEvent, world: WorldModel): ISemanticEvent[] | null {
    const { mover, place } = clauses[0];
    const moverId = mover.kind === 'player'
      ? world.playerCharacter.id
      : mover.kind === 'entity' ? worldIdOf(world, mover.id) : undefined;
    if (!moverId || moverOf(event) !== moverId) return null;
    if (place !== undefined && roomReached(event) !== worldIdOf(world, place)) return null;

    const ctx: ExecContext = { world, it: entity.id };
    const clause = clauses.find((one) => !one.condition || this.core.evaluator.evalCondition(one.condition, ctx));
    if (!clause) return null;

    const occKey = CHORD_OCCURRENCE_PREFIX + key;
    const occurrence = ((world.getStateValue(occKey) as number | undefined) ?? 0) + 1;
    world.setStateValue(occKey, occurrence);
    ctx.occurrence = occurrence;
    return this.core.statements.execStatements(clause.body, ctx);
  }
}

/** Clauses answered as one, the block they stand in, and the key they are bound under. */
interface MoveRule {
  entity: IREntity;
  clauses: IRMoveClause[];
  key: string;
}
