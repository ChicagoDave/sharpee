/**
 * seeing.ts — the runtime's seeing section.
 *
 * A person's `after seeing <person> <act>` clauses, run from what that person
 * perceived: the engine's perception service has decided who saw each act and
 * put its record in their queue, and the actor phase hands the queues out once
 * a turn. So the player's act is answered on its own turn, and another
 * person's on the next. The clauses run before the rest of a person's turn,
 * so their goals and the influences on them see what changed.
 *
 * Public interface: SeeingSection.
 * Owner context: @sharpee/story-loader (one section of the Chord runtime).
 *
 * References:
 * - ADR-423 D12 — the form, who sees, and when it runs.
 * - ADR-400 D4 — the perception queue.
 * - ADR-421 D1 — a question somebody asks waits for the step that decides who speaks.
 */
import type { IREntity, IROnClause, IRSeenAct } from '@sharpee/chord';
import { areInSameRoom } from '@sharpee/character';
import type { ISemanticEvent } from '@sharpee/core';
import { actedOf, type ActedData, type NpcTickContext } from '@sharpee/stdlib';
import { type CharacterModelTrait, HealthBehavior, type HealthTrait, type IFEntity, TraitType, type WorldModel } from '@sharpee/world-model';
import { worldIdOf } from '../identity.js';
import { type ChosenClause, chooseClause, recordAnswer } from './clause-choice.js';
import type { ExecContext, QuestionStatement, RuntimeCore } from './core.js';

/** One act somebody did, as its record tells of it. */
type Acted = ActedData & { actorId: string };

/** Whoever has such clauses, and their clauses by the act they answer. */
interface Watcher {
  entity: IREntity;
  byAct: ReadonlyMap<string, readonly IROnClause[]>;
}

export class SeeingSection {
  private readonly watchers: readonly Watcher[];

  constructor(private readonly core: RuntimeCore) {
    this.watchers = core.ir.entities.flatMap((entity) => {
      const byAct = new Map<string, IROnClause[]>();
      for (const clause of entity.onClauses) {
        if (clause.seen) byAct.set(clause.seen.act, [...(byAct.get(clause.seen.act) ?? []), clause]);
      }
      return byAct.size > 0 ? [{ entity, byAct }] : [];
    });
  }

  /** Whether anybody in the story answers an act they see. */
  hasWatchers(): boolean {
    return this.watchers.length > 0;
  }

  /**
   * Run the clauses for everything each person has seen since their last turn.
   *
   * @param npcs the people who can take a turn
   * @param ctx the actor phase's context, which hands out the queues
   * @returns what the clauses did and said, in the order it happened
   */
  answerWhatWasSeen(npcs: readonly IFEntity[], ctx: NpcTickContext): ISemanticEvent[] {
    const { world } = ctx;
    const events: ISemanticEvent[] = [];
    for (const { entity, byAct } of this.watchers) {
      const personId = worldIdOf(world, entity.id);
      const person = personId === undefined ? undefined : world.getEntity(personId);
      if (!person || !(npcs.includes(person) || person.id === ctx.playerId)) continue;
      for (const { event } of ctx.perceivedBy(person.id)) {
        // Asked each time: another person's clause may have struck them down.
        if (!isAwake(person)) break;
        const acted = actedOf(event);
        if (!acted || acted.actorId === person.id) continue;
        for (const clauses of byAct.values()) events.push(...this.answerOne(entity, person, clauses, acted, world));
      }
    }
    return events;
  }

  /** Run the first of one person's clauses on one act that holds. */
  private answerOne(entity: IREntity, person: IFEntity, clauses: readonly IROnClause[], acted: Acted, world: WorldModel): ISemanticEvent[] {
    const ctx: ExecContext = { world, it: entity.id, actor: acted.actorId };
    const chosen = chooseClause(this.core, clauses, { ctx, fits: (clause) => this.fits(clause, acted, world) });
    if (!chosen) return [];
    recordAnswer(world, chosen);
    // The place is where the person stood when it ran (GH #353), and an act in
    // the body is told here, as in a goal.
    const at = this.core.placeOf(entity.id, world);
    const queued = this.core.pendingActEvents.length;
    const questions: QuestionStatement[] = [];
    const ran: ISemanticEvent[] = [];
    /** What the last question is asked in: the phrase before it. */
    let words: ISemanticEvent | undefined;
    for (const statement of chosen.clause.body) {
      const asked = questions.length;
      ran.push(...this.core.statements.execStatements([statement], { ...ctx, occurrence: chosen.occurrence, questions }));
      if (questions.length > asked) words = ran.filter((event) => event.type === 'chord.phrase').at(-1);
    }
    const acts = this.core.pendingActEvents.splice(queued);
    const told = this.keepQuestion(chosen, person, acted.actorId, { question: questions.at(-1), words }, ran, ctx);
    return this.core.sourced([...told, ...acts], entity.id, world, at);
  }

  /**
   * Keep the question a clause asks, with the phrase it is asked in, for the
   * step that decides who speaks. At most one question is open at a time, so
   * the last one written is the one asked. A question with no words talks over
   * nobody, and opens at once. Each answer keeps a line of its own, so a second
   * in one turn does not take the first one's place.
   *
   * @returns what is left to tell now
   */
  private keepQuestion(
    { clause, occurrence }: ChosenClause,
    person: IFEntity,
    actorId: string,
    { question, words }: { question: QuestionStatement | undefined; words: ISemanticEvent | undefined },
    events: ISemanticEvent[],
    ctx: ExecContext,
  ): ISemanticEvent[] {
    const { world } = ctx;
    if (!question || !world.hasPlayerCharacter) return events;
    const playerId = world.playerCharacter.id;
    const trait = person.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait | undefined;
    if (!trait || person.id === playerId || !areInSameRoom(world, person.id, playerId)) return events;
    if (!words) return [...events, ...this.core.threads.askPlayer(question, ctx)];
    trait.putPendingLine({
      source: { kind: 'reaction', rowId: clause.id, answer: occurrence },
      addressee: { kind: 'player' },
      say: { kind: 'phrase', messageId: (words.data as { messageId: string }).messageId },
      priority: 'medium',
      question: question.exchange,
      actedBy: actorId,
    });
    return events.filter((event) => event !== words);
  }

  /** Whether an act is the one a clause's head names. */
  private fits({ seen, actor }: IROnClause, acted: Acted, world: WorldModel): boolean {
    if (!seen) return false;
    const isStoryAct = this.core.ir.actions.some((action) => action.name === seen.act);
    return acted.acts.includes(`${isStoryAct ? 'chord' : 'if'}.action.${seen.act}`)
      && this.core.moveClauses.actorMatches(actor, acted.actorId, world)
      && this.thingsFit(seen, acted, world);
  }

  /** Whether an act was done to the things a head names, each in its place. */
  private thingsFit({ act, things, seats }: IRSeenAct, acted: Acted, world: WorldModel): boolean {
    const second = acted.indirect ?? acted.instrument;
    const is = (named: string | null, id: string | undefined): boolean => {
      if (id === undefined) return false;
      if (named === null) return true;
      return id === (named === 'player' ? world.playerCharacter.id : worldIdOf(world, named));
    };
    if (things.length === 0) return true;
    if (things.length === 1) return is(things[0], acted.direct ?? second);
    const inOrder = is(things[0], acted.direct) && is(things[1], second);
    if (!seats) return inOrder;
    // A story's own pattern may name what the act is done with first.
    const roles = this.core.actionRoles(act).seats;
    const instruments = this.core.ir.actions.find((action) => action.name === act)?.slotTypes?.filter((typed) => typed.type === 'instrument').map((typed) => typed.slot) ?? [];
    return seats.some(({ first }) =>
      (roles[first] === 'direct' && !instruments.includes(first) ? inOrder : is(things[0], second) && is(things[1], acted.direct)));
  }
}

/** Whether somebody is alive and awake; someone with no health is. */
function isAwake(person: IFEntity): boolean {
  const health = person.get(TraitType.HEALTH) as HealthTrait | undefined;
  return !health || HealthBehavior.canAct(health);
}
