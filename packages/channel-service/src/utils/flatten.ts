/**
 * @sharpee/channel-service/utils — text-content flattening helper.
 *
 * Owner context: platform package. Small utility used by consumers
 * (renderers, debug logs, custom extractors) that need to project an
 * `ITextBlock`'s decorated content tree into a plain string.
 *
 * Public interface:
 *  - `flattenContent(content)` — the content's plain text, by the one
 *    rule `@sharpee/text-blocks` holds (`extractPlainText`).
 *
 * Originally lived inside `platform-rules.ts`; extracted here as part
 * of the ADR-163 R1 rewrite (rule machinery removed; this helper kept
 * because consumers may still want a one-liner string projection).
 *
 * @see ADR-163 — Channel-Service Platform — §6, §14
 */

import { extractPlainText, type TextContent } from '@sharpee/text-blocks';

/**
 * Flatten a `TextContent` array to a plain string.
 *
 * The rule is `extractPlainText`'s, in `@sharpee/text-blocks`, the one rule
 * every text surface shares (ADR-414 D7): a styled run reads as its words;
 * `[br]`, `center`, `right` and `indent` each start a new line; `[p]` leaves
 * a blank line. Side-effect-free; safe to call inside producer closures.
 *
 * @param content the content of a block, a prose entry or a decoration
 * @returns its plain text
 */
export function flattenContent(content: ReadonlyArray<TextContent>): string {
  return extractPlainText(content);
}
