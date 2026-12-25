/**
 * The loudness of every standard action, held to ADR-401 D3's table as David
 * ruled on 2026-12-24, and a heard line for every sounding action at every
 * tier. `disagreements` is the check; the last tests hand it planted
 * descriptors and a missing line and assert that it reports them.
 *
 * Public interface: none (tests).
 * Owner context: stdlib standard-action infrastructure.
 */

import { describe, expect, test } from 'vitest';
import type { ISound, VolumeTier } from '@sharpee/if-domain';
import {
  ActorTrait, AttachedTrait, BreakableTrait, ClimbableTrait, ContainerTrait, EdibleTrait, EnterableTrait, LightSourceTrait,
  LockableTrait, OpenableTrait, PullableTrait, PushableTrait, SupporterTrait, SwitchableTrait, WearableTrait, type IFEntity,
  type ITrait, type WorldModel,
} from '@sharpee/world-model';
import { EnglishLanguageProvider, actionSoundMessages } from '@sharpee/lang-en-us';
import { IFActions } from '../../../src/actions/constants';
import type { ActionLifecycleDescriptor } from '../../../src/actions/lifecycle';
import { actionLifecycleDescriptors } from '../../../src/actions/lifecycle/registry';
import { runExecutePhase, runReportPhase, runValidatePhase } from '../../../src/actions/lifecycle/phase-runner';
import { standardActions } from '../../../src/actions/standard';
import { createCommand, createRealTestContext, setupBasicWorld } from '../../test-utils';

const A = IFActions;

/** D3's table. An action not named here or below is silent. */
const LOUDNESS: Partial<Record<VolumeTier, readonly string[]>> = {
  whisper: [
    A.TAKING, A.DROPPING, A.PUTTING, A.INSERTING, A.REMOVING, A.GIVING, A.WEARING, A.TAKING_OFF, A.EATING, A.DRINKING,
    A.TYING, A.UNTYING, A.LIGHTING, A.EXTINGUISHING, A.SWITCHING_ON, A.SWITCHING_OFF, A.LOCKING, A.UNLOCKING, A.BUYING,
    A.EMPTYING,
  ],
  subdued: [A.GOING, A.ENTERING, A.EXITING, A.CLIMBING, A.OPENING, A.CLOSING, A.PUSHING, A.PULLING, A.THROWING],
  normal: [A.ATTACKING, A.BREAKING, A.JUMPING],
};

/** The acts that are someone speaking. */
const SPEECH: readonly string[] = [
  A.ASKING, A.ASKING_FOR, A.TELLING, A.ANSWERING, A.TALKING, A.SAYING_YES, A.SAYING_NO, A.SAYING_SORRY, A.SAYING_GOODBYE,
];

const TIERS = ['full', 'muffled', 'fragments', 'presence-only'] as const;
const loudnessOf = new Map(Object.entries(LOUDNESS).flatMap(([tier, ids]) => ids.map((id) => [id, tier] as const)));

/** Every way the descriptors and the heard lines disagree with the table. */
function disagreements(
  descriptors: readonly ActionLifecycleDescriptor[],
  lines: Readonly<Record<string, string>>,
): string[] {
  const found: string[] = [];
  const known = new Map(descriptors.map((descriptor) => [descriptor.actionId, descriptor]));
  for (const id of [...loudnessOf.keys(), ...SPEECH]) {
    if (!known.has(id)) found.push(`${id} is in the table and has no descriptor`);
  }
  for (const { actionId, sound, speech } of descriptors) {
    const expected = loudnessOf.get(actionId);
    if (sound !== expected) found.push(`${actionId} is ${sound ?? 'silent'}, and the table says ${expected ?? 'silent'}`);
    if ((speech !== undefined) !== SPEECH.includes(actionId)) found.push(`${actionId} is wrong about being speech`);
    if (sound === undefined) continue;
    for (const tier of TIERS) {
      if (!lines[`sound.heard.${actionId}.${tier}`]) found.push(`${actionId} has no heard line at ${tier}`);
    }
  }
  return found;
}

describe('the loudness of the standard actions (ADR-401 D3)', () => {
  test('every descriptor agrees with the table, and every sounding action has a line at each tier', () => {
    expect(loudnessOf.size).toBe(32);
    expect(disagreements(actionLifecycleDescriptors, actionSoundMessages)).toEqual([]);
  });

  test('there are 128 lines, none for an action that makes no sound, and the language carries them', () => {
    const ids = [...loudnessOf.keys()].flatMap((id) => TIERS.map((tier) => `sound.heard.${id}.${tier}`));
    expect(Object.keys(actionSoundMessages).sort()).toEqual(ids.sort());
    const language = new EnglishLanguageProvider();
    expect(ids.filter((id) => language.getTemplate(id) !== actionSoundMessages[id])).toEqual([]);
  });

  test('every sounding action but breaking can be run', () => {
    const runnable = new Set(standardActions.map((action) => action.id));
    expect([...loudnessOf.keys(), ...SPEECH].filter((id) => !runnable.has(id))).toEqual([A.BREAKING]);
  });

  test('a planted descriptor that disagrees is reported', () => {
    const planted = actionLifecycleDescriptors.map((descriptor): ActionLifecycleDescriptor => {
      if (descriptor.actionId === A.TAKING) return { ...descriptor, sound: 'subdued' };
      if (descriptor.actionId === A.EXAMINING) return { ...descriptor, sound: 'whisper' };
      if (descriptor.actionId === A.TELLING) return { ...descriptor, speech: undefined };
      return descriptor;
    });
    const found = disagreements(planted, actionSoundMessages);
    expect(found).toContain('if.action.taking is subdued, and the table says whisper');
    expect(found).toContain('if.action.examining is whisper, and the table says silent');
    expect(found).toContain('if.action.telling is wrong about being speech');
  });

  test('a missing line and a missing descriptor are reported', () => {
    const { 'sound.heard.if.action.going.muffled': _dropped, ...lines } = actionSoundMessages;
    expect(disagreements(actionLifecycleDescriptors, lines)).toEqual(['if.action.going has no heard line at muffled']);
    expect(disagreements(actionLifecycleDescriptors.filter((one) => one.actionId !== A.JUMPING), actionSoundMessages))
      .toEqual(['if.action.jumping is in the table and has no descriptor']);
  });
});

describe('the sound an act makes', () => {
  /** Run an action through its real phases and return the sounds it made and the ids of its primary events. */
  function act(world: WorldModel, actionId: string, eventType: string, entity: IFEntity, secondEntity?: IFEntity) {
    const action = standardActions.find((one) => one.id === actionId)!;
    const command = createCommand(actionId, { entity, ...(secondEntity ? { secondEntity, preposition: 'in' } : {}) });
    const context = createRealTestContext(action, world, command);
    const sounds: Array<Pick<ISound, 'kind' | 'volumeTier' | 'ofEvent'>> = [];
    context.emitSound = (sound) => { sounds.push(sound); };
    expect(runValidatePhase(action, context)).toMatchObject({ valid: true });
    runExecutePhase(action, context);
    const events = runReportPhase(action, context);
    return { sounds, eventIds: events.filter((event) => event.type === eventType).map((event) => event.id) };
  }

  test('lighting a lamp by its switch makes the one sound, the switch\'s, named as the switch\'s event', () => {
    const { world, room } = setupBasicWorld();
    world.registerActionSounds();
    const lamp = world.createEntity('lamp', 'object');
    lamp.add(new LightSourceTrait({ isLit: false }));
    lamp.add(new SwitchableTrait({ isOn: false }));
    world.moveEntity(lamp.id, room.id);
    const { sounds, eventIds } = act(world, A.LIGHTING, 'if.event.switched_on', lamp);
    expect(eventIds).toHaveLength(1);
    expect(sounds).toEqual([{ kind: A.SWITCHING_ON, volumeTier: 'whisper', ofEvent: eventIds[0] }]);
  });

  test('inserting, which is putting underneath, makes one sound and it is inserting\'s', () => {
    const { world, room, player } = setupBasicWorld();
    world.registerActionSounds();
    const box = world.createEntity('box', 'container');
    box.add(new ContainerTrait());
    world.moveEntity(box.id, room.id);
    const coin = world.createEntity('coin', 'object');
    world.moveEntity(coin.id, player.id);
    const { sounds, eventIds } = act(world, A.INSERTING, 'if.event.put_in', coin, box);
    expect(eventIds).toHaveLength(1);
    expect(sounds).toEqual([{ kind: A.INSERTING, volumeTier: 'whisper', ofEvent: eventIds[0] }]);
  });

  test('a world that did not turn action sounds on makes none', () => {
    const { world, room } = setupBasicWorld();
    const coin = world.createEntity('coin', 'object');
    world.moveEntity(coin.id, room.id);
    const { sounds, eventIds } = act(world, A.TAKING, 'if.event.taken', coin);
    expect(eventIds).toHaveLength(1);
    expect(sounds).toEqual([]);
  });

  interface Scene { world: WorldModel; room: IFEntity; player: IFEntity; make(name: string, where: IFEntity, ...traits: ITrait[]): IFEntity }
  interface Acting { entity?: IFEntity; secondEntity?: IFEntity; preposition?: string }

  /** One success of an action, run through its real phases in a world with action sounds on. */
  function soundsOf(actionId: string, set: (scene: Scene) => Acting): { sounds: string[]; types: string[] } {
    const { world, room, player } = setupBasicWorld();
    world.registerActionSounds();
    const make = (name: string, where: IFEntity, ...traits: ITrait[]) => {
      const made = world.createEntity(name, 'object');
      for (const trait of traits) made.add(trait);
      world.moveEntity(made.id, where.id);
      return made;
    };
    const action = standardActions.find((one) => one.id === actionId)!;
    const context = createRealTestContext(action, world, createCommand(actionId, set({ world, room, player, make })));
    const sounds: string[] = [];
    context.emitSound = (sound) => { sounds.push(`${sound.kind} ${sound.volumeTier}`); };
    expect([actionId, runValidatePhase(action, context)]).toMatchObject([actionId, { valid: true }]);
    runExecutePhase(action, context);
    return { sounds, types: runReportPhase(action, context).map((event) => event.type) };
  }

  const SUCCESSES: ReadonlyArray<readonly [string, (scene: Scene) => Acting]> = [
    [A.TAKING, ({ make, room }) => ({ entity: make('coin', room) })],
    [A.DROPPING, ({ make, player }) => ({ entity: make('coin', player) })],
    [A.PUTTING, ({ make, room, player }) => ({ entity: make('coin', player), secondEntity: make('shelf', room, new SupporterTrait()), preposition: 'on' })],
    [A.REMOVING, ({ make, room }) => { const box = make('box', room, new ContainerTrait()); return { entity: make('coin', box), secondEntity: box, preposition: 'from' }; }],
    [A.GIVING, ({ make, room, player }) => ({ entity: make('coin', player), secondEntity: make('monk', room, new ActorTrait(), new ContainerTrait()), preposition: 'to' })],
    [A.WEARING, ({ make, player }) => ({ entity: make('hat', player, new WearableTrait()) })],
    [A.TAKING_OFF, ({ make, player }) => ({ entity: make('hat', player, new WearableTrait({ isWorn: true, wornBy: player.id })) })],
    [A.EATING, ({ make, player }) => ({ entity: make('bun', player, new EdibleTrait()) })],
    [A.DRINKING, ({ make, player }) => ({ entity: make('tea', player, new EdibleTrait({ liquid: true })) })],
    [A.SWITCHING_ON, ({ make, room }) => ({ entity: make('fan', room, new SwitchableTrait({ isOn: false })) })],
    [A.SWITCHING_OFF, ({ make, room }) => ({ entity: make('fan', room, new SwitchableTrait({ isOn: true })) })],
    [A.LIGHTING, ({ make, room }) => ({ entity: make('candle', room, new LightSourceTrait({ isLit: false })) })],
    [A.EXTINGUISHING, ({ make, room }) => ({ entity: make('candle', room, new LightSourceTrait({ isLit: true })) })],
    [A.LOCKING, ({ make, room }) => ({ entity: make('box', room, new OpenableTrait({ isOpen: false }), new LockableTrait({ isLocked: false })) })],
    [A.UNLOCKING, ({ make, room }) => ({ entity: make('box', room, new OpenableTrait({ isOpen: false }), new LockableTrait({ isLocked: true })) })],
    [A.OPENING, ({ make, room }) => ({ entity: make('box', room, new ContainerTrait(), new OpenableTrait({ isOpen: false })) })],
    [A.CLOSING, ({ make, room }) => ({ entity: make('box', room, new ContainerTrait(), new OpenableTrait({ isOpen: true })) })],
    [A.ENTERING, ({ make, room }) => ({ entity: make('booth', room, new ContainerTrait(), new EnterableTrait()) })],
    [A.EXITING, ({ make, room, player, world }) => { world.moveEntity(player.id, make('booth', room, new ContainerTrait(), new EnterableTrait()).id); return {}; }],
    [A.CLIMBING, ({ make, room }) => ({ entity: make('rope', room, new ClimbableTrait(), new SupporterTrait(), new EnterableTrait()) })],
    [A.PUSHING, ({ make, room }) => ({ entity: make('cart', room, new PushableTrait()) })],
    [A.PULLING, ({ make, room }) => ({ entity: make('cord', room, new PullableTrait()) })],
    [A.THROWING, ({ make, room, player }) => ({ entity: make('coin', player), secondEntity: make('monk', room, new ActorTrait()), preposition: 'at' })],
    [A.JUMPING, () => ({})],
  ];

  test.each(SUCCESSES)('%s makes exactly one sound when it is really done', (actionId, set) => {
    const { sounds, types } = soundsOf(actionId, set);
    expect({ sounds, types }).toEqual({ sounds: [`${actionId} ${loudnessOf.get(actionId)}`], types });
  });

  test('pulling a thing off its anchor, reported only as a detaching, sounds as pulling', () => {
    const { sounds, types } = soundsOf(A.PULLING, ({ make, room }) => {
      const wall = make('wall', room);
      return { entity: make('poster', room, new PullableTrait(), new AttachedTrait({ attachedTo: wall.id, detachable: true })) };
    });
    expect(types).toEqual(['if.event.detached']);
    expect(sounds).toEqual([`${A.PULLING} subdued`]);
  });

  test('an attack that breaks its target makes the attack\'s sound and the breaking\'s, and one that does nothing makes none', () => {
    const breaks = soundsOf(A.ATTACKING, ({ make, room }) => ({ entity: make('vase', room, new BreakableTrait()) }));
    expect(breaks.sounds).toEqual([`${A.ATTACKING} normal`, `${A.BREAKING} normal`]);
    const nothing = soundsOf(A.ATTACKING, ({ make, room }) => ({ entity: make('rock', room) }));
    expect(nothing.types).toContain('if.event.attacked');
    expect(nothing.sounds).toEqual([]);
  });

  test('an attack with a weapon picked up on the way makes one sound', () => {
    const { sounds, types } = soundsOf(A.ATTACKING, ({ make, room }) => (
      { entity: make('vase', room, new BreakableTrait()), secondEntity: make('stick', room), preposition: 'with' }));
    expect(types).toContain('if.event.attacked');
    expect(sounds.filter((sound) => sound.startsWith(A.ATTACKING))).toEqual([`${A.ATTACKING} normal`]);
  });
});
