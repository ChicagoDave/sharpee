/**
 * dispatch-verbs.ts — the runtime's dispatch verbs section.
 *
 * Dispatch verbs and trait clauses: every `define action` becomes one
 * platform action whose validate/execute/report run the clause bodies over
 * the bound slots; `define trait` clauses register per trait type as
 * capability behaviors (dispatch verbs) or merged interceptors (standard
 * actions), and `set`-able trait fields write through one helper.
 *
 * Public interface: DispatchVerbsSection, LIST_ITEM_MESSAGE.
 * Owner context: @sharpee/story-loader (one section of the Chord runtime).
 *
 * References:
 * - ADR-335 D1 — one module per runtime section over a shared core.
 */
import { type IRActionDef, type IRDefaultResponse, type IROnClause, type IRTopicRow, type IRTraitDef, type Span } from '@sharpee/chord';
import type { ISemanticEvent } from '@sharpee/core';
import { ACTED_EVENT, type ActedData, type Action, type ActionLine, type ActionMetadata, actorConsultationId, nounPhraseFor } from '@sharpee/stdlib';
import type { Choice } from '@sharpee/if-domain';
import { type ActionInterceptor, type CapabilityBehavior, type CapabilityEffect, type CapabilitySharedData, type CapabilityValidationResult, Direction, IFEntity, type InterceptorReportResult, type InterceptorResult, type InterceptorSharedData, ScopeLevel, WorldModel } from '@sharpee/world-model';
import { LoadError } from '../errors.js';
import { ChordDataTrait } from '../chord-data-trait.js';
import { assertOrderingTrait, refuseUnplacedOrdering, traitClausePriority } from '../clause-order.js';
import { worldIdOf } from '../identity.js';
import { CHORD_TRAIT_PREFIX } from '../state-keys.js';
import { type ChosenClause, chooseClause, type ClauseSite, clausesOfKind, recordAnswer } from './clause-choice.js';
import { ExecContext, namedThingsFit, toEffect, type RuntimeCore, type StoryVerbSite } from './core.js';

/** One block answering a story's verb: the behavior, and the data its own phases share. */
interface ClaimingBehavior {
  behavior: CapabilityBehavior;
  /** Whose clause it is. */
  entity: IFEntity;
  shared: CapabilitySharedData;
}

/** Everyone who answers one command of a story's verb, decided before anything is done. */
interface Answers {
  slots: Record<string, string>;
  /** The first thing named, or the room. */
  first: string | undefined;
  own?: ChosenClause;
  topicRow?: IRTopicRow;
  claims: ClaimingBehavior[];
  /** The things named, or the room when nothing is, and then the one acting. */
  asked: IFEntity[];
  /** What the action's own bodies decided, for the report. */
  decisions: Record<string, unknown>;
}

/** A refusal, by its phrase. */
interface Refused {
  error: string;
  params?: Record<string, unknown>;
}

/** The name printed before what each thing of a list answers. The loader registers its text. */
export const LIST_ITEM_MESSAGE = 'chord.list-item';

/** The phrase of an action's default response for one case, when it has one. */
const defaultResponseOf = (def: IRActionDef, wanted: IRDefaultResponse['case']): string | undefined =>
  def.defaultResponses.find((response) => response.case === wanted)?.phraseKey;

/** The clauses a trait's behavior chose for this command, as its validate kept them. */
const chosenOf = (data: CapabilitySharedData): readonly ChosenClause[] => (data.chordChosen as ChosenClause[] | undefined) ?? [];

export class DispatchVerbsSection {
  constructor(private readonly core: RuntimeCore) {}

  /** Bind step: `define trait` clauses — capability behaviors for dispatch verbs, merged interceptors for standard actions. */
  bindTraitClauses(world: WorldModel): void {
    // Phase B: `define trait` clauses register per TRAIT TYPE — capability
    // behaviors for dispatch verbs, interceptors for standard-semantics
    // actions (§5.4 routing recorded on the IR by the analyzer).
    for (const trait of this.core.ir.traits) {
      const traitType = CHORD_TRAIT_PREFIX + trait.name;
      const interceptorClauses = new Map<string, IROnClause[]>();
      const capabilityClauses = new Map<string, IROnClause[]>();
      for (const clause of trait.onClauses) {
        // A stated order names a story trait, and only an interceptor
        // clause is consulted in an order.
        assertOrderingTrait(this.core.ir, clause);
        if (clause.binding === 'every-turn' || clause.routing === 'capability') refuseUnplacedOrdering(clause);
        if (clause.binding === 'every-turn') continue; // scheduler phase (plan phase 5)
        // A clause that names nobody is asked of the carrier as the one who
        // acts, under a key of its own (ADR-423 change 10).
        const own = clause.binding === 'self';
        if (clause.routing === 'capability') {
          const key = own ? actorConsultationId(`chord.action.${clause.action}`) : `chord.action.${clause.action}`;
          capabilityClauses.set(key, [...(capabilityClauses.get(key) ?? []), clause]);
        } else {
          // D5 fail-fast (ADR-228): the analyzer routed this clause to the
          // interceptor path, so its gerund must name a consulted action.
          if (!this.core.binding.isConsultedGerund(clause.action)) throw this.core.binding.deadGerundError(clause);
          const key = own ? actorConsultationId(`if.action.${clause.action}`) : `if.action.${clause.action}`;
          interceptorClauses.set(key, [...(interceptorClauses.get(key) ?? []), clause]);
        }
      }
      // Both registries hold one entry per (trait, action), so each entry is
      // the trait's whole list of clauses for the act. The world consults every
      // binding a carrier has for the action; the priority places this
      // trait's among them — zero keeps the order the traits were written
      // in, and a stated `, before`/`, after` moves it.
      for (const [action, actionClauses] of capabilityClauses) {
        world.registerCapabilityBehavior(traitType, action, this.buildCapabilityBehavior(actionClauses));
      }
      for (const [action, actionClauses] of interceptorClauses) {
        world.registerActionInterceptor(
          traitType,
          action,
          this.core.onClauses.buildBlockInterceptor(actionClauses, `${trait.name}.${action}`, (target, world, actorId, data) => ({
            ctx: { world, it: target.id, actor: actorId },
            // The count is per carrier: the trait clause's id, keyed under the target.
            carrierId: target.id,
            fits: (clause) =>
              (clause.binding === 'self' ? actorId === target.id : this.core.moveClauses.actorMatches(clause.actor, actorId, world)) && namedThingsFit(clause, target.id, data, world) &&
              !this.core.threads.isAnswered(clause, target, world, actorId, data),
          })),
          { priority: traitClausePriority(this.core.ir, trait.name, actionClauses[0].action) },
        );
      }
    }
  }

  /** Write a `define trait` data field on the entity's chord trait instance. */
  writeChordTraitField(world: WorldModel, worldId: string, field: string, value: unknown, span?: Span): void {
    const entity = world.getEntity(worldId);
    for (const trait of entity?.traits.values() ?? []) {
      if (!(trait instanceof ChordDataTrait)) continue;
      if (field in trait) {
        trait[field] = typeof value === 'boolean' ? String(value) : value;
        return;
      }
    }
    throw new LoadError(`No trait on this entity carries the field \`${field}\`.`, span);
  }

  /**
   * Whether a clause's head fits a command of a story's own verb: who acts,
   * and the things named, each in the slot its words give it.
   * @param clause the clause
   * @param ownerId whose clause it is: a thing named, the room, or the one acting
   * @param slots what each of the command's names is, `actor` among them; a
   *   topic that names a thing is that thing
   * @param first the first thing named, or the room. A clause that names one
   *   thing is about that one; a tool or a second thing answers by a clause
   *   that names both (ADR-423 change 5).
   */
  private storyVerbFits(clause: IROnClause, ownerId: string, slots: Record<string, string>, first: string | undefined, world: WorldModel): boolean {
    if (clause.binding === 'self') return slots.actor === ownerId;
    if (!this.core.moveClauses.actorMatches(clause.actor, slots.actor, world)) return false;
    const other = clause.counterpart === undefined ? undefined : worldIdOf(world, clause.counterpart);
    if (clause.seats) {
      return clause.seats.some((seat) => slots[seat.owner] === ownerId && slots[seat.other] !== undefined && (other === undefined || slots[seat.other] === other));
    }
    if (other === undefined) return ownerId === first;
    return Object.entries(slots).some(([name, id]) => name !== 'actor' && id === other);
  }

  /**
   * One block's clauses for one story verb → CapabilityBehavior (§5.4's second
   * half): a trait's, a thing's own, the room's, or the one acting's. One `on` and one `after` are chosen in validate, by
   * clause-choice.ts, and kept in the shared data; the dispatch action counts
   * them once the whole command has passed. With none chosen the trait does
   * not claim the command (`chordSkip`, ADR-229 R5).
   *
   * @param clauses the block's clauses for the verb, in source order
   * @param shared whether the block is a trait, which counts for each carrier
   */
  private buildCapabilityBehavior(clauses: readonly IROnClause[], shared = true): CapabilityBehavior {
    const runtime = this;
    const on = clausesOfKind(clauses, 'on');
    const after = clausesOfKind(clauses, 'after');
    const ctxOf = (
      entity: IFEntity,
      world: WorldModel,
      actorId: string,
      data: CapabilitySharedData,
      chosen?: ChosenClause,
      phase?: 'mutations' | 'reports',
    ): ExecContext => ({
      world,
      it: entity.id,
      slots: { ...(data.chordSlots as Record<string, string> | undefined), actor: actorId },
      occurrence: chosen?.occurrence,
      ledger: runtime.core.onClauses.ledgerFor(data as Record<string, unknown>, `chordDecisions.${chosen?.clause.id}`, phase),
      // ADR-289 D2: a trait clause is ONE piece of IR shared by every
      // composing entity, so its selects must count per entity. The compiler
      // cannot name composing entities — the runtime is the layer that knows
      // — and the compiler's id stays a strict prefix of the key it builds,
      // keeping "every counter for this statement" addressable by prefix.
      ...(shared ? { owner: entity.id } : {}),
    });

    return {
      validate(entity, world, actorId, data): CapabilityValidationResult {
        const slots = { ...(data.chordSlots as Record<string, string> | undefined), actor: actorId };
        const site: ClauseSite = {
          ctx: ctxOf(entity, world, actorId, data),
          ...(shared ? { carrierId: entity.id } : {}),
          fits: (clause) => runtime.storyVerbFits(clause, entity.id, { ...slots, ...(data.chordTopicThings as Record<string, string> | undefined) }, data.chordFirst as string | undefined, world) && runtime.conditionBindable(clause.condition, slots),
        };
        const answer = chooseClause(runtime.core, on, site);
        // Key only — this path's own blocked() re-renders via phraseEvent,
        // which stages the Choice itself; the staged params are not read.
        const refusal = answer && runtime.core.statements.findRefusal(answer.clause.body, site.ctx);
        if (answer && refusal) {
          if (!data.chordPeek) recordAnswer(world, answer);
          return { valid: false, error: refusal.error };
        }
        const chosen = [answer, chooseClause(runtime.core, after, site)].filter((one) => one !== undefined);
        if (chosen.length === 0) data.chordSkip = true;
        data.chordChosen = chosen;
        return { valid: true };
      },
      execute(entity, world, actorId, data): void {
        for (const chosen of chosenOf(data)) {
          runtime.core.statements.execStatements(chosen.clause.body, ctxOf(entity, world, actorId, data, chosen, 'mutations'), 'mutations');
        }
      },
      report(entity, world, actorId, data): CapabilityEffect[] {
        return chosenOf(data).flatMap((chosen) =>
          runtime.core.statements.execStatements(chosen.clause.body, ctxOf(entity, world, actorId, data, chosen, 'reports'), 'reports').map(toEffect),
        );
      },
      blocked(entity, world, actorId, error, data): CapabilityEffect[] {
        const event = runtime.core.phrases.phraseEvent(error, ctxOf(entity, world, actorId, data));
        return [toEffect(event)];
      },
    };
  }

  /**
   * `define action` → a four-phase dispatch action (structurally typed —
   * `Story.getCustomActions()` is untyped by design): the refusal ladder
   * runs in validate, every trait behavior that answers on the target
   * carries the phases in the order the thing composes them,
   * `no answer` is the dispatch-miss, and `when <player> <verbs>`
   * rules fire in report.
   */
  buildDispatchActions(): Action[] {
    return this.core.ir.actions.map((def) => this.buildDispatchAction(def));
  }

  /**
   * The canonical word a `directions` block declares for `word` (GH #285):
   * matched case-insensitively against each entry's canonical and aliases,
   * so the parser's `NORTHEAST` binds as the author's `northeast`. A word
   * no entry declares is returned unchanged.
   *
   * @param def the dispatch action whose `directions` block applies
   * @param word the value the parser bound for the `direction` slot
   */
  private canonicalDirectionWord(def: IRActionDef, word: string): string {
    const lower = word.toLowerCase();
    for (const entry of def.directions ?? []) {
      if (entry.canonical.toLowerCase() === lower || entry.aliases.some((a) => a.toLowerCase() === lower)) {
        return entry.canonical;
      }
    }
    return word;
  }

  /**
   * The validator's scope levels for an action that asks for a `remembered`
   * slot (ADR-418 D3): `REMEMBERED` for the seat the slot takes, and the
   * validator's own default for the other. The parser's gate holds each
   * slot to its own requirement word.
   *
   * @returns the scope of each seat
   */
  private slotScopes(def: IRActionDef): Pick<ActionMetadata, 'directObjectScope' | 'indirectObjectScope'> {
    const { seats } = this.core.actionRoles(def.name);
    const extensions = (this.core.ir.grammarExtensions ?? []).filter((extension) => extension.action === def.name);
    const remembered = new Set(
      [def, ...extensions].flatMap((from) => from.constraints).filter((constraint) => constraint.requirement === 'remembered').map((constraint) => seats[constraint.slot]),
    );
    const scopeOf = (seat: 'direct' | 'indirect') => (remembered.has(seat) ? ScopeLevel.REMEMBERED : ScopeLevel.VISIBLE);
    return { directObjectScope: scopeOf('direct'), indirectObjectScope: scopeOf('indirect') };
  }

  /**
   * What the validator and the engine read off the action: its slots' scopes,
   * and its own lines for a command that names nothing and for a thing out of
   * reach (ADR-423 change 9), which stand in for the parser's.
   */
  private metadataFor(def: IRActionDef): ActionMetadata {
    const { seats } = this.core.actionRoles(def.name);
    const nothingNamed = defaultResponseOf(def, 'nothing-named');
    const outOfReach = defaultResponseOf(def, 'out-of-reach');
    const line = (key: string, world: WorldModel, slots: Record<string, string>): ActionLine => {
      const event = this.core.phrases.phraseEvent(key, { world, slots: { actor: world.playerCharacter.id, ...slots } });
      return event.data as ActionLine;
    };
    return {
      requiresDirectObject: false,
      requiresIndirectObject: false,
      ...this.slotScopes(def),
      ...(nothingNamed ? { nothingNamed: (world) => line(nothingNamed, world, {}) } : {}),
      // The first thing only: a second one out of reach keeps the platform's
      // line, which names it.
      ...(outOfReach
        ? { outOfReach: (world, slot, entityId) => (seats[slot] === 'direct' ? line(outOfReach, world, { [slot]: entityId }) : undefined) }
        : {}),
    };
  }
  private buildDispatchAction(def: IRActionDef) {
    const runtime = this;
    const actionId = `chord.action.${def.name}`;
    // ADR-275: a directions-block action's `direction` slot is SEMANTIC —
    // the primary (entity) slot skips it, and entity-less patterns are the
    // ones carrying no entity slot at all.
    const hasDirections = (def.directions ?? []).length > 0;
    // GH #333: an instrument-typed slot is parsed into the command's
    // instrument seat, so it is never the primary (direct-object) slot —
    // `hang the item on the target` with `the item is an instrument` has
    // `target` as its primary slot wherever the instrument sits.
    const instrumentSlotNames = new Set((def.slotTypes ?? []).filter((t) => t.type === 'instrument').map((t) => t.slot));
    // ADR-383 D9: a topic slot and a `takes the rest of the line` slot bind
    // the words the player typed, never an entity.
    const topicSlotNames = (def.slotTypes ?? []).filter((t) => t.type === 'topic').map((t) => t.slot);
    const greedySlotNames = def.greedy ?? [];
    const isEntitySlot = (word: string) =>
      !(hasDirections && word === 'direction') &&
      !instrumentSlotNames.has(word) &&
      !topicSlotNames.includes(word) &&
      !greedySlotNames.includes(word);
    // An action that answers in `about` rows carries semantics of its own,
    // as a body does: it needs no behavior host and no entity.
    const topicRows = def.topics ?? [];
    const hasOwnSemantics = def.body.length > 0 || topicRows.length > 0;
    const ownOn = clausesOfKind(def.onClauses, 'on');
    const ownAfter = clausesOfKind(def.onClauses, 'after');
    // ADR-383 D6: a command with no slot names (an act through the execution
    // entry) binds each object to every name the action's table seats there.
    const seatedNames = { direct: [] as string[], indirect: [] as string[] };
    for (const [name, seat] of Object.entries(runtime.core.actionRoles(def.name).seats)) seatedNames[seat].push(name);
    const hasEntityLessPattern = def.patterns.some(
      (p) => !p.parts.some((part) => part.kind === 'slot' && isEntitySlot((part as { word: string }).word)),
    );
    // Semantic keys this action declares (ADR-275 D2): `direction` under a
    // directions block, plus every `means` key. Only DECLARED keys bind —
    // arbitrary parser extras never leak into body scope.
    const semanticKeys = new Set<string>();
    if (hasDirections) semanticKeys.add('direction');
    const meansKeys = new Set(def.patterns.flatMap((p) => (p.means ?? []).map((m) => m.key)));
    for (const key of meansKeys) semanticKeys.add(key);
    const nothingNamed = defaultResponseOf(def, 'nothing-named');
    const noAnswer = defaultResponseOf(def, 'no-answer') ?? 'cant';
    // The entity slots this action's patterns declare: a parsed object binds
    // under its slot name only when the name is one of these.
    const entitySlotNames = new Set<string>();
    for (const p of def.patterns) {
      for (const part of p.parts) {
        if (part.kind === 'slot' && isEntitySlot((part as { word: string }).word)) entitySlotNames.add((part as { word: string }).word);
      }
    }

    interface DispatchContext {
      world: WorldModel;
      /** Whoever is acting (ADR-328 D2) — the player, or a character performing the action. */
      actor?: IFEntity;
      player: IFEntity;
      // ADR-275 D2 (review fix): `parsed.extras` carries the matched rule's
      // defaultSemantics (merged parser-side, ADR-148) — the access seam
      // for semantic word bindings.
      // The parsed structure names the slot each object filled
      // (`INounPhrase.slot`), so both objects bind by name.
      command: {
        directObject?: { entity?: IFEntity };
        /** The things of a list, each resolved by the validator (ADR-385 D5). */
        directObjects?: Array<{ entity?: IFEntity }>;
        indirectObject?: { entity?: IFEntity };
        instrument?: { entity?: IFEntity };
        /** The typed topic, with the in-scope entity it named, if one (ADR-231 D4). */
        topic?: { text: string; entity?: string };
        parsed?: {
          extras?: Record<string, unknown>;
          /** Text and rest-of-line slots' words, by slot name. */
          textSlots?: Map<string, string>;
          structure?: { directObject?: { slot?: string; isList?: boolean; isAll?: boolean }; indirectObject?: { slot?: string } };
        };
      };
      sharedData: Record<string, unknown>;
      event(type: string, data: Record<string, unknown>): ISemanticEvent;
    }

    /** Entity bindings + declared semantic WORDS (ADR-275 D2), one map. */
    const bindings = (entity: IFEntity | undefined, context: DispatchContext): Record<string, string> => {
      // `the actor` is whoever performs the action — a character acting
      // through the execution entry (ADR-329 D1/D10) as much as the player.
      const slots: Record<string, string> = { actor: (context.actor ?? context.player).id };
      // Each parsed object binds under the slot it filled in the matched
      // rule, so a two-noun pattern's second noun reads by name. An object
      // whose slot is not one of the action's own names — a command with no
      // slot names (an act through the execution entry), or an `extend
      // action` line's new name — binds under every name the action's seat
      // table gives its seat.
      const structure = context.command.parsed?.structure;
      const bindSeat = (slotName: string | undefined, seated: IFEntity | undefined, names: readonly string[]) => {
        if (!seated) return;
        const named = slotName !== undefined && entitySlotNames.has(slotName) ? [slotName] : names;
        for (const name of named) if (slots[name] === undefined) slots[name] = seated.id;
      };
      bindSeat(structure?.directObject?.slot, entity, seatedNames.direct);
      bindSeat(structure?.indirectObject?.slot, context.command.indirectObject?.entity, seatedNames.indirect);
      // GH #333: an instrument-typed slot (`the item is an instrument`) is
      // parsed into the command's instrument seat, never the direct object —
      // bind it under its own slot name so `{the item}` in a clause body
      // renders whatever the pattern's position was.
      const instrumentEntity = context.command.instrument?.entity;
      if (instrumentEntity) {
        for (const typed of def.slotTypes ?? []) {
          if (typed.type === 'instrument' && slots[typed.slot] === undefined) slots[typed.slot] = instrumentEntity.id;
        }
      }
      // ADR-383 D9: a topic slot binds the words the player typed, whether
      // or not they named an entity, and a rest-of-line slot binds its
      // words — a text value, which a phrase renders as typed.
      const topicText = context.command.topic?.text;
      if (topicText !== undefined) {
        for (const name of topicSlotNames) if (slots[name] === undefined) slots[name] = topicText;
      }
      const textSlots = context.command.parsed?.textSlots;
      for (const name of greedySlotNames) {
        const words = textSlots?.get(name);
        if (words !== undefined && slots[name] === undefined) slots[name] = words;
      }
      const extras = context.command.parsed?.extras ?? {};
      for (const key of semanticKeys) {
        const v = extras[key];
        if (typeof v !== 'string' || slots[key] !== undefined) continue;
        // GH #285: the parser converts a compass word in `extras.direction`
        // to the platform's Direction constant (`NORTHEAST`) — right for
        // stdlib going, wrong for a `directions` block whose canonicals the
        // analyzer validated as lowercase words. Bind the DECLARED canonical:
        // the entry whose canonical or alias spells the value, whatever case
        // the parser handed back. An undeclared word binds as it came.
        slots[key] = key === 'direction' && hasDirections ? runtime.canonicalDirectionWord(def, v) : v;
      }
      return slots;
    };

    /**
     * What the action's own clauses are asked against. A `while` that reads
     * a name this command did not fill does not hold (ADR-275 D6).
     */
    const ownSite = (context: DispatchContext, slots: Record<string, string>): ClauseSite => ({
      ctx: { world: context.world, slots },
      fits: (clause) =>
        runtime.core.moveClauses.actorMatches(clause.actor, (context.actor ?? context.player).id, context.world) &&
        runtime.conditionBindable(clause.condition, slots),
    });

    // The clauses in a thing's, a room's or a person's own block, and those a
    // person has for what they do themselves (ADR-423 changes 7 and 10).
    const blocks = { named: new Map<string, CapabilityBehavior>(), acting: new Map<string, CapabilityBehavior>() };
    for (const entity of runtime.core.ir.entities) {
      const mine = entity.onClauses.filter((clause) => clause.action === def.name && clause.clauseKind === 'on' && clause.binding !== 'every-turn');
      const named = mine.filter((clause) => clause.binding !== 'self');
      const acting = mine.filter((clause) => clause.binding === 'self');
      if (named.length > 0) blocks.named.set(entity.id, runtime.buildCapabilityBehavior(named, false));
      if (acting.length > 0) blocks.acting.set(entity.id, runtime.buildCapabilityBehavior(acting, false));
    }

    const actorOf = (context: DispatchContext): IFEntity => context.actor ?? context.player;
    /** The thing each topic slot names, when the typed words name one. */
    const topicThings = (context: DispatchContext): Record<string, string> => {
      const entity = context.command.topic?.entity;
      return entity === undefined ? {} : Object.fromEntries(topicSlotNames.map((name) => [name, entity]));
    };
    const siteOf = (context: DispatchContext, slots: Record<string, string>, first: string | undefined, world = context.world, things = { ...slots, ...topicThings(context) }): StoryVerbSite => ({
      world,
      slots,
      fits: (clause, ownerId) => runtime.storyVerbFits(clause, ownerId, things, first, world) && runtime.conditionBindable(clause.condition, slots),
    });

    /** One of them, asked in their own block and then in each trait they carry. The first refusal ends it. */
    const askOne = (entity: IFEntity, as: 'named' | 'acting', slots: Record<string, string>, first: string | undefined, context: DispatchContext, peek = false): ClaimingBehavior[] | Refused => {
      const key = as === 'named' ? actionId : actorConsultationId(actionId);
      const candidates = [
        blocks[as].get(entity.id),
        ...[...entity.traits.values()].map((trait) => context.world.getBehaviorBinding(trait.type, key)?.behavior),
      ];
      const claims: ClaimingBehavior[] = [];
      for (const behavior of candidates) {
        if (!behavior) continue;
        const shared: CapabilitySharedData = { chordSlots: slots, chordFirst: first, chordTopicThings: topicThings(context), chordPeek: peek };
        const result = behavior.validate(entity, context.world, slots.actor, shared);
        if (!result.valid) return { error: result.error ?? noAnswer };
        // ADR-229 R5: a clause that does not hold is as if it were not written.
        if (shared.chordSkip === true) continue;
        claims.push({ behavior, entity, shared });
      }
      return claims;
    };

    /**
     * Ask everyone one command concerns, in the order of ADR-423 D2: the
     * action's own clauses, its topic rows, the things named or the room when
     * none is, the traits of each, and the one who acts. Every refusal is found
     * here, before anything is done, and the first one stands. The counts of
     * the clauses that answer are the one write, made last.
     */
    const ask = (context: DispatchContext, entity: IFEntity | undefined): Answers | Refused => {
      const { world } = context;
      const slots = bindings(entity, context);
      const command = context.command;
      // ALL names no thing the verb was asked about (issue 1110).
      if (command.parsed?.structure?.directObject?.isAll) return { error: noAnswer };
      const things = [...new Set([entity, command.indirectObject?.entity, command.instrument?.entity])].filter((one) => one !== undefined);
      const room = things.length === 0 ? world.getContainingRoom(slots.actor) : undefined;
      const places = room ? [room] : things;
      const first = places[0]?.id;
      const site = siteOf(context, slots, first);
      const reacts = (one: IFEntity) => runtime.core.timers.reactionTo(def.name, one, site) !== undefined;

      const actor = world.getEntity(slots.actor);

      // A command that names nothing gets the line the parser's question would
      // have been replaced with, unless the room or the one who acts answers
      // it. They are only looked at here, and asked in their turn below. `means`
      // words are the grammar's own and name nothing.
      if (nothingNamed && !Object.keys(slots).some((name) => name !== 'actor' && !meansKeys.has(name))) {
        const silent = ([[room, 'named'], [actor, 'acting']] as const).every(([one, as]) => {
          if (!one) return true;
          const said = askOne(one, as, slots, first, context, true);
          return Array.isArray(said) && said.length === 0 && !reacts(one);
        });
        if (silent) return { error: nothingNamed };
      }

      const own = chooseClause(runtime.core, ownOn, ownSite(context, slots));
      const ownRefusal = own && runtime.core.statements.findRefusal(own.clause.body, { world, slots });
      if (own && ownRefusal) {
        recordAnswer(world, own);
        return { error: ownRefusal.error };
      }

      // ADR-383 D9: `about` rows answer the topic with the topic tables' own
      // matcher: the entity the validator resolved quietly first, then the
      // typed text. A topic no row lists is not the end: a thing or the one
      // who acts may still answer.
      let topicRow: IRTopicRow | undefined;
      if (topicRows.length > 0) {
        const topic = command.topic;
        const index = runtime.core.dialogue.matchTopicFilters(
          topicRows.map((row) => row.filter),
          { text: topic?.text, topicEntityId: topic?.entity },
          world,
          (at) => {
            const condition = topicRows[at].condition;
            return !condition || (runtime.conditionBindable(condition, slots) && runtime.core.evaluator.evalCondition(condition, { world, slots }));
          },
        );
        topicRow = topicRows[index];
      }

      const claims: ClaimingBehavior[] = [];
      for (const place of places) {
        const said = askOne(place, 'named', slots, first, context);
        if (!Array.isArray(said)) return said;
        claims.push(...said);
      }
      if (actor) {
        const said = askOne(actor, 'acting', slots, first, context);
        if (!Array.isArray(said)) return said;
        claims.push(...said);
      }
      const asked = [...new Set([...places, ...(actor ? [actor] : [])])];
      const answered = claims.length > 0 || own !== undefined || topicRow !== undefined || (def.body.length > 0 && topicRows.length === 0) || asked.some(reacts);
      if (!answered || (things.length === 0 && !hasEntityLessPattern)) return { error: noAnswer };

      // The leading refusals of the action's bare lines, then the matched row's.
      for (const statements of [def.body, topicRow?.body ?? []]) {
        if (statements.length === 0) continue;
        const refusal = runtime.core.statements.findRefusal(statements, { world, slots });
        if (refusal) return refusal;
      }
      for (const chosen of [...claims.flatMap((claim) => chosenOf(claim.shared)), ...(own ? [own] : [])]) recordAnswer(world, chosen);
      return { slots, first, own, topicRow, claims, asked, decisions: {} };
    };

    /** Do what each of them answered. */
    const perform = (world: WorldModel, answers: Answers): void => {
      const { slots, own, topicRow, claims } = answers;
      for (const claim of claims) claim.behavior.execute(claim.entity, world, slots.actor, claim.shared);
      if (own) runtime.core.statements.execStatements(own.clause.body, { ...runtime.bodyContext(world, answers, 'mutations', 'clause'), occurrence: own.occurrence }, 'mutations');
      if (def.body.length) runtime.core.statements.execStatements(def.body, runtime.bodyContext(world, answers, 'mutations'), 'mutations');
      if (topicRow) runtime.core.statements.execStatements(topicRow.body, runtime.bodyContext(world, answers, 'mutations', 'row'), 'mutations');
    };

    /** Say what each of them answered, and then their `after` clauses. */
    const tell = (context: DispatchContext, answers: Answers): ISemanticEvent[] => {
      const { world } = context;
      const { slots, own, topicRow, claims, asked } = answers;
      const events: ISemanticEvent[] = [];
      for (const claim of claims) {
        // The same D9 attribution override as the engine's effectsToEvents:
        // context.event stamps the acting player, which is wrong for
        // NPC-originated effects.
        events.push(...claim.behavior.report(claim.entity, world, slots.actor, claim.shared).map((e) => {
          const event = context.event(e.type, e.payload);
          return e.actor !== undefined ? { ...event, entities: { ...event.entities, actor: e.actor } } : event;
        }));
      }
      if (own) events.push(...runtime.core.statements.execStatements(own.clause.body, { ...runtime.bodyContext(world, answers, 'reports', 'clause'), occurrence: own.occurrence }, 'reports'));
      if (def.body.length) events.push(...runtime.core.statements.execStatements(def.body, runtime.bodyContext(world, answers, 'reports'), 'reports'));
      if (topicRow) events.push(...runtime.core.statements.execStatements(topicRow.body, runtime.bodyContext(world, answers, 'reports', 'row'), 'reports'));
      // The action's own `after` clauses, chosen once the act is done, as
      // everyone else's are. One pass, so nothing is ledgered.
      const reaction = chooseClause(runtime.core, ownAfter, ownSite(context, slots));
      if (reaction) {
        recordAnswer(world, reaction);
        events.push(...runtime.core.statements.execStatements(reaction.clause.body, { world, slots, occurrence: reaction.occurrence }));
      }
      for (const one of asked) events.push(...runtime.core.timers.fireAfterClauses(def.name, one, siteOf(context, slots, answers.first)));
      return events;
    };

    /** The line of a refusal. `cant` is the platform's own, for an action with no `no answer`. */
    const refusalEvent = (context: DispatchContext, key: string, slots: Record<string, string>): ISemanticEvent => {
      if (key === 'cant') return context.event('action.blocked', { messageId: 'scope.out_of_scope', reason: 'cant' });
      const event = runtime.core.phrases.phraseEvent(key, { world: context.world, slots });
      return context.event(event.type, (event.data ?? {}) as Record<string, unknown>);
    };

    /** The record of the act done to one thing of a list (ADR-423 D12); the platform records any other command. */
    const recordOne = (context: DispatchContext, entity: IFEntity): ISemanticEvent[] => {
      if (!context.world.hasActRecords()) return [];
      const { indirectObject, instrument } = context.command;
      const acted: ActedData = {
        acts: [actionId],
        direct: entity.id,
        ...(indirectObject?.entity ? { indirect: indirectObject.entity.id } : {}),
        ...(instrument?.entity ? { instrument: instrument.entity.id } : {}),
      };
      return [context.event(ACTED_EVENT, { ...acted })];
    };

    /** The things of a list, `box and crate`; undefined for any other command. */
    const listOf = (context: DispatchContext): IFEntity[] | undefined =>
      context.command.parsed?.structure?.directObject?.isList ? (context.command.directObjects ?? []).flatMap((one) => (one.entity ? [one.entity] : [])) : undefined;

    return {
      id: actionId,
      group: 'interaction',
      metadata: this.metadataFor(def),
      validate(context: DispatchContext): { valid: boolean; error?: string } {
        // Each thing of a list is asked when its turn comes, so that it is
        // asked about the world the ones before it left.
        if (listOf(context)) return { valid: true };
        const entity = context.command.directObject?.entity;
        // Kept before any refusal, so a refusal's phrase reads the command's
        // names too (`{the subject}` under `no answer`).
        context.sharedData.chordSlotMap = bindings(entity, context);
        const answers = ask(context, entity);
        if ('error' in answers) return { valid: false, ...answers };
        context.sharedData.chordAnswers = answers;
        return { valid: true };
      },
      execute(context: DispatchContext): void {
        const list = listOf(context);
        if (list) {
          context.sharedData.chordListAnswers = list.map((entity) => {
            const answers = ask(context, entity);
            if (!('error' in answers)) perform(context.world, answers);
            return { entity, answers };
          });
          return;
        }
        perform(context.world, context.sharedData.chordAnswers as Answers);
      },
      report(context: DispatchContext): ISemanticEvent[] {
        const list = context.sharedData.chordListAnswers as Array<{ entity: IFEntity; answers: Answers | Refused }> | undefined;
        if (!list) return tell(context, context.sharedData.chordAnswers as Answers);
        return list.flatMap(({ entity, answers }) => [
          context.event('chord.phrase', { messageId: LIST_ITEM_MESSAGE, params: { item: nounPhraseFor(entity) } }),
          ...('error' in answers ? [refusalEvent(context, answers.error, bindings(entity, context))] : [...tell(context, answers), ...recordOne(context, entity)]),
        ]);
      },
      blocked(context: DispatchContext, result: { error?: string }): ISemanticEvent[] {
        return [refusalEvent(context, result.error ?? noAnswer, (context.sharedData.chordSlotMap as Record<string, string> | undefined) ?? { actor: actorOf(context).id })];
      },
    };
  }

  /**
   * Execution context for a `define action` body (§5.4): the binding map
   * validate built (entity ids + ADR-275 semantic words), no `it` (action
   * bodies have no owner), decision snapshot carried through sharedData.
   */
  private bodyContext(world: WorldModel, { slots, decisions }: Answers, phase: 'mutations' | 'reports', slot = 'body'): ExecContext {
    return { world, slots, ledger: this.core.onClauses.ledgerFor(decisions, slot, phase) };
  }

  /**
   * ADR-275 D6: true when every `{kind: 'slot'}` context read in the IR
   * condition tree has a binding. A `while` with an unbound one does not
   * hold: it is about a shape this command is not. Keeps the evaluator's
   * unbound-read throw a loader bug, never author-reachable.
   */
  private conditionBindable(node: unknown, slots: Record<string, string>): boolean {
    if (Array.isArray(node)) return node.every((n) => this.conditionBindable(n, slots));
    if (node && typeof node === 'object') {
      const rec = node as Record<string, unknown>;
      if (rec.kind === 'slot' && typeof rec.name === 'string') {
        return rec.name === 'actor' || slots[rec.name] !== undefined;
      }
      return Object.values(rec).every((v) => this.conditionBindable(v, slots));
    }
    return true;
  }
}
