/**
 * states.ts — the block's state groups.
 *
 * The entity's groups are the ones the pass-1 symbol carries: its own
 * `states` lines first, then every composed trait's in composition order
 * (each a fact of its own). A block collection rejected has no symbol, and then
 * the block's own lines stand alone.
 *
 * Public interface: statesBuilder.
 * Owner context: @sharpee/chord analyzer (language frontend; browser-safe).
 *
 * References:
 * - ADR-231 ratchet D8 — a trait's states reach every composer.
 * - ADR-423 change 13 — each group starts in its own first state.
 */
import type { EntityLineBuilder } from './context.js';

export const statesBuilder: EntityLineBuilder = {
  name: 'states',
  requires: [],
  build(decl, entity) {
    entity.stateGroups = entity.sym
      ? entity.sym.groups
      : decl.stateGroups.map((line) => ({ name: line.name?.name ?? null, states: line.states.map((s) => s.name), reversible: line.reversible }));
  },
};
