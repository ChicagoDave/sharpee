/**
 * dialogue.ts — the runtime's dialogue section.
 *
 * Dialogue: the topic dispatch an NPC answers through — canonical topics and
 * their candidates, filter matching, exchange rows and greetings, the
 * discussed-pair record — packaged as the dialogue selector registration the
 * loader hands the platform, plus the authored initiative and seizure the
 * scene evaluation consults.
 *
 * Public interface: DialogueSection, RanBody.
 * Owner context: @sharpee/story-loader (one section of the Chord runtime).
 *
 * References:
 * - ADR-335 D1 — one module per runtime section over a shared core.
 */
import { absenceWordFor, askedWordFor, authoredInitiativeFor, boundaryKindOnOpen, type ConversationMemoryAccess, createTraitMemoryAccess, dialogueTurn, markConversationTurn, noteSaidDuringCommand, noteTopicMove, perceivesLineOf, pinAllowsClaim, recordAsked, recordClaimDelivery, recordTopicDiscussed, renderSilence, selectMannerBeat } from '@sharpee/character';
import { type IRCondition, type IREntity, type IRExchange, type IRGreetingRow, type IRStatement, type IRTopicRow, normalizeTopic } from '@sharpee/chord';
import type { ISemanticEvent } from '@sharpee/core';
import { GREETING_EVENT, hasTraversableExit } from '@sharpee/stdlib';
import { CharacterModelTrait, type ChosenPhrase, type ConversationIntent, type ConversationSceneState, type DialogueSelectionResult, type DialogueSelectorRegistration, type ExchangeState, IFEntity, type InitiativeSeizure, type LineChoice, type PendingLine, type PendingLineSource, type ResponseAffordance, type SaidPendingLine, type SceneDirective, type SceneOccasion, type SceneOpeningUtterance, type SceneWireEvent, sceneWith, TraitType, WorldModel } from '@sharpee/world-model';
import { LoadError } from '../errors.js';
import { worldIdOf } from '../identity.js';
import { CHORD_OCCURRENCE_PREFIX } from '../state-keys.js';
import { ExecContext, isPhraseKeyOf, priorityOf, type QuestionStatement, type RuntimeCore } from './core.js';

export class DialogueSection {
  constructor(private readonly core: RuntimeCore) {}

  /** IR entities by id, for dialogue lookups (built lazily, IR is immutable). */
  private irEntityIndex?: Map<string, IREntity>;

  /** The IR entity a live NPC compiled from, if any. */
  irOwnerOf(worldId: string): IREntity | undefined {
    if (!this.irEntityIndex) {
      this.irEntityIndex = new Map(this.core.ir.entities.map((e) => [e.id, e]));
    }
    return this.irEntityIndex.get(worldId);
  }

  /**
   * The canonical per-pair topic key of a row filter (ADR-320 Phase 7
   * design §5): entity rows key by IR id (stable across saves), text rows
   * by the normalized primary. Recorders and predicate reads share this
   * one keying so `asked`/`discussed` always find their counts.
   */
  canonicalTopic(filter: { kind: 'entity'; id: string } | { kind: 'text'; primary: string }): string {
    return filter.kind === 'entity' ? filter.id : normalizeTopic(filter.primary);
  }

  /** Every canonical key a row filter answers to (primary first, then aliases). */
  topicCandidates(
    filter: { kind: 'entity'; id: string } | { kind: 'text'; primary: string; aliases: string[] },
  ): string[] {
    return filter.kind === 'entity'
      ? [filter.id]
      : [normalizeTopic(filter.primary), ...filter.aliases.map((alias) => normalizeTopic(alias))];
  }

  /**
   * Match an intent against row filters — entity tier first (quiet
   * `topicEntityId` resolution), then normalized free-text tier: the
   * topic arm's rule, shared by exchange answer rows. Null slots (act and
   * silence rows) never match typed input. A `define action`'s `about`
   * rows match through here too (ADR-383 D9), so only the topic is read.
   *
   * @param filters the rows' filters, in row order
   * @param intent the asked topic: the entity the validator resolved, and the typed text
   * @param world the live world, which an entity filter naming the player role is read against
   * @param holds whether the row at an index has a `while` that is true, or none; rows on one
   *   topic are read from the top and the first that holds is the match
   * @returns The matched index, or -1
   */
  matchTopicFilters(
    filters: Array<{ kind: 'entity'; id: string } | { kind: 'text'; primary: string; aliases: string[] } | null>,
    intent: Pick<ConversationIntent, 'text' | 'topicEntityId'>,
    world: WorldModel,
    holds: (index: number) => boolean = () => true,
  ): number {
    const askedEntity = intent.topicEntityId ?? null;
    const askedText = intent.text !== undefined ? normalizeTopic(intent.text) : null;
    if (askedEntity !== null) {
      const index = filters.findIndex((f, at) => f?.kind === 'entity' && worldIdOf(world, f.id) === askedEntity && holds(at));
      if (index !== -1) return index;
    }
    if (askedText !== null && askedText !== '') {
      return filters.findIndex(
        (f, at) =>
          f?.kind === 'text' &&
          (normalizeTopic(f.primary) === askedText || f.aliases.some((a) => normalizeTopic(a) === askedText)) &&
          holds(at),
      );
    }
    return -1;
  }

  /**
   * The row of the owner's topic table that answers, decided now and kept
   * for the command: the row's own changes may make its `while` false before
   * the reply is put together.
   *
   * @param owner whose table
   * @param intent the asked topic
   * @param world the live world
   * @param actorId who is asking
   * @returns the row's index, or -1 when no row on the topic holds
   */
  decideTopicRow(owner: IREntity, intent: TopicQuestion, world: WorldModel, actorId: string): number {
    const rows = owner.topics ?? [];
    const index = this.matchTopicFilters(rows.map((row) => row.filter), intent, world, (at) => answersAct(rows[at], intent.type) && this.topicRowHolds(owner, at, world, actorId));
    this.decidedRow = { key: this.topicCommandKey(owner, intent, world, actorId), index };
    return index;
  }

  /** The row decideTopicRow chose for this command, or the one that holds now when it was not asked. */
  topicRowFor(owner: IREntity, intent: TopicQuestion, world: WorldModel, actorId: string): number {
    if (this.decidedRow?.key === this.topicCommandKey(owner, intent, world, actorId)) return this.decidedRow.index;
    return this.decideTopicRow(owner, intent, world, actorId);
  }

  /** The last topic row decided, and the command it was decided for. */
  private decidedRow: { key: string; index: number } | undefined;

  private topicCommandKey(owner: IREntity, intent: TopicQuestion, world: WorldModel, actorId: string): string {
    return [this.core.dialogueTurn(world), owner.id, actorId, intent.type ?? '', intent.topicEntityId ?? '', normalizeTopic(intent.text ?? '')].join('|');
  }

  /** Whether a topic row has no `while`, or one that is true as the owner talks with `partnerId`. */
  private topicRowHolds(owner: IREntity, index: number, world: WorldModel, partnerId: string | undefined): boolean {
    const { condition, filter } = owner.topics[index];
    if (!condition) return true;
    return this.core.evaluator.evalCondition(condition, {
      world,
      it: owner.id,
      ...(partnerId !== undefined ? { conversationPartnerId: partnerId } : {}),
      conversationTopic: this.canonicalTopic(filter),
    });
  }

  /**
   * The matched `answer`-row index of an open exchange for typed input: of the
   * rows for those words, the first whose `while` is true (ADR-423 change 28).
   */
  private matchExchangeRow(owner: IREntity, exchange: IRExchange, intent: ConversationIntent, world: WorldModel, actorId: string): number {
    return this.matchTopicFilters(
      exchange.rows.map((r) => (r.head.kind === 'answer' ? r.head.filter : null)),
      intent,
      world,
      (at) => this.conversationRowHolds(owner, exchange.rows[at], world, actorId),
    );
  }

  /** Whether an answer or a greeting has no `while`, or one that is true as its owner talks with `partnerId`. */
  private conversationRowHolds(owner: IREntity, { condition }: { condition?: IRCondition }, world: WorldModel, partnerId: string): boolean {
    return !condition || this.core.evaluator.evalCondition(condition, { world, it: owner.id, conversationPartnerId: partnerId });
  }

  /** What someone says as they go: the first `on leaving` that holds. */
  leavingRow(owner: IREntity, world: WorldModel, partnerId: string): IRGreetingRow | undefined {
    return (owner.greetings ?? []).find((row) => row.head.kind === 'leaving' && this.conversationRowHolds(owner, row, world, partnerId));
  }

  /**
   * What the checks decided of a command, for `select`, which runs when the
   * command's changes are made and could decide otherwise.
   */
  private decided: { key: string; answerRow?: number; tale?: boolean } | undefined;

  /** Keep part of a decision: the first for a command begins a new one. */
  private decide(owner: IREntity, intent: ConversationIntent, world: WorldModel, actorId: string, part: { answerRow: number } | { tale: boolean }): void {
    const key = this.topicCommandKey(owner, intent, world, actorId);
    this.decided = { ...(this.decided?.key === key ? this.decided : {}), key, ...part };
  }

  /**
   * Whether the words answer a question the person has open with the one who
   * says them, so that they are no question themselves (ADR-320 D16).
   */
  answersOpenQuestion(owner: IREntity, intent: ConversationIntent, world: WorldModel, actorId: string): boolean {
    const scene = sceneWith(world, owner.id);
    const open = scene?.participantIds.includes(actorId) ? this.openExchangeOf(owner, scene) : undefined;
    return open !== undefined && this.core.evaluator.withDrawsPutBack(world, () => this.matchExchangeRow(owner, open.exchange, intent, world, actorId)) >= 0;
  }

  /**
   * The advertised response set of an exchange (ADR-320 D12), enumerated
   * from the compiled rows at open time and snapshotted onto the
   * `ExchangeState`. Entity topic filters advertise the resolved world
   * entity id (what a consumer can act on), not the Chord-level id. Ends
   * with exactly one `silence` affordance — the authored silence row when
   * present, appended otherwise (D8, the inalienable move).
   */
  exchangeResponses(exchangeId: string, exchange: IRExchange, world: WorldModel): ResponseAffordance[] {
    const responses: ResponseAffordance[] = [];
    let hasSilence = false;
    exchange.rows.forEach((row, index) => {
      const rowId = `${exchangeId}#${index}`;
      if (row.head.kind === 'answer') {
        const filter = row.head.filter;
        const topic =
          filter.kind === 'entity'
            ? { kind: 'entity' as const, id: worldIdOf(world, filter.id) ?? filter.id }
            : { kind: 'text' as const, primary: filter.primary, aliases: [...filter.aliases] };
        responses.push({ kind: 'verbal', rowId, topic });
      } else if (row.head.kind === 'act') {
        responses.push({ kind: 'act', rowId, actionId: row.head.action });
      } else if (!hasSilence) {
        responses.push({ kind: 'silence' });
        hasSilence = true;
      }
    });
    if (!hasSilence) responses.push({ kind: 'silence' });
    return responses;
  }

  /** The compiled exchange an open `ExchangeState` instantiates, when it is this owner's. */
  private openExchangeOf(
    owner: IREntity,
    scene: ConversationSceneState | undefined,
  ): { exchange: IRExchange; state: ExchangeState } | undefined {
    const state = scene?.openExchange;
    if (!state) return undefined;
    const prefix = `${owner.id}.`;
    if (!state.exchangeId.startsWith(prefix)) return undefined;
    const exchange = (owner.exchanges ?? []).find((e) => e.name === state.exchangeId.slice(prefix.length));
    return exchange ? { exchange, state } : undefined;
  }

  /**
   * The boundary row a scene-opening firing serves (ADR-320 D4; Phase 7
   * design §4): first-meeting rows on a blank pair; on return, the
   * absence-refined row, then the repetition (`asked`) row over the
   * pair's total ask count, then the bare `on return` row —
   * most-specific-wins, refinement before declaration order. Of the rows
   * of one kind the first that holds is the one, and when none of a kind
   * holds the next kind is tried (ADR-423 change 28).
   */
  private pickGreetingRow(
    owner: IREntity,
    memory: ConversationMemoryAccess,
    world: WorldModel,
    npcId: string,
    actorId: string,
  ): IRGreetingRow | undefined {
    const rows = (owner.greetings ?? []).filter((row) => this.conversationRowHolds(owner, row, world, actorId));
    if (rows.length === 0) return undefined;
    if (boundaryKindOnOpen(memory, npcId, actorId) === 'first-meeting') {
      return rows.find((r) => r.head.kind === 'first-time');
    }
    const pair = memory.get(npcId, actorId);
    const absence = absenceWordFor(this.core.dialogueTurn(world), pair?.lastSceneClosedTurn);
    const refined = rows.find((r) => r.head.kind === 'return' && r.head.absence !== null && r.head.absence === absence);
    if (refined) return refined;
    const totalAsks = Object.values(pair?.askedCounts ?? {}).reduce((sum, n) => sum + n, 0);
    const askedWord = askedWordFor(totalAsks);
    const repetition = rows.find((r) => r.head.kind === 'asked' && r.head.word === askedWord);
    if (repetition) return repetition;
    return rows.find((r) => r.head.kind === 'return' && r.head.absence === null);
  }

  /** The per-pair key an unmatched or matched ask counts under (Phase 7 design §5). */
  askedTopicKey(owner: IREntity, intent: ConversationIntent, world: WorldModel): string | undefined {
    const rows = owner.topics ?? [];
    const index = this.matchTopicFilters(rows.map((r) => r.filter), intent, world, (at) => answersAct(rows[at], intent.type));
    if (index >= 0) return this.canonicalTopic(rows[index].filter);
    if (intent.topicEntityId !== undefined) return intent.topicEntityId;
    const text = intent.text !== undefined ? normalizeTopic(intent.text) : '';
    return text !== '' ? text : undefined;
  }

  /**
   * The row of the owner's own topic table a `deflect to` leads to: of the
   * rows on the topic it names, the first that holds.
   *
   * @param owner - Whose table
   * @param stmt - The deflection
   * @param world - The live world
   * @param partnerId - Whom the owner is talking with
   * @returns The row's index, or undefined when no row on the topic holds
   * @throws LoadError when the table has no such row, which the compiler refuses
   */
  deflectedRow(owner: IREntity, { target, span }: DeflectStatement, world: WorldModel, partnerId: string | undefined): number | undefined {
    const onTopic = (owner.topics ?? []).flatMap(({ filter, by }, index) => {
      const named = by !== 'told' && (target.kind === 'entity'
        ? filter.kind === 'entity' && filter.id === target.id
        : filter.kind === 'text' && this.topicCandidates(filter).includes(normalizeTopic(target.primary)));
      return named ? [index] : [];
    });
    if (onTopic.length === 0) throw new LoadError(`\`deflect to\` names no row of \`${owner.id}\`'s own table.`, span);
    return onTopic.find((index) => this.topicRowHolds(owner, index, world, partnerId));
  }

  /**
   * The bodies a line passed through on its way to the topic row that says it:
   * the row or beat that ran, and each topic row its `deflect to` led to. The
   * last one holds the line.
   *
   * @param owner - Whose rows they are
   * @param body - The body that ran
   * @param topic - The canonical key of the topic row that has the line
   * @param partnerId - Whom the owner was talking with
   * @returns The bodies in order, or undefined when no deflection leads there
   */
  bodiesToward(world: WorldModel, owner: IREntity, body: IRStatement[], topic: string, partnerId: string | undefined, seen: ReadonlySet<number> = new Set()): IRStatement[][] | undefined {
    for (const stmt of body) {
      if (stmt.kind !== 'deflect') continue;
      const index = this.deflectedRow(owner, stmt, world, partnerId);
      if (index === undefined || seen.has(index)) continue;
      const row = owner.topics[index];
      if (this.canonicalTopic(row.filter) === topic) return [body, row.body];
      const rest = this.bodiesToward(world, owner, row.body, topic, partnerId, new Set([...seen, index]));
      if (rest) return [body, ...rest];
    }
    return undefined;
  }

  /** Whether two people's conversation is already on a topic, so there is nothing to steer it to. */
  private isOnTopic(world: WorldModel, ownerId: string, partnerId: string, topic: string): boolean {
    const scene = sceneWith(world, ownerId);
    return scene !== undefined && scene.participantIds.includes(partnerId) && scene.currentTopic === topic;
  }

  /** Whom someone is talking with: the player when they are in the conversation. */
  private partnerInScene(world: WorldModel, ownerId: string): string | undefined {
    const others = sceneWith(world, ownerId)?.participantIds.filter((id) => id !== ownerId) ?? [];
    return others.find((id) => world.hasPlayerCharacter && id === world.playerCharacter.id) ?? others[0];
  }

  /** Whether running a body would give a line: a phrase of its own, or one of a topic row it steers to. */
  private wouldSpeak(world: WorldModel, owner: IREntity, body: IRStatement[], partnerId: string | undefined, seen: ReadonlySet<number> = new Set()): boolean {
    if (this.core.threads.collectPhraseStatements(body).length > 0) return true;
    return partnerId !== undefined && body.some((stmt) => {
      if (stmt.kind !== 'deflect') return false;
      const index = this.deflectedRow(owner, stmt, world, partnerId);
      if (index === undefined) return false;
      const row = owner.topics[index];
      return !seen.has(index)
        && !this.isOnTopic(world, owner.id, partnerId, this.canonicalTopic(row.filter))
        && this.wouldSpeak(world, owner, row.body, partnerId, new Set([...seen, index]));
    });
  }

  /** Record a served topic as discussed on both modeled sides (history — post-delivery). */
  recordDiscussedPair(
    memory: ConversationMemoryAccess,
    npcId: string,
    actorId: string,
    topics: string[],
  ): void {
    for (const topic of topics) {
      recordTopicDiscussed(memory, npcId, actorId, topic);
      recordTopicDiscussed(memory, actorId, npcId, topic);
    }
  }

  /**
   * Stamp the pair's scene thread BEFORE row conditions are decided (the
   * mutations pass resolves `when` truths), so `the subject changes`
   * holds during the very firing that changes it (Phase 7 design §6).
   */
  stampSceneThread(world: WorldModel, npcWorldId: string, actorId: string, topic: string): void {
    const scene = sceneWith(world, npcWorldId);
    if (scene && scene.participantIds.includes(actorId)) {
      noteTopicMove(world, scene.id, topic);
    }
  }

  /**
   * Serve one conversation row body as a D15 selection (ADR-320 Phase 7
   * design §4): exec the plain statements live (the select IS the
   * mutating report phase — Phase 6's contract), translate conversation
   * statements into scene directives, and finish with the topic arm's
   * exclusivity/pin/mint rules. Deflects recurse into the owner's own
   * table row (depth-guarded); an illegal `leave` serves a rendered
   * silence INSTEAD of the row — no mutations, no occurrence, the world
   * refused the departure so the prose never announces it.
   */
  serveConversationBody(args: {
    world: WorldModel;
    owner: IREntity;
    npc: IFEntity;
    actorId: string;
    scene: ConversationSceneState | undefined;
    memory: ConversationMemoryAccess;
    body: IRStatement[];
    occurrenceKey: string;
    canonicalTopic?: string;
    /** Every key the served row answers to (aliases included); defaults to the canonical alone. */
    discussTopics?: string[];
    closesExchange: boolean;
  }): DialogueSelectionResult {
    const { world, owner, npc, actorId, scene, memory } = args;
    const frame = {
      conversationPartnerId: actorId,
      ...(args.canonicalTopic !== undefined ? { conversationTopic: args.canonicalTopic } : {}),
    };
    const evalWhen = (condition: IRCondition | null | undefined): boolean =>
      !condition || this.core.evaluator.evalCondition(condition, { world, it: owner.id, ...frame });
    const mannerCondition = (row: { condition: IRCondition }): boolean =>
      this.core.evaluator.evalCondition(row.condition, { world, it: owner.id, ...frame });

    // An applying `leave` is checked FIRST (design §4): illegal exits
    // refuse the whole row — rendered silence instead, nothing mutated.
    const leaveApplies = args.body.some(
      (s) => s.kind === 'leave' && evalWhen((s as IRStatement & { stmtWhen?: IRCondition | null }).stmtWhen),
    );
    if (leaveApplies && scene) {
      const room = world.getContainingRoom(npc.id)?.id ?? world.getLocation(npc.id);
      if (!room || !hasTraversableExit(world, room)) {
        // Her silence is her answer, so nothing more comes this turn.
        const model = npc.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait | undefined;
        if (model) noteSaidDuringCommand(model);
        return {
          handled: true,
          authorEvents: [this.core.rawEvent('character.scene.exit_refused', { sceneId: scene.id, leaverId: npc.id })],
          wireEvents: [renderSilence(world, scene.id, npc.id, owner.manner ?? [], mannerCondition)],
        };
      }
    }

    const reports: ISemanticEvent[] = [];
    const directives: SceneDirective[] = [];
    const authorEvents: ISemanticEvent[] = [];
    let openedAnother = false;
    let leftScene = false;

    const bump = (key: string): number => {
      const occurrence = ((world.getStateValue(key) as number | undefined) ?? 0) + 1;
      world.setStateValue(key, occurrence);
      return occurrence;
    };

    // Thread stamp BEFORE the body's conditions are decided, so `the
    // subject changes` holds on the abandoning firing (design §6).
    if (scene && args.canonicalTopic !== undefined) {
      noteTopicMove(world, scene.id, args.canonicalTopic);
    }

    const processBody = (body: IRStatement[], occurrenceKey: string, topicKey: string | undefined, depth: number): void => {
      if (depth > 8) {
        throw new LoadError(`Deflect chain on \`${owner.id}\` exceeds depth 8 — a deflect cycle in rogue IR.`);
      }
      const plain: IRStatement[] = [];
      const convo: IRStatement[] = [];
      for (const stmt of body) {
        if (stmt.kind === 'deflect' || stmt.kind === 'leave') convo.push(stmt);
        else plain.push(stmt);
      }
      const occurrence = bump(occurrenceKey);
      const ctx: ExecContext = {
        world,
        it: owner.id,
        occurrence,
        conversationPartnerId: actorId,
        questions: [],
        ...(topicKey !== undefined ? { conversationTopic: topicKey } : {}),
      };
      reports.push(...this.core.statements.execStatements(plain, ctx, 'all'));
      for (const question of ctx.questions ?? []) {
        const exchange = this.exchangeStateOf(world, owner, npc.id, question);
        directives.push({ kind: 'open-exchange', exchange });
        // The `asks`/`invites` word rides the author channel (Phase 9's feed).
        authorEvents.push(this.core.rawEvent('character.exchange.opened', { exchangeId: exchange.exchangeId, word: question.word }));
        openedAnother = true;
      }

      for (const stmt of convo) {
        if (!evalWhen((stmt as IRStatement & { stmtWhen?: IRCondition | null }).stmtWhen)) continue;
        if (stmt.kind === 'deflect') {
          const rows = owner.topics ?? [];
          const index = this.deflectedRow(owner, stmt, world, actorId);
          if (index === undefined) continue;
          // The deflection response serves the target row under ITS
          // occurrence key, so `first time` ordinals agree across paths.
          processBody(
            rows[index].body,
            `${CHORD_OCCURRENCE_PREFIX}topic.${owner.id}.${index}`,
            this.canonicalTopic(rows[index].filter),
            depth + 1,
          );
        } else {
          // `leave` (legality already held above): the scene closes on the
          // exit boundary; an `on leaving` greeting row speaks alongside.
          const leaving = this.leavingRow(owner, world, actorId);
          if (leaving) {
            reports.push(...this.core.statements.execStatements(leaving.body, { world, it: owner.id, ...frame }, 'all'));
          }
          leftScene = true;
        }
      }
    };

    processBody(args.body, args.occurrenceKey, args.canonicalTopic, 0);

    if (args.closesExchange && !openedAnother) directives.push({ kind: 'close-exchange' });
    if (leftScene) directives.push({ kind: 'close-scene', boundary: 'exit', leaverId: npc.id });

    // The topic arm's delivery rules, one semantics (pin filter, first
    // phrase wins, surplus phrases ride the author channel, mint rule).
    const speakerTrait = npc.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait | undefined;
    let filtered = reports;
    if (speakerTrait) {
      filtered = reports.filter((event) => {
        if (event.type !== 'chord.phrase') return true;
        const claims = this.core.topicTables.claimsFor(String((event.data as Record<string, unknown> | undefined)?.messageId));
        return pinAllowsClaim(speakerTrait, actorId, claims);
      });
    }
    let override: { messageId: string; params: Record<string, unknown> } | undefined;
    for (const event of filtered) {
      const payload = (event.data ?? {}) as Record<string, unknown>;
      if (event.type === 'chord.phrase' && !override) {
        override = { messageId: String(payload.messageId), params: (payload.params as Record<string, unknown>) ?? {} };
      } else {
        authorEvents.push(event);
      }
    }
    if (speakerTrait && override) {
      const claims = this.core.topicTables.claimsFor(override.messageId);
      if (claims) {
        for (const e of recordClaimDelivery(speakerTrait, npc.id, actorId, claims, this.core.dialogueTurn(world))) {
          authorEvents.push(e);
        }
      }
    }
    // A served delivery is a conversation in progress (ADR-310 D16).
    if (speakerTrait) markConversationTurn(speakerTrait, actorId, this.core.dialogueTurn(world), 'during-command');

    // Manner coloring on the wire (D5). A delivery with no scene yet (a
    // greeting on the firing that opens it) is handed to the consulting
    // action as `openingUtterance`, which stamps the scene it opens
    // (GH #710); the action prints the beat ahead of the line.
    const wireEvents: SceneWireEvent[] = [];
    let openingUtterance: SceneOpeningUtterance | undefined;
    if (override) {
      const beat = selectMannerBeat(world, npc.id, owner.manner ?? [], mannerCondition);
      const utterance: SceneOpeningUtterance = {
        speakerId: npc.id,
        addresseeId: actorId,
        messageId: override.messageId,
        beats: beat ? [beat.beatKey] : [],
      };
      if (scene) wireEvents.push({ kind: 'utterance', sceneId: scene.id, ...utterance });
      else openingUtterance = utterance;
    }

    if (args.canonicalTopic !== undefined && override) {
      this.recordDiscussedPair(memory, npc.id, actorId, args.discussTopics ?? [args.canonicalTopic]);
    }

    return {
      handled: true,
      ...(override ? { messageId: override.messageId, params: override.params } : {}),
      ...(authorEvents.length ? { authorEvents } : {}),
      ...(directives.length ? { sceneDirectives: directives } : {}),
      ...(wireEvents.length ? { wireEvents } : {}),
      ...(openingUtterance ? { openingUtterance } : {}),
    };
  }

  /**
   * The D15 dialogue registration serving compiled Chord conversation
   * blocks (ADR-320 Phase 7 design §4) — the socket's first production
   * registrant. The probe is pure (D16: validation-time); `select` is the
   * mutating report-phase servant for exchange answers and boundary
   * (greeting) rows, returning undefined wherever the topic table or the
   * action default should stand (never a crash, never a silent swallow).
   */
  buildDialogueRegistration(): DialogueSelectorRegistration {
    const runtime = this;
    return {
      exchangeClaims: (npc, intent, ctx): boolean => {
        const owner = runtime.irOwnerOf(npc.id);
        if (!owner) return false;
        const open = runtime.openExchangeOf(owner, ctx.scene);
        if (!open) return false;
        const row = runtime.core.evaluator.withDrawsPutBack(ctx.world, () => runtime.matchExchangeRow(owner, open.exchange, intent, ctx.world, ctx.speakerId));
        runtime.decide(owner, intent, ctx.world, ctx.speakerId, { answerRow: row });
        return row >= 0;
      },

      threadClaims: (npc, intent, ctx): boolean => {
        const tale = runtime.core.evaluator.withDrawsPutBack(ctx.world, () => runtime.core.threads.probeThreadClaims(npc, intent, ctx));
        const owner = runtime.irOwnerOf(npc.id);
        if (owner) runtime.decide(owner, intent, ctx.world, ctx.speakerId, { tale });
        return tale;
      },

      select: (npc, intent, ctx): DialogueSelectionResult | undefined => {
        const world = ctx.world;
        const actorId = ctx.speakerId;
        const owner = runtime.irOwnerOf(npc.id);
        if (!owner) return undefined;
        const memory = createTraitMemoryAccess(world);
        const open = runtime.openExchangeOf(owner, ctx.scene);
        const decided = runtime.decided?.key === runtime.topicCommandKey(owner, intent, world, actorId) ? runtime.decided : undefined;
        runtime.decided = undefined;
        const grippedRow = open ? decided?.answerRow ?? runtime.matchExchangeRow(owner, open.exchange, intent, world, actorId) : -1;

        const everyQuestion = grippedRow < 0 && runtime.core.threads.isEveryQuestion(owner, intent, world, actorId);

        // Every ask with a topic counts, matched or not (design §5) — on
        // both modeled sides; the access ignores unmodeled holders. The
        // topic arm's postValidate bumps matched table asks (the count
        // must precede the mutations pass that decides `asked` words);
        // this covers the paths the arm cannot: gripped firings (the
        // interceptor phases are skipped) and unmatched asks.
        if (intent.type === 'ask') {
          const tableMatched =
            runtime.topicRowFor(owner, intent, world, actorId) >= 0;
          if (grippedRow >= 0 || !tableMatched || everyQuestion) {
            const topicKey = runtime.askedTopicKey(owner, intent, world);
            if (topicKey !== undefined) {
              recordAsked(memory, npc.id, actorId, topicKey);
              recordAsked(memory, actorId, npc.id, topicKey);
            }
          }
        }

        // 1) An open exchange claims the input outright (D16 innermost-wins).
        if (open) {
          const rowIndex = grippedRow;
          if (rowIndex < 0) return undefined; // fallthrough: the table's chance
          const row = open.exchange.rows[rowIndex];
          const answerFilter = row.head.kind === 'answer' ? row.head.filter : undefined;
          return runtime.serveConversationBody({
            world,
            owner,
            npc,
            actorId,
            scene: ctx.scene,
            memory,
            body: row.body,
            occurrenceKey: `${CHORD_OCCURRENCE_PREFIX}exchange.${owner.id}.${open.exchange.name}.${rowIndex}`,
            ...(answerFilter !== undefined
              ? {
                  canonicalTopic: runtime.canonicalTopic(answerFilter),
                  discussTopics: runtime.topicCandidates(answerFilter),
                }
              : {}),
            closesExchange: true,
          });
        }

        // A clause about every question is asked before the tale, the topics
        // and the greeting (ADR-423 change 29), and it says its own words.
        if (everyQuestion) return undefined;

        // 1.5) Conversation threads (ADR-320 D14): between the exchange
        // and the boundary/table paths — active-thread advance, blocking
        // refusal, assertive protest, parked resume, and activation all
        // serve HERE; the passive transition falls through and the topic
        // arm parks as it serves.
        if (decided?.tale !== false) {
          const threadServe = runtime.core.threads.serveThreadDispatch({ world, owner, npc, intent, ctx, memory });
          if (threadServe) {
            // A thread-served ask still counts against the pair's asked
            // record when a table row also matched (the arm is skipped
            // for gripped firings; the unmatched case was recorded above).
            if (
              intent.type === 'ask' &&
              runtime.topicRowFor(owner, intent, world, actorId) >= 0
            ) {
              const topicKey = runtime.askedTopicKey(owner, intent, world);
              if (topicKey !== undefined) {
                recordAsked(memory, npc.id, actorId, topicKey);
                recordAsked(memory, actorId, npc.id, topicKey);
              }
            }
            return threadServe;
          }
        }

        // 2) A scene-opening firing serves the boundary row — unless a
        // content row claims the input (content rows always win, D5).
        if (!ctx.scene && (owner.greetings ?? []).length > 0) {
          if (
            (intent.type === 'ask' || intent.type === 'tell') &&
            runtime.topicRowFor(owner, intent, world, actorId) >= 0
          ) {
            return undefined;
          }
          const row = runtime.pickGreetingRow(owner, memory, world, npc.id, actorId);
          if (!row) return undefined;
          const greeted = runtime.serveConversationBody({
            world,
            owner,
            npc,
            actorId,
            scene: undefined,
            memory,
            body: row.body,
            occurrenceKey: `${CHORD_OCCURRENCE_PREFIX}greeting.${owner.id}.${(owner.greetings ?? []).indexOf(row)}`,
            closesExchange: false,
          });
          if (intent.type !== 'ask' && intent.type !== 'tell') return greeted;
          // The question has no answer of its own, so the greeting is said and
          // the line for that follows it (ADR-423 change 27).
          const { messageId, params, ...rest } = greeted;
          if (messageId === undefined) return greeted;
          return { ...rest, authorEvents: [runtime.core.rawEvent(GREETING_EVENT, { messageId, params: params ?? {} }), ...(rest.authorEvents ?? [])] };
        }

        return undefined;
      },
    };
  }

  /**
   * The scene binding's authored-initiative hook (D7 most-specific-wins;
   * Phase 7 design §3): compiled `define initiative` rows answer an
   * occasion through `authoredInitiativeFor`, refinements bound to the
   * loader's evaluator. Witnessed-act occasions carry the committed
   * action id from Phase 8's scheduling.
   */
  buildAuthoredInitiative(world: WorldModel): (participantId: string, occasion: SceneOccasion, witnessedAction?: string) => 'forces' | 'suppresses' | undefined {
    return (participantId, occasion, witnessedAction) => {
      const owner = this.irOwnerOf(participantId);
      const rows = owner?.initiative ?? [];
      if (rows.length === 0) return undefined;
      const answer = authoredInitiativeFor(
        rows,
        occasion,
        (row) => this.core.evaluator.evalCondition(row.condition!, { world, it: owner!.id }),
        witnessedAction,
      );
      return answer?.authored;
    };
  }

  /**
   * The scene binding's initiative RUNNER (ADR-320 D7; Phase 8 design §5):
   * a forcing `define initiative` row's body executes here — occurrence
   * key advanced, pin rule enforced against the occasion's principal when
   * known, first phrase becomes the seizure's pick. The line comes back
   * unsaid (ADR-421 D4): its question, its `leave` and its claims wait for
   * `buildSayPendingLine`. Returns undefined when
   * no forcing row answers — disposition alone never seizes a
   * content-bearing occasion.
   */
  buildInitiativeSeizure(
    world: WorldModel,
  ): (
    participantId: string,
    occasion: SceneOccasion,
    witnessedAction?: string,
    audienceId?: string,
  ) => InitiativeSeizure | undefined {
    return (participantId, occasion, witnessedAction, audienceId) => {
      const owner = this.irOwnerOf(participantId);
      const rows = owner?.initiative ?? [];
      if (!owner || rows.length === 0) return undefined;
      const answer = authoredInitiativeFor(
        rows,
        occasion,
        (row) => this.core.evaluator.evalCondition(row.condition!, { world, it: owner.id }),
        witnessedAction,
      );
      if (!answer || answer.authored !== 'forces') return undefined;

      const { id, body, priority } = answer.row;
      const ran = this.runSpokenBody(world, owner, body, `${CHORD_OCCURRENCE_PREFIX}row.${id}`, audienceId,
        audienceId ?? this.partnerInScene(world, owner.id));
      return this.seizureOf(world, owner, ran, { kind: 'reaction', rowId: id }, id, priority);
    };
  }

  /**
   * The scene binding's pure probe for the runner above (ADR-421 D7): would
   * a forcing row answer the occasion with a phrase, and at what priority?
   *
   * @param world - The live world
   * @returns The probe the binding calls
   */
  buildReactionReady(
    world: WorldModel,
  ): (participantId: string, occasion: SceneOccasion, witnessedAction?: string, audienceId?: string) => PendingLine['priority'] | undefined {
    return (participantId, occasion, witnessedAction, audienceId) => {
      const owner = this.irOwnerOf(participantId);
      if (!owner) return undefined;
      const answer = authoredInitiativeFor(
        owner.initiative ?? [],
        occasion,
        (row) => this.core.evaluator.evalCondition(row.condition!, { world, it: owner.id }),
        witnessedAction,
      );
      return answer?.authored === 'forces'
        && this.wouldSpeak(world, owner, answer.row.body, audienceId ?? this.partnerInScene(world, owner.id))
        ? priorityOf(answer.row.priority)
        : undefined;
    };
  }

  /**
   * Choose again what a reaction's or a beat's waiting line says, when it can
   * be said now (ADR-421 D4).
   *
   * @param world - The live world
   * @returns The chooser the binding calls
   */
  buildChooseLine(world: WorldModel): (speakerId: string, line: PendingLine, asked?: boolean) => LineChoice | undefined {
    return (speakerId, line, asked) => {
      if (line.source.kind === 'thread' && !this.core.threads.canGoOn(world, speakerId, line)) return undefined;
      // The talk came to the subject while the line waited. A beat's line is
      // said all the same, because its thread moves on with it.
      const { deflection } = line;
      if (line.source.kind === 'reaction' && deflection && !deflection.wordless
        && this.isOnTopic(world, speakerId, deflection.partnerId, deflection.topic)) return 'hold-tongue';
      return this.choosePhrase(world, speakerId, line, asked);
    };
  }

  /**
   * The manner beat a character's answer is given with (ADR-320 D5): the
   * first of its manner rows that applies, one beat on from its last.
   *
   * @param world - The live world
   * @returns The reader the binding calls
   */
  buildMannerBeatOf(world: WorldModel): (speakerId: string, askerId: string) => string | undefined {
    return (speakerId, askerId) =>
      selectMannerBeat(world, speakerId, this.irOwnerOf(speakerId)?.manner ?? [], ({ condition }) =>
        this.core.evaluator.evalCondition(condition, { world, it: speakerId, conversationPartnerId: askerId }))?.beatKey;
  }

  /**
   * The one `phrase` line of a waiting line's body that applies now and does
   * not go against a claim the speaker keeps to. A phrase that a block inside
   * the body reached as it ran was chosen then, and stays.
   *
   * @param world - The live world
   * @param speakerId - Whose line it is
   * @param line - The line
   * @param asked - The player has asked for it: what `is asked` reads
   * @returns The phrase, or undefined when none applies
   */
  choosePhrase(world: WorldModel, speakerId: string, line: PendingLine, asked = false): ChosenPhrase | undefined {
    const body = this.bodiesOfLine(world, speakerId, line)?.at(line.deflection?.wordless ? 0 : -1) ?? [];
    const frame: ExecContext = { ...this.lineFrame(world, speakerId, line), ...(asked ? { asked } : {}) };
    const { say } = line;
    const statements = say.kind === 'phrase'
      ? this.core.threads.collectPhraseStatements(body).filter((s) => isPhraseKeyOf(s.phraseKey, say.messageId, speakerId)).slice(0, 1)
      : body.filter((s): s is PhraseStatement => s.kind === 'phrase');
    const trait = world.getEntity(speakerId)?.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait | undefined;
    const audienceId = frame.conversationPartnerId;
    for (const statement of statements) {
      const { stmtWhen } = statement;
      if (say.kind === 'list' && stmtWhen && !this.core.evaluator.evalCondition(stmtWhen, frame)) continue;
      const choice = chosenPhraseOf(this.core.phrases.phraseEvent(statement.phraseKey, frame, statement.params));
      if (trait && audienceId !== undefined && !pinAllowsClaim(trait, audienceId, this.core.topicTables.claimsFor(choice.messageId))) continue;
      return choice;
    }
    return undefined;
  }

  /**
   * What a line says at the moment it is said (ADR-421 D4): the chosen phrase
   * with its values, the exchange its `then asks` opens, and its `leave`. The
   * claims it makes are recorded here, against whoever it is said to.
   *
   * @param world - The live world
   * @returns The reader the binding calls
   */
  buildSayPendingLine(world: WorldModel): (speakerId: string, line: PendingLine, choice: ChosenPhrase) => SaidPendingLine {
    const lineParams = this.core.phrases.buildLineParams(world);
    return (speakerId, line, { messageId, params }) => {
      const said = { messageId, params: params ?? lineParams(speakerId, messageId) };
      const frame = this.lineFrame(world, speakerId, line);
      const { deflection } = line;
      const steered = deflection && !deflection.wordless ? deflection : undefined;
      // A deflected line is to whoever he is talking with, who may have gone while it waited.
      const partner = frame.conversationPartnerId === undefined ? undefined : world.getEntity(frame.conversationPartnerId);
      const hearerId = !steered || (partner && perceivesLineOf(world, speakerId, partner)) ? partner?.id : undefined;
      const events = this.recordClaimsOf(world, speakerId, hearerId, messageId);
      const owner = this.irOwnerOf(speakerId);
      const bodies = this.bodiesOfLine(world, speakerId, line);
      if (!owner || !bodies) return { ...said, events }; // a goal's line: nothing follows it

      const row = steered && owner.topics.find(({ filter }) => this.canonicalTopic(filter) === steered.topic);
      const opening = line.question !== undefined
        ? bodies.flatMap(questionsIn).find((question) => question.exchange === line.question)
        : undefined;
      return {
        ...said,
        events,
        ...(opening ? { openExchange: this.exchangeStateOf(world, owner, speakerId, opening), openWord: opening.word } : {}),
        ...(bodies.some((body) => this.leavesAfter(body, frame)) ? { leaves: true } : {}),
        ...(row && hearerId !== undefined
          ? { steersTo: { topics: this.topicCandidates(row.filter), partnerId: hearerId } }
          : {}),
      };
    };
  }

  /** The bodies a line came through, from the one that ran to the topic row it steered to; undefined for a goal's line. */
  private bodiesOfLine(world: WorldModel, speakerId: string, line: PendingLine): IRStatement[][] | undefined {
    const body = this.bodyOfLine(world, speakerId, line);
    const owner = this.irOwnerOf(speakerId);
    if (!body || !owner || !line.deflection) return body && [body];
    return this.bodiesToward(world, owner, body, line.deflection.topic, line.deflection.partnerId);
  }

  /** The row or thread part a line came from; undefined for a goal's line. */
  private bodyOfLine(world: WorldModel, speakerId: string, line: PendingLine): IRStatement[] | undefined {
    const { source } = line;
    if (source.kind === 'reaction') {
      const owner = this.irOwnerOf(speakerId);
      // A row of theirs, or a clause on something they saw (ADR-423 D12).
      return (owner?.initiative?.find((r) => r.id === source.rowId) ?? owner?.onClauses.find((c) => c.id === source.rowId))?.body;
    }
    return source.kind === 'thread' ? this.core.threads.partOfLine(world, speakerId, line) : undefined;
  }

  /** The conversation frame a line's conditions and values are read in. */
  private lineFrame(world: WorldModel, speakerId: string, line: PendingLine): ExecContext {
    const { addressee } = line;
    const deflection = line.deflection?.wordless ? undefined : line.deflection;
    const audienceId =
      addressee.kind === 'entity' ? addressee.id
        : addressee.kind === 'player' ? world.playerCharacter.id
          : deflection?.partnerId;
    return {
      world,
      it: speakerId,
      ...(audienceId !== undefined ? { conversationPartnerId: audienceId } : {}),
      ...(deflection ? { conversationTopic: deflection.topic } : {}),
      ...(line.actedBy !== undefined ? { actor: line.actedBy } : {}),
    };
  }

  /** Record the claims a delivered phrase makes to its audience, for the author channel. */
  recordClaimsOf(world: WorldModel, speakerId: string, audienceId: string | undefined, messageId: string): ISemanticEvent[] {
    const trait = world.getEntity(speakerId)?.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait | undefined;
    const claims = this.core.topicTables.claimsFor(messageId);
    if (!trait || audienceId === undefined || !claims) return [];
    return recordClaimDelivery(trait, speakerId, audienceId, claims, this.core.dialogueTurn(world));
  }

  /** The live exchange a `<person> asks`/`<person> invites` statement opens. */
  exchangeStateOf(
    world: WorldModel,
    owner: IREntity,
    speakerId: string,
    stmt: QuestionStatement,
  ): ExchangeState {
    const target = (owner.exchanges ?? []).find((e) => e.name === stmt.exchange);
    if (!target) {
      throw new LoadError(`\`${stmt.word}\` names an unknown exchange \`${stmt.exchange}\` on \`${owner.id}\`.`, stmt.span);
    }
    const exchangeId = `${owner.id}.${target.name}`;
    return {
      exchangeId,
      speakerId,
      ...(target.strength ? { strength: target.strength } : {}),
      openedTurn: this.core.dialogueTurn(world),
      responses: this.exchangeResponses(exchangeId, target, world),
    };
  }

  /** Whether a body holds a `leave` whose condition is true now (GH #349). */
  private leavesAfter(body: IRStatement[], frame: ExecContext): boolean {
    return body.some((s) => {
      if (s.kind !== 'leave') return false;
      const when = (s as IRStatement & { stmtWhen?: IRCondition | null }).stmtWhen;
      return !when || this.core.evaluator.evalCondition(when, frame);
    });
  }

  /**
   * Run the body of a row or of a thread's part, once (ADR-320 D7/D14): its
   * occurrence is counted, its statements run from top to bottom, and each
   * `when` is read where it stands (ADR-289 D1). Nothing is said: the first
   * phrase that applies, and that no kept claim forbids, comes back as the
   * pick; any other goes to the author channel. A question (#273) and
   * `leave` (GH #349) are read but not run, because they are the
   * conversation's.
   *
   * @param world - The live world
   * @param owner - Whose body it is
   * @param body - The statements
   * @param occurrenceKey - The world-state key its runs are counted under
   * @param audienceId - Who it is said to, when known
   * @param partnerId - Whom a `deflect to` steers: who it is said to, or whom the owner is talking with
   * @param deflected - The topic row being run for a `deflect to`, and how many led to it
   * @returns The events, the pick, and what the body asks of the conversation
   * @throws LoadError when deflections lead round in a circle
   */
  runSpokenBody(
    world: WorldModel,
    owner: IREntity,
    body: IRStatement[],
    occurrenceKey: string,
    audienceId?: string,
    partnerId: string | undefined = audienceId,
    deflected?: { topic: string; depth: number },
  ): RanBody {
    if (deflected && deflected.depth > 8) {
      throw new LoadError(`Deflect chain on \`${owner.id}\` exceeds depth 8 — a deflect cycle in rogue IR.`);
    }
    const occurrence = ((world.getStateValue(occurrenceKey) as number | undefined) ?? 0) + 1;
    world.setStateValue(occurrenceKey, occurrence);
    const frame: ExecContext = {
      world, it: owner.id, occurrence, questions: [], ...(audienceId !== undefined ? { conversationPartnerId: audienceId } : {}),
      ...(deflected ? { conversationTopic: deflected.topic } : {}),
    };
    let leaves = this.leavesAfter(body, frame);

    const trait = world.getEntity(owner.id)?.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait | undefined;
    const allowed = (messageId: string): boolean =>
      !trait || audienceId === undefined || pinAllowsClaim(trait, audienceId, this.core.topicTables.claimsFor(messageId));

    const events: ISemanticEvent[] = [];
    let pick: RanBody['pick'];
    let openingAfter: RanBody['opening'];
    let wordless: RanBody['wordless'];
    for (const stmt of body) {
      if (stmt.kind === 'hold-tongue' || stmt.kind === 'leave') continue;
      if (stmt.kind === 'deflect') {
        const ran = this.runDeflection(world, owner, stmt, partnerId, deflected?.depth ?? 0);
        if (!ran) continue;
        events.push(...ran.events);
        if (pick && ran.pick) {
          events.push(this.surplusPhrase(ran.pick));
          continue;
        }
        // What follows the topic row's line comes with it, or, when it has none, with the body's own.
        pick ??= ran.pick;
        openingAfter ??= ran.opening;
        leaves ||= ran.leaves;
        wordless ??= ran.wordless;
        continue;
      }
      for (const event of this.core.statements.execStatements([stmt], frame, 'all')) {
        if (event.type !== 'chord.phrase') {
          events.push(event);
          continue;
        }
        const phrase = chosenPhraseOf(event);
        if (!allowed(phrase.messageId)) continue;
        if (!pick) {
          pick = { ...phrase, inBlock: stmt.kind !== 'phrase' };
          continue;
        }
        events.push({ ...event, ...this.surplusPhrase(phrase), id: event.id, entities: event.entities });
      }
    }

    // At most one open exchange (D4): a new question takes the place of the old.
    const opens = frame.questions?.at(-1) ?? openingAfter;
    if (pick && !pick.deflection && wordless) pick.deflection = wordless;
    return { events, ...(pick ? { pick } : {}), ...(opens ? { opening: opens } : {}), leaves, ...(wordless ? { wordless } : {}) };
  }

  /**
   * Run the topic row a `deflect to` names, as part of the body that has it
   * (GH #1039). The row is counted under its own key, as when it is asked for.
   *
   * @returns What it produced; undefined when they are already on that subject, or the owner is talking with nobody
   */
  private runDeflection(
    world: WorldModel,
    owner: IREntity,
    stmt: DeflectStatement,
    partnerId: string | undefined,
    depth: number,
  ): RanBody | undefined {
    const index = this.deflectedRow(owner, stmt, world, partnerId);
    if (index === undefined) return undefined;
    const row = owner.topics[index];
    const topic = this.canonicalTopic(row.filter);
    if (partnerId === undefined || this.isOnTopic(world, owner.id, partnerId, topic)) return undefined;

    const ran = this.runSpokenBody(
      world, owner, row.body, `${CHORD_OCCURRENCE_PREFIX}topic.${owner.id}.${index}`, partnerId, partnerId, { topic, depth: depth + 1 });
    if (!ran.pick) {
      return ran.opening || ran.leaves ? { ...ran, wordless: ran.wordless ?? { topic, partnerId, wordless: true } } : ran;
    }
    const { deflection } = ran.pick;
    return { ...ran, pick: { ...ran.pick, deflection: deflection && !deflection.wordless ? deflection : { topic, partnerId } } };
  }

  /**
   * A phrase a body reached after its line was picked, for the author channel.
   * The id is carried as `surplusMessageId`: a top-level `data.messageId`
   * would re-enter prose through the ADR-097 domain-message handler, which
   * renders by that field whatever the type.
   */
  private surplusPhrase({ messageId, params }: ChosenPhrase): ISemanticEvent {
    return this.core.rawEvent('character.author.phrase_surplus', { surplusMessageId: messageId, params: params ?? {} });
  }

  /**
   * What a body that has run hands back to the tick (ADR-421 D4): its line,
   * unsaid, with its question; or, when it said nothing, the question and the
   * `leave` themselves.
   *
   * @param world - The live world
   * @param owner - Whose body it was
   * @param ran - What running it produced
   * @param source - The row or thread
   * @param listId - What names the body's phrases for the line that waits
   * @param priority - The row's or thread's priority word, if it has one
   * @returns The seizure
   */
  seizureOf(
    world: WorldModel,
    owner: IREntity,
    ran: RanBody,
    source: PendingLineSource,
    listId: string,
    priority: string | undefined,
  ): InitiativeSeizure {
    const { events, pick, opening, leaves } = ran;
    if (!pick) {
      return {
        source,
        events,
        ...(opening ? { openExchange: this.exchangeStateOf(world, owner, owner.id, opening), openWord: opening.word } : {}),
        ...(leaves ? { leaves: true } : {}),
      };
    }
    const { messageId, params, deflection } = pick;
    return {
      source,
      events,
      line: {
        // A phrase inside a block was reached because the block was, which
        // is read when the row fires; the body's own phrase lines are a list.
        say: pick.inBlock ? { kind: 'phrase', messageId } : { kind: 'list', listId },
        choice: { messageId, ...(params ? { params } : {}) },
        priority: priorityOf(priority),
        ...(opening ? { question: opening.exchange } : {}),
        ...(deflection ? { deflection } : {}),
      },
    };
  }
}

/** What running a row's or a beat's body produced. */
export interface RanBody {
  events: ISemanticEvent[];
  /** The phrase it picked as it ran, whether a block inside the body reached it, and the deflection that gave it. */
  pick?: ChosenPhrase & { inBlock: boolean; deflection?: PendingLine['deflection'] };
  /** The question it asks. */
  opening?: QuestionStatement;
  leaves: boolean;
  /** A topic row it steered to that has no line, and still asks or leaves. */
  wordless?: PendingLine['deflection'];
}

/** A question or a statement to somebody: its subject, and which of the two it is when that is known. */
type TopicQuestion = Pick<ConversationIntent, 'text' | 'topicEntityId'> & { type?: ConversationIntent['type'] };

/** Whether a topic row answers this act: `told about` TELL alone, `asked about` ASK alone (ADR-423 change 25). */
const answersAct = ({ by }: Pick<IRTopicRow, 'by'>, act: ConversationIntent['type'] | undefined): boolean =>
  by === undefined || act === undefined || act === (by === 'told' ? 'tell' : 'ask');

/** Every question a body asks, in order, inside its blocks too. */
function questionsIn(body: readonly IRStatement[]): QuestionStatement[] {
  return body.flatMap((stmt) => {
    if (stmt.kind === 'then-open') return [stmt];
    if (stmt.kind === 'select-strategy') return stmt.alternatives.flatMap(questionsIn);
    if (stmt.kind === 'select-on') return stmt.arms.flatMap((arm) => questionsIn(arm.body));
    return stmt.kind === 'ordinal' || stmt.kind === 'each' ? questionsIn(stmt.body) : [];
  });
}

type PhraseStatement = Extract<IRStatement, { kind: 'phrase' }>;
type DeflectStatement = Extract<IRStatement, { kind: 'deflect' }>;

/** The phrase a `chord.phrase` event names, with its values. */
function chosenPhraseOf(event: ISemanticEvent): ChosenPhrase {
  const { messageId, params } = event.data as { messageId: string; params?: Record<string, unknown> };
  return { messageId, ...(params ? { params } : {}) };
}
