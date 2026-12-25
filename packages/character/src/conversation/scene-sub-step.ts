/**
 * The scenes sub-step: what is left of a scene once everyone has spoken. A
 * participant who moved away closes it on exit, the player's scene closes
 * when the player is no longer in the room with it, and unattended scenes
 * decay on silence.
 *
 * Public interface: runSceneSubStep.
 * Owner context: @sharpee/character — conversation.
 *
 * References:
 *   ADR-320 D10 — scene lifecycle.
 *   ADR-421 D1 — reactions, threads and lines moved to steps of their own.
 *   GH #711 — the player's scene closes on the turn the player leaves it.
 */

import type { ISemanticEvent } from '@sharpee/core';
import type { IFEntity } from '@sharpee/world-model';
import type { TickContext, SceneTickSurface } from '../tick-support.js';
import type { CharacterPhaseRegistry } from '../tick-phases.js';
import { roomOf } from './ready-lines.js';
import { createSceneTalk } from './scene-talk.js';
import { readSceneStore } from './scene-store.js';
import { applySceneDirectives, ageScenes } from './scene-runtime.js';

/**
 * Close the scenes someone has left, then the ones nobody has spoken in.
 *
 * @param _npcs - The tick's NPCs (unused: every live scene is looked at)
 * @param ctx - The tick context
 * @param registry - Character phase registry
 * @param surface - This tick's surface, with who moved
 * @returns The closes' wire events, and any parting lines
 */
export function runSceneSubStep(
  _npcs: IFEntity[],
  ctx: TickContext,
  registry: CharacterPhaseRegistry,
  surface: SceneTickSurface,
): ISemanticEvent[] {
  const { world } = ctx;
  const runtime = world.getSceneRuntime();
  if (!runtime) return [];
  const events: ISemanticEvent[] = [];
  const { pushWire, memory } = createSceneTalk(ctx, registry, events);

  // A participant whose goal moved it away this turn closes the scene
  // on `exit` — legality held by construction (the world accepted the
  // move in the goal sub-step).
  for (const scene of Object.values(readSceneStore(world).scenes)) {
    const mover = [...scene.participantIds].filter((p) => surface.movedNpcIds.has(p)).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))[0];
    if (mover) {
      const rooms = new Set(scene.participantIds.map((p) => world.getLocation(p)));
      if (rooms.size <= 1) continue;
      pushWire(
        applySceneDirectives(world, scene.id, [{ kind: 'close-scene', boundary: 'exit', leaverId: mover }], memory),
      );
      continue;
    }
    // GH #711: the player's scene closes on the turn the player is no
    // longer in the room with it, however they left. `going` closes it
    // itself and speaks the parting line on the way out; this is every
    // other way of leaving, where the speaker is already out of earshot
    // and the thread parks with nothing said.
    if (!scene.participantIds.includes(ctx.playerId)) continue;
    const playerRoom = roomOf(world, ctx.playerId);
    if (scene.participantIds.every((p) => roomOf(world, p) === playerRoom)) continue;
    pushWire(
      applySceneDirectives(world, scene.id, [{ kind: 'close-scene', boundary: 'exit', leaverId: ctx.playerId }], memory),
    );
  }

  // Unattended scenes decay into a `silence` close (Phase 5's machinery,
  // wired to its runtime caller here).
  pushWire(
    ageScenes(
      world,
      memory,
      undefined,
      runtime.partingLine ? (o, p, k) => runtime.partingLine!(o, p, k) : undefined,
    ),
  );

  return events;
}
