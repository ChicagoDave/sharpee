/**
 * action-sounds.ts — the `use action-sounds` manifest (ADR-401 D3).
 *
 * The header line that gives the story's actions a sound side: a hearer who
 * cannot see an act hears it. A story without the line has no action sounds.
 *
 * Contributes **no trait adjectives**: how loud each action is belongs to the
 * action, not to an entity.
 *
 * Public interface: ACTION_SOUNDS_MANIFEST.
 * Owner context: @sharpee/chord (language frontend; browser-safe).
 */
import type { ExtensionManifest } from './types.js';

export const ACTION_SOUNDS_MANIFEST: ExtensionManifest = {
  name: 'action-sounds',
  traitAdjectives: [],
};
