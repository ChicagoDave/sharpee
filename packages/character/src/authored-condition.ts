/**
 * authored-condition.ts — a condition an author puts on a goal, a step of one
 * or an influence, and whether it holds for the person whose it is (ADR-423
 * changes 32 and 33).
 *
 * Public interface: AuthoredCondition, CompiledConditionEval, conditionHolds.
 * Owner context: @sharpee/character.
 */
import type { CharacterModelTrait } from '@sharpee/world-model';
import type { IRCondition } from '@sharpee/chord';

/** Predicate names that must all hold, or a condition compiled from Chord. */
export type AuthoredCondition = string[] | IRCondition;

/** Pre-bound compiled-condition evaluator (the story oracle, closed over one NPC). */
export type CompiledConditionEval = (cond: IRCondition) => boolean;

/**
 * Whether a condition holds for the person whose it is.
 *
 * @param condition - The condition; an absent one always holds
 * @param trait - The person's character model
 * @param evalCompiled - The story oracle, bound to the person
 * @param whose - What carries the condition, for the error: "Goal `tidy`"
 * @throws Error when a compiled condition has no story oracle to read it (ADR-310 Phase 5: never a silent false)
 */
export function conditionHolds(
  condition: AuthoredCondition | undefined,
  trait: CharacterModelTrait,
  evalCompiled: CompiledConditionEval | undefined,
  whose: string,
): boolean {
  if (condition === undefined) return true;
  if (Array.isArray(condition)) return condition.every((predicate) => trait.evaluate(predicate));
  if (!evalCompiled) throw new Error(`${whose} carries a compiled condition but no story oracle is bound.`);
  return evalCompiled(condition);
}
