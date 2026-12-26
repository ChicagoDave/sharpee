/**
 * rendered-text.ts: a message as the game prints it, through the package's
 * own renderer, for tests that pin a sentence.
 *
 * Public interface: renderedText. Owner context: lang-en-us tests.
 */
import type { RenderContext } from '@sharpee/if-domain';
import type { EnglishLanguageProvider } from '../../src/language-provider';
import { markedNode } from './flatten';

const CONTEXT: RenderContext = {
  world: { getEntity: () => undefined, getEntityContents: () => [], getContainingRoom: () => undefined },
  params: {},
  settings: { serialComma: true },
  narrative: { person: 'second' },
  reference: { lastMentioned: () => undefined, note: () => undefined },
  textState: { get: () => undefined, set: () => undefined },
  contribute: () => undefined,
};

/** The message's text, rendered with these values. */
export function renderedText(provider: EnglishLanguageProvider, id: string, params: Record<string, unknown> = {}): string {
  return provider
    .renderMessage(id, params, CONTEXT)
    .flatMap((b) => b.content)
    .map((c) => (typeof c === 'string' ? c : markedNode(c)))
    .join('');
}
