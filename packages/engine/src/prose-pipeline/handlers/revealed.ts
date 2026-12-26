/**
 * Revealed event handler.
 *
 * Handles `if.event.revealed` — fired when items become visible inside
 * a container. The event the opened-revealed chain makes carries looking's
 * container line as its message id (GH #245), so the pipeline prints it on
 * the domain-message path before it gets here. What is left for this handler
 * is an event with its own text, or a story that gives a text for the event
 * type itself. It holds no sentence of its own.
 *
 * Public interface: `handleRevealed`. Used by the pipeline's
 * event-type dispatch.
 *
 * Owner context: `@sharpee/engine` — internal prose pipeline.
 *
 * @see ADR-094 Event Chaining
 * @see ADR-174 §Engine-internal prose pipeline (port from text-service)
 */

import type { ITextBlock } from '@sharpee/text-blocks';
import { BLOCK_KEYS } from '@sharpee/text-blocks';
import type { ISemanticEvent } from '@sharpee/core';
import type { HandlerContext, ChainableEventData } from './types.js';
import { createBlocks } from '../assemble.js';
import { renderLine } from '../phrase-render.js';

interface RevealedEventData extends ChainableEventData {
  containerId?: string;
  containerName?: string;
  items?: Array<{
    entityId: string;
    messageId?: string;
    name?: string;
  }>;
  message?: string;
  text?: string;
}

/**
 * Handle `if.event.revealed` events.
 */
export function handleRevealed(
  event: ISemanticEvent,
  context: HandlerContext,
): ITextBlock[] {
  const data = event.data as RevealedEventData;

  if (data.message || data.text) {
    const text = data.message ?? data.text ?? '';
    if (text) {
      return createBlocks(BLOCK_KEYS.ACTION_RESULT, text);
    }
  }

  return renderLine(
    context,
    event.type,
    {
      containerId: data.containerId,
      containerName: data.containerName,
      container: data.containerName,
      items: data.items,
    },
    BLOCK_KEYS.ACTION_RESULT,
  );
}
