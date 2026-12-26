/**
 * Audibility event handler — ADR-172 Phase 7a, ported to engine prose
 * pipeline per ADR-174.
 *
 * Handles `sound.audibility.heard`. Converts each `IAudibilityEvent`
 * (per-listener perception of a propagated sound, produced by the
 * engine's sound dispatcher in Phase 6) into a single text block via
 * the `sound.heard.<kind>.<tier>` template family registered in the
 * active language pack (lang-en-us ships defaults; stories override
 * per kind). A sound a story declares has a line by place instead of by
 * tier: `sound.heard.<kind>.own-room` where the sound is made, and
 * `sound.heard.<kind>.another-room` anywhere else (ADR-401's plan, Q10).
 *
 * Naming discipline:
 *   - `audio`      — Web Audio playback (ADR-169 `AudioManager`).
 *   - `sound`      — the media-cue channel id (`media.sound.play`,
 *                    ADR-163).
 *   - `audibility` — ADR-172 perception of propagated sound, this
 *                    handler.
 *
 * Public interface: `handleAudibilityHeard`.
 *
 * Owner context: `@sharpee/engine` — internal prose pipeline.
 *
 * Listener filtering: in single-user scope today the player is the
 * only entity carrying `ListenerTrait` automatically, so every
 * audibility event delivered here is for the player. The dispatcher
 * already writes the listener id into `event.entities.target`; when
 * L2's NPC-listener work lands, this handler will need to filter
 * `event.entities.target === playerId` before rendering.
 *
 * @see ADR-172 — Spatial Sound Propagation §Channel routing
 * @see ADR-174 §Engine-internal prose pipeline (port from text-service)
 */

import type { ITextBlock } from '@sharpee/text-blocks';
import { BLOCK_KEYS } from '@sharpee/text-blocks';
import type { ISemanticEvent } from '@sharpee/core';
import { SPEECH_SOUND_KIND, type IAudibilityEvent } from '@sharpee/if-domain';
import type { HandlerContext } from './types.js';
import { createBlocks } from '../assemble.js';
import { phraseAvailable, renderLine, renderViaPhrase, flattenBlocks } from '../phrase-render.js';

const AUDIBILITY_TEMPLATE_PREFIX = 'sound.heard';

/**
 * Handle a `sound.audibility.heard` event.
 *
 * Resolves the kind's line for the place it was heard in, when it has one,
 * or `sound.heard.<kind>.<tier>` from the language provider,
 * falling back to `sound.heard.default.<tier>` when the kind-specific
 * template is not registered. Returns one `ITextBlock` per event, or
 * `[]` when the event is malformed, the tier is `silent`, the kind's own
 * template is registered empty, or no template resolves.
 */
export function handleAudibilityHeard(
  event: ISemanticEvent,
  context: HandlerContext,
): ITextBlock[] {
  const provider = context.languageProvider;
  if (!provider) return [];

  const data = event.data as IAudibilityEvent | undefined;
  if (!data || typeof data !== 'object') return [];
  if (!data.kind || !data.audibilityTier) return [];

  // Listener filtering (ADR-320 Phase 8): now that stories may opt NPCs
  // into ListenerTrait, only the player's own deliveries render as prose —
  // the filter this header's note always scheduled. Events without a
  // target (older emitters, unit fixtures) keep rendering.
  const playerId = context.world?.hasPlayerCharacter ? context.world.playerCharacter.id : undefined;
  if (playerId && event.entities?.target && event.entities.target !== playerId) {
    return [];
  }

  // Defense-in-depth: the dispatcher already filters `silent`, but
  // never render it if one slips through.
  if ((data.audibilityTier as string) === 'silent') return [];

  const params: Record<string, unknown> = {
    kind: data.kind,
  };

  const place = data.sourceRoomId === data.targetRoomId ? 'own-room' : 'another-room';
  const placeId = `${AUDIBILITY_TEMPLATE_PREFIX}.${data.kind}.${place}`;
  const lineAt = (tier: string): string =>
    provider.getTemplate?.(placeId) !== undefined ? placeId : `${AUDIBILITY_TEMPLATE_PREFIX}.${data.kind}.${tier}`;
  // Speech whose words the sound does not carry is heard as voices: the lines
  // for the clearer tiers quote the words.
  const tierWith = (words: boolean): string =>
    data.kind === SPEECH_SOUND_KIND && !words ? 'presence-only' : data.audibilityTier;

  // A kind whose own line is registered empty is silent in prose: the sound
  // was heard, and its author wrote nothing for it. It gets no block, and it
  // does not fall back to the default line, which would print the kind. Its
  // words are not rendered either, so a line with several texts does not move on.
  if (provider.getTemplate?.(lineAt(tierWith(!!data.content?.messageId))) === '') return [];

  // The words are the line as the story tells it, an override included
  // (ADR-422 D7). A line that cannot be printed carries no words.
  const words = data.content?.messageId
    ? flattenBlocks(renderLine(context, data.content.messageId, (data.content.params as Record<string, unknown>) ?? {}, BLOCK_KEYS.ACTION_RESULT))
    : '';
  if (words) params.content = words;
  const tier = tierWith(words !== '');
  const kindId = lineAt(tier);
  const fallbackId = `${AUDIBILITY_TEMPLATE_PREFIX}.default.${tier}`;

  // Phrase path (ADR-192): the words are bound as the `content` scalar of the
  // `sound.heard.*` template.
  if (phraseAvailable(context)) {
    const blocks =
      renderViaPhrase(context, kindId, params, BLOCK_KEYS.ACTION_RESULT) ??
      renderViaPhrase(context, fallbackId, params, BLOCK_KEYS.ACTION_RESULT);
    return blocks ?? [];
  }

  // Legacy string path — only when the pipeline has no world (some unit tests).
  let message = provider.getMessage(kindId, params);
  if (!message || message === kindId) {
    message = provider.getMessage(fallbackId, params);
    if (!message || message === fallbackId) {
      return [];
    }
  }

  return createBlocks(BLOCK_KEYS.ACTION_RESULT, message);
}
