/**
 * Tests for `handleAudibilityHeard` — ADR-172 Phase 7a, ported to
 * engine per ADR-174.
 *
 * @see ADR-172 — Spatial Sound Propagation
 * @see ADR-174 §Engine-internal prose pipeline
 */

import { describe, it, expect } from 'vitest';
import { handleAudibilityHeard } from '../../../src/prose-pipeline/handlers/audibility';
import { makeEvent, makeProvider, makeContext } from '../test-helpers';

describe('handleAudibilityHeard', () => {
  it('renders speech at full tier with content interpolation', () => {
    const provider = makeProvider({
      'sound.heard.speech.full': 'You hear: "{content}"',
      'lib.herve.confession': 'I never meant for it to happen.',
    });
    const event = makeEvent('sound.audibility.heard', {
      sourceRoomId: 'lib',
      targetRoomId: 'lib',
      sourceEntityId: 'herve',
      kind: 'speech',
      volumeTier: 'normal',
      audibilityTier: 'full',
      content: { messageId: 'lib.herve.confession' },
      timestamp: 1,
    });

    const blocks = handleAudibilityHeard(event, makeContext(provider));

    expect(blocks).toHaveLength(1);
    expect(blocks[0].key).toBe('action.result');
    expect(blocks[0].content).toEqual([
      'You hear: "I never meant for it to happen."',
    ]);
  });

  it('renders ambient at muffled tier with kind interpolation', () => {
    const provider = makeProvider({
      'sound.heard.ambient.muffled': 'You hear a muffled {kind}.',
    });
    const event = makeEvent('sound.audibility.heard', {
      sourceRoomId: 'street',
      targetRoomId: 'parlor',
      sourceEntityId: 'pedestrian',
      kind: 'ambient',
      volumeTier: 'normal',
      audibilityTier: 'muffled',
      timestamp: 2,
    });

    const blocks = handleAudibilityHeard(event, makeContext(provider));

    expect(blocks).toHaveLength(1);
    expect(blocks[0].content).toEqual(['You hear a muffled ambient.']);
  });

  it('falls back to default template when kind-specific template is missing', () => {
    const provider = makeProvider({
      'sound.heard.default.presence-only': 'You hear something distant.',
    });
    const event = makeEvent('sound.audibility.heard', {
      sourceRoomId: 'sky',
      targetRoomId: 'parlor',
      sourceEntityId: 'storm',
      kind: 'thunderclap',
      volumeTier: 'shouting',
      audibilityTier: 'presence-only',
      timestamp: 3,
    });

    const blocks = handleAudibilityHeard(event, makeContext(provider));

    expect(blocks).toHaveLength(1);
    expect(blocks[0].content).toEqual(['You hear something distant.']);
  });

  it('produces one block per event in the order called', () => {
    const provider = makeProvider({
      'sound.heard.ambient.full': 'You hear {kind}.',
      'sound.heard.ambient.fragments': 'You catch the faint sound of {kind}.',
    });
    const events = [
      makeEvent('sound.audibility.heard', {
        sourceRoomId: 'r1',
        targetRoomId: 'r1',
        sourceEntityId: 'e1',
        kind: 'ambient',
        volumeTier: 'normal',
        audibilityTier: 'full',
        timestamp: 4,
      }),
      makeEvent('sound.audibility.heard', {
        sourceRoomId: 'r2',
        targetRoomId: 'r1',
        sourceEntityId: 'e2',
        kind: 'ambient',
        volumeTier: 'subdued',
        audibilityTier: 'fragments',
        timestamp: 4,
      }),
    ];
    const ctx = makeContext(provider);

    const blocks = events.flatMap((e) => handleAudibilityHeard(e, ctx));

    expect(blocks).toHaveLength(2);
    expect(blocks[0].content).toEqual(['You hear ambient.']);
    expect(blocks[1].content).toEqual([
      'You catch the faint sound of ambient.',
    ]);
  });

  it('returns empty array when event.data is missing', () => {
    const provider = makeProvider({
      'sound.heard.default.full': 'You hear {kind}.',
    });
    const event = makeEvent('sound.audibility.heard', undefined);

    const blocks = handleAudibilityHeard(event, makeContext(provider));

    expect(blocks).toEqual([]);
  });

  it('returns empty array for silent tier (defense-in-depth)', () => {
    const provider = makeProvider({
      'sound.heard.default.full': 'You hear {kind}.',
    });
    const event = makeEvent('sound.audibility.heard', {
      sourceRoomId: 'r1',
      targetRoomId: 'r1',
      sourceEntityId: 'e1',
      kind: 'speech',
      volumeTier: 'whisper',
      audibilityTier: 'silent',
      timestamp: 5,
    });

    const blocks = handleAudibilityHeard(event, makeContext(provider));

    expect(blocks).toEqual([]);
  });

  it('returns empty array when languageProvider is absent', () => {
    const event = makeEvent('sound.audibility.heard', {
      sourceRoomId: 'r1',
      targetRoomId: 'r1',
      sourceEntityId: 'e1',
      kind: 'speech',
      volumeTier: 'normal',
      audibilityTier: 'full',
      content: { messageId: 'some.line' },
      timestamp: 6,
    });

    const blocks = handleAudibilityHeard(event, makeContext());

    expect(blocks).toEqual([]);
  });

  it('a kind whose own template is registered empty gets no block and no default line', () => {
    const templates: Record<string, string> = {
      'sound.heard.catch.full': '',
      'sound.heard.default.full': 'You hear {kind}.',
    };
    const provider = { ...makeProvider(templates), getTemplate: (id: string) => templates[id] };
    const heard = (kind: string) =>
      makeEvent('sound.audibility.heard', {
        sourceRoomId: 'r1',
        targetRoomId: 'r1',
        sourceEntityId: 'e1',
        kind,
        volumeTier: 'normal',
        audibilityTier: 'full',
        timestamp: 7,
      });

    // The same provider still gives an unregistered kind the default line.
    expect(handleAudibilityHeard(heard('thud'), makeContext(provider))[0].content).toEqual(['You hear thud.']);
    expect(handleAudibilityHeard(heard('catch'), makeContext(provider))).toEqual([]);
  });

  it('a silent kind does not render the words it carries, so nothing moves on unseen', () => {
    const rendered: string[] = [];
    const templates: Record<string, string> = { 'sound.heard.catch.full': '' };
    const provider = {
      ...makeProvider({ 'some.line': () => { rendered.push('some.line'); return 'Words.'; } }),
      getTemplate: (id: string) => templates[id],
    };
    const event = (kind: string) => makeEvent('sound.audibility.heard', {
      sourceRoomId: 'r1', targetRoomId: 'r1', sourceEntityId: 'e1', kind, volumeTier: 'normal', audibilityTier: 'full', content: { messageId: 'some.line' }, timestamp: 7,
    });

    expect(handleAudibilityHeard(event('catch'), makeContext(provider))).toEqual([]);
    expect(rendered).toEqual([]);
    handleAudibilityHeard(event('speech'), makeContext(provider));
    expect(rendered).toEqual(['some.line']);
  });

  it('a kind with a line for each place is told by where it was heard, at any tier', () => {
    const templates: Record<string, string> = {
      'sound.heard.bell.own-room': 'The bell tolls over you.',
      'sound.heard.bell.another-room': 'A bell tolls somewhere.',
      'sound.heard.gong.own-room': 'The gong booms.',
      'sound.heard.gong.another-room': '',
      'sound.heard.default.full': 'You hear {kind}.',
    };
    const provider = { ...makeProvider(templates), getTemplate: (id: string) => templates[id] };
    const heard = (kind: string, targetRoomId: string, audibilityTier: string) =>
      handleAudibilityHeard(makeEvent('sound.audibility.heard', {
        sourceRoomId: 'r1', targetRoomId, sourceEntityId: 'e1', kind, volumeTier: 'normal', audibilityTier, timestamp: 8,
      }), makeContext(provider)).map((block) => block.content);

    for (const tier of ['full', 'muffled', 'fragments', 'presence-only']) {
      expect(heard('bell', 'r1', tier)).toEqual([['The bell tolls over you.']]);
      expect(heard('bell', 'r2', tier)).toEqual([['A bell tolls somewhere.']]);
    }
    expect(heard('gong', 'r1', 'full')).toEqual([['The gong booms.']]);
    expect(heard('gong', 'r2', 'full')).toEqual([]);
  });

  it('speech that carries no words is heard as voices, never as an empty quotation', () => {
    const templates: Record<string, string> = {
      'sound.heard.speech.full': 'You hear: "{content}"',
      'sound.heard.speech.presence-only': 'You hear voices nearby.',
    };
    const provider = { ...makeProvider(templates), getTemplate: (id: string) => templates[id] };
    const blocks = handleAudibilityHeard(makeEvent('sound.audibility.heard', {
      sourceRoomId: 'r1', targetRoomId: 'r1', sourceEntityId: 'e1', kind: 'speech', volumeTier: 'normal', audibilityTier: 'full', timestamp: 8,
    }), makeContext(provider));
    expect(blocks.map((block) => block.content)).toEqual([['You hear voices nearby.']]);
  });
});
