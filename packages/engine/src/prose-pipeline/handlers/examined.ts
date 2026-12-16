/**
 * Examined event handler — where a thing's description is bound (ADR-107,
 * ADR-333 D1a, ADR-414 D1).
 *
 * `if.event.examined` carries a message id and, when it has no description
 * to bind, renders through the domain-message path. When the examining
 * action bound the entity's `descriptionId`, this handler resolves the id to
 * the author's text and stamps the blocks with the entity's id — mirroring
 * what the room handler does for room descriptions; when the action carried
 * the description as literal text, it uses that. Either way the text is
 * author prose: its brackets are read here, and the result is bound to the
 * action's own template. When the event also carries the
 * entity's `snippets` map (GH #364), the resolved text is spliced through
 * stdlib's snippet resolver first, exactly as a room's `roomSnippets` are,
 * so `{snippet:name}` markers in an entity description resolve instead of
 * printing literally.
 *
 * Public interface: `tryProcessExamined`. The pipeline consults it for
 * `if.event.examined` before the domain-message path; on null the event
 * falls through unchanged.
 *
 * Owner context: `@sharpee/engine` — internal prose pipeline.
 */

import type { ITextBlock } from '@sharpee/text-blocks';
import { BLOCK_KEYS } from '@sharpee/text-blocks';
import type { ISemanticEvent } from '@sharpee/core';
import { prosePhrase, type SnippetMap } from '@sharpee/if-domain';
import { resolveSnippetDescription } from '@sharpee/stdlib';
import type { HandlerContext } from './types.js';
import { phraseAvailable, primitiveFacts, renderViaPhrase } from '../phrase-render.js';
import { resolveDescriptionId, stampDescriptionSource } from './description-id.js';

interface ExaminedData {
  messageId?: string;
  params?: Record<string, unknown>;
  /** The examined entity's id — the snippet Choice counter's primary key. */
  targetId?: string;
  /** The entity's description snippet map (GH #364); absent = no splice pass. */
  snippets?: SnippetMap;
}

/**
 * Render an examined event whose params carry a `descriptionId`.
 *
 * @param event the `if.event.examined` event
 * @param context the handler context
 * @returns the realized blocks stamped with the description id, or null when
 *   the event carries no id, the id is unregistered, or the phrase path is
 *   unavailable — the caller falls through to the domain-message path
 */
export function tryProcessExamined(event: ISemanticEvent, context: HandlerContext): ITextBlock[] | null {
  const data = event.data as ExaminedData | undefined;
  if (!data?.messageId || !phraseAvailable(context)) return null;

  // The description's text: resolved from the entity's id when the action
  // bound one (ADR-107), else the literal text the action carried.
  const boundId = data.params?.descriptionId;
  const descriptionId = typeof boundId === 'string' && boundId ? boundId : undefined;
  const fromId = resolveDescriptionId(context.languageProvider, descriptionId);
  const literal = data.params?.description;
  const text = fromId ?? (typeof literal === 'string' ? literal : undefined);
  if (text === undefined) return null;

  // ADR-414 D1: a description is author prose, so its brackets are read
  // before it is bound to `{verbatim:description}`; the atom passes the
  // phrase through and stays opaque for every other value (ADR-200).
  // The text is read ONCE: two reads would report an unregistered bracket twice.
  let description: unknown;
  // GH #364: a snippet-bearing entity's description is spliced before
  // binding — the same stdlib resolver (scan/gate) the room handler runs,
  // keyed on the entity's id. It reads the brackets itself.
  if (fromId !== undefined && data.snippets && data.targetId && context.makeRenderContext) {
    const lp = context.languageProvider;
    description = resolveSnippetDescription(
      text,
      data.targetId,
      data.snippets,
      context.makeRenderContext({}).world,
      lp
        ? (id) => {
            const msg = lp.getMessage(id, {});
            return msg && msg !== id ? msg : undefined;
          }
        : undefined,
      context.brackets,
    );
  } else {
    description = prosePhrase(text, { brackets: context.brackets, whitespace: 'verbatim' });
  }

  const params = { ...data.params, description };
  const blocks = renderViaPhrase(context, data.messageId, params, BLOCK_KEYS.ACTION_RESULT, event.entities?.actor, primitiveFacts(data));
  // Only a description resolved from the entity's id names that id (ADR-333
  // D1a); literal text keeps the template's own id.
  return blocks ? stampDescriptionSource(blocks, fromId !== undefined ? descriptionId : undefined) : null;
}
