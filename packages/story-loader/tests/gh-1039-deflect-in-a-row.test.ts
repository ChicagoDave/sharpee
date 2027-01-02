/**
 * gh-1039-deflect-in-a-row.test.ts — `deflect to` where a character speaks on
 * his own turn: an `initiative` row and a thread's beat (GH #1039, ADR-320 D8).
 *
 * On the real engine: compiled Chord, the real loader, parser, language and
 * turn cycle. The first test is the story and the transcript David approved.
 *
 * Owner context: story-loader tests
 */
import { describe, expect, it } from 'vitest';
import type { ISemanticEvent } from '@sharpee/core';
import { threadStateFor } from '@sharpee/character';
import { CharacterModelTrait, sceneWith } from '@sharpee/world-model';
import { CHORD_STATE_PREFIX } from '../src';
import { counterKey } from '../src/state-keys';
import { bootTurns, type BootedTurns } from './helpers/boot-turns';
import { putToActors } from './helpers/perceive';

/** What each story below varies. */
interface Parts {
  /** Lines of Kemp's block. */
  kemp?: string;
  /** The body of his row about the offer. */
  offer?: string;
  /** His other topic rows. */
  topics?: string;
  /** His `initiative` rows. */
  rows?: string;
  /** Blocks at the end of the file. */
  after?: string;
}

const WORDS = ['offer', 'offer-again', 'weather', 'late', 'own', 'cut-in', 'cara'];
const SUBJECT_ROW = '  when the subject changes:\n    deflect to "the offer"\n';

const tavern = ({ kemp = '', offer = '    phrase offer\n', topics = '', rows = SUBJECT_ROW, after = '' }: Parts = {}): string => `story
  title: The Tavern
  authors:
    T
  id: tavern
  story-version: 0.0.1

before the game starts
  change the player to Alex

create the Tavern
  a room

  A low room.

create Alex
  a person, playable
  in the Tavern

  You.

create Will Kemp
  a person
  in the Tavern
  mood cheerful
  counter tally starts 0
${kemp}
  A clown.

define topics for Will Kemp
  about "the offer", "ten pounds":
${offer}  about "the weather":
    phrase weather
${topics}${rows && `\ndefine initiative for Will Kemp\n${rows}`}
${WORDS.map((word) => `define phrase ${word}\n  "<${word}>"\n`).join('\n')}
${after}`;

const saidIn = (text: string): string[] => [...text.matchAll(/<([a-z-]+)>/g)].map(([, word]) => word);

/** Play commands and give the words said after each. */
async function play(game: BootedTurns, ...commands: string[]): Promise<string[][]> {
  const said: string[][] = [];
  for (const command of commands) said.push(saidIn((await game.turnText(command)).text));
  return said;
}

const kempOf = (game: BootedTurns) => game.world.getEntity(game.id('will-kemp'))!.get(CharacterModelTrait)!;
const sceneOf = (game: BootedTurns) => sceneWith(game.world, game.id('will-kemp'));
const memoryOf = (game: BootedTurns) => kempOf(game).conversationMemory![game.player.id];
const tally = (game: BootedTurns) => game.world.getStateValue(counterKey('tally', 'will-kemp')) ?? 0;
const offerRuns = (game: BootedTurns) => game.world.getStateValue('chord.occurrence.topic.will-kemp.0');

const RIVER = '  about "the river":\n    phrase own\n';
const PRICE = 'define exchange the-price for Will Kemp\n  answer "yes":\n    phrase late\n';

const person = (name: string, lines = ''): string =>
  `create ${name}\n  a person\n  in the Tavern\n  mood calm\n${lines}\n  ${name}.\n\n`;

/** Let every actor see the player strike somebody. */
function strike(game: BootedTurns, victim: string): void {
  const attack: ISemanticEvent = {
    id: 'evt-attack', type: 'if.event.attacked', timestamp: 0,
    entities: { actor: game.player.id, location: game.id('tavern') }, data: { target: game.id(victim) },
  };
  putToActors(game.world, [attack]);
}

const TO_THE_WEATHER = ['talk to will', 'ask will about the offer', 'ask will about the weather'];

describe('`deflect to` in an `initiative` row', () => {
  it('goes to the first row on the topic whose `while` holds, and says nothing when none does', async () => {
    const two = (source: string) => source.replace(
      '  about "the offer", "ten pounds":\n    phrase offer\n',
      '  about "the offer" while Will Kemp\'s tally is 1:\n    phrase offer\n  about "the offer" while Will Kemp\'s tally is 2:\n    phrase offer-again\n',
    );
    const saidAt = async (tallyAt: number) => {
      const game = await bootTurns(two(tavern()));
      game.world.setStateValue(counterKey('tally', 'will-kemp'), 1);
      await play(game, 'talk to will', 'ask will about the offer');
      game.world.setStateValue(counterKey('tally', 'will-kemp'), tallyAt);
      return (await play(game, 'ask will about the weather', 'wait')).flat();
    };
    expect(await saidAt(1)).toEqual(['weather', 'offer']);
    expect(await saidAt(2)).toEqual(['weather', 'offer-again']);
    expect(await saidAt(3)).toEqual(['weather']);
  });

  it('says the topic row\'s line, a turn after he has answered (the approved transcript)', async () => {
    const game = await bootTurns(tavern({ rows: SUBJECT_ROW.replace('changes:', 'changes, high:') }));
    expect(await play(game, ...TO_THE_WEATHER, 'wait')).toEqual([[], ['offer'], ['weather'], ['offer']]);
  });

  it('runs the topic row\'s other statements at once, once, under that row\'s own count', async () => {
    const game = await bootTurns(tavern({ offer: '    phrase offer\n    raise Will Kemp\'s tally by 1\n' }));
    await play(game, 'talk to will', 'ask will about the offer');
    expect([tally(game), offerRuns(game)]).toEqual([1, 1]);
    await play(game, 'ask will about the weather');
    expect([tally(game), offerRuns(game)]).toEqual([2, 2]);
    expect(kempOf(game).pendingLines).toMatchObject([{ deflection: { topic: 'offer', partnerId: game.player.id } }]);
    expect(await play(game, 'wait', 'wait')).toEqual([['offer'], []]);
    expect([tally(game), offerRuns(game)]).toEqual([2, 2]);
  });

  it('makes the topic discussed and the current subject, and not asked', async () => {
    const rows = '  when the subject changes:\n    deflect to "ten pounds"\n';
    const game = await bootTurns(tavern({ rows, topics: '  about "the river":\n    phrase own\n' }));
    await play(game, 'talk to will', 'ask will about the river', 'ask will about the weather');
    expect(memoryOf(game).discussedTopics).not.toContain('offer');
    expect(sceneOf(game)!.currentTopic).toBe('weather');

    expect(await play(game, 'wait')).toEqual([['offer']]);
    expect(memoryOf(game).discussedTopics).toEqual(expect.arrayContaining(['offer', 'ten pounds']));
    expect(sceneOf(game)!.currentTopic).toBe('offer');
    expect(memoryOf(game).askedCounts).not.toHaveProperty('offer');
  });

  it('does not set off his own row, and answers the next change the player makes', async () => {
    const game = await bootTurns(tavern());
    const rowRuns = () => game.world.getStateValue('chord.occurrence.row.will-kemp.initiative.when-the-subject-changes');
    await play(game, ...TO_THE_WEATHER);
    const changedOn = sceneOf(game)!.subjectChangedTurn;
    expect(await play(game, 'wait', 'wait')).toEqual([['offer'], []]);
    expect([rowRuns(), sceneOf(game)!.subjectChangedTurn]).toEqual([1, changedOn]);
    expect(await play(game, 'ask will about the weather', 'wait')).toEqual([['weather'], ['offer']]);
  });

  it('says nothing, and runs nothing, when they are already on the subject', async () => {
    const game = await bootTurns(tavern({ offer: '    phrase offer\n    raise Will Kemp\'s tally by 1\n' }));
    expect(await play(game, 'talk to will', 'ask will about the weather', 'ask will about the offer', 'wait'))
      .toEqual([[], ['weather'], ['offer'], []]);
    expect([tally(game), offerRuns(game)]).toEqual([1, 1]);
    expect(kempOf(game).pendingLines ?? []).toEqual([]);
  });

  it('lets the line go when the player comes to the subject while it waits', async () => {
    const game = await bootTurns(tavern());
    await play(game, ...TO_THE_WEATHER);
    expect(kempOf(game).pendingLines).toHaveLength(1);
    expect(await play(game, 'ask will about the offer', 'wait')).toEqual([['offer'], []]);
    expect(kempOf(game).pendingLines).toEqual([]);
  });

  it('reads the topic row\'s conditions with the person he is talking to', async () => {
    const game = await bootTurns(tavern({
      offer: '    phrase offer-again when the weather was discussed\n    phrase offer\n',
    }));
    expect(await play(game, ...TO_THE_WEATHER, 'wait')).toEqual([[], ['offer'], ['weather'], ['offer-again']]);
  });

  it('a `then asks` in the topic row follows the line, and can be answered', async () => {
    const game = await bootTurns(tavern({
      offer: '    phrase offer\n    Will Kemp asks the-price\n',
      after: PRICE,
    }));
    await play(game, 'talk to will', 'ask will about the weather', 'ask will about the offer', 'yes', 'ask will about the weather');
    expect(sceneOf(game)!.openExchange).toBeNull();
    expect(await play(game, 'wait')).toEqual([['offer']]);
    expect(sceneOf(game)!.openExchange).toMatchObject({ exchangeId: 'will-kemp.the-price' });
    expect(await play(game, 'yes')).toEqual([['late']]);
  });

  it('a `leave` in the topic row ends the conversation after the line', async () => {
    const game = await bootTurns(tavern({
      topics: '  about "the door":\n    phrase own\n    leave\n',
      rows: '  when the subject changes:\n    deflect to "the door"\n',
    }).replace('create Alex', 'create the Yard\n  a room\n  north to the Tavern\n\n  A yard.\n\ncreate Alex').replace('  A low room.', '  south to the Yard\n\n  A low room.'));
    await play(game, ...TO_THE_WEATHER);
    expect(sceneOf(game)).toBeDefined();
    expect(await play(game, 'wait')).toEqual([['own']]);
    expect(sceneOf(game)).toBeUndefined();
  });

  it('a phrase of the row\'s own is the one said, and the subject stays', async () => {
    const game = await bootTurns(tavern({ rows: '  when the subject changes:\n    phrase own\n    deflect to "the offer"\n' }));
    expect(await play(game, ...TO_THE_WEATHER, 'wait')).toEqual([[], ['offer'], ['weather'], ['own']]);
    expect(sceneOf(game)!.currentTopic).toBe('weather');
  });

  it.each([
    ['before', '    deflect to "the door"\n    phrase own\n'],
    ['after', '    phrase own\n    deflect to "the door"\n'],
  ])('a topic row with no line of its own, %s the row\'s phrase, still ends the conversation', async (_place, body) => {
    const game = await bootTurns(tavern({
      topics: '  about "the door":\n    raise Will Kemp\'s tally by 1\n    leave\n', rows: `  when the subject changes:\n${body}`,
    }));
    await play(game, ...TO_THE_WEATHER);
    expect(tally(game)).toBe(1);
    expect(await play(game, 'wait')).toEqual([['own']]);
    expect([sceneOf(game), tally(game)]).toEqual([undefined, 1]);
    expect(memoryOf(game).discussedTopics).not.toContain('door');
  });

  it('a topic row with no line of its own still asks its question after the row\'s phrase', async () => {
    const game = await bootTurns(tavern({
      topics: '  about "the price":\n    Will Kemp asks the-price\n',
      rows: '  when the subject changes:\n    deflect to "the price"\n    phrase own\n',
      after: PRICE,
    }));
    expect(await play(game, ...TO_THE_WEATHER, 'wait')).toEqual([[], ['offer'], ['weather'], ['own']]);
    expect(sceneOf(game)!.openExchange).toMatchObject({ exchangeId: 'will-kemp.the-price' });
    expect(await play(game, 'yes')).toEqual([['late']]);
  });

  it('a second deflection\'s line goes to the author, and is not said', async () => {
    const game = await bootTurns(tavern({
      topics: RIVER, rows: '  when the subject changes:\n    deflect to "the offer"\n    deflect to "the river"\n',
    }));
    await play(game, 'talk to will', 'ask will about the offer');
    const { events } = await game.turnText('ask will about the weather');
    expect(events.filter((e) => e.type === 'character.author.phrase_surplus')).toMatchObject([{ data: { surplusMessageId: expect.stringMatching(/own$/) } }]);
    expect(await play(game, 'wait', 'wait')).toEqual([['offer'], []]);
  });

  it('records nothing about a player who has left before the line is said', async () => {
    const claims = 'define phrase offer, claims the culprit is nobody';
    const game = await bootTurns(tavern({ topics: RIVER })
      .replace('  mood cheerful\n', '  mood cheerful\n  thinks the culprit is Will Kemp, certain\n')
      .replace('create the Tavern', 'define fact the culprit\n  Will Kemp, nobody\n\ncreate the Yard\n  a room\n  north to the Tavern\n\n  A yard.\n\ncreate the Tavern')
      .replace('  A low room.', '  south to the Yard\n\n  A low room.')
      .replace('define phrase offer\n', `${claims}\n`));
    await play(game, 'talk to will', 'ask will about the river', 'ask will about the weather', 'south', 'wait');
    expect(kempOf(game).pendingLines).toEqual([]);
    expect(memoryOf(game).discussedTopics).toContain('river');
    expect(memoryOf(game).discussedTopics).not.toContain('offer');
    expect(kempOf(game).ledger).toEqual([]);
  });

  it('is discussed on both sides when the partner has a character model', async () => {
    const game = await bootTurns(tavern({
      kemp: '  goal greet, high\n    say own to Cara\n',
      rows: '  on silence:\n    deflect to "the offer"\n',
      after: person('Cara'),
    }));
    const said = await play(game, ...Array<string>(8).fill('wait'));
    expect(said.flat().slice(0, 2)).toEqual(['own', 'offer']);
    const cara = game.world.getEntity(game.id('cara'))!.get(CharacterModelTrait)!;
    expect(kempOf(game).conversationMemory![game.id('cara')].discussedTopics).toContain('offer');
    expect(cara.conversationMemory![game.id('will-kemp')].discussedTopics).toContain('offer');
  });

  it.each([['phrase own', 'own'], ['deflect to "the offer"', 'offer']])('stops a teller he interrupts, as he reacts (`%s`)', async (body, line) => {
    const game = await bootTurns(tavern({
      kemp: '  interrupts Cara\n',
      rows: `  on harm, high:\n    ${body}\n`,
      after: person('Cara', '  knows the fire, witnessed, certain\n  spreads chatty to anyone\n') + person('Dora', '  spreads nothing\n'),
    }));
    const dora = () => game.world.getEntity(game.id('dora'))!.get(CharacterModelTrait)!;
    strike(game, 'dora');
    expect((await play(game, 'wait')).flat()).toEqual([line]);
    expect(dora().knows('fire')).toBe(false);
    await play(game, 'wait');
    expect(dora().knows('fire')).toBe(true);
  });

  it('follows a topic row that deflects in its turn', async () => {
    const game = await bootTurns(tavern({
      topics: '  about "the money":\n    deflect to "the offer"\n',
      rows: '  when the subject changes:\n    deflect to "the money"\n',
    }));
    expect(await play(game, ...TO_THE_WEATHER, 'wait')).toEqual([[], ['offer'], ['weather'], ['offer']]);
    expect(sceneOf(game)!.currentTopic).toBe('offer');
  });

  it('refuses topic rows that deflect to each other in a circle', async () => {
    const game = await bootTurns(tavern({
      topics: '  about "the hen":\n    deflect to "the egg"\n  about "the egg":\n    deflect to "the hen"\n',
      rows: '  when the subject changes:\n    deflect to "the hen"\n',
    }));
    await play(game, 'talk to will', 'ask will about the offer');
    await expect(game.turnText('ask will about the weather')).rejects.toThrow(/exceeds depth 8/);
  });

  describe('someone interrupts him', () => {
    const crowd = person('Cara', '  interrupts Will Kemp:\n    phrase cut-in\n') + person('Dora')
      + 'define initiative for Cara\n  on harm:\n    phrase cara\n';

    /** The player strikes Dora; Cara cuts in on what Kemp has to say about it. */
    async function interrupted(): Promise<BootedTurns> {
      const game = await bootTurns(tavern({ rows: '  on harm:\n    deflect to "the offer"\n', after: crowd }));
      strike(game, 'dora');
      expect(await play(game, 'wait')).toEqual([['cut-in', 'cara']]);
      expect(kempOf(game).heldLines()).toMatchObject([{ deflection: { topic: 'offer', partnerId: game.player.id } }]);
      expect(kempOf(game).conversationMemory?.[game.player.id]?.discussedTopics ?? []).not.toContain('offer');
      return game;
    }

    it('his line is held, and is said on his next turn', async () => {
      const game = await interrupted();
      expect(await play(game, 'wait')).toEqual([['offer']]);
      expect(memoryOf(game).discussedTopics).toContain('offer');
    });

    it('the player can ask him for it', async () => {
      const game = await interrupted();
      expect(await play(game, 'talk to will', 'wait')).toEqual([['offer'], []]);
      // The player is in a conversation with Cara, which a line like this does not close (ADR-421).
      expect(sceneOf(game)).toBeUndefined();
      expect(memoryOf(game).discussedTopics).toContain('offer');
    });
  });
});

describe('`deflect to` in a thread\'s beat', () => {
  const thread = `define conversation the-deal for Will Kemp
  about "the deal"
  opens when Will Kemp is cheerful
  beat:
    deflect to "the offer"
  conclusion:
    phrase late
`;

  it('says the topic row\'s line on his own turn, and the thread goes on', async () => {
    const game = await bootTurns(tavern({ rows: '', after: thread }));
    expect(await play(game, 'wait')).toEqual([['offer']]);
    expect(threadStateFor(game.world, game.id('will-kemp'), game.player.id, 'the-deal')).toMatchObject({ beatCursor: 1 });
    expect(memoryOf(game).discussedTopics).toContain('offer');
    expect(await play(game, 'wait')).toEqual([['late']]);
  });

  it('keeps the thread\'s own subject, so his `when the subject changes:` row stays quiet', async () => {
    const game = await bootTurns(tavern({ rows: '  when the subject changes, high:\n    phrase own\n', after: thread }));
    expect(await play(game, 'wait')).toEqual([['offer']]);
    expect(sceneOf(game)!.currentTopic).toBe('deal');
    expect(await play(game, 'wait', 'wait', 'wait')).toEqual([['late'], [], []]);
  });

  /** Cara cuts in on the first thing Kemp would say, and on nothing after it. */
  const caraOnce = person('Cara', '  interrupts Will Kemp:\n    phrase cut-in\n  goal speak-up, medium\n    say cara to the player\n');

  it('a held beat is said even when the player has come to the topic, and its thread goes on', async () => {
    const game = await bootTurns(tavern({ rows: '', after: caraOnce + thread }));
    expect(await play(game, 'wait')).toEqual([['cut-in', 'cara']]);
    expect(kempOf(game).heldLines()).toMatchObject([{ source: { kind: 'thread' }, deflection: { topic: 'offer' } }]);
    expect(await play(game, 'ask will about the offer')).toEqual([['offer']]);
    expect(await play(game, 'wait', 'wait')).toEqual([['offer'], ['late']]);
  });

  it('a held `on resuming` that deflects to a phrase in a block is known for what it is, and runs once', async () => {
    const game = await bootTurns(tavern({
      kemp: '  states: steady, bothered\n',
      offer: '    first time\n      phrase offer\n',
      rows: '',
      after: person('Cara', '  interrupts Will Kemp while Will Kemp is bothered\n  goal speak-up, low\n'
        + '    say cara to the player\n'.repeat(8))
        + thread.replace('  beat:\n    deflect to "the offer"\n', '  beat:\n    phrase own\n  on resuming:\n    deflect to "the offer"\n'),
    }).replace('create the Tavern', 'create the Yard\n  a room\n  north to the Tavern\n\n  A yard.\n\ncreate the Tavern')
      .replace('  A low room.', '  south to the Yard\n\n  A low room.'));
    const status = () => threadStateFor(game.world, game.id('will-kemp'), game.player.id, 'the-deal')!.status;
    const his = async (command: string) => (await play(game, command)).flat().filter((word) => word !== 'cara');
    expect(await his('wait')).toEqual(['own']);
    await his('south');
    game.world.setStateValue(`${CHORD_STATE_PREFIX}will-kemp`, 'bothered');
    expect(await his('north')).toEqual([]);
    expect([kempOf(game).heldLines().length, status()]).toEqual([1, 'parked']);
    expect(await his('ask will about the deal')).toEqual(['offer']);
    expect([kempOf(game).pendingLines, status(), offerRuns(game)]).toEqual([[], 'active', 1]);
  });
});
