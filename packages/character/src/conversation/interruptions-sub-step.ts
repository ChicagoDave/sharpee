/**
 * The interruptions sub-step: every `interrupts` rule's condition is read
 * once, after goals have acted, and nothing later in the turn changes the
 * answer. It changes nothing in the world.
 *
 * Public interface: runInterruptionsSubStep, readInterruptions.
 * Owner context: @sharpee/character — conversation.
 *
 * References:
 *   ADR-421 D1, D3 — when the conditions are read, and what they decide.
 */

import type { ISemanticEvent } from '@sharpee/core';
import { type CharacterModelTrait, type IFEntity, TraitType } from '@sharpee/world-model';
import { boundCompiledEval } from '../goals/goal-sub-step.js';
import type { TickContext, SceneTickSurface } from '../tick-support.js';
import type { CharacterPhaseRegistry } from '../tick-phases.js';
import type { Interruption } from './who-speaks.js';

/**
 * The interruptions these NPCs' rules make now. Each condition is read once.
 *
 * @param npcs - The NPCs whose rules are read
 * @param ctx - The tick context
 * @param registry - Character phase registry, holding the rules and the oracle
 * @returns One interruption for each rule that holds
 * @throws Error when a compiled condition has no story oracle to read it
 */
export function readInterruptions(
  npcs: readonly IFEntity[],
  ctx: Pick<TickContext, 'world'>,
  registry: CharacterPhaseRegistry,
): Interruption[] {
  return npcs.flatMap((npc) => {
    const trait = npc.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait | undefined;
    if (!trait) return [];
    return (registry.getConfig(npc.id)?.interrupts ?? [])
      .filter(({ target, while: condition }) => {
        if (condition === undefined) return true;
        if (Array.isArray(condition)) return condition.every((predicate) => trait.evaluate(predicate));
        const evaluate = boundCompiledEval(registry, npc.id, ctx.world);
        if (!evaluate) {
          throw new Error(`\`${npc.id}\` interrupts \`${target}\` on a compiled condition but no story oracle is bound.`);
        }
        return evaluate(condition);
      })
      .map(({ target }) => ({ interrupterId: npc.id, interruptedId: target }));
  });
}

/**
 * Read every rule for this turn's lines, and keep the answers on the surface.
 *
 * @param npcs - The tick's NPCs
 * @param ctx - The tick context
 * @param registry - Character phase registry
 * @param surface - This tick's surface, which takes the interruptions
 * @returns No events
 */
export function runInterruptionsSubStep(
  npcs: IFEntity[],
  ctx: TickContext,
  registry: CharacterPhaseRegistry,
  surface: SceneTickSurface,
): ISemanticEvent[] {
  surface.interruptions = readInterruptions(npcs, ctx, registry);
  return [];
}
