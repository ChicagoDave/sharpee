/**
 * pin-forms.test.ts — `evaluateStateExpression` answers every pin form it
 * answered before recognition moved to the loader's `parsePin` (ADR-356
 * D2; the read direction of one grammar). Each case pins a verdict and,
 * on a miss, the exact details line the runners and the IDE surface show,
 * against a real `WorldModel` — no stub of the world.
 *
 * Owner context: transcript-tester test suite (tooling).
 */
import { describe, expect, it } from 'vitest';
import { IdentityTrait, OpenableTrait, RoomTrait, WorldModel, ActorTrait } from '@sharpee/world-model';
import { evaluateStateExpression } from '../src/index.js';
import type { StoryStateKeys } from '../src/index.js';

const KEYS: StoryStateKeys = {
  storyState: 'test.story.state',
  entityStatePrefix: 'test.state.',
  entityIdAttribute: 'testId',
};

/** A hall holding a player with a coin, a closed box, and a `dark` lamp with an alias; the story `calm`. */
function hall() {
  const w = new WorldModel();
  w.setStateValue(KEYS.storyState, 'calm');
  const room = w.createEntity('hall', 'room');
  const player = w.createEntity('player', 'actor');
  w.moveEntity(player.id, room.id);
  player.add(new ActorTrait({ isPlayable: true }));
  w.setPlayer(player.id);
  const coin = w.createEntity('coin', 'item');
  w.moveEntity(coin.id, player.id);
  const box = w.createEntity('box', 'container');
  box.add(new OpenableTrait({ isOpen: false }));
  w.moveEntity(box.id, room.id);
  const lamp = w.createEntity('brass lamp', 'item');
  lamp.add(new IdentityTrait({ name: 'brass lamp', aliases: ['lamp'] }));
  lamp.attributes[KEYS.entityIdAttribute] = 'brass-lamp';
  w.setStateValue(KEYS.entityStatePrefix + 'brass-lamp', 'dark');
  w.moveEntity(lamp.id, room.id);
  return { w, room, player, coin, box, lamp };
}

describe('story.state', () => {
  it('reads the phase with keys, and misses by name', () => {
    const { w } = hall();
    expect(evaluateStateExpression('story.state = calm', w, KEYS).matches).toBe(true);
    expect(evaluateStateExpression('story.state != calm', w, KEYS).matches).toBe(false);
    expect(evaluateStateExpression('story.state = hunted', w, KEYS)).toEqual({
      matches: false,
      details: 'story.state is "calm", expected "hunted"',
    });
    expect(evaluateStateExpression('story.state != calm', w, KEYS).details).toBe('story.state should not be "calm"');
  });

  it('names a story without phases', () => {
    const w = new WorldModel();
    expect(evaluateStateExpression('story.state = calm', w, KEYS).details).toBe('story.state: this story declares no states');
  });

  it('without keys is an entity named story, so it misses as one', () => {
    expect(evaluateStateExpression('story.state = calm', hall().w)).toEqual({ matches: false, details: 'Entity "story" not found' });
  });
});

describe('entity.property and entity.location', () => {
  it('reads a spatial property against a place name or id', () => {
    const { w, room } = hall();
    expect(evaluateStateExpression('player.location = hall', w).matches).toBe(true);
    expect(evaluateStateExpression(`player.location = ${room.id}`, w).matches).toBe(true);
    expect(evaluateStateExpression('player.location != hall', w).matches).toBe(false);
  });

  // GH #533: a verdict names places and things by the names authors wrote,
  // never by engine ids.
  it('names the actual and expected entities by display name on a miss', () => {
    const { w, room } = hall();
    const details = evaluateStateExpression('coin.location = hall', w).details;
    expect(details).toBe('coin.location is "player", expected "hall"');
    expect(details).not.toContain(room.id);
    expect(details).not.toContain(w.playerCharacter.id);
  });

  it('names the entity a negated location pin should not be in', () => {
    const { w, room } = hall();
    const details = evaluateStateExpression('player.location != hall', w).details;
    expect(details).toBe('player.location should not be "hall"');
    expect(details).not.toContain(room.id);
  });

  it('prints an IdentityTrait name, not the id, when the claim was written by id', () => {
    const { w } = hall();
    const lamp = w.getAllEntities().find((e) => e.name === 'brass lamp')!;
    const details = evaluateStateExpression(`coin.location = ${lamp.id}`, w).details;
    expect(details).toBe('coin.location is "player", expected "brass lamp"');
  });

  it('reads a trait flag as a boolean', () => {
    const { w } = hall();
    expect(evaluateStateExpression('box.isOpen = false', w).matches).toBe(true);
    expect(evaluateStateExpression('box.isOpen = true', w)).toEqual({ matches: false, details: 'box.isOpen is "false", expected "true"' });
    expect(evaluateStateExpression('box.isOpen != true', w).matches).toBe(true);
  });

  it('misses a missing entity by name', () => {
    expect(evaluateStateExpression('ghost.location = hall', hall().w).details).toBe('Entity "ghost" not found');
  });

  // GH #548: `offstage` is Chord's word for an entity in no place.
  it('holds `= offstage` for an entity moved out of the world, and misses it for one in place', () => {
    const { w, coin } = hall();
    expect(evaluateStateExpression('coin.location = offstage', w)).toEqual({
      matches: false,
      details: 'coin.location is "player", expected "offstage"',
    });
    w.moveEntity(coin.id, null);
    expect(w.getLocation(coin.id)).toBeUndefined();
    expect(evaluateStateExpression('coin.location = offstage', w)).toEqual({ matches: true, details: undefined });
  });

  it('holds `!= offstage` for an entity in place, and misses it for one offstage', () => {
    const { w, coin } = hall();
    expect(evaluateStateExpression('coin.location != offstage', w).matches).toBe(true);
    w.moveEntity(coin.id, null);
    expect(evaluateStateExpression('coin.location != offstage', w)).toEqual({
      matches: false,
      details: 'coin.location should not be "offstage"',
    });
  });

  it('names an offstage actual as offstage when a place was expected', () => {
    const { w, coin } = hall();
    w.moveEntity(coin.id, null);
    expect(evaluateStateExpression('coin.location = hall', w).details).toBe('coin.location is "offstage", expected "hall"');
  });

  it('accepts an IR-style hyphenated head', () => {
    const { w, room } = hall();
    const shears = w.createEntity('garden-shears', 'item');
    w.moveEntity(shears.id, room.id);
    expect(evaluateStateExpression('garden-shears.location = hall', w).matches).toBe(true);
  });
});

describe('entity.collection contains item', () => {
  it('reads inventory and contents, both ways', () => {
    const { w } = hall();
    expect(evaluateStateExpression('player.inventory contains coin', w).matches).toBe(true);
    expect(evaluateStateExpression('player.inventory not-contains coin', w).matches).toBe(false);
    expect(evaluateStateExpression('box.contents contains coin', w)).toEqual({
      matches: false,
      details: 'box.contents does not contain "coin"',
    });
    expect(evaluateStateExpression('player.inventory not-contains coin', w).details).toBe('player.inventory should not contain "coin"');
  });

  it('names a property that is not a collection', () => {
    expect(evaluateStateExpression('box.isOpen contains coin', hall().w).details).toBe('box.isOpen is not a collection');
  });
});

describe('[the] name is state', () => {
  it('reads a declared state by name, alias, and negation', () => {
    const { w } = hall();
    expect(evaluateStateExpression('the brass lamp is dark', w, KEYS).matches).toBe(true);
    expect(evaluateStateExpression('lamp is dark', w, KEYS).matches).toBe(true);
    expect(evaluateStateExpression('the lamp is not lit', w, KEYS).matches).toBe(true);
    expect(evaluateStateExpression('the lamp is lit', w, KEYS)).toEqual({ matches: false, details: 'the lamp is "dark", expected "lit"' });
    expect(evaluateStateExpression('the story is calm', w, KEYS).matches).toBe(true);
  });

  it('names an entity without states, and is not a claim without keys', () => {
    const { w } = hall();
    expect(evaluateStateExpression('the coin is shiny', w, KEYS).details).toBe('the coin: not a Chord entity (no IR id), so it has no states');
    expect(evaluateStateExpression('the lamp is dark', w).details).toBe('Could not parse expression: the lamp is dark');
  });
});

describe('a multi-word head in the dotted forms (GH #375)', () => {
  it('parses as a claim and fails by name, not as unparseable', () => {
    expect(evaluateStateExpression('first partner.location = anywhere', hall().w, KEYS)).toEqual({
      matches: false,
      details: 'Entity "first partner" not found',
    });
  });
});

describe('a clause occurrence reads the firing counter under the clause identity (ADR-356 D2 as amended 2026-10-11; the head spelling per ADR-388 D7)', () => {
  const COUNTED: StoryStateKeys = { ...KEYS, clauseOccurrencePrefix: 'test.occurrence.clause.' };

  it('composes the key from the prefix, the owner\'s IR id, the trait and the head as the compiler ids it; an absent counter is 0', () => {
    const { w } = hall();
    expect(evaluateStateExpression('brass lamp on rubbing by player occurrence = 0', w, COUNTED)).toEqual({ matches: true });
    w.setStateValue('test.occurrence.clause.brass-lamp.after-rubbing-by-player#2', 3);
    expect(evaluateStateExpression('the brass lamp after rubbing by player #2 occurrence = 3', w, COUNTED)).toEqual({ matches: true });
    expect(evaluateStateExpression('brass lamp after rubbing by player #2 occurrence = 1', w, COUNTED)).toEqual({
      matches: false,
      details: 'brass lamp after rubbing by player #2 has fired 3 times, expected 1',
    });
    w.setStateValue('test.occurrence.clause.brass-lamp.trait.shiny.on-rubbing-by-player', 1);
    expect(evaluateStateExpression('brass lamp trait shiny on rubbing by player occurrence = 1', w, COUNTED)).toEqual({ matches: true });
    w.setStateValue('test.occurrence.clause.story.on-every-turn', 2);
    expect(evaluateStateExpression('story on every-turn occurrence = 2', w, COUNTED)).toEqual({ matches: true });
  });

  it('names a missing owner and a non-Chord entity, and is no claim without the prefix', () => {
    const { w } = hall();
    expect(evaluateStateExpression('gazebo on rubbing by player occurrence = 0', w, COUNTED)).toEqual({ matches: false, details: 'Entity "gazebo" not found' });
    expect(evaluateStateExpression('coin on rubbing by player occurrence = 0', w, COUNTED)).toEqual({
      matches: false,
      details: 'coin on rubbing by player: not a Chord entity (no IR id), so it has no clauses',
    });
    expect(evaluateStateExpression('brass lamp on rubbing by player occurrence = 0', w, KEYS)).toEqual({
      matches: false,
      details: 'Could not parse expression: brass lamp on rubbing by player occurrence = 0',
    });
  });
});

describe('what is not a claim', () => {
  it.each([
    'prune the vine',
    'the weather asked once',
    'player.bell has expired',
    'player.bell at dusk',
  ])('%s — could not parse, never a pass', (expression) => {
    expect(evaluateStateExpression(expression, hall().w, KEYS)).toEqual({
      matches: false,
      details: `Could not parse expression: ${expression}`,
    });
  });
});

describe('a state adjective reads the trait flag beside a declared state (GH #549 Phase 3)', () => {
  function cellar() {
    const w = new WorldModel();
    const room = w.createEntity('cellar', 'room');
    const player = w.createEntity('player', 'actor');
    player.add(new ActorTrait({ isPlayable: true }));
    w.moveEntity(player.id, room.id);
    w.setPlayer(player.id);
    const stove = w.createEntity('stove', 'container');
    stove.add(new OpenableTrait({ isOpen: false }));
    stove.attributes[KEYS.entityIdAttribute] = 'stove';
    w.setStateValue(KEYS.entityStatePrefix + 'stove', 'hot');
    w.moveEntity(stove.id, room.id);
    return { w, stove };
  }

  it('`is closed` holds off the openable flag while the declared state stays `hot`', () => {
    const { w } = cellar();
    expect(evaluateStateExpression('the stove is hot', w, KEYS).matches).toBe(true);
    expect(evaluateStateExpression('the stove is closed', w, KEYS).matches).toBe(true);
    expect(evaluateStateExpression('the stove is not closed', w, KEYS)).toEqual({ matches: false, details: 'the stove should not be "closed"' });
    expect(evaluateStateExpression('the stove is open', w, KEYS)).toEqual({ matches: false, details: 'the stove is "closed", expected "open"' });
  });

  it('an adjective of a trait the entity lacks misses against the declared state, as before', () => {
    const { w } = cellar();
    expect(evaluateStateExpression('the stove is locked', w, KEYS)).toEqual({ matches: false, details: 'the stove is "hot", expected "locked"' });
  });
});

describe('a declared state named `gone` reads as the gone claim (GH #549 Phase 3)', () => {
  it('holds for `change X to gone` as it does for a removed entity', () => {
    const w = new WorldModel();
    const room = w.createEntity('cell', 'room');
    const player = w.createEntity('player', 'actor');
    player.add(new ActorTrait({ isPlayable: true }));
    w.moveEntity(player.id, room.id);
    w.setPlayer(player.id);
    const jacobs = w.createEntity('Jacobs', 'actor');
    jacobs.attributes[KEYS.entityIdAttribute] = 'jacobs';
    w.moveEntity(jacobs.id, room.id);
    const keys: StoryStateKeys = { ...KEYS, entityGonePrefix: 'test.gone.' };
    w.setStateValue(keys.entityStatePrefix + 'jacobs', 'straining');
    expect(evaluateStateExpression('jacobs is gone', w, keys).matches).toBe(false);
    w.setStateValue(keys.entityStatePrefix + 'jacobs', 'gone');
    expect(evaluateStateExpression('jacobs is gone', w, keys).matches).toBe(true);
    expect(evaluateStateExpression('jacobs is not gone', w, keys).matches).toBe(false);
  });
});

describe('a location pin over a region reads membership, not containment (GH #549 Phase 5, GH #538)', () => {
  /** A hall outside the Grounds; an east yard and a west yard inside it; the player in the hall holding a coin. */
  function estate() {
    const w = new WorldModel();
    const hall = w.createEntity('hall', 'room');
    const east = w.createEntity('east yard', 'room');
    const west = w.createEntity('west yard', 'room');
    for (const room of [hall, east, west]) room.add(new RoomTrait());
    const grounds = w.createRegion('rg-grounds', { name: 'Grounds' });
    w.assignRoom(east.id, grounds.id);
    w.assignRoom(west.id, grounds.id);
    const player = w.createEntity('player', 'actor');
    player.add(new ActorTrait({ isPlayable: true }));
    w.moveEntity(player.id, hall.id);
    w.setPlayer(player.id);
    const coin = w.createEntity('coin', 'item');
    w.moveEntity(coin.id, player.id);
    return { w, hall, east, west, grounds, player, coin };
  }

  it('holds for an entity whose room is in the region, and for one carried there, in either yard', () => {
    const { w, east, west, player } = estate();
    w.moveEntity(player.id, east.id);
    expect(evaluateStateExpression('player.location = Grounds', w).matches).toBe(true);
    expect(evaluateStateExpression('coin.location = Grounds', w).matches).toBe(true);
    expect(evaluateStateExpression('player.location != Grounds', w).matches).toBe(false);
    w.moveEntity(player.id, west.id);
    expect(evaluateStateExpression('player.location = Grounds', w).matches).toBe(true);
  });

  it('misses outside the region, naming the room the entity is in and the region expected', () => {
    const { w, hall } = estate();
    const miss = evaluateStateExpression('player.location = Grounds', w);
    expect(miss.matches).toBe(false);
    expect(miss.details).toBe('player.location is "hall", which is not in "Grounds"');
    expect(miss.details).not.toContain(hall.id);
    expect(evaluateStateExpression('player.location != Grounds', w).matches).toBe(true);
  });

  it('a negated region pin that fails names the region the entity should not be in', () => {
    const { w, east, player } = estate();
    w.moveEntity(player.id, east.id);
    const miss = evaluateStateExpression('player.location != Grounds', w);
    expect(miss.matches).toBe(false);
    expect(miss.details).toBe('player.location should not be in "Grounds"');
  });

  it('a region named by its id reads the same way', () => {
    const { w, east, player, grounds } = estate();
    w.moveEntity(player.id, east.id);
    expect(evaluateStateExpression(`player.location = ${grounds.id}`, w).matches).toBe(true);
  });
});

describe('a state pin asked of the story (ADR-423 changes 13 and 16)', () => {
  const groups: Record<string, Record<string, string>> = { 'brass-lamp': { light: 'dim', wear: 'dented' }, story: { hour: 'dawn' } };
  const words: Record<string, string[]> = { light: ['dim', 'bright', 'dull'], wear: ['new', 'dented', 'dull'], hour: ['dawn', 'dusk'] };
  const ASKED: StoryStateKeys = {
    ...KEYS,
    statePin: (owner, group, word) => {
      if (owner === 'start sequence') return { kind: 'state', actual: 'idle' };
      const own = groups[owner];
      if (!own) return undefined;
      const meant = Object.keys(own).filter((name) => (group === null ? words[name].includes(word) : name === group));
      if (meant.length > 1) return { kind: 'ambiguous', groups: meant };
      return meant.length === 1 ? { kind: 'state', actual: own[meant[0]] } : { kind: 'no-state' };
    },
  };
  const read = (pin: string) => evaluateStateExpression(pin, hall().w, ASKED);

  it('reads the group named, and the bare word that one group has', () => {
    expect(read("the brass lamp's wear is dented")).toEqual({ matches: true, details: undefined });
    expect(read("the lamp's wear is new")).toEqual({ matches: false, details: `the lamp's wear is "dented", expected "new"` });
    expect(read("the lamp's wear is not dented")).toEqual({ matches: false, details: `the lamp's wear should not be "dented"` });
    expect(read('the lamp is dim').matches).toBe(true);
    expect(read('the lamp is bright')).toEqual({ matches: false, details: 'the lamp is "dim", expected "bright"' });
  });

  it('a bare word in two groups fails both ways and names them', () => {
    for (const pin of ['the lamp is dull', 'the lamp is not dull']) {
      expect(read(pin)).toEqual({ matches: false, details: `the lamp: "dull" is a state in more than one group, so name one: the lamp's light or the lamp's wear` });
    }
  });

  it('a group that is not there fails both ways', () => {
    expect(read("the lamp's temper is calm")).toEqual({ matches: false, details: `the lamp's temper: has no state "calm"` });
    expect(read("the lamp's temper is not calm").matches).toBe(false);
  });

  it('reads the story\'s groups, and a machine by its name', () => {
    expect(read("the story's hour is dawn").matches).toBe(true);
    expect(read('story.state = dusk').details).toBe('story.state is "dawn", expected "dusk"');
    expect(read('the start sequence is idle').matches).toBe(true);
    expect(read('the start sequence is flowing').matches).toBe(false);
  });
});
