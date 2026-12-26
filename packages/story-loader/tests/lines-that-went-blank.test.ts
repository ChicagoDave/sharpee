/**
 * lines-that-went-blank.test.ts — dropping a thing while on a supporter, and
 * drinking from a container, tell the player what happened, through the REAL compiler, loader and engine.
 * Their texts named a value the action did not give, so the turn was blank
 * (issue 1047).
 */
import { describe, expect, it } from 'vitest';
import { ContainerTrait } from '@sharpee/world-model';
import { bootTurns } from './helpers/boot-turns';

const STORY = `story
  title: Stage
  authors:
    T
  id: stage
  story-version: 0.0.1

create the Hall
  a room

  A hall.

create the stage
  a supporter, singular, enterable
  in the Hall

  A low stage.

create the ball
  a thing, singular
  in the Hall

  A ball.

create Alex
  a person
  playable
  starts in the Hall

  You.

before the game starts
  change the player to Alex
end before
`;

describe('dropping while on a supporter', () => {
  it('prints where the thing went, and puts it there', async () => {
    const { turnText, world, id } = await bootTurns(STORY);
    await turnText('take ball');
    await turnText('enter stage');
    expect(world.getLocation(world.playerCharacter.id)).toBe(id('stage'));

    const { text } = await turnText('drop ball');

    expect(text).toContain('You put the ball on the stage.');
    expect(world.getLocation(id('ball'))).toBe(id('stage'));
  });
});

describe('drinking from a container', () => {
  it.each([
    ['the last of it', { liquidType: 'tea', liquidAmount: 1 }, 'You drink the last of the tea.'],
    ['some of it', { liquidType: 'tea', liquidAmount: 5 }, 'You drink the tea from the ball.'],
    ['the last of something it does not name', { liquidAmount: 1 }, 'You drink from the ball.'],
    ['some of something it does not name', { liquidType: '', liquidAmount: 5 }, 'You drink from the ball.'],
  ])('%s', async (_what, liquid, line) => {
    const { turnText, world, id } = await bootTurns(STORY);
    world.getEntity(id('ball'))!.add(new ContainerTrait({ containsLiquid: true, ...liquid }));
    await turnText('take ball');
    expect((await turnText('drink ball')).text).toContain(line);
  });
});
