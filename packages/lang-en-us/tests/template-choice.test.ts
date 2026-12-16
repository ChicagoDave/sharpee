/**
 * template-choice.test.ts — a phrase's variants, bound as templates, are read
 * by the provider as a one-text phrase's template is (issue 943).
 *
 * Behavior Statement (`EnglishLanguageProvider.renderTemplate`, the step that
 * builds a `Choice` from a bound `TemplateChoice`):
 *   DOES   read every variant through the perspective pre-pass and the
 *          template parser with the message's other bindings and bracket
 *          names, bind the `Choice` built from them where the template names
 *          the param, and realize it: the picked variant's markers are filled
 *          in, its brackets are decorations, and the choice's counter, filed
 *          under the template choice's own two keys, advances by one.
 *   WHEN   a bound param value is a `TemplateChoice`.
 *   BECAUSE a variant is written like a one-text phrase and must read like
 *          one (ADR-196 §5: a producer builds the `Choice`; here the provider).
 *   REJECTS a variant naming a param nobody bound, in ANY variant, and a
 *          template choice with no template: `PhraseParseError`, before the
 *          counter advances.
 *
 * Public interface: none (a test file).
 * Owner context: `@sharpee/lang-en-us` tests.
 */
import { describe, expect, it } from 'vitest';
import type { NounPhrase, RenderContext, TemplateChoice } from '@sharpee/if-domain';
import { ACTOR_PARAM_KEY, isTemplateChoice } from '@sharpee/if-domain';
import { extractPlainText, type ITextBlock, type TextContent } from '@sharpee/text-blocks';
import { EnglishLanguageProvider } from '../src/language-provider';
import { parsePhraseTemplate, PhraseParseError } from '../src/parser';

const PLAYER_ID = 'player-1';

/** A render context with a real counter store, so a choice advances between renders. */
function makeCtx(params: Record<string, unknown>, registered: ReadonlyArray<string> = []): { ctx: RenderContext; counters: Map<string, number> } {
  const counters = new Map<string, number>();
  const ctx: RenderContext = {
    world: { getEntity: () => undefined, getEntityContents: () => [], getContainingRoom: () => undefined },
    params,
    settings: { serialComma: true },
    narrative: { person: 'second', playerId: PLAYER_ID },
    reference: { lastMentioned: () => undefined, note: () => undefined },
    textState: {
      get: (entityId, messageKey) => counters.get(`${entityId}/${messageKey}`),
      set: (entityId, messageKey, value) => void counters.set(`${entityId}/${messageKey}`, value),
    },
    contribute: () => undefined,
    brackets: { registered: new Set(registered) },
  };
  return { ctx, counters };
}

const words = (blocks: ITextBlock[]): string => blocks.map((block) => extractPlainText(block.content)).join('\n');

/** The class of every decoration in the blocks, outermost first. */
function classesOf(content: ReadonlyArray<TextContent>): string[] {
  return content.flatMap((node) => {
    if (typeof node === 'string') return [];
    return 'className' in node ? [node.className, ...classesOf(node.content)] : classesOf(node.content);
  });
}

const jar: NounPhrase = { kind: 'noun', name: 'jar', number: 'singular', articleType: 'indefinite', referableId: 'jar-1' };
const thief: NounPhrase = { kind: 'noun', name: 'thief', number: 'singular', articleType: 'definite', referableId: 'thief-1' };

const turned = (templates: string[], selector: TemplateChoice['selector'] = 'cycling'): TemplateChoice => ({
  templates,
  selector,
  entityId: 'chord',
  messageKey: 'turned',
});

describe('a phrase\'s variants bound as templates (issue 943)', () => {
  it('fills in a marker in each variant, in turn, and advances the choice\'s own counter', () => {
    const provider = new EnglishLanguageProvider();
    const params = { thing: jar, variants: turned(['You turn {the thing} over.', 'You turn {the thing} back.']) };
    const { ctx, counters } = makeCtx(params);

    expect(counters.get('chord/turned')).toBeUndefined();
    expect(words(provider.renderTemplate('{variants}', params, ctx))).toBe('You turn the jar over.');
    expect(counters.get('chord/turned')).toBe(1);
    expect(words(provider.renderTemplate('{variants}', params, ctx))).toBe('You turn the jar back.');
    expect(counters.get('chord/turned')).toBe(2);
    expect(words(provider.renderTemplate('{variants}', params, ctx))).toBe('You turn the jar over.');
  });

  it('reads a bracket around a marker in a variant, with the story\'s registered names', () => {
    const provider = new EnglishLanguageProvider();
    const params = { thing: jar, variants: turned(['You turn [strong:{the thing}] [gilt:over].']) };
    const { ctx } = makeCtx(params, ['gilt']);
    const blocks = provider.renderTemplate('{variants}', params, ctx);
    expect(words(blocks)).toBe('You turn the jar over.');
    expect(classesOf(blocks[0].content)).toEqual(['sharpee-strong', 'gilt']);
  });

  it('reads `{You}` and a bare verb in a variant, in the player\'s voice', () => {
    const provider = new EnglishLanguageProvider();
    const params = { variants: turned(['{You} {tap} the lid.', '{You} {shake} it.']) };
    const { ctx } = makeCtx(params);
    expect(words(provider.renderTemplate('{variants}', params, ctx))).toBe('You tap the lid.');
    expect(words(provider.renderTemplate('{variants}', params, ctx))).toBe('You shake it.');
  });

  it('reads `{You}` and a bare verb in a variant in a bound non-player actor\'s person', () => {
    const provider = new EnglishLanguageProvider();
    const params = { [ACTOR_PARAM_KEY]: thief, variants: turned(['{You} {tap} the lid.']) };
    const { ctx } = makeCtx(params);
    expect(words(provider.renderTemplate('{variants}', params, ctx))).toBe('The thief taps the lid.');
  });

  it('an empty template is the empty variant: the line prints nothing that turn', () => {
    const provider = new EnglishLanguageProvider();
    const params = { variants: turned(['The tap drips.', '']) };
    const { ctx } = makeCtx(params);
    expect(words(provider.renderTemplate('{variants}', params, ctx))).toBe('The tap drips.');
    expect(words(provider.renderTemplate('{variants}', params, ctx))).toBe('');
  });

  it('works under any param name, beside other text in the outer template', () => {
    const provider = new EnglishLanguageProvider();
    const params = { mood: turned(['grim', 'glad']) };
    const { ctx } = makeCtx(params);
    expect(words(provider.renderTemplate('The room feels {mood}.', params, ctx))).toBe('The room feels grim.');
    expect(words(provider.renderTemplate('The room feels {mood}.', params, ctx))).toBe('The room feels glad.');
  });

  it('refuses the whole line when ANY variant names a param nobody bound, and leaves the counter alone', () => {
    const provider = new EnglishLanguageProvider();
    // The first variant would be picked; the second holds the unbound marker.
    const params = { variants: turned(['The tap drips.', 'You lift {the thing}.']) };
    const { ctx, counters } = makeCtx(params);
    expect(() => provider.renderTemplate('{variants}', params, ctx)).toThrow(PhraseParseError);
    expect(() => provider.renderTemplate('{variants}', params, ctx)).toThrow(/param 'thing' is not bound/);
    expect(counters.size).toBe(0);
  });

  it('refuses a template choice with no template', () => {
    const provider = new EnglishLanguageProvider();
    const params = { variants: turned([]) };
    const { ctx } = makeCtx(params);
    expect(() => provider.renderTemplate('{variants}', params, ctx)).toThrow(PhraseParseError);
    expect(() => provider.renderTemplate('{variants}', params, ctx)).toThrow(/there are none/);
  });

  it('a variant cannot reach the choice it belongs to: its own key is not among its bindings', () => {
    const provider = new EnglishLanguageProvider();
    const params = { variants: turned(['Again: {the variants}.']) };
    const { ctx } = makeCtx(params);
    expect(() => provider.renderTemplate('{variants}', params, ctx)).toThrow(/param 'variants' is not bound/);
  });

  it('leaves the caller\'s params as they were', () => {
    const provider = new EnglishLanguageProvider();
    const choice = turned(['The tap drips.']);
    const params = { variants: choice };
    const { ctx } = makeCtx(params);
    provider.renderTemplate('{variants}', params, ctx);
    expect(params.variants).toBe(choice);
    expect(isTemplateChoice(params.variants)).toBe(true);
  });
});

describe('the template parser and a template choice', () => {
  it('refuses one that reaches it unbuilt, instead of reading it as a noun', () => {
    const params = { variants: turned(['The tap drips.']) };
    expect(() => parsePhraseTemplate('{variants}', params)).toThrow(PhraseParseError);
    expect(() => parsePhraseTemplate('{variants}', params)).toThrow(/were not built into a choice/);
  });
});

describe('isTemplateChoice', () => {
  it('names the shape, and is false for a phrase, a scalar and a partial shape', () => {
    expect(isTemplateChoice(turned(['a']))).toBe(true);
    expect(isTemplateChoice({ kind: 'choice', alternatives: [], selector: 'cycling', entityId: 'chord', messageKey: 'k' })).toBe(false);
    expect(isTemplateChoice({ ...turned(['a']), kind: 'literal' })).toBe(false);
    expect(isTemplateChoice('a')).toBe(false);
    expect(isTemplateChoice(null)).toBe(false);
    expect(isTemplateChoice({ templates: ['a'], selector: 'cycling' })).toBe(false);
    expect(isTemplateChoice({ templates: [1], selector: 'cycling', entityId: 'chord', messageKey: 'k' })).toBe(false);
  });
});
