/**
 * stretches.ts: arithmetic on stretches of turns, for memory (ADR-418 D9, D17).
 *
 * A list of stretches is kept in order, with none that touch or overlap.
 * Every function returns a new list and changes none.
 *
 * Public interface: Stretch, FOREVER, joined, without, covers.
 * Owner context: `@sharpee/world-model`, memory. `MemoryBehavior` and
 * `RecallBehavior` use it; it is not exported from the package.
 */

/** A run of turns, both ends included. */
export interface Stretch {
  fromTurn: number;
  toTurn: number;
}

/** The end of a stretch that has none. A number, so that a save keeps it. */
export const FOREVER = Number.MAX_SAFE_INTEGER;

/**
 * Put stretches in order, joining those that touch or overlap.
 *
 * @param stretches any stretches
 * @returns the same turns, in order
 */
export function joined(stretches: readonly Stretch[]): Stretch[] {
  const result: Stretch[] = [];
  for (const { fromTurn, toTurn } of [...stretches].sort((a, b) => a.fromTurn - b.fromTurn)) {
    const last = result.at(-1);
    if (last && fromTurn <= last.toTurn + 1) last.toTurn = Math.max(last.toTurn, toTurn);
    else result.push({ fromTurn, toTurn });
  }
  return result;
}

/**
 * Take turns out of stretches.
 *
 * @param stretches the stretches
 * @param taken the turns to take out
 * @returns what is left, in the order given, each with its other fields
 */
export function without<T extends Stretch>(stretches: readonly T[], taken: readonly Stretch[]): T[] {
  return taken.reduce<T[]>((left, out) => left.flatMap((stretch) => [
    { ...stretch, toTurn: Math.min(stretch.toTurn, out.fromTurn - 1) },
    { ...stretch, fromTurn: Math.max(stretch.fromTurn, out.toTurn + 1) },
  ].filter((part) => part.fromTurn <= part.toTurn)), [...stretches]);
}

/**
 * Whether stretches have any turn of another in them.
 *
 * @param stretches the stretches
 * @param span the turns looked for
 */
export function covers(stretches: readonly Stretch[], span: Stretch): boolean {
  return stretches.some((stretch) => stretch.fromTurn <= span.toTurn && stretch.toTurn >= span.fromTurn);
}
