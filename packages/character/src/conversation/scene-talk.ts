/**
 * scene-talk.ts — what the tick's conversation steps do to a live scene:
 * put its wire events on the turn's stream, find or open the scene two
 * people talk in, say a line in it, and do what a line or a reaction asks of
 * it afterwards (a question, a leave).
 *
 * Public interface: createSceneTalk, SceneTalk, AfterLine.
 * Owner context: @sharpee/character — conversation.
 *
 * References:
 *   ADR-320 D7/D8/D10/D10a/D14 — occasions, interruptions, scenes, threads.
 *   ADR-401 D6 — a spoken line is an event with a sound side.
 *   ADR-421 D2 — the first line takes the conversation; a later one is said outside it.
 *   GH #349 — `leave` on the speaker's own turn.
 */

import type { ISemanticEvent } from '@sharpee/core';
import type { VolumeTier } from '@sharpee/if-domain';
import {
  TraitType,
  type CharacterModelTrait,
  type ConversationSceneState,
  type InitiativeSeizure,
  type SceneWireEvent,
  spokenLineEntities,
  spokenLineSound,
} from '@sharpee/world-model';
import { dialogueTurn } from '../character-clock.js';
import { type TickContext, createEvent } from '../tick-support.js';
import type { CharacterPhaseRegistry } from '../tick-phases.js';
import type { ConversationMemoryAccess } from './conversation-memory.js';
import { markConversationTurn } from './conversation-marker.js';
import { loudnessOf, raiseLine } from './raise-line.js';
import { createTraitMemoryAccess } from './conversation-memory.js';
import { applySceneDirectives, openScene, recordSceneMove } from './scene-runtime.js';
import { readSceneStore, sceneWith } from './scene-store.js';

/** What follows a line, or a reaction that says nothing. */
export type AfterLine = Pick<InitiativeSeizure, 'leaves' | 'openExchange' | 'openWord'>;

/** The conversation helpers of one sub-step's run, bound to its events. */
export interface SceneTalk {
  readonly memory: ConversationMemoryAccess;
  /** Put scene wire on the stream, with a parting line's prose event and sound. */
  pushWire(wire: SceneWireEvent[]): void;
  /**
   * The scene a pair's line is said in: the one they share, or a new one when
   * neither is in any. Undefined when either is in another.
   */
  ensureScene(openerId: string, otherId: string): ConversationSceneState | undefined;
  /**
   * Stamp a move in a scene — the silence clock, and the marker of everyone
   * with a character model in it — and, when there is a line, say it.
   */
  speak(
    sceneId: string,
    line: { speakerId: string; addresseeId?: string; messageId?: string; params?: Record<string, unknown> },
    loudness: VolumeTier,
  ): void;
  /**
   * Open a question's exchange, or close the scene when the speaker leaves.
   * An exchange is always with the player, so in a scene without them the
   * question is dropped and the line stands alone.
   */
  applyAfterLine(scene: ConversationSceneState, after: AfterLine): void;
}

/**
 * Bind the helpers to one sub-step's run.
 *
 * @param ctx - The tick context
 * @param registry - Character phase registry, for how loudly people speak
 * @param events - The sub-step's events, which the helpers append to
 * @returns The helpers
 */
export function createSceneTalk(
  ctx: TickContext,
  registry: CharacterPhaseRegistry,
  events: ISemanticEvent[],
): SceneTalk {
  const { world } = ctx;
  // All scene clock reads go through the seam (D6): scene stamps are on the
  // dialogue-turn scale (mirror + 1), never raw ctx.turn.
  const clockTurn = dialogueTurn(world);
  const memory = createTraitMemoryAccess(world);

  const pushWire = (wire: SceneWireEvent[]): void => {
    for (const w of wire) {
      const raised = createEvent(`character.scene.${w.kind}`, { ...w });
      const said = { ...raised, entities: spokenLineEntities(world, w) ?? raised.entities };
      events.push(said);
      // ADR-320 D10a: a parked thread's `on parting` line is wire data
      // like every scene move (never rendered as `character.scene.*`);
      // the prose event is this one, the same the dispatch path emits.
      // The one it is said to reads it there, so only others hear it.
      if (w.kind === 'thread-parting') {
        const sound = spokenLineSound(said, loudnessOf(registry, w.ownerId), { params: w.params, toldTo: w.partnerId });
        if (sound) ctx.emitSound?.(sound);
        events.push(
          createEvent('character.thread.parting', {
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
  };

  return {
    memory,
    pushWire,

    ensureScene(openerId, otherId) {
      const openers = sceneWith(world, openerId);
      const others = sceneWith(world, otherId);
      if (openers && others && openers.id === others.id) return openers;
      if (openers || others) return undefined;
      const opened = openScene(world, {
        participantIds: [openerId, otherId],
        openedBy: { kind: 'initiative', openerId },
      });
      pushWire(opened.wireEvents);
      return opened.scene;
    },

    speak(sceneId, { speakerId, addresseeId, messageId, params }, loudness) {
      recordSceneMove(world, sceneId);
      const scene = readSceneStore(world).scenes[sceneId];
      for (const pid of scene?.participantIds ?? []) {
        const trait = world.getEntity(pid)?.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait | undefined;
        if (!trait) continue;
        const partner =
          pid === speakerId
            ? (addresseeId ?? scene.participantIds.find((other) => other !== pid) ?? pid)
            : speakerId;
        markConversationTurn(trait, partner, clockTurn);
      }
      if (messageId) {
        events.push(...raiseLine(ctx, { sceneId, speakerId, addresseeId, messageId, params }, loudness));
      }
    },

    applyAfterLine(scene, after) {
      // GH #349: the leaver is the participant who is not the player; in a
      // scene of two NPCs, the first participant.
      if (after.leaves) {
        const leaverId = scene.participantIds.find((p) => p !== ctx.playerId) ?? scene.participantIds[0];
        pushWire(applySceneDirectives(world, scene.id, [{ kind: 'close-scene', boundary: 'exit', leaverId }], memory));
        return;
      }
      if (!after.openExchange || !scene.participantIds.includes(ctx.playerId)) return;
      pushWire(applySceneDirectives(world, scene.id, [{ kind: 'open-exchange', exchange: after.openExchange }], memory));
      events.push(
        createEvent('character.exchange.opened', {
          exchangeId: after.openExchange.exchangeId,
          word: after.openWord,
        }),
      );
    },
  };
}
