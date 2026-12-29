/**
 * lines-by-manner-real-path.test.ts — the lines that depend on how a thing was
 * done, as the player reads them. REAL-PATH: the guardroom test story through
 * the real compiler, loader, parser, engine and English package, at seed 42,
 * in one play. Each row gives what a command prints and what it does not.
 *
 * Owner context: story-loader tests. The same play is the story's test tree.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { bootTurns } from './helpers/boot-turns';

const TEST_STORIES = process.env.SHARPEE_TEST_STORIES;

const PLAY: readonly [command: string, printed: readonly string[], notPrinted: readonly string[]][] = [
  ["enter bench", ["You get into the bench."], []],
  ["get off bench", ["You get off the bench."], ["out of"]],
  ["enter crate", ["You get into the crate."], []],
  ["exit", ["You get out of the crate."], ["off"]],
  ["insert copper coin in coin box", ["You insert the copper coin into the coin box."], []],
  ["put silver coin in coin box", ["You put the silver coin in the coin box."], ["You insert"]],
  ["nibble apple", ["You nibble on the apple."], []],
  ["devour pear", ["You devour the pear hungrily."], []],
  ["munch on plum", ["You munch on the plum."], []],
  ["nibble on fig", ["You nibble on the fig."], []],
  ["munch loaf", ["You eat some of the loaf."], ["You munch"]],
  ["take mace", ["Taken."], []],
  ["attack skeleton with mace", ["You land a solid blow on the skeleton, dealing 46 damage!", "Your blessed weapon burns the undead!"], ["possessions"]],
  ["attack skeleton with mace", ["You have slain the skeleton!", "Your blessed weapon burns the undead!", "The skeleton's possessions spill onto the ground."], []],
  ["attack sentry with mace", ["You have slain the sentry!", "The sentry's possessions spill onto the ground."], ["blessed"]],
  ["attack page with mace", ["You have slain the page!"], ["possessions", "blessed"]],
  ["XYZZY", ["I don't know the verb \"xyzzy\"."], []],
  ["switch bench", ["I don't understand that."], ["know the verb"]],
  ["stand frotz", ["I don't understand that."], ["know the verb"]],
];

it.skipIf(!TEST_STORIES)('each command prints the line for how it was done', async () => {
  const { engine, world, id, turnText } = await bootTurns(readFileSync(join(TEST_STORIES!, 'guardroom/guardroom.story'), 'utf8'), 42);
  await engine.runOpening();
  for (const [command, printed, notPrinted] of PLAY) {
    const { text } = await turnText(command);
    for (const line of printed) expect(text, command).toContain(line);
    for (const line of notPrinted) expect(text, command).not.toContain(line);
  }
  const where = (thing: string) => world.getLocation(id(thing));
  expect([where('copper-coin'), where('silver-coin')]).toEqual([id('coin-box'), id('coin-box')]);
  expect([where('tin-key'), where('whistle')]).toEqual([id('guardroom'), id('guardroom')]);
});

it('a verb the story defines is not called unknown when the rest of the line does not fit it', async () => {
  const { turnText } = await bootTurns(`story
  title: Dance
  authors:
    Test
  id: dance
  story-version: 0.0.1

create the Hall
  a room

  A hall.

create the chair
  a thing, singular
  in the Hall

  A chair.

create Alex
  a person, playable
  in the Hall

  You.

define action waltzing
  grammar
    waltz with the partner
  phrase waltzed

  phrases en-US
    waltzed:
      You waltz with {the partner}.

before the game starts
  change the player to Alex
end before
`);
  expect((await turnText('waltz with chair')).text).toContain('You waltz with the chair.');
  expect((await turnText('waltz chair')).text).toContain("I don't understand that.");
  expect((await turnText('polka chair')).text).toContain('I don\'t know the verb "polka".');
});
