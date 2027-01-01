/**
 * @file noun-phrase.ts
 * @module @sharpee/stdlib/utils
 *
 * Bridges world-model's `IFEntity` to a language-neutral `NounPhrase`
 * (ADR-192), replacing `entityInfoFrom` (ADR-158). stdlib is the only package
 * depending on both `@sharpee/world-model` (source of `IFEntity`) and
 * `@sharpee/if-domain` (home of the `Phrase` algebra), so the producer lives
 * here.
 *
 * Public interface: `nounPhraseFor(entity, ctx)`.
 *
 * Per ADR-192 §3 the field mapping is the producer's contract — every step is
 * named so none is silently dropped. The leading article hint from the template
 * (`{the item}`) overrides the `nounType`-derived `articleType` default; the
 * `article: 'a'|'an'` literal is mapped only when the author wrote it
 * (`articleAsWritten`); otherwise the Assembler computes the surface (D4).
 *
 * @see ADR-192 Phrase Algebra — Phrase Model & Assembler Core
 * @see ADR-158 (superseded) Entity-Valued Message Params Carry EntityInfo
 */

import { type NounPhrase, type RenderContext } from '@sharpee/if-domain';
import { IFEntity, IdentityTrait, TraitType, getStateAdjectives } from '@sharpee/world-model';

/** Options for {@link nounPhraseFor}. */
export interface NounPhraseOptions {
  /**
   * Prepend live state-derived adjectives ("open", "locked") from the entity's
   * traits (ADR-193). Default `false` — only producers that *describe* an object's
   * state opt in, avoiding redundancy like "open the open box".
   */
  stateAdjectives?: boolean;
}

/**
 * Build a `NounPhrase` from an `IFEntity` for use as a message-template
 * parameter value. With no `IdentityTrait`, returns a minimal indefinite
 * singular noun so callers need no null guards.
 *
 * @param entity any IFEntity — typically the noun, container, or target from an
 *               action's command or a capability behavior
 * @param _ctx the render context — reserved for computed names (ADR-193+); the
 *             mapping does not consult it yet
 * @param opts options — set `stateAdjectives` to prepend live trait-state adjectives
 * @returns a `NounPhrase` carrying the entity's grammatical metadata
 */
export function nounPhraseFor(entity: IFEntity, _ctx?: RenderContext, opts?: NounPhraseOptions): NounPhrase {
  // State-derived adjectives (ADR-193): opt-in; prepended before static ones.
  const stateAdjectives = opts?.stateAdjectives ? getStateAdjectives(entity) : [];

  if (!entity.has(TraitType.IDENTITY)) {
    const np: NounPhrase = {
      kind: 'noun',
      name: entity.name,
      number: 'singular',
      articleType: 'indefinite',
      referableId: entity.id,
    };
    if (stateAdjectives.length > 0) np.adjectives = [...stateAdjectives];
    return np;
  }

  const identity = entity.get(TraitType.IDENTITY) as IdentityTrait;

  // number: mass from nounType 'mass'; plural from nounType 'plural' or a
  // plural name (ADR-409 D8); singular otherwise.
  let number: NounPhrase['number'] = 'singular';
  if (identity.nounType === 'mass') {
    number = 'mass';
  } else if (identity.nounType === 'plural' || identity.isPlural) {
    number = 'plural';
  }

  const properName = identity.properName || identity.nounType === 'proper';

  // articleType: semantic noun signals win (proper → none, mass → some,
  // unique → definite per ADR-095); otherwise honor the entity's explicit
  // `article` field ('the' → definite, 'some' → some, '' → none), with
  // 'a'/'an' — the IdentityTrait default — mapping to indefinite. A template
  // article hint overrides all of this downstream in parsePhraseTemplate.
  let articleType: NounPhrase['articleType'] = 'indefinite';
  if (properName) {
    articleType = 'none';
  } else if (identity.nounType === 'mass') {
    articleType = 'some';
  } else if (identity.nounType === 'unique') {
    articleType = 'definite';
  } else {
    const article = identity.article?.trim().toLowerCase();
    if (article === 'the') {
      articleType = 'definite';
    } else if (article === 'some') {
      articleType = 'some';
    } else if (article === '') {
      articleType = 'none';
    }
    // 'a', 'an', undefined, or anything unrecognized → indefinite (default).
  }

  const np: NounPhrase = {
    kind: 'noun',
    name: identity.name || entity.name,
    number,
    articleType,
    referableId: entity.id,
    // GH #323: the flag the Assembler reads to suppress an article a
    // template hint would otherwise force ("to {the recipient}" must render
    // "to Jack", never "to the Jack"). `articleType: 'none'` alone is
    // overridden by the hint downstream.
    ...(properName ? { properName: true } : {}),
  };

  if (articleType === 'indefinite' && identity.articleAsWritten) np.writtenArticle = identity.article;

  const staticAdjectives = identity.adjectives ?? [];
  if (stateAdjectives.length > 0 || staticAdjectives.length > 0) {
    np.adjectives = [...stateAdjectives, ...staticAdjectives];
  }
  if (identity.plural) {
    np.pluralForm = identity.plural;
  }
  if (properName) {
    np.properName = true;
  }
  // pronounSet (ADR-242 D6): the ADR-197 seam, fed from the entity at last —
  // copied verbatim; absent stays absent (the Assembler's by-number fallback).
  if (identity.pronounSet !== undefined) {
    np.pronounSet = identity.pronounSet;
  }

  return np;
}
