/**
 * Command-failed handler — `command.failed`.
 *
 * Maps parser / entity-resolution failure reasons to user-facing
 * error prose. Recognized reason fragments:
 *   - `storyRule: true` (a story rule's own diagnostic — the loader's
 *     LoadError thrown from a condition or clause, GH #345) →
 *     `core.story_rule_failed` followed by the reason, never the parser's
 *     refusal: the command parsed; a rule blew up.
 *   - a `messageId` with `params` (a parse-time scope violation, ADR-385
 *     D8, or an unknown verb) → that message through the phrase path, naming
 *     the entity or the verb
 *   - `ENTITY_NOT_FOUND` / `modifiers_not_matched` →
 *     `core.entity_not_found`; with a
 *     `phrase` (a list item that named nothing, ADR-385 D5) →
 *     `core.entity_not_found_named`, which names it
 *   - `NO_MATCH` / `parse` →
 *     `core.command_not_understood`
 * Anything else → `core.command_failed`. The handler holds no
 * sentence of its own.
 *
 * Public interface: `handleCommandFailed`. Used by the pipeline's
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
import { createBlocks } from '../assemble.js';
import { flattenBlocks, primitiveFacts, renderLine } from '../phrase-render.js';

interface CommandFailedData {
  reason?: string;
  input?: string;
  /** The failure is a story rule's diagnostic (GH #345), not a parse failure. */
  storyRule?: boolean;
  /** The content words of a phrase that named nothing (ADR-385 D5, D8). */
  phrase?: string;
  /** A language message to render with `params` (a parse-time scope violation, ADR-385 D8, an unknown verb, or an action's own line for a name that fits nothing). */
  messageId?: string;
  params?: Record<string, NounPhrase | string>;
}

export function handleCommandFailed(
  event: ISemanticEvent,
  context: HandlerContext,
): ITextBlock[] {
  const data = event.data as CommandFailedData;
  const line = (messageId: string, params: Record<string, unknown> = {}) => renderLine(context, messageId, params, BLOCK_KEYS.ERROR);

  if (data?.storyRule === true) {
    const lead = flattenBlocks(line('core.story_rule_failed'));
    return createBlocks(BLOCK_KEYS.ERROR, [lead, data.reason].filter((part) => part).join(' '));
  }

  if (data?.messageId && data.params) {
    const blocks = renderLine(context, data.messageId, data.params, BLOCK_KEYS.ERROR, primitiveFacts(data));
    if (blocks.length > 0) return blocks;
  }

  if (data?.reason) {
    if (
      data.reason.includes('ENTITY_NOT_FOUND') ||
      data.reason.includes('modifiers_not_matched')
    ) {
      const named = data.phrase ? line('core.entity_not_found_named', { phrase: data.phrase }) : [];
      return named.length > 0 ? named : line('core.entity_not_found');
    }

    // AMBIGUOUS_ENTITY now uses client.query event, not command.failed.

    if (data.reason.includes('NO_MATCH') || data.reason.includes('parse')) {
      return line('core.command_not_understood');
    }
  }

  return line('core.command_failed');
}
