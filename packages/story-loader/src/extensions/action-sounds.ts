/**
 * action-sounds.ts — the `use action-sounds` registry entry.
 *
 * It registers nothing yet: the actions' own loudness and the emission this
 * line turns on arrive with Phase 4 of the hearing plan
 * (`docs/work/hearing-is-authored/plan.md`), which fills this entry in.
 *
 * Public interface: ACTION_SOUNDS_EXTENSION.
 * Owner context: @sharpee/story-loader (language-neutral IR consumer).
 *
 * References:
 * - ADR-401 D3 — an act has a sound side, and a story turns it on.
 */
import type { ExtensionRegistration } from '../extension-registry.js';

export const ACTION_SOUNDS_EXTENSION: ExtensionRegistration = {};
