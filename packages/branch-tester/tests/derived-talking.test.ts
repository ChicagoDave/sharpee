/**
 * derived-talking.test.ts — the tests derived from a person's talk (ADR-423
 * changes 25 and 27), run in a real game: TELL is typed for a `told about`
 * row, ASK for an `asked about` one, and a topic no row covers for
 * `no answer:`.
 *
 * Owner context: branch-tester test suite (tooling).
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { expect, it } from 'vitest';
import { compile } from '@sharpee/chord';
import { createStory } from '@sharpee/story-loader';
import { assembleGame } from '@sharpee/bootstrap';
import { runDerivedSuite, type DerivedGame } from '../src/derived-runner.js';

const source = readFileSync(resolve(__dirname, '../../../test-stories/lift-lobby/lift-lobby.story'), 'utf8');

it('types the act each row answers, and a topic no row covers', async () => {
  const { ir } = compile(source);
  const story = () => createStory(ir, { seed: 42 });
  const run = await runDerivedSuite(ir, async () => assembleGame(story(), { seed: 42, freshStory: story }) as unknown as DerivedGame);
  const talk = run.outcomes.filter((one) => /about|no answer/.test(one.label)).map((one) => [one.label, one.command, one.status]);
  expect(talk).toEqual([
    ['Ozzie · no answer', 'ask Ozzie about xyzzy', 'passed'],
    ['Professor Wick · told about the swallow', 'tell Professor Wick about the swallow', 'passed'],
    ['Professor Wick · asked about the swallow', 'ask Professor Wick about the swallow', 'passed'],
  ]);
});
