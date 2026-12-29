/**
 * npc-attack-through-attacking.test.ts — an NPC's blow is the real
 * attacking action (ADR-328 D5), resolved by the same BasicCombatInterceptor
 * the player's blows use, and a lethal blow on the PLAYER routes through
 * `killPlayer` — the canonical `if.event.player.died {cause:'combat'}`
 * (ADR-227 AC-5), not the legacy unrouted `if.event.death`.
 *
 * REAL-PATH: real WorldModel, the real attacking action run as the NPC
 * through the real action context, the real interceptor registered by
 * `registerBasicCombat`. Assertions on HealthTrait state and the emitted
 * events.
 */

import { describe, it, expect, beforeEach } from 'vitest';
import { registerBasicCombat } from '../src';
import { createFixtureRandomService } from './fixture-random-service';
import {
  IFEntity,
  WorldModel,
  TraitType,
  ActorTrait,
  ContainerTrait,
  CombatantTrait,
  HealthTrait,
  RoomTrait,
  EntityType,
  WeaponTrait,
} from '@sharpee/world-model';
import {
  attackingAction,
  createActionContext,
  runValidatePhase,
  runExecutePhase,
  runReportPhase,
  runBlockedPhase,
  IFActions,
  PLAYER_DIED_EVENT,
  type ValidatedCommand,
} from '@sharpee/stdlib';

describe('an NPC attacks through the real attacking action (ADR-328 D5; ADR-227 AC-5)', () => {
  let world: WorldModel;
  let room: IFEntity;
  let npc: IFEntity;
  let player: IFEntity;

  /** Run the attacking action's four phases as `attacker` against `target`; returns the report's events. */
  const attackOnce = (attacker: IFEntity, target: IFEntity, random: ReturnType<typeof createFixtureRandomService>) => {
    const command: ValidatedCommand = {
      parsed: {
        rawInput: `attack ${target.name}`,
        action: IFActions.ATTACKING,
        tokens: [],
        structure: { verb: { tokens: [0], text: 'attack', head: 'attack' } },
        pattern: 'PROGRAMMATIC',
      },
      actionId: IFActions.ATTACKING,
      directObject: { entity: target, parsed: { text: target.name } },
    };
    const context = createActionContext(world, player, attackingAction, command, random, undefined, attacker);
    // ADR-337 D1: the phases run through the phase runner, which is what
    // resolves the lifecycle — the registered combat interceptor only
    // becomes a consultation validate() can see once it has.
    const validation = runValidatePhase(attackingAction, context);
    if (!validation.valid) return { valid: false as const, events: runBlockedPhase(attackingAction, context, validation) };
    context.validationResult = validation;
    runExecutePhase(attackingAction, context);
    return { valid: true as const, events: runReportPhase(attackingAction, context) };
  };

  /** Attack `target` repeatedly (fixed seed) until a killing blow lands. */
  const attackUntilKilled = (target: IFEntity, maxRounds = 50) => {
    const random = createFixtureRandomService(12345);
    for (let i = 0; i < maxRounds; i++) {
      const { valid, events } = attackOnce(npc, target, random);
      expect(valid, 'the interceptor is registered, so the blow validates').toBe(true);
      const health = target.get(TraitType.HEALTH) as HealthTrait;
      if (health.dead) return events;
    }
    throw new Error(`target not killed within ${maxRounds} rounds`);
  };

  beforeEach(() => {
    world = new WorldModel();
    room = world.createEntity('Arena', EntityType.ROOM);
    room.add(new RoomTrait());
    room.add(new ContainerTrait());
    registerBasicCombat(world);

    player = world.createEntity('yourself', EntityType.ACTOR);
    player.add(new ActorTrait({ isPlayer: true }));
    player.add(new ContainerTrait());
    player.add(new CombatantTrait({ skill: 5, baseDamage: 1 }));
    player.add(new HealthTrait({ health: 2 }));
    world.moveEntity(player.id, room.id);
    world.setPlayer(player.id);

    npc = world.createEntity('ogre', EntityType.ACTOR);
    npc.add(new ActorTrait());
    npc.add(new ContainerTrait());
    npc.add(new CombatantTrait({ skill: 95, baseDamage: 10 }));
    npc.add(new HealthTrait({ health: 100 }));
    world.moveEntity(npc.id, room.id);
  });

  it('a lethal blow on the PLAYER emits if.event.player.died via killPlayer, not if.event.death', () => {
    const events = attackUntilKilled(player);
    const types = events.map(e => e.type);

    expect(types).toContain('if.event.attacked');
    expect(types).toContain(PLAYER_DIED_EVENT);
    expect(types).not.toContain('if.event.death');

    const attacked = events.find(e => e.type === 'if.event.attacked')!;
    expect(attacked.entities.actor).toBe(npc.id);

    const died = events.find(e => e.type === PLAYER_DIED_EVENT)!;
    expect(died.data).toMatchObject({ cause: 'combat', messageId: 'combat.player_died', terminal: true });

    // State mutation: terminally dead with the combat cause.
    const health = player.get(TraitType.HEALTH) as HealthTrait;
    expect(health.dead).toBe(true);
    expect(health.causeOfDeath).toBe('combat');
  });

  it('a lethal blow on an NPC target still emits the generic if.event.death (regression)', () => {
    const victim = world.createEntity('goblin', EntityType.ACTOR);
    victim.add(new ActorTrait());
    victim.add(new ContainerTrait());
    victim.add(new CombatantTrait({ skill: 5, baseDamage: 1 }));
    victim.add(new HealthTrait({ health: 2 }));
    world.moveEntity(victim.id, room.id);

    const events = attackUntilKilled(victim);
    const types = events.map(e => e.type);

    expect(types).toContain('if.event.death');
    expect(types).not.toContain(PLAYER_DIED_EVENT);
    expect((victim.get(TraitType.HEALTH) as HealthTrait).dead).toBe(true);
  });

  it('a blessed weapon in an NPC\'s hands burns an undead player, in the NPC\'s name', () => {
    const mace = world.createEntity('mace', EntityType.OBJECT);
    mace.add(new WeaponTrait({ damage: 9, isBlessed: true }));
    world.moveEntity(mace.id, npc.id);
    (player.get(TraitType.COMBATANT) as CombatantTrait).isUndead = true;

    const events = attackUntilKilled(player);
    const burned = events.filter((e) => e.type === 'if.event.blessed_weapon_burned');
    expect(burned.map((e) => e.entities.actor)).toEqual([npc.id]);
    expect((player.get(TraitType.HEALTH) as HealthTrait).dead).toBe(true);
  });

  it('what a killed player carried falls to the floor, and no line tells it as someone else\'s', () => {
    const lamp = world.createEntity('lamp', EntityType.OBJECT);
    world.moveEntity(lamp.id, player.id);

    const types = attackUntilKilled(player).map((e) => e.type);
    expect(world.getLocation(lamp.id)).toBe(room.id);
    expect(types).toContain('if.event.dropped');
    expect(types).not.toContain('if.event.items_spilled');
  });

  it.each([
    ['a blessed weapon, an undead target', true, true, true, 15],
    ['a blessed weapon, a living target', true, false, false, 10],
    ['a plain weapon, an undead target', false, true, false, 10],
  ])('%s: a hit that does extra damage says so, once', (_what, isBlessed, isUndead, burns, damage) => {
    const mace = world.createEntity('mace', EntityType.OBJECT);
    mace.add(new WeaponTrait({ damage: 9, skillBonus: 90, isBlessed }));
    world.moveEntity(mace.id, player.id);
    const target = world.createEntity('ghoul', EntityType.ACTOR);
    target.add(new ActorTrait());
    target.add(new ContainerTrait());
    target.add(new CombatantTrait({ skill: 5, baseDamage: 1, isUndead }));
    target.add(new HealthTrait({ health: 1000, maxHealth: 1000 }));
    world.moveEntity(target.id, room.id);

    const random = createFixtureRandomService(12345);
    const health = target.get(TraitType.HEALTH) as HealthTrait;
    let hits = 0;
    let misses = 0;
    for (let blow = 0; blow < 60; blow++) {
      const before = health.health;
      const { events } = attackOnce(player, target, random);
      const lines = events.filter((e) => e.type === 'if.event.blessed_weapon_burned').map((e) => e.data);
      const hit = health.health < before;
      if (hit) expect(before - health.health).toBe(damage);
      expect(lines).toEqual(hit && burns
        ? [expect.objectContaining({ messageId: 'if.action.attacking.combat.special.blessed_weapon', target: target.id })]
        : []);
      if (hit) hits++; else misses++;
    }
    // Both kinds of blow were seen, so neither assertion passed for want of one.
    expect(hits).toBeGreaterThan(0);
    expect(misses).toBeGreaterThan(0);
  });

  it('an unarmed NPC blow at a combatant with no interceptor is refused by attacking, never resolved by hand', () => {
    const bare = new WorldModel();
    const hall = bare.createEntity('Hall', EntityType.ROOM);
    hall.add(new RoomTrait());
    hall.add(new ContainerTrait());
    const you = bare.createEntity('yourself', EntityType.ACTOR);
    you.add(new ActorTrait({ isPlayer: true }));
    you.add(new ContainerTrait());
    you.add(new CombatantTrait({ skill: 5, baseDamage: 1 }));
    you.add(new HealthTrait({ health: 2 }));
    bare.moveEntity(you.id, hall.id);
    bare.setPlayer(you.id);
    const brute = bare.createEntity('brute', EntityType.ACTOR);
    brute.add(new ActorTrait());
    brute.add(new ContainerTrait());
    brute.add(new CombatantTrait({ skill: 95, baseDamage: 10 }));
    bare.moveEntity(brute.id, hall.id);

    const command: ValidatedCommand = {
      parsed: {
        rawInput: 'attack yourself',
        action: IFActions.ATTACKING,
        tokens: [],
        structure: { verb: { tokens: [0], text: 'attack', head: 'attack' } },
        pattern: 'PROGRAMMATIC',
      },
      actionId: IFActions.ATTACKING,
      directObject: { entity: you, parsed: { text: 'yourself' } },
    };
    const context = createActionContext(bare, you, attackingAction, command, createFixtureRandomService(1), undefined, brute);
    expect(runValidatePhase(attackingAction, context)).toMatchObject({ valid: false, error: 'violence_not_the_answer' });
    expect((you.get(TraitType.HEALTH) as HealthTrait).health).toBe(2);
  });
});
