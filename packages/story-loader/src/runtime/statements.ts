/**
 * statements.ts — the runtime's statements section.
 *
 * Statement execution: the start block, and every clause body — `say`,
 * `set`, `change`, `move` with its lifecycle and arrival, `remove` and the
 * gone check, `select` over its strategies, `refuse` and the veto it
 * becomes, `emit`, counters, timers, acts — run in one of three passes
 * (mutations, reports, or both) with select decisions ledgered so the
 * report pass replays the mutations pass.
 *
 * Public interface: StatementsSection.
 * Owner context: @sharpee/story-loader (one section of the Chord runtime).
 *
 * References:
 * - ADR-335 D1 — one module per runtime section over a shared core.
 */
import { worldIdOf } from '../identity.js';
import { authoredInitiativeFor, LOST_FACE_EVENT } from '@sharpee/character';
import { groupsHolding, type IRCondition, type IRStateGroup, type IRStatement, type IRValue, type Span } from '@sharpee/chord';
import type { ISemanticEvent } from '@sharpee/core';
import { SOUND_EVENT_TYPES, type Choice, type ISound } from '@sharpee/if-domain';
import { killPlayer } from '@sharpee/stdlib';
import { directionOfWord } from '../direction-words.js';
import { type CharacterModelTrait, type ConfidenceWord, type FactSource, type IFEntity, isAboardVehicle, MemoryBehavior, sendVehicle, setExpanseVisibility, setExpanseWind, setSails, startVehicle, stopVehicle, TraitType, VEHICLE_EVENT_TYPES, VEHICLE_REPORT_MESSAGES, VehicleTrait, WearableBehavior, type WearableTrait, WorldModel } from '@sharpee/world-model';
import { wireMemoryOfPlayer } from '../build/memory.js';
import { DecisionLedger, type CharacterTransition } from '../decisions.js';
import { LoadError } from '../errors.js';
import { EVENT_TRIGGERS } from '../event-contract.js';
import { translateEventId } from '../event-id-map.js';
import { PLATFORM_STATE_WRITES, type PlatformStateWrite } from '../platform-state-writes.js';
import { CHORD_GONE_PREFIX, CHORD_VISITED_PREFIX, counterKey, selectOccurrenceKey, stateGroupKey } from '../state-keys.js';
import { NO_WORDS_MESSAGE, isOneOfSeveral, ownTextKey } from '../text-values.js';
import { ExecContext, RefusalVeto, MOVE_ARRIVAL_DEPTH_CAP, type RuntimeCore } from './core.js';

/** Whether a statement, or one inside it, is `change the player to`. */
function saysWhoThePlayerIs(node: object): boolean {
  if ('kind' in node && node.kind === 'change-player') return true;
  return Object.values(node).some((child) => typeof child === 'object' && child !== null && saysWhoThePlayerIs(child));
}

export class StatementsSection {
  constructor(private readonly core: RuntimeCore) {}

  /**
   * Execute a statement tree. `phase` narrows which leaves act:
   * 'mutations' applies change/set/move only; 'reports' collects
   * phrase/emit/win/lose only; 'all' (rules) does both in source order.
   */
  /**
   * Run the story's `before the game starts` body against the fully built
   * world (ADR-327 D10).
   *
   * @param world the world every entity has already been built into
   * @param onSettled called once, when the block has said who the player is:
   *   the character models are built then, so the rest of the block can ask
   *   about a mood, a feeling or what somebody knows
   * @returns the events the block's effects produced — ordinarily none, since
   *   the block takes effect statements only (`analysis.start-block-narration`)
   */
  runStartBlock(world: WorldModel, onSettled: () => void = () => undefined): ISemanticEvent[] {
    this.core.assertBetweenTurns('runStartBlock');
    const block = this.core.ir.startBlock;
    if (!block) {
      onSettled();
      return [];
    }
    this.core.inStartBlock = true;
    try {
      // A story-owned context: no owner entity, so `it` is unbound — the same
      // shape a story-owned daemon body runs in.
      // The last line that says who the player is comes first, with all
      // before it, so that a memory of the player (ADR-418) is of whoever
      // begins as the player and the rest of the block finds it given.
      const settled = block.body.map(saysWhoThePlayerIs).lastIndexOf(true) + 1;
      const events = this.execStatements(block.body.slice(0, settled), { world });
      if (world.hasPlayerCharacter) wireMemoryOfPlayer(this.core.ir, world);
      onSettled();
      return [...events, ...this.execStatements(block.body.slice(settled), { world })];
    } finally {
      this.core.inStartBlock = false;
    }
  }

  /**
   * Make one mood or feeling change, or hold it when the start block writes it
   * before anyone has a character model. What the start block changes is how
   * people are when the story begins, so it is no change to report.
   */
  private transitionNow(
    stmt: Extract<IRStatement, { kind: 'change-mood' } | { kind: 'make-feeling' }>,
    ctx: ExecContext,
    ledger: DecisionLedger,
  ): CharacterTransition[] {
    if (!this.core.inStartBlock) return ledger.resolve(stmt, 'transition', () => this.core.phrases.execCharacterTransition(stmt, ctx));
    if (this.core.charactersBuilt) this.core.phrases.execCharacterTransition(stmt, ctx);
    else this.core.heldTransitions.push(() => void this.core.phrases.execCharacterTransition(stmt, ctx));
    return [];
  }

  /**
   * Make the mood and feeling changes the start block held, in the order it
   * wrote them. Called once the character models are built.
   *
   * @throws LoadError as `execCharacterTransition` does
   */
  applyHeldTransitions(): void {
    this.core.charactersBuilt = true;
    for (const change of this.core.heldTransitions.splice(0)) change();
  }

  /**
   * One memory statement (ADR-418 A2 to A4), through the memory behavior.
   *
   * @returns the event of the change, which has no message; none when nothing changed
   * @throws LoadError when the one named is not a person
   */
  private changeMemory(stmt: Extract<IRStatement, { kind: 'remember' | 'forget' | 'set-remembering' }>, ctx: ExecContext): ISemanticEvent[] {
    const { world } = ctx;
    const person = world.getEntity(this.core.evaluator.entityValue(stmt.person, ctx));
    if (!person?.has(TraitType.ACTOR)) throw new LoadError(`\`${person?.name}\` is not a person, and only a person remembers.`, stmt.span);
    if (stmt.kind === 'set-remembering') {
      if (stmt.to === 'stopped') return MemoryBehavior.stopRemembering(person);
      if (stmt.to === 'as-usual') return MemoryBehavior.startRemembering(person);
      return MemoryBehavior.rememberFor(person, stmt.to);
    }
    if (stmt.subject === null) return stmt.kind === 'remember' ? MemoryBehavior.rememberEverything(person, world) : MemoryBehavior.forgetEverything(person);
    const subject = this.core.evaluator.entityValue(stmt.subject, ctx);
    return stmt.kind === 'remember' ? MemoryBehavior.remember(person, subject, world) : MemoryBehavior.forget(person, subject);
  }

  /**
   * Run a step of a goal that is one of the story's own statements (ADR-423
   * changes 32 and 34). What it puts in the act queue, such as the room a
   * moved player comes to, is told in the same turn.
   *
   * @param statement the step's statement
   * @param ownerId whose goal it is, by world id
   * @param world the live world
   * @returns the events it made
   */
  runGoalStatement(statement: IRStatement, ownerId: string, world: WorldModel): ISemanticEvent[] {
    const queued = this.core.pendingActEvents.length;
    const events = this.execStatements([statement], { world, it: ownerId });
    return [...events, ...this.core.pendingActEvents.splice(queued)];
  }

  execStatements(
    body: IRStatement[],
    ctx: ExecContext,
    phase: 'all' | 'mutations' | 'reports' = 'all',
  ): ISemanticEvent[] {
    const events: ISemanticEvent[] = [];
    const ledger = ctx.ledger ?? DecisionLedger.live();
    // Statement `when` suffix (ratchet D7): the statement acts only if the
    // condition holds. ADR-289 D1 as amended — the truth is decided at this
    // statement's OWN position during the mutations pass and replayed in the
    // reports pass, so each line sees the effects of the lines above it and
    // both passes agree. (The comment that stood here claimed the passes
    // agree because the suffix runs before either phase's own mutations. That
    // is the guarantee that did not hold: `phrase … when it is armed`
    // followed by `change it to spent` emitted nothing, because by the reports
    // pass the mutation had already landed.)
    const whenHolds = (stmt: IRStatement & { stmtWhen?: IRCondition | null }): boolean => {
      const suffix = stmt.stmtWhen;
      if (!suffix) return true;
      return ledger.resolve(stmt, 'when', () => this.core.evaluator.evalCondition(suffix, ctx));
    };
    for (const stmt of body) {
      // Evaluated FIRST, before the phase gate, so the mutations pass decides
      // (and records) the suffix of a report-only statement at its position in
      // the sequence. Short-circuiting on `phase` here — as `phase !== '…' &&
      // whenHolds(stmt)` used to — would skip the recording pass entirely for
      // phrase/emit/win/lose/kill and leave the reports pass to re-derive.
      const holds = whenHolds(stmt);
      switch (stmt.kind) {
        case 'phrase':
          if (phase !== 'mutations' && holds) events.push(this.core.phrases.phraseEvent(stmt.phraseKey, ctx, stmt.params));
          break;
        case 'emit':
          // ADR-216: the payload evaluates live against the turn context —
          // literals as numbers/strings, value expressions through the
          // shared evaluator, arrays/objects recursively.
          // ADR-256: the Chord IR event id is dotless; translate it to the
          // platform runtime type here (media.* → dotted; author events pass
          // through). Not inside rawEvent — that also mints the internal
          // `chord.phrase` event, which must not be translated.
          if (phase !== 'mutations' && holds) events.push(this.core.rawEvent(translateEventId(stmt.event), this.core.phrases.emitPayload(stmt.payload, ctx)));
          break;
        case 'play-sound':
          // ADR-374 D6: one sound, two sides. The cue plays when the sound
          // has a file (ADR-216); the world sound is always made, from the
          // owner's room — a story-level clause plays where the player is —
          // and the engine's sound stage carries it to listeners (ADR-172).
          if (phase !== 'mutations' && holds) {
            if (stmt.src) events.push(this.core.rawEvent(translateEventId('media-sound-play'), { src: stmt.src }));
            const owner: IRValue = ctx.it ? { kind: 'it' } : { kind: 'player' };
            const sound: ISound = {
              sourceEntity: this.core.evaluator.entityValue(owner, ctx),
              sourceLocation: this.core.evaluator.evalValue({ kind: 'field', base: owner, field: 'location' }, ctx) as string,
              kind: stmt.sound,
              volumeTier: 'normal',
            };
            events.push(this.core.rawEvent(SOUND_EVENT_TYPES.EMITTED, { ...sound }));
          }
          break;
        case 'win':
        case 'lose':
          if (phase !== 'mutations' && holds) {
            if (stmt.phraseKey) events.push(this.core.phrases.phraseEvent(stmt.phraseKey, ctx));
            // `undefined` means the story had already ended this turn — the
            // first ending wins (ADR-347 D2d), so there is nothing to emit.
            const ended = this.core.host.triggerEnding(
              ctx.world,
              stmt.kind === 'win' ? 'victory' : 'defeat',
              this.core.turnNow(),
              stmt.phraseKey ?? undefined,
            );
            if (ended) events.push(ended);
          }
          break;
        case 'kill':
          // `kill the player` (ADR-227 Decision 4): terminal death via the
          // platform's killPlayer sink — the engine routes game-over off the
          // canonical if.event.player.died it returns; triggerEnding is NOT
          // called (a distinct lowering target from win/lose). The phrase
          // carries the death text; the cause derives from the phrase key.
          if (phase !== 'mutations' && holds) {
            if (stmt.phraseKey) events.push(this.core.phrases.phraseEvent(stmt.phraseKey, ctx));
            const player = ctx.world.playerCharacter;
            if (player) {
              const died = killPlayer(ctx.world, player, {
                cause: stmt.phraseKey ?? 'killed',
                terminal: true,
              });
              if (died) events.push(died);
            }
          }
          break;
        case 'change': {
          if (phase !== 'reports' && holds) {
            if (stmt.entity.kind === 'story') {
              // `change the story to <state>` — the story object's phase (D2).
              const set = this.groupToChange(this.core.ir.story.stateGroups, stmt.group, stmt.state, 'the story', stmt.span);
              if (!set) throw new LoadError(`\`${stmt.state}\` is not a state of the story.`, stmt.span);
              const key = stateGroupKey('story', set.name);
              this.checkForwardMarch(set, ctx.world.getStateValue(key), stmt.state, 'the story', stmt.span);
              ctx.world.setStateValue(key, stmt.state);
            } else {
              const irId = this.core.evaluator.ownerIrId(stmt.entity, ctx);
              const groups = this.core.ir.entities.find((e) => e.id === irId)?.stateGroups ?? [];
              const set = this.groupToChange(groups, stmt.group, stmt.state, ctx.world.getEntity(irId)?.name ?? irId, stmt.span);
              if (set) {
                this.checkForwardMarch(
                  set,
                  ctx.world.getStateValue(stateGroupKey(irId, set.name)),
                  stmt.state,
                  irId,
                  stmt.span,
                );
              }
              // A declared state wins the word. Otherwise a platform state
              // word is the paired trait's field, never a stored story state
              // that would answer `is <word>` for a trait nothing wrote.
              const platformWrite = set || stmt.group !== undefined ? undefined : PLATFORM_STATE_WRITES.get(stmt.state);
              if (platformWrite) {
                this.writePlatformState(ctx.world, irId, stmt.state, platformWrite, stmt.span);
              } else if (!set) {
                // The analyzer proves this for a named thing and for a
                // trait's composers. `the match` and a slot are only known
                // here, and storing the word would leave the thing in a
                // state it never declared, answering `is <word>` (GH #709).
                throw new LoadError(
                  `\`change\` to \`${stmt.state}\` needs \`${stmt.state}\` declared on ${ctx.world.getEntity(irId)?.name ?? irId}: it is on neither its \`states:\` line nor a trait it composes.`,
                  stmt.span,
                );
              } else {
                ctx.world.setStateValue(stateGroupKey(irId, set.name), stmt.state);
              }
            }
          }
          break;
        }
        case 'change-player': {
          // ADR-327 D9/D10 — one statement, two moments. Inside the start
          // block it IS the assignment, made through the world's one writer
          // (ADR-390 D1/D3) so the role is a world fact from this line on and
          // `createPlayer` is a lookup. Anywhere else it is a request the
          // engine drains at turn end, because the loader holds no engine
          // handle (the `triggerEnding` seam).
          if (holds) {
            if (this.core.inStartBlock) {
              // A state change: it belongs to the mutations pass.
              if (phase !== 'reports') {
                const holderId = this.core.evaluator.entityValue(stmt.entity, ctx);
                // The first line is the set; a later conditional line is a change.
                if (ctx.world.hasPlayerCharacter) ctx.world.changePlayer(holderId);
                else ctx.world.setPlayer(holderId);
              }
            } else if (phase !== 'mutations') {
              // A signal for the engine to act on at the turn boundary, so it
              // rides the REPORTS pass — the mutations pass's events are
              // recorded and dropped, which is where this request went missing.
              const targetId = this.core.evaluator.entityValue(stmt.entity, ctx);
              if (targetId) {
                events.push(this.core.rawEvent('if.event.player.switch_requested', { entityId: targetId }));
              }
            }
          }
          break;
        }
        case 'move': {
          if (phase !== 'reports' && holds) {
            const thing = this.core.evaluator.entityValue(stmt.entity, ctx);
            this.moveWithLifecycle(thing, this.resolvePlace(stmt.place, ctx, thing), ctx);
          }
          break;
        }
        case 'wear':
        case 'take-off': {
          // ADR-325 Amendment W1: a put in the `move` family — no narration
          // of its own. `wear` (W1b): off another wearer first, into the
          // actor's hands through the move lifecycle if not already held
          // (witness rows fire as `move … to <actor>` fires them), then the
          // trait flips; already worn by this actor is a no-op. `take-off`
          // (W1c): the trait flips back and the item stays held; not worn
          // by this actor is a no-op.
          if (phase !== 'reports' && holds) {
            const actorId = this.core.evaluator.entityValue(stmt.actor, ctx);
            const itemId = this.core.evaluator.entityValue(stmt.item, ctx);
            const actor = ctx.world.getEntity(actorId);
            const item = ctx.world.getEntity(itemId);
            if (!actor || !item) throw new LoadError('`make … wear` names an actor and a garment.', stmt.span);
            const wearable = item.get(TraitType.WEARABLE) as WearableTrait | undefined;
            if (!wearable) throw new LoadError(`\`${item.name}\` is not wearable.`, stmt.span);
            if (stmt.kind === 'wear') {
              if (wearable.worn && wearable.wornBy === actor.id) break;
              if (wearable.worn && wearable.wornBy) {
                const other = ctx.world.getEntity(wearable.wornBy);
                if (other) WearableBehavior.remove(item, other);
              }
              if (ctx.world.getLocation(item.id) !== actor.id) this.moveWithLifecycle(item.id, actor.id, ctx);
              WearableBehavior.wear(item, actor);
            } else if (wearable.worn && wearable.wornBy === actor.id) {
              WearableBehavior.remove(item, actor);
            }
          }
          break;
        }
        case 'know': {
          // ADR-400 D12: the character holds the topic from here on. What it
          // held already stays as it was learned. Narrates nothing.
          if (phase !== 'reports' && holds) {
            const learner = ctx.world.getEntity(this.core.evaluator.entityValue(stmt.character, ctx));
            const model = learner?.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait | undefined;
            if (!model) throw new LoadError('`make … know` names a character with a character line.', stmt.span);
            if (!model.knows(stmt.topic)) {
              model.addFact(stmt.topic, stmt.source as FactSource, stmt.confidence as ConfidenceWord, this.core.dialogueTurn(ctx.world));
            }
          }
          break;
        }
        case 'remember':
        case 'forget':
        case 'set-remembering': {
          // The events wait in the act buffer, because a mutations pass drops
          // what it returns. The start block runs before any turn, so its
          // change is how the person is when the story begins.
          if (phase !== 'reports' && holds) {
            const changed = this.changeMemory(stmt, ctx);
            if (!this.core.inStartBlock) this.core.pendingActEvents.push(...changed);
          }
          break;
        }
        case 'act': {
          // ADR-329 D4: one action, now, as the named character, through the
          // engine's execution entry. Runs ONCE — in a single pass, or the
          // mutations pass of a two-pass body. Its events were applied inside
          // the entry, so they never join this body's return (an action's or
          // a handler's return is re-applied); they wait in the act buffer
          // for the flush plugin, which lands them right after the report
          // that caused them — or for the drain daemon, on the tick.
          if (phase !== 'reports' && holds) {
            for (const e of this.core.timers.performAct(stmt, ctx)) this.core.pendingActEvents.push(e);
          }
          break;
        }
        case 'remove': {
          if (phase !== 'reports' && holds) {
            const thing = this.core.evaluator.entityValue(stmt.entity, ctx);
            // ADR-325 Z6 as amended (GH #345, #330): `remove` marks the
            // entity GONE rather than destroying it — offstage through the
            // move lifecycle (which narrates `disappeared` exactly as
            // `move … offstage` does), plus the gone flag. Conditions that
            // still name it evaluate; nothing throws.
            this.markGone(thing, ctx);
          }
          break;
        }
        case 'set': {
          if (phase !== 'reports' && holds) {
            const value = this.core.evaluator.evalValue(stmt.value, ctx);
            if (stmt.target.kind === 'field' && stmt.target.field === 'landing') {
              // `set <region>'s landing to <room>` (ADR-325 D5).
              const regionId = this.core.evaluator.entityValue(stmt.target.base, ctx);
              if (typeof value !== 'string' || !ctx.world.getEntity(value)?.has(TraitType.ROOM)) {
                throw new LoadError('A landing is set to a room.', stmt.span);
              }
              this.core.evaluator.setLanding(regionId, value, ctx.world);
            } else if (stmt.target.kind === 'field') {
              // Trait data fields (`set its treats to 3`) write the entity's
              // chord trait instance — world state via traits (AC-6-safe).
              const baseId = this.core.evaluator.entityValue(stmt.target.base, ctx);
              this.core.dispatchVerbs.writeChordTraitField(ctx.world, baseId, stmt.target.field, value, stmt.span);
            } else {
              throw new LoadError('`set` targets a trait data field.', stmt.span);
            }
          }
          break;
        }
        case 'award': {
          if (phase !== 'reports' && holds) {
            // `award <score>` — dedup by identity (ADR-129), so repeat
            // awards are no-ops and `, once` is automatic. Names arrive
            // owner-qualified from the analyzer (ratchet D12).
            if (stmt.expression.length !== 1) {
              throw new LoadError('Only `award <score-name>` is supported (expression awards are later scope).', stmt.span);
            }
            const name = stmt.expression[0];
            const worth = this.core.scoreWorth.get(name);
            if (worth === undefined) {
              throw new LoadError(`\`${name}\` is not a declared score.`, stmt.span);
            }
            // A trait's score is one for each thing that carries it (ADR-423
            // change 35). `it` is the carrier in a trait's clause.
            const earned = name.startsWith('trait.') && ctx.it !== undefined ? `${name}@${worldIdOf(ctx.world, ctx.it) ?? ctx.it}` : name;
            ctx.world.awardScore(earned, worth, earned);
          }
          break;
        }
        case 'timer': {
          // ADR-325 D3c: the five verbs. `interrupt` expires the timer now
          // and fires its expiry clauses in place — decided once in the
          // mutations pass, their narration replayed to the reports pass.
          if (!holds) break;
          const fired = ledger.resolve(stmt, 'expiry', () =>
            this.core.timers.runTimerVerb(stmt.verb, this.core.evaluator.timerKeyOf(stmt.name, stmt.owner, ctx), ctx));
          if (phase !== 'mutations') events.push(...fired);
          break;
        }
        case 'vehicle-start':
        case 'vehicle-stop':
        case 'vehicle-send': {
          // ADR-366 D5f: the driving statements set the vehicle's machine
          // state through the vehicle behavior; stepping is the machine's
          // per-turn work. A refused start of a one-way line at its end is
          // reported with the stock `vehicle-at-end` (ADR-366 D7a, GH #600)
          // to a player aboard or in the vehicle's room; every other refusal
          // is the analyzer's to have caught, so nothing is thrown.
          if (phase !== 'reports' && holds) {
            const vehicle = ctx.world.getEntity(this.core.evaluator.entityValue(stmt.vehicle, ctx));
            if (!vehicle) throw new LoadError('A vehicle statement names an entity that was never built.', stmt.span);
            if (stmt.kind === 'vehicle-start') {
              // ADR-375 D2: a bearing in degrees, or a compass word as the platform's constant (D15).
              const started = startVehicle(ctx.world, vehicle, stmt.bearing ?? (stmt.heading === undefined ? undefined : directionOfWord(stmt.heading)));
              if (!started && vehicle.get(VehicleTrait)?.movement?.kind === 'line') this.reportVehicleAtEnd(vehicle, ctx.world);
            } else if (stmt.kind === 'vehicle-stop') {
              stopVehicle(vehicle);
            } else if (stmt.to.kind === 'cell') {
              // ADR-376 D3: a course for a cell of the vehicle's expanse.
              sendVehicle(ctx.world, vehicle, { x: stmt.to.x, y: stmt.to.y });
            } else {
              sendVehicle(ctx.world, vehicle, this.core.evaluator.entityValue(stmt.to.room, ctx));
            }
          }
          break;
        }
        case 'raise':
        case 'lower': {
          // ADR-264 D2: additive counter mutation with silent two-sided clamp.
          if (phase !== 'reports' && holds) {
            const ownerIrId = stmt.owner === null ? null : this.core.evaluator.ownerIrId(stmt.owner, ctx);
            const key = counterKey(stmt.counter, ownerIrId ?? undefined);
            const bounds = this.core.phrases.counterBounds(stmt.counter, ownerIrId);
            const current = Number(ctx.world.getStateValue(key) ?? 0);
            let next = current + (stmt.kind === 'raise' ? stmt.amount : -stmt.amount);
            if (bounds) {
              if (bounds.lo !== null && next < bounds.lo) next = bounds.lo;
              if (bounds.hi !== null && next > bounds.hi) next = bounds.hi;
            }
            ctx.world.setStateValue(key, next);
          }
          break;
        }
        case 'set-counter': {
          // ADR-325 D4: absolute tally assignment, clamped like raise/lower.
          if (phase !== 'reports' && holds) {
            const ownerIrId = stmt.owner === null ? null : this.core.evaluator.ownerIrId(stmt.owner, ctx);
            const key = counterKey(stmt.counter, ownerIrId ?? undefined);
            const bounds = this.core.phrases.counterBounds(stmt.counter, ownerIrId);
            let next = stmt.value;
            if (bounds) {
              if (bounds.lo !== null && next < bounds.lo) next = bounds.lo;
              if (bounds.hi !== null && next > bounds.hi) next = bounds.hi;
            }
            ctx.world.setStateValue(key, next);
          }
          break;
        }
        case 'refuse':
          // The refusal partition is consumed by findRefusal (validate
          // phase); nothing to do in execute/report passes.
          break;
        case 'change-mood':
        case 'make-feeling': {
          // The person's character model changes once, in the mutations pass.
          // What changed is an author-channel row for each change (ADR-310
          // D11), never player prose (D12), and the reports pass emits it. An
          // `each` body remembers nothing between the passes, so its rows wait
          // in the act buffer, as a memory's do.
          const changes = phase === 'reports' ? ledger.remembered(stmt, 'transition') ?? []
            : holds ? this.transitionNow(stmt, ctx, ledger) : [];
          const rows = changes.map((change): ISemanticEvent => ({
            id: `chord-${change.type}-${this.core.eventSeq++}`,
            type: change.type,
            timestamp: Date.now(),
            entities: { actor: change.actor },
            data: { ...change.data },
          }));
          if (phase !== 'mutations') events.push(...rows);
          else if (ledger.isLive) this.core.pendingActEvents.push(...rows);
          break;
        }
        case 'lose-face':
          // ADR-423 change 34: the event is the act. It has no message, it
          // happens where the person is at this line, and act detection makes
          // it known to whoever perceives it. It waits in the act queue, as a
          // memory's does, because a clause's own events are told from the
          // room of whoever acted.
          if (phase !== 'reports' && holds) {
            const person = this.core.evaluator.entityValue(stmt.person, ctx);
            const place = ctx.world.getContainingRoom(person)?.id;
            this.core.pendingActEvents.push({
              ...this.core.rawEvent(LOST_FACE_EVENT, { act: stmt.act }),
              entities: { actor: person, ...(place !== undefined ? { location: place } : {}) },
            });
          }
          break;
        case 'select-on': {
          const decided = ledger.resolve(stmt, 'arm', () => this.decideSelectOn(stmt, ctx));
          const arm = stmt.arms.find((a) => a.value === decided);
          if (arm) events.push(...this.execStatements(arm.body, ctx, phase));
          break;
        }
        case 'select-strategy': {
          // ADR-289 D1: the counter is consumed by the mutations pass, at this
          // position, and the index replayed to the reports pass. Deciding in
          // both passes is the H1 double-advance.
          const index = ledger.resolve(stmt, 'alternative', () => this.decideStrategy(stmt, ctx));
          const alternative = stmt.alternatives[index];
          if (alternative) events.push(...this.execStatements(alternative, ctx, phase));
          break;
        }
        case 'ordinal': {
          const met = ledger.resolve(stmt, 'ordinalMet', () => ctx.occurrence === stmt.ordinal);
          if (met) {
            events.push(...this.execStatements(stmt.body, ctx, phase));
          }
          break;
        }
        case 'each':
          // E3 (ratchet 2026-07-12): run the body once per matching entity
          // in creation order, `the match` bound to it; `it` and every
          // other binding pass through untouched. Empty set = no-op.
          //
          // ADR-289 D1: the match SET is recorded (one answer, keyed by this
          // statement), but the BODY runs under a live ledger in both passes.
          // The record is keyed by statement identity alone, so recording
          // inside the body would hand every iteration the last iteration's
          // answer. Live-in-both-passes is how `each` bodies behaved before
          // the ledger existed; the two passes may disagree there, and that
          // is D1's one recorded gap.
          for (const irId of this.eachMatches(stmt, ctx)) {
            events.push(...this.execStatements(stmt.body, { ...ctx, match: irId, ledger: DecisionLedger.live() }, phase));
          }
          break;
        case 'expanse-visibility': {
          // ADR-376 D6: the cap on every looker's sight in the expanse, for
          // fog and night; trait data, so it rides a save.
          if (phase !== 'reports' && holds) {
            const expanse = ctx.world.getEntity(this.core.evaluator.entityValue(stmt.expanse, ctx));
            if (!expanse || !setExpanseVisibility(expanse, stmt.value)) {
              throw new LoadError('`set … visibility` names an entity that is not an expanse, or a visibility below zero.', stmt.span);
            }
          }
          break;
        }
        case 'expanse-wind': {
          // ADR-375 D4: the wind an expanse carries — the sailing table reads it live.
          if (phase !== 'reports' && holds) {
            const expanse = ctx.world.getEntity(this.core.evaluator.entityValue(stmt.expanse, ctx));
            if (!expanse || !setExpanseWind(expanse, stmt.wind === 'calm' ? 'calm' : stmt.wind.bearing)) {
              throw new LoadError('`set … wind` names an entity that is not an expanse, or a bearing outside 0 to 359.', stmt.span);
            }
          }
          break;
        }
        case 'vehicle-sails': {
          // ADR-375 D7: the current setting, read from the next step.
          if (phase !== 'reports' && holds) {
            const vehicle = ctx.world.getEntity(this.core.evaluator.entityValue(stmt.vehicle, ctx));
            if (!vehicle || !setSails(vehicle, stmt.setting)) throw new LoadError(`\`set … sails to ${stmt.setting}\` names a setting the vehicle does not declare.`, stmt.span);
          }
          break;
        }
        case 'then-open':
          // The words come first, so the question waits for the reports.
          if (!holds || phase === 'mutations') break;
          if (ctx.questions) ctx.questions.push(stmt);
          else events.push(...this.core.threads.askPlayer(stmt, ctx));
          break;
        case 'deflect':
        case 'leave':
        case 'hold-tongue':
          // ADR-320 conversation statements are extracted by the dialogue
          // dispatch paths before a body reaches this walker (`hold-tongue`
          // never leaves authoredInitiativeFor). Reaching one here is rogue
          // IR — loud failure, never a silent fallthrough (Phase 7 design §7).
          throw new LoadError(
            `Conversation statement \`${stmt.kind}\` outside dialogue dispatch.`,
            stmt.span,
          );
        default: {
          // Unreachable at runtime; exists so the compiler proves every IR
          // statement kind is executed by this walker.
          const unhandled: never = stmt;
          throw new Error(`Unhandled statement kind: ${(unhandled as { kind: string }).kind}`);
        }
      }
    }
    // Z3: witnessed lifecycle narration enqueued during mutation phases
    // (move/remove above; the removal observer) lands in the next report-
    // collecting pass. Mutations-only passes never drain — their return
    // value is discarded by the interceptor call sites.
    if (phase !== 'mutations') events.push(...this.core.phrases.drainChannelEvents());
    return events;
  }

  /**
   * Z3: `move` with lifecycle narration (D11, as amended by ADR-328 D3).
   * `exited` fires for the mover's SOURCE room at the transition (when the
   * move really changes rooms); `entered` for the DESTINATION room after
   * arrival. Both rows fire wherever the player is, each stamped with its
   * room; the engine tags `presence` and the client hides what the player
   * was absent from. Narration is enqueued, never emitted inline from the
   * mutation pass. Moving the player itself never narrates.
   *
   * @param thingWorldId the moved entity's world id
   * @param placeWorldId the destination's world id
   * @param ctx the executing context (live world)
   */
  /**
   * Resolve a `move` destination (ADR-325 D1–D2) to a world id, or null for
   * `offstage`. A possessive `location` whose owner is offstage has no
   * place to move to: a diagnostic naming the owner, never a silent no-op.
   */
  private resolvePlace(place: IRValue, ctx: ExecContext, moverWorldId: string): string | null {
    if (place.kind === 'symbol' && place.name === 'offstage') return null;
    if (place.kind === 'symbol' && place.name === 'adjacent-room') {
      // ADR-326 D1–D3: drawn at effect time from the mover's own room.
      const drawn = this.core.evaluator.drawAdjacentRoom(moverWorldId, ctx.world);
      if (drawn === undefined) {
        const mover = ctx.world.getEntity(moverWorldId);
        const roomId = ctx.world.getContainingRoom(moverWorldId)?.id ?? ctx.world.getLocation(moverWorldId);
        const room = roomId ? ctx.world.getEntity(roomId) : undefined;
        throw new LoadError(
          `Cannot move ${mover?.name ?? moverWorldId} to a random adjacent room — no exit from ${room?.name ?? 'its location'} is traversable right now.`,
        );
      }
      return drawn;
    }
    const resolved = this.core.evaluator.evalValue(place, ctx);
    if (typeof resolved === 'string' && ctx.world.getEntity(resolved)) {
      // ADR-325 D5: a region with a landing is a place — land there.
      return this.core.evaluator.drawLanding(resolved, ctx.world) ?? resolved;
    }
    if (place.kind === 'field' && place.field === 'location') {
      const ownerId = this.core.evaluator.evalValue(place.base, ctx);
      const owner = typeof ownerId === 'string' ? ctx.world.getEntity(ownerId) : undefined;
      const name = owner?.name ?? 'the owner';
      throw new LoadError(`Cannot move to ${name}'s location — ${name} is offstage.`);
    }
    throw new LoadError(`Expected a place, got \`${String(resolved)}\`.`);
  }

  /**
   * Move an entity and enqueue its lifecycle narration: `exited` for the
   * room it leaves, `entered` for the room it arrives in, and `disappeared`
   * (ADR-325 D2, the same row `remove` uses) when it goes offstage — each
   * tagged by room (ADR-328 D3), none dropped. `placeWorldId` null detaches
   * the entity (offstage).
   */
  /**
   * Take an entity out of play (ADR-325 Z6 as amended, GH #345): move it
   * offstage through the ordinary move lifecycle — the `disappeared` row
   * fires for whoever witnessed it — and stamp the gone flag under its IR
   * id. The entity stays in the world: conditions naming it evaluate
   * (`is here` false, `has` false, location nowhere), its states read as
   * last set, and a save carries the flag. Already gone → nothing happens.
   * A non-story entity (no IR id) is only moved offstage.
   *
   * @param worldId the entity to remove
   * @param ctx the executing clause's context
   */
  private markGone(worldId: string, ctx: ExecContext): void {
    if (ctx.world.getStateValue(CHORD_GONE_PREFIX + worldId) === true) return;
    this.moveWithLifecycle(worldId, null, ctx);
    ctx.world.setStateValue(CHORD_GONE_PREFIX + worldId, true);
  }

  /** True while a Chord `remove` has taken the entity out of play. */
  isGone(worldId: string, world: WorldModel): boolean {
    return world.getStateValue(CHORD_GONE_PREFIX + worldId) === true;
  }

  private moveWithLifecycle(thingWorldId: string, placeWorldId: string | null, ctx: ExecContext): void {
    const world = ctx.world;
    const roomOf = (id: string): string | undefined =>
      world.getContainingRoom(id)?.id ?? world.getLocation(id);
    const fromRoom = roomOf(thingWorldId);
    // ADR-376 D9: only an open vehicle or a floating thing has a place in an
    // expanse; anything else the story moves there is lost — offstage, with
    // the stock `lost-overboard` unless the thing's own phrase says how.
    if (placeWorldId !== null && this.lostInExpanse(thingWorldId, placeWorldId, world)) {
      this.reportLostOverboard(thingWorldId, placeWorldId, world);
      placeWorldId = null;
    }
    world.moveEntity(thingWorldId, placeWorldId);
    const toRoom = roomOf(thingWorldId);
    // A move back into the world revives a gone entity (ADR-325 Z6 as
    // amended): the flag is the story's "over", and a later `move` unsays it.
    if (placeWorldId !== null && world.getStateValue(CHORD_GONE_PREFIX + thingWorldId) === true) {
      world.setStateValue(CHORD_GONE_PREFIX + thingWorldId, false);
    }

    this.witnessMove(thingWorldId, placeWorldId, fromRoom, toRoom, world);

    if (fromRoom === toRoom) return; // not a room transition — no arrival, no departure

    const isPlayer = thingWorldId === world.playerCharacter.id;
    if (toRoom !== undefined) {
      // ADR-327 D5: an arrival is an arrival, walked or moved — a room
      // transition fires the destination's entering clauses and every
      // `when <entity> moves` clause for the mover, whoever the mover is.
      // The order is the walked one (GH #367): for the PLAYER, the room is
      // described first (GH #331's real looking action, run as the player
      // through the engine's execution entry) — every level of a re-entry
      // chain, exactly as each walked arrival of a bounce describes — and
      // the arrival clauses' narration follows it on the same deferred queue.
      const deferred = isPlayer && this.core.executionEntry !== null;
      if (isPlayer) world.setStateValue(CHORD_VISITED_PREFIX + toRoom, true); // GH #368
      if (deferred) this.describeArrival(thingWorldId);
      this.fireMoveArrival(thingWorldId, fromRoom, toRoom, world, deferred);
    } else if (fromRoom !== undefined) {
      // GH #373: a move OFFSTAGE completes a move too (ADR-325 D3h as
      // amended) — the mover's `when <entity> moves` clauses fire, with no
      // destination and so no entering clause. `remove` arrives here as
      // well: it is the same lifecycle (ADR-325 Z6 as amended).
      this.fireMoveDeparture(thingWorldId, fromRoom, world);
    }
  }

  /** Whether a move into `placeWorldId` would drop the thing into an expanse it cannot float in (ADR-376 D9). */
  private lostInExpanse(thingWorldId: string, placeWorldId: string, world: WorldModel): boolean {
    const place = world.getEntity(placeWorldId);
    if (!place?.has(TraitType.EXPANSE)) return false;
    const thing = world.getEntity(thingWorldId);
    if (!thing || thing.has(TraitType.FLOATING) || thing.has(TraitType.ACTOR)) return false;
    return thing.get(VehicleTrait)?.movement?.kind !== 'open';
  }

  /**
   * The `lost-overboard` report (ADR-376 D9): the thing's own `phrase
   * lost-overboard` when written, else the stock line under dropping, told
   * in the expanse room so whoever is there reads it.
   */
  private reportLostOverboard(thingWorldId: string, expanseWorldId: string, world: WorldModel): void {
    const own = this.core.phrases.channelEvent(thingWorldId, 'lost-overboard', world);
    const thing = world.getEntity(thingWorldId);
    const event: ISemanticEvent = own ?? {
      id: `lost-overboard-${thingWorldId}-${Date.now()}`,
      type: 'if.event.lost_overboard',
      timestamp: Date.now(),
      entities: { target: thingWorldId },
      data: { messageId: 'if.action.dropping.lost_overboard', params: { item: thing?.name ?? thingWorldId }, itemId: thingWorldId, expanseId: expanseWorldId },
      tags: ['expanse'],
    };
    this.core.phrases.enqueueChannelEvent({
      ...event,
      entities: { ...event.entities, actor: event.entities?.actor ?? thingWorldId, location: expanseWorldId },
    });
  }

  /**
   * The `vehicle-at-end` report (ADR-366 D7a, GH #600): a one-way line's
   * `start` at its end is refused, and a player aboard or in the vehicle's
   * room reads the stock line under going.
   */
  private reportVehicleAtEnd(vehicle: IFEntity, world: WorldModel): void {
    const player = world.playerCharacter;
    const location = world.getLocation(vehicle.id);
    if (!player || location === undefined) return;
    if (!isAboardVehicle(world, player.id, vehicle.id) && world.getContainingRoom(player.id)?.id !== location) return;
    this.core.phrases.enqueueChannelEvent({
      id: `vehicle-at-end-${vehicle.id}-${Date.now()}`,
      type: VEHICLE_EVENT_TYPES.REACHED_END,
      timestamp: Date.now(),
      entities: { target: vehicle.id, location },
      data: { messageId: VEHICLE_REPORT_MESSAGES.AT_END, params: { vehicle: vehicle.name }, vehicleId: vehicle.id },
      tags: ['vehicle'],
    });
  }

  /**
   * Describe the player's surroundings after an authorial move (GH #331):
   * runs `if.action.looking` as the player through the engine's execution
   * entry and queues its events for the act flush. A no-op before the
   * engine is ready (a `before the game starts` move — the boot look
   * describes the start room anyway).
   *
   * @param playerId the player's world id, the mover
   */
  private describeArrival(playerId: string): void {
    if (!this.core.executionEntry) return;
    for (const e of this.core.executionEntry(playerId, 'if.action.looking').events) this.core.pendingActEvents.push(e);
  }

  /**
   * Fire the mover's `when <entity> moves` clauses for a move offstage (GH
   * #373; ADR-325 D3h as amended): the completed move's event carries the
   * source room and no destination, so `enteringDestination` reads nothing
   * and no room's entering clause can match — only the move clauses run.
   * Their narration is channel narration, drained by the enclosing report
   * pass like any witnessed row. Counts against the re-entry cap so a
   * watcher that moves the mover back and forth cannot recurse unbounded.
   *
   * @param actorId the mover's world id
   * @param fromRoom the room the mover left
   * @param world the live world
   * @throws LoadError `runtime.move-arrival-reentry` past 8 nested firings
   */
  private fireMoveDeparture(actorId: string, fromRoom: string, world: WorldModel): void {
    if (this.core.moveArrivalDepth >= MOVE_ARRIVAL_DEPTH_CAP) {
      const chain = [...this.core.moveArrivalChain, 'offstage'].map((id) => world.getEntity(id)?.name ?? id).join(' → ');
      throw new LoadError(
        `runtime.move-arrival-reentry: a \`move\` re-entered ${MOVE_ARRIVAL_DEPTH_CAP} times (${chain}) — a \`when … moves\` clause keeps moving something whose move fires it again.`,
      );
    }
    const event: ISemanticEvent = {
      id: `chord-move-departure-${++this.core.eventSeq}`,
      type: EVENT_TRIGGERS.entering,
      timestamp: Date.now(),
      entities: { actor: actorId },
      data: { actorId, fromRoom, toRoom: undefined },
    };
    this.core.moveArrivalDepth++;
    this.core.moveArrivalChain.push('offstage');
    try {
      for (const e of this.core.moveClauses.fireMoveClauses(world, event)) this.core.phrases.enqueueChannelEvent(e);
    } finally {
      this.core.moveArrivalDepth--;
      this.core.moveArrivalChain.pop();
    }
  }

  /**
   * The `exited`/`entered`/`disappeared` rows for a move (ADR-325 D2, Z3),
   * as amended by ADR-328 D3: both rows fire on every room transition,
   * each stamped with the room it happened in (`exited`/`disappeared` the
   * source, `entered` the destination) and the mover as actor. The engine
   * tags `presence` from that room and the client hides what the player
   * was absent from — the rows are no longer dropped here, so the
   * `(owner, channel)` Choice counters advance off-stage.
   */
  private witnessMove(
    thingWorldId: string,
    placeWorldId: string | null,
    fromRoom: string | undefined,
    toRoom: string | undefined,
    world: WorldModel,
  ): void {
    if (thingWorldId === world.playerCharacter.id) return; // the player's own move narrates as travel
    const irId = thingWorldId;
    if (fromRoom === toRoom) return; // not a room transition — nothing to witness
    const placed = (event: ISemanticEvent | null, room: string): void => {
      if (!event) return;
      this.core.phrases.enqueueChannelEvent({
        ...event,
        entities: { ...event.entities, actor: event.entities?.actor ?? thingWorldId, location: room },
      });
    };
    if (fromRoom !== undefined) {
      placed(this.core.phrases.channelEvent(irId, placeWorldId === null ? 'disappeared' : 'exited', world), fromRoom);
    }
    if (toRoom !== undefined) {
      placed(this.core.phrases.channelEvent(irId, 'entered', world), toRoom);
    }
  }

  /**
   * Fire the loader's own arrival for a `move` (ADR-327 D5): the destination
   * room's `entering` event clauses and the `when <entity> moves` clauses,
   * exactly as a walked arrival's `actor_moved` would through the engine's
   * chain — but fired here, not emitted, so the engine never fires them a
   * second time.
   *
   * Where the clauses' narration lands (GH #367): for another mover it is
   * channel narration, drained by the enclosing report pass (the Z3 sink).
   * For the player (`deferred`) it joins the act queue BEHIND the room
   * description `describeArrival` just pushed, so the flush narrates the
   * room, then what happens in it — the walked order. A clause body's own
   * narration is spliced in at the position the queue had before the body
   * ran, ahead of anything a nested move inside the body deferred: a body
   * that says a phrase and then moves the player keeps the phrase before
   * the nested arrival, the same contract the acting statement has.
   *
   * @param actorId the mover's world id
   * @param fromRoom the room left, if any
   * @param toRoom the room arrived in
   * @param world the live world
   * @param deferred true to route the narration to the act queue (the player, engine ready)
   * @throws LoadError `runtime.move-arrival-reentry` past 8 nested arrivals
   */
  private fireMoveArrival(actorId: string, fromRoom: string | undefined, toRoom: string, world: WorldModel, deferred: boolean): void {
    if (this.core.moveArrivalDepth >= MOVE_ARRIVAL_DEPTH_CAP) {
      const chain = [...this.core.moveArrivalChain, toRoom].map((id) => world.getEntity(id)?.name ?? id).join(' → ');
      throw new LoadError(
        `runtime.move-arrival-reentry: a \`move\` arrival re-entered ${MOVE_ARRIVAL_DEPTH_CAP} times (${chain}) — an entering clause keeps moving the arriver into a room whose entering clause moves them again.`,
      );
    }
    const event: ISemanticEvent = {
      id: `chord-move-arrival-${++this.core.eventSeq}`,
      type: EVENT_TRIGGERS.entering,
      timestamp: Date.now(),
      entities: { actor: actorId },
      data: { actorId, fromRoom, toRoom },
    };
    this.core.moveArrivalDepth++;
    this.core.moveArrivalChain.push(toRoom);
    try {
      const mark = this.core.pendingActEvents.length;
      const produced = [...this.core.eventClauses.fireEventClauses(world, event), ...this.core.moveClauses.fireMoveClauses(world, event)];
      if (deferred) {
        this.core.pendingActEvents.splice(mark, 0, ...produced);
      } else {
        for (const e of produced) this.core.phrases.enqueueChannelEvent(e);
      }
    } finally {
      this.core.moveArrivalDepth--;
      this.core.moveArrivalChain.pop();
    }
  }

  /**
   * The group a `change` writes: the one the statement names, or the one
   * that has the word. Undefined when the owner has no such state.
   *
   * @throws LoadError when the bare word is in two groups of the owner. The
   *   compiler refuses that for a thing it knows; `the match` and a slot are
   *   known only here.
   */
  private groupToChange(groups: readonly IRStateGroup[], named: string | undefined, state: string, owner: string, span: Span): IRStateGroup | undefined {
    const meant = named === undefined ? groupsHolding(groups, state) : groups.filter((g) => g.name === named && g.states.includes(state));
    if (meant.length > 1) {
      throw new LoadError(`\`${state}\` is a state in more than one group of ${owner} (${meant.map((g) => g.name).join(', ')}): name the group in the \`change\`.`, span);
    }
    return meant[0];
  }

  /**
   * `change <thing> to <platform state word>` on a thing that declares no
   * state of that name: write the paired trait's field. The analyzer refuses
   * the statement where it can see the thing lacks the trait; `the match` and
   * a slot are only known here.
   *
   * @param world the world the thing lives in
   * @param irId the thing's id (its IR id is its world id)
   * @param state the platform state word
   * @param write the word's row of PLATFORM_STATE_WRITES
   * @param span the statement's span, for the error
   * @throws LoadError when the thing does not carry the paired trait
   */
  private writePlatformState(world: WorldModel, irId: string, state: string, write: PlatformStateWrite, span?: Span): void {
    const entity = world.getEntity(irId);
    if (!entity || !entity.has(write.traitType)) {
      throw new LoadError(
        `\`change\` to \`${state}\` needs \`${write.traitName}\` composed on ${entity?.name ?? irId}, or \`${state}\` on its \`states:\` line.`,
        span,
      );
    }
    write.set(entity);
  }

  /**
   * D4 forward-march, runtime half: within a non-reversible set, `change`
   * may only move forward in declaration order. (The analyzer catches the
   * statically provable case — change-to-initial; this catches the rest
   * with the live current state.) Cross-set transitions and same-state
   * no-ops pass.
   */
  private checkForwardMarch(
    { name, states, reversible }: IRStateGroup,
    current: unknown,
    target: string,
    ownerDesc: string,
    span?: import('@sharpee/chord').Span,
  ): void {
    if (reversible || typeof current !== 'string') return;
    const from = states.indexOf(current);
    const to = states.indexOf(target);
    if (from >= 0 && to >= 0 && to < from) {
      throw new LoadError(
        `\`change\` to \`${target}\` moves ${ownerDesc} backward in a forward-only set (currently \`${current}\`) — declare the set as \`${name === null ? '' : `${name} `}states, reversible: ${states.join(', ')}\` to permit back-transitions.`,
        span,
      );
    }
  }

  /**
   * Leading-refusal scan (§5.4 validate partition): unconditional `refuse`,
   * `must` requirements (refuse when the requirement FAILS, ratchet D6),
   * and `refuse when` prohibitions (refuse when the hazard HOLDS) — checked
   * in source order until the first non-refusal statement.
   */
  findRefusal(body: IRStatement[], ctx: ExecContext): RefusalVeto | null {
    for (const stmt of body) {
      if (stmt.kind === 'refuse') return this.refusalOf(stmt.phraseKey, ctx, stmt.params);
      break; // first non-refusal statement ends the validate partition
    }
    return null;
  }

  /**
   * Resolve a refusal phrase key to its veto payload. A per-entity
   * `phrase <key>:` declaration registers entity-scoped as `<irId>.<key>` —
   * the same override rule `phraseEvent` applies at emit time — so a bare
   * refusal key written inside that entity's clause must travel as the
   * scoped id: the key crosses into stdlib's blocked() as a fully-qualified
   * message id (ADR-231 D1). A key with a phrase-table entry additionally
   * stages that phrase's render params — in particular the strategy
   * variants as a Choice — so the refusal selects an arm exactly as a
   * `phrase <key>` statement does, instead of rendering the registered
   * `{variants}` template's placeholder literally (GH #304). A key with no
   * table entry (a bare message id, or a book-covered key whose template
   * the render-path book layer supplies, ADR-250) travels alone, as before.
   */
  refusalOf(key: string, ctx: ExecContext, passed: Extract<IRStatement, { kind: 'refuse' }>['params'] = []): RefusalVeto {
    const table = this.core.ir.phrases.locales[this.core.ir.phrases.defaultLocale] ?? {};
    const own = ctx.it ? ownTextKey(this.core.ir, ctx.it, key, this.core.evaluator, ctx) : undefined;
    const overrideKey = own ?? key;
    const phrase = table[overrideKey];
    if (!phrase && own === null && this.core.binding.bookEntriesFor(key).length === 0) return { error: NO_WORDS_MESSAGE };
    const params = this.core.phrases.passedParams(passed, ctx);
    if (!phrase) return Object.keys(params).length > 0 ? { error: overrideKey, params } : { error: overrideKey };
    this.core.phrases.stagePhraseParams(params, overrideKey, phrase, null, ctx, undefined, own ? isOneOfSeveral(this.core.ir, ctx.it!, key) : false);
    const error = own ? `${ctx.it}.${key}` : key;
    return Object.keys(params).length > 0 ? { error, params } : { error };
  }

  /**
   * The match set for an `each` block: decided by the mutations pass at this
   * statement's position and replayed to the reports pass (§5.4 — the report
   * pass must visit the same entities the execute pass did, even after the
   * body's own mutations change who matches). Live in single-pass contexts.
   */
  private eachMatches(stmt: Extract<IRStatement, { kind: 'each' }>, ctx: ExecContext): string[] {
    const ledger = ctx.ledger ?? DecisionLedger.live();
    return ledger.resolve(stmt, 'matches', () => this.core.evaluator.matchesOf(stmt.condition, ctx));
  }

  private decideSelectOn(stmt: Extract<IRStatement, { kind: 'select-on' }>, ctx: ExecContext): string {
    return String(this.core.evaluator.evalValue(stmt.subject, ctx));
  }

  private decideStrategy(stmt: Extract<IRStatement, { kind: 'select-strategy' }>, ctx: ExecContext): number {
    const count = stmt.alternatives.length;
    if (count === 0) return 0;
    // Occurrence-ordered strategies key off world state; randomly keys off
    // the persisted chance stream (via one draw per firing). Sticky (Z5)
    // reuses the same slot with the Choice encoding instead of an
    // occurrence count: stored = chosen index + 1, 0/undefined = unchosen.
    const key = selectOccurrenceKey(stmt.id, ctx.owner);
    if (stmt.strategy === 'sticky') {
      const stored = ctx.world.getStateValue(key) as number | undefined;
      if (stored && stored > 0) return Math.min(stored - 1, count - 1);
      const i = this.randomIndex(count, ctx);
      ctx.world.setStateValue(key, i + 1);
      return i;
    }
    const n = (ctx.world.getStateValue(key) as number | undefined) ?? 0;
    ctx.world.setStateValue(key, n + 1);
    switch (stmt.strategy) {
      case 'cycling':
        return n % count;
      case 'stopping':
        return Math.min(n, count - 1);
      case 'first-time':
        return n === 0 ? 0 : Math.min(1, count - 1);
      case 'randomly':
        return this.randomIndex(count, ctx);
      default:
        throw new LoadError(`Unknown select strategy \`${stmt.strategy}\`.`, stmt.span);
    }
  }

  private randomIndex(count: number, ctx: ExecContext): number {
    // Reuse the persisted chance stream: draw until a bucket resolves.
    for (let i = 0; i < count - 1; i++) {
      if (this.core.evaluator.evalCondition({ kind: 'chance', n: count - i }, ctx)) return i;
    }
    return count - 1;
  }
}
