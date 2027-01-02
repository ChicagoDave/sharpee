/**
 * character-words.test.ts — a card, a claim and the story give one answer for
 * a character's word: a mood (the story's own among them), a threat, a
 * pressure band, `interrupted`.
 *
 * A real compiled story in a real game; every answer is asked of the same
 * world. The table at the end asks every word the compiler knows of every
 * entity here, and holds the three answers equal.
 *
 * Owner context: branch-tester test suite (tooling).
 * References: ADR-421 D6; ADR-365 D1 (claims).
 */
import { existsSync, readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { beforeEach, describe, expect, it } from 'vitest';
import { CHARACTER_MANIFEST, compile, compileClaims, type IRCondition } from '@sharpee/chord';
import { createStory } from '@sharpee/story-loader';
import { assembleGame } from '@sharpee/bootstrap';
import { evaluateStateExpression } from '@sharpee/transcript-tester';
import { CharacterModelTrait } from '@sharpee/world-model';
import { claimHolds, claimNamesOf, clauseKeysByFiredOf, describeClaimMiss, entityIdByIrOf, type ClaimContext } from '../src/claims/claim-predicates.js';
import { normalizeClaimSet } from '../src/claims/claim-set.js';
import { readWorldSnapshot, type ClaimsGame, type ClaimsWorld } from '../src/claims/claims-game.js';
import { runClaims } from '../src/claims/claims-runner.js';
import { runDerivedSuite, type DerivedGame } from '../src/derived-runner.js';
import { characterWordOf, storyStateKeysOf } from '../src/story-words.js';

const SOURCE = `story
  title: Words
  authors:
    T
  id: words
  story-version: 0.0.1

define mood brooding like sad, but darker

before the game starts
  change the player to Alex

create the Parlor
  a room

  A parlor.

create Alex
  a person, playable
  in the Parlor

  You.

create Alice
  a person
  in the Parlor
  mood calm

  Alice.

create Bea
  a person
  in the Parlor
  mood calm
  states: angry, interrupted, calm

  Bea.

create the porter
  a person
  in the Parlor

  A porter.

create a lamp
  a thing, singular
  in the Parlor

  A lamp.

  on the player pushing while Alice is not calm
    phrase pushed

define phrase pushed
  It rocks.
`;

const compiled = compile(SOURCE);
if (!compiled.ok) throw new Error(compiled.diagnostics.map((d) => `${d.span.line} ${d.code} ${d.message}`).join('; '));
const IR = compiled.ir;
const boot = () => assembleGame(createStory(IR, { seed: 7 }), { seed: 7 });

let game: ReturnType<typeof boot>;
let ctx: () => ClaimContext;

beforeEach(async () => {
  game = boot();
  if (game.openingPending) await game.runOpening();
  const world = game.world as unknown as ClaimsWorld;
  ctx = () => ({
    world, snapshot: readWorldSnapshot(world), events: [], entityIdByIr: entityIdByIrOf(world),
    clauseKeysByFired: clauseKeysByFiredOf(IR), characterWord: characterWordOf(game),
  });
});

const model = (id: string): CharacterModelTrait => game.world.getEntity(id)!.get(CharacterModelTrait)!;
const interrupt = (id: string): void => {
  const source = { kind: 'goal' as const, goalId: 'g' };
  model(id).putPendingLine({ source, addressee: { kind: 'nobody' }, say: { kind: 'phrase', messageId: 'x' }, priority: 'medium' });
  model(id).holdLine(source, { by: ['porter'], turn: 1, cutInSaid: false });
};
const card = (pin: string) => evaluateStateExpression(pin, game.world as never, storyStateKeysOf(game));
const claimOf = (person: string, word: string) =>
  normalizeClaimSet({ rooms: [], things: [], verbs: [], claims: [{ name: 'c', character: { person, word } }] }, 'test').claims[0];
const story = (id: string, word: string): boolean => {
  const chord = game.engine.getStory() as unknown as ReturnType<typeof createStory>;
  const is: IRCondition = { kind: 'predicate', pred: 'is', negated: false, subject: { kind: 'entity', id }, object: { kind: 'symbol', name: word } };
  return chord.evaluator.evalCondition(is, { world: game.world });
};

describe('a card says what state a character is in', () => {
  it('a mood, and what holds instead', () => {
    expect(card('Alice is calm')).toEqual({ matches: true, details: undefined });
    expect(card('Alice is angry')).toEqual({ matches: false, details: 'the Alice is "calm", expected "angry"' });
    expect(card('Alice is not angry').matches).toBe(true);
    expect(card('Alice is not calm')).toEqual({ matches: false, details: 'the Alice should not be "calm"' });
  });

  it('the story\'s own mood', () => {
    model('alice').moodValence = -0.8;
    model('alice').moodArousal = 0.2;
    expect(card('Alice is brooding').matches).toBe(true);
    expect(card('Alice is sad')).toEqual({ matches: false, details: 'the Alice is "brooding", expected "sad"' });
  });

  it('`interrupted`, both ways', () => {
    expect(card('Alice is interrupted')).toEqual({ matches: false, details: 'the Alice is not interrupted' });
    expect(card('Alice is not interrupted').matches).toBe(true);
    interrupt('alice');
    expect(card('Alice is interrupted').matches).toBe(true);
    expect(card('Alice is not interrupted')).toEqual({ matches: false, details: 'the Alice should not be "interrupted"' });
  });

  it('a thing, or a person with no character lines, is never in one', () => {
    for (const [name, label] of [['the lamp', 'the lamp'], ['the porter', 'the porter']]) {
      expect(card(`${name} is angry`)).toEqual({ matches: false, details: `${label}: has no character, so it is never "angry"` });
      expect(card(`${name} is not angry`).matches).toBe(true);
    }
  });

  it('`asked` can be said neither way', () => {
    for (const pin of ['Alice is asked', 'Alice is not asked']) {
      expect(card(pin)).toEqual({ matches: false, details: 'the Alice: "asked" is true only while a line is being chosen, never at the end of a turn' });
    }
  });

  it('a word nobody knows, and a game with no story to ask, read as they always did', () => {
    expect(card('Alice is angyr')).toEqual({ matches: false, details: 'the Alice: declares no states' });
    expect(characterWordOf({})('alice', 'calm')).toBeUndefined();
    expect(characterWordOf({ world: game.world, engine: { getStory: () => ({}) } })('alice', 'calm')).toBeUndefined();
  });
});

describe('a declared state keeps its word', () => {
  it('for a mood as for `interrupted`, in the story, on a card and in a claim', () => {
    interrupt('bea'); // she is in the state `angry`, her mood is calm, and a line of hers is held
    for (const word of ['calm', 'interrupted']) {
      expect(story('bea', word)).toBe(false);
      expect(card(`Bea is ${word}`)).toEqual({ matches: false, details: `the Bea is "angry", expected "${word}"` });
    }
    expect([story('bea', 'angry'), card('Bea is angry').matches]).toEqual([true, true]);
    const claims = compileClaims(SOURCE, 'claims\n  needs rooms: the Parlor\n  needs things: Bea\n  needs verbs: push\n\n  claim c\n    Bea is calm\n');
    expect(claims.claims!.claims[0]).toMatchObject({ state: { entity: 'bea', value: 'calm' } });
  });
});

describe('a claim says what state a character is in', () => {
  it('holds when the story says so, and says what is so instead', () => {
    expect(claimHolds(claimOf('alice', 'calm'), ctx())).toBe(true);
    expect(claimHolds(claimOf('alice', 'angry'), ctx())).toBe(false);
    expect(describeClaimMiss(claimOf('alice', 'angry'), ctx(), claimNamesOf(IR))).toBe('Alice is calm');
    expect(describeClaimMiss(claimOf('alice', 'interrupted'), ctx(), claimNamesOf(IR))).toBe('Alice is not interrupted');
    interrupt('alice');
    expect(claimHolds(claimOf('alice', 'interrupted'), ctx())).toBe(true);
  });
});

describe('the story, a card and a claim', () => {
  it('give one answer for every word, about everyone', () => {
    interrupt('alice');
    const words = [...CHARACTER_MANIFEST.moods, ...CHARACTER_MANIFEST.threats, ...CHARACTER_MANIFEST.pressureBands, 'brooding', 'interrupted'];
    let held = 0;
    for (const id of ['alice', 'bea', 'porter', 'lamp', 'alex']) {
      const declared = IR.entities.find((entity) => entity.id === id)!.stateGroups.flatMap((group) => group.states);
      for (const word of words) {
        const answer = story(id, word);
        if (answer) held++;
        expect([id, word, card(`${id} is ${word}`).matches]).toEqual([id, word, answer]);
        expect([id, word, card(`${id} is not ${word}`).matches]).toEqual([id, word, !answer]);
        if (!declared.includes(word)) expect([id, word, claimHolds(claimOf(id, word), ctx())]).toEqual([id, word, answer]);
      }
    }
    expect(held).toBeGreaterThan(5);
  });
});

const testStories = process.env.SHARPEE_TEST_STORIES;
const drawingRoom = testStories ? resolve(testStories, 'drawing-room/drawing-room.story') : undefined;

describe.skipIf(!drawingRoom || !existsSync(drawingRoom))('a walk of the drawing-room test story, with no tree to help it', () => {
  it('proves that Alice is interrupted, one move in, and proves nothing false', async () => {
    const source = readFileSync(drawingRoom!, 'utf8');
    const claims = compileClaims(source, `claims
  needs rooms: the Hall, the Drawing Room
  needs things: William, Alice
  needs verbs: talk to

  claim Alice is held back
    Alice is interrupted

  claim William is held back
    William is interrupted
`);
    expect(claims.diagnostics.map((d) => d.code)).toEqual(['analysis.person-created-with-the']);
    const load = async (): Promise<ClaimsGame> => assembleGame(createStory(compile(source).ir, { seed: 42 }), { seed: 42 });
    const run = await runClaims(claims.ir, normalizeClaimSet(claims.claims, 'test'), load, { seed: 42, maxStates: 60, maxSeconds: 10, maxDepth: 4 });
    expect(run.claims.map(({ name, verdict, depth }) => [name, verdict, depth ?? null])).toEqual([
      ['Alice is held back', 'held', 1],
      ['William is held back', 'unproven', null],
    ]);
  });
});

describe('a derived rule guarded by a character\'s word', () => {
  it('is skipped, not run, while the word that must not hold does', async () => {
    const { outcomes } = await runDerivedSuite(IR, async () => boot() as unknown as DerivedGame);
    const pushing = outcomes.filter((outcome) => outcome.label.includes('pushing'));
    expect(pushing).toHaveLength(1);
    expect(pushing[0]).toMatchObject({ status: 'skipped', shape: 'negation' });
    expect(pushing[0].detail).toContain('alice is calm');
  });
});
