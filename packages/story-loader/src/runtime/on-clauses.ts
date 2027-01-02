/**
 * on-clauses.ts — the runtime's on clauses section.
 *
 * Entity `on`/`after` clauses, topic-table arms and the clause-less arms of
 * a machine's action triggers, as action interceptors.
 * The interceptor registry is keyed (trait type, action), so the bind step
 * groups every owner's clauses by action and registers one dispatching
 * interceptor per action that routes by the consulted entity, in front of
 * the owner's composed traits' bindings (../clause-order.ts). An arm is one
 * block's clauses for the action: the first that holds answers
 * (clause-choice.ts), and its select decisions are ledgered so the report
 * pass replays what the mutations pass decided.
 *
 * Public interface: OnClausesSection.
 * Owner context: @sharpee/story-loader (one section of the Chord runtime).
 *
 * References:
 * - ADR-335 D1 — one module per runtime section over a shared core.
 */
import type { IREntity, IROnClause } from '@sharpee/chord';
import { actorConsultationId } from '@sharpee/stdlib';
import { type ActionInterceptor, type CapabilityEffect, IFEntity, type InterceptorReportResult, type InterceptorResult, type InterceptorSharedData, ReadableTrait, TraitType, WorldModel } from '@sharpee/world-model';
import { DecisionLedger, type DecisionRecord } from '../decisions.js';
import { LoadError } from '../errors.js';
import { EVENT_TRIGGERS, REGION_EVENT_TRIGGERS } from '../event-contract.js';
import { worldIdOf } from '../identity.js';
import { CHORD_TRAIT_PREFIX } from '../state-keys.js';
import { type ChosenClause, chooseClause, type ClauseSite, clausesOfKind, recordAnswer } from './clause-choice.js';
import { ChordLateBehaviorTrait, LATE_OWN_CLAUSE_PRIORITY, OWN_CLAUSE_PRIORITY, assertOrderingTrait, refuseUnplacedOrdering } from '../clause-order.js';
import { ExecContext, ChordBehaviorTrait, TOPIC_GERUNDS, hasTopicArm, namedThingsFit, topicGerundServes, toEffect, type RuntimeCore } from './core.js';

/** A typed setting value in the state register: lowercased, spaces as hyphens (ADR-371 D3). */
function normalizeTailValue(value: unknown): string | undefined {
  return typeof value === 'string' ? value.trim().toLowerCase().replace(/\s+/g, '-') : undefined;
}

export class OnClausesSection {
  constructor(private readonly core: RuntimeCore) {}

  /** Bind step: entity `on`/`after` clauses, event clauses, and topic-table arms, one dispatching interceptor per action. */
  bindOnClauses(world: WorldModel): void {
    // The interceptor registry is keyed (traitType, actionId) — a second
    // registration for the same action would REPLACE the first, silently
    // disabling earlier entities' clauses. Group clauses by action and
    // register one dispatching interceptor per action that routes by the
    // action's target entity.
    const byAction = new Map<string, Array<{ entity: IREntity; clause: IROnClause | null }>>();
    // ADR-327 D1 bare heads — consulted through the lifecycle engine's actor
    // slot, under `actorConsultationId(...)`, never under the action's own id.
    const byActorAction = new Map<string, Array<{ entity: IREntity; clause: IROnClause | null }>>();
    // Own clauses that say `, after <trait>`: consulted behind every trait
    // the owner composes, under their own marker and priority. Every other
    // own clause stands in front of the traits (the specific before the
    // shared), so `, before <trait>` asks for where the clause already is.
    const byLateAction = new Map<string, Array<{ entity: IREntity; clause: IROnClause | null }>>();
    for (const entity of this.core.ir.entities) {
      this.core.eventClauses.bindEventClauses(world, entity);
      entity.onClauses.forEach((clause) => {
        // A stated order names a story trait, whatever the clause is; a
        // clause that is bound outside the consultation order (each early
        // return below) may not state one.
        assertOrderingTrait(this.core.ir, clause);
        // Entity every-turn clauses are scheduler daemons, not interceptors.
        if (clause.binding === 'every-turn') {
          refuseUnplacedOrdering(clause);
          return;
        }
        // Event clauses (`after entering it`) bind to the event stream per
        // the selector contract — the ownership package's replacement for
        // floating `when` rules. A REGION owner re-homes the verb onto the
        // crossing events (ADR-236 D6): entering → region_entered, leaving
        // → region_exited.
        // ADR-423 D12: a clause on `seeing` is run from what its owner perceived.
        if (clause.seen) {
          refuseUnplacedOrdering(clause);
          return;
        }
        const triggers = this.core.eventClauses.eventTriggersFor(entity, clause);
        if (triggers.length > 0) {
          refuseUnplacedOrdering(clause);
          return;
        }
        if (REGION_EVENT_TRIGGERS[clause.action] && !EVENT_TRIGGERS[clause.action]) {
          // `leaving` exists only as a region crossing reaction (D6) — on
          // any other owner it would silently never fire. Refuse at load.
          // `entering` is exempt: on a THING it is the entering action's
          // interceptor (GH #341), bound below like any other gerund.
          // Region crossing reactions are ADR-236's.
          throw new LoadError(
            `\`${clause.clauseKind} the player ${clause.action}\` — \`${clause.action}\` is a region crossing reaction, and \`${entity.name}\` is not a region. Put the clause on the region block whose boundary it reacts to.`,
            clause.actionSpan ?? clause.span,
          );
        }
        // D5 fail-fast (ADR-228): only bind clauses something will consult.
        if (!this.core.binding.isConsultedGerund(clause.action)) {
          if (this.core.binding.isDispatchAction(clause.action)) {
            // The story's own verb asks this clause itself (dispatch-verbs.ts).
            refuseUnplacedOrdering(clause);
            return;
          }
          throw this.core.binding.deadGerundError(clause);
        }
        // The one who acts is asked in their own block first, then in the
        // traits they carry; no order moves that.
        if (clause.binding === 'self') refuseUnplacedOrdering(clause);
        this.prepareOnClauseTarget(world, entity, clause);
        // Bare heads register under the actor-consultation key (the owner
        // is consulted as the actor); explicit heads under the action's own
        // id (the owner is consulted as the target).
        const late = clause.ordering?.relation === 'after';
        // A table owner's own clause for a topic gerund is asked inside the
        // table's arm, and cannot be moved behind the traits without it.
        if (late && (TOPIC_GERUNDS as readonly string[]).includes(clause.action) && hasTopicArm(entity) && topicGerundServes(clause.action, entity)) {
          throw new LoadError(
            `\`, after ${clause.ordering!.trait}\` cannot move \`${entity.name}\`'s \`${clause.action}\` clause: it answers what the topic table does not, and the table answers in front of the traits. Remove the order.`,
            clause.span,
          );
        }
        if (late) this.markLateOwner(world, entity, clause);
        const table = clause.binding === 'self' ? byActorAction : late ? byLateAction : byAction;
        const list = table.get(clause.action) ?? [];
        list.push({ entity, clause });
        table.set(clause.action, list);
      });
    }
    // ADR-239: topic tables ride the asking/telling dispatch. Every table
    // owner gets an arm — with or without a catch-all clause (D5: with no
    // catch-all declared, a miss simply returns {} and the action's
    // unconditional unknown_topic/not_interested default stands).
    for (const gerund of TOPIC_GERUNDS) {
      for (const entity of this.core.ir.entities) {
        if (!hasTopicArm(entity) || !topicGerundServes(gerund, entity)) continue;
        const list = byAction.get(gerund) ?? [];
        if (!list.some((c) => c.entity.id === entity.id)) {
          this.markArmOwner(world, entity);
          list.push({ entity, clause: null });
          byAction.set(gerund, list);
        }
      }
    }
    // A machine's `when <gerund> the <role>` is the role's thing answering
    // that verb. The thing gets an arm with no clause, so an action that
    // asks whether its target implements it (turning, pulling, lowering and
    // the like) finds an answer, runs, and the machine advances on the
    // success. A thing with its own clause for the gerund already has an arm.
    for (const { entity, action } of this.machineTriggerTargets()) {
      if (!this.core.binding.isConsultedGerund(action)) continue;
      const list = byAction.get(action) ?? [];
      if (!list.some((c) => c.entity.id === entity.id)) {
        this.markArmOwner(world, entity);
        list.push({ entity, clause: null });
        byAction.set(action, list);
      }
    }

    // The world consults every binding an entity carries for an action,
    // higher priority first: own clauses, then composed traits in the order
    // written, then own clauses ordered `, after <trait>`.
    for (const [action, clauses] of byAction) {
      const interceptor = this.buildDispatchingInterceptor(action, clauses);
      world.registerActionInterceptor(ChordBehaviorTrait.type, `if.action.${action}`, interceptor, { priority: OWN_CLAUSE_PRIORITY });
    }
    for (const [action, clauses] of byActorAction) {
      // Whoever acts is not the one asked, so their own topics answer nothing.
      const interceptor = this.buildDispatchingInterceptor(action, clauses, false);
      world.registerActionInterceptor(ChordBehaviorTrait.type, actorConsultationId(`if.action.${action}`), interceptor, { priority: OWN_CLAUSE_PRIORITY });
    }
    for (const [action, clauses] of byLateAction) {
      // The owner's topic table is served once, by its front binding above:
      // a second topic arm here would answer, count and stamp a hit twice.
      const interceptor = this.buildDispatchingInterceptor(action, clauses, false);
      world.registerActionInterceptor(ChordLateBehaviorTrait.type, `if.action.${action}`, interceptor, { priority: LATE_OWN_CLAUSE_PRIORITY });
    }
  }

  /** Mark the owner of an own clause ordered `, after <trait>` so the late binding finds it. */
  private markLateOwner(world: WorldModel, entity: IREntity, clause: IROnClause): void {
    const target = world.getEntity(entity.id);
    if (!target) throw new LoadError(`Entity \`${entity.id}\` vanished before binding.`, clause.span);
    if (!target.has(ChordLateBehaviorTrait.type)) {
      target.add(new ChordLateBehaviorTrait());
    }
  }

  /** Mark the clause's target entity so interceptor resolution finds it. */
  private prepareOnClauseTarget(world: WorldModel, entity: IREntity, clause: IROnClause): void {
    // ADR-327 D10: every character, the role-holder included, is built by the
    // world passes before `bind` runs — so there is no longer an entity with
    // clauses and no world instance. The player special case retired with the
    // player block.
    const target = world.getEntity(entity.id);
    if (!target) throw new LoadError(`Entity \`${entity.id}\` vanished before binding.`, clause.span);

    if (!target.has(ChordBehaviorTrait.type)) {
      target.add(new ChordBehaviorTrait());
    }
    // `on the player reading` targets must satisfy the reading action's
    // trait gate (a bare-head owner is the reader, not the text — untouched).
    if (clause.action === 'reading' && clause.binding !== 'self' && !target.has(TraitType.READABLE)) {
      target.add(new ReadableTrait({ text: '' }));
    }
  }

  /**
   * Every thing a machine's action trigger names, with the trigger's gerund:
   * a `$<role>` target resolved through the machine's roles, an entity id
   * taken as written. A trigger with no target names no thing.
   */
  private machineTriggerTargets(): Array<{ entity: IREntity; action: string }> {
    const found: Array<{ entity: IREntity; action: string }> = [];
    for (const machine of this.core.ir.machines ?? []) {
      for (const state of machine.states) {
        for (const transition of state.transitions) {
          const trigger = transition.trigger;
          if (trigger.kind !== 'action' || trigger.target === null) continue;
          const irId = trigger.target.startsWith('$')
            ? machine.roles.find((role) => `$${role.name}` === trigger.target)?.entity
            : trigger.target;
          // An entity that was never built is refused by name at engine-ready
          // (state-machines.ts); there is nothing to mark here.
          const entity = this.core.ir.entities.find((e) => e.id === irId);
          if (entity) found.push({ entity, action: trigger.action });
        }
      }
    }
    return found;
  }

  /** Mark the owner of a clause-less arm (a topic table, a machine trigger) so interceptor resolution finds it. */
  private markArmOwner(world: WorldModel, entity: IREntity): void {
    const target = world.getEntity(entity.id);
    if (!target) throw new LoadError(`Entity \`${entity.id}\` vanished before binding.`, entity.span);
    if (!target.has(ChordBehaviorTrait.type)) {
      target.add(new ChordBehaviorTrait());
    }
  }

  /**
   * Per-clause consultation state. Two live arms on one owner (ratchet D3's
   * `on` + `after` pair) share ONE InterceptorSharedData bag per firing —
   * each clause keeps its skip/occurrence/decision state in its own
   * namespaced sub-bag so the arms never clobber each other.
   */
  clauseBag(data: InterceptorSharedData, ns: string): Record<string, unknown> {
    const key = `chord.arm.${ns}`;
    let bag = data[key] as Record<string, unknown> | undefined;
    if (!bag) {
      bag = {};
      data[key] = bag;
    }
    return bag;
  }

  /**
   * One block's answer to one action: its `on` clauses and its `after`
   * clauses, each read from the top with the first that holds answering
   * (clause-choice.ts). Both are chosen before the act — an `on` before the
   * platform's own checks, an `after` once they have passed — and the choice
   * is kept in the consultation's data, so that the changes and the text come
   * from the same clause.
   *
   * A refusal stops the command and counts as the clause's answer. An `on`
   * clause's first phrase takes the place of the platform's line; an `after`
   * clause's phrases are added to it.
   *
   * ASK and TELL are answered as they are reported, by a tale or a greeting
   * among others, so what an `after` clause on them changes waits until then.
   *
   * @param clauses the block's clauses for the action, in source order
   * @param ns names the block's part of the shared data
   * @param siteOf what the clauses are asked against, for one consultation
   */
  buildBlockInterceptor(
    clauses: readonly IROnClause[],
    ns: string,
    siteOf: (target: IFEntity, world: WorldModel, actorId: string, data: InterceptorSharedData) => ClauseSite,
  ): ActionInterceptor {
    const runtime = this;
    const ofKind = { on: clausesOfKind(clauses, 'on'), after: clausesOfKind(clauses, 'after') };
    type Kind = keyof typeof ofKind;
    const answersLate = clauses.some((clause) => clause.action === 'asking' || clause.action === 'telling');
    const bagOf = (data: InterceptorSharedData, kind: Kind) => runtime.clauseBag(data, `${ns}.${kind}`);
    const choose = (kind: Kind, target: IFEntity, world: WorldModel, actorId: string, data: InterceptorSharedData): ChosenClause | undefined => {
      const bag = bagOf(data, kind);
      if (!('chosen' in bag)) bag.chosen = chooseClause(runtime.core, ofKind[kind], siteOf(target, world, actorId, data));
      return bag.chosen as ChosenClause | undefined;
    };
    /** The clause that answers, counted the first time it is asked for in this consultation. */
    const answer = (kind: Kind, target: IFEntity, world: WorldModel, actorId: string, data: InterceptorSharedData): ChosenClause | undefined => {
      const chosen = choose(kind, target, world, actorId, data);
      const bag = bagOf(data, kind);
      if (chosen && bag.occurrence === undefined) {
        recordAnswer(world, chosen);
        bag.occurrence = chosen.occurrence;
      }
      return chosen;
    };

    return {
      preValidate(target, world, actorId, data): InterceptorResult | null {
        const chosen = choose('on', target, world, actorId, data);
        if (!chosen) return null;
        const refusal = runtime.core.statements.findRefusal(chosen.clause.body, siteOf(target, world, actorId, data).ctx);
        if (!refusal) return null;
        recordAnswer(world, chosen);
        return { valid: false, ...refusal };
      },

      postValidate(target, world, actorId, data): InterceptorResult | null {
        for (const kind of ['on', 'after'] as const) answer(kind, target, world, actorId, data);
        return null;
      },

      postExecute(target, world, actorId, data): void {
        // A consequence such as breaking starts here, with no check before it,
        // so both are chosen before either changes anything.
        const answers = (['on', 'after'] as const).map((kind) => ({ kind, chosen: answer(kind, target, world, actorId, data) }));
        for (const { kind, chosen } of answers) {
          if (!chosen || (answersLate && kind === 'after')) continue;
          runtime.core.statements.execStatements(chosen.clause.body, runtime.restoreCtx(world, target.id, bagOf(data, kind), 'mutations', actorId), 'mutations');
        }
      },

      postReport(target, world, actorId, data): InterceptorReportResult {
        const result: InterceptorReportResult = {};
        const emit: CapabilityEffect[] = [];
        for (const kind of ['on', 'after'] as const) {
          const chosen = answer(kind, target, world, actorId, data);
          if (!chosen) continue;
          if (answersLate && kind === 'after') {
            runtime.core.statements.execStatements(chosen.clause.body, runtime.restoreCtx(world, target.id, bagOf(data, kind), 'mutations', actorId), 'mutations');
          }
          const reports = runtime.core.statements.execStatements(chosen.clause.body, runtime.restoreCtx(world, target.id, bagOf(data, kind), 'reports', actorId), 'reports');
          for (const event of reports) {
            const payload = (event.data ?? {}) as Record<string, unknown>;
            if (kind === 'on' && event.type === 'chord.phrase' && !result.override) {
              result.override = {
                messageId: String(payload.messageId),
                params: (payload.params as Record<string, unknown>) ?? {},
              };
            } else {
              emit.push(toEffect(event));
            }
          }
        }
        if (emit.length) result.emit = emit;
        return result;
      },
    };
  }

  /**
   * One interceptor per action: each hook forwards to the arm whose entity
   * is the action's target. An owner's arm is its block's clauses for the
   * action, of which one `on` and one `after` answer. On the topic gerunds
   * (asking/telling, ADR-239) a table owner's arm consults its declared
   * topic table first; the clauses serve as the
   * catch-all, firing only on a table miss (D5).
   *
   * @param servesTopics false for the late binding and for the one who acts,
   *   whose arms are clauses only: the owner's table belongs to the front
   *   binding of the one asked
   */
  private buildDispatchingInterceptor(
    action: string,
    clauses: Array<{ entity: IREntity; clause: IROnClause | null }>,
    servesTopics = true,
  ): ActionInterceptor {
    const runtime = this;
    const isTopicAction = servesTopics && (TOPIC_GERUNDS as readonly string[]).includes(action);
    const byEntity = new Map<string, { entity: IREntity; entityClauses: IROnClause[] }>();
    for (const { entity, clause } of clauses) {
      const group = byEntity.get(entity.id) ?? { entity, entityClauses: [] };
      if (clause) group.entityClauses.push(clause);
      byEntity.set(entity.id, group);
    }
    const arms = [...byEntity.values()].map(({ entity, entityClauses }) => {
      const armOf = (some: readonly IROnClause[]) => some.length
        ? this.buildBlockInterceptor(some, `${entity.id}.${action}`, (target, world, actorId, data) => this.ownSite(entity, target, world, actorId, data))
        : undefined;
      const catchAll = armOf(entityClauses);
      const interceptor = isTopicAction && hasTopicArm(entity) && topicGerundServes(action, entity)
        ? this.core.threads.buildTopicArm(entity, catchAll, armOf(clausesOfKind(entityClauses, 'after')), action)
        : catchAll ?? {};
      return { entity, interceptor };
    });
    // The consulted entity IS the arm's owner — as the action's target
    // (explicit heads) or as the actor (ADR-327 D1 bare heads, reached
    // through the lifecycle engine's actor consultation). Each clause then
    // gates on who acts.
    const armFor = (target: IFEntity): ActionInterceptor | undefined =>
      arms.find((a) => a.entity.id === target.id)?.interceptor;

    return {
      // ADR-371 D1a: this interceptor rides the marker trait every clause
      // owner shares, so it implements the action only for owners with an arm.
      claims(target: IFEntity): boolean {
        return armFor(target) !== undefined;
      },
      preValidate(target: IFEntity, world: WorldModel, actorId: string, data: InterceptorSharedData): InterceptorResult | null {
        return armFor(target)?.preValidate?.(target, world, actorId, data) ?? null;
      },
      postValidate(target: IFEntity, world: WorldModel, actorId: string, data: InterceptorSharedData): InterceptorResult | null {
        return armFor(target)?.postValidate?.(target, world, actorId, data) ?? null;
      },
      postExecute(target: IFEntity, world: WorldModel, actorId: string, data: InterceptorSharedData): void {
        armFor(target)?.postExecute?.(target, world, actorId, data);
      },
      postReport(target: IFEntity, world: WorldModel, actorId: string, data: InterceptorSharedData): InterceptorReportResult {
        return armFor(target)?.postReport?.(target, world, actorId, data) ?? {};
      },
    };
  }

  /**
   * What an entity's own clauses are asked against. The consulted entity is
   * the owner: as the action's object, or as the one acting for a bare head
   * (ADR-327 D1). A head's tails are part of the fit: the value set
   * (ADR-371 D4) and the other thing named (ADR-372 D1), both seeded in the
   * consultation's data by the action's slot.
   */
  private ownSite(entity: IREntity, target: IFEntity, world: WorldModel, actorId: string, data: InterceptorSharedData): ClauseSite {
    return {
      ctx: { world, it: entity.id, actor: actorId },
      fits: (clause) =>
        target.id === entity.id &&
        (clause.binding === 'self' ? actorId === target.id : this.core.moveClauses.actorMatches(clause.actor, actorId, world)) &&
        (clause.valueTail === undefined || normalizeTailValue(data.value) === clause.valueTail) &&
        namedThingsFit(clause, target.id, data, world) &&
        !this.core.threads.isAnswered(clause, target, world, actorId, data),
    };
  }

  /**
   * Who has an `on` clause about every question that holds now (ADR-423 change
   * 29): the person's own block, a trait they have, or nobody. Kept for
   * everyQuestionOf, because the clause's own changes may make its `while`
   * false before the answer is put together.
   *
   * @param owner the person asked or told
   * @param act which of the two
   * @param topic the words, which tell one command from the next
   */
  decideEveryQuestion(owner: IREntity, act: 'asking' | 'telling', world: WorldModel, actorId: string, topic: string): 'own' | 'trait' | undefined {
    const person = world.getEntity(owner.id);
    const holds = (clauses: readonly IROnClause[], carrierId?: string) => chooseClause(
      this.core,
      clausesOfKind(clauses, 'on').filter((clause) => clause.action === act && clause.binding !== 'self'),
      {
        ctx: { world, it: owner.id, actor: actorId },
        ...(carrierId === undefined ? {} : { carrierId }),
        fits: (clause) => this.core.moveClauses.actorMatches(clause.actor, actorId, world),
      },
    ) !== undefined;
    const of = this.core.evaluator.withDrawsPutBack(world, () => {
      if (holds(owner.onClauses)) return 'own' as const;
      return this.core.ir.traits.some((trait) => person?.has(CHORD_TRAIT_PREFIX + trait.name) && holds(trait.onClauses, owner.id)) ? 'trait' as const : undefined;
    });
    this.everyQuestion = { key: this.questionKey(owner, act, world, actorId, topic), of };
    return of;
  }

  /** What decideEveryQuestion said of this command as it was checked, or what holds now when it was not asked. */
  everyQuestionOf(owner: IREntity, act: 'asking' | 'telling', world: WorldModel, actorId: string, topic: string): 'own' | 'trait' | undefined {
    if (this.everyQuestion?.key === this.questionKey(owner, act, world, actorId, topic)) return this.everyQuestion.of;
    return this.decideEveryQuestion(owner, act, world, actorId, topic);
  }

  private questionKey(owner: IREntity, act: string, world: WorldModel, actorId: string, topic: string): string {
    return [this.core.dialogueTurn(world), owner.id, act, actorId, topic].join('|');
  }

  /** The last decision, and the command it was for. */
  private everyQuestion: { key: string; of: 'own' | 'trait' | undefined } | undefined;

  /**
   * Rebuild the exec context for one pass of a two-pass clause body.
   *
   * @param phase `'mutations'` opens a fresh record in the bag and decides
   *   into it; `'reports'` replays that record; omitted decides live.
   * @param actorId whoever acts, for a clause about `anyone`
   */
  restoreCtx(
    world: WorldModel,
    itIrId: string,
    bag: Record<string, unknown>,
    phase?: 'mutations' | 'reports',
    actorId?: string,
  ): ExecContext {
    return {
      world,
      it: itIrId,
      actor: actorId,
      occurrence: bag.occurrence as number | undefined,
      ledger: this.ledgerFor(bag, 'decisions', phase),
    };
  }

  /**
   * The ledger for one pass, backed by `slot` on the caller's shared bag.
   *
   * The mutations pass installs a fresh record BEFORE executing (the Map is
   * shared by reference, so it fills as the walk proceeds) and the reports
   * pass reads that same record back. Anything else decides live.
   */
  ledgerFor(
    bag: Record<string, unknown>,
    slot: string,
    phase?: 'mutations' | 'reports',
  ): DecisionLedger {
    if (phase === 'mutations') {
      const entries: DecisionRecord = new Map();
      bag[slot] = entries;
      return DecisionLedger.recording(entries);
    }
    if (phase === 'reports') {
      return DecisionLedger.replaying(bag[slot] as DecisionRecord | undefined);
    }
    return DecisionLedger.live();
  }
}
