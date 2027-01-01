/**
 * clause-choice.ts — which one of a block's clauses for an act answers it.
 *
 * The clauses of one block for one act are read from the top, and the first
 * that holds answers (ADR-423 D2). A clause holds when its head fits the
 * command, its `while` is true, and a `, once` has not been used up. This is
 * the one home of that rule: a thing's own clauses, a trait's, a story
 * action's and an arrival's all ask it.
 *
 * Public interface: ClauseSite, ChosenClause, chooseClause, recordAnswer,
 * clausesOfKind.
 * Owner context: @sharpee/story-loader (the Chord runtime).
 *
 * Invariants:
 * - Choosing writes nothing of the clause's own; recordAnswer alone counts it.
 * - A caller asks once for one command and keeps the answer, so that the
 *   changes and the text come from the same clause.
 */
import type { IROnClause } from '@sharpee/chord';
import type { WorldModel } from '@sharpee/world-model';
import { clauseOccurrenceKey } from '../state-keys.js';
import type { ExecContext, RuntimeCore } from './core.js';

/** What a clause is asked against: one command, in one block. */
export interface ClauseSite {
  /** What a `while` is read in: the world, the owner and the command's own names. */
  ctx: ExecContext;
  /** The entity a trait's clause counts under; absent for a clause with one owner. */
  carrierId?: string;
  /** Whether the clause's head fits the command: who acts, and the other thing named. */
  fits(clause: IROnClause): boolean;
}

/** The clause that answers, with the number of this answer. */
export interface ChosenClause {
  clause: IROnClause;
  /** 1 for the first time the clause answers. */
  occurrence: number;
  /** Where the count is kept in the world's state. */
  occurrenceKey: string;
}

/**
 * The first clause that holds.
 * @param core the runtime, for its evaluator
 * @param clauses one block's clauses of one kind for one act, in source order
 * @param site the command they are asked against
 * @returns the clause that answers, or undefined when none holds
 */
export function chooseClause(core: RuntimeCore, clauses: readonly IROnClause[], site: ClauseSite): ChosenClause | undefined {
  for (const clause of clauses) {
    if (!site.fits(clause)) continue;
    const occurrenceKey = clauseOccurrenceKey(clause.id, site.carrierId);
    const occurrence = ((site.ctx.world.getStateValue(occurrenceKey) as number | undefined) ?? 0) + 1;
    if (clause.condition && !core.evaluator.evalCondition(clause.condition, site.ctx)) continue;
    if (clause.once && occurrence > 1) continue;
    return { clause, occurrence, occurrenceKey };
  }
  return undefined;
}

/**
 * Count the clause as having answered, a refusal included.
 * @param world the live world
 * @param chosen the clause chooseClause returned
 */
export function recordAnswer(world: WorldModel, chosen: ChosenClause): void {
  world.setStateValue(chosen.occurrenceKey, chosen.occurrence);
}

/** The clauses of one kind, in source order: `on` and `after` are chosen apart. */
export function clausesOfKind(clauses: readonly IROnClause[], kind: IROnClause['clauseKind']): IROnClause[] {
  return clauses.filter((clause) => clause.clauseKind === kind);
}
