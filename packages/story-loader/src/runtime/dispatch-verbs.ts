/**
 * dispatch-verbs.ts — the runtime's dispatch verbs section.
 *
 * Dispatch verbs and trait clauses: every `define action` becomes one
 * platform action whose validate/execute/report run the clause bodies over
 * the bound slots; `define trait` clauses register per trait type as
 * capability behaviors (dispatch verbs) or merged interceptors (standard
 * actions), and `set`-able trait fields write through one helper.
 *
 * Public interface: DispatchVerbsSection.
 * Owner context: @sharpee/story-loader (one section of the Chord runtime).
 *
 * References:
 * - ADR-335 D1 — one module per runtime section over a shared core.
 */
import { type IRActionDef, type IRDefaultResponse, type IROnClause, type IRTopicRow, type IRTraitDef, type Span } from '@sharpee/chord';
import type { ISemanticEvent } from '@sharpee/core';
import type { Action, ActionLine, ActionMetadata } from '@sharpee/stdlib';
import type { Choice } from '@sharpee/if-domain';
import { type ActionInterceptor, type CapabilityBehavior, type CapabilityEffect, type CapabilitySharedData, type CapabilityValidationResult, Direction, IFEntity, type InterceptorReportResult, type InterceptorResult, type InterceptorSharedData, ScopeLevel, WorldModel } from '@sharpee/world-model';
import { LoadError } from '../errors.js';
import { ChordDataTrait } from '../chord-data-trait.js';
import { assertOrderingTrait, refuseUnplacedOrdering, traitClausePriority } from '../clause-order.js';
import { worldIdOf } from '../identity.js';
import { CHORD_TRAIT_PREFIX } from '../state-keys.js';
import { type ChosenClause, chooseClause, type ClauseSite, clausesOfKind, recordAnswer } from './clause-choice.js';
import { ExecContext, toEffect, type RuntimeCore } from './core.js';

/** One trait's clause answering a story action on a thing: the behavior, and the data its own phases share. */
interface ClaimingBehavior {
  behavior: CapabilityBehavior;
  shared: CapabilitySharedData;
}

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
        if (clause.binding === 'role') {
          throw new LoadError(
            `Role-bound trait clauses (\`on ${clause.action} anything as the ${clause.role}\`) are not wired yet — the standard-action role path is post-Zoo scope.`,
            clause.span,
          );
        }
        if (clause.routing === 'capability') {
          capabilityClauses.set(clause.action, [...(capabilityClauses.get(clause.action) ?? []), clause]);
        } else {
          // D5 fail-fast (ADR-228): the analyzer routed this clause to the
          // interceptor path, so its gerund must name a consulted action.
          if (!this.core.binding.isConsultedGerund(clause.action)) throw this.core.binding.deadGerundError(clause);
          const list = interceptorClauses.get(clause.action) ?? [];
          list.push(clause);
          interceptorClauses.set(clause.action, list);
        }
      }
      // Both registries hold one entry per (trait, action), so each entry is
      // the trait's whole list of clauses for the act. The world consults every
      // binding a carrier has for the action; the priority places this
      // trait's among them — zero keeps the order the traits were written
      // in, and a stated `, before`/`, after` moves it.
      for (const [action, actionClauses] of capabilityClauses) {
        world.registerCapabilityBehavior(traitType, `chord.action.${action}`, this.buildCapabilityBehavior(actionClauses));
      }
      for (const [action, actionClauses] of interceptorClauses) {
        world.registerActionInterceptor(
          traitType,
          `if.action.${action}`,
          this.core.onClauses.buildBlockInterceptor(actionClauses, `${trait.name}.${action}`, (target, world, actorId, data) => ({
            ctx: { world, it: target.id },
            // The count is per carrier: the trait clause's id, keyed under the target.
            carrierId: target.id,
            fits: (clause) => this.traitClauseFits(clause, actorId, world, data.counterpartId),
          })),
          { priority: traitClausePriority(this.core.ir, trait.name, action) },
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

  /** Whether a trait clause's head fits: who acts, and the other thing named. */
  private traitClauseFits(clause: IROnClause, actorId: string, world: WorldModel, counterpartId: unknown): boolean {
    return (
      this.core.moveClauses.actorMatches(clause.actor, actorId, world) &&
      (clause.counterpart === undefined || counterpartId === worldIdOf(world, clause.counterpart))
    );
  }

  /**
   * A trait's clauses for one story verb → CapabilityBehavior (§5.4's second
   * half). One `on` and one `after` are chosen in validate, by
   * clause-choice.ts, and kept in the shared data; the dispatch action counts
   * them once the whole command has passed. With none chosen the trait does
   * not claim the command (`chordSkip`, ADR-229 R5).
   *
   * @param clauses the trait's clauses for the verb, in source order
   */
  private buildCapabilityBehavior(clauses: readonly IROnClause[]): CapabilityBehavior {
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
      owner: entity.id,
    });

    return {
      validate(entity, world, actorId, data): CapabilityValidationResult {
        const site: ClauseSite = {
          ctx: ctxOf(entity, world, actorId, data),
          carrierId: entity.id,
          fits: (clause) => runtime.traitClauseFits(clause, actorId, world, undefined),
        };
        const answer = chooseClause(runtime.core, on, site);
        // Key only — this path's own blocked() re-renders via phraseEvent,
        // which stages the Choice itself; the staged params are not read.
        const refusal = answer && runtime.core.statements.findRefusal(answer.clause.body, site.ctx);
        if (answer && refusal) {
          recordAnswer(world, answer);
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
        indirectObject?: { entity?: IFEntity };
        instrument?: { entity?: IFEntity };
        /** The typed topic, with the in-scope entity it named, if one (ADR-231 D4). */
        topic?: { text: string; entity?: string };
        parsed?: {
          extras?: Record<string, unknown>;
          /** Text and rest-of-line slots' words, by slot name. */
          textSlots?: Map<string, string>;
          structure?: { directObject?: { slot?: string }; indirectObject?: { slot?: string } };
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

    return {
      id: actionId,
      group: 'interaction',
      metadata: this.metadataFor(def),
      validate(context: DispatchContext): { valid: boolean; error?: string } {
        const entity = context.command.directObject?.entity;
        const slots = bindings(entity, context);
        // Carried before any refusal, so a refusal's phrase renders the
        // command's bindings too (`{the subject}` under `no answer`).
        context.sharedData.chordSlotMap = slots;
        // A command that names nothing, where the grammar has a line for it,
        // gets the line the parser's question would have been replaced with.
        // `means` words are the grammar's own and name nothing.
        if (nothingNamed && !Object.keys(slots).some((name) => name !== 'actor' && !meansKeys.has(name))) {
          return { valid: false, error: nothingNamed };
        }
        // The action's own clauses are asked first, before its topic rows
        // and the thing's traits (ADR-423 D2).
        const own = chooseClause(runtime.core, ownOn, ownSite(context, slots));
        const ownRefusal = own && runtime.core.statements.findRefusal(own.clause.body, { world: context.world, slots });
        if (own && ownRefusal) {
          recordAnswer(context.world, own);
          return { valid: false, error: ownRefusal.error };
        }
        // ADR-275 D1: entity-less dispatch exists only for actions that
        // declare an entity-less shape AND answer it themselves, in bare
        // lines, rows or a clause — no behavior host without an entity.
        if (!entity && !(hasEntityLessPattern && (hasOwnSemantics || own))) {
          return { valid: false, error: noAnswer };
        }

        // ADR-383 D9: `about` rows answer the topic with the topic tables'
        // own matcher — the entity the validator resolved quietly first,
        // then the typed text. No row matching is the `no answer` miss.
        let topicRow: IRTopicRow | undefined;
        if (topicRows.length > 0) {
          const topic = context.command.topic;
          const index = runtime.core.dialogue.matchTopicFilters(
            topicRows.map((row) => row.filter),
            { text: topic?.text, topicEntityId: topic?.entity },
            context.world,
            (at) => {
              const condition = topicRows[at].condition;
              return !condition || (runtime.conditionBindable(condition, slots) && runtime.core.evaluator.evalCondition(condition, { world: context.world, slots }));
            },
          );
          if (index < 0) return { valid: false, error: noAnswer };
          topicRow = topicRows[index];
        }

        // Dispatch: every trait on the target with a behavior bound for
        // this action answers it, in the order the thing composes them
        // (per-world binding map, ADR-090/207). A thing that is both a
        // `wick` and a `lens-seat` asks for its lens AND lights (GH #773).
        // Every answering clause is validated here, before any runs, so a
        // refusal in any of them stops the command with no
        // trait's effects applied: refusals are decided before any body
        // runs, across traits as within one clause.
        // Instance-type lookup: ChordDataTrait types are per-instance, so
        // the constructor-static path (getBehaviorForCapability) can't see
        // them.
        //
        // ADR-229 R5: a gated-out behavior does NOT claim the dispatch.
        // A candidate whose validate returns valid with `chordSkip` set
        // (false `while` gate, or consumed `, once` — both side-effect-free
        // probes) is treated as if its clause were never declared: it
        // answers nothing, and if no trait answers the command falls to the
        // action body or the `no answer` miss. A real refusal
        // (valid: false) refuses at once.
        const claims: ClaimingBehavior[] = [];
        if (entity) {
          for (const trait of entity.traits.values()) {
            const candidate = context.world.getBehaviorBinding(trait.type, actionId)?.behavior;
            if (!candidate) continue;
            const candidateShared: CapabilitySharedData = { chordSlots: slots };
            const result = candidate.validate(entity, context.world, (context.actor ?? context.player).id, candidateShared);
            if (!result.valid) return { valid: false, error: result.error };
            if (candidateShared.chordSkip === true) continue; // gated out — not claiming
            claims.push({ behavior: candidate, shared: candidateShared });
          }
        }
        // A behavior host is optional when the action carries its own body
        // (§5.4: the body IS the action's semantics — photographing has no
        // per-trait behavior by design). No claiming behavior AND no body =
        // the dispatch miss.
        // The thing's own `after` clause counts as its answer too: its traits'
        // clauses may only say why the act fails.
        const actorId = (context.actor ?? context.player).id;
        const reacts = () => entity !== undefined && runtime.core.timers.reactionTo(def.name, entity, context.world, actorId) !== undefined;
        if (claims.length === 0 && !hasOwnSemantics && !own && !reacts()) return { valid: false, error: noAnswer };
        // The body's own validate partition (its leading refusals), then
        // the matched row's: the body runs first, then the row, in every
        // phase. Routing is decided by the mutations pass, not here
        // (ADR-289 D1).
        for (const statements of [def.body, topicRow?.body ?? []]) {
          if (statements.length === 0) continue;
          const bodyCtx: ExecContext = { world: context.world, slots };
          const refusal = runtime.core.statements.findRefusal(statements, bodyCtx);
          if (refusal) return { valid: false, ...refusal };
        }
        // Nothing refused: record each answering clause's firing. This is
        // the one write validate makes, and it is made last.
        for (const chosen of [...claims.flatMap((claim) => chosenOf(claim.shared)), ...(own ? [own] : [])]) {
          recordAnswer(context.world, chosen);
        }
        context.sharedData.chordOwnClause = own;
        context.sharedData.chordTopicRow = topicRow;
        context.sharedData.capEntity = entity;
        context.sharedData.capClaims = claims;
        // ADR-275: one binding source — validate's map (entity ids +
        // semantic words), set on entry, carries to execute/report/blocked
        // via sharedData.
        return { valid: true };
      },
      execute(context: DispatchContext): void {
        const entity = context.sharedData.capEntity as IFEntity | undefined;
        const claims = (context.sharedData.capClaims as ClaimingBehavior[] | undefined) ?? [];
        if (entity) {
          for (const claim of claims) {
            claim.behavior.execute(entity, context.world, (context.actor ?? context.player).id, claim.shared);
          }
        }
        const own = context.sharedData.chordOwnClause as ChosenClause | undefined;
        if (own) {
          runtime.core.statements.execStatements(own.clause.body, { ...runtime.actionBodyCtxFromSlots(context, 'mutations', 'chordClauseDecisions'), occurrence: own.occurrence }, 'mutations');
        }
        if (def.body.length) {
          runtime.core.statements.execStatements(def.body, runtime.actionBodyCtxFromSlots(context, 'mutations'), 'mutations');
        }
        const topicRow = context.sharedData.chordTopicRow as IRTopicRow | undefined;
        if (topicRow) {
          runtime.core.statements.execStatements(topicRow.body, runtime.actionBodyCtxFromSlots(context, 'mutations'), 'mutations');
        }
      },
      report(context: DispatchContext): ISemanticEvent[] {
        const entity = context.sharedData.capEntity as IFEntity | undefined;
        const claims = (context.sharedData.capClaims as ClaimingBehavior[] | undefined) ?? [];
        const events: ISemanticEvent[] = [];
        if (entity) {
          for (const claim of claims) {
            const effects = claim.behavior.report(entity, context.world, (context.actor ?? context.player).id, claim.shared);
            // The same D9 attribution override as the engine's
            // effectsToEvents: context.event stamps the acting player,
            // which is wrong for NPC-originated effects.
            events.push(...effects.map((e) => {
              const event = context.event(e.type, e.payload);
              return e.actor !== undefined ? { ...event, entities: { ...event.entities, actor: e.actor } } : event;
            }));
          }
        }
        const own = context.sharedData.chordOwnClause as ChosenClause | undefined;
        if (own) {
          events.push(...runtime.core.statements.execStatements(own.clause.body, { ...runtime.actionBodyCtxFromSlots(context, 'reports', 'chordClauseDecisions'), occurrence: own.occurrence }, 'reports'));
        }
        if (def.body.length) {
          events.push(...runtime.core.statements.execStatements(def.body, runtime.actionBodyCtxFromSlots(context, 'reports'), 'reports'));
        }
        const topicRow = context.sharedData.chordTopicRow as IRTopicRow | undefined;
        if (topicRow) {
          events.push(...runtime.core.statements.execStatements(topicRow.body, runtime.actionBodyCtxFromSlots(context, 'reports'), 'reports'));
        }
        // The action's own `after` clauses, chosen once the act is done, as
        // the thing's are. One pass, so nothing is ledgered.
        const slots = (context.sharedData.chordSlotMap as Record<string, string> | undefined) ?? {};
        const reaction = chooseClause(runtime.core, ownAfter, ownSite(context, slots));
        if (reaction) {
          recordAnswer(context.world, reaction);
          events.push(...runtime.core.statements.execStatements(reaction.clause.body, { world: context.world, slots, occurrence: reaction.occurrence }));
        }
        // After-clauses bind to the target entity — an entity-less command
        // has no owner to react (ADR-275 D1).
        if (entity) events.push(...runtime.core.timers.fireAfterClauses(def.name, entity, context.world, (context.actor ?? context.player).id));
        return events;
      },
      blocked(context: DispatchContext, result: { error?: string }): ISemanticEvent[] {
        // Known gap (D9 verification, 2026-08-16): this dispatcher never
        // calls behavior.blocked() — a trait capability behavior bound to
        // a custom Chord action gets only the authored default response or refusal
        // rendering below. Pre-existing; wire behavior.blocked() here if
        // a story ever needs its effects on this path.
        const key = result.error ?? noAnswer;
        // Platform default (Phase 8 #13): `'cant'` is the built-in fallback
        // key for an action with no authored `no answer` — no story
        // phrase exists for it, and phraseEvent would throw a LoadError at
        // emit time. Render the platform's generic refusal instead
        // (lang-en-us `scope.out_of_scope`: "You can't do that.").
        if (key === 'cant') {
          return [context.event('action.blocked', { messageId: 'scope.out_of_scope', reason: 'cant' })];
        }
        const slots = context.sharedData.chordSlotMap as Record<string, string> | undefined;
        const event = runtime.core.phrases.phraseEvent(key, { world: context.world, ...(slots ? { slots } : {}) });
        return [context.event(event.type, (event.data ?? {}) as Record<string, unknown>)];
      },
    };
  }

  /**
   * Execution context for a `define action` body (§5.4): the binding map
   * validate built (entity ids + ADR-275 semantic words), no `it` (action
   * bodies have no owner), decision snapshot carried through sharedData.
   */
  private actionBodyCtxFromSlots(
    context: {
      world: WorldModel;
      /** Whoever is acting (ADR-328 D2); the player when absent. */
      actor?: IFEntity;
      player: IFEntity;
      sharedData: Record<string, unknown>;
    },
    phase?: 'mutations' | 'reports',
    slot = 'chordBodyDecisions',
  ): ExecContext {
    return {
      world: context.world,
      slots: (context.sharedData.chordSlotMap as Record<string, string> | undefined) ?? { actor: (context.actor ?? context.player).id },
      ledger: this.core.onClauses.ledgerFor(context.sharedData, slot, phase),
    };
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
