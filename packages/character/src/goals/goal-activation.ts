/**
 * Goal activation and lifecycle (ADR-145, relocated per ADR-310 D17)
 *
 * Evaluates goal activation conditions against character state and manages
 * the active goal queue. Holds ONLY authored goal definitions — all mutable
 * pursuit state (active flag, current step, paused/interrupted/prepared)
 * lives on the NPC's CharacterModelTrait (`trait.goalState`), so it rides
 * the world-model save path.
 *
 * Public interface: GoalManager.
 * Owner context: @sharpee/character / goals
 */

import { CharacterModelTrait } from '@sharpee/world-model';
import { type CompiledConditionEval, conditionHolds } from '../authored-condition.js';
import {
  GoalDef,
  ActiveGoal,
  GOAL_PRIORITY_VALUES,
  type GoalStep,
  SayStep,
  takesNoTurn,
} from './goal-types.js';


/** A goal as an error names it. */
const goalNamed = (def: GoalDef): string => `Goal \`${def.id}\``;

/** A goal's step at an index, in the leg that runs steps. */
function stepAt(def: GoalDef, index: number, prepared: boolean | undefined): GoalStep | undefined {
  if (def.mode === 'opportunistic' || (def.mode === 'prepared' && prepared)) return undefined;
  return def.steps?.[index];
}

/** That step, when it is a `say`. */
function sayStepAt(def: GoalDef, index: number, prepared: boolean | undefined): SayStep | undefined {
  const step = stepAt(def, index, prepared);
  return step?.type === 'say' ? step : undefined;
}

// ---------------------------------------------------------------------------
// Goal manager
// ---------------------------------------------------------------------------

/**
 * Manages goal activation, deactivation, and interruption for a single NPC.
 * Stateless between turns by construction (ADR-310 D17): definitions are
 * authored and re-registered at load; every mutation goes to the trait.
 */
export class GoalManager {
  /** All authored goal definitions for this NPC. */
  private readonly defs: GoalDef[] = [];

  // =========================================================================
  // Registration
  // =========================================================================

  /**
   * Register a goal definition.
   *
   * @param def - The goal definition
   */
  registerGoal(def: GoalDef): void {
    this.defs.push(def);
  }

  /**
   * Register multiple goal definitions.
   *
   * @param defs - The goal definitions
   */
  registerGoals(defs: GoalDef[]): void {
    this.defs.push(...defs);
  }

  // =========================================================================
  // Evaluation (called each NPC turn)
  // =========================================================================

  /**
   * Evaluate all goal activation and interruption conditions against the
   * trait, mutating `trait.goalState` in place. Activates new goals,
   * interrupts active ones, resumes cleared ones.
   *
   * @param trait - The NPC's CharacterModelTrait
   * @param evalCompiled - Compiled-condition evaluator for `activeWhenCompiled`
   *   defs (required whenever any def carries one; throws otherwise — an
   *   unbound oracle under a compiled story is a wiring defect, not a state)
   * @returns The current active goal queue (priority-sorted, interrupted last)
   */
  evaluate(trait: CharacterModelTrait, evalCompiled?: CompiledConditionEval): ActiveGoal[] {
    // Check for new activations. Edge-triggered (seam-1 ruling 2026-08-16):
    // a goal activates only on the false→true transition of its condition,
    // sampled in `state.conditionHeld`. A completed goal whose condition
    // held throughout (or is empty, hence vacuously true forever) does not
    // re-run; it re-runs only after the condition drops and returns. An
    // active goal keeps the sample that activated it — its pursuit spans
    // any unobserved dips. `while`, `repeating` and `once` are ADR-423
    // change 32; a goal's line that was waiting when it stopped is dropped
    // by the speech sub-step, which finds the goal no longer on it.
    for (const def of this.defs) {
      const state = trait.getGoalState(def.id);
      if (state.active) {
        if (!conditionHolds(def.while, trait, evalCompiled, goalNamed(def))) {
          this.deactivate(trait, def.id);
          state.stopped = true;
        }
        continue;
      }
      const { starts, held } = this.start(def, trait, evalCompiled);
      if (starts) {
        state.active = true;
        state.currentStep = 0;
        state.paused = false;
        state.interrupted = false;
        state.prepared = false;
        delete state.stepBegun;
        delete state.stopped;
      }
      // A goal keeps the sample it started on, and one started again after a
      // stop counts as started by its condition, so that it runs once.
      state.conditionHeld = starts || held;
    }

    const activeGoals = this.getActiveGoals(trait);

    // Check for interruptions on active goals
    this.evaluateInterruptions(activeGoals, trait);

    // Sort by priority (highest first), interrupted goals at the end
    activeGoals.sort((a, b) => {
      if (a.state.interrupted !== b.state.interrupted) {
        return a.state.interrupted ? 1 : -1;
      }
      return GOAL_PRIORITY_VALUES[b.def.priority] - GOAL_PRIORITY_VALUES[a.def.priority];
    });

    return activeGoals;
  }

  /**
   * Whether a goal that is not running starts now, and whether what starts it
   * holds. Changes nothing.
   */
  private start(def: GoalDef, trait: CharacterModelTrait, evalCompiled?: CompiledConditionEval): { starts: boolean; held: boolean } {
    const state = trait.goalState[def.id];
    if (def.repeat === 'once' && (state?.runs ?? 0) > 0) return { starts: false, held: state?.conditionHeld ?? false };
    const lasts = conditionHolds(def.while, trait, evalCompiled, goalNamed(def));
    const held = lasts
      && conditionHolds(def.activatesWhen, trait, evalCompiled, goalNamed(def))
      && conditionHolds(def.activeWhenCompiled, trait, evalCompiled, goalNamed(def));
    if (state?.stopped) return { starts: lasts, held };
    return { starts: held && (def.repeat === 'repeating' || state?.conditionHeld !== true), held };
  }

  // =========================================================================
  // State queries
  // =========================================================================

  /**
   * Get the highest-priority non-interrupted, non-paused active goal.
   *
   * @param trait - The NPC's CharacterModelTrait
   * @returns The top goal, or undefined
   */
  getTopGoal(trait: CharacterModelTrait): ActiveGoal | undefined {
    return this.evaluateOrder(trait).find(g => !g.state.interrupted && !g.state.paused);
  }

  /**
   * Check if a goal is currently active.
   *
   * @param trait - The NPC's CharacterModelTrait
   * @param goalId - The goal ID
   * @returns True if the goal is active
   */
  isActive(trait: CharacterModelTrait, goalId: string): boolean {
    return trait.goalState[goalId]?.active ?? false;
  }

  /**
   * Get all active goals in registration order (unsorted view).
   *
   * @param trait - The NPC's CharacterModelTrait
   * @returns Active goals paired with their live trait state
   */
  getActiveGoals(trait: CharacterModelTrait): ActiveGoal[] {
    const active: ActiveGoal[] = [];
    for (const def of this.defs) {
      const state = trait.goalState[def.id];
      if (state?.active) {
        active.push({ def, state });
      }
    }
    return active;
  }

  /**
   * The line an active goal is on: its current step, when that step is a
   * `say` and nothing has paused or interrupted the goal.
   *
   * @param trait - The NPC's CharacterModelTrait
   * @param goalId - The goal ID
   * @returns The goal with its say step; `suspended` when the goal is on one
   *   but may not act; undefined when the goal is not on one
   */
  sayStepOf(trait: CharacterModelTrait, goalId: string): { def: GoalDef; step: SayStep } | 'suspended' | undefined {
    const def = this.defs.find(d => d.id === goalId);
    const state = trait.goalState[goalId];
    if (!def || !state?.active) return undefined;
    const step = sayStepAt(def, state.currentStep, state.prepared);
    if (!step) return undefined;
    return state.paused || state.interrupted ? 'suspended' : { def, step };
  }

  /**
   * The step an active goal is on, when it runs steps and nothing has paused
   * or interrupted it.
   *
   * @param trait - The NPC's CharacterModelTrait
   * @param goalId - The goal ID
   */
  stepOf(trait: CharacterModelTrait, goalId: string): GoalStep | undefined {
    const def = this.defs.find(d => d.id === goalId);
    const state = trait.goalState[goalId];
    if (!def || !state?.active || state.paused || state.interrupted) return undefined;
    return stepAt(def, state.currentStep, state.prepared);
  }

  /**
   * The lines this NPC's goals would come to this turn, worked out without
   * activating, interrupting or resuming anything. It follows the goal
   * sub-step's order: the goals below one that has a step to perform have no
   * line this turn, unless a goal above it has just come to a line. Steps
   * that take no turn are looked past, and what they would change is not
   * known here, so a later step's `when` is read as things stand.
   *
   * @param trait - The NPC's CharacterModelTrait
   * @param evalCompiled - Compiled-condition evaluator, as for `evaluate`
   * @returns Each goal with its say step, highest priority first
   */
  previewSays(trait: CharacterModelTrait, evalCompiled?: CompiledConditionEval): Array<{ def: GoalDef; step: SayStep }> {
    const pursued = this.defs
      .filter(def => this.wouldPursue(def, trait, evalCompiled))
      .sort((a, b) => GOAL_PRIORITY_VALUES[b.priority] - GOAL_PRIORITY_VALUES[a.priority]);
    const says: Array<{ def: GoalDef; step: SayStep }> = [];
    let turnUsed = false;
    for (const def of pursued) {
      const state = trait.goalState[def.id];
      const { step, over } = this.nextStepThatTakesATurn(def, trait, evalCompiled);
      if (step?.type === 'say') {
        says.push({ def, step });
        if (!trait.pendingLineFrom({ kind: 'goal', goalId: def.id })) turnUsed = true;
      } else if (!turnUsed && !over) {
        break;
      }
    }
    return says;
  }

  /** The step a goal would be on once those that take no turn are behind it; `over` when none is left. */
  private nextStepThatTakesATurn(
    def: GoalDef,
    trait: CharacterModelTrait,
    evalCompiled?: CompiledConditionEval,
  ): { step?: GoalStep; over: boolean } {
    const state = trait.goalState[def.id];
    const running = state?.active === true;
    let index = running ? state.currentStep : 0;
    let begun = running && state.stepBegun === true;
    for (;;) {
      const step = stepAt(def, index, running ? state.prepared : false);
      if (!step) return { over: index > 0 && def.mode === 'sequential' };
      if (!takesNoTurn(step) && (begun || conditionHolds(step.when, trait, evalCompiled, goalNamed(def)))) return { step, over: false };
      begun = false;
      index++;
    }
  }

  /** Whether a goal is, or is about to be, active with nothing suspending it. */
  private wouldPursue(def: GoalDef, trait: CharacterModelTrait, evalCompiled?: CompiledConditionEval): boolean {
    const state = trait.goalState[def.id];
    if (def.interruptedBy?.some(pred => trait.evaluate(pred))) return false;
    if (state?.active) {
      return !state.paused && (!state.interrupted || def.resumeOnClear === true)
        && conditionHolds(def.while, trait, evalCompiled, goalNamed(def));
    }
    return this.start(def, trait, evalCompiled).starts;
  }

  /**
   * A goal's place among this NPC's goals, in file order.
   *
   * @param goalId - The goal ID
   * @returns The index, or -1 when there is no such goal
   */
  indexOf(goalId: string): number {
    return this.defs.findIndex(d => d.id === goalId);
  }

  /**
   * Advance the current step of a goal (after step completion). A completed
   * sequential goal deactivates; a completed prepared goal switches to
   * opportunistic behavior.
   *
   * @param trait - The NPC's CharacterModelTrait
   * @param goalId - The goal ID
   */
  advanceStep(trait: CharacterModelTrait, goalId: string): void {
    const state = trait.goalState[goalId];
    if (!state?.active) return;
    const def = this.defs.find(d => d.id === goalId);
    if (!def) return;

    state.currentStep++;
    delete state.stepBegun;

    // Check if all sequential steps are done
    if (def.steps && state.currentStep >= def.steps.length) {
      if (def.mode === 'prepared') {
        // Switch to opportunistic for the final act
        state.prepared = true;
      } else {
        // Sequential goal complete — deactivate
        this.complete(trait, goalId);
      }
    }
  }

  /**
   * Complete a goal: it has run once more, and is no longer active.
   *
   * @param trait - The NPC's CharacterModelTrait
   * @param goalId - The goal ID
   */
  complete(trait: CharacterModelTrait, goalId: string): void {
    const state = trait.goalState[goalId];
    if (state) state.runs = (state.runs ?? 0) + 1;
    this.deactivate(trait, goalId);
  }

  // =========================================================================
  // Private helpers
  // =========================================================================

  /** Active goals in priority order (interrupted last) without re-evaluating conditions. */
  private evaluateOrder(trait: CharacterModelTrait): ActiveGoal[] {
    const goals = this.getActiveGoals(trait);
    goals.sort((a, b) => {
      if (a.state.interrupted !== b.state.interrupted) {
        return a.state.interrupted ? 1 : -1;
      }
      return GOAL_PRIORITY_VALUES[b.def.priority] - GOAL_PRIORITY_VALUES[a.def.priority];
    });
    return goals;
  }

  /**
   * Evaluate interruption and resumption conditions for all active goals.
   *
   * For interrupted goals with resumeOnClear, checks if interruption
   * conditions have cleared and resumes them. For non-interrupted goals,
   * checks if any interruption conditions are now met and interrupts them.
   *
   * @param activeGoals - The active goal queue
   * @param trait - The NPC's CharacterModelTrait
   */
  private evaluateInterruptions(
    activeGoals: ActiveGoal[],
    trait: CharacterModelTrait,
  ): void {
    for (const goal of activeGoals) {
      if (goal.state.interrupted) {
        // Check if interruption conditions cleared and goal should resume
        if (goal.def.resumeOnClear && goal.def.interruptedBy) {
          const stillInterrupted = goal.def.interruptedBy.some(pred =>
            trait.evaluate(pred),
          );
          if (!stillInterrupted) {
            goal.state.interrupted = false;
          }
        }
        continue;
      }

      // Check if this goal should be interrupted
      if (goal.def.interruptedBy) {
        const shouldInterrupt = goal.def.interruptedBy.some(pred =>
          trait.evaluate(pred),
        );
        if (shouldInterrupt) {
          goal.state.interrupted = true;
        }
      }
    }
  }

  /** Deactivate a goal, resetting its pursuit state for a possible future re-activation. */
  private deactivate(trait: CharacterModelTrait, goalId: string): void {
    const state = trait.goalState[goalId];
    if (!state) return;
    state.active = false;
    state.currentStep = 0;
    state.paused = false;
    state.interrupted = false;
    state.prepared = false;
    delete state.stepBegun;
  }
}
