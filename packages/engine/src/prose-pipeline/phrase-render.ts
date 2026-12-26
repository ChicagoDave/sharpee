/**
 * Phrase-path rendering helper for the prose pipeline (ADR-192 §6, the cutover).
 *
 * Bridges a handler's `(messageId, params, blockKey)` to the language provider's
 * `renderMessage` phrase pipeline, building the per-message `RenderContext` from
 * the per-turn factory and re-keying the realized blocks to the handler's
 * channel. The legacy `getMessage` string path remains in the handlers only as a
 * fallback for world-less construction (some unit tests); it is removed in W7
 * once nothing constructs the pipeline without a world.
 *
 * Public interface: `phraseAvailable`, `renderViaPhrase`, `renderLine`,
 * `phrasebookTemplateKey`, `primitiveFacts`, `flattenBlocks`.
 *
 * Owner context: `@sharpee/engine` — internal prose pipeline.
 *
 * @see ADR-192 §6
 */

import type { EntityId } from '@sharpee/core';
import { ACTOR_PARAM_KEY, prosePhrase, type Phrase } from '@sharpee/if-domain';
import type { ITextBlock, TextContent } from '@sharpee/text-blocks';
import type { HandlerContext } from './handlers/types.js';
import { createBlocks } from './assemble.js';

/**
 * Whether the phrase path is wired for this turn: a render-context factory (the
 * pipeline had a world) and a provider that implements the phrase API.
 *
 * @param context the handler context
 * @returns true when `renderViaPhrase` can be used
 */
export function phraseAvailable(context: HandlerContext): boolean {
  const lp = context.languageProvider;
  return (
    typeof context.makeRenderContext === 'function' &&
    typeof lp?.renderMessage === 'function' &&
    typeof lp?.getTemplate === 'function'
  );
}

/**
 * The phrasebook template key convention (ADR-250 D4, ADR-240 D6): built
 * here — the read point — and in the story-loader's evaluator registrar,
 * nowhere else. Pinned by tests on both sides.
 *
 * @param messageId the message id a book may cover
 * @returns the `world.evaluate` key for that id's book resolution
 */
export function phrasebookTemplateKey(messageId: string): string {
  return `phrasebook.template.${messageId}`;
}

/**
 * The shape the story-loader's phrasebook evaluator returns (ADR-250 D4.3,
 * platform-adapted): the winning book's DERIVED template plus any params
 * the template needs bound — `variants` (the entry's variants as templates,
 * a `TemplateChoice` keyed `phrasebook.<book>` / key, so counters stay per
 * (book, key) — D5; the language provider builds the `Choice`) or `text`
 * (verbatim entries). Keeping the derivation loader-side preserves
 * the ADR-210 direction rule: the engine never learns Chord's IR shapes.
 */
export interface PhrasebookResolution {
  /** The winning book's name. */
  book: string;
  /** The covered story key (= the messageId asked about). */
  key: string;
  /** The derived template (same derivation as registered phrases). */
  template: string;
  /** Extra param bindings the template needs (the variants as templates, verbatim text). */
  params?: Record<string, unknown>;
}

/**
 * Render a message through the phrase pipeline and re-key its blocks.
 *
 * Precondition: {@link phraseAvailable} is true.
 *
 * @param context the handler context (carries the render-context factory)
 * @param messageId the message id to render
 * @param params the message params (entity NounPhrases, scalars, …). The reserved
 *   key `__slots__` (a `{ [slotKey]: Array<string | Phrase> }` map) is not a
 *   placeholder binding: its entries (a string is author prose, read for
 *   brackets; a phrase is taken as it is) are staged into this message's turn slot store before realization,
 *   so an action that knows its target (e.g. examine staging detail clauses) can
 *   fill a `{slot:key}` in its own template without holding a render context at
 *   report time (ADR-195 S2). Plain phrase data — save/replay-safe.
 * @param blockKey the channel key to stamp on the realized blocks
 * @param actorId the acting entity of the event being rendered (ADR-328 D4).
 *   When given, its `NounPhrase` is bound under the reserved `ACTOR_PARAM_KEY`
 *   — unless the emitter bound one already — so the provider renders the
 *   `{You}` family in the actor's own person. Absent for actorless events.
 * @returns the realized blocks re-keyed to `blockKey`, or `null` when the message
 *   id is not registered or its own text cannot be printed (the caller applies
 *   its inline-text fallback). An override that cannot be printed gives way to
 *   the registered text, with a warning (ADR-422 D7).
 */
/**
 * The event data fields a block's `source.facts` carries (ADR-333 D1 as
 * amended): every top-level string, number, or boolean EXCEPT the message
 * id, the rendering params, and the inline fallback text. Nested objects
 * (a `NounPhrase`, an entity snapshot) never ride — a client that needs
 * them resolves the ids the facts name.
 *
 * @param data - the event's data, or anything else (→ undefined)
 * @returns the facts, or undefined when there are none
 */
export function primitiveFacts(data: unknown): Record<string, string | number | boolean> | undefined {
  if (!data || typeof data !== 'object') return undefined;
  const out: Record<string, string | number | boolean> = {};
  for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
    // The id, the bindings, the inline text, the engine's own bookkeeping
    // (`_transactionId` and its kin) and the turn (the block's paragraph
    // already carries it) are not facts about the occasion.
    if (key === 'messageId' || key === 'params' || key === 'message' || key === 'text' || key === 'turn') continue;
    if (key.startsWith('_')) continue;
    if (typeof value === 'string' || typeof value === 'number' || typeof value === 'boolean') out[key] = value;
  }
  return Object.keys(out).length > 0 ? out : undefined;
}

export function renderViaPhrase(
  context: HandlerContext,
  messageId: string,
  params: Record<string, unknown>,
  blockKey: string,
  actorId?: EntityId,
  facts?: Record<string, string | number | boolean>,
): ITextBlock[] | null {
  const lp = context.languageProvider!;
  // ADR-250 D4: the phrasebook read point. Ask the world for a book-resolved
  // template BEFORE the registry fork — an evaluator exists only for keys
  // some book covers and the story does not define (story-beats-book is
  // decided at load), so a hit here can never shadow story text.
  let bookHit: PhrasebookResolution | null = null;
  const ownParams = params;
  if (typeof context.world?.evaluate === 'function' && typeof lp.renderTemplate === 'function') {
    const resolved = context.world.evaluate(phrasebookTemplateKey(messageId)) as PhrasebookResolution | undefined;
    if (resolved && typeof resolved.template === 'string') {
      bookHit = resolved;
      if (resolved.params) params = { ...params, ...resolved.params };
    }
  }
  // Unregistered id: events carry a messageId for semantic association even when
  // no template exists; let the caller fall back to inline data.message/text.
  const registered = lp.getTemplate!(messageId) !== undefined;
  if (!bookHit && !registered) {
    return null;
  }
  // ADR-328 D4: bind the acting entity under the reserved actor key. The
  // entity→phrase bridge is the render world's (ADR-194 seam); a world-less
  // context has no bridge and the message renders in the player's voice.
  let actorBinding: Record<string, unknown> = {};
  if (actorId !== undefined && params[ACTOR_PARAM_KEY] === undefined) {
    const actor = context.makeRenderContext!({}).world.nounPhraseFor?.(actorId);
    if (actor) actorBinding = { [ACTOR_PARAM_KEY]: actor };
  }
  params = { ...params, ...actorBinding };
  const ctx = context.makeRenderContext!(params);

  // ADR-195 S2: stage any pre-built slot contributions the emitter attached to
  // `params.__slots__` into this turn's slot store, before the template realizes,
  // so a `{slot:key}` in this message picks them up. Bare content; the slot owns
  // the connective grammar.
  //
  // ADR-414 D1: an entry that is a string is author prose (a `detail` clause,
  // which a trait holds as plain text). Its brackets are read here, with the
  // installed story's names, and the phrase is staged; an entry that is
  // already a phrase is staged as it is.
  const preStaged = params.__slots__ as Record<string, Array<string | Phrase>> | undefined;
  if (preStaged && ctx.contribute) {
    for (const [slotKey, entries] of Object.entries(preStaged)) {
      for (const entry of entries) {
        ctx.contribute(slotKey, typeof entry === 'string' ? prosePhrase(entry, { brackets: context.brackets }) : entry);
      }
    }
  }
  let blocks: ITextBlock[] | undefined;
  if (bookHit) {
    try {
      blocks = lp.renderTemplate!(bookHit.template, params, ctx);
    } catch (e) {
      // The story's own text for this message cannot be printed. The player
      // reads the registered text, and never a blank turn (ADR-422 D7).
      // eslint-disable-next-line no-console
      console.warn(`[phrase] the ${bookHit.book} text of "${messageId}" cannot be printed: ${(e as Error).message}`);
      if (!registered) return null;
    }
  }
  if (!blocks) {
    try {
      // Without a book hit `params` and `ctx` are the message's own; after a
      // failed one its extra bindings are left out.
      const own = bookHit ? { ...ownParams, ...actorBinding } : params;
      blocks = lp.renderMessage!(messageId, own, bookHit ? context.makeRenderContext!(own) : ctx);
    } catch (e) {
      // A template that fails to parse at render time (unbound param, bad syntax)
      // is an authoring error — warn and degrade to the caller's inline fallback
      // rather than letting it abort the whole turn's prose.
      // eslint-disable-next-line no-console
      console.warn(`[phrase] renderMessage("${messageId}") failed: ${(e as Error).message}`);
      return null;
    }
  }
  // ADR-333 D1: every realized block names the message it was rendered
  // from — the id the caller asked for, whether the registry or a
  // phrasebook supplied the template. This is the one point where the id
  // is in hand; the inline-fallback path (`createBlocks`) never stamps.
  // The facts (who, about what) ride beside the id when the caller had an
  // event to take them from.
  const source = facts ? { messageId, facts } : { messageId };
  return blocks.map((b) => ({ ...b, key: blockKey, source }));
}

/**
 * Print one of the language package's own lines: the story's override of it
 * when there is one, else the package's text. The one call for a line that is
 * no action's, such as a reply to a command that is not understood, so an
 * override reaches it as it reaches an action's (ADR-422 D7).
 *
 * @param context the handler context
 * @param messageId the message to print
 * @param params the values it is given
 * @param blockKey the channel key to stamp on the blocks
 * @param facts what the block's source says of the event, when there is one
 * @returns the blocks; empty when the package has no such message
 */
export function renderLine(
  context: HandlerContext,
  messageId: string,
  params: Record<string, unknown>,
  blockKey: string,
  facts?: Record<string, string | number | boolean>,
): ITextBlock[] {
  if (phraseAvailable(context)) return renderViaPhrase(context, messageId, params, blockKey, undefined, facts) ?? [];
  // Only a pipeline built with no world comes here (some unit tests).
  const message = context.languageProvider?.getMessage(messageId, params);
  return message && message !== messageId ? createBlocks(blockKey, message) : [];
}

/** Flatten one content node to its plain text (recursing through decorations). */
function textOf(node: TextContent): string {
  if (typeof node === 'string') return node;
  return (node.content ?? []).map(textOf).join('');
}

/**
 * Flatten realized blocks to a single plain string (newlines between blocks).
 * Used when a rendered message must be embedded into another message as a
 * `{verbatim:…}` scalar param.
 *
 * @param blocks realized text blocks
 * @returns the concatenated plain text
 */
export function flattenBlocks(blocks: ITextBlock[]): string {
  return blocks.map((b) => b.content.map(textOf).join('')).join('\n');
}
