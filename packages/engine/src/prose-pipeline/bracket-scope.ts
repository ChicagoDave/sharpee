/**
 * The bracket options in force for one render pass (ADR-414 D4).
 *
 * Purpose: the inline path builds blocks from text in some thirty places
 * across the handler families (`createBlock`, `createBlocks`). Each of them
 * reads brackets, and each must be given the installed story's registered
 * names. Rather than every call site passing them, and one forgetting, the
 * pipeline opens a scope around a render pass and the block builder reads
 * the options from it.
 *
 * Public interface: `withBracketOptions`, `passBracketOptions`.
 *
 * Owner context: `@sharpee/engine` — internal prose pipeline. Nothing outside
 * the pipeline opens a scope.
 *
 * INVARIANT: a scope lasts exactly as long as the function it wraps, and the
 * scope before it is put back when that function returns or throws. A render
 * pass is synchronous, so two engines in one process never see each other's
 * options.
 */

import type { BracketReadOptions } from '@sharpee/text-blocks';

/** The options of the pass now running; undefined outside any pass. */
let current: BracketReadOptions | undefined;

/**
 * Run one render pass with a story's bracket options in force.
 *
 * @param options the installed story's options, or undefined when no story
 *   is installed (only platform names are then decorations)
 * @param pass the render pass; must be synchronous
 * @returns whatever the pass returns
 */
export function withBracketOptions<T>(options: BracketReadOptions | undefined, pass: () => T): T {
  const outer = current;
  current = options;
  try {
    return pass();
  } finally {
    current = outer;
  }
}

/**
 * The bracket options of the render pass now running.
 *
 * @returns the options, or undefined outside a pass
 */
export function passBracketOptions(): BracketReadOptions | undefined {
  return current;
}
