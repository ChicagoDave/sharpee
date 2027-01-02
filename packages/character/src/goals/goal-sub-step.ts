/**
 * The goal sub-step: for each NPC with goals, activation is re-evaluated,
 * the top active goal's current step is evaluated, and its intent is
 * performed as the NPC through the execution entry, so it is validated,
 * interceptable, and witnessed like a typed command. A conversation in
 * progress suppresses pursuit. A `say` step is not performed here: its line
 * is kept on the trait as pending, and the goal stays on the step until the
 * speech sub-step says it. A step that takes no turn — a `change`, a feeling,
 * an act of losing face, or one whose `when` does not hold — is behind the
 * goal at once. Applied moves go on the surface for the scenes sub-step.
 *
 * Public interface: runGoalSubStep, finishGoalStep, boundCompiledEval.
 * Owner context: @sharpee/character — goals.
 *
 * References:
 *   ADR-145 — goals and their steps.
 *   ADR-329 D6 — a step's act runs as one standard action through the entry.
 *   ADR-310 D16/D17 — conversation suppresses pursuit; state rides the trait.
 *   ADR-421 D2, D4 — a goal moves past a `say` step when the line is said.
 *   ADR-423 changes 32, 34 — `while`, `repeating`, `once`, `when` on a step,
 *     and the steps that are the story's own statements.
 *   ADR-339 D1 — this body moved here from tick-phases.ts unchanged.
 */

import type { ISemanticEvent, EntityId } from '@sharpee/core';
import {
  type IFEntity,
  type WorldModel,
  TraitType,
  type CharacterModelTrait,
  type PendingLineSource,
  RoomTrait,
  Direction,
  type IExitInfo,
  type DirectionType,
} from '@sharpee/world-model';
import type { IRCondition, IRStatement } from '@sharpee/chord';
import { nounPhraseFor, IFActions, type ActSlots, type ExecutionEntry } from '@sharpee/stdlib';
import { conversationSuppressesGoals } from '../conversation/conversation-marker.js';
import { paramsOfLine } from '../conversation/raise-line.js';
import { drainPressure } from '../arbiter/pressure.js';
import {
  type GoalStepContext,
  type StepResult,
  type StepMutation,
  evaluateGoalStep,
  SimpleRoomGraph,
  type ActiveGoal,
  type GoalManager,
} from './index.js';
import { type CompiledConditionEval, conditionHolds } from '../authored-condition.js';
import { takesNoTurn } from './goal-types.js';
import { type TickContext, type SceneTickSurface, createEvent } from '../tick-support.js';
import type { CharacterPhaseRegistry } from '../tick-phases.js';

// ---------------------------------------------------------------------------
// Goal sub-step (ADR-145)
// ---------------------------------------------------------------------------

export function runGoalSubStep(
  npcs: IFEntity[],
  ctx: TickContext,
  registry: CharacterPhaseRegistry,
  surface: SceneTickSurface,
): ISemanticEvent[] {
  const events: ISemanticEvent[] = [];

  for (const npc of npcs) {
    executeNpcGoals(npc, registry, ctx, events, surface);
  }

  return events;
}

/**
 * The story oracle's condition evaluator pre-bound to one NPC — what goal
 * activation, wait-for steps and `interrupts` rules consult for compiled
 * Chord conditions. Undefined when no oracle is bound (builder stories).
 *
 * @param registry - The phase registry holding the oracle
 * @param npcId - The NPC the conditions are about
 * @param world - The live world
 * @param asked - The player has asked the NPC for the line being chosen (ADR-421 D4)
 * @returns The evaluator, or undefined
 */
export function boundCompiledEval(
  registry: CharacterPhaseRegistry,
  npcId: string,
  world: WorldModel,
  asked = false,
): ((cond: IRCondition) => boolean) | undefined {
  const oracle = registry.getOracle();
  if (!oracle) return undefined;
  return (cond) => oracle.evalCondition(cond, { self: npcId, world, ...(asked ? { asked } : {}) });
}

/**
 * Keep the lines a single NPC's goals have ready, and execute the top
 * active goal's step when that is not a line. All pursuit state reads and
 * writes go through the trait (ADR-310 D17).
 *
 * @param npc - The NPC entity to evaluate
 * @param registry - Character phase registry for configs and goal managers
 * @param ctx - The tick: the world, the turn being evaluated (D16
 *   suppression window), and the execution entry the step's action runs
 *   through as this NPC
 * @param events - Accumulator for narration events (ADR-328 D3: tagged, not dropped)
 */
function executeNpcGoals(
  npc: IFEntity,
  registry: CharacterPhaseRegistry,
  ctx: TickContext,
  events: ISemanticEvent[],
  surface: SceneTickSurface,
): void {
  const { world, turn: currentTurn, act } = ctx;
  const manager = registry.getGoalManager(npc.id);
  if (!manager) return;

  const trait = npc.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait;
  if (!trait) return;

  const evalCompiled = boundCompiledEval(registry, npc.id, world);
  const activeGoals = manager.evaluate(trait, evalCompiled);

  // D16 lifecycle rule: a conversation in progress suppresses pursuit.
  // Activation above still re-evaluated — the goal simply does not act.
  if (conversationSuppressesGoals(trait, currentTurn)) return;

  const activeGoal = keepReadyLines(npc, trait, manager, activeGoals, ctx, registry, surface, events);
  if (!activeGoal) return;

  const config = registry.getConfig(npc.id);
  const npcLocation = world.getLocation(npc.id) || '';
  const movement = config?.movementProfile ?? { knows: 'all' as const, access: 'all' as const };

  const stepContext: GoalStepContext = {
    npcId: npc.id,
    currentRoom: npcLocation,
    trait,
    movement,
    roomGraph: buildRoomGraph(world),
    isInRoom: (entityId, roomId) => world.getLocation(entityId) === roomId,
    getEntityRoom: (entityId) => world.getLocation(entityId) || undefined,
    ...(evalCompiled ? { evalCompiled } : {}),
  };

  const stepResult = evaluateGoalStep(activeGoal, stepContext);

  // ADR-310 D6 / ADR-329 D6: the evaluator computes intent; the phase
  // performs it as the NPC through the execution entry. A step whose
  // action was refused neither advances nor announces itself — it retries
  // next tick, and each witnessed refusal narrates (ADR-329 D5).
  const applied = performStep(stepResult, npc.id, npcLocation, world, act, registry, events);

  // Applied moves feed the scenes sub-step's exit-close detection.
  const mutation = stepResult.status === 'completed' || stepResult.status === 'in-progress' ? stepResult.mutation : undefined;
  if (
    applied &&
    (mutation?.kind === 'move'
      || (mutation?.kind === 'perform' && mutation.actionId === IFActions.GOING)
      || (mutation?.kind === 'statement' && (world.getLocation(npc.id) || '') !== npcLocation))
  ) {
    surface.movedNpcIds.add(npc.id);
  }

  if (
    applied &&
    (stepResult.status === 'completed' || stepResult.status === 'in-progress') &&
    stepResult.witnessed
  ) {
    // ADR-328 D3: no room gate — the step narrates wherever the player is,
    // carrying the NPC's room so the engine tags presence.
    events.push(createEvent('character.goal.step', {
      npcId: npc.id,
      goalId: activeGoal.def.id,
      step: activeGoal.state.currentStep,
      messageId: stepResult.witnessed,
      speaker: nounPhraseFor(npc),
      params: paramsOfLine(world, npc, stepResult.witnessed),
    }, npc.id, npcLocation));
  }

  if (stepResult.status === 'completed' && applied) {
    events.push(...finishGoalStep(npc.id, trait, manager, activeGoal.def.id, world, registry));
  }
}

/**
 * Keep the line of every goal that is on a `say` step, and find the goal
 * whose step is performed this turn.
 *
 * A goal that comes to a new line uses the turn, as saying it always did, so
 * no other goal acts beside it. A line still pending from an earlier turn
 * does not hold the others back (ADR-421 D4). A goal whose line was given
 * during the player's command has had its turn. Steps that take no turn are
 * done on the way, for each goal whose turn has come.
 *
 * @returns The highest-priority goal with a step to perform, if any may act
 */
function keepReadyLines(
  npc: IFEntity,
  trait: CharacterModelTrait,
  manager: GoalManager,
  activeGoals: ActiveGoal[],
  ctx: TickContext,
  registry: CharacterPhaseRegistry,
  surface: SceneTickSurface,
  events: ISemanticEvent[],
): ActiveGoal | undefined {
  const evalCompiled = boundCompiledEval(registry, npc.id, ctx.world);
  let turnUsed = false;
  for (const goal of activeGoals) {
    if (goal.state.paused || goal.state.interrupted) continue;
    if (trait.saidDuringCommand?.goalIds.includes(goal.def.id)) continue;
    if (!turnUsed) events.push(...reachStep(npc.id, trait, manager, goal, ctx.world, registry, evalCompiled));
    if (!goal.state.active) continue; // nothing it had left took a turn
    const says = manager.sayStepOf(trait, goal.def.id);
    if (says === 'suspended') continue;
    if (!says) {
      if (turnUsed) continue;
      return goal; // it acts, and the goals below it wait, as they always have
    }
    const source: PendingLineSource = { kind: 'goal', goalId: goal.def.id };
    if (!trait.pendingLineFrom(source)) {
      if (turnUsed && !goal.state.stepBegun && !conditionHolds(says.step.when, trait, evalCompiled, `Goal \`${goal.def.id}\``)) continue;
      goal.state.stepBegun = true;
      surface.newLines.push({ npcId: npc.id, source });
      turnUsed = true;
    }
    const { to, messageId } = says.step;
    trait.putPendingLine({
      source,
      addressee: to ?? { kind: 'nobody' },
      say: messageId !== undefined ? { kind: 'phrase', messageId } : { kind: 'list', listId: goal.def.id },
      priority: goal.def.priority,
    });
  }
  return undefined;
}

/**
 * Bring a goal to the step it takes a turn on: do the steps before it that
 * take none, and pass over each whose `when` does not hold. The step it stops
 * at is not asked its `when` again.
 *
 * @returns What the steps did, and the pressure drain when that finished a goal that discharges
 */
function reachStep(
  npcId: string,
  trait: CharacterModelTrait,
  manager: GoalManager,
  goal: ActiveGoal,
  world: WorldModel,
  registry: CharacterPhaseRegistry,
  evalCompiled: CompiledConditionEval | undefined,
): ISemanticEvent[] {
  const { id } = goal.def;
  const events: ISemanticEvent[] = [];
  for (;;) {
    const step = manager.stepOf(trait, id);
    if (!step || goal.state.stepBegun) return events;
    const holds = conditionHolds(step.when, trait, evalCompiled, `Goal \`${id}\``);
    if (holds && !takesNoTurn(step)) {
      goal.state.stepBegun = true;
      return events;
    }
    if (holds && takesNoTurn(step)) events.push(...runStatement(step.statement, npcId, world, registry));
    events.push(...advanceGoal(npcId, trait, manager, id));
  }
}

/** Have the story run a step that is one of its own statements. */
function runStatement(statement: IRStatement, npcId: string, world: WorldModel, registry: CharacterPhaseRegistry): ISemanticEvent[] {
  const run = registry.getStatementRunner();
  if (!run) throw new Error(`\`${npcId}\` has a goal step that the story runs, but no statement runner is bound.`);
  return run(statement, npcId, world);
}

/**
 * Move a goal past the step it has just completed, and past the steps after
 * it that take no turn. A later step that takes one is asked its `when` on
 * the turn it would be done.
 *
 * Seam-2 ruling (2026-08-16): completing a breaking-gated outlet goal IS the
 * confession — the curve drains (curve only; pins release per audience,
 * seam 3). Edge-triggered activation (seam 1) then keeps the goal quiet until
 * a genuine re-break re-edges it.
 *
 * @param npcId - The NPC pursuing the goal
 * @param trait - Its character model trait (mutated)
 * @param manager - Its goal manager
 * @param goalId - The goal
 * @param world - The live world
 * @param registry - Character phase registry, for the story's oracle and statement runner
 * @returns What the steps after it did, and the pressure drain's author event when the goal discharged
 */
export function finishGoalStep(
  npcId: string,
  trait: CharacterModelTrait,
  manager: GoalManager,
  goalId: string,
  world: WorldModel,
  registry: CharacterPhaseRegistry,
): ISemanticEvent[] {
  const events = advanceGoal(npcId, trait, manager, goalId);
  for (;;) {
    const step = manager.stepOf(trait, goalId);
    if (!step || !takesNoTurn(step)) return events;
    if (conditionHolds(step.when, trait, boundCompiledEval(registry, npcId, world), `Goal \`${goalId}\``)) {
      events.push(...runStatement(step.statement, npcId, world, registry));
    }
    events.push(...advanceGoal(npcId, trait, manager, goalId));
  }
}

/** Move a goal one step on, and drain the pressure when that finished one that discharges. */
function advanceGoal(npcId: string, trait: CharacterModelTrait, manager: GoalManager, goalId: string): ISemanticEvent[] {
  const discharges = manager.getActiveGoals(trait).find((goal) => goal.def.id === goalId)?.def.discharges;
  manager.advanceStep(trait, goalId);
  if (!discharges || manager.isActive(trait, goalId)) return [];
  const transition = drainPressure(trait);
  return [createEvent('character.author.pressure_drain', {
    npcId,
    goalId,
    value: trait.pressure.value,
    band: trait.pressure.band,
    ...(transition ? { transition } : {}),
  }, npcId)];
}

/**
 * Perform a goal step's act as the NPC (ADR-329 D6): the step's intent
 * becomes one standard action — `going` one exit, `taking`, `giving`,
 * `dropping` — run through the execution entry, so it is validated,
 * interceptable, and witnessed exactly as a typed command would be.
 * The action's events join the tick's stream (already applied by the
 * executor; the plugin path only enriches and tags them).
 *
 * @param result - The step evaluation result carrying the intent
 * @param npcId - The acting NPC
 * @param npcLocation - The NPC's current room (where a `move` departs from)
 * @param world - The world, read for the exit that leads to the step's room
 * @param act - The execution entry
 * @param registry - Character phase registry, for a step the story runs
 * @param events - The tick's event accumulator the act's events join
 * @returns True when there was nothing to perform or the action ran; false when refused
 */
function performStep(
  result: StepResult,
  npcId: EntityId,
  npcLocation: EntityId,
  world: WorldModel,
  act: ExecutionEntry,
  registry: CharacterPhaseRegistry,
  events: ISemanticEvent[],
): boolean {
  if (result.status !== 'completed' && result.status !== 'in-progress') return true;
  if (!result.mutation) return true;
  if (result.mutation.kind === 'statement') {
    events.push(...runStatement(result.mutation.statement, npcId, world, registry));
    return true;
  }

  const resolved = stepAction(result.mutation, npcLocation, world);
  if (!resolved) return false;
  const outcome = act(npcId, resolved.actionId, resolved.slots);
  events.push(...outcome.events);
  return outcome.success;
}

/**
 * The action and slots one step mutation lowers onto. A `move` whose room
 * the NPC's current room has no exit toward resolves to nothing — the
 * planner's graph is built from exits, so this only arises for a one-way
 * passage walked backwards, and an NPC cannot go where no exit leads.
 */
function stepAction(
  m: Exclude<StepMutation, { kind: 'statement' }>,
  npcLocation: EntityId,
  world: WorldModel,
): { actionId: string; slots: ActSlots } | undefined {
  const entity = (id: EntityId) => world.getEntity(id);
  switch (m.kind) {
    case 'move': {
      const direction = exitDirectionTo(world, npcLocation, m.toRoom);
      return direction ? { actionId: IFActions.GOING, slots: { direction } } : undefined;
    }
    case 'take': {
      const item = entity(m.itemId);
      return item ? { actionId: IFActions.TAKING, slots: { directObject: item } } : undefined;
    }
    case 'give': {
      const item = entity(m.itemId);
      const recipient = entity(m.toId);
      return item && recipient
        ? { actionId: IFActions.GIVING, slots: { directObject: item, indirectObject: recipient } }
        : undefined;
    }
    case 'drop': {
      const item = entity(m.itemId);
      return item ? { actionId: IFActions.DROPPING, slots: { directObject: item } } : undefined;
    }
    case 'perform': {
      // ADR-329 D10: the roles were sorted at compile time; only the lookups
      // are left. A slot naming nothing in the world is nothing to perform.
      const slots: ActSlots = {};
      for (const role of ['directObject', 'indirectObject', 'instrument'] as const) {
        const id = m.slots[role];
        if (id === undefined) continue;
        const found = entity(id);
        if (!found) return undefined;
        slots[role] = found;
      }
      if (m.slots.direction !== undefined) {
        const direction = (Direction as Record<string, DirectionType>)[m.slots.direction.toUpperCase()];
        if (!direction) return undefined;
        slots.direction = direction;
      }
      return { actionId: m.actionId, slots };
    }
  }
}

/** The direction of the exit from `roomId` whose destination is `toRoom`, if one exists. */
function exitDirectionTo(world: WorldModel, roomId: EntityId, toRoom: EntityId): DirectionType | undefined {
  const exits = world.getEntity(roomId)?.get(RoomTrait)?.exits;
  if (!exits) return undefined;
  for (const [direction, exit] of Object.entries(exits)) {
    if ((exit as IExitInfo).destination === toRoom) return direction as DirectionType;
  }
  return undefined;
}

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

/** Build a SimpleRoomGraph from the world model. */
function buildRoomGraph(world: WorldModel): SimpleRoomGraph {
  const graph = new SimpleRoomGraph();
  const allEntities = world.getAllEntities();

  for (const entity of allEntities) {
    const roomTrait = entity.get(RoomTrait);
    if (!roomTrait?.exits) continue;

    for (const [direction, exitInfo] of Object.entries(roomTrait.exits)) {
      const exit = exitInfo as IExitInfo;
      if (exit.destination) {
        graph.addConnection(entity.id, exit.destination, direction);
      }
    }
  }

  return graph;
}
