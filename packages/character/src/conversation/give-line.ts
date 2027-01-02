/**
 * give-line.ts — a held line given to the player who asked for it (ADR-421
 * D5). The line does what it does when its speaker says it on their own turn:
 * a phrase is chosen, it is said, and its goal, reaction or thread moves on.
 * It is said to the player, whoever it was meant for.
 *
 * Public interface: createAsking, giveChosenLine, Asking, AskingOptions.
 * Owner context: @sharpee/character — conversation.
 */

import type { ISemanticEvent } from '@sharpee/core';
import {
  type CharacterModelTrait,
  type ChosenPhrase,
  type DialogueSelectionResult,
  HearingBehavior,
  type IFEntity,
  type InterruptionOutcome,
  type LineChoice,
  type PendingLine,
  type SceneDirective,
  type SceneRuntimeBinding,
  type SceneWireEvent,
  TIERS_WITH_WORDS,
  TraitType,
  type WorldModel,
} from '@sharpee/world-model';
import type { CharacterPhaseRegistry } from '../tick-phases.js';
import { createAuthorEvent } from './author-events.js';
import { chooseLineNow } from './choose-line.js';
import { noteSaidDuringCommand } from './conversation-marker.js';
import { isInterrupted, listenerOf, roomOf } from './ready-lines.js';
import { letLineGo, lineNote, moveGoalOn, noteSteering, takeLine, wordsOfLine } from './say-line.js';
import { sceneWith } from './scene-store.js';
import { inOwnOrder } from './who-speaks.js';

/** What asking reads besides the world. */
export interface AskingOptions {
  /** The characters' goals, and the oracle their compiled lists are read by. */
  registry: CharacterPhaseRegistry;
  /** What a conversation answers someone who would break into it; it changes nothing. */
  outcomeOf: (sceneId: string, interrupterId: string) => InterruptionOutcome;
  /** The manner beat a speaker's answer is given with, if any. */
  mannerBeatOf?: (speakerId: string, askerId: string) => string | undefined;
}

/** The scene runtime's two methods for asking. */
export type Asking = Required<Pick<SceneRuntimeBinding, 'heldLineReady' | 'giveLine'>>;

const modelOf = (world: WorldModel, id: string): CharacterModelTrait | undefined =>
  world.getEntity(id)?.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait | undefined;

/** The line as it is said to the player who asked, whoever it was meant for. */
const saidToPlayer = (line: PendingLine): PendingLine => ({ ...line, addressee: { kind: 'player' } });

/** Whether a line can only be said in a conversation with the player: it asks a question, or is a thread's. */
const needsConversation = (line: PendingLine): boolean => line.question !== undefined || line.source.kind === 'thread';

/**
 * Whether somebody perceives a line this speaker says now: they see who says
 * it, or hear it with its words (ADR-421 D5, ADR-401 D6).
 *
 * @param world - The live world
 * @param speakerId - Who says it
 * @param listener - Who may perceive it
 * @returns True when the words reach them
 */
export function perceivesLineOf(world: WorldModel, speakerId: string, listener: IFEntity): boolean {
  if (world.canSee(listener.id, speakerId)) return true;
  const roomId = roomOf(world, speakerId);
  if (roomId === undefined) return false;
  const tier = world.getSceneRuntime()?.loudnessOf?.(speakerId) ?? 'normal';
  const heard = HearingBehavior.hear({ roomId, tier, thingId: speakerId }, listener, world);
  return heard !== null && TIERS_WITH_WORDS.includes(heard.tier);
}

/**
 * Give the player a line whose phrase is chosen.
 *
 * @param world - The live world
 * @param npc - Whose line it is
 * @param line - The pending line, as it stands on their trait
 * @param choice - The phrase
 * @param askerId - The player
 * @param options - The registry, needed for a goal's line, and the manner beat's reader
 * @returns The answer, with its conversation events in the order they happened
 * @throws Error when a thread's line has no conversation with the player to be said in
 */
export function giveChosenLine(
  world: WorldModel,
  npc: IFEntity,
  line: PendingLine,
  choice: ChosenPhrase,
  askerId: string,
  options: Partial<Pick<AskingOptions, 'registry' | 'mannerBeatOf'>>,
): DialogueSelectionResult {
  const runtime = world.getSceneRuntime();
  const trait = modelOf(world, npc.id)!;
  const wireEvents: SceneWireEvent[] = [];
  const authorEvents: ISemanticEvent[] = [];
  const directives: SceneDirective[] = [];

  // The conversation it is said in: theirs, or a new one. While the player is
  // in somebody else's, that one is closed only for a line that needs one.
  const own = sceneWith(world, npc.id);
  let scene = own?.participantIds.includes(askerId) ? own : undefined;
  if (!scene && !own) {
    const others = sceneWith(world, askerId);
    if (others && needsConversation(line)) wireEvents.push(...(runtime?.resolveIntrusion(others.id, npc.id, false).wireEvents ?? []));
    if (runtime && !sceneWith(world, askerId)) {
      const opened = runtime.openScene([askerId, npc.id], { kind: 'address', openerId: askerId });
      scene = opened.scene;
      wireEvents.push(...opened.wireEvents);
    }
  }

  if (!scene && line.source.kind === 'thread') {
    throw new Error(`giveChosenLine: \`${npc.id}\` has no conversation with the player for a thread's line`);
  }
  const said = wordsOfLine(world, npc, saidToPlayer(line), choice);

  // Someone else it was meant for has been told if they perceived it. If not,
  // it is still to be said to them, and is no longer held.
  const { addressee, source } = line;
  const meantFor = addressee.kind === 'entity' && addressee.id !== askerId ? world.getEntity(addressee.id) : undefined;
  const goalIds: string[] = [];
  if (meantFor && !perceivesLineOf(world, npc.id, meantFor)) {
    if (line.held) authorEvents.push(lineNote('released', npc.id, line));
    trait.releaseLine(source);
  } else {
    authorEvents.push(...takeLine(world, npc.id, trait, line, scene?.id));
    if (options.registry) authorEvents.push(...moveGoalOn(options.registry, npc.id, trait, line, world));
    if (source.kind === 'goal') goalIds.push(source.goalId);
  }
  noteSaidDuringCommand(trait, goalIds);
  noteSteering(world, npc.id, line, said);
  authorEvents.push(...said.events);

  const beat = options.mannerBeatOf?.(npc.id, askerId);
  wireEvents.push({
    kind: 'utterance',
    ...(scene ? { sceneId: scene.id } : {}),
    speakerId: npc.id,
    addresseeId: askerId,
    messageId: said.messageId,
    beats: beat !== undefined ? [beat] : [],
  });

  // Someone who leaves asks nothing, as on their own turn.
  if (scene && said.leaves) {
    directives.push({ kind: 'close-scene', boundary: 'exit', leaverId: npc.id });
  } else if (scene && said.openExchange) {
    directives.push({ kind: 'open-exchange', exchange: said.openExchange });
    authorEvents.push(createAuthorEvent('character.exchange.opened', npc.id, {
      exchangeId: said.openExchange.exchangeId, word: said.openWord,
    }));
  }

  return {
    handled: true,
    messageId: said.messageId,
    params: said.params,
    authorEvents,
    wireEvents,
    ...(directives.length > 0 ? { sceneDirectives: directives } : {}),
  };
}

/**
 * The scene runtime's side of asking for a held line.
 *
 * @param world - The live world
 * @param options - What asking reads besides it
 * @returns The two methods the binding carries
 */
export function createAsking(world: WorldModel, options: AskingOptions): Asking {
  const { registry, outcomeOf } = options;

  /** Whether a conversation someone is in, without the other, lets the other in. */
  const letsIn = (memberId: string, outsiderId: string): boolean => {
    const scene = sceneWith(world, memberId);
    return !scene || scene.participantIds.includes(outsiderId) || outcomeOf(scene.id, outsiderId) !== 'blocks';
  };

  /** The held lines the player could be given now, in the order they would be. */
  const linesToGive = (speakerId: string, askerId: string): PendingLine[] => {
    const trait = modelOf(world, speakerId);
    if (!trait || !world.hasPlayerCharacter || world.playerCharacter.id !== askerId) return [];
    if (!isInterrupted(world, speakerId) || !letsIn(speakerId, askerId)) return [];
    const manager = registry.getGoalManager(speakerId);
    const place = ({ source }: PendingLine): number => (source.kind === 'goal' ? (manager?.indexOf(source.goalId) ?? 0) : 0);
    const shared = sceneWith(world, speakerId);
    const canBeGiven = (line: PendingLine): boolean => {
      const { source } = line;
      const listener = listenerOf(world, line.addressee, askerId);
      if (listener === 'never') return false;
      if (typeof listener === 'object' && registry.getOracle()?.isGone?.(listener.id, world)) return false;
      if (source.kind === 'goal') {
        const says = manager?.sayStepOf(trait, source.goalId);
        if (!says || says === 'suspended') return false;
      }
      if (source.kind === 'thread' && source.partnerId !== askerId) return false;
      // A question that is open keeps the moment, and so does a conversation that will not yield.
      return !needsConversation(line) || (!shared?.openExchange && letsIn(askerId, speakerId));
    };
    return inOwnOrder(trait.heldLines().filter(canBeGiven).sort((a, b) => place(a) - place(b)));
  };

  /** What a line says to the player who asks: its conditions, values and claims are read with them as the listener. */
  const choose = (npc: IFEntity, line: PendingLine): LineChoice | undefined =>
    chooseLineNow(npc, saidToPlayer(line), world, registry, true);

  return {
    heldLineReady: (speakerId, askerId) => {
      const lines = linesToGive(speakerId, askerId);
      if (lines.length === 0) return undefined;
      const npc = world.getEntity(speakerId)!;
      const look = (): PendingLine['priority'] | undefined => lines.find((line) => {
        const choice = choose(npc, line);
        return choice !== undefined && choice !== 'hold-tongue';
      })?.priority;
      const oracle = registry.getOracle();
      return oracle?.lookAhead ? oracle.lookAhead(world, look) : look();
    },

    giveLine: (speakerId, askerId) => {
      const lines = linesToGive(speakerId, askerId);
      if (lines.length === 0) return undefined;
      const npc = world.getEntity(speakerId)!;
      const trait = modelOf(world, speakerId)!;
      const letGo: ISemanticEvent[] = [];
      const goalIds: string[] = [];
      let given: DialogueSelectionResult | undefined;
      for (const line of lines) {
        const choice = choose(npc, line);
        if (choice === undefined) continue;
        if (choice !== 'hold-tongue') {
          given = giveChosenLine(world, npc, line, choice, askerId, options);
          break;
        }
        letGo.push(...letLineGo(registry, speakerId, trait, line, world));
        if (line.source.kind === 'goal') goalIds.push(line.source.goalId);
      }
      // Letting a line go was its goal's turn. It is recorded after the lines
      // are chosen, because someone who has spoken goes on with no thread.
      if (letGo.length > 0) noteSaidDuringCommand(trait, goalIds);
      if (given) return { ...given, authorEvents: [...letGo, ...(given.authorEvents ?? [])] };
      return letGo.length > 0 ? { handled: false, authorEvents: letGo } : undefined;
    },
  };
}
