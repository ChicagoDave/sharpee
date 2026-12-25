/**
 * Who perceived each act that has a sound side, for one turn.
 *
 * The enrichment funnel asks every hearer about such an act while it passes,
 * and the sound stage reads the answers: a hearer who perceived the act does
 * not also get its sound. The record is emptied when the turn's sound buffer
 * is, and is never saved.
 *
 * Public interface: `ActWitnesses`.
 * Owner context: `@sharpee/engine` — the turn cycle.
 *
 * References: ADR-401 D4 (one side of an act per hearer).
 */

import type { EntityId } from '@sharpee/core';

export class ActWitnesses {
  private readonly witnesses = new Map<string, Set<EntityId>>();

  /** Record that someone perceived the act an event tells of. */
  add(eventId: string, actorId: EntityId): void {
    const known = this.witnesses.get(eventId);
    if (known) known.add(actorId);
    else this.witnesses.set(eventId, new Set([actorId]));
  }

  /** Whether someone perceived the act an event tells of. */
  perceived(eventId: string, actorId: EntityId): boolean {
    return this.witnesses.get(eventId)?.has(actorId) ?? false;
  }

  /** Forget everything, for a new turn. */
  clear(): void {
    this.witnesses.clear();
  }
}
