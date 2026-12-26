/**
 * spoken-line.ts — who said a line in a conversation, where, and to whom.
 *
 * A line can come out as the answer to a command or on the speaker's own
 * turn, and three places put it on the scene wire. Each stamps the wire's
 * event with what this module works out, so a line is the same located
 * event, done by its speaker, whichever way it came, with the same sound
 * for whoever cannot see the speaker.
 *
 * Public interface: spokenLineEntities, spokenLineOf, spokenLineSound,
 * SPOKEN_LINE_EVENTS, TIERS_WITH_WORDS, SpokenLine.
 * Owner context: world-model (per-world wiring surface).
 *
 * References: ADR-400 D12 as amended 2026-12-24; ADR-320 D12 (the wire);
 * ADR-401 D6 (a line's sound side).
 */

import type { ISemanticEvent } from '@sharpee/core';
import { type AudibilityTier, SPEECH_SOUND_KIND, type ISound, type VolumeTier } from '@sharpee/if-domain';
import { readSceneStore } from '../traits/character-model/conversation-scene-store.js';
import type { WorldModel } from '../world/WorldModel.js';
import type { SceneWireEvent } from './scene-wire.js';

/** The wire events that carry a line somebody said. A thread's parting line is one. */
export const SPOKEN_LINE_EVENTS: readonly string[] = [
  'character.scene.utterance',
  'character.scene.thread-parting',
];

/** The clearness at which the words of a line arrive (ADR-401 D6). */
export const TIERS_WITH_WORDS: readonly AudibilityTier[] = ['full', 'muffled'];

/** A line said in a conversation, read from its event. */
export interface SpokenLine {
  /** The key of the phrase that was said. */
  phraseKey: string;
  speakerId: string;
  /** Everyone else in the conversation. */
  others: readonly string[];
}

/**
 * The entities of a wire event that carries a line: the speaker as its
 * actor, the speaker's room, and the others in the conversation.
 *
 * @param world the live world, as the line is said
 * @param wire the wire event
 * @returns the entities, or undefined for a wire event that carries no line
 */
export function spokenLineEntities(world: WorldModel, wire: SceneWireEvent): ISemanticEvent['entities'] | undefined {
  if (wire.kind !== 'utterance' && wire.kind !== 'thread-parting') return undefined;
  const speakerId = wire.kind === 'utterance' ? wire.speakerId : wire.ownerId;
  const saidTo = wire.kind === 'utterance' ? wire.addresseeId : wire.partnerId;
  const seated = wire.sceneId === undefined ? [] : readSceneStore(world).scenes[wire.sceneId]?.participantIds ?? [];
  const others = new Set([...seated, ...(saidTo !== undefined ? [saidTo] : [])]);
  others.delete(speakerId);
  const location = world.getContainingRoom(speakerId)?.id;
  return {
    actor: speakerId,
    ...(saidTo !== undefined ? { target: saidTo } : {}),
    ...(location !== undefined ? { location } : {}),
    others: [...others],
  };
}

/**
 * Read a spoken line back from its event. Who it was said to is read from
 * the line's own data as well as from the event's entities: a line that
 * travels as an interceptor's effect keeps only its speaker there.
 *
 * @param event any event
 * @returns the line, or undefined when the event carries none
 */
export function spokenLineOf(event: ISemanticEvent): SpokenLine | undefined {
  if (!SPOKEN_LINE_EVENTS.includes(event.type)) return undefined;
  const { data, entities } = event;
  if (typeof data !== 'object' || data === null || !('messageId' in data) || typeof data.messageId !== 'string') return undefined;
  if (entities?.actor === undefined) return undefined;
  const others = new Set(entities.others ?? []);
  if ('addresseeId' in data && typeof data.addresseeId === 'string') others.add(data.addresseeId);
  if ('partnerId' in data && typeof data.partnerId === 'string') others.add(data.partnerId);
  return { phraseKey: data.messageId, speakerId: entities.actor, others: [...others] };
}

/**
 * The sound side of a spoken line (ADR-401 D6): what someone who cannot see
 * the speaker gets of it.
 *
 * @param event the wire event that carries the line
 * @param volumeTier how loudly it was said
 * @param heard the phrase's params, and who has already read the words elsewhere
 * @returns the sound, or undefined when the event carries no line or its
 *   speaker is in no room
 */
export function spokenLineSound(
  event: ISemanticEvent,
  volumeTier: VolumeTier,
  heard: { params?: Record<string, unknown>; toldTo?: string } = {},
): ISound | undefined {
  const said = spokenLineOf(event);
  const sourceLocation = event.entities.location;
  if (!said || sourceLocation === undefined) return undefined;
  return {
    kind: SPEECH_SOUND_KIND,
    volumeTier,
    sourceEntity: said.speakerId,
    sourceLocation,
    ofEvent: event.id,
    content: { messageId: said.phraseKey, ...(heard.params ? { params: heard.params } : {}) },
    ...(heard.toldTo !== undefined ? { toldTo: heard.toldTo } : {}),
  };
}
