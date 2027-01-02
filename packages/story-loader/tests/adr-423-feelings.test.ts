/**
 * adr-423-feelings.test.ts — ADR-423 changes 30 and 31 in play, REAL-PATH:
 * real compiler, parser, language layer and engine, real save, restore and
 * undo; no doubles.
 *
 * Behavior Statement — `make <person> <feeling> <target>` and `… stop …`
 *   DOES: writes one feeling and its strength on the named person's character
 *         model, or takes one off; `neutral toward` takes off all toward that
 *         target. Raises one author event for each that changed.
 *   WHEN: the statement runs, in any block.
 *   BECAUSE: a feeling changes only where the author wrote it, and the others
 *            a person has toward the same target stay.
 *   REJECTS WHEN: nothing would change: no write, and no event.
 *
 * Behavior Statement — `change <person>'s mood to <mood>`
 *   DOES: writes the named person's mood.
 *   WHEN: the statement runs, in another thing's block, on the story's clock
 *         and before the game starts too.
 *   BECAUSE: the line says whose mood it is.
 *   REJECTS WHEN: `it` turns out to be someone with no character model: a
 *         LoadError (tests/character-transitions.test.ts).
 *
 * Public interface: none — a test module. Owner context: `@sharpee/story-loader`.
 */
import type { ISaveData } from '@sharpee/core';
import { CharacterModelTrait, eventFeelingTarget } from '@sharpee/world-model';
import { describe, expect, it } from 'vitest';
import { bootTurns, eventsOfType, type BootedTurns } from './helpers/boot-turns';

const STORY = `story
  title: Kitchen
  authors:
    T
  id: kitchen
  story-version: 0.0.1

create the Kitchen
  a room

  A kitchen.

create Bram
  a person
  in the Kitchen
  mood calm
  is very wary of Tansy
  somewhat likes Tansy
  knows the-fire, witnessed, certain
  hates the-fire
  is neutral toward Hale

create Tansy
  a person
  in the Kitchen
  mood calm

  on the player touching
    make Bram trust Tansy
    phrase done

create Hale
  a person
  in the Kitchen
  mood calm

  on the player touching
    make Bram neutral toward Tansy
    phrase done

create a spoon
  a thing, singular
  in the Kitchen

create a bell
  a thing, singular
  in the Kitchen

  on the player touching
    change Tansy's mood to angry
    make Bram slightly wary of Tansy
    make Bram stop hating the-fire
    phrase done

create a slate
  a thing, singular
  in the Kitchen

  on the player touching
    phrase is-wary when Bram is wary of Tansy
    phrase is-trusting when Bram trusts Tansy
    phrase is-neutral when Bram is neutral toward Tansy
    phrase is-neutral-hale when Bram is neutral toward Hale
    phrase hates-fire when Bram hates the-fire

create Alex
  a person
  playable
  starts in the Kitchen

before the game starts
  change the player to Alex
  change Hale's mood to sad
  make Hale like Alex

define sequence supper
  at turn 2
    change Hale's mood to cheerful

define phrase done
  Done.

define phrase is-wary
  Wary.

define phrase is-trusting
  Trusting.

define phrase is-neutral
  Nothing for Tansy.

define phrase is-neutral-hale
  Nothing for Hale.

define phrase hates-fire
  Hates the fire.
`;

const modelOf = (b: BootedTurns, who: string) => b.world.getEntity(b.id(who))!.get(CharacterModelTrait)!;
const FIRE = eventFeelingTarget('the-fire');
const START = { tansy: { 'wary of': 'very', likes: 'somewhat' }, [FIRE]: { hates: 'plain' } };
const changesIn = (events: Awaited<ReturnType<BootedTurns['turn']>>) =>
  eventsOfType(events, 'npc.character.disposition_changed').map((event) => {
    const { toward, event: about, feeling, from, to } = event.data as Record<string, string | undefined>;
    return JSON.parse(JSON.stringify({ toward, event: about, feeling, from, to })) as Record<string, string>;
  });

describe('a person has several feelings toward one target (change 31)', () => {
  it('starts with those of the block, and neutral gives none', async () => {
    const b = await bootTurns(STORY);
    expect(modelOf(b, 'bram').feelings).toEqual(START);
    const { text } = await b.turnText('touch slate');
    for (const line of ['Wary.', 'Nothing for Hale.', 'Hates the fire.']) expect(text).toContain(line);
    for (const line of ['Trusting.', 'Nothing for Tansy.']) expect(text).not.toContain(line);
  });

  it('`make` adds one, and both hold; once more changes nothing and raises nothing', async () => {
    const b = await bootTurns(STORY);
    expect(changesIn(await b.turn('touch tansy'))).toEqual([{ toward: 'tansy', feeling: 'trusts', to: 'plain' }]);
    expect(modelOf(b, 'bram').feelings.tansy).toEqual({ 'wary of': 'very', likes: 'somewhat', trusts: 'plain' });
    const both = (await b.turnText('touch slate')).text;
    expect(both).toContain('Wary.');
    expect(both).toContain('Trusting.');
    expect(changesIn(await b.turn('touch tansy'))).toEqual([]);
  });

  it('a new strength replaces the old one, and `stop` ends a feeling about an event', async () => {
    const b = await bootTurns(STORY);
    expect(changesIn(await b.turn('touch bell'))).toEqual([
      { toward: 'tansy', feeling: 'wary of', from: 'very', to: 'slightly' },
      { event: 'the-fire', feeling: 'hates', from: 'plain' },
    ]);
    expect(modelOf(b, 'bram').feelings).toEqual({ tansy: { 'wary of': 'slightly', likes: 'somewhat' } });
  });

  it('`neutral toward` ends every one toward that target, and no other', async () => {
    const b = await bootTurns(STORY);
    expect(changesIn(await b.turn('touch hale'))).toHaveLength(2);
    expect(modelOf(b, 'bram').feelings).toEqual({ [FIRE]: { hates: 'plain' } });
    expect((await b.turnText('touch slate')).text).toContain('Nothing for Tansy.');
  });

  it('a save, a restore and an undo carry them', async () => {
    const b = await bootTurns(STORY);
    let kept: ISaveData | null = null;
    b.engine.registerSaveRestoreHooks({
      onSaveRequested: async (data) => { kept = data; },
      onRestoreRequested: async () => kept,
    });
    await b.turn('touch tansy');
    const both = { 'wary of': 'very', likes: 'somewhat', trusts: 'plain' };
    expect(await b.engine.save()).toBe(true);
    b.engine.undo();
    expect(modelOf(b, 'bram').feelings).toEqual(START);
    expect(await b.engine.restore()).toBe(true);
    expect(modelOf(b, 'bram').feelings.tansy).toEqual(both);
  });

  it('seeing somebody take or give a thing changes none', async () => {
    const b = await bootTurns(STORY);
    await b.turn('take spoon');
    await b.turn('give spoon to tansy');
    await b.turn('wait');
    expect(modelOf(b, 'bram').feelings).toEqual(START);
    expect(modelOf(b, 'tansy').feelings).toEqual({});
  });
});

describe('a mood is changed by naming whose it is (change 30)', () => {
  it('from another thing\'s block (fault 37)', async () => {
    const b = await bootTurns(STORY);
    const before = modelOf(b, 'tansy').moodValence;
    const moods = eventsOfType(await b.turn('touch bell'), 'npc.character.mood_changed');
    // A mood drifts back to the person's usual one from the same turn on
    // (issue 777), so the word is read off the change and not after the turn.
    expect(moods[0].data).toMatchObject({ from: 'calm', to: 'angry' });
    expect(modelOf(b, 'tansy').moodValence).toBeLessThan(before);
    expect(modelOf(b, 'bram').getMood()).toBe('calm');
  });

  it('before the game starts, and on the story\'s own clock (fault 262)', async () => {
    const b = await bootTurns(STORY);
    expect(modelOf(b, 'hale').getMood()).toBe('sad');
    expect(modelOf(b, 'hale').feelings).toEqual({ alex: { likes: 'plain' } });
    for (let turn = 0; turn < 3; turn++) await b.turn('wait');
    expect(modelOf(b, 'hale').getMood()).toBe('cheerful');
  });
});

describe('a change inside `each` is made once, and its event is raised', () => {
  const EACH = STORY.replace('define phrase done\n', `define condition fellow: it is a person and it is calm

create a gong
  a thing, singular
  in the Kitchen

  on the player touching
    each fellow
      make the match hate the spoon when the match likes the spoon
      make the match like the spoon
    phrase done

define phrase done
`);

  it('a line above sees only what was so before it', async () => {
    const b = await bootTurns(EACH);
    const events = await b.turn('touch gong');
    expect(modelOf(b, 'bram').feelings.spoon).toEqual({ likes: 'plain' });
    expect(modelOf(b, 'tansy').feelings.spoon).toEqual({ likes: 'plain' });
    expect(changesIn(events)).toEqual([
      { toward: 'spoon', feeling: 'likes', to: 'plain' },
      { toward: 'spoon', feeling: 'likes', to: 'plain' },
    ]);
  });
});

describe('the start block finds people as their blocks describe them', () => {
  const opening = (lines: string) =>
    bootTurns(STORY.replace("  change Hale's mood to sad\n  make Hale like Alex\n", lines.split('\n').map((line) => `  ${line}\n`).join('')));

  it('a `when` after the role is settled asks about feelings, moods and knowledge', async () => {
    const b = await opening([
      'make Tansy like Bram when Bram is wary of Tansy',
      'make Tansy hate Bram when Bram is not wary of Tansy',
      'make Tansy trust Hale when Bram is calm',
      'make Hale like Tansy when Bram knows the-fire',
      'make Hale trust Bram when Tansy likes Bram',
      'make Hale know the-plan',
    ].join('\n'));
    expect(modelOf(b, 'tansy').feelings).toEqual({ bram: { likes: 'plain' }, hale: { trusts: 'plain' } });
    expect(modelOf(b, 'hale').feelings).toEqual({ tansy: { likes: 'plain' }, bram: { trusts: 'plain' } });
    expect(modelOf(b, 'hale').knows('the-plan')).toBe(true);
  });

  it('a change written before the role is settled is made too, and first', async () => {
    const b = await bootTurns(STORY.replace('  change the player to Alex\n', '  make Hale strongly like Alex\n  change the player to Alex\n'));
    expect(modelOf(b, 'hale').feelings).toEqual({ alex: { likes: 'plain' } });
  });
});

describe('a mood the story defines', () => {
  it('raises no second event when the person is in it already', async () => {
    const twice = STORY.replace("change Tansy's mood to angry", "change Tansy's mood to wistful\n    change Tansy's mood to wistful")
      .replace('create the Kitchen', 'define mood wistful like sad, but brighter\n\ncreate the Kitchen');
    const b = await bootTurns(twice);
    const moods = eventsOfType(await b.turn('touch bell'), 'npc.character.mood_changed');
    expect(moods.filter((event) => (event.data as { to?: string }).to === 'wistful')).toHaveLength(1);
  });
});
