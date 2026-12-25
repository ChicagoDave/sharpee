// packages/engine/src/sound/propagation.ts

/**
 * Builds the event a listener gets when a sound reaches it (ADR-172).
 *
 * Whether a sound reaches someone, and how clearly, is world-model's
 * `HearingBehavior` to answer (ADR-401). This file asks it for one sound and
 * one listener and turns the answer into an `IAudibilityEvent`.
 *
 * Public interface: propagate.
 * Owner context: `@sharpee/engine` — runtime / sound subsystem.
 */

import type { EntityId } from '@sharpee/core';
import type { IAudibilityEvent, ISound } from '@sharpee/if-domain';
import { HearingBehavior, type WorldModel } from '@sharpee/world-model';

/**
 * Propagate a sound to a single listener.
 *
 * @param sound - The sound made
 * @param listenerId - The entity it might reach
 * @param world - The live world
 * @param timestamp - The turn-sequence integer, for ordering events
 * @returns The listener's event, or null when it is no hearer, the sound
 *   does not reach it, or it is in no room
 */
export function propagate(
  sound: ISound,
  listenerId: EntityId,
  world: WorldModel,
  timestamp: number,
): IAudibilityEvent | null {
  const listener = world.getEntity(listenerId);
  if (!listener) return null;

  const hearing = HearingBehavior.hear(
    { roomId: sound.sourceLocation, tier: sound.volumeTier, thingId: sound.sourceEntity },
    listener,
    world,
  );
  if (!hearing) return null;

  return {
    sourceRoomId: sound.sourceLocation,
    targetRoomId: hearing.hearerRoomId,
    wallId: hearing.wallId,
    sourceEntityId: sound.sourceEntity,
    kind: sound.kind,
    volumeTier: sound.volumeTier,
    audibilityTier: hearing.tier,
    content: sound.content,
    // The words arrive only at the tiers that carry them (ADR-401 D3).
    ...(sound.statement !== undefined && (hearing.tier === 'full' || hearing.tier === 'muffled')
      ? { statement: sound.statement }
      : {}),
    timestamp,
  };
}
