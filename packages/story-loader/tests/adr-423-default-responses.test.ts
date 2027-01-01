/**
 * adr-423-default-responses.test.ts — ADR-423 change 9, REAL-PATH: what a
 * story's own action says when a command names nothing, names a thing out of
 * reach, or gets no answer. Real compiler, parser, language layer and engine;
 * no doubles.
 *
 * Behavior Statement — an action's default responses in play
 *   DOES: prints the action's own line where the platform has one, with the
 *         thing named in it, and holds the command for an answer after
 *         `nothing named` where the platform's question would have. A bare
 *         verb the grammar accepts is a whole command, so it is not held.
 *   WHEN: the action has that heading, and the command is about the first
 *         thing the action asks for.
 *   BECAUSE: the lines are the action's, and no other action's words change.
 *   REJECTS WHEN: the action has no such heading, the thing is somewhere else,
 *                 or the second thing is the one missing or out of reach: the
 *                 platform's line is printed.
 *
 * Public interface: none — a test module. Owner context: `@sharpee/story-loader`.
 */
import { describe, expect, it } from 'vitest';
import { bootTurns } from './helpers/boot-turns';

const STORY = `story
  title: Shed
  authors:
    T
  id: shed
  story-version: 0.0.1

create the Shed
  a room

  A shed.

create the Loft
  a room

  A loft.

create a crate
  a thing, singular
  in the Shed

  A crate.

create a far net
  a thing, singular
  in the Loft

  A net.

create a glass case
  a container, singular, openable, transparent, scenery
  in the Shed

  A case.

create a torn flag
  a thing, singular
  in the glass case

  A flag.

create Alex
  a person
  playable
  starts in the Shed

  You.

before the game starts
  change the player to Alex

define phrase darn-what, cycling
  Darn what?
or
  Darn which one?

define action mending
  grammar
    mend the target
    mend the target with the tool
  the target must be reachable
  the tool must be reachable
  default responses
    nothing named:
      Mend what, exactly?
    out of reach:
      {capitalize the target} is too far to mend.
    no answer:
      There is no mending {the target}.

define action darning
  grammar
    darn
    darn the target
  default responses
    nothing named:
      phrase darn-what

  on the player darning while the player is in the Shed
    phrase darned

  phrases en-US
    darned:
      You darn it.

define action patching
  grammar
    patch the target
  the target must be reachable

define action quizzing
  grammar
    quiz about the subject to the target
  the subject is a topic
  default responses
    nothing named:
      Quiz whom?

define action pondering
  grammar
    ponder the subject
  the subject is a topic
  default responses
    nothing named:
      Ponder what?
    no answer:
      You ponder {the subject} and get nowhere.
  about "rope":
    phrase rope-thought

  phrases en-US
    rope-thought:
      Rope is long.
`;

/** Play the commands and give each turn's text. */
async function play(...commands: string[]): Promise<string[]> {
  const booted = await bootTurns(STORY);
  // The first turn's text holds the opening, and every turn's ends with the prompt.
  await booted.turnText('wait');
  const texts: string[] = [];
  for (const command of commands) texts.push((await booted.turnText(command)).text.replace(/\n>\s*$/, '').trim());
  return texts;
}

describe('`nothing named`', () => {
  it('asks in the action\'s words, and the next input answers the question', async () => {
    expect(await play('mend', 'crate')).toEqual(['Mend what, exactly?', 'There is no mending the crate.']);
  });

  it('drops the question when a command of its own comes next', async () => {
    const [, second, third] = await play('mend', 'take crate', 'crate');
    expect(second).toContain('Taken');
    expect(third).not.toContain('no mending');
  });

  it('answers a bare verb the grammar accepts, before the action\'s own clauses, and a phrase that changes changes', async () => {
    expect(await play('darn', 'darn', 'darn crate')).toEqual(['Darn what?', 'Darn which one?', 'You darn it.']);
  });

  it('does not hold a bare verb the grammar accepts, which is a whole command', async () => {
    const [, answer] = await play('darn', 'crate');
    expect(answer).not.toContain('You darn it.');
  });

  it('leaves the platform\'s question when a topic is named and the thing is not', async () => {
    const [text] = await play('quiz about rope to');
    expect(text).not.toContain('Quiz whom?');
    expect(text).not.toBe('');
  });

  it('answers when the first thing asked for is a topic', async () => {
    expect(await play('ponder', 'ponder rope', 'ponder string')).toEqual(['Ponder what?', 'Rope is long.', 'You ponder string and get nowhere.']);
  });

  it('leaves the platform\'s question for a second thing left out, and for an action with no such heading', async () => {
    expect(await play('mend crate with', 'patch', 'take')).toEqual(['Mend it where?', 'What do you want to patch?', 'What do you want to take?']);
  });
});

describe('`out of reach`', () => {
  it('is printed with the thing\'s name for a thing in sight that cannot be reached', async () => {
    expect(await play('mend torn flag')).toEqual(['The torn flag is too far to mend.']);
  });

  it('is not printed for a thing somewhere else, nor for a word that names nothing', async () => {
    expect(await play('mend far net', 'mend xyzzy')).toEqual(["You can't see any far net here.", "You can't see any xyzzy here."]);
  });

  it('leaves the platform\'s line for the second thing, and for an action with no such heading', async () => {
    expect(await play('mend crate with torn flag', 'patch torn flag')).toEqual(["You can't reach the torn flag.", "You can't reach the torn flag."]);
  });
});

describe('`no answer`', () => {
  it('is printed when nothing in the story answers, and the platform\'s line where there is no heading', async () => {
    expect(await play('mend crate', 'patch crate')).toEqual(['There is no mending the crate.', "You can't do that."]);
  });
});
