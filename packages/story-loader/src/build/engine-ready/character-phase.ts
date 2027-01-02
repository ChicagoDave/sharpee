/**
 * character-phase.ts — the `character-phase` step: the tick phases of the story's people on the NPC service, `after seeing` and then the character model.
 *
 * The character-phase registry was built at world build (the start step —
 * authored configs only; every mutable runtime field rides
 * `CharacterModelTrait` through the world snapshot). Engine-ready is where
 * the NPC service exists to register the tick phase on. A story with no
 * character blocks has no registry and registers nothing.
 *
 * Public interface: registerCharacterPhase (the `character-phase` step).
 * Owner context: @sharpee/story-loader (language-neutral IR consumer).
 *
 * References:
 * - ADR-389 D2 — the engine wiring as a named step list.
 * - ADR-310 Phase 5, D17; ADR-318 — the tick phase and what it may hold.
 */
import { registerCharacterModelPhase } from '@sharpee/character';
import type { StoryEngine } from '@sharpee/engine';
import type { WorldModel } from '@sharpee/world-model';
import type { BuildContext } from '../context.js';

/**
 * The `character-phase` step: register the phase of `after seeing` when the
 * story has such a clause, and the character model's when it models anybody.
 * @param story the build context (its `characterRegistry`)
 * @param _world the built world (unused; the registry already resolved its ids)
 * @param engine the story-facing engine role
 */
export function registerCharacterPhase(story: BuildContext, _world: WorldModel, engine: StoryEngine): void {
  // ADR-423 D12: before anybody takes their turn, so that somebody who walks
  // off answers first, and goals and influences see what the clauses changed.
  const { seeing } = story.runtime;
  if (seeing.hasWatchers()) {
    engine.getNpcService().registerTickPhase('chord-seeing', (npcs, ctx) => seeing.answerWhatWasSeen(npcs, ctx), 'before-turns');
  }
  if (story.characterRegistry) {
    registerCharacterModelPhase(engine.getNpcService(), story.characterRegistry);
  }
}
