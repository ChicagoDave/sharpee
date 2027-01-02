/**
 * phrases.ts — the runtime's phrases section.
 *
 * Phrase emission: a phrase key becomes a semantic event carrying its
 * staged params — strategy Choice atoms, slot bindings,
 * counters — and the channel narration (`entered`/`exited`/`disappeared`)
 * enqueued outside a report pass and drained by the next one.
 *
 * Public interface: PhrasesSection.
 * Owner context: @sharpee/story-loader (one section of the Chord runtime).
 *
 * References:
 * - ADR-335 D1 — one module per runtime section over a shared core.
 */
import type { IREmitField, IREmitValue, IRPhrase, IRPhraseVariant, IRStatement, IRValue } from '@sharpee/chord';
import type { ISemanticEvent } from '@sharpee/core';
import type { Literal, TemplateChoice, Verbatim } from '@sharpee/if-domain';
import { CharacterModelTrait, type FeelingStrength, type FeelingWord, TraitType, WorldModel } from '@sharpee/world-model';
import { nounPhraseFor } from '@sharpee/stdlib';
import type { CharacterTransition } from '../decisions.js';
import { LoadError } from '../errors.js';
import { worldIdOf } from '../identity.js';
import { verbatimText } from '../text.js';
import { NO_WORDS_MESSAGE, bindTextValues, isOneOfSeveral, ownTextKey } from '../text-values.js';
import { ExecContext, templateChoiceOf, type RuntimeCore } from './core.js';

/**
 * The params a phrase's registered template needs bound, which depend on the
 * phrase alone and on nothing in play: a `verbatim` phrase's text for its
 * `{verbatim:text}` template (the marked atom `verbatimText` makes), or the
 * variants of a phrase with more than one text, as templates, for its
 * `{variants}` template (`templateChoiceOf`). A phrase with one plain text
 * needs none.
 *
 * This is the one derivation. A `phrase` statement and a refusal reach it
 * through `stagePhraseParams`; the story's prologue reaches it when the
 * loader builds the story's config, so a prologue that names a phrase is
 * rendered with exactly what a statement naming it would carry.
 *
 * @param phrase the phrase from the IR's table, or null for a key only a
 *   phrasebook covers (the render path's book layer supplies those params)
 * @param key the key the Choice's counter is filed under when `counter` gives none
 * @param counter a counter identity that replaces the default `('chord', key)`
 * @param oneOfSeveral the thing has several texts of the name, so its template is `{variants}` whatever this one is
 * @returns the bindings to merge into the render params; empty when the
 *   template needs none
 */
export function phraseTemplateParams(
  phrase: IRPhrase | null,
  key: string,
  counter?: { entityId: string; messageKey: string },
  oneOfSeveral = false,
): { text?: Verbatim; variants?: TemplateChoice | Verbatim } {
  if (phrase?.verbatim) {
    // `{verbatim:text}` template (loader registration) — the atom is
    // exempt from whitespace collapse, so line structure and interior
    // spacing survive as authored (grammar log 2026-07-10), and it carries
    // the class that keeps those spaces in a browser (ADR-413 D4).
    const text = verbatimText(phrase.variants[0]?.text ?? '');
    return oneOfSeveral ? { variants: text } : { text };
  }
  // The same test the loader registers `{variants}` by (`templateFor`).
  if (phrase && (oneOfSeveral || phrase.strategy !== null || phrase.variants.length > 1)) {
    return {
      variants: templateChoiceOf(phrase, { entityId: counter?.entityId ?? 'chord', messageKey: counter?.messageKey ?? key }),
    };
  }
  return {};
}

export class PhrasesSection {
  constructor(private readonly core: RuntimeCore) {}

  /** Enqueue witnessed channel narration (Z3) — it lands in the turn's report pass. */
  enqueueChannelEvent(event: ISemanticEvent): void {
    this.core.pendingChannelEvents.push(event);
  }

  /** Drain pending channel narration (Z3) — report-collecting passes and the drain daemon consume it. */
  drainChannelEvents(): ISemanticEvent[] {
    return this.core.pendingChannelEvents.splice(0, this.core.pendingChannelEvents.length);
  }

  /**
   * Z3: build the channel phrase event for an owner (`entered` / `exited` /
   * `disappeared`). The phrase is the owner's `<irId>.<channel>` block;
   * `Choice` counters key `(ownerWorldId, channel)` — ADR-212 §4's owner +
   * channel-key convention, shared with the `present` slot entries.
   *
   * @param ownerIrId the channel owner's IR entity id
   * @param channel the channel key (`entered`/`exited`/`disappeared`)
   * @param world the live world
   * @returns the phrase event, or null when the owner has no such block
   */
  channelEvent(ownerIrId: string, channel: string, world: WorldModel): ISemanticEvent | null {
    const table = this.core.ir.phrases.locales[this.core.ir.phrases.defaultLocale] ?? {};
    if (!table[`${ownerIrId}.${channel}`]) return null;
    if (ownTextKey(this.core.ir, ownerIrId, channel, this.core.evaluator, { world }) === null) return null;
    const ownerWorldId = worldIdOf(world, ownerIrId);
    if (ownerWorldId === undefined) return null;
    return this.phraseEvent(channel, { world, it: ownerIrId }, undefined, {
      entityId: ownerWorldId,
      messageKey: channel,
    });
  }

  /**
   * Build the semantic event for `phrase <key>`: entity-scoped override
   * resolution (prereq 4) and strategy variants as a persistent Choice atom.
   *
   * @param counter Z3 channel counter identity — overrides the default
   *   `('chord', overrideKey)` Choice keying with `(owner, channelKey)`.
   */
  phraseEvent(
    key: string,
    ctx: ExecContext,
    stmtParams?: ReadonlyArray<{ param: string; value: IRValue }>,
    counter?: { entityId: string; messageKey: string },
  ): ISemanticEvent {
    const table = this.core.ir.phrases.locales[this.core.ir.phrases.defaultLocale] ?? {};
    const own = ctx.it ? ownTextKey(this.core.ir, ctx.it, key, this.core.evaluator, ctx) : undefined;
    const overrideKey = own ?? key;
    const phrase = table[overrideKey];
    // ADR-250: a key covered only by phrasebooks has no table entry — emit
    // the bare key (the render-path book layer supplies the winning
    // template and its Choice) but still stage stmt params, since staging is
    // emit-time work.
    const bookVariants: IRPhraseVariant[] | null = phrase ? null : this.core.binding.bookEntriesFor(key).flatMap((e) => e.variants);
    if (!phrase && bookVariants!.length === 0) {
      // The thing has words of this name, none holds, and the story has none (ADR-423 change 18).
      if (own === null) return this.core.rawEvent('chord.phrase', { messageId: NO_WORDS_MESSAGE, params: {} });
      throw new LoadError(`Phrase \`${key}\` is missing from the IR at emit time.`);
    }

    const params = this.passedParams(stmtParams ?? [], ctx);
    // A book's text is read as it is printed; what the line passes is known only here.
    if (!phrase) for (const entry of this.core.binding.bookEntriesFor(key)) bindTextValues(entry, params, this.core.evaluator, ctx, 'passed');
    this.stagePhraseParams(params, overrideKey, phrase ?? null, bookVariants, ctx, counter, own ? isOneOfSeveral(this.core.ir, ctx.it!, key) : false);
    return this.core.rawEvent('chord.phrase', { messageId: own ? `${ctx.it}.${key}` : key, params });
  }

  /**
   * What a line's `with` passes: an entity as its noun phrase, so a proper
   * name keeps no article whatever the template's hint; a number or a word as
   * it is.
   */
  passedParams(passed: ReadonlyArray<{ param: string; value: IRValue }>, ctx: ExecContext): Record<string, unknown> {
    const params: Record<string, unknown> = {};
    for (const p of passed) {
      const value = this.core.evaluator.evalValue(p.value, ctx);
      const asEntity = typeof value === 'string' ? ctx.world.getEntity(value) : undefined;
      params[p.param] = asEntity ? nounPhraseFor(asEntity) : (value as string | number | boolean);
    }
    return params;
  }

  /**
   * The reader of a character's own lines (GH #1031, #1028): the speaker's noun
   * phrase, with what the phrase's template needs bound, counted on the counter
   * a `phrase` statement naming it uses. A key only a phrasebook covers gets the
   * speaker alone; the render path supplies the rest.
   *
   * @param world the world the speakers are in
   * @returns the reader the scene runtime is registered with
   */
  buildLineParams(world: WorldModel): (speakerId: string, messageId: string) => Record<string, unknown> {
    return (speakerId, messageId) => {
      const table = this.core.ir.phrases.locales[this.core.ir.phrases.defaultLocale] ?? {};
      const speaker = world.getEntity(speakerId);
      // One of the speaker's own texts of the name, when it has several.
      const name = messageId.startsWith(`${speakerId}.`) ? messageId.slice(speakerId.length + 1) : undefined;
      const several = name !== undefined && isOneOfSeveral(this.core.ir, speakerId, name);
      const chosen = several ? ownTextKey(this.core.ir, speakerId, name, this.core.evaluator, { world }) : messageId;
      const phrase = chosen ? table[chosen] ?? null : null;
      const values: Record<string, unknown> = {};
      if (phrase) bindTextValues(phrase, values, this.core.evaluator, { world });
      return {
        ...(speaker ? { speaker: nounPhraseFor(speaker) } : {}),
        ...values,
        ...(several && !phrase ? { variants: { kind: 'literal', text: '' } satisfies Literal } : phraseTemplateParams(phrase, chosen ?? messageId, undefined, several)),
      };
    };
  }

  /**
   * Stage the render params a phrase's template consumes — grammar-slot
   * bindings, verbatim text, and the strategy variants as a persistent
   * Choice atom. Shared by `phraseEvent`
   * (`phrase <key>` statements) and `refusalOf` (the validate partition's
   * veto path): a refusal keyed to a strategy phrase must carry the same
   * Choice the statement path carries, or the registered `{variants}`
   * template renders its raw placeholder.
   *
   * @param params Mutated in place. Keys already present (authored `with`
   *   bindings) win over grammar-slot bindings — the precedence `phraseEvent`
   *   had before this was extracted.
   */
  stagePhraseParams(
    params: Record<string, unknown>,
    overrideKey: string,
    phrase: IRPhrase | null,
    bookVariants: IRPhraseVariant[] | null,
    ctx: ExecContext,
    counter?: { entityId: string; messageKey: string },
    oneOfSeveral = false,
  ): void {
    // Grammar-slot params (`{the target}` in a dispatch-action or trait
    // clause body, zoo-chain fixes 2026-07-12): the slot entity binds as its
    // noun phrase. The template's article hint supplies `the`/`a`, and a
    // proper name ("to Bob") keeps none (ADR-192; the assembler reads
    // `properName`, GH #323).
    // ADR-275 D2: a WORD binding (semantic value — `direction`, `means`
    // keys) has no entity to resolve and renders VERBATIM — bound as a
    // Literal atom, which the template binder passes through untouched
    // (never an article-bearing NounPhrase: "swings port", not "swings
    // the port").
    if (ctx.slots) {
      for (const [name, worldId] of Object.entries(ctx.slots)) {
        if (params[name] !== undefined) continue;
        const slotEntity = ctx.world.getEntity(worldId);
        params[name] = slotEntity ? nounPhraseFor(slotEntity) : ({ kind: 'literal', text: worldId } satisfies Literal);
      }
    }
    if (phrase) bindTextValues(phrase, params, this.core.evaluator, ctx);
    Object.assign(params, phraseTemplateParams(phrase, overrideKey, counter, oneOfSeveral));
  }

  /**
   * Evaluate an emit payload (ADR-216) against the live turn context.
   * Keys pass VERBATIM; number literals become numbers; `true`/`false`
   * symbols become booleans; other value expressions evaluate through the
   * shared evaluator (entity refs → world ids, field reads → live values).
   */
  emitPayload(fields: IREmitField[] | undefined, ctx: ExecContext): Record<string, unknown> {
    const data: Record<string, unknown> = {};
    for (const field of fields ?? []) {
      data[field.key] = this.emitValue(field.value, ctx);
    }
    return data;
  }

  private emitValue(value: IREmitValue, ctx: ExecContext): unknown {
    switch (value.kind) {
      case 'literal':
        return value.valueType === 'number' ? Number(value.value) : value.value;
      case 'value':
        if (value.value.kind === 'symbol' && (value.value.name === 'true' || value.value.name === 'false')) {
          return value.value.name === 'true';
        }
        return this.core.evaluator.evalValue(value.value, ctx);
      case 'array':
        return value.items.map((item) => this.emitValue(item, ctx));
      case 'object': {
        const nested: Record<string, unknown> = {};
        for (const field of value.fields) nested[field.key] = this.emitValue(field.value, ctx);
        return nested;
      }
    }
  }

  /**
   * The declared bounds of a counter (ADR-264 D2) — story-global when
   * `entityIrId` is null, else the entity's own counter. Undefined when
   * unbounded / undeclared (no clamp).
   */
  counterBounds(counter: string, entityIrId: string | null): { lo: number | null; hi: number | null } | undefined {
    if (entityIrId === null) {
      const def = this.core.ir.counters.find((c) => c.name === counter);
      return def ? { lo: def.lo, hi: def.hi } : undefined;
    }
    const entity = this.core.ir.entities.find((e) => e.id === entityIrId);
    const def = entity?.counters.find((c) => c.name === counter);
    return def ? { lo: def.lo, hi: def.hi } : undefined;
  }

  /**
   * Change a named person's mood or one of their feelings (ADR-423 changes 30
   * and 31).
   *
   * @param stmt - The statement
   * @param ctx - The executing clause's context
   * @returns One record for each thing that changed, for the reports pass to
   *   emit; none when the person was so already
   * @throws LoadError when the person carries no character model or the mood
   *   word is unknown to the manifest + custom-mood table
   */
  execCharacterTransition(
    stmt: Extract<IRStatement, { kind: 'change-mood' } | { kind: 'make-feeling' }>,
    ctx: ExecContext,
  ): CharacterTransition[] {
    const actor = this.core.evaluator.entityValue(stmt.person, ctx);
    const trait = ctx.world.getEntity(actor)?.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait | undefined;
    if (!trait) {
      // A transition on a person without the model is an authoring error,
      // not a silent no-op (the loader's loud-wiring rule).
      throw new LoadError('A mood or a feeling belongs to a person with a line about their inner life, such as `mood calm`.', stmt.span);
    }
    if (stmt.kind === 'change-mood') {
      const axes = this.core.evaluator.moodAxesFor(stmt.mood);
      if (!axes) throw new LoadError(`Unknown mood \`${stmt.mood}\`.`, stmt.span);
      const from = trait.getMood();
      // A mood the story defines reads back as a platform word, so the axes say whether it is the same.
      const isSame = from === stmt.mood || (trait.moodValence === axes.valence && trait.moodArousal === axes.arousal);
      trait.moodValence = axes.valence;
      trait.moodArousal = axes.arousal;
      return isSame ? [] : [{ type: 'npc.character.mood_changed', actor, data: { from, to: stmt.mood } }];
    }
    const target = this.core.evaluator.feelingTarget(stmt.target, ctx);
    const about = stmt.target.kind === 'event' ? { event: stmt.target.topic } : { toward: target };
    const changes = stmt.feeling === 'neutral'
      ? trait.stopAllFeelings(target)
      : [stmt.act === 'end'
        ? trait.stopFeeling(target, stmt.feeling as FeelingWord)
        : trait.feel(target, stmt.feeling as FeelingWord, stmt.strength as FeelingStrength | undefined)];
    return changes.flatMap((change) => change === null ? [] : [{
      type: 'npc.character.disposition_changed' as const,
      actor,
      data: {
        ...about,
        feeling: change.feeling,
        ...(change.from !== undefined ? { from: change.from } : {}),
        ...(change.to !== undefined ? { to: change.to } : {}),
      },
    }]);
  }
}
