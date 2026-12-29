/**
 * memory.ts: a person's `remembers` lines, applied to the built world.
 *
 * A line is how the person is when the story begins, so the memories are
 * given before the start block runs, and a statement there can take one
 * away. A memory of `the player` waits for the start block's last line that
 * says who that is, and the lines after it can take that one away too.
 *
 * Public interface: wireMemory, wireMemoryOfPlayer.
 * Owner context: @sharpee/story-loader (language-neutral IR consumer).
 *
 * References:
 * - ADR-418 Amendment 1, A2 and A3.
 */
import type { IREntity, StoryIR } from '@sharpee/chord';
import { MemoryBehavior, type IFEntity, type WorldModel } from '@sharpee/world-model';
import { requireEntity } from '../identity.js';
import { PLAYER_SENTINEL } from '../state-keys.js';

/**
 * Set how long a person's memories last, and give them every memory their
 * lines name, except of the player while nobody holds the role.
 *
 * @param world the world, with every entity built
 * @param irEntity the person's IR
 * @param entity the built person
 */
export function wireMemory(world: WorldModel, irEntity: IREntity, entity: IFEntity): void {
  if (!irEntity.memory) return;
  if (irEntity.memory.turns !== undefined) MemoryBehavior.setUsualLength(entity, irEntity.memory.turns);
  for (const id of irEntity.memory.subjects) {
    if (id === PLAYER_SENTINEL && !world.hasPlayerCharacter) continue;
    MemoryBehavior.remember(entity, requireEntity(world, id, irEntity).id, world);
  }
}

/**
 * Give each person whose lines name `the player` that memory. The start
 * block calls it once, when it has said who the player is.
 *
 * @param ir the compiled story
 * @param world the world, with the player's role settled
 */
export function wireMemoryOfPlayer(ir: StoryIR, world: WorldModel): void {
  for (const irEntity of ir.entities) {
    if (!irEntity.memory?.subjects.includes(PLAYER_SENTINEL)) continue;
    MemoryBehavior.remember(requireEntity(world, irEntity.id, irEntity), world.playerCharacter.id, world);
  }
}
