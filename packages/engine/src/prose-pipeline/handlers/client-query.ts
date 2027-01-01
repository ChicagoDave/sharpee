/**
 * Client-query handler — `client.query`.
 *
 * Two sources are rendered. A `disambiguation` query gives its candidates to
 * the `core.disambiguation_prompt` message as a list phrase, `options`, and
 * the language words the list. A `clarification` query (GH #318) carries the parser's
 * message id and its bindings, and the language words the seat question
 * (ADR-387 D3): the handler holds no sentence of its own.
 *
 * Public interface: `handleClientQuery`. Used by the pipeline's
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
import type { PhraseList } from '@sharpee/if-domain';
import type { ParseErrorParams } from '@sharpee/world-model';
import type { ActionLine } from '@sharpee/stdlib';
import type { HandlerContext } from './types.js';
import { renderLine } from '../phrase-render.js';

interface ClientQueryData {
  source?: string;
  type?: string;
  messageId?: string;
  candidates?: Array<{ id: string; name: string; description?: string }>;
  /** A clarification query's template bindings, rendered with `messageId`: the parser's (the verb, the slot), or those of the action's own line. */
  params?: ParseErrorParams | ActionLine['params'];
}

export function handleClientQuery(
  event: ISemanticEvent,
  context: HandlerContext,
): ITextBlock[] {
  const data = event.data as ClientQueryData;

  // GH #318: a held-command clarification renders the language's seat
  // question, the same block kind as a disambiguation prompt.
  if (data?.source === 'clarification') {
    return data.messageId ? renderLine(context, data.messageId, { ...data.params }, BLOCK_KEYS.ERROR) : [];
  }

  if (data?.source !== 'disambiguation') {
    return [];
  }

  return renderLine(context, 'core.disambiguation_prompt', { options: choices(data.candidates ?? []) }, BLOCK_KEYS.ERROR);
}

/**
 * The things to choose between, as a list the language words: which article,
 * which word joins them and where the commas go are the package's.
 */
function choices(candidates: ReadonlyArray<{ name: string }>): PhraseList {
  return {
    kind: 'list',
    conj: 'or',
    items: candidates.map(({ name }) => ({ kind: 'noun', name, number: 'singular', articleType: 'definite' })),
  };
}
