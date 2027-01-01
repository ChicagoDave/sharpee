/**
 * catalogue-check.test.mjs — proves the catalogue check reports each way a
 * catalogue can be badly spread, by its own rule.
 *
 * Run: node --test docs/work/chord-elegance/tools/catalogue-check.test.mjs
 * Each case is the committed catalogue with one defect put in.
 * Owner context: docs/work/chord-elegance.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { checkCatalogue, guidePages } from './catalogue-check.mjs';

const source = readFileSync(new URL('../catalogue.json', import.meta.url), 'utf8');
const pages = guidePages();
const rulesAfter = (change) => {
  const catalogue = JSON.parse(source);
  change(catalogue.stories, catalogue);
  return new Set(checkCatalogue(catalogue, pages).map((one) => one.rule));
};

test('the committed catalogue passes', () => assert.deepEqual([...rulesAfter(() => {})], []));

for (const [name, rule, change] of [
  ['a story too few', 'size', (stories) => stories.pop()],
  ['an id used twice', 'unique-id', (stories) => { stories[1].id = stories[0].id; }],
  ['three people', 'people', (stories) => { stories[3].people.length = 3; }],
  ['four puzzles', 'puzzles', (stories) => { stories[3].puzzles.length = 4; }],
  ['an unlisted mechanism', 'mechanism-name', (stories) => { stories[3].puzzles[0].mechanism = 'luck'; }],
  ['a topic that is no guide page', 'topic-name', (stories) => stories[3].topics.push('world/gravity')],
  ['a genre nobody named', 'genre-name', (stories) => { stories[3].genre = 'romance'; }],
  ['a guide page two stories use', 'topic-spread', (stories) => {
    let left = 2;
    stories.forEach((one) => { one.topics = one.topics.filter((topic) => topic !== 'flow/hunger' || left-- > 0); });
  }],
  ['a mechanism four stories use', 'mechanism-spread', (stories) => {
    let left = 4;
    stories.forEach((one) => one.puzzles.forEach((puzzle) => { if (puzzle.mechanism === 'transformation' && left-- <= 0) puzzle.mechanism = 'trade'; }));
  }],
  ['a genre with four stories', 'genre-spread', (stories) => { stories.find((one) => one.genre === 'amish').genre = 'other: farm'; }],
  ['two stories in the third person', 'person-spread', (stories) => { stories.find((one) => one.person === 'third').person = 'second'; }],
  ['a pilot of four', 'pilot', (stories) => { stories.find((one) => one.batch === 'pilot').batch = 'a'; }],
  ['two stories with the same topics and puzzles', 'near-copy', (stories) => Object.assign(stories[5], { topics: stories[90].topics, puzzles: stories[90].puzzles })],
  ['two stories in one setting with one first mechanism', 'near-copy', (stories) => {
    stories[5].setting = stories[90].setting;
    stories[5].puzzles[0].mechanism = stories[90].puzzles[0].mechanism;
  }],
]) {
  test(`${name} is reported as [${rule}]`, () => assert.ok(rulesAfter(change).has(rule)));
}
