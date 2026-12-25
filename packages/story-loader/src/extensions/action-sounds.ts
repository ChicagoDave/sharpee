/**
 * action-sounds.ts — the `use action-sounds` registry entry.
 *
 * It gives the acts of the story's world a sound side: a hearer who cannot
 * see an act hears it. How loud each action is belongs to the action.
 *
 * Public interface: ACTION_SOUNDS_EXTENSION.
 * Owner context: @sharpee/story-loader (language-neutral IR consumer).
 *
 * References:
 * - ADR-401 D3 — an act has a sound side, and a story turns it on.
 */
import type { ExtensionRegistration } from '../extension-registry.js';

export const ACTION_SOUNDS_EXTENSION: ExtensionRegistration = {
  registerWorld: (world) => world.registerActionSounds(),
};
