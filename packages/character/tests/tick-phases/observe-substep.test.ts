/**
 * observe-substep.test.ts — the observe sub-step hands each event to the
 * modeled NPCs who perceived it. Assertions land on trait state (threat,
 * mood, witnessed knowledge) and on the acts handed to the scenes sub-step.
 *
 * What each NPC perceived comes from the real perception service.
 *
 * Public interface: none (tests).
 * Owner context: @sharpee/character — act detection.
 *
 * References: ADR-310 Phase 5 (the observer in the tick), ADR-400 D5 (who
 * observed is who perceived).
 */
import { describe, expect, it, beforeEach } from 'vitest';
import { unexpectedAct } from "./scaffold-entry";
import { nothingPerceived, perceivedIn } from './perceived';
import {
  WorldModel,
  IFEntity,
  NpcTrait,
  CharacterModelTrait,
  MemoryBehavior,
  IdentityTrait,
  RoomTrait,
  ContainerTrait,
  ActorTrait,
  SupporterTrait,
  TraitType,
} from '@sharpee/world-model';
import type { RandomService, ISemanticEvent } from '@sharpee/core';
import { CharacterPhaseRegistry, createCharacterModelPhase, CHARACTER_TURN_KEY } from '../../src/tick-phases';
import { emptySceneTickSurface } from '../../src/tick-support';
import { runObserveSubStep } from '../../src/act-detection/observe-sub-step';

function room(world: WorldModel, name: string): IFEntity {
  const r = world.createEntity(name, 'room');
  r.add(new IdentityTrait({ name }));
  r.add(new RoomTrait());
  r.add(new ContainerTrait());
  return r;
}

function npcIn(world: WorldModel, name: string, at: IFEntity, withModel: boolean): IFEntity {
  const npc = world.createEntity(name, 'actor');
  npc.add(new IdentityTrait({ name }));
  npc.add(new ActorTrait({ isPlayer: false }));
  npc.add(new ContainerTrait());
  npc.add(new NpcTrait({}));
  if (withModel) npc.add(new CharacterModelTrait());
  world.moveEntity(npc.id, at.id);
  return npc;
}

describe('the observe sub-step over what each NPC perceived', () => {
  let world: WorldModel;
  let kitchen: IFEntity;
  let cellar: IFEntity;
  let player: IFEntity;
  let registry: CharacterPhaseRegistry;
  // Carries the real player id so act detection resolves the actor
  // (rebuilt per test in beforeEach).
  let ATTACK_EVENT: ISemanticEvent;

  beforeEach(() => {
    world = new WorldModel();
    kitchen = room(world, 'Kitchen');
    cellar = room(world, 'Cellar');
    player = world.createEntity('Player', 'actor');
    player.add(new IdentityTrait({ name: 'Player' }));
    player.add(new ActorTrait({ isPlayer: true }));
    player.add(new ContainerTrait());
    world.setPlayer(player.id);
    world.moveEntity(player.id, kitchen.id);
    registry = new CharacterPhaseRegistry();
    ATTACK_EVENT = {
      id: 'e1',
      type: 'if.event.attacked',
      timestamp: 0,
      entities: { actor: player.id, location: kitchen.id },
      data: {},
    };
  });

  function context(perceivedBy: ReturnType<typeof perceivedIn>) {
    return {
      world,
      turn: 3,
      random: {} as unknown as RandomService,
      playerLocation: world.getLocation(player.id)!,
      playerId: player.id,
      act: unexpectedAct,
      perceivedBy,
    };
  }

  function runPhase(npcs: IFEntity[], happened: ISemanticEvent[] = []) {
    return createCharacterModelPhase(registry)(npcs, context(perceivedIn(world, happened)));
  }

  /** A theft from the player, by someone, somewhere. */
  function theftBy(actor: IFEntity, at: IFEntity, id: string): ISemanticEvent {
    return {
      id, type: 'if.event.taken', timestamp: 0,
      entities: { actor: actor.id, location: at.id }, data: { fromLocation: player.id },
    };
  }

  it('a co-located character-model NPC observes the action: threat rises, no raw-type topic minted', () => {
    const cook = npcIn(world, 'Cook', kitchen, true);
    const trait = cook.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait;
    const threatBefore = trait.threatValue;
    const moodBefore = trait.moodValence;

    runPhase([cook], [ATTACK_EVENT]);

    expect(trait.threatValue).toBeGreaterThan(threatBefore);
    expect(trait.moodValence).toBeLessThan(moodBefore);
    // ADR-310 D10: the wire type never becomes knowledge; the same attack
    // reaches knowledge only as act detection's derived topic.
    expect(trait.knowledge['if.event.attacked']).toBeUndefined();
    expect(trait.knows('the player harmed')).toBe(true);
  });

  it('an NPC who is not witnessing is moved by an act and learns no topic from it, until they witness again (ADR-418 D10)', () => {
    const cook = npcIn(world, 'Cook', kitchen, true);
    const maid = npcIn(world, 'Maid', kitchen, true);
    const [cooks, maids] = [cook, maid].map((npc) => npc.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait);
    const told: ISemanticEvent = {
      id: 'e6', type: 'if.event.told', timestamp: 0,
      entities: { actor: player.id, target: maid.id, location: kitchen.id }, data: { topic: 'the cellar key' },
    };
    MemoryBehavior.setWitnessing(cook, false);

    runPhase([cook, maid], [ATTACK_EVENT, told]);

    expect(cooks.threatValue).toBeGreaterThan(0);
    expect(cooks.knowledge).toEqual({});
    expect(maids.knows('the player harmed')).toBe(true);
    expect(Object.values(maids.knowledge).map((fact) => fact.source).sort()).toEqual(['told', 'witnessed']);

    MemoryBehavior.setWitnessing(cook, true);
    runPhase([cook, maid], [ATTACK_EVENT, told]);
    expect(Object.values(cooks.knowledge).map((fact) => fact.source).sort()).toEqual(['told', 'witnessed']);
  });

  it('an NPC in another room observes nothing', () => {
    const ghost = npcIn(world, 'Ghost', cellar, true);
    const trait = ghost.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait;

    runPhase([ghost], [ATTACK_EVENT]);

    expect(trait.threatValue).toBe(0);
    expect(trait.knowledge['if.event.attacked']).toBeUndefined();
  });

  it('an NPC in the room who cannot see who did it observes nothing', () => {
    kitchen.get(RoomTrait)!.requiresLight = true;
    const cook = npcIn(world, 'Cook', kitchen, true);
    const trait = cook.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait;

    runPhase([cook], [ATTACK_EVENT]);

    expect(trait.threatValue).toBe(0);
    expect(trait.knows('the player harmed')).toBe(false);
  });

  it('an NPC away from the player observes what another NPC does beside it, in that room', () => {
    const ghost = npcIn(world, 'Ghost', cellar, true);
    const thief = npcIn(world, 'Thief', cellar, false);
    const surface = emptySceneTickSurface();

    runObserveSubStep([ghost, thief], context(perceivedIn(world, [theftBy(thief, cellar, 'e4')])), registry, surface);

    const trait = ghost.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait;
    expect(trait.knowledge['Thief stole']).toMatchObject({ source: 'witnessed' });
    expect(trait.getDispositionValue(thief.id)).toBeLessThan(0);
    expect(surface.acts).toEqual([
      { actorId: thief.id, action: 'steal', eventId: 'e4', roomId: cellar.id, perceiverIds: [ghost.id] },
    ]);
  });

  it('an act that happened on something in a room is put in that room', () => {
    const ghost = npcIn(world, 'Ghost', cellar, true);
    const thief = npcIn(world, 'Thief', cellar, false);
    const shelf = world.createEntity('Shelf', 'supporter');
    shelf.add(new SupporterTrait());
    world.moveEntity(shelf.id, cellar.id);
    const surface = emptySceneTickSurface();

    runObserveSubStep([ghost, thief], context(perceivedIn(world, [theftBy(thief, shelf, 'e5')])), registry, surface);

    expect(surface.acts.map((act) => act.roomId)).toEqual([cellar.id]);
  });

  it('events come in the order they happened when each NPC missed some of them', () => {
    const cook = npcIn(world, 'Cook', kitchen, true);
    const maid = npcIn(world, 'Maid', kitchen, true);
    const thief = npcIn(world, 'Thief', kitchen, false);
    const all = perceivedIn(world, ['first', 'second', 'third'].map((id) => theftBy(thief, kitchen, id)));
    const missed: Record<string, string> = { [cook.id]: 'second', [maid.id]: 'first' };
    const surface = emptySceneTickSurface();

    runObserveSubStep(
      [cook, maid, thief],
      context((actorId) => all(actorId).filter((p) => p.event.id !== missed[actorId])),
      registry,
      surface,
    );

    expect(surface.acts.map((act) => [act.eventId, act.perceiverIds])).toEqual([
      ['first', [cook.id]],
      ['second', [maid.id]],
      ['third', [cook.id, maid.id]],
    ]);
  });

  it('an NPC that perceived nothing observes nothing', () => {
    const cook = npcIn(world, 'Cook', kitchen, true);
    const trait = cook.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait;

    const events = createCharacterModelPhase(registry)([cook], context(nothingPerceived));

    expect(events).toEqual([]);
    expect(trait.threatValue).toBe(0);
    expect(trait.knowledge).toEqual({});
  });

  it('every tick mirrors its turn into world state (the dialogue surfaces read it back)', () => {
    const cook = npcIn(world, 'Cook', kitchen, true);
    expect(world.getStateValue(CHARACTER_TURN_KEY)).toBeUndefined();
    runPhase([cook]);
    expect(world.getStateValue(CHARACTER_TURN_KEY)).toBe(3);
  });

  it('an NPC without the trait is untouched and produces no events (D7)', () => {
    const guard = npcIn(world, 'Guard', kitchen, false);
    const events = runPhase([guard], [ATTACK_EVENT]);
    expect(events).toEqual([]);
    expect(guard.has(TraitType.CHARACTER_MODEL)).toBe(false);
  });

  it('act detection: a witnessed theft lands the derived topic — aliased when the story declares one (D12a)', () => {
    const cook = npcIn(world, 'Cook', kitchen, true);
    const victim = npcIn(world, 'Victim', kitchen, true);
    const thief = npcIn(world, 'Thief', kitchen, false);
    registry.setWitnessedAliases([
      { actor: thief.id, act: 'steal', alias: 'the-kitchen-theft' },
    ]);

    const theft: ISemanticEvent = {
      id: 'e2',
      type: 'if.event.taken',
      timestamp: 0,
      entities: { actor: thief.id, location: kitchen.id },
      data: { fromLocation: victim.id },
    };
    const events = runPhase([cook, victim, thief], [theft]);

    // Both character-model observers learn the ALIASED topic as witnessed fact.
    const cookTrait = cook.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait;
    expect(cookTrait.knowledge['the-kitchen-theft']).toMatchObject({ source: 'witnessed', turnLearned: 3 });
    const victimTrait = victim.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait;
    expect(victimTrait.knowledge['the-kitchen-theft']).toMatchObject({ source: 'witnessed' });
    expect(events.some((e) => e.type === 'character.author.act_witnessed')).toBe(true);
  });

  it('act detection without a declared alias records the deterministic derived topic', () => {
    const cook = npcIn(world, 'Cook', kitchen, true);
    const victim = npcIn(world, 'Victim', kitchen, true);
    const thief = npcIn(world, 'Thief', kitchen, false);

    const theft: ISemanticEvent = {
      id: 'e3',
      type: 'if.event.taken',
      timestamp: 0,
      entities: { actor: thief.id, location: kitchen.id },
      data: { fromLocation: victim.id },
    };
    runPhase([cook, victim, thief], [theft]);

    const cookTrait = cook.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait;
    expect(cookTrait.knowledge['Thief stole']).toMatchObject({ source: 'witnessed' });
  });

  it('a TELL that is heard teaches its hearer the topic, and one whose words did not arrive teaches nothing (ADR-401 D3)', () => {
    const cook = npcIn(world, 'Cook', kitchen, true);
    const maid = npcIn(world, 'Maid', kitchen, true);
    const heardBy = (listener: IFEntity, statement?: string): ISemanticEvent => ({
      id: `heard-${listener.id}`,
      type: 'sound.audibility.heard',
      timestamp: 0,
      entities: { actor: player.id, location: cellar.id, target: listener.id },
      data: { sourceEntityId: player.id, kind: 'speech', audibilityTier: statement ? 'full' : 'fragments', statement },
    });
    const events = runPhase([cook, maid], [heardBy(cook, 'the fire'), heardBy(maid)]);

    const known = (npc: IFEntity) => (npc.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait).knowledge;
    expect(Object.values(known(cook))).toEqual([expect.objectContaining({ source: 'told', turnLearned: 3 })]);
    expect(known(maid)).toEqual({});
    expect(events.filter((e) => e.type === 'character.author.statement_witnessed')).toHaveLength(1);
  });
});
