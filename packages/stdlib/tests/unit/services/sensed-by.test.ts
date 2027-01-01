/**
 * What an actor senses where it stands: `PerceptionService.sensedBy`, on a
 * real world with the real sense systems (ADR-418 D2, Acceptance 1).
 */
import { beforeEach, describe, expect, test } from 'vitest';
import {
  ActorTrait, ContainerTrait, Direction, EntityType, IdentityTrait, ListenerTrait, OpenableTrait, RoomTrait, ScentTrait, SoundingTrait, WorldModel,
  type IFEntity,
} from '@sharpee/world-model';
import { PerceptionService } from '../../../src/services/PerceptionService';

const service = new PerceptionService();
let world: WorldModel;
let hall: IFEntity;
let cellar: IFEntity;
let orrin: IFEntity;
let coin: IFEntity;

function make(name: string, type: string, place: IFEntity): IFEntity {
  const entity = world.createEntity(name, type);
  world.moveEntity(entity.id, place.id);
  return entity;
}
const sensed = (): Record<string, string[]> =>
  Object.fromEntries(service.sensedBy(orrin, world).map(({ entity, senses }) => [entity.name, [...senses]]));

beforeEach(() => {
  world = new WorldModel();
  [hall, cellar] = [['Hall', false], ['Cellar', true]].map(([name, dark]) => {
    const room = world.createEntity(name as string, EntityType.ROOM);
    room.add(new RoomTrait({ requiresLight: dark as boolean }));
    return room;
  });
  orrin = make('Orrin', EntityType.ACTOR, hall);
  orrin.add(new ActorTrait());
  coin = make('coin', EntityType.ITEM, hall);
});

describe('PerceptionService.sensedBy', () => {
  test('sees the room and what is in it, and neither itself nor what is elsewhere', () => {
    make('rope', EntityType.ITEM, cellar);
    expect(sensed()).toEqual({ Hall: ['sight'], coin: ['sight'] });
  });

  test('sees nothing in the dark, the room it is in among it, but a light', () => {
    make('rope', EntityType.ITEM, cellar);
    world.moveEntity(orrin.id, cellar.id);
    expect(sensed()).toEqual({});
    world.moveEntity(coin.id, orrin.id);
    expect(sensed()).toEqual({ coin: ['touch'] });
  });

  test('does not see into a closed container, and does into an open one', () => {
    const box = make('box', EntityType.CONTAINER, hall);
    box.add(new ContainerTrait());
    box.add(new OpenableTrait({ isOpen: true }));
    world.moveEntity(coin.id, box.id);
    box.get(OpenableTrait)!.isOpen = false;
    expect(sensed()).toEqual({ Hall: ['sight'], box: ['sight'] });
    box.get(OpenableTrait)!.isOpen = true;
    expect(sensed()).toHaveProperty('coin');
  });

  test('touches what it carries, in the dark too', () => {
    world.moveEntity(coin.id, orrin.id);
    expect(sensed().coin).toEqual(['sight', 'touch']);
    world.moveEntity(orrin.id, cellar.id);
    expect(sensed().coin).toContain('touch');
  });

  test('hears and smells a thing only when it has a sound or a scent of its own', () => {
    orrin.add(new ListenerTrait());
    make('Vey', EntityType.ACTOR, hall).add(new ActorTrait());
    make('clock', EntityType.ITEM, hall).add(new SoundingTrait({ tier: 'normal' }));
    make('cheese', EntityType.ITEM, hall).add(new ScentTrait({ strength: 'moderate' }));
    expect(sensed()).toEqual({ Hall: ['sight'], coin: ['sight'], Vey: ['sight'], clock: ['sight', 'hearing'], cheese: ['sight', 'smell'] });
  });

  test('hears in the dark what it cannot see, and only when it is a hearer', () => {
    make('clock', EntityType.ITEM, cellar).add(new SoundingTrait({ tier: 'normal' }));
    world.moveEntity(orrin.id, cellar.id);
    expect(sensed()).toEqual({});
    orrin.add(new ListenerTrait());
    expect(sensed()).toEqual({ clock: ['hearing'] });
  });

  test('hears a sound next door only when it arrives fully, and a hidden thing all the same', () => {
    orrin.add(new ListenerTrait());
    hall.get(RoomTrait)!.exits = { [Direction.NORTH]: { destination: cellar.id, audible: true } };
    cellar.get(RoomTrait)!.exits = { [Direction.SOUTH]: { destination: hall.id, audible: true } };
    make('gong', EntityType.ITEM, cellar).add(new SoundingTrait({ tier: 'shouting' }));
    make('clock', EntityType.ITEM, cellar).add(new SoundingTrait({ tier: 'subdued' }));
    const watch = make('watch', EntityType.ITEM, hall);
    watch.add(new SoundingTrait({ tier: 'normal' }));
    watch.add(new IdentityTrait({ name: 'watch', concealed: true }));
    expect(sensed()).toEqual({ Hall: ['sight'], coin: ['sight'], gong: ['hearing'], watch: ['hearing'] });
  });

  test('smells a strong scent out of a closed box, and changes nothing', () => {
    const box = make('box', EntityType.CONTAINER, hall);
    box.add(new ContainerTrait());
    box.add(new OpenableTrait({ isOpen: true }));
    const cheese = make('cheese', EntityType.ITEM, box);
    box.get(OpenableTrait)!.isOpen = false;
    cheese.add(new ScentTrait({ strength: 'strong' }));
    const before = JSON.stringify(world.toJSON());
    expect(sensed().cheese).toEqual(['smell']);
    expect(JSON.stringify(world.toJSON())).toBe(before);
  });
});
