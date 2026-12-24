// packages/engine/src/sound/index.ts

/**
 * @sharpee/engine/sound — spatial sound propagation runtime (ADR-172).
 *
 * Owner context: engine layer. Delivering the turn's sounds is the
 * engine's; the rule for who hears what is `HearingBehavior` in
 * `@sharpee/world-model` (ADR-401).
 *
 * Public interface:
 *  - `propagate(sound, listenerId, world, timestamp)` — produce an
 *    `AudibilityEvent` (or null) for a single listener.
 *  - `clarityToTier(clarity)` — `HearingBehavior`'s clarity table.
 *  - `SoundDispatcher` — per-turn fan-out: for each buffered sound,
 *    propagate to every `ListenerTrait` entity and emit one
 *    `sound.audibility.heard` semantic event per non-silent result
 *    (Phase 6 Step 6.2).
 *  - The event types it fires are `SOUND_EVENT_TYPES` in `@sharpee/if-domain`.
 *
 * @see ADR-172 — Spatial Sound Propagation
 */

import { HearingBehavior } from '@sharpee/world-model';

export { propagate } from './propagation.js';
export const clarityToTier = HearingBehavior.clarityToTier;
export { SoundDispatcher } from './dispatcher.js';
