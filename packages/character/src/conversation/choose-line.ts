/**
 * choose-line.ts — what a pending line says now: one phrase, or whichever
 * entry of its list applies (ADR-421 D4). A goal's list is read here; a
 * reaction's and a beat's belong to the story, which reads them through the
 * scene runtime.
 *
 * Reading changes nothing but the story's random stream, so the tick reads
 * each line once a turn and keeps the answer.
 *
 * Public interface: chooseEntry, chooseSayStep, chooseLineNow.
 * Owner context: @sharpee/character — conversation.
 */

import {
  type CharacterModelTrait,
  type IFEntity,
  type LineChoice,
  type PendingLine,
  TraitType,
  type WorldModel,
} from '@sharpee/world-model';
import { boundCompiledEval } from '../goals/goal-sub-step.js';
import type { SayEntry, SayStep } from '../goals/goal-types.js';
import type { CharacterPhaseRegistry } from '../tick-phases.js';

/**
 * The first entry of a `say` list that applies.
 *
 * @param entries - The list, in the order written; an entry with no `when` always applies
 * @param holds - Reads an entry's `when`
 * @returns The entry's phrase, `hold-tongue`, or undefined when none applies
 */
export function chooseEntry(
  entries: readonly SayEntry[],
  holds: (when: NonNullable<SayEntry['when']>) => boolean,
): LineChoice | undefined {
  const entry = entries.find(({ when }) => when === undefined || holds(when));
  if (!entry) return undefined;
  return 'messageId' in entry ? { messageId: entry.messageId } : 'hold-tongue';
}

/**
 * What a goal's `say` step says now.
 *
 * @param npc - The goal's owner
 * @param step - The step
 * @param world - The live world
 * @param registry - Character phase registry, holding the story oracle
 * @param asked - The player has asked for the line: what `is asked` reads
 * @returns The choice, or undefined when nothing in the step's list applies
 * @throws Error when a compiled condition has no story oracle to read it
 */
export function chooseSayStep(
  npc: IFEntity,
  step: SayStep,
  world: WorldModel,
  registry: CharacterPhaseRegistry,
  asked = false,
): LineChoice | undefined {
  if (step.messageId !== undefined) return { messageId: step.messageId };
  const trait = npc.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait;
  return chooseEntry(step.list, (when) => {
    if (Array.isArray(when)) {
      return when.every((predicate) =>
        predicate === 'asked' ? asked : predicate === 'not asked' ? !asked : trait.evaluate(predicate));
    }
    const evaluate = boundCompiledEval(registry, npc.id, world, asked);
    if (!evaluate) {
      throw new Error(`\`${npc.id}\` has a \`say\` list with a compiled condition but no story oracle is bound.`);
    }
    return evaluate(when);
  });
}

/**
 * What a pending line says now.
 *
 * @param npc - The speaker
 * @param line - The line
 * @param world - The live world
 * @param registry - Character phase registry
 * @param asked - The player has asked for the line: what `is asked` reads
 * @returns The choice, or undefined when nothing applies and the line stays as it is
 */
export function chooseLineNow(
  npc: IFEntity,
  line: PendingLine,
  world: WorldModel,
  registry: CharacterPhaseRegistry,
  asked = false,
): LineChoice | undefined {
  if (line.source.kind === 'goal') {
    const trait = npc.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait;
    const says = registry.getGoalManager(npc.id)?.sayStepOf(trait, line.source.goalId);
    return says && says !== 'suspended' ? chooseSayStep(npc, says.step, world, registry, asked) : undefined;
  }
  const runtime = world.getSceneRuntime();
  if (runtime?.chooseLine) return runtime.chooseLine(npc.id, line, asked);
  return line.say.kind === 'phrase' ? { messageId: line.say.messageId } : undefined;
}
