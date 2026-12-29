/**
 * The observe sub-step: each event reaches the modeled NPCs who perceived
 * it. The observer moves their mood, threat and disposition and records
 * what they learned; acts are detected and their derived topics land as
 * witnessed knowledge, and a TELL lands as a witnessed claim. Detected acts
 * go on the surface for the scenes sub-step.
 *
 * Public interface: runObserveSubStep.
 * Owner context: @sharpee/character — act detection.
 *
 * References:
 *   ADR-141 — the observer; ADR-310 Phase 5 wired it into the tick.
 *   ADR-318 D4/D12a — act detection and `witnessed as` aliases.
 *   ADR-320 D11 — the statement site: a TELL as a witnessed claim.
 *   ADR-339 D1 — this body moved here from tick-phases.ts.
 *   ADR-401 D3 — a TELL heard at a tier that carries its words teaches too.
 *   ADR-418 D10 — no topic is learned while witnessing is off.
 *   ADR-400 D5 — who observed is who perceived, read from the drained queues.
 */

import type { ISemanticEvent } from '@sharpee/core';
import { SOUND_EVENT_TYPES, type IAudibilityEvent } from '@sharpee/if-domain';
import type { Percept } from '@sharpee/stdlib';
import { type IFEntity, type WorldModel, MemoryBehavior, TraitType } from '@sharpee/world-model';
import { observeEvent } from './character-observer.js';
import { normalizeTopic } from '@sharpee/chord';
import { detectActs, witnessActs, witnessStatement } from './index.js';
import { type TickContext, type SceneTickSurface, createEvent } from '../tick-support.js';
import type { CharacterPhaseRegistry } from '../tick-phases.js';

/** One event and the modeled NPCs who perceived it. */
interface ObservedEvent {
  event: ISemanticEvent;
  observers: IFEntity[];
}

/**
 * Turn each NPC's own list of percepts into one list of events, each with
 * everyone who perceived it.
 *
 * Every list holds its events in the order they happened, so an event is
 * taken only when no other list still has something before it. That keeps
 * each NPC's order, whoever else missed what.
 */
function observedEvents(
  npcs: readonly IFEntity[],
  perceivedBy: (actorId: string) => readonly Percept[],
): ObservedEvent[] {
  const waiting = npcs
    .filter((npc) => npc.has(TraitType.CHARACTER_MODEL))
    .map((npc) => ({ npc, events: perceivedBy(npc.id).map((percept) => percept.event) }));
  const observed: ObservedEvent[] = [];

  for (;;) {
    const heads = waiting.flatMap(({ events }) => events.slice(0, 1));
    if (heads.length === 0) return observed;
    const next =
      heads.find((head) => waiting.every(({ events }) => events.findIndex((e) => e.id === head.id) <= 0)) ?? heads[0];
    const observers: IFEntity[] = [];
    for (const list of waiting) {
      if (list.events[0]?.id !== next.id) continue;
      list.events.shift();
      observers.push(list.npc);
    }
    observed.push({ event: next, observers });
  }
}

/** Who stated what, in a TELL that was seen or in the sound of one. */
function statementOf(event: ISemanticEvent): { speakerId: string; topicText: string } | undefined {
  let speakerId: string | undefined;
  let topicText: string | undefined;
  if (event.type === 'if.event.told') {
    speakerId = event.entities.actor;
    topicText = (event.data as { topic?: string } | undefined)?.topic;
  } else if (event.type === SOUND_EVENT_TYPES.AUDIBILITY_HEARD) {
    const heard = event.data as IAudibilityEvent;
    speakerId = heard.sourceEntityId;
    topicText = heard.statement;
  }
  return speakerId && topicText ? { speakerId, topicText } : undefined;
}

/** The room an event happened in, when it names a place. */
function roomOfEvent(event: ISemanticEvent, world: WorldModel): string | undefined {
  const place = event.entities.location;
  return place === undefined ? undefined : (world.getContainingRoom(place)?.id ?? place);
}

/**
 * Hand each event to the modeled NPCs who perceived it since their last
 * turn, through `observeEvent` (perception filter, mood, threat and
 * disposition transitions, lucidity triggers), and classify it through act
 * detection (ADR-318 D4/D12a): a detected act's derived topic, aliased when
 * the story says `witnessed as`, lands as witnessed knowledge on the same
 * NPCs, so reputation travels by propagation. NPCs without a character
 * model are untouched (ADR-310 D7).
 */
export function runObserveSubStep(
  npcs: IFEntity[],
  ctx: TickContext,
  registry: CharacterPhaseRegistry,
  surface: SceneTickSurface,
): ISemanticEvent[] {
  const events: ISemanticEvent[] = [];
  const { world, turn, perceivedBy } = ctx;

  for (const { event, observers } of observedEvents(npcs, perceivedBy)) {
    for (const npc of observers) {
      events.push(...observeEvent(npc, event, world, turn));
    }
    // One who is not witnessing is moved by what they see and keeps none of it (ADR-418 D10).
    const learners = observers.filter((npc) => MemoryBehavior.takesIn(npc));
    // Act detection at the taking/combat sites (the reveal site rides
    // the dialogue path, where delivery is knowable).
    const acts = detectActs(event, world).map((act) => ({
      ...act,
      derivedTopic: registry.witnessedAliasFor(
        act.actorId,
        (act.category ?? act.faceAct)!,
        act.derivedTopic,
      ),
    }));
    if (acts.length > 0) {
      const learned = witnessActs(acts, learners, turn);
      if (Object.keys(learned).length > 0) {
        events.push(createEvent('character.author.act_witnessed', {
          acts: acts.map((a) => ({ act: a.category ?? a.faceAct, actorId: a.actorId, topic: a.derivedTopic })),
          learned,
        }));
      }
      // Phase 8: acts feed the scenes sub-step — the world-act
      // interruption (D8's exemption) and witnessed-event occasions (D7).
      for (const act of acts) {
        surface.acts.push({
          actorId: act.actorId,
          action: (act.category ?? act.faceAct)!,
          eventId: event.id,
          roomId: roomOfEvent(event, world),
          perceiverIds: observers.map((npc) => npc.id),
        });
      }
    }

    // The statement site (ADR-320 D11): the player's TELL lands as a
    // witnessed claim in every modeled NPC who perceived it, by sight or by
    // hearing the words (ADR-401 D3). Claims tags for
    // authored lines ride the loader's dialogue path, not this event.
    const stated = statementOf(event);
    if (stated) {
      const { speakerId, topicText } = stated;
      const topic = normalizeTopic(topicText);
      const statement = witnessStatement(world, speakerId, topic, learners, turn);
      if (Object.keys(statement.learned).length > 0) {
        events.push(createEvent('character.author.statement_witnessed', {
          speakerId,
          topic,
          learned: statement.learned,
        }));
      }
      events.push(...statement.authorEvents);
    }
  }

  return events;
}
