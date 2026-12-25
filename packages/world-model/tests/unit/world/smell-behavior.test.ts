/**
 * SmellBehavior: what an actor can smell, over real rooms, doors and
 * containers.
 *
 * Public interface: none (tests).
 * Owner context: `@sharpee/world-model` — smell.
 */

import { beforeEach, describe, expect, it } from 'vitest';
import {
  ActorTrait,
  ContainerTrait,
  DoorTrait,
  EdibleTrait,
  IFEntity,
  LightSourceTrait,
  OpenableTrait,
  RoomTrait,
  ScentTrait,
  SmellBehavior,
  WorldModel,
} from '../../../src';

describe('SmellBehavior', () => {
  let world: WorldModel;
  let kitchen: IFEntity;
  let pantry: IFEntity;
  let cook: IFEntity;

  const make = (name: string, type: string, place?: IFEntity): IFEntity => {
    const entity = world.createEntity(name, type);
    if (place) world.moveEntity(entity.id, place.id);
    return entity;
  };
  const room = (name: string): IFEntity => {
    const place = make(name, 'room');
    place.add(new RoomTrait());
    return place;
  };
  const door = (isOpen: boolean, stands: IFEntity): IFEntity => {
    const between = make('door', 'door', stands);
    between.add(new DoorTrait({ room1: kitchen.id, room2: pantry.id }));
    between.add(new OpenableTrait({ isOpen }));
    return between;
  };
  const food = (place?: IFEntity): IFEntity => {
    const bread = make('bread', 'object', place);
    bread.add(new EdibleTrait());
    return bread;
  };
  const smells = (thing: IFEntity): boolean => SmellBehavior.canSmell(cook, thing, world);

  beforeEach(() => {
    world = new WorldModel();
    kitchen = room('Kitchen');
    pantry = room('Pantry');
    cook = make('cook', 'actor', kitchen);
    cook.add(new ActorTrait());
  });

  it('a declared scent, food, a person and a lit light have a smell; a stone and an unlit light do not', () => {
    const herb = make('herb', 'object', kitchen);
    herb.add(new ScentTrait({ strength: 'faint' }));
    const guest = make('guest', 'actor', kitchen);
    guest.add(new ActorTrait());
    const lit = make('lit lamp', 'object', kitchen);
    lit.add(new LightSourceTrait({ isLit: true }));
    const unlit = make('unlit lamp', 'object', kitchen);
    unlit.add(new LightSourceTrait({ isLit: false }));
    expect([herb, food(kitchen), guest, lit].map(smells)).toEqual([true, true, true, true]);
    expect([make('stone', 'object', kitchen), unlit].map(smells)).toEqual([false, false]);
  });

  it('only a strong scent gets out of a closed container, and anything does once it is open', () => {
    const box = make('box', 'container', kitchen);
    box.add(new ContainerTrait());
    box.add(new OpenableTrait({ isOpen: true }));
    const bread = food(box);
    const cheese = make('cheese', 'object', box);
    cheese.add(new ScentTrait({ strength: 'strong' }));
    expect([bread, cheese].map(smells)).toEqual([true, true]);
    box.get(OpenableTrait)!.isOpen = false;
    expect([bread, cheese].map(smells)).toEqual([false, true]);
  });

  it('a smell comes through an open door from either side it stands on, and not a closed one', () => {
    const bread = food(pantry);
    expect(smells(bread)).toBe(false);
    const between = door(true, pantry);
    expect(smells(bread)).toBe(true);
    between.get(OpenableTrait)!.isOpen = false;
    expect(smells(bread)).toBe(false);
    world.moveEntity(between.id, kitchen.id);
    between.get(OpenableTrait)!.isOpen = true;
    expect(smells(bread)).toBe(true);
  });

  it('a door with nothing to open lets a smell through, and one standing in neither room does not', () => {
    const bread = food(pantry);
    const arch = make('arch', 'door', kitchen);
    arch.add(new DoorTrait({ room1: kitchen.id, room2: pantry.id }));
    expect(smells(bread)).toBe(true);
    world.moveEntity(arch.id, room('Attic').id);
    expect(smells(bread)).toBe(false);
  });

  it('with two doors between the rooms, the one in the actor\'s room decides', () => {
    const bread = food(pantry);
    const far = door(true, pantry);
    const near = door(false, kitchen);
    expect(smells(bread)).toBe(false);
    near.get(OpenableTrait)!.isOpen = true;
    far.get(OpenableTrait)!.isOpen = false;
    expect(smells(bread)).toBe(true);
  });

  it('near is the same room; too far is another room; a thing nowhere is neither', () => {
    const answers = (thing: IFEntity) => [SmellBehavior.isNear(cook, thing, world), SmellBehavior.isTooFar(cook, thing, world)];
    expect(answers(food(kitchen))).toEqual([true, false]);
    expect(answers(food(pantry))).toEqual([false, true]);
    const lost = food();
    expect(answers(lost)).toEqual([false, false]);
    expect(smells(lost)).toBe(false);
  });
});
