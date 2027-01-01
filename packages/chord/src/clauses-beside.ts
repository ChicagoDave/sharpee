/**
 * clauses-beside.ts — when two clauses of one block answer the same act.
 *
 * Two clauses are beside each other when one command can fit both heads
 * (ADR-423 D2). Each of them then has its `while`, a general head beside one
 * that names a thing included, and they are read from the top.
 *
 * Public interface: {@link BesideFields}, {@link clausesBeside},
 * {@link clausesAbove}.
 * Owner context: `@sharpee/chord` (browser-safe; type-only imports). The
 * analyzer refuses by it, and world-index arranges a clause's test by it.
 */
import type { IROnClause, IRValue } from './ir.js';

/** The parts of a clause's head that say which commands it fits. */
export type BesideFields = Pick<IROnClause, 'clauseKind' | 'action' | 'binding' | 'role' | 'actor' | 'valueTail' | 'counterpart' | 'sound' | 'line'>;

/** Who acts, as one word: the player's role, an entity's id, or nobody named. */
const actorKey = (actor: IRValue | null): string => (actor === null ? '' : actor.kind === 'entity' ? actor.id : actor.kind);

/** Whether two tails can both fit: they are the same, or one head has none. */
const tailsMeet = (a: string | undefined, b: string | undefined): boolean => a === undefined || b === undefined || a === b;

/**
 * Whether one command can fit both clauses. `on every turn` clauses never
 * stand beside each other: each one that holds runs.
 * @param a one clause of a block
 * @param b another clause of the same block
 */
export function clausesBeside(a: BesideFields, b: BesideFields): boolean {
  return (
    a.binding !== 'every-turn' &&
    a.clauseKind === b.clauseKind &&
    a.action === b.action &&
    a.binding === b.binding &&
    a.role === b.role &&
    a.sound === b.sound &&
    a.line === b.line &&
    actorKey(a.actor) === actorKey(b.actor) &&
    tailsMeet(a.valueTail, b.valueTail) &&
    tailsMeet(a.counterpart, b.counterpart)
  );
}

/**
 * The clauses read before one of a block's clauses, for the same act.
 * @param clauses the block's clauses, in source order
 * @param index the clause's place among them
 */
export function clausesAbove<T extends BesideFields>(clauses: readonly T[], index: number): T[] {
  return clauses.slice(0, index).filter((above) => clausesBeside(above, clauses[index]));
}
