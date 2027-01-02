/**
 * conversation-threads.ts — the runtime's conversation threads section.
 *
 * Conversation threads: a thread's beats, filters, and scene, served on the
 * NPC's turn or dispatched from a topic arm; the topic arm itself, which is
 * the largest single body in the runtime — deflects, scene statements, and
 * the phrase statements a row's response collects — and the turn, strength,
 * parting, and readiness hooks the loader wires into the platform's scenes.
 *
 * Public interface: ConversationThreadsSection.
 * Owner context: @sharpee/story-loader (one section of the Chord runtime).
 *
 * References:
 * - ADR-335 D1 — one module per runtime section over a shared core.
 */
import { activeThreadFor, advanceThreadBeat, arbitrateConfidedReveal, areInSameRoom, type ConversationMemoryAccess, createTraitMemoryAccess, dialogueTurn, drainPressure, giveChosenLine, markConversationTurn, openThread, parkThread, pinAllowsClaim, readyThreadMove, recordAsked, recordClaimDelivery, resumeThread, revealConfidedTopic, selectMannerBeat, stampThreadContinuability, threadContinuabilityFor, type ThreadMove, threadStateFor, witnessActs } from '@sharpee/character';
import { conditionRequiresSelfBreaking, type IRCondition, type IRConversation, type IREntity, type IROnClause, type IRStatement, type IRTopicRow } from '@sharpee/chord';
import type { ISemanticEvent } from '@sharpee/core';
import { hasTraversableExit } from '@sharpee/stdlib';
import { type ActionInterceptor, type CapabilityEffect, CharacterModelTrait, type ChosenPhrase, type ConversationIntent, type ConversationSceneState, type DialogueSelectionContext, type DialogueSelectionResult, FeelingBehavior, IFEntity, type InitiativeSeizure, type InterceptorReportResult, type InterceptorResult, type InterceptorSharedData, type PendingLine, type PendingLineSource, type SceneStrength, type SceneWireEvent, sceneWith, spokenLineEntities, TraitType, WorldModel } from '@sharpee/world-model';
import { LoadError } from '../errors.js';
import { worldIdOf } from '../identity.js';
import { CHORD_OCCURRENCE_PREFIX, stateGroupKey } from '../state-keys.js';
import { ExecContext, isPhraseKeyOf, priorityOf, type QuestionStatement, toEffect, type RuntimeCore } from './core.js';

/** A row's statements: those the walker runs, and `deflect to` and `leave`, which follow them. */
interface RowParts { plain: IRStatement[]; convo: IRStatement[] }

/** A topic row, or a person's `no answer:`, which is on no subject. */
interface ArmRow { filter: IRTopicRow['filter'] | null; body: IRStatement[] }

/** What the player says to somebody, from the data an act gives its clauses. */
function intentOf(act: 'asking' | 'telling', data: InterceptorSharedData): ConversationIntent {
  return {
    type: act === 'asking' ? 'ask' : 'tell',
    ...(typeof data.topic === 'string' ? { text: data.topic } : {}),
    ...(typeof data.topicEntityId === 'string' ? { topicEntityId: data.topicEntityId } : {}),
  };
}

/** What tells one question from the next in a turn. */
const topicKeyOf = (intent: ConversationIntent): string => `${intent.topicEntityId ?? ''}|${intent.text ?? ''}`;

export class ConversationThreadsSection {
  constructor(private readonly core: RuntimeCore) {}

  /** The hold-gate/`opens when` evaluator for one owner-partner pair. */
  private threadEval(world: WorldModel, ownerIrId: string, actorId: string): (condition: IRCondition) => boolean {
    return (condition) =>
      this.core.evaluator.evalCondition(condition, { world, it: ownerIrId, conversationPartnerId: actorId });
  }

  /** Whether the intent's topic matches the thread's `about` filter. */
  private matchesThreadFilter(thread: IRConversation, intent: ConversationIntent, world: WorldModel): boolean {
    return thread.filter !== undefined && this.core.dialogue.matchTopicFilters([thread.filter], intent, world) === 0;
  }

  /** Whether the thread's next beat's hold-gate is met (the conclusion is always ready). */
  private threadBeatReady(
    thread: IRConversation,
    beatCursor: number,
    evalFor: (condition: IRCondition) => boolean,
  ): boolean {
    if (beatCursor >= thread.beats.length) return true;
    const beat = thread.beats[beatCursor];
    return beat.condition === null || evalFor(beat.condition);
  }

  /**
   * Whether an off-thread ask has a real other target (D14 transitions
   * fire on actual switches): a topic-table match, or another thread —
   * parked or unopened — claiming the filter. Unmatched asks never park a
   * passive/assertive thread (nothing is pulling attention away); a
   * blocking thread refuses them regardless (single-topic completion).
   */
  private hasOtherThreadTarget(
    world: WorldModel,
    owner: IREntity,
    threads: IRConversation[],
    intent: ConversationIntent,
    npcWorldId: string,
    actorId: string,
    activeKey: string,
  ): boolean {
    if (this.core.dialogue.topicRowFor(owner, intent, world, actorId) >= 0) return true;
    for (const thread of threads) {
      if (thread.name === activeKey || !this.matchesThreadFilter(thread, intent, world)) continue;
      const state = threadStateFor(world, npcWorldId, actorId, thread.name);
      if (state === undefined || state.status === 'parked') return true;
    }
    return false;
  }

  /**
   * The pair's live scene for a thread engagement: the shared one, or a
   * fresh address-opened one when neither side is seated (the
   * `runConversationScene` invariant, honored here because thread
   * lifecycle wire needs the scene id at serve time — the action's own
   * scene step then finds it live and just stamps the move). Undefined
   * when a party is seated elsewhere — no scene, no thread engagement.
   */
  private ensureThreadScene(
    world: WorldModel,
    npcWorldId: string,
    actorId: string,
  ): { scene: ConversationSceneState; wire: SceneWireEvent[] } | undefined {
    const shared = sceneWith(world, npcWorldId);
    if (shared) {
      return shared.participantIds.includes(actorId) ? { scene: shared, wire: [] } : undefined;
    }
    if (sceneWith(world, actorId)) return undefined;
    const runtime = world.getSceneRuntime();
    if (!runtime) return undefined;
    const opened = runtime.openScene([actorId, npcWorldId], { kind: 'address', openerId: actorId });
    return { scene: opened.scene, wire: opened.wireEvents };
  }

  /** Say what is left of a part that has run and waits: its words (ADR-421 D4, D5). */
  private giveWaiting(world: WorldModel, npc: IFEntity, line: PendingLine, choice: ChosenPhrase, actorId: string): DialogueSelectionResult {
    return giveChosenLine(world, npc, line, choice, actorId, { mannerBeatOf: this.core.dialogue.buildMannerBeatOf(world) });
  }

  /** What a waiting line says to the player who has come to its thread: `is asked` is true of one that was interrupted. */
  private chooseForPlayer(world: WorldModel, ownerId: string, line: PendingLine): ChosenPhrase | undefined {
    return this.core.dialogue.choosePhrase(world, ownerId, line, line.held !== undefined);
  }

  /** Pure mirror of `ensureThreadScene`'s reachability (the probe's leg). */
  private canShareThreadScene(world: WorldModel, npcWorldId: string, actorId: string): boolean {
    const shared = sceneWith(world, npcWorldId);
    if (shared) return shared.participantIds.includes(actorId);
    return !sceneWith(world, actorId) && world.getSceneRuntime() !== undefined;
  }

  /**
   * Advance the pair's ACTIVE thread one beat and serve the beat body as
   * the reply (D14's dispatch-path advance). A gate-held thread re-serves
   * its current beat when `allowHeldReserve` (the thread claims its topics
   * while unconcluded); a held thread with nothing yet served falls
   * through. Stamps the scene subject and the continuability snapshot.
   */
  private serveThreadAdvance(args: {
    world: WorldModel;
    owner: IREntity;
    npc: IFEntity;
    actorId: string;
    memory: ConversationMemoryAccess;
    threads: IRConversation[];
    thread: IRConversation;
    allowHeldReserve: boolean;
  }): DialogueSelectionResult | undefined {
    const { world, owner, npc, actorId, memory, threads, thread } = args;
    const ensured = this.ensureThreadScene(world, npc.id, actorId);
    if (!ensured) return undefined;
    const sceneId = ensured.scene.id;
    const evalFor = this.threadEval(world, owner.id, actorId);

    // A beat that ran on the owner's turn and was interrupted has only its
    // words left (ADR-421 D4): its gate and its statements are done. While
    // none of them applies it is held, like a beat whose gate is shut.
    const waiting = this.waitingLine(world, npc.id, actorId, thread.name);
    const choice = waiting && this.chooseForPlayer(world, npc.id, waiting);
    if (waiting && choice) {
      const given = this.giveWaiting(world, npc, waiting, choice, actorId);
      return { ...given, wireEvents: [...ensured.wire, ...(given.wireEvents ?? [])] };
    }
    const advance = waiting ? undefined : advanceThreadBeat(world, sceneId, npc.id, actorId, thread, evalFor, memory);
    if (!advance) {
      // Held (unmet `beat, when`): re-serve the current beat — the thread
      // wins while unconcluded — or fall through when nothing served yet.
      if (!args.allowHeldReserve) return undefined;
      const state = threadStateFor(world, npc.id, actorId, thread.name);
      if (!state || state.beatCursor === 0) return undefined;
      const index = state.beatCursor - 1;
      const res = this.core.dialogue.serveConversationBody({
        world, owner, npc, actorId, scene: ensured.scene, memory,
        body: thread.beats[index].body,
        occurrenceKey: `${CHORD_OCCURRENCE_PREFIX}thread.${owner.id}.${thread.name}.beat.${index}`,
        closesExchange: false,
      });
      return { ...res, wireEvents: [...ensured.wire, ...(res.wireEvents ?? [])] };
    }

    if (thread.filter) {
      this.core.dialogue.stampSceneThread(world, npc.id, actorId, this.core.dialogue.canonicalTopic(thread.filter));
    }

    const served = threadStateFor(world, npc.id, actorId, thread.name);
    const occurrenceKey =
      advance.kind === 'conclusion'
        ? `${CHORD_OCCURRENCE_PREFIX}thread.${owner.id}.${thread.name}.conclusion`
        : `${CHORD_OCCURRENCE_PREFIX}thread.${owner.id}.${thread.name}.beat.${(served?.beatCursor ?? 1) - 1}`;
    const res = this.core.dialogue.serveConversationBody({
      world, owner, npc, actorId, scene: ensured.scene, memory,
      body: advance.body,
      occurrenceKey,
      closesExchange: false,
    });
    stampThreadContinuability(
      world,
      sceneId,
      advance.kind === 'conclusion'
        ? undefined
        : threadContinuabilityFor(world, sceneId, npc.id, actorId, threads, evalFor),
    );
    return { ...res, wireEvents: [...ensured.wire, ...(res.wireEvents ?? []), ...advance.wireEvents] };
  }

  /**
   * Thread dispatch (ADR-320 D14; Phase 10.4) — the D15 walk's step
   * between the open exchange and the boundary/table paths. The
   * precedence extends D16's innermost-wins: open exchange > active
   * thread > parked-thread resume > topic table.
   *
   *  - ACTIVE + on-filter ask/tell (or TALK TO): one beat advances and its
   *    body is the reply; past the last beat, the conclusion serves.
   *  - ACTIVE + off-topic, `blocking`: refused back into the thread — the
   *    authored `on refusing:` row first, the current beat re-served
   *    otherwise (David: "authored first, repeat second").
   *  - ACTIVE + off-topic with a real other target, `assertive` with an
   *    authored `on parting:`: the protest consumes the turn — the parting
   *    body is the reply and the thread parks; the other topic serves from
   *    the next ask ("one authored beat of resistance, not a wall").
   *  - ACTIVE + off-topic, `passive` (or assertive with nothing authored):
   *    falls through — the topic arm parks the thread as it serves (its
   *    postValidate hook), the same firing.
   *  - No ACTIVE: an ask/tell matching a PARKED thread's filter resumes it
   *    (`on resuming` is the reply when authored; the next beat serves
   *    directly when not); one matching an unopened thread with a ready
   *    first beat activates it. Concluded threads never re-claim.
   *
   * An open exchange in the pair's scene owns the moment entirely — the
   * probe and this server both stand down (a `then asks` beat holds until
   * its exchange closes; unmatched exchange input keeps D16's fallthrough).
   */
  serveThreadDispatch(args: {
    world: WorldModel;
    owner: IREntity;
    npc: IFEntity;
    intent: ConversationIntent;
    ctx: DialogueSelectionContext;
    memory: ConversationMemoryAccess;
  }): DialogueSelectionResult | undefined {
    const { world, owner, npc, intent, ctx, memory } = args;
    const threads = owner.conversations ?? [];
    if (threads.length === 0 || intent.type === 'say') return undefined;
    if (ctx.scene?.openExchange) return undefined;
    const actorId = ctx.speakerId;
    const evalFor = this.threadEval(world, owner.id, actorId);

    const active = activeThreadFor(world, npc.id, actorId);
    if (active) {
      const thread = threads.find((t) => t.name === active.threadKey);
      if (!thread) return undefined;
      const onThread = intent.type === 'talk-to' || this.matchesThreadFilter(thread, intent, world);
      if (onThread) {
        return this.serveThreadAdvance({
          world, owner, npc, actorId, memory, threads, thread,
          allowHeldReserve: intent.type !== 'talk-to',
        });
      }
      const strength = thread.strength ?? 'passive';
      if (strength === 'blocking') {
        const cursor = active.state.beatCursor;
        const body = thread.onRefusing ?? thread.beats[Math.max(0, cursor - 1)].body;
        const occurrenceKey = thread.onRefusing
          ? `${CHORD_OCCURRENCE_PREFIX}thread.${owner.id}.${thread.name}.refusing`
          : `${CHORD_OCCURRENCE_PREFIX}thread.${owner.id}.${thread.name}.beat.${Math.max(0, cursor - 1)}`;
        const res = this.core.dialogue.serveConversationBody({
          world, owner, npc, actorId, scene: ctx.scene, memory, body, occurrenceKey, closesExchange: false,
        });
        return {
          ...res,
          authorEvents: [
            ...(res.authorEvents ?? []),
            this.core.rawEvent('character.thread.refused', { ownerId: npc.id, threadKey: thread.name }),
          ],
        };
      }
      if (
        strength === 'assertive' &&
        thread.onParting &&
        this.hasOtherThreadTarget(world, owner, threads, intent, npc.id, actorId, thread.name)
      ) {
        const res = this.core.dialogue.serveConversationBody({
          world, owner, npc, actorId, scene: ctx.scene, memory,
          body: thread.onParting,
          occurrenceKey: `${CHORD_OCCURRENCE_PREFIX}thread.${owner.id}.${thread.name}.parting`,
          closesExchange: false,
        });
        const parkWire = ctx.scene ? parkThread(world, ctx.scene.id, npc.id, actorId, thread.name) : [];
        if (ctx.scene) stampThreadContinuability(world, ctx.scene.id, undefined);
        return { ...res, wireEvents: [...(res.wireEvents ?? []), ...parkWire] };
      }
      return undefined; // passive-style transition: the topic arm parks as it serves
    }

    if (intent.type === 'talk-to') return undefined;
    for (const thread of threads) {
      if (!this.matchesThreadFilter(thread, intent, world)) continue;
      const state = threadStateFor(world, npc.id, actorId, thread.name);
      if (state?.status === 'parked') {
        const ensured = this.ensureThreadScene(world, npc.id, actorId);
        if (!ensured) return undefined;
        // An `on resuming` that ran and was held has only its words left. The
        // player has taken the thread up, so it is over whatever it says.
        const pending = this.waitingLine(world, npc.id, actorId, thread.name);
        const held = pending && this.isResumingLine(world, owner.id, thread, pending) ? pending : undefined;
        const heldChoice = held && this.chooseForPlayer(world, npc.id, held);
        if (held && heldChoice) {
          const given = this.giveWaiting(world, npc, held, heldChoice, actorId);
          return { ...given, wireEvents: [...ensured.wire, ...(given.wireEvents ?? [])] };
        }
        if (held) (npc.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait).dropLine(held.source);
        const resumeWire = resumeThread(world, ensured.scene.id, npc.id, actorId, thread.name);
        if (thread.onResuming && !held) {
          // The resume is this turn's thread move: she has spoken to the
          // player, so the next beat waits — never `on resuming` and the
          // beat bunched into one turn.
          const res = this.core.dialogue.serveConversationBody({
            world, owner, npc, actorId, scene: ensured.scene, memory,
            body: thread.onResuming,
            occurrenceKey: `${CHORD_OCCURRENCE_PREFIX}thread.${owner.id}.${thread.name}.resuming`,
            closesExchange: false,
          });
          stampThreadContinuability(
            world,
            ensured.scene.id,
            threadContinuabilityFor(world, ensured.scene.id, npc.id, actorId, threads, evalFor),
          );
          return { ...res, wireEvents: [...ensured.wire, ...resumeWire, ...(res.wireEvents ?? [])] };
        }
        const res = this.serveThreadAdvance({
          world, owner, npc, actorId, memory, threads, thread, allowHeldReserve: true,
        });
        return res
          ? { ...res, wireEvents: [...resumeWire, ...(res.wireEvents ?? [])] }
          : { handled: true, wireEvents: [...ensured.wire, ...resumeWire] };
      }
      if (state === undefined && this.canServeBeat(world, npc.id, actorId, thread, 0, evalFor)) {
        const ensured = this.ensureThreadScene(world, npc.id, actorId);
        if (!ensured) return undefined;
        const openWire = openThread(world, ensured.scene.id, npc.id, actorId, thread.name);
        const res = this.serveThreadAdvance({
          world, owner, npc, actorId, memory, threads, thread, allowHeldReserve: true,
        });
        return res
          ? { ...res, wireEvents: [...openWire, ...(res.wireEvents ?? [])] }
          : { handled: true, wireEvents: [...ensured.wire, ...openWire] };
      }
      // Concluded (or not yet ready): the thread stands down for this
      // filter; a later declaration may still claim it.
    }
    return undefined;
  }

  /**
   * The PURE thread probe backing `threadClaims` (D14): mirrors
   * `serveThreadDispatch`'s decisions without mutating, so a gripped
   * firing skips the topic arm exactly when the thread will serve.
   */
  probeThreadClaims(npc: IFEntity, intent: ConversationIntent, ctx: DialogueSelectionContext): boolean {
    const owner = this.core.dialogue.irOwnerOf(npc.id);
    const threads = owner?.conversations ?? [];
    if (!owner) return false;
    const world = ctx.world;
    const actorId = ctx.speakerId;
    // Nothing has changed yet, so this is where the command is decided.
    if ((intent.type === 'ask' || intent.type === 'tell') &&
      this.core.onClauses.decideEveryQuestion(owner, intent.type === 'ask' ? 'asking' : 'telling', world, actorId, topicKeyOf(intent))) return false;
    if (threads.length === 0 || intent.type === 'say') return false;
    if (ctx.scene?.openExchange) return false;
    const evalFor = this.threadEval(world, owner.id, actorId);

    const active = activeThreadFor(world, npc.id, actorId);
    if (active) {
      const thread = threads.find((t) => t.name === active.threadKey);
      if (!thread) return false;
      const beatReady = this.canServeBeat(world, npc.id, actorId, thread, active.state.beatCursor, evalFor);
      if (intent.type === 'talk-to') return beatReady;
      // An advance, or a re-serve of the current beat while the next one's gate is shut.
      if (this.matchesThreadFilter(thread, intent, world)) return beatReady || active.state.beatCursor > 0;
      const strength = thread.strength ?? 'passive';
      if (strength === 'blocking') return true;
      return (
        strength === 'assertive' &&
        thread.onParting !== undefined &&
        this.hasOtherThreadTarget(world, owner, threads, intent, npc.id, actorId, thread.name)
      );
    }

    if (intent.type === 'talk-to') return false;
    for (const thread of threads) {
      if (!this.matchesThreadFilter(thread, intent, world)) continue;
      const state = threadStateFor(world, npc.id, actorId, thread.name);
      if (state?.status === 'parked') return this.canShareThreadScene(world, npc.id, actorId);
      if (state === undefined && this.canServeBeat(world, npc.id, actorId, thread, 0, evalFor)) {
        return this.canShareThreadScene(world, npc.id, actorId);
      }
    }
    return false;
  }

  /** The line of a thread's part that has run and waits to be said (ADR-421 D4), if any. */
  private waitingLine(world: WorldModel, ownerId: string, partnerId: string, threadKey: string): PendingLine | undefined {
    const trait = world.getEntity(ownerId)?.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait | undefined;
    return trait?.pendingLineFrom({ kind: 'thread', threadKey, partnerId });
  }

  /** What names one part of a thread: its runs are counted, and its waiting line's list is known, by this. */
  private partKey(ownerId: string, thread: IRConversation, part: 'resuming' | 'conclusion' | number): string {
    return `thread.${ownerId}.${thread.name}.${typeof part === 'number' ? `beat.${part}` : part}`;
  }

  /** Whether a line is the thread's `on resuming`, and not a beat's. Only a thread that is set aside has one to say. */
  private isResumingLine(world: WorldModel, ownerId: string, thread: IRConversation, line: PendingLine): boolean {
    const { say, source } = line;
    if (!thread.onResuming || source.kind !== 'thread') return false;
    if (threadStateFor(world, ownerId, source.partnerId, thread.name)?.status !== 'parked') return false;
    if (say.kind === 'list') return say.listId === this.partKey(ownerId, thread, 'resuming');
    const owner = this.core.dialogue.irOwnerOf(ownerId);
    const bodies = owner && line.deflection
      ? this.core.dialogue.bodiesToward(world, owner, thread.onResuming, line.deflection.topic, line.deflection.partnerId)
      : [thread.onResuming];
    return (bodies ?? []).some((body) =>
      this.collectPhraseStatements(body).some((s) => isPhraseKeyOf(s.phraseKey, say.messageId, ownerId)));
  }

  /** The beat a thread is on, or its conclusion past the last one. */
  private beatAt(thread: IRConversation, cursor: number): { part: 'conclusion' | number; body: IRStatement[] } {
    return cursor < thread.beats.length
      ? { part: cursor, body: thread.beats[cursor].body }
      : { part: 'conclusion', body: thread.conclusion };
  }

  /** Whether a thread's owner has spoken during the player's command, and so says nothing more this turn (ADR-421 D1). */
  private hasSpokenThisTurn(world: WorldModel, ownerId: string): boolean {
    const trait = world.getEntity(ownerId)?.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait | undefined;
    return trait?.saidDuringCommand !== undefined;
  }

  /** A thread by its key, among its owner's. */
  private threadOf(ownerId: string, threadKey: string): IRConversation | undefined {
    return this.core.dialogue.irOwnerOf(ownerId)?.conversations?.find((t) => t.name === threadKey);
  }

  /**
   * The statements of the part a thread's line came from: its `on resuming`,
   * or the beat the thread is still on.
   *
   * @param world - The live world
   * @param ownerId - The thread's owner
   * @param line - The line
   * @returns The part's body, or undefined when there is no such thread
   */
  partOfLine(world: WorldModel, ownerId: string, line: PendingLine): IRStatement[] | undefined {
    const { source } = line;
    const thread = source.kind === 'thread' ? this.threadOf(ownerId, source.threadKey) : undefined;
    if (!thread || source.kind !== 'thread') return undefined;
    if (this.isResumingLine(world, ownerId, thread, line)) return thread.onResuming;
    return this.beatAt(thread, threadStateFor(world, ownerId, source.partnerId, thread.name)?.beatCursor ?? 0).body;
  }

  /**
   * Whether a waiting line's thread can go on, on its owner's own turn or as
   * the player asks its owner for the line (ADR-421 D4). A thread set aside goes on by its own `opens when`, and says
   * its `on resuming` before a beat that was held; a thread that never opened
   * goes on unless another of the pair's is running.
   *
   * @param world - The live world
   * @param ownerId - The thread's owner
   * @param line - The waiting line
   * @returns True when the line can be said now
   */
  canGoOn(world: WorldModel, ownerId: string, line: PendingLine): boolean {
    const { source } = line;
    if (source.kind !== 'thread') return false;
    const { threadKey, partnerId } = source;
    const thread = this.threadOf(ownerId, threadKey);
    if (!thread || this.hasSpokenThisTurn(world, ownerId)) return false;

    const status = threadStateFor(world, ownerId, partnerId, threadKey)?.status;
    const running = activeThreadFor(world, ownerId, partnerId);
    if (status === 'concluded' || (running && running.threadKey !== threadKey)) return false;
    if (status !== 'parked') return true;
    if (!thread.opensWhen || !this.threadEval(world, ownerId, partnerId)(thread.opensWhen)) return false;
    return !thread.onResuming || this.isResumingLine(world, ownerId, thread, line);
  }

  /**
   * Whether the player can be given a thread's beat now: one that has run and
   * waits, when it has words that apply, or the next one, when its gate is
   * open.
   */
  private canServeBeat(
    world: WorldModel,
    ownerId: string,
    actorId: string,
    thread: IRConversation,
    cursor: number,
    evalFor: (condition: IRCondition) => boolean,
  ): boolean {
    const waiting = this.waitingLine(world, ownerId, actorId, thread.name);
    return waiting && !this.isResumingLine(world, ownerId, thread, waiting)
      ? this.chooseForPlayer(world, ownerId, waiting) !== undefined
      : this.threadBeatReady(thread, cursor, evalFor);
  }

  /**
   * The owner's ready thread move toward a partner (ADR-320 D14): the next
   * beat, an `opens when` open, or a resume. A part that has run and waits to
   * be said is not one, so it never runs twice; it goes on as its line does.
   * Someone who has spoken during the command has nothing more to run.
   */
  private threadMoveNow(world: WorldModel, owner: IREntity, partnerId: string): ThreadMove | undefined {
    if (this.hasSpokenThisTurn(world, owner.id)) return undefined;
    const evalFor = this.threadEval(world, owner.id, partnerId);
    const move = readyThreadMove(world, owner.id, partnerId, owner.conversations ?? [], evalFor);
    if (!move) return undefined;
    const waiting = this.waitingLine(world, owner.id, partnerId, move.thread.name);
    const saysResuming = move.kind === 'resume' && move.thread.onResuming !== undefined;
    if (waiting && !(saysResuming && !this.isResumingLine(world, owner.id, move.thread, waiting))) return undefined;
    if (move.kind === 'advance' || saysResuming) return move;
    // Open or resume only when the turn will say something: no lifecycle
    // churn for a beat whose own gate is shut.
    const cursor = threadStateFor(world, owner.id, partnerId, move.thread.name)?.beatCursor ?? 0;
    return this.threadBeatReady(move.thread, cursor, evalFor) ? move : undefined;
  }

  /**
   * The scene binding's thread RUNNER (ADR-320 D14, ADR-421 D4): the owner's
   * ready part runs, once, and its line comes back unsaid. The thread stays
   * where it is until `buildAdvanceThread` moves it.
   *
   * @param world - The live world
   * @returns The runner the binding calls
   */
  buildRunBeat(world: WorldModel): (ownerId: string, partnerId: string, sceneId?: string) => InitiativeSeizure | undefined {
    return (ownerId, partnerId, sceneId) => {
      const owner = this.core.dialogue.irOwnerOf(ownerId);
      const move = owner && this.threadMoveNow(world, owner, partnerId);
      if (!owner || !move) return undefined;
      const { thread } = move;
      // A thread has one line waiting at most. A held beat keeps its place,
      // and an interrupted `on resuming` is tried again on a later turn.
      if (sceneId === undefined && this.waitingLine(world, ownerId, partnerId, thread.name)) return undefined;
      const cursor = threadStateFor(world, ownerId, partnerId, thread.name)?.beatCursor ?? 0;
      const { part, body } = move.kind === 'resume' && thread.onResuming
        ? { part: 'resuming' as const, body: thread.onResuming }
        : this.beatAt(thread, cursor);
      // The subject is stamped before the beat's conditions are read, so `the
      // subject changes` holds in the beat that changes it.
      if (sceneId !== undefined && part !== 'resuming') this.stampThreadTopic(world, thread, ownerId, partnerId);
      const key = this.partKey(ownerId, thread, part);
      const ran = this.core.dialogue.runSpokenBody(world, owner, body, `${CHORD_OCCURRENCE_PREFIX}${key}`, partnerId);
      return this.core.dialogue.seizureOf(world, owner, ran, { kind: 'thread', threadKey: thread.name, partnerId }, key, thread.priority);
    };
  }

  /**
   * Move a thread past the part that has run (ADR-421 D4): opened or resumed
   * as needed, then on to its next beat, or concluded. `on resuming` is a part
   * of its own, and leaves the beat for the next turn. The beat's gate was
   * read when it ran, and is not read again.
   *
   * @param world - The live world
   * @returns The mover the binding calls
   */
  buildAdvanceThread(
    world: WorldModel,
  ): (source: Extract<PendingLineSource, { kind: 'thread' }>, ownerId: string, sceneId: string) => ISemanticEvent[] {
    return ({ threadKey, partnerId }, ownerId, sceneId) => {
      const threads = this.core.dialogue.irOwnerOf(ownerId)?.conversations ?? [];
      const thread = threads.find((t) => t.name === threadKey);
      if (!thread) return [];
      const state = threadStateFor(world, ownerId, partnerId, threadKey);
      const wire: SceneWireEvent[] = [];
      if (!state) wire.push(...openThread(world, sceneId, ownerId, partnerId, threadKey));
      if (state?.status === 'parked') wire.push(...resumeThread(world, sceneId, ownerId, partnerId, threadKey));

      let concluded = false;
      if (!(wire.length > 0 && state && thread.onResuming)) {
        const advance = advanceThreadBeat(world, sceneId, ownerId, partnerId, thread, () => true, createTraitMemoryAccess(world));
        this.stampThreadTopic(world, thread, ownerId, partnerId);
        concluded = advance?.kind === 'conclusion';
        wire.push(...(advance?.wireEvents ?? []));
      }
      stampThreadContinuability(
        world,
        sceneId,
        concluded ? undefined : threadContinuabilityFor(world, sceneId, ownerId, partnerId, threads, this.threadEval(world, ownerId, partnerId)),
      );
      return this.wireToEvents(world, wire);
    };
  }

  /** Make a thread's `about` topic the subject of the pair's conversation. */
  private stampThreadTopic(world: WorldModel, thread: IRConversation, ownerId: string, partnerId: string): void {
    if (thread.filter) this.core.dialogue.stampSceneThread(world, ownerId, partnerId, this.core.dialogue.canonicalTopic(thread.filter));
  }

  /**
   * Scene wire → semantic events (ADR-320 D12): every kind as
   * `character.scene.<kind>` (structured data, never prose), plus — for a
   * `thread-parting` (D10a, 2026-09-02) — the `character.thread.parting`
   * event the prose pipeline renders by its messageId, the same event the
   * dispatch path has always emitted for a same-pair park.
   *
   * @param world - The live world; a line's event names its speaker and room
   * @param wire - The wire events
   * @returns The semantic events, in order
   */
  private wireToEvents(world: WorldModel, wire: SceneWireEvent[]): ISemanticEvent[] {
    const events: ISemanticEvent[] = [];
    for (const w of wire) {
      const event = this.core.rawEvent(`character.scene.${w.kind}`, { ...w });
      events.push({ ...event, entities: spokenLineEntities(world, w) ?? event.entities });
      if (w.kind === 'thread-parting') {
        events.push(
          this.core.rawEvent('character.thread.parting', {
            sceneId: w.sceneId,
            ownerId: w.ownerId,
            partnerId: w.partnerId,
            threadKey: w.threadKey,
            messageId: w.messageId,
            params: w.params,
          }),
        );
      }
    }
    return events;
  }

  /**
   * The declared strength of one thread (ADR-320 D10a): what the binding
   * folds into a scene's grip so an interjection meets the thread's own
   * word — `define conversation …, blocking` holds.
   *
   * @returns The reader the binding calls
   */
  buildThreadStrength(): (ownerId: string, partnerId: string, threadKey: string) => SceneStrength | undefined {
    return (ownerId, _partnerId, threadKey) =>
      this.core.dialogue.irOwnerOf(ownerId)?.conversations?.find((t) => t.name === threadKey)?.strength ?? undefined;
  }

  /**
   * The parting-line deliverer (ADR-320 D10a): executes the parked
   * thread's authored `on parting` body under the delivery rules
   * (occurrence key, pin filter, first phrase spoken, surplus to the
   * author channel) and hands back the spoken line. Consulted by every
   * park-on-close path through the binding, and by the dispatch path's
   * same-pair park. The body's non-phrase events ride `events`; the
   * close paths, whose result is wire, carry the line alone.
   *
   * @param world - The live world
   * @returns The deliverer the binding calls
   */
  buildPartingLine(
    world: WorldModel,
  ): (
    ownerId: string,
    partnerId: string,
    threadKey: string,
  ) => { messageId: string; params: Record<string, unknown>; events: ISemanticEvent[] } | undefined {
    return (ownerId, partnerId, threadKey) => {
      const owner = this.core.dialogue.irOwnerOf(ownerId);
      const thread = owner?.conversations?.find((t) => t.name === threadKey);
      if (!owner || !thread?.onParting) return undefined;
      const { events, pick } = this.core.dialogue.runSpokenBody(
        world,
        owner,
        thread.onParting.filter((st) => st.kind !== 'then-open' && st.kind !== 'deflect' && st.kind !== 'leave'),
        `${CHORD_OCCURRENCE_PREFIX}thread.${owner.id}.${thread.name}.parting`,
        partnerId,
      );
      if (!pick) return undefined;
      const claims = this.core.dialogue.recordClaimsOf(world, ownerId, partnerId, pick.messageId);
      return { messageId: pick.messageId, params: pick.params ?? {}, events: [...events, ...claims] };
    };
  }

  /** The pure probe for `buildRunBeat`: the thread's priority when its owner has a part to run now. */
  buildThreadTurnReady(world: WorldModel): (ownerId: string, partnerId: string) => PendingLine['priority'] | undefined {
    return (ownerId, partnerId) => {
      const owner = this.core.dialogue.irOwnerOf(ownerId);
      const move = owner && this.threadMoveNow(world, owner, partnerId);
      return move ? priorityOf(move.thread.priority) : undefined;
    };
  }

  /**
   * Deflect chains for a delivered table row (ADR-320 D8; Phase 7): each
   * applying `deflect to` serves the owner's own target row — its plain
   * body execs LIVE here in the report phase (the selector-path precedent:
   * dialogue mutations run at report time) under the target's own
   * occurrence key, so `first time` ordinals agree across paths. Chains
   * recurse, depth-guarded against rogue-IR cycles.
   *
   * @returns Report events the deflection produced, in order
   */
  private execTopicDeflects(
    entity: IREntity,
    rowParts: RowParts[],
    rowIndex: number,
    world: WorldModel,
    actorId: string,
    questions: QuestionStatement[],
    depth: number = 0,
  ): ISemanticEvent[] {
    if (depth > 8) {
      throw new LoadError(`Deflect chain on \`${entity.id}\` exceeds depth 8 — a deflect cycle in rogue IR.`);
    }
    const rows = entity.topics ?? [];
    const events: ISemanticEvent[] = [];
    for (const stmt of rowParts[rowIndex].convo) {
      if (stmt.kind !== 'deflect') continue;
      const from = rows[rowIndex]?.filter;
      const frame = {
        conversationPartnerId: actorId,
        ...(from ? { conversationTopic: this.core.dialogue.canonicalTopic(from) } : {}),
      };
      const when = (stmt as IRStatement & { stmtWhen?: IRCondition | null }).stmtWhen;
      if (when && !this.core.evaluator.evalCondition(when, { world, it: entity.id, ...frame })) continue;
      const index = this.core.dialogue.deflectedRow(entity, stmt, world, actorId);
      if (index === undefined) continue;
      const key = `${CHORD_OCCURRENCE_PREFIX}topic.${entity.id}.${index}`;
      const occurrence = ((world.getStateValue(key) as number | undefined) ?? 0) + 1;
      world.setStateValue(key, occurrence);
      events.push(
        ...this.core.statements.execStatements(
          rowParts[index].plain,
          {
            world,
            it: entity.id,
            occurrence,
            questions,
            conversationPartnerId: actorId,
            conversationTopic: this.core.dialogue.canonicalTopic(rows[index].filter),
          },
          'all',
        ),
        ...this.execTopicDeflects(entity, rowParts, index, world, actorId, questions, depth + 1),
      );
    }
    return events;
  }

  /**
   * The questions a table row asked, and its `leave`, after it is delivered
   * (ADR-320 D4/D8; Phase 7): directives apply through the world's
   * registered scene runtime against the pair's live scene — opened by
   * `runConversationScene` before the interceptor's postReport runs. An
   * illegal exit drops the close (the delivered response stands, the
   * Phase 6 stdlib semantic) and rides `exit_refused` on the author
   * channel; a legal exit speaks the owner's `on leaving` row alongside.
   *
   * @returns Emit effects for everything that happened, in order
   */
  private applyTopicSceneStatements(
    entity: IREntity,
    { convo }: RowParts,
    questions: readonly QuestionStatement[],
    frame: Pick<ExecContext, 'conversationPartnerId' | 'conversationTopic'>,
    world: WorldModel,
    actorId: string,
  ): ISemanticEvent[] {
    const npcWorldId = entity.id;
    const runtime = world.getSceneRuntime();
    if (!runtime) return [];
    const scene = sceneWith(world, npcWorldId);
    if (!scene || !scene.participantIds.includes(actorId)) return [];

    const events: ISemanticEvent[] = [];
    const wire: SceneWireEvent[] = [];
    for (const question of questions) {
      const exchange = this.core.dialogue.exchangeStateOf(world, entity, npcWorldId, question);
      wire.push(...runtime.applyDirectives(scene.id, [{ kind: 'open-exchange', exchange }]));
      events.push(this.core.rawEvent('character.exchange.opened', { exchangeId: exchange.exchangeId, word: question.word }));
    }
    for (const stmt of convo) {
      if (stmt.kind === 'deflect') continue; // execTopicDeflects handled it
      const when = (stmt as IRStatement & { stmtWhen?: IRCondition | null }).stmtWhen;
      if (when && !this.core.evaluator.evalCondition(when, { world, it: entity.id, ...frame })) continue;
      if (stmt.kind === 'leave') {
        const room = world.getContainingRoom(npcWorldId)?.id ?? world.getLocation(npcWorldId);
        if (!room || !hasTraversableExit(world, room)) {
          events.push(this.core.rawEvent('character.scene.exit_refused', { sceneId: scene.id, leaverId: npcWorldId }));
          continue;
        }
        const leaving = this.core.dialogue.leavingRow(entity, world, actorId);
        if (leaving) {
          events.push(...this.core.statements.execStatements(leaving.body, { world, it: entity.id, ...frame }, 'all'));
        }
        wire.push(
          ...runtime.applyDirectives(scene.id, [
            { kind: 'close-scene', boundary: 'exit', leaverId: npcWorldId },
          ]),
        );
      }
    }
    events.push(...this.wireToEvents(world, wire));
    return events;
  }

  /**
   * Phrase statements of a row body, top-level and inside every block it holds.
   *
   * @param body the row's statements
   * @returns every phrase statement, in order
   */
  collectPhraseStatements(body: IRStatement[]): Array<Extract<IRStatement, { kind: 'phrase' }>> {
    const out: Array<Extract<IRStatement, { kind: 'phrase' }>> = [];
    for (const stmt of body) {
      if (stmt.kind === 'phrase') out.push(stmt);
      else if (stmt.kind === 'select-strategy') {
        for (const alt of stmt.alternatives) out.push(...this.collectPhraseStatements(alt));
      } else if (stmt.kind === 'select-on') {
        for (const arm of stmt.arms) out.push(...this.collectPhraseStatements(arm.body));
      } else if (stmt.kind === 'ordinal' || stmt.kind === 'each') {
        out.push(...this.collectPhraseStatements(stmt.body));
      }
    }
    return out;
  }

  /**
   * Runtime dispatch for one topic-table owner (ADR-239 D4/D5): normalized
   * whole-topic lookup against the declared rows — entity tier first (the
   * platform's quiet `topicEntityId` resolution), then free-text tier
   * (primary or declared alias; the SAME normalizeTopic the analyzer's
   * overlap gates used — one implementation, imported from chord). A hit
   * runs the matched ROW's body exactly like a one-clause `on` firing
   * (its first phrase OVERRIDES the primary message; the catch-all never
   * runs — suppression, not append). A miss falls to the owner's
   * catch-all clause when one is declared; with none, `{}` leaves the
   * action's unconditional unknown_topic/not_interested default standing.
   * The asked topic reaches `data` via the lifecycle seedData hook.
   *
   * Character-model owners (ADR-310/318 Phase 6) add three consultations:
   * the confided-reveal arbitration gate (a refuse/evade verdict
   * suppresses the row — the action's default reply stands as the
   * evasion), the lie-ledger pin (a pinned claim forces the matching
   * line and filters contradicting ones), and the mint rule on every
   * delivered claims-tagged phrase. All three live HERE — the topic
   * table is Chord's one dialogue path; the selector socket stays the
   * TS-API surface.
   */
  buildTopicArm(entity: IREntity, catchAll: ActionInterceptor | undefined, afterwards: ActionInterceptor | undefined, gerund: string): ActionInterceptor {
    if (gerund === 'consulting') return this.buildRowArm(entity, catchAll, gerund);
    // ADR-423 change 29: a clause about every question is asked before the
    // rows, and a clause that comes after runs after whatever answered.
    const runtime = this;
    const act = gerund === 'telling' ? 'telling' : 'asking';
    const rowArm = this.buildRowArm(entity, undefined, gerund);
    /** What answers, decided before anything changes and kept for the command. */
    const answeredBy = (target: IFEntity, world: WorldModel, actorId: string, data: InterceptorSharedData): 'clause' | 'elsewhere' | 'row' => {
      const kept = data.chordAnsweredBy as 'clause' | 'elsewhere' | 'row' | undefined;
      if (kept) return kept;
      const intent = intentOf(act, data);
      const every = runtime.core.onClauses.decideEveryQuestion(entity, act, world, actorId, topicKeyOf(intent));
      const scene = sceneWith(world, entity.id);
      const tale = () => target.has(TraitType.CHARACTER_MODEL) && runtime.core.evaluator.withDrawsPutBack(world, () =>
        runtime.probeThreadClaims(target, intent, { world, speakerId: actorId, ...(scene?.participantIds.includes(actorId) ? { scene } : {}) }));
      const by = every === 'own' ? 'clause' : every === 'trait' || tale() ? 'elsewhere' : 'row';
      data.chordAnsweredBy = by;
      return by;
    };
    return {
      preValidate(target, world, actorId, data) {
        // The answer to an open question is none of this arm's.
        if (runtime.core.dialogue.answersOpenQuestion(entity, intentOf(act, data), world, actorId)) return null;
        const by = answeredBy(target, world, actorId, data);
        if (by === 'clause') return catchAll?.preValidate?.(target, world, actorId, data) ?? null;
        return by === 'row' ? rowArm.preValidate?.(target, world, actorId, data) ?? null : null;
      },
      postValidate(target, world, actorId, data) {
        const by = answeredBy(target, world, actorId, data);
        if (by === 'clause') return catchAll?.postValidate?.(target, world, actorId, data) ?? null;
        const veto = by === 'row' ? rowArm.postValidate?.(target, world, actorId, data) : null;
        return veto ?? afterwards?.postValidate?.(target, world, actorId, data) ?? null;
      },
      postExecute(target, world, actorId, data) {
        const by = answeredBy(target, world, actorId, data);
        if (by === 'clause') return catchAll?.postExecute?.(target, world, actorId, data);
        if (by === 'row') rowArm.postExecute?.(target, world, actorId, data);
        afterwards?.postExecute?.(target, world, actorId, data);
      },
      postReport(target, world, actorId, data) {
        const by = answeredBy(target, world, actorId, data);
        if (by === 'clause') {
          runtime.markTalking(entity, world, actorId);
          return catchAll?.postReport?.(target, world, actorId, data) ?? {};
        }
        const answer = by === 'row' ? rowArm.postReport?.(target, world, actorId, data) ?? {} : {};
        const after = afterwards?.postReport?.(target, world, actorId, data) ?? {};
        const emit = [...(answer.emit ?? []), ...(after.emit ?? [])];
        return { ...answer, ...(emit.length ? { emit } : {}) };
      },
    };
  }

  /** ASK and TELL to someone with a character model keep the two of them talking (ADR-310 D16). */
  private markTalking(owner: IREntity, world: WorldModel, actorId: string): void {
    const trait = world.getEntity(owner.id)?.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait | undefined;
    if (trait) markConversationTurn(trait, actorId, this.core.dialogueTurn(world), 'during-command');
  }

  /** Whether a clause about every question answers this one (ADR-423 change 29). */
  isEveryQuestion(owner: IREntity, intent: ConversationIntent, world: WorldModel, actorId: string): boolean {
    if (intent.type !== 'ask' && intent.type !== 'tell') return false;
    return this.core.onClauses.everyQuestionOf(owner, intent.type === 'ask' ? 'asking' : 'telling', world, actorId, topicKeyOf(intent)) !== undefined;
  }

  /** Whether the words a clause on asking or telling would answer are the answer to a question its person has open. */
  isAnswered(clause: Pick<IROnClause, 'action' | 'binding'>, target: IFEntity, world: WorldModel, actorId: string, data: InterceptorSharedData): boolean {
    if ((clause.action !== 'asking' && clause.action !== 'telling') || clause.binding === 'self') return false;
    const owner = this.core.dialogue.irOwnerOf(target.id);
    return owner !== undefined && this.core.dialogue.answersOpenQuestion(owner, intentOf(clause.action, data), world, actorId);
  }

  /**
   * A question a person asks in a clause of their own (ADR-423 change 23): it
   * is put to the player, and they begin to talk when they were not. A talk
   * that either is having with somebody else ends. Nothing is asked when the
   * player is somewhere else.
   *
   * @param question The statement
   * @param ctx The clause's context; `it` is the one who asks
   * @returns The events of the talk that began or ended, and of the question
   */
  askPlayer(question: QuestionStatement, { world, it }: ExecContext): ISemanticEvent[] {
    const runtime = world.getSceneRuntime();
    const owner = it === undefined ? undefined : this.core.dialogue.irOwnerOf(it);
    if (!runtime || !owner || !world.hasPlayerCharacter) return [];
    const player = world.playerCharacter.id;
    if (player === owner.id || !areInSameRoom(world, player, owner.id)) return [];
    const wire: SceneWireEvent[] = [];
    for (const id of [owner.id, player]) {
      const other = sceneWith(world, id);
      if (other && !(other.participantIds.includes(owner.id) && other.participantIds.includes(player))) {
        wire.push(...runtime.applyDirectives(other.id, [{ kind: 'close-scene', boundary: 'exit', leaverId: id }]));
      }
    }
    let scene = sceneWith(world, owner.id);
    if (!scene) {
      const opened = runtime.openScene([player, owner.id], { kind: 'address', openerId: owner.id });
      scene = opened.scene;
      wire.push(...opened.wireEvents);
    }
    const exchange = this.core.dialogue.exchangeStateOf(world, owner, owner.id, question);
    wire.push(...runtime.applyDirectives(scene.id, [{ kind: 'open-exchange', exchange }]));
    return [...this.wireToEvents(world, wire), this.core.rawEvent('character.exchange.opened', { exchangeId: exchange.exchangeId, word: question.word })];
  }

  /**
   * The rows themselves: the table, and for a person their `no answer:` behind
   * it, which answers what no row does and may do all a row does (ADR-423
   * change 27).
   */
  private buildRowArm(entity: IREntity, catchAll: ActionInterceptor | undefined, gerund: string): ActionInterceptor {
    const runtime = this;
    const rows: ArmRow[] = [...entity.topics, ...(entity.noAnswer && gerund !== 'consulting' ? [{ filter: null, body: entity.noAnswer.body }] : [])];

    // ADR-320 Phase 7: conversation statements (`then asks`, `deflect to`,
    // `leave`) are extracted from row bodies at build — the exec walker
    // loud-fails on them by design; postReport processes them once, after
    // the row delivers (the mutations/reports passes see `plain` only).
    const rowParts = rows.map((row) => {
      const plain: IRStatement[] = [];
      const convo: IRStatement[] = [];
      for (const stmt of row.body) {
        if (stmt.kind === 'deflect' || stmt.kind === 'leave') convo.push(stmt);
        else plain.push(stmt);
      }
      return { plain, convo };
    });

    // Seam-2 ruling (2026-08-16): a phrase line provably gated on the
    // owner's OWN `breaking` band is the in-conversation crack — its
    // delivery discharges (drains the curve; pins release per audience
    // via the claims path, seam 3). The gate IS the marker. Computed once
    // per row at build; keyed by phrase key = the delivered messageId.
    const dischargeKeys: Set<string>[] = rows.map((row) => {
      const keys = new Set<string>();
      const walk = (stmts: IRStatement[]): void => {
        for (const s of stmts) {
          if (s.kind === 'phrase' && s.stmtWhen && conditionRequiresSelfBreaking(s.stmtWhen, entity.id)) {
            keys.add(s.phraseKey);
          } else if (s.kind === 'ordinal' || s.kind === 'each') {
            walk(s.body);
          } else if (s.kind === 'select-on') {
            for (const arm of s.arms) walk(arm.body);
          } else if (s.kind === 'select-strategy') {
            for (const alt of s.alternatives) walk(alt);
          }
        }
      };
      walk(row.body);
      return keys;
    });

    /** Decided once per firing; memoized on the consultation's sharedData. */
    const rowIndexFor = (world: WorldModel, actorId: string, data: InterceptorSharedData): number => {
      if (typeof data.chordTopicRow === 'number') return data.chordTopicRow;
      const index = runtime.core.dialogue.decideTopicRow(
        entity,
        {
          ...(gerund === 'asking' ? { type: 'ask' as const } : gerund === 'telling' ? { type: 'tell' as const } : {}),
          ...(typeof data.topic === 'string' ? { text: data.topic } : {}),
          ...(typeof data.topicEntityId === 'string' ? { topicEntityId: data.topicEntityId } : {}),
        },
        world,
        actorId,
      );
      data.chordTopicRow = index < 0 && rows.length > entity.topics.length ? entity.topics.length : index;
      return data.chordTopicRow as number;
    };
    // One occurrence namespace per ROW, shared across ask and tell (D1 —
    // one table serves both): a row-body `first time` ordinal counts
    // deliveries of that response, however it was reached.
    const occurrenceKeyOf = (rowIndex: number) => rowIndex < entity.topics.length
      ? `${CHORD_OCCURRENCE_PREFIX}topic.${entity.id}.${rowIndex}`
      : `${CHORD_OCCURRENCE_PREFIX}no-answer.${entity.id}`;

    /** The owner's character-model trait, when it carries one (ADR-310 D7: none → no consultation). */
    const speakerOf = (world: WorldModel): { worldId: string; trait: CharacterModelTrait } | null => {
      const worldId = entity.id;
      const trait = world.getEntity(worldId)?.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait | undefined;
      return trait ? { worldId, trait } : null;
    };

    /** The row's canonical topic candidates for held-knowledge lookups. */
    const topicCandidatesOf = ({ filter }: ArmRow): string[] => (filter ? runtime.core.dialogue.topicCandidates(filter) : []);

    /** The conversation frame the row's conditions evaluate under (ADR-320 Phase 7). */
    const frameOf = (row: ArmRow, actorId: string, world: WorldModel, data: InterceptorSharedData): Pick<ExecContext, 'conversationPartnerId' | 'conversationTopic'> => ({
      conversationPartnerId: actorId,
      // `no answer:` is about what the player named.
      conversationTopic: topicCandidatesOf(row)[0] ?? runtime.core.dialogue.askedTopicKey(entity, intentOf(gerund === 'telling' ? 'telling' : 'asking', data), world),
    });

    interface CharacterGate {
      suppress: boolean;
      confidedTopic?: string;
      authorEvents: ISemanticEvent[];
    }

    /**
     * The confided-reveal arbitration gate (ADR-318 — Phase 6). Runs AT
     * MOST once per firing (memoized on the consultation's sharedData —
     * the arbitration deposits conscience pressure, so re-running it
     * would double-charge). Null = ungated: no character model, no row,
     * or the topic is not held confided.
     */
    const characterGate = (world: WorldModel, actorId: string, data: InterceptorSharedData): CharacterGate | null => {
      if ('chordCharacterGate' in data) return data.chordCharacterGate as CharacterGate | null;
      const compute = (): CharacterGate | null => {
        const row = rows[rowIndexFor(world, actorId, data)];
        if (!row) return null;
        const speaker = speakerOf(world);
        if (!speaker) return null;
        const confidedTopic = topicCandidatesOf(row).find((t) => speaker.trait.getFact(t)?.confided);
        if (confidedTopic === undefined) return null;
        const story = runtime.core.host.characterStoryData?.();
        const states = entity.stateGroups.map((group) => world.getStateValue(stateGroupKey(entity.id, group.name))).filter((state): state is string => typeof state === 'string');
        const room = world.getLocation(speaker.worldId);
        const audiencePresent = room
          ? world.getContents(room).filter((e) => e.has(TraitType.ACTOR) && e.id !== speaker.worldId).map((e) => e.id)
          : [];
        const arb = arbitrateConfidedReveal({
          trait: speaker.trait,
          npcId: speaker.worldId,
          feelings: FeelingBehavior.of(world.getEntity(speaker.worldId)!, world),
          askerId: actorId,
          topic: confidedTopic,
          audiencePresent,
          ...(states.length > 0 ? { activeStates: states } : {}),
          ...(story?.temperamentDefs ? { temperamentDefs: story.temperamentDefs } : {}),
          ...(story ? { isKindMember: story.isKindMember } : {}),
        });
        if (!arb) return null;
        return { suppress: !arb.reveal, confidedTopic, authorEvents: arb.authorEvents };
      };
      const gate = compute();
      data.chordCharacterGate = gate;
      return gate;
    };

    /** Run the changes of the row that answers. */
    const runRow = (target: IFEntity, world: WorldModel, actorId: string, data: InterceptorSharedData, reporting: boolean): void => {
      const index = rowIndexFor(world, actorId, data);
      const row = rows[index];
      if (!row) {
        catchAll?.postExecute?.(target, world, actorId, data);
        return;
      }
      // `no answer:` follows a greeting, which is said as the command is
      // reported, so what it changes waits until then.
      if (!row.filter && !reporting) return;
      if (characterGate(world, actorId, data)?.suppress) return;
      const ctx = { ...runtime.core.onClauses.restoreCtx(world, entity.id, runtime.core.onClauses.clauseBag(data, `topic.${entity.id}`), 'mutations'), ...frameOf(row, actorId, world, data) };
      runtime.core.statements.execStatements(rowParts[index].plain, ctx, 'mutations');
    };

    return {
      preValidate(target: IFEntity, world: WorldModel, actorId: string, data: InterceptorSharedData): InterceptorResult | null {
        const index = rowIndexFor(world, actorId, data);
        const row = rows[index];
        if (!row) return catchAll?.preValidate?.(target, world, actorId, data) ?? null;
        const ctx: ExecContext = { world, it: entity.id, ...frameOf(row, actorId, world, data) };
        const refusal = runtime.core.statements.findRefusal(rowParts[index].plain, ctx);
        if (!refusal) return null;
        // A refusal is the row's answer, and counts as a clause's does.
        // postValidate, which counts the rest, does not run after one.
        const key = occurrenceKeyOf(index);
        world.setStateValue(key, ((world.getStateValue(key) as number | undefined) ?? 0) + 1);
        return { valid: false, ...refusal };
      },

      postValidate(target: IFEntity, world: WorldModel, actorId: string, data: InterceptorSharedData): InterceptorResult | null {
        const index = rowIndexFor(world, actorId, data);
        const row = rows[index];
        if (!row) return catchAll?.postValidate?.(target, world, actorId, data) ?? null;
        // A refuse/evade reveal verdict suppresses the row entirely — no
        // occurrence consumed, no mutations, no phrase (the action's
        // default reply stands as the evasion).
        if (characterGate(world, actorId, data)?.suppress) return null;
        const bag = runtime.core.onClauses.clauseBag(data, `topic.${entity.id}`);
        const ctx: ExecContext = { world, it: entity.id, ...frameOf(row, actorId, world, data) };
        const key = occurrenceKeyOf(index);
        const occurrence = ((world.getStateValue(key) as number | undefined) ?? 0) + 1;
        world.setStateValue(key, occurrence);
        ctx.occurrence = occurrence;
        bag.occurrence = occurrence;
        // Thread stamp and ask count BEFORE the mutations pass decides
        // row conditions, so `the subject changes` and `asked once` hold
        // on the very firing they describe (ADR-320 Phase 7 design §5-§6).
        // `no answer:` is on no subject, so it moves nothing and ends nothing.
        if (row.filter) {
          const npcWorldId = entity.id;
          runtime.core.dialogue.stampSceneThread(world, npcWorldId, actorId, topicCandidatesOf(row)[0]);
          if (gerund === 'asking') {
            const memory = createTraitMemoryAccess(world);
            recordAsked(memory, npcWorldId, actorId, topicCandidatesOf(row)[0]);
            recordAsked(memory, actorId, npcWorldId, topicCandidatesOf(row)[0]);
          }
          // ADR-320 D14 transition (Phase 10.4): a table row serving while
          // the pair's thread is ACTIVE parks it — the passive path
          // (blocking and assertive-protest firings never reach the arm:
          // the thread probe gripped them). The authored `on parting`
          // body executes for its effects; its line rides the author
          // channel and the D12 wire utterance, never this reply (one
          // spoken line per firing — the delivery freeze).
          const parked = npcWorldId ? activeThreadFor(world, npcWorldId, actorId) : undefined;
          if (npcWorldId && parked) {
            // ADR-320 D10a (2026-09-02): the same-pair park renders its
            // `on parting` through the one shared deliverer every close
            // path uses; the body's own non-phrase events still ride.
            const scene = sceneWith(world, npcWorldId);
            const line = runtime.buildPartingLine(world)(npcWorldId, actorId, parked.threadKey);
            const parkWire = parkThread(world, scene?.id ?? '', npcWorldId, actorId, parked.threadKey);
            const partingWire: SceneWireEvent[] = line
              ? [{
                  kind: 'thread-parting',
                  sceneId: scene?.id ?? '',
                  ownerId: npcWorldId,
                  partnerId: actorId,
                  threadKey: parked.threadKey,
                  messageId: line.messageId,
                  params: line.params,
                }]
              : [];
            if (scene) stampThreadContinuability(world, scene.id, undefined);
            data.chordThreadPark = [...(line?.events ?? []), ...runtime.wireToEvents(world, [...parkWire, ...partingWire])];
          }
        }
        return null;
      },

      postExecute(target: IFEntity, world: WorldModel, actorId: string, data: InterceptorSharedData): void {
        runRow(target, world, actorId, data, false);
      },

      postReport(target: IFEntity, world: WorldModel, actorId: string, data: InterceptorSharedData): InterceptorReportResult {
        // Any ask/tell reaching a character-model owner is a conversation
        // in progress (ADR-310 D16) — evasions and row-misses included —
        // so the marker is stamped before the row is consulted.
        const modeledSpeaker = speakerOf(world);
        if (modeledSpeaker) markConversationTurn(modeledSpeaker.trait, actorId, runtime.core.dialogueTurn(world), 'during-command');

        const rowIndex = rowIndexFor(world, actorId, data);
        const row = rows[rowIndex];
        if (!row) return catchAll?.postReport?.(target, world, actorId, data) ?? {};
        const gate = characterGate(world, actorId, data);
        const speaker = speakerOf(world);
        const authorEmit: CapabilityEffect[] = (gate?.authorEvents ?? []).map(toEffect);
        if (gate?.suppress) {
          // The verdict's evasion IS the action's default reply — no
          // authored text is invented for it (ADR-310 D12), and the
          // arbitration rides the author channel.
          return authorEmit.length ? { emit: authorEmit } : {};
        }
        if (!row.filter) runRow(target, world, actorId, data, true);
        const questions: QuestionStatement[] = [];
        const ctx = { ...runtime.core.onClauses.restoreCtx(world, entity.id, runtime.core.onClauses.clauseBag(data, `topic.${entity.id}`), 'reports'), ...frameOf(row, actorId, world, data), questions };
        let reports = runtime.core.statements.execStatements(rowParts[rowIndex].plain, ctx, 'reports');

        // Conversation statements (ADR-320 Phase 7): a deflect serves the
        // owner's own target row IN PLACE of (or before) this row's own
        // phrases — processed here so its phrases join the override loop.
        reports = reports.concat(runtime.execTopicDeflects(entity, rowParts, rowIndex, world, actorId, questions));

        // The lie-ledger pin (ADR-318 D9 / contracts.md §4): a delivered
        // line may never contradict a claim pinned to this audience —
        // the shared filter rule, one semantics with the TS dialogue
        // extension. A row whose only passing line contradicts the pin
        // delivers nothing (the default reply is the deflection); the
        // maintained lie never evaporates below `breaking`, where the
        // pin stops gating and the truth can escape through the crack
        // (seam-4 ruling 2026-08-16).
        if (speaker) {
          reports = reports.filter((event) => {
            if (event.type !== 'chord.phrase') return true;
            const claims = runtime.core.topicTables.claimsFor(String((event.data as Record<string, unknown> | undefined)?.messageId));
            return pinAllowsClaim(speaker.trait, actorId, claims);
          });
        }

        const result: InterceptorReportResult = {};
        const emit: CapabilityEffect[] = [];
        // The D14 passive-park events staged in postValidate (parting
        // effects, wire utterance, thread-parked) join the emit stream.
        for (const event of (data.chordThreadPark as ISemanticEvent[] | undefined) ?? []) {
          emit.push(toEffect(event));
        }
        for (const event of reports) {
          const payload = (event.data ?? {}) as Record<string, unknown>;
          if (event.type === 'chord.phrase') {
            // A hit fully owns the response (D5) — override, never append.
            // Exclusivity is compiler-enforced (`analysis.phrase-overlap`,
            // D7 ruling 2026-08-16): at most the default and one matched
            // conditional line reach this loop, and the conditional line
            // wins. A surplus phrase (rogue IR that bypassed the compiler)
            // is dropped, never emitted as extra prose.
            if (!result.override) {
              result.override = {
                messageId: String(payload.messageId),
                params: (payload.params as Record<string, unknown>) ?? {},
              };
            } else if (!row.filter) {
              // The compiler does not ask the lines of `no answer:` to
              // exclude each other, so each that applies is said.
              emit.push(toEffect(event));
            }
          } else {
            emit.push(toEffect(event));
          }
        }

        if (speaker && result.override) {
          // A served row is an utterance in the pair's scene, colored by
          // the owner's manner like every other delivery (ADR-320 D5;
          // GH #710). The consulting action opened the scene before this
          // hook ran, and prints the beat ahead of the answer.
          const scene = sceneWith(world, speaker.worldId);
          if (scene?.participantIds.includes(actorId)) {
            const beat = selectMannerBeat(world, speaker.worldId, entity.manner ?? [], (mannerRow) =>
              runtime.core.evaluator.evalCondition(mannerRow.condition, { world, it: entity.id, ...frameOf(row, actorId, world, data) }),
            );
            const utterance: SceneWireEvent = {
              kind: 'utterance',
              sceneId: scene.id,
              speakerId: speaker.worldId,
              addresseeId: actorId,
              messageId: result.override.messageId,
              beats: beat ? [beat.beatKey] : [],
            };
            for (const event of runtime.wireToEvents(world, [utterance])) emit.push(toEffect(event));
          }

          // The mint rule (D9): a delivered claims-tagged line contradicting
          // the speaker's held belief mints a pinned ledger entry; every
          // pinned delivery deposits conscience pressure.
          const claims = runtime.core.topicTables.claimsFor(result.override.messageId);
          if (claims) {
            for (const e of recordClaimDelivery(speaker.trait, speaker.worldId, actorId, claims, runtime.core.dialogueTurn(world))) {
              emit.push(toEffect(e));
            }
          }
          // A delivered confided topic is a betrayal committed (D4/D12a):
          // the room's character-model witnesses learn the derived (or
          // story-aliased) topic, so reputation travels by propagation.
          if (gate?.confidedTopic !== undefined) {
            const speakerEntity = world.getEntity(speaker.worldId);
            const act = speakerEntity ? revealConfidedTopic(speakerEntity, speaker.trait, gate.confidedTopic) : undefined;
            if (act) {
              const aliased = {
                ...act,
                derivedTopic: runtime.core.topicTables.witnessedAliasFor(entity.id, 'betray a confidence', act.derivedTopic),
              };
              const room = world.getLocation(speaker.worldId);
              const occupants = room ? world.getContents(room) : [];
              const learned = witnessActs([aliased], occupants, runtime.core.dialogueTurn(world));
              emit.push({
                type: 'character.author.act_witnessed',
                payload: { act: 'betray a confidence', topic: aliased.derivedTopic, learned },
                actor: speaker.worldId,
              });
            }
          }
          // Seam-2 ruling (2026-08-16): delivering the breaking-gated
          // crack line IS the confession — the curve drains to `clear`
          // (curve only; the claims path above already released this
          // audience's pin when the line told the truth, seam 3).
          if (dischargeKeys[rowIndexFor(world, actorId, data)]?.has(result.override.messageId)) {
            const transition = drainPressure(speaker.trait);
            emit.push({
              type: 'character.author.pressure_drain',
              payload: {
                npcId: speaker.worldId,
                value: speaker.trait.pressure.value,
                band: speaker.trait.pressure.band,
                ...(transition ? { transition } : {}),
              },
              actor: speaker.worldId,
            });
          }
        }

        // The questions and `leave` after the delivered row (ADR-320 Phase 7):
        // scene directives through the registered runtime, appended to
        // the emit stream (wire events, exchange-opened, exit_refused).
        for (const event of runtime.applyTopicSceneStatements(entity, rowParts[rowIndex], questions, frameOf(row, actorId, world, data), world, actorId)) {
          emit.push(toEffect(event));
        }

        // A delivered row is a discussed topic on both modeled sides
        // (ADR-320 Phase 7 design §5 — the table path's half of the
        // shared bookkeeping; the thread stamp ran in postValidate).
        if (result.override) {
          runtime.core.dialogue.recordDiscussedPair(createTraitMemoryAccess(world), entity.id, actorId, topicCandidatesOf(row));
        }

        emit.push(...authorEmit);
        if (emit.length) result.emit = emit;
        return result;
      },
    };
  }
}
