/**
 * Implicit-take handler — `if.event.implicit_take`.
 *
 * Produces the "(first taking the X)" line that prefaces an action
 * the parser auto-promoted (e.g. "READ BOOK" when the player isn't
 * holding the book yet). The sentence is the language package's
 * `if.implicit_take`; the handler names the thing.
 *
 * Public interface: `handleImplicitTake`. Used by the pipeline's
 * event-type dispatch.
 *
 * Owner context: `@sharpee/engine` — internal prose pipeline.
 *
 * @see ADR-174 §Engine-internal prose pipeline (extracted from
 *   text-service.ts inline)
 */

import type { ITextBlock } from '@sharpee/text-blocks';
import { BLOCK_KEYS } from '@sharpee/text-blocks';
import type { ISemanticEvent } from '@sharpee/core';
import type { NounPhrase } from '@sharpee/if-domain';
import type { HandlerContext } from './types.js';
import { renderLine } from '../phrase-render.js';

interface ImplicitTakeData {
  itemName?: string;
}

export function handleImplicitTake(
  event: ISemanticEvent,
  context: HandlerContext,
): ITextBlock[] {
  const data = event.data as ImplicitTakeData;
  if (!data?.itemName) return [];
  const item: NounPhrase = { kind: 'noun', name: data.itemName, number: 'singular', articleType: 'definite' };
  return renderLine(context, 'if.implicit_take', { item }, BLOCK_KEYS.ACTION_RESULT);
}
