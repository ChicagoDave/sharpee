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
export type BesideFields = Pick<IROnClause, 'clauseKind' | 'action' | 'binding' | 'actor' | 'valueTail' | 'counterpart' | 'seats' | 'ownerPlace' | 'sound' | 'line' | 'seen'>;

/** Who acts, as one word: the player's role, an entity's id, or nobody named. */
const actorKey = (actor: IRValue | null): string => (actor === null ? '' : actor.kind === 'entity' ? actor.id : actor.kind);

/** Whether one person can fit both heads: `anyone` fits whoever acts. */
const actorsMeet = (a: IRValue | null, b: IRValue | null): boolean => actorKey(a) === actorKey(b) || (a !== null && b !== null && (a.kind === 'slot' || b.kind === 'slot'));

/** Whether two tails can both fit: they are the same, or one head has none. */
const tailsMeet = (a: string | undefined, b: string | undefined): boolean => a === undefined || b === undefined || a === b;

/** Whether one act can be the act of both `seeing` heads: the same act, and nothing named in one place twice. */
function seenActsMeet(a: BesideFields['seen'], b: BesideFields['seen']): boolean {
  if (!a || !b) return a === b;
  return a.act === b.act && a.things.every((thing, at) => {
    const other = b.things[at];
    return thing === null || other === null || other === undefined || thing === other;
  });
}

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
    a.sound === b.sound &&
    a.line === b.line &&
    seenActsMeet(a.seen, b.seen) &&
    actorsMeet(a.actor, b.actor) &&
    tailsMeet(a.ownerPlace, b.ownerPlace) &&
    (!a.seats || !b.seats || a.seats.some((one) => b.seats!.some((other) => one.owner === other.owner))) &&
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
