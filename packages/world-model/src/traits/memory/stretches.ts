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

/**
 * A run of turns: its first and its last. A pair of numbers, because every
 * actor keeps many of them and all are saved each turn.
 */
export type Stretch = readonly [fromTurn: number, toTurn: number];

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
  for (const [from, to] of [...stretches].sort((a, b) => a[0] - b[0])) {
    const last = result.at(-1);
    if (last && from <= last[1] + 1) result[result.length - 1] = [last[0], Math.max(last[1], to)];
    else result.push([from, to]);
  }
  return result;
}

/**
 * Take turns out of stretches.
 *
 * @param stretches the stretches
 * @param taken the turns to take out
 * @returns what is left, in the order given
 */
export function without(stretches: readonly Stretch[], taken: readonly Stretch[] = []): Stretch[] {
  return taken.reduce<Stretch[]>((left, [outFrom, outTo]) => left.flatMap(([from, to]) => {
    const parts: Stretch[] = [[from, Math.min(to, outFrom - 1)], [Math.max(from, outTo + 1), to]];
    return parts.filter(([first, last]) => first <= last);
  }), [...stretches]);
}

/**
 * Whether stretches have any turn of another in them.
 *
 * @param stretches the stretches
 * @param span the turns looked for
 */
export function covers(stretches: readonly Stretch[], span: Stretch): boolean {
  return stretches.some(([from, to]) => from <= span[1] && to >= span[0]);
}
