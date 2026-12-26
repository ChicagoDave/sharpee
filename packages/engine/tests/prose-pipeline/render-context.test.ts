/**
 * Tests for the phrase-pipeline RenderContext runtime (ADR-192, W2).
 *
 * Covers the read-only world adapter's delegation, the inert placeholder seams
 * (reference / textState / contribute), and the per-turn factory that binds the
 * turn invariants once and varies only `params` per message.
 *
 * @see ADR-192 §6
 */

import { describe, it, expect, vi } from 'vitest';
import type { EntityId, IEntity } from '@sharpee/core';
import type { TemplateChoice, TextStateStore } from '@sharpee/if-domain';
import {
  createRenderWorld,
  createRenderContextFactory,
  type WorldModelLike,
} from '../../src/prose-pipeline/render-context';

/** A stand-in entity (only identity matters for delegation checks). */
function entity(id: string): IEntity {
  return { id } as unknown as IEntity;
}

/** A spy-backed world model satisfying the minimal `WorldModelLike` surface. */
function stubWorld(): WorldModelLike & {
  getEntity: ReturnType<typeof vi.fn>;
  getContents: ReturnType<typeof vi.fn>;
  getContainingRoom: ReturnType<typeof vi.fn>;
  hasPlayerCharacter: boolean;
  playerCharacter: IEntity;
} {
  return {
    getEntity: vi.fn((id: EntityId) => entity(String(id))),
    getContents: vi.fn(() => [entity('a'), entity('b')]),
    getContainingRoom: vi.fn(() => entity('room')),
    hasPlayerCharacter: true,
    playerCharacter: entity('player'),
  };
}

const THIRD = { person: 'third' as const };

describe('createRenderWorld', () => {
  it('delegates getEntity to the model', () => {
    const world = stubWorld();
    const rw = createRenderWorld(world);
    expect(rw.getEntity('torch')).toEqual(entity('torch'));
    expect(world.getEntity).toHaveBeenCalledWith('torch');
  });

  it('maps getEntityContents onto the model getContents', () => {
    const world = stubWorld();
    const rw = createRenderWorld(world);
    expect(rw.getEntityContents('box')).toHaveLength(2);
    expect(world.getContents).toHaveBeenCalledWith('box');
  });

  it('delegates getContainingRoom to the model', () => {
    const world = stubWorld();
    const rw = createRenderWorld(world);
    expect(rw.getContainingRoom('torch')).toEqual(entity('room'));
    expect(world.getContainingRoom).toHaveBeenCalledWith('torch');
  });
});

describe('createRenderContextFactory', () => {
  it('binds the world, settings, and narrative, and varies params per message', () => {
    const rw = createRenderWorld(stubWorld());
    const settings = { serialComma: false };
    const narrative = { person: 'second' as const, playerId: 'player' };
    const make = createRenderContextFactory(rw, settings, narrative);

    const ctxA = make({ item: 'lamp' });
    const ctxB = make({ item: 'sword' });

    expect(ctxA.world).toBe(rw);
    expect(ctxA.settings).toBe(settings);
    expect(ctxA.narrative).toBe(narrative);
    expect(ctxA.params).toEqual({ item: 'lamp' });
    expect(ctxB.params).toEqual({ item: 'sword' });
  });

  it('shares the per-turn seams across every message context it builds', () => {
    const make = createRenderContextFactory(createRenderWorld(stubWorld()), {}, THIRD);
    const ctxA = make({});
    const ctxB = make({});
    expect(ctxA.reference).toBe(ctxB.reference);
    expect(ctxA.textState).toBe(ctxB.textState);
  });

  it('reference seam tracks the last-mentioned referent (ADR-197)', () => {
    const make = createRenderContextFactory(createRenderWorld(stubWorld()), {}, THIRD);
    const ctx = make({});

    expect(ctx.reference.lastMentioned()).toBeUndefined();
    ctx.reference.note({ referableId: 'torch', number: 'singular', pronounSet: 'it' });
    expect(ctx.reference.lastMentioned()).toEqual({ referableId: 'torch', number: 'singular', pronounSet: 'it' });
    ctx.reference.note({ referableId: 'coins', number: 'plural' });
    expect(ctx.reference.lastMentioned()?.referableId).toBe('coins'); // most recent wins
  });

  it('exposes the still-inert textState placeholder seam (ADR-196)', () => {
    const make = createRenderContextFactory(createRenderWorld(stubWorld()), {}, THIRD);
    const ctx = make({});

    // textState: always-empty store (ADR-196 seam not yet live).
    expect(ctx.textState.get('e', 'k')).toBeUndefined();
    ctx.textState.set('e', 'k', 3);
    expect(ctx.textState.get('e', 'k')).toBeUndefined();
  });
});

describe('slot contribution channel (ADR-195)', () => {
  const lit = (text: string): { kind: 'literal'; text: string } => ({ kind: 'literal', text });

  it('contribute then peek returns the staged phrase (channel is live, not a no-op)', () => {
    const ctx = createRenderContextFactory(createRenderWorld(stubWorld()), {}, THIRD)({});
    expect(ctx.slotContributions?.('here')).toEqual([]);
    ctx.contribute('here', lit('Sam is here.'));
    expect(ctx.slotContributions?.('here')).toEqual([lit('Sam is here.')]);
  });

  it('orders contributions by (order asc, then insertion) — AC-5', () => {
    const ctx = createRenderContextFactory(createRenderWorld(stubWorld()), {}, THIRD)({});
    // Insert out of order: same default order 0 keeps insertion order; an explicit
    // lower `order` jumps ahead of earlier-inserted default-order entries.
    ctx.contribute('here', lit('first-inserted'));
    ctx.contribute('here', lit('second-inserted'));
    ctx.contribute('here', lit('ordered-front'), { order: -1 });
    expect(ctx.slotContributions?.('here')).toEqual([
      lit('ordered-front'),
      lit('first-inserted'),
      lit('second-inserted'),
    ]);
  });

  it('is a peek, not a drain — repeated reads are identical (AC-5)', () => {
    const ctx = createRenderContextFactory(createRenderWorld(stubWorld()), {}, THIRD)({});
    ctx.contribute('detail', lit('humming'));
    const first = ctx.slotContributions?.('detail');
    const second = ctx.slotContributions?.('detail');
    expect(first).toEqual([lit('humming')]);
    expect(second).toEqual(first);
  });

  it('shares one turn store across every message context the factory builds (AC-6)', () => {
    const make = createRenderContextFactory(createRenderWorld(stubWorld()), {}, THIRD);
    const ctxA = make({ msg: 'a' });
    const ctxB = make({ msg: 'b' });
    // Staged while building message A; visible when message B's {slot} realizes.
    ctxA.contribute('here', lit('a parrot eyes you'));
    expect(ctxB.slotContributions?.('here')).toEqual([lit('a parrot eyes you')]);
  });

  it('is turn-scoped — a fresh factory starts with an empty store (AC-6 next turn)', () => {
    const world = createRenderWorld(stubWorld());
    const turn1 = createRenderContextFactory(world, {}, THIRD)({});
    turn1.contribute('here', lit('stale'));
    expect(turn1.slotContributions?.('here')).toEqual([lit('stale')]);

    const turn2 = createRenderContextFactory(world, {}, THIRD)({});
    expect(turn2.slotContributions?.('here')).toEqual([]);
  });

  it('reads an unstaged (orphan) key as [] (AC-9 read side)', () => {
    const ctx = createRenderContextFactory(createRenderWorld(stubWorld()), {}, THIRD)({});
    ctx.contribute('here', lit('Sam is here.'));
    expect(ctx.slotContributions?.('nobody-contributes-this')).toEqual([]);
  });
});

describe('one saying rendered twice in a turn (GH #1031)', () => {
  const variantsOf = (): TemplateChoice => ({
    templates: ['one', 'two'],
    selector: 'cycling',
    entityId: 'chord',
    messageKey: 'b-one',
  });

  /** A store that keeps its counters, and the factory over it. */
  function counted() {
    const counters = new Map<string, number>();
    const store: TextStateStore = {
      get: (entityId, key) => counters.get(`${entityId}/${key}`),
      set: (entityId, key, value) => void counters.set(`${entityId}/${key}`, value),
    };
    return { counters, make: createRenderContextFactory(createRenderWorld(stubWorld()), {}, THIRD, store) };
  }

  /** Read and move the counter, as a `cycling` choice does; what it read. */
  function render(ctx: { textState: TextStateStore }): number {
    const n = ctx.textState.get('chord', 'b-one') ?? 0;
    ctx.textState.set('chord', 'b-one', n + 1);
    return n;
  }

  it('reads the same count both times and moves it once', () => {
    const { counters, make } = counted();
    const variants = variantsOf();
    expect(render(make({ variants, speaker: 'Bram' }))).toBe(0);
    expect(render(make({ variants }))).toBe(0);
    expect(counters.get('chord/b-one')).toBe(1);
  });

  it('moves the count again when the phrase is said again', () => {
    const { counters, make } = counted();
    expect(render(make({ variants: variantsOf() }))).toBe(0);
    expect(render(make({ variants: variantsOf() }))).toBe(1);
    expect(counters.get('chord/b-one')).toBe(2);
  });
});
