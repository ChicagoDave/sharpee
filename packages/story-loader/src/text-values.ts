/**
 * text-values.ts — the values a text names, and which of a thing's own texts
 * holds (ADR-423 changes 17 and 18).
 *
 * Purpose: one place for both questions, so that a `phrase` line, a refusal, a
 * timer's stage, a description, a presence line and a heading all answer them
 * the same way. A text is registered with a parameter in each value's place,
 * and whoever says it binds the values as the world stands then.
 *
 * Public interface: textTemplate, bindTextValues, filledText, partsOf, hasValues,
 * ownTexts, ownTextKey, isOneOfSeveral, NO_WORDS_MESSAGE.
 * Owner context: @sharpee/story-loader.
 */
import type { IRCondition, IRPhrase, IRPhraseVariant, IRTextValue, StoryIR } from '@sharpee/chord';
import type { Phrase } from '@sharpee/if-domain';
import { nounPhraseFor } from '@sharpee/stdlib';
import type { EvalContext, Evaluator } from './evaluator.js';
import { withLineBreaks } from './text.js';

/** The message of a text that has nothing to say now: registered empty, so nothing is printed. */
export const NO_WORDS_MESSAGE = 'chord.no-words';

/** Whether any text of the phrase names a value. */
export const hasValues = (phrase: IRPhrase): boolean => phrase.variants.some((variant) => variant.values !== undefined);

/** A variant's text with `write(param)` in each value's place, and its line breaks made. */
function written(variant: IRPhraseVariant, write: (value: IRTextValue) => string): string {
  // The compiler says which markers are values; no pattern finds them here.
  let text = variant.text;
  for (const value of variant.values ?? []) text = text.split(`{${value.marker}}`).join(write(value));
  return withLineBreaks(text);
}

/**
 * The template of one text, as the language provider or the description
 * resolver reads it.
 *
 * @param variant the text
 * @param place `description` for a text spliced into a description, whose markers are `{snippet:…}`
 */
export function textTemplate(variant: IRPhraseVariant, place: 'phrase' | 'description' = 'phrase'): string {
  return written(variant, (value) => (place === 'description' ? `{snippet:${value.param}}` : `{${value.param}}`));
}

/** The phrase one value prints: a number, a thing with its article, or a word as it is. */
export function phraseOfValue(
  value: IRTextValue,
  evaluator: Evaluator,
  ctx: EvalContext,
  passed: Readonly<Record<string, unknown>> = {},
): Phrase {
  const raw = value.source.kind === 'passed' ? passed[value.source.name] : evaluator.evalValue(value.source.value, ctx);
  if (raw !== null && typeof raw === 'object' && 'kind' in raw) {
    const phrase = raw as Phrase;
    return value.capitalize && phrase.kind === 'noun' ? { ...phrase, capitalize: true } : phrase;
  }
  const entity = typeof raw === 'string' ? ctx.world.getEntity(raw) : undefined;
  if (entity) return { ...nounPhraseFor(entity), ...(value.capitalize ? { capitalize: true } : {}) };
  // `number:` of a word prints the word (fault 278).
  if (value.format && raw !== null && raw !== undefined && raw !== '' && !Number.isNaN(Number(raw))) {
    return { kind: 'number', value: Number(raw), format: value.format };
  }
  const text = raw === null || raw === undefined ? '' : String(raw);
  return { kind: 'literal', text: value.capitalize ? text.charAt(0).toUpperCase() + text.slice(1) : text };
}

/**
 * Bind every value a phrase's texts name, as the world stands now.
 *
 * @param params the line's params, with what its `with` passes; the bindings are added to it
 * @param only bind the passed values alone, or the others alone
 */
export function bindTextValues(phrase: IRPhrase, params: Record<string, unknown>, evaluator: Evaluator, ctx: EvalContext, only?: IRTextValue['source']['kind']): void {
  for (const variant of phrase.variants) {
    for (const value of variant.values ?? []) if (only === undefined || value.source.kind === only) params[value.param] = phraseOfValue(value, evaluator, ctx, params);
  }
}

/**
 * One text as plain words, for a place that takes a string and no phrase: a
 * `detail`, a heading, a blocked way's line.
 */
export function filledText(variant: IRPhraseVariant, evaluator: Evaluator, ctx: EvalContext): string {
  return written(variant, (value) => {
    const phrase = phraseOfValue(value, evaluator, ctx);
    if (phrase.kind === 'noun') {
      const article = phrase.properName ? '' : phrase.articleType === 'definite' ? 'the' : (phrase.writtenArticle ?? '');
      const words = article ? `${article} ${phrase.name}` : phrase.name;
      return value.capitalize ? words.charAt(0).toUpperCase() + words.slice(1) : words;
    }
    if (phrase.kind === 'number') return String(phrase.value);
    return phrase.kind === 'literal' ? phrase.text : '';
  });
}

/** One text as a run of phrases, each value a phrase of its own, for a place that takes a phrase and binds no params. */
export function partsOf(variant: IRPhraseVariant, evaluator: Evaluator, ctx: EvalContext, prose: (text: string) => Phrase): Phrase[] {
  let parts: Array<string | Phrase> = [withLineBreaks(variant.text)];
  for (const value of variant.values ?? []) {
    parts = parts.flatMap((part) =>
      typeof part !== 'string'
        ? [part]
        : part.split(`{${value.marker}}`).flatMap((text, i) => (i === 0 ? [text] : [phraseOfValue(value, evaluator, ctx), text])),
    );
  }
  return parts.filter((part) => part !== '').map((part) => (typeof part === 'string' ? prose(part) : part));
}

/** One of a thing's texts of a name: its key in the phrase table, its words, and when it applies. */
export interface OwnText {
  key: string;
  phrase: IRPhrase;
  condition: IRCondition | undefined;
}

/**
 * A thing's texts of one name, in the order the author wrote them.
 *
 * @param ir the compiled story
 * @param owner the thing's IR id
 * @param name the text's name (`description`, `present`, or one of the author's)
 */
export function ownTexts(ir: StoryIR, owner: string, name: string): OwnText[] {
  const table = ir.phrases.locales[ir.phrases.defaultLocale] ?? {};
  const texts: OwnText[] = [];
  for (let i = 1; ; i++) {
    const key = i === 1 ? `${owner}.${name}` : `${owner}.${name}.${i}`;
    const phrase = table[key];
    if (!phrase) return texts;
    texts.push({ key, phrase, condition: phrase.condition });
  }
}

/**
 * The one message a thing's texts of a name are said under, whichever holds:
 * `<owner>.<name>`. So whatever listens for the text, or claims it was said,
 * names it once. Descriptions are the exception: each has a message of its own.
 *
 * @returns true when the name has several texts, and its template is `{variants}`
 */
export const isOneOfSeveral = (ir: StoryIR, owner: string, name: string): boolean =>
  name !== 'description' && ownTexts(ir, owner, name).length > 1;

/**
 * The first of a thing's texts of one name that holds.
 *
 * @returns its key; null when the thing has some and none holds; undefined when it has none
 */
export function ownTextKey(ir: StoryIR, owner: string, name: string, evaluator: Evaluator, ctx: EvalContext): string | null | undefined {
  const texts = ownTexts(ir, owner, name);
  if (texts.length === 0) return undefined;
  return texts.find(({ condition }) => !condition || evaluator.evalCondition(condition, { ...ctx, it: owner }))?.key ?? null;
}
