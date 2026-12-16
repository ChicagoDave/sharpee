/**
 * chapters.test.ts — scaffolding for the chapters plugin and channel over a
 * hand-built world: forward-only begins, one fire per row, the stale event,
 * and the channel's projection. The REAL path — `GameEngine.executeTurn`
 * through the loader on a Chord fixture — is
 * `packages/story-loader/tests/adr-330-chapters.test.ts` (rule 13a).
 */
import { describe, expect, it } from 'vitest';
import type { TurnPluginContext } from '@sharpee/plugins';
import {
  CHAPTER_ANNOUNCED_KEY,
  CHAPTER_BEGAN_EVENT,
  CHAPTER_CURRENT_KEY,
  CHAPTER_FIRED_PREFIX,
  CHAPTER_STALE_EVENT,
  chapterChannel,
  createChaptersPlugin,
  registerChaptersChannels,
  type ChapterRow,
} from '../src';

/** A world that is only a state map — all the plugin reads. */
function fakeWorld() {
  const state = new Map<string, unknown>();
  return {
    state,
    getStateValue: (k: string) => state.get(k),
    setStateValue: (k: string, v: unknown) => void state.set(k, v),
  };
}

// A row's title and description are styled text (ADR-414 D9): the first
// row's title holds a decoration, as a bracket in a chapter row gives it.
const MARKET_TITLE = ['Chapter I: ', { className: 'sharpee-em', content: ['Market'] }];
const rows: ChapterRow[] = [
  { name: 'market', title: MARKET_TITLE, description: ['An apple.'], ordinal: 0, trigger: { kind: 'game-starts' } },
  { name: 'street', title: ['Chapter II'], description: [], ordinal: 1, trigger: { kind: 'first-visit', stateKey: 'chord.visited.r_street' } },
  { name: 'chase', title: ['Chapter III'], description: [], ordinal: 2, trigger: { kind: 'becomes', stateKey: 'chord.story.state', state: 'chase' } },
  { name: 'ball', title: ['Chapter IV'], description: [], ordinal: 3, trigger: { kind: 'timer-expires', stateKey: 'chord.timer.player.bell' } },
];

const ctx = (world: ReturnType<typeof fakeWorld>, turn: number, playerLocation: string): TurnPluginContext =>
  ({ world, turn, playerId: 'p', playerLocation, random: undefined as never }) as unknown as TurnPluginContext;

describe('createChaptersPlugin', () => {
  it('the opening row begins on the first turn and writes the current chapter name and its fired flag', () => {
    const world = fakeWorld();
    const events = createChaptersPlugin(rows).onAfterAction(ctx(world, 1, 'r_market'));
    expect(events.map((e) => e.type)).toEqual([CHAPTER_BEGAN_EVENT]);
    expect(events[0].data).toEqual({ name: 'market', title: MARKET_TITLE, description: ['An apple.'], ordinal: 0 });
    expect(world.state.get(CHAPTER_CURRENT_KEY)).toBe('market');
    expect(world.state.get(CHAPTER_FIRED_PREFIX + 'market')).toBe(true);
  });

  it('a first visit begins its chapter once; standing there again emits nothing', () => {
    const world = fakeWorld();
    const plugin = createChaptersPlugin(rows);
    plugin.onAfterAction(ctx(world, 1, 'r_market'));
    // The visited fact is what the row reads (GH #368) — not where the
    // player is standing when the plugin runs: here the player has already
    // been moved on to the market by the street's own entering clause.
    world.setStateValue('chord.visited.r_street', true);
    const first = plugin.onAfterAction(ctx(world, 2, 'r_market'));
    const again = plugin.onAfterAction(ctx(world, 3, 'r_street'));
    expect(first.map((e) => e.type)).toEqual([CHAPTER_BEGAN_EVENT]);
    expect((first[0].data as { name: string }).name).toBe('street');
    expect(again).toEqual([]);
    expect(world.state.get(CHAPTER_CURRENT_KEY)).toBe('street');
  });

  it('a state anchor and a timer expiry each begin their chapter when the world state says so', () => {
    const world = fakeWorld();
    const plugin = createChaptersPlugin(rows);
    plugin.onAfterAction(ctx(world, 1, 'r_market'));
    world.setStateValue('chord.story.state', 'chase');
    expect(plugin.onAfterAction(ctx(world, 2, 'r_market')).map((e) => (e.data as { name: string }).name)).toEqual(['chase']);
    world.setStateValue('chord.timer.player.bell', { phase: 'expired', turn: null, startedTurn: 2 });
    expect(plugin.onAfterAction(ctx(world, 3, 'r_market')).map((e) => (e.data as { name: string }).name)).toEqual(['ball']);
    expect(world.state.get(CHAPTER_CURRENT_KEY)).toBe('ball');
  });

  it('a stale trigger — an earlier row firing after a later chapter began — changes nothing and raises runtime.chapter-stale once', () => {
    const world = fakeWorld();
    const plugin = createChaptersPlugin(rows);
    plugin.onAfterAction(ctx(world, 1, 'r_market'));
    world.setStateValue('chord.story.state', 'chase');
    plugin.onAfterAction(ctx(world, 2, 'r_market'));
    world.setStateValue('chord.visited.r_street', true);
    const late = plugin.onAfterAction(ctx(world, 3, 'r_street'));
    expect(late.map((e) => e.type)).toEqual([CHAPTER_STALE_EVENT]);
    expect((late[0].data as { chapter: string; current: string }).chapter).toBe('street');
    expect((late[0].data as { current: string }).current).toBe('chase');
    expect(world.state.get(CHAPTER_CURRENT_KEY)).toBe('chase');
    expect(plugin.onAfterAction(ctx(world, 4, 'r_street'))).toEqual([]);
  });

  it('restored world state is honoured: a fired row and a current chapter name never re-fire', () => {
    const world = fakeWorld();
    world.setStateValue(CHAPTER_CURRENT_KEY, 'street');
    world.setStateValue(CHAPTER_ANNOUNCED_KEY, 'street');
    world.setStateValue(CHAPTER_FIRED_PREFIX + 'market', true);
    world.setStateValue(CHAPTER_FIRED_PREFIX + 'street', true);
    world.setStateValue('chord.visited.r_street', true);
    expect(createChaptersPlugin(rows).onAfterAction(ctx(world, 9, 'r_street'))).toEqual([]);
  });

  it('a seeded-but-unannounced opener (the loader\'s start moment) is announced once on the first turn', () => {
    const world = fakeWorld();
    world.setStateValue(CHAPTER_CURRENT_KEY, 'market');
    world.setStateValue(CHAPTER_FIRED_PREFIX + 'market', true);
    const plugin = createChaptersPlugin(rows);
    const first = plugin.onAfterAction(ctx(world, 1, 'r_market'));
    expect(first.map((e) => e.type)).toEqual([CHAPTER_BEGAN_EVENT]);
    expect(world.state.get(CHAPTER_ANNOUNCED_KEY)).toBe('market');
    expect(plugin.onAfterAction(ctx(world, 2, 'r_market'))).toEqual([]);
  });
});

describe('the opening hook (onOpening)', () => {
  /** A world as the loader seeds it before the first turn: the opener current and fired, nothing announced. */
  function seededWorld() {
    const world = fakeWorld();
    world.setStateValue(CHAPTER_CURRENT_KEY, 'market');
    world.setStateValue(CHAPTER_FIRED_PREFIX + 'market', true);
    return world;
  }

  it('announces the seeded opener and writes the announced mark', () => {
    const world = seededWorld();
    expect(world.state.get(CHAPTER_ANNOUNCED_KEY)).toBeUndefined();

    const events = createChaptersPlugin(rows).onOpening!(ctx(world, 1, 'r_market'));

    expect(events.map((e) => e.type)).toEqual([CHAPTER_BEGAN_EVENT]);
    expect(events[0].data).toEqual({ name: 'market', title: MARKET_TITLE, description: ['An apple.'], ordinal: 0 });
    expect(world.state.get(CHAPTER_ANNOUNCED_KEY)).toBe('market');
  });

  it('the first command after it prints no second card', () => {
    const world = seededWorld();
    const plugin = createChaptersPlugin(rows);
    plugin.onOpening!(ctx(world, 1, 'r_market'));

    expect(plugin.onAfterAction(ctx(world, 1, 'r_market'))).toEqual([]);
  });

  it('without the hook call, the card comes with the first command instead, once', () => {
    const world = seededWorld();
    const plugin = createChaptersPlugin(rows);

    expect(plugin.onAfterAction(ctx(world, 1, 'r_market')).map((e) => e.type)).toEqual([CHAPTER_BEGAN_EVENT]);
    expect(plugin.onAfterAction(ctx(world, 2, 'r_market'))).toEqual([]);
  });

  it('announces nothing, and writes no mark, when no chapter is current', () => {
    const world = fakeWorld();

    expect(createChaptersPlugin(rows).onOpening!(ctx(world, 1, 'r_market'))).toEqual([]);
    expect(world.state.get(CHAPTER_ANNOUNCED_KEY)).toBeUndefined();
  });
});

describe('chapterChannel', () => {
  it('projects the turn\'s last story.chapter_began event and is silent otherwise', () => {
    const world = fakeWorld();
    const events = createChaptersPlugin(rows).onAfterAction(ctx(world, 1, 'r_market'));
    const packet = chapterChannel.produce({ world, events, blocks: [], turn: 1, prevValue: undefined });
    // ADR-414 D9: the title and description cross as styled text, decoration and all.
    expect(packet).toEqual({ name: 'market', title: MARKET_TITLE, description: ['An apple.'], ordinal: 0 });
    expect(chapterChannel.produce({ world, events: [], blocks: [], turn: 2, prevValue: packet })).toBeUndefined();
  });

  it('a row with no description crosses with an empty list, and anything that is not styled text crosses as none', () => {
    const world = fakeWorld();
    world.setStateValue('chord.visited.r_street', true);
    const events = createChaptersPlugin(rows).onAfterAction(ctx(world, 1, 'r_street'));
    const street = events.filter((event) => (event.data as { name?: string }).name === 'street');
    const packet = chapterChannel.produce({ world, events: street, blocks: [], turn: 1, prevValue: undefined });
    expect(packet).toEqual({ name: 'street', title: ['Chapter II'], description: [], ordinal: 1 });

    const stray = [{ ...street[0], data: { name: 'street', title: 'a bare string', description: 5, ordinal: 1 } }];
    expect(chapterChannel.produce({ world, events: stray, blocks: [], turn: 1, prevValue: undefined })).toEqual({
      name: 'street',
      title: [],
      description: [],
      ordinal: 1,
    });
  });
});

describe('registerChaptersChannels', () => {
  it('registers story.chapter before the first prose channel (room-name), so the title precedes the room', () => {
    // Scaffolding over a recording registry; the real registry and the real
    // manifest order are pinned in story-loader's adr-330-chapters.test.ts.
    const calls: Array<{ id: string; position: unknown }> = [];
    const registry = {
      add: (channel: { id: string }, position?: unknown) => void calls.push({ id: channel.id, position }),
      get: () => undefined,
      all: () => [],
    };
    registerChaptersChannels(registry as never);
    expect(calls).toEqual([{ id: 'story.chapter', position: { before: 'room-name' } }]);
  });
});
