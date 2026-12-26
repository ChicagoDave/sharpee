/**
 * Integration tests for `ProsePipeline.processTurn`.
 *
 * Ports the text-service.test.ts integration suite (22 tests) and
 * adds a Behavior Statement coverage row for AC-3 nesting +
 * AC-7 (template + bracket parser produces structured IDecoration
 * blocks).
 *
 * @see ADR-174 §Internal interfaces
 * @see plan-20260509-phase1.md §Sub-phase 1.5 tests PP1..PP7
 */

import { describe, it, expect } from 'vitest';
import type { LanguageProvider } from '@sharpee/if-domain';
import { EnglishLanguageProvider } from '@sharpee/lang-en-us';
import {
  ProsePipeline,
  createProsePipeline,
} from '../../src/prose-pipeline/pipeline';
import type { WorldModelLike } from '../../src/prose-pipeline/render-context';
import { makeEvent, makeProvider } from './test-helpers';
import type { IDecoration, TextContent } from '@sharpee/text-blocks';

/**
 * Minimal world satisfying `WorldModelLike` — enough that the pipeline builds a
 * per-turn render-context factory (and thus stages slot contributors). The slot
 * tests don't read entities, so the lookups return empty/undefined.
 */
function stubWorld(): WorldModelLike {
  return {
    getEntity: () => undefined,
    getContents: () => [],
    getContainingRoom: () => undefined,
    hasPlayerCharacter: false,
    get playerCharacter(): IEntity { throw new Error('mock world has no player'); },
  };
}

function isDecoration(item: TextContent): item is IDecoration {
  return typeof item === 'object' && item !== null && 'className' in item;
}

/**
 * Two-line setup `const provider = makeProvider({...}); const pipeline =
 * new ProsePipeline(provider);` repeats in every test. Collapse it into
 * one call so the test body is just events + assertions.
 */
function makePipeline(messages: Parameters<typeof makeProvider>[0] = {}): ProsePipeline {
  return new ProsePipeline(makeProvider(messages));
}

/**
 * Assert `item` is a decoration with the given `className` (and
 * optionally the given flat `content`). Same helper as parser.test.ts;
 * shared across files would require a test-utils package.
 */
function expectDecoration(
  item: TextContent,
  className: string,
  content?: TextContent[],
): asserts item is IDecoration {
  expect(isDecoration(item)).toBe(true);
  if (!isDecoration(item)) throw new Error('unreachable: assertion above failed');
  expect(item.className).toBe(className);
  if (content !== undefined) {
    expect(item.content).toEqual(content);
  }
}

describe('ProsePipeline.processTurn — presence tag rides to the block (ADR-328 D3)', () => {
  it('copies presence and location from a tagged event onto every block it renders', () => {
    const pipeline = makePipeline({ 'owl.hoot': 'The owl hoots.' });
    const event = {
      ...makeEvent('game.message', { messageId: 'owl.hoot' }),
      entities: { actor: 'a_owl', location: 'r_barn' },
      presence: 'absent' as const,
    };
    const blocks = pipeline.processTurn([event]);
    expect(blocks.length).toBeGreaterThan(0);
    for (const block of blocks) {
      expect(block.presence).toBe('absent');
      expect(block.location).toBe('r_barn');
    }
  });

  it('copies the mark of an unperceived act onto every block, and adds no such key otherwise (ADR-400 D9)', () => {
    const pipeline = makePipeline({ 'owl.hoot': 'The owl hoots.' });
    const seen = {
      ...makeEvent('game.message', { messageId: 'owl.hoot' }),
      entities: { actor: 'a_owl', location: 'r_barn' },
      presence: 'present' as const,
    };
    const marked = pipeline.processTurn([{ ...seen, perceived: false }]);
    expect(marked.length).toBeGreaterThan(0);
    expect(marked.map((block) => block.perceived)).toEqual(marked.map(() => false));
    expect(pipeline.processTurn([seen]).filter((block) => 'perceived' in block)).toEqual([]);
  });

  it('leaves blocks from an untagged event without presence keys', () => {
    const pipeline = makePipeline({ 'you.wait': 'Time passes.' });
    const blocks = pipeline.processTurn([makeEvent('game.message', { messageId: 'you.wait' })]);
    expect(blocks.length).toBeGreaterThan(0);
    for (const block of blocks) {
      expect('presence' in block).toBe(false);
      expect('location' in block).toBe(false);
    }
  });

  it('never drops a tagged event — an absent event renders like any other', () => {
    const pipeline = makePipeline({ 'owl.hoot': 'The owl hoots.' });
    const absent = {
      ...makeEvent('game.message', { messageId: 'owl.hoot' }),
      entities: { location: 'r_barn' },
      presence: 'absent' as const,
    };
    const present = { ...absent, presence: 'present' as const };
    expect(pipeline.processTurn([absent]).map((b) => b.content)).toEqual(
      pipeline.processTurn([present]).map((b) => b.content),
    );
  });
});

describe('ProsePipeline.processTurn (full pipeline)', () => {
  it('PP5: should return empty array for empty input', () => {
    expect(makePipeline().processTurn([])).toEqual([]);
  });

  it('PP3: should filter out system and platform events', () => {
    const events = [
      makeEvent('system.tick'),
      makeEvent('platform.save_requested'),
    ];

    expect(makePipeline().processTurn(events)).toEqual([]);
  });

  it('PP4: should sort lifecycle events before domain events', () => {
    const pipeline = makePipeline({ 'game.started.banner': '{title}' });

    const events = [
      makeEvent('if.event.room.description', {
        verbose: false,
        roomDescription: 'A dark room.',
      }),
      makeEvent('game.started', {
        story: { title: 'Test Game', author: 'Author', version: '1.0', id: 'test' },
      }),
    ];

    const blocks = pipeline.processTurn(events);

    // The structured banner now emits multiple `game.banner` blocks
    // (one per semantic piece) before the room description.
    expect(blocks.length).toBeGreaterThanOrEqual(2);
    expect(blocks[0].key).toBe('game.banner');
    const lastBanner = blocks
      .map((b, i) => ({ b, i }))
      .filter((x) => x.b.key === 'game.banner')
      .pop()!;
    expect(blocks[lastBanner.i + 1].key).toBe('room.description');
  });

  it('PP1: should route events to correct handlers and concatenate blocks', () => {
    const events = [
      makeEvent('if.event.room.description', {
        verbose: true,
        roomName: 'Kitchen',
        roomDescription: 'A warm, well-lit kitchen.',
      }),
      makeEvent('if.event.revealed', {
        message: 'On the table you see a knife.',
      }),
    ];

    const blocks = makePipeline().processTurn(events);

    expect(blocks).toHaveLength(3);
    expect(blocks[0].key).toBe('room.name');
    expect(blocks[0].content).toEqual([
      { className: 'sharpee-room', content: ['Kitchen'] },
    ]);
    expect(blocks[1].key).toBe('room.description');
    expect(blocks[2].key).toBe('action.result');
    expect(blocks[2].content).toEqual(['On the table you see a knife.']);
  });

  it('PP7: bracketed templates resolve to structured IDecoration blocks', () => {
    const pipeline = makePipeline({ 'if.message.taken': 'You take [item:the lamp].' });

    const blocks = pipeline.processTurn([
      makeEvent('if.event.taken', { messageId: 'if.message.taken' }),
    ]);

    expect(blocks).toHaveLength(1);
    expect(blocks[0].content).toHaveLength(3);
    expect(blocks[0].content[0]).toBe('You take ');
    expectDecoration(blocks[0].content[1], 'sharpee-item', ['the lamp']);
    expect(blocks[0].content[2]).toBe('.');
  });

  it('PP2: routes sound.audibility.heard through audibility handler', () => {
    const pipeline = makePipeline({ 'sound.heard.ambient.full': 'You hear {kind}.' });

    const blocks = pipeline.processTurn([
      makeEvent('sound.audibility.heard', {
        sourceRoomId: 'r1',
        targetRoomId: 'r1',
        sourceEntityId: 'e1',
        kind: 'ambient',
        volumeTier: 'normal',
        audibilityTier: 'full',
        timestamp: 1,
      }),
    ]);

    expect(blocks).toHaveLength(1);
    expect(blocks[0].key).toBe('action.result');
    expect(blocks[0].content).toEqual(['You hear ambient.']);
  });
});

describe('ProsePipeline.processTurn — tryProcessDomainEventMessage', () => {
  it('should resolve events with messageId through language provider', () => {
    const pipeline = makePipeline({ 'if.message.taken': 'Taken.' });

    const blocks = pipeline.processTurn([
      makeEvent('if.event.taken', { messageId: 'if.message.taken' }),
    ]);

    expect(blocks).toHaveLength(1);
    expect(blocks[0].key).toBe('action.result');
    expect(blocks[0].content).toEqual(['Taken.']);
  });

  it('should use action.blocked key for blocked event types', () => {
    const pipeline = makePipeline({ 'if.message.blocked': 'You cannot do that.' });

    const blocks = pipeline.processTurn([
      makeEvent('if.event.action_blocked', { messageId: 'if.message.blocked' }),
    ]);

    expect(blocks).toHaveLength(1);
    expect(blocks[0].key).toBe('action.blocked');
  });

  it('should fall back to inline message when messageId not resolved', () => {
    const blocks = makePipeline().processTurn([
      makeEvent('if.event.custom', {
        messageId: 'unknown.id',
        message: 'Fallback inline text.',
      }),
    ]);

    expect(blocks).toHaveLength(1);
    expect(blocks[0].content).toEqual(['Fallback inline text.']);
  });

  it('should skip client.query even with messageId — handled by dedicated handler', () => {
    const pipeline = makePipeline({ 'core.disambiguation_prompt': 'Which: {options}?' });

    const blocks = pipeline.processTurn([
      makeEvent('client.query', {
        messageId: 'core.disambiguation_prompt',
        source: 'disambiguation',
        candidates: [{ id: 'ball-1', name: 'red ball' }],
      }),
    ]);

    expect(blocks).toHaveLength(1);
    expect(blocks[0].key).toBe('error');
  });
});

describe('ProsePipeline — handleImplicitTake (extracted)', () => {
  it('names the thing in the language package\'s line', () => {
    const blocks = makePipeline({ 'if.implicit_take': (params) => `(first taking the ${(params?.item as { name: string }).name})` }).processTurn([
      makeEvent('if.event.implicit_take', { itemName: 'rusty key' }),
    ]);

    expect(blocks).toHaveLength(1);
    expect(blocks[0].key).toBe('action.result');
    expect(blocks[0].content).toEqual(['(first taking the rusty key)']);
  });

  it('prints nothing when the event names no thing', () => {
    const blocks = makePipeline({ 'if.implicit_take': '(first taking it)' }).processTurn([
      makeEvent('if.event.implicit_take', {}),
    ]);

    expect(blocks).toEqual([]);
  });
});

describe('ProsePipeline — handleCommandFailed (extracted)', () => {
  it.each<{
    name: string;
    messages: Record<string, string>;
    eventData: Record<string, unknown>;
    expectedContent?: string[];
    expectedKey?: string;
  }>([
    {
      name: 'uses entity_not_found message for ENTITY_NOT_FOUND reason',
      messages: { 'core.entity_not_found': 'You do not see that here.' },
      eventData: { reason: 'ENTITY_NOT_FOUND', input: 'take gizmo' },
      expectedContent: ['You do not see that here.'],
      expectedKey: 'error',
    },
    {
      name: 'uses command_not_understood message for NO_MATCH reason',
      messages: { 'core.command_not_understood': 'That sentence makes no sense.' },
      eventData: { reason: 'NO_MATCH', input: 'xyzzy' },
      expectedContent: ['That sentence makes no sense.'],
    },
    {
      name: 'uses command_not_understood for parse reason',
      messages: { 'core.command_not_understood': 'I do not understand.' },
      eventData: { reason: 'parse_error' },
      expectedContent: ['I do not understand.'],
    },
    {
      name: 'uses generic command_failed for unknown reasons',
      messages: { 'core.command_failed': 'Something went wrong.' },
      eventData: { reason: 'UNKNOWN_REASON' },
      expectedContent: ['Something went wrong.'],
    },
  ])('$name', ({ messages, eventData, expectedContent, expectedKey }) => {
    const blocks = makePipeline(messages).processTurn([
      makeEvent('command.failed', eventData),
    ]);

    if (expectedKey) expect(blocks[0].key).toBe(expectedKey);
    if (expectedContent) expect(blocks[0].content).toEqual(expectedContent);
  });

  it('prints nothing of its own when the language has no text for it', () => {
    const blocks = makePipeline().processTurn([
      makeEvent('command.failed', { reason: 'ENTITY_NOT_FOUND' }),
    ]);

    expect(blocks).toEqual([]);
  });
});

describe('ProsePipeline — handleClientQuery (extracted)', () => {
  it('should return empty for non-disambiguation queries', () => {
    const blocks = makePipeline().processTurn([
      makeEvent('client.query', { source: 'confirmation', type: 'yes_no' }),
    ]);

    expect(blocks).toHaveLength(0);
  });

  it.each<{
    name: string;
    candidates: Array<{ id: string; name: string }>;
    expectedSubstring: string;
  }>([
    {
      name: 'formats single candidate',
      candidates: [{ id: 'ball', name: 'red ball' }],
      expectedSubstring: 'the red ball',
    },
    {
      name: 'formats two candidates with "or"',
      candidates: [
        { id: 'ball-1', name: 'red ball' },
        { id: 'ball-2', name: 'blue ball' },
      ],
      expectedSubstring: 'the red ball or the blue ball',
    },
    {
      name: 'formats three+ candidates with Oxford comma',
      candidates: [
        { id: 'w-1', name: 'sword' },
        { id: 'w-2', name: 'axe' },
        { id: 'w-3', name: 'knife' },
      ],
      expectedSubstring: 'the sword, the axe, or the knife',
    },
  ])('$name', ({ candidates, expectedSubstring }) => {
    // The real package: the engine gives a list, and the language words it.
    const pipeline = new ProsePipeline(new EnglishLanguageProvider(), stubWorld());

    const blocks = pipeline.processTurn([
      makeEvent('client.query', { source: 'disambiguation', candidates }),
    ]);

    expect(blocks).toHaveLength(1);
    expect(blocks[0].key).toBe('error');
    expect(blocks[0].content.join('')).toBe(`Which do you mean: ${expectedSubstring}?`);
  });

  it('prints nothing of its own when the language has no text for it', () => {
    const bareProvider = {
      languageCode: 'en-us',
      getMessage(): string | undefined {
        return undefined as unknown as string;
      },
    } as LanguageProvider;
    const pipeline = new ProsePipeline(bareProvider);

    const blocks = pipeline.processTurn([
      makeEvent('client.query', {
        source: 'disambiguation',
        candidates: [
          { id: 'a', name: 'thing A' },
          { id: 'b', name: 'thing B' },
        ],
      }),
    ]);

    expect(blocks).toEqual([]);
  });

  it('should handle empty candidates list', () => {
    const pipeline = new ProsePipeline(new EnglishLanguageProvider(), stubWorld());

    const blocks = pipeline.processTurn([
      makeEvent('client.query', { source: 'disambiguation', candidates: [] }),
    ]);

    // It still asks; there is nothing to name.
    expect(blocks).toHaveLength(1);
    expect(blocks[0].content.join('')).toMatch(/^Which do you mean: .*\?$/);
  });
});

describe('ProsePipeline slot contributors (ADR-195 §3)', () => {
  // These cover the STAGING mechanism: contributors run, in order, against one
  // shared turn store. The contributor→rendered-text path (a handler realizing a
  // `{slot:key}` node that reads these contributions) is unrealizable until the
  // Assembler slot case (Phase 3) and a `{slot}` template + transcripts (Phase 4,
  // AC-8) land — that end-to-end proof is the Friendly Zoo S1/S2 walkthroughs.
  const lit = (text: string): { kind: 'literal'; text: string } => ({ kind: 'literal', text });

  it('runs registered contributors once per turn, in order, sharing one staging store', () => {
    const pipeline = new ProsePipeline(makeProvider({}), stubWorld());
    const seen: string[] = [];
    // A contributes; B (registered after) must see A's contribution in the shared
    // staging context — proving registration order + one store per turn.
    pipeline.registerSlotContributor((ctx) => {
      ctx.contribute('here', lit('Sam is here.'));
      seen.push('A');
    });
    pipeline.registerSlotContributor((ctx) => {
      seen.push(`B:${(ctx.slotContributions?.('here') ?? []).length}`);
    });

    pipeline.processTurn([]);

    expect(seen).toEqual(['A', 'B:1']);
  });

  it('re-runs contributors every turn (per-turn staging)', () => {
    const pipeline = new ProsePipeline(makeProvider({}), stubWorld());
    let calls = 0;
    pipeline.registerSlotContributor(() => {
      calls++;
    });

    pipeline.processTurn([]);
    pipeline.processTurn([]);

    expect(calls).toBe(2);
  });

  it('does not run contributors on a world-less pipeline (no render factory)', () => {
    const pipeline = new ProsePipeline(makeProvider({})); // no world
    let ran = false;
    pipeline.registerSlotContributor(() => {
      ran = true;
    });

    pipeline.processTurn([]);

    expect(ran).toBe(false);
  });
});

describe('game.resumed renders nothing (ADR-345 D14 / AC-6)', () => {
  // The premise check AC-6 names first. D12 adds `game.resumed` to a stream
  // whose consumers include the pinned transcript recordings, and the
  // branch-tester revives the engine between test lines
  // (`tree-walker.ts:360`) — so an event that reached rendered output would
  // shift those recordings. The chain run that follows this test proves
  // nothing unless this holds, which is why the ADR orders them.
  //
  // The pipeline has three render paths for an unrecognized `game.*` type,
  // and all three must miss: `tryProcessDomainEventMessage` (a `messageId`
  // in the payload), `handleGenericEvent`'s inline branch (`message`/`text`),
  // and its template branch (a provider entry keyed `game.resumed`).
  it('yields zero blocks for the event the engine actually emits', () => {
    const pipeline = makePipeline(); // no template registered, as in lang-en-us
    const event = makeEvent('game.resumed', { gameState: 'running' });

    expect(pipeline.processTurn([event])).toEqual([]);
  });

  it('yields zero blocks even alongside an event that does render', () => {
    // Guards the sort step (PP4 orders lifecycle events before domain ones):
    // a lifecycle event that rendered nothing on its own could still add a
    // block when it is not the only event in the turn.
    const pipeline = makePipeline({ 'owl.hoot': 'The owl hoots.' });
    const blocks = pipeline.processTurn([
      makeEvent('game.resumed', { gameState: 'running' }),
      makeEvent('game.message', { messageId: 'owl.hoot' }),
    ]);

    expect(blocks).toHaveLength(1);
    expect(blocks[0].content).toEqual(['The owl hoots.']);
  });

  it('would render if the payload carried a message — the condition is real, not inherited', () => {
    // A negative control. Without it, the two tests above pass equally well
    // against a pipeline that drops every `game.*` event, and would keep
    // passing if a later payload change added inline text.
    const pipeline = makePipeline();
    const blocks = pipeline.processTurn([
      makeEvent('game.resumed', { gameState: 'running', message: 'You live again.' }),
    ]);

    expect(blocks).toHaveLength(1);
    expect(blocks[0].content).toEqual(['You live again.']);
  });
});

describe('createProsePipeline factory', () => {
  it('should return a functional IProsePipeline', () => {
    expect(createProsePipeline(makeProvider({})).processTurn([])).toEqual([]);
  });

  it('should throw if no language provider is supplied', () => {
    expect(() =>
      createProsePipeline(undefined as unknown as LanguageProvider),
    ).toThrow();
  });
});

describe('scene/exchange wire isolation (ADR-320 D12/AC11, Phase 8)', () => {
  // The wire events carry a `messageId` as structured channel DATA; the
  // pipeline must never render them as prose — neither the domain-message
  // path nor the generic fallback (the Phase 6/7 double-render this gate
  // closed). The registered template proves the gate, not a missing id.
  const MESSAGES = { 'nell-offer-yes': 'Splendid!' };

  it('renders nothing for character.scene.* events even when their messageId resolves', () => {
    const blocks = makePipeline(MESSAGES).processTurn([
      makeEvent('character.scene.utterance', {
        kind: 'utterance',
        sceneId: 'scene-1',
        speakerId: 'a01',
        addresseeId: 'a02',
        messageId: 'nell-offer-yes',
        beats: [],
      }),
      makeEvent('character.scene.scene-opened', {
        kind: 'scene-opened',
        sceneId: 'scene-1',
        participantIds: ['a01', 'a02'],
        openedBy: { kind: 'initiative', openerId: 'a01' },
      }),
    ]);
    expect(blocks).toEqual([]);
  });

  it('renders nothing for character.exchange.* events', () => {
    const blocks = makePipeline(MESSAGES).processTurn([
      makeEvent('character.exchange.opened', {
        exchangeId: 'nell.the-offer',
        word: 'asks',
        messageId: 'nell-offer-yes',
      }),
    ]);
    expect(blocks).toEqual([]);
  });

  it('other character.* events keep rendering (the gate is scene/exchange-scoped)', () => {
    const blocks = makePipeline({
      'character.propagation.witnessed.neutral': 'Nell mentions something to Piers.',
    }).processTurn([
      makeEvent('character.propagation.witnessed', {
        messageId: 'character.propagation.witnessed.neutral',
        speakerName: 'Nell',
        listenerName: 'Piers',
      }),
    ]);
    expect(blocks.length).toBeGreaterThan(0);
  });
});

// ---------------------------------------------------------------------------
// renderStandalone where the phrase machinery is not wired (ADR-413 D1)
// ---------------------------------------------------------------------------

describe('ProsePipeline.renderStandalone on a pipeline with no world', () => {
  it('cuts a template into blocks as inline text is cut: a blank line a paragraph, a newline a tight line', () => {
    const pipeline = makePipeline();

    const blocks = pipeline.renderStandalone(
      'The last ferry left an hour ago,\nand someone has to light the lamp.\n\nNobody else on the quay knows how.',
      'prologue',
    );

    expect(blocks).toEqual([
      { key: 'prologue', content: ['The last ferry left an hour ago,'] },
      { key: 'prologue', content: ['and someone has to light the lamp.'], tight: true },
      { key: 'prologue', content: ['Nobody else on the quay knows how.'] },
    ]);
  });

  it('cannot render a registered message, and says so with null', () => {
    const pipeline = makePipeline({ 'opening-crawl': 'A cold night falls over Fernhill.' });

    expect(pipeline.renderStandalone({ messageId: 'opening-crawl' }, 'prologue')).toBeNull();
  });
});
