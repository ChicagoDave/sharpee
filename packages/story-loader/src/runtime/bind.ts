/**
 * bind.ts — the runtime's bind section.
 *
 * Phrasebooks and message overrides, and the gerund checks every bind step
 * shares. The story's `use`d and `define`d phrasebooks resolve once (manifest
 * keys checked against the packaged data, dotted keys refused) and register
 * one render-time evaluator per book-covered key the story does not define;
 * `override message` entries register on the same seam under their dotted
 * platform ids. A gerund is consulted, a dispatch action, or dead — the
 * fail-fast the on-clause and trait-clause bind steps ask before binding.
 *
 * Public interface: BindSection.
 * Owner context: @sharpee/story-loader (one section of the Chord runtime).
 *
 * References:
 * - ADR-335 D1 — one module per runtime section over a shared core.
 */
import { type IRCondition, type IROnClause, type IRPhrase, PHRASEBOOK_REGISTRY } from '@sharpee/chord';
import { type PhrasebookResolution, phrasebookTemplateKey } from '@sharpee/engine';
import { interceptorConsultingActionIds } from '@sharpee/stdlib';
import { WorldModel } from '@sharpee/world-model';
import { LoadError } from '../errors.js';
import { aliasToActionMessageId } from '../message-alias-map.js';
import { PHRASEBOOK_DATA } from '../phrasebook-data.js';
import { verbatimText } from '../text.js';
import { bindTextValues, hasValues, textTemplate } from '../text-values.js';
import { templateChoiceOf, type RuntimeCore } from './core.js';

export class BindSection {
  constructor(private readonly core: RuntimeCore) {}

  /** Resolved books cache (built once per runtime — see resolvedBooks). */
  private books: Array<{ name: string; condition: IRCondition | null; entries: Record<string, IRPhrase> }> | null = null;

  /**
   * The story's phrasebooks in arbitration order, entries resolved:
   * `define`d books carry their entries in the IR; `use`d books resolve
   * from the packaged-data registry with manifest-key conformance (ADR-250
   * D3 — LoadError on a missing book or a key mismatch), plus the D1 key
   * rules the story compiler never saw the packaged data pass through.
   */
  private resolvedBooks(): Array<{ name: string; condition: IRCondition | null; entries: Record<string, IRPhrase> }> {
    if (this.books) return this.books;
    this.books = this.core.ir.phrasebooks.map((book) => {
      if (book.source === 'define') {
        return { name: book.name, condition: book.condition ?? null, entries: book.entries ?? {} };
      }
      const data = PHRASEBOOK_DATA.get(book.name);
      if (!data) {
        throw new LoadError(`Phrasebook \`${book.name}\` is not in the load-time data registry — the compile-time manifest knows the name, the runtime has no entries for it.`);
      }
      const manifestKeys = [...(PHRASEBOOK_REGISTRY.get(book.name)?.keys ?? [])].sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
      const dataKeys = Object.keys(data.entries).sort((a, b) => (a < b ? -1 : a > b ? 1 : 0));
      if (manifestKeys.join('\u0000') !== dataKeys.join('\u0000')) {
        throw new LoadError(`Phrasebook \`${book.name}\`: manifest keys [${manifestKeys.join(', ')}] and data keys [${dataKeys.join(', ')}] disagree.`);
      }
      for (const key of dataKeys) {
        if (key.includes('.')) {
          // A phrasebook voices the story's own keys; platform message ids are
          // overridden elsewhere (ADR-250 D1).
          throw new LoadError(`Phrasebook \`${book.name}\`: \`${key}\` is a dotted platform ID — books voice story keys only.`);
        }
      }
      return { name: book.name, condition: book.condition ?? null, entries: data.entries };
    });
    return this.books;
  }

  /** Book entries covering a key, in arbitration order (emit-time staging). */
  bookEntriesFor(key: string): IRPhrase[] {
    return this.resolvedBooks().flatMap((b) => (b.entries[key] ? [b.entries[key]] : []));
  }

  /**
   * ADR-250 D4.2: register ONE evaluator per key that some book covers and
   * the story does NOT define — story-beats-book is decided here,
   * statically, so a story-defined key never pays predicate evaluation.
   * The key convention (`phrasebook.template.<key>`) is built by the
   * engine's read point (`phrasebookTemplateKey`) and here — nowhere else.
   */
  registerPhrasebookEvaluators(world: WorldModel): void {
    const books = this.resolvedBooks();
    if (books.length === 0) return;
    const storyTable = this.core.ir.phrases.locales[this.core.ir.phrases.defaultLocale] ?? {};
    const covered = new Set<string>();
    for (const book of books) {
      for (const key of Object.keys(book.entries)) {
        if (!storyTable[key]) covered.add(key);
      }
    }
    for (const key of covered) {
      world.registerEvaluator(phrasebookTemplateKey(key), (w) => this.resolvePhrasebook(key, w as WorldModel));
    }
  }

  /**
   * The evaluator body: first book in declaration order whose predicate
   * holds AND that covers the key supplies it (ADR-245 D3 arbitration).
   * Derivation mirrors registered phrases — verbatim/single/multi-variant
   * templates and a Choice atom keyed `phrasebook.<book>` / key so
   * cycling/first-time/sticky counters stay per (book, key) (ADR-250 D5)
   * — keeping every Chord IR shape loader-side (ADR-210 direction rule).
   */
  private resolvePhrasebook(key: string, world: WorldModel): PhrasebookResolution | undefined {
    for (const book of this.resolvedBooks()) {
      const entry = book.entries[key];
      if (!entry) continue;
      if (book.condition && !this.core.evaluator.evalCondition(book.condition, { world })) continue;
      const { template, params } = this.derivePhraseTemplate(entry, `phrasebook.${book.name}`, key);
      bindTextValues(entry, params, this.core.evaluator, { world }, 'value');
      return { book: book.name, key, template, ...(Object.keys(params).length > 0 ? { params } : {}) };
    }
    return undefined;
  }

  /**
   * Derive the render-time template + bound params for an IR phrase body,
   * shared by phrasebook resolution and ADR-255 message overrides: a verbatim
   * or single-variant phrase becomes its literal template; a strategy/multi
   * phrase becomes `{variants}` plus its variants as templates
   * (`templateChoiceOf`), keyed by (counterEntityId, messageKey) so
   * cycling/first-time/sticky counters stay per source+key.
   */
  private derivePhraseTemplate(
    entry: IRPhrase,
    counterEntityId: string,
    messageKey: string,
  ): { template: string; params: Record<string, unknown> } {
    const params: Record<string, unknown> = {};
    let template: string;
    if (entry.verbatim) {
      template = '{verbatim:text}';
      params.text = verbatimText(entry.variants[0]?.text ?? '');
    } else if (entry.strategy === null && entry.variants.length === 1) {
      template = textTemplate(entry.variants[0]);
    } else {
      // The variants as templates, by the one derivation a `phrase`
      // statement uses; the language provider builds the Choice at render.
      template = '{variants}';
      params.variants = templateChoiceOf(entry, { entityId: counterEntityId, messageKey });
    }
    return { template, params };
  }

  /**
   * ADR-255 D6: register one evaluator per overridden standard-action message,
   * on the SAME phrasebook resolution seam (`phrasebook.template.<id>`) the
   * engine consults before the platform default — so an `override message`
   * sets the story-wide baseline (with full strategy/cycling parity) while a
   * per-entity phrase or on-clause refusal, which emit their own message ids,
   * still win. The alias is resolved to its dotted `if.action.*` id here, on
   * the loader side (Interface Contract 3); the alias never reaches the engine.
   */
  registerMessageOverrideEvaluators(world: WorldModel): void {
    const table = this.core.ir.messageOverrides.locales[this.core.ir.messageOverrides.defaultLocale] ?? {};
    for (const [alias, entry] of Object.entries(table)) {
      const messageId = aliasToActionMessageId(alias);
      if (!messageId) continue; // analyzer already rejected unknown aliases
      world.registerEvaluator(phrasebookTemplateKey(messageId), () => {
        if (entry.condition && !this.core.evaluator.evalCondition(entry.condition, { world })) return undefined;
        const { template, params } = this.derivePhraseTemplate(entry, 'message-override', messageId);
        return { book: 'message-override', key: messageId, template, ...(Object.keys(params).length > 0 ? { params } : {}) };
      });
    }
  }

  /**
   * The values in a line the platform says by itself (ADR-423 change 17): a
   * deadly way, a rank, a stage of hunger. No Chord line says it, so nothing
   * binds its values before it is printed, and they are read then.
   */
  registerPlatformSaidValues(world: WorldModel): void {
    const { ir } = this.core;
    const table = ir.phrases.locales[ir.phrases.defaultLocale] ?? {};
    const keys = [
      ...ir.entities.flatMap((e) => [e.deadly?.phraseKey, ...e.deadlyExits.map((exit) => exit.phraseKey)]),
      ...(ir.ranks ?? []).map((rank) => rank.phraseKey),
      ...(ir.hunger?.rungs ?? []).map((rung) => rung.phraseKey),
    ];
    for (const key of new Set(keys)) {
      const phrase = key === undefined ? undefined : table[key];
      if (key === undefined || !phrase || !hasValues(phrase)) continue;
      world.registerEvaluator(phrasebookTemplateKey(key), () => {
        const { template, params } = this.derivePhraseTemplate(phrase, 'chord', key);
        bindTextValues(phrase, params, this.core.evaluator, { world });
        return { book: 'story', key, template, params };
      });
    }
  }

  /**
   * True when an interceptor registered under `if.action.<gerund>` can ever
   * fire: a wired stdlib action consults the id (the ADR-228 D5 registry,
   * derived from the descriptor table).
   * @param gerund the clause's action word (e.g. `taking`)
   */
  isConsultedGerund(gerund: string): boolean {
    return interceptorConsultingActionIds.has(`if.action.${gerund}`);
  }

  /** True when the gerund names a `define action` dispatch action. */
  isDispatchAction(gerund: string): boolean {
    return this.core.ir.actions.some((a) => a.name === gerund);
  }

  /**
   * Load-time diagnostic for a clause whose gerund nothing will ever
   * consult (ADR-228 D5): a typo or an unimplemented action word would
   * otherwise register and silently die. (Lowering and raising joined the
   * consulted set with ADR-371 D1; the pointed message they had is gone.)
   * @param clause the dead clause (its action's span anchors the diagnostic, ADR-368 D3)
   */
  deadGerundError(clause: IROnClause): LoadError {
    const phrase = `${clause.clauseKind} ${clause.action} it`;
    return new LoadError(
      `\`${phrase}\` — no standard action consults \`if.action.${clause.action}\`, so this clause would never fire. Check the action word's spelling, or create the verb with \`define action ${clause.action}\`.`,
      clause.actionSpan ?? clause.span,
    );
  }
}
