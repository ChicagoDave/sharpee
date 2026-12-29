/**
 * adr-418-memory-in-walks.test.ts: a story that asks what someone remembers,
 * under the claims walk and the derived rule tests (ADR-418 A2, ADR-365 D2,
 * ADR-356).
 *
 * The walk leaves memory out of what makes two worlds one state, and brings
 * back what the story asks about. Here ringing the bell changes nothing but
 * a memory, and the gong opens the way only for someone who has it, so a walk
 * that merged the two worlds would never reach the Crypt. Both suites run
 * REAL games.
 *
 * Owner context: branch-tester test suite (tooling).
 */
import { describe, expect, it } from 'vitest';
import { compile, memoryQuestions, type MemoryQuestion, type StoryIR } from '@sharpee/chord';
import { createStory } from '@sharpee/story-loader';
import { assembleGame } from '@sharpee/bootstrap';
import { MEMORY_TURN_KEY, MemoryTrait } from '@sharpee/world-model';
import { claimCone } from '@sharpee/chord';
import { necessaryIdentity } from '../src/claims/claim-identity.js';
import { normalizeClaimSet } from '../src/claims/claim-set.js';
import { runClaims } from '../src/claims/claims-runner.js';
import { runDerivedSuite, type DerivedGame } from '../src/derived-runner.js';
import type { ClaimsGame, WorldSnapshot } from '../src/claims/claims-game.js';

const SEED = 1209;
const story = (gong: string) => `story
  title: The Gong
  authors:
    T
  id: the-gong
  story-version: 0.0.1

create the Hall
  a room

  A hall.

create the Crypt
  a room

  A crypt.

create the relic
  a thing, singular
  in the Crypt

  A relic.

create the bell
  a thing, singular, scenery
  in the Hall

  A bell.

  after the player touching
    make Ann remember the relic
  end after

create the gong
  a thing, singular, scenery
  in the Hall

  A gong.

${gong}

create Ann
  a person, proper
  playable
  starts in the Hall

  You.

define phrases en-US
  boom:
    Boom.

before the game starts
  change the player to Ann
end before
`;
const MOVES = '  after the player touching\n    move the player to the Crypt when Ann remembers the relic\n  end after';
const REFUSES = '  on the player touching while Ann has seen the relic\n    refuse boom\n  end on';

function compiled(source: string): StoryIR {
  const result = compile(source);
  if (!result.ok) throw new Error(result.diagnostics.map((d) => `${d.span.line} ${d.code} ${d.message}`).join('; '));
  return result.ir;
}
const boot = (source: string) => {
  const fresh = () => createStory(compiled(source), { seed: SEED });
  return assembleGame(fresh(), { seed: SEED, freshStory: fresh });
};

describe('the claims walk', () => {
  it('reaches what only a memory opens', async () => {
    const source = story(MOVES);
    const claims = normalizeClaimSet({ rooms: ['hall', 'crypt'], things: ['bell', 'gong', 'relic'], verbs: ['touch'], claims: [{ name: 'the Crypt is reached', room: 'crypt' }] }, 'the gong');
    const run = await runClaims(compiled(source), claims, async (): Promise<ClaimsGame> => boot(source), { seed: SEED, maxStates: 200, maxSeconds: 30, maxDepth: 10 });
    expect(run.claims[0].verdict).toBe('held');
    expect(run.claims[0].witness).toEqual(['touch bell', 'touch gong']);
  }, 30_000);

  it('keeps every thing in the cone of a claim that rests on a memory', () => {
    const cone = claimCone(compiled(story(MOVES)), { name: 'the Crypt is reached', room: 'crypt' } as Parameters<typeof claimCone>[1], { rooms: ['hall', 'crypt'], things: ['bell', 'gong', 'relic'], verbs: ['touch'] });
    expect(cone.inert).toEqual([]);
  });
});

describe('the identity of a world whose story asks about memory', () => {
  const SET = { rooms: ['hall'], things: ['relic'], verbs: ['touch'] };
  const ASKED: MemoryQuestion[] = [{ person: 'ann', subject: 'relic', mark: 'seen' }];
  type Fields = { memories?: object; forgotten?: object; usualLength?: number; remembering?: number | 'stopped' };
  /** Ann's world on a turn, with what she remembers. */
  const identity = (memory: Fields, turn: number, questions = ASKED) => {
    const row = (id: string, irId: string, traits: object[] = []) => ({ id, entity: { type: 'item', attributes: { chordIrId: irId }, traits } });
    const snapshot = {
      playerId: 'ann',
      entities: [row('hall', 'hall'), row('relic', 'relic'), row('ann', 'ann', [{ type: MemoryTrait.type, memories: {}, forgotten: {}, ...memory }])],
      state: { [MEMORY_TURN_KEY]: turn },
    };
    return necessaryIdentity(JSON.parse(JSON.stringify(snapshot)) as WorldSnapshot, SET, questions);
  };
  const seen = (turn: number, marks = ['seen']) => ({ relic: { marks, place: 'hall', turn } });

  it('differs by an answer: held or not, seen or not, faded, forgotten, stopped', () => {
    const worlds = [
      identity({}, 9),
      identity({ memories: seen(5) }, 9),
      identity({ memories: seen(5, []) }, 9),
      identity({ memories: seen(5), usualLength: 2 }, 9),
      identity({ forgotten: seen(5) }, 9),
      identity({ memories: seen(5), remembering: 'stopped' }, 9),
    ];
    expect(new Set(worlds).size).toBe(worlds.length);
  });

  it('differs by a memory set aside that a new one stands in front of, and by one that was given and will not fade', () => {
    const now = identity({ memories: seen(5) }, 9);
    expect(identity({ memories: seen(5), forgotten: seen(2) }, 9)).not.toBe(now);
    expect(identity({ memories: seen(5), forgotten: seen(2) }, 9)).not.toBe(identity({ memories: seen(5), forgotten: seen(2, []) }, 9));
    expect(identity({ memories: seen(5, ['seen', 'given']) }, 9)).not.toBe(now);
  });

  it('is the same whatever the turn, for a mark or a subject nobody asks about, and for a story that asks nothing', () => {
    expect(identity({ memories: seen(5) }, 9)).toBe(identity({ memories: seen(2) }, 30));
    expect(identity({ memories: seen(5) }, 9)).toBe(identity({ memories: seen(5, ['seen', 'examined']) }, 9));
    expect(identity({ memories: seen(5) }, 9)).toBe(identity({ memories: { ...seen(5), hall: { marks: ['seen'], place: null, turn: 5 } } }, 9));
    expect(identity({ memories: seen(5) }, 9, [])).toBe(identity({}, 9, []));
  });
});

describe('a derived rule test', () => {
  it('reports a guard on a memory as a gap, by its form', async () => {
    const source = story(REFUSES);
    expect(memoryQuestions(compiled(source)).length).toBeGreaterThan(0);
    const run = await runDerivedSuite(compiled(source), async () => boot(source) as Promise<unknown> as Promise<DerivedGame>);
    const refused = run.outcomes.find((outcome) => outcome.label.startsWith('gong · on touching'))!;
    expect(refused.status).toBe('skipped');
    expect(refused.shape).toBe('predicate-has-seen');
    expect(run.failed + run.errored).toBe(0);
  }, 30_000);
});
