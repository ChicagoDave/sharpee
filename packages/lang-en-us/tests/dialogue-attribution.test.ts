/**
 * @file dialogue-attribution.test.ts
 * @description ADR-201 §6 (Phase 1) — the stdlib dialogue catalogs
 *   (talking/asking) use `{verb:… target}` for NPC speech attribution,
 *   so the speech verb agrees with the speaker's number/person instead of a
 *   hardcoded "says". Renders the *real shipped* catalog strings end-to-end
 *   through the provider (template → perspective → parse → Assembler).
 *
 * AC map (ADR-201): AC-3 (speech verb agrees with speaker number/person),
 * AC-7 (talking/asking catalogs use `{verb:…}` for attribution).
 */

import { EnglishLanguageProvider } from '../src/language-provider';
import { talkingLanguage } from '../src/actions/talking';
import { askingLanguage } from '../src/actions/asking';
import type { LocaleSettings, NarrativeAgreement, NounPhrase, RenderContext } from '@sharpee/if-domain';
import { markedNode } from './test-utils/flatten';

/**
 * Minimal render context; narrative defaults to 3rd-person. Mirrors production:
 * the engine's `makeRenderContext(params)` puts the same params on `ctx.params`,
 * which the Verb realizer reads for subject agreement at realize time.
 */
function makeCtx(
  params: Record<string, unknown> = {},
  narrative: NarrativeAgreement = { person: 'third' },
  settings: LocaleSettings = { serialComma: true },
): RenderContext {
  return {
    world: { getEntity: () => undefined, getEntityContents: () => [], getContainingRoom: () => undefined },
    params,
    settings,
    narrative,
    reference: { lastMentioned: () => undefined, note: () => undefined },
    textState: { get: () => undefined, set: () => undefined },
    contribute: () => undefined,
  };
}

/** Flatten a realized block list to plain text. */
function text(blocks: ReturnType<EnglishLanguageProvider['renderMessage']>): string {
  return blocks
    .flatMap((b) => b.content)
    .map((c) => (typeof c === 'string' ? c : markedNode(c)))
    .join('');
}

/** A bound NounPhrase speaker with a controllable number/person. */
function speaker(name: string, over: Partial<NounPhrase> = {}): NounPhrase {
  return { kind: 'noun', name, number: 'singular', articleType: 'definite', ...over };
}

describe('dialogue attribution agreement (ADR-201 §6, AC-3/AC-7)', () => {
  let provider: EnglishLanguageProvider;

  beforeEach(() => {
    provider = new EnglishLanguageProvider();
  });

  /** Register a real catalog string under a test id and render it. */
  function render(template: string, target: NounPhrase, narrative?: NarrativeAgreement): string {
    provider.addMessage('test.attr', template);
    const params = { target, topic: speaker('weather') };
    return text(provider.renderMessage('test.attr', params, makeCtx(params, narrative)));
  }

  describe('talking catalog — "says" agrees with the speaker (AC-3, AC-7)', () => {
    it('formal_greeting: singular speaker → "says"', () => {
      expect(render(talkingLanguage.messages.formal_greeting, speaker('merchant')))
        .toBe('The merchant says, "Good day to you."');
    });

    it('formal_greeting: plural speaker → "say"', () => {
      expect(render(talkingLanguage.messages.formal_greeting, speaker('goats', { number: 'plural' })))
        .toBe('The goats say, "Good day to you."');
    });

    it('remembers_you: plural speaker → "say"', () => {
      expect(render(talkingLanguage.messages.remembers_you, speaker('twins', { number: 'plural' })))
        .toBe('The twins say, "Ah, it\'s you again."');
    });

    it('formal_greeting: 2nd-person speaker → "say" (AC-3 person)', () => {
      // The player subject (referableId === playerId) takes the narrative person.
      const you = speaker('guards', { referableId: 'player', number: 'plural' });
      expect(render(talkingLanguage.messages.formal_greeting, you, { person: 'second', playerId: 'player' }))
        .toContain(' say, ');
    });
  });

  describe('asking catalog — "says" agrees with the speaker (AC-3, AC-7)', () => {
    it('unknown_topic: plural speaker → "say"', () => {
      expect(render(askingLanguage.messages.unknown_topic, speaker('elders', { number: 'plural' })))
        .toBe('The elders say, "I don\'t know anything about the weather."');
    });

    it('unknown_topic: singular speaker → "says"', () => {
      expect(render(askingLanguage.messages.unknown_topic, speaker('sage')))
        .toBe('The sage says, "I don\'t know anything about the weather."');
    });
  });
});
