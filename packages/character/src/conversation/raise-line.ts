/**
 * raise-line.ts — a line a character says on their own turn, told both ways:
 * the events a watcher perceives and reads, and the speech sound for a hearer
 * who cannot see the speaker.
 *
 * Public interface: raiseLine, paramsOfLine, SCENE_LINE_SPOKEN_EVENT,
 *   volumeFromColoring, loudnessOf, SaidLine.
 * Owner context: @sharpee/character — conversation.
 *
 * References:
 *   ADR-401 D6 — a spoken line is an event with a sound side.
 *   ADR-320 Phase 8 design §3a — the coloring sets the loudness.
 *   GH #711 — the prose event prints the authored phrase as written.
 */

import type { ISemanticEvent } from '@sharpee/core';
import type { VolumeTier } from '@sharpee/if-domain';
import { nounPhraseFor } from '@sharpee/stdlib';
import { type IFEntity, spokenLineEntities, spokenLineSound, type SceneWireEvent, type WorldModel } from '@sharpee/world-model';
import type { PropagationColoring } from '../propagation/propagation-types.js';
import { createEvent, type TickContext } from '../tick-support.js';
import type { CharacterPhaseRegistry } from '../tick-phases.js';

/**
 * The prose event of a line spoken on the speaker's own turn (GH #711). Its
 * `messageId` is the authored phrase, which the prose pipeline renders as
 * written.
 */
export const SCENE_LINE_SPOKEN_EVENT = 'character.line.spoken';

/** How loudly a line of this coloring is said (Phase 8 design §3a). */
export function volumeFromColoring(coloring?: PropagationColoring): VolumeTier {
  if (coloring === 'conspiratorial' || coloring === 'fearful') return 'whisper';
  if (coloring === 'dramatic') return 'raised';
  return 'normal';
}

/** How loudly a character speaks, from the authored coloring of its profile. */
export function loudnessOf(registry: CharacterPhaseRegistry, npcId: string): VolumeTier {
  return volumeFromColoring(registry.getConfig(npcId)?.propagationProfile?.coloring);
}

/**
 * The params one of a character's own lines is printed with, the same whether
 * or not it is said in a conversation (GH #1028). A story's phrases supply what
 * their templates need through the scene runtime (GH #1031); a builder story
 * binds no reader, and its lines get the speaker alone.
 *
 * @param world - The world, whose scene runtime holds the reader
 * @param speaker - Who says it
 * @param messageId - The phrase's key
 * @returns The params, `speaker` among them
 */
export function paramsOfLine(world: WorldModel, speaker: IFEntity, messageId: string): Record<string, unknown> {
  return world.getSceneRuntime()?.lineParams?.(speaker.id, messageId) ?? { speaker: nounPhraseFor(speaker) };
}

/** One line, as it is said. */
export interface SaidLine {
  /** The scene it is said in; absent for a line said outside any. */
  sceneId?: string;
  speakerId: string;
  addresseeId?: string;
  /** The key of the authored phrase. */
  messageId: string;
  params?: Record<string, unknown>;
}

/**
 * Raise a line's events and make its sound.
 *
 * @param ctx - The tick context, whose buffer takes the sound
 * @param line - The line
 * @param loudness - How loudly it is said
 * @returns The wire event, which the sound names, then the prose event
 */
export function raiseLine(
  ctx: Pick<TickContext, 'world' | 'emitSound'>,
  line: SaidLine,
  loudness: VolumeTier,
): ISemanticEvent[] {
  const { sceneId, speakerId, addresseeId, messageId, params } = line;
  const { world } = ctx;
  const who = {
    ...(sceneId !== undefined ? { sceneId } : {}),
    speakerId,
    ...(addresseeId !== undefined ? { addresseeId } : {}),
    messageId,
  };
  const wire: SceneWireEvent = { kind: 'utterance', ...who, beats: [] };
  const raised = createEvent('character.scene.utterance', { ...wire });
  const said = { ...raised, entities: spokenLineEntities(world, wire) ?? raised.entities };
  const sound = spokenLineSound(said, loudness, { params });
  if (sound) ctx.emitSound?.(sound);
  return [said, createEvent(SCENE_LINE_SPOKEN_EVENT, { ...who, params: params ?? {} }, speakerId, said.entities.location)];
}
