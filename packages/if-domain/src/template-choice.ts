/**
 * @file A template choice — a phrase's variants, still as templates.
 *
 * Purpose: the value a producer binds for a phrase that has more than one
 * text. Each variant is a template, written as a one-text phrase is, so its
 * markers and brackets are read by the language's own template reader when
 * the line is rendered. The language provider turns a template choice into
 * the `Choice` phrase the Assembler realizes; nothing else reads one.
 *
 * It is a param value and not a member of the `Phrase` union: it carries no
 * `kind`, so no code that walks a phrase tree can mistake it for a phrase.
 *
 * Public interface: `TemplateChoice`, `isTemplateChoice`.
 *
 * Owner context: `@sharpee/if-domain`, beside the phrase contract. INVARIANT:
 * data only — no locale logic and no runtime types. A producer that cannot
 * import a language package (the story loader) builds one; a language
 * package reads it.
 *
 * @see ADR-196 §2, §5 — `Choice`, built by a producer and bound to a param
 * @see ADR-414 D1 — a variant's markers are read (issue 943)
 */

import type { Choice } from './phrase.js';

/** A phrase's variants as templates, with how one is chosen and where its counter is kept. */
export interface TemplateChoice {
  /** One template per variant, in the order written; length ≥ 1. An empty string is the empty variant. */
  readonly templates: ReadonlyArray<string>;
  /** How a variant is chosen (the `Choice` the provider builds carries it unchanged). */
  readonly selector: Choice['selector'];
  /** The entity the choice's counter is keyed to. */
  readonly entityId: Choice['entityId'];
  /** The choice site's key, the counter's second key. */
  readonly messageKey: string;
}

/**
 * Whether a bound param value is a template choice.
 *
 * The parameter is `unknown` because a template's params are a
 * `Record<string, unknown>` everywhere they are passed (`renderTemplate`,
 * `parsePhraseTemplate`); this guard is how a reader names the shape.
 *
 * @param value a param's bound value
 * @returns true when it is a template choice (and so not a phrase, which carries a `kind`)
 */
export function isTemplateChoice(value: unknown): value is TemplateChoice {
  if (typeof value !== 'object' || value === null || 'kind' in value) return false;
  const candidate = value as Partial<TemplateChoice>;
  return (
    Array.isArray(candidate.templates) &&
    candidate.templates.every((template) => typeof template === 'string') &&
    typeof candidate.selector === 'string' &&
    typeof candidate.entityId === 'string' &&
    typeof candidate.messageKey === 'string'
  );
}
