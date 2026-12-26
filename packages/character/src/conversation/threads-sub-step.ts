/**
 * The threads sub-step: find the characters whose conversation thread has a
 * move ready toward the player. A thread's beat runs in the speech sub-step,
 * when its owner has the floor or is interrupted, so nothing changes here.
 *
 * Public interface: runThreadsSubStep, threadMoveReady.
 * Owner context: @sharpee/character — conversation.
 *
 * References:
 *   ADR-320 D14 — threads run between their owner and the player only.
 *   ADR-421 D1 — a thread is ready only if it can take the conversation it needs.
 */

import type { ISemanticEvent } from '@sharpee/core';
import { type IFEntity, type PendingLine, TraitType } from '@sharpee/world-model';
import type { TickContext, SceneTickSurface } from '../tick-support.js';
import type { CharacterPhaseRegistry } from '../tick-phases.js';
import { canTalkToPlayer } from './ready-lines.js';

/**
 * Whether a character's thread has something to say to the player now. True
 * also when the player is in someone else's conversation: whether that one
 * lets go is asked when the thread would speak.
 *
 * @param npc - The thread's owner
 * @param ctx - The tick context
 * @returns The thread's priority when a move is ready and its owner is free to talk to the player
 */
export function threadMoveReady(
  npc: IFEntity,
  ctx: Pick<TickContext, 'world' | 'playerId'>,
): PendingLine['priority'] | undefined {
  const { world, playerId } = ctx;
  const runtime = world.getSceneRuntime();
  if (!runtime?.runBeat || !runtime.threadTurnReady) return undefined;
  if (!npc.has(TraitType.CHARACTER_MODEL)) return undefined;
  if (!canTalkToPlayer(world, npc.id, playerId)) return undefined;
  return runtime.threadTurnReady(npc.id, playerId);
}

/**
 * Put every ready thread's owner on the surface.
 *
 * @param npcs - The tick's NPCs
 * @param ctx - The tick context
 * @param _registry - Character phase registry (unused)
 * @param surface - This tick's surface, which takes the owners
 * @returns No events
 */
export function runThreadsSubStep(
  npcs: IFEntity[],
  ctx: TickContext,
  _registry: CharacterPhaseRegistry,
  surface: SceneTickSurface,
): ISemanticEvent[] {
  for (const npc of npcs) {
    const priority = threadMoveReady(npc, ctx);
    if (priority) surface.readyThreads.set(npc.id, priority);
  }
  return [];
}
