/**
 * dispatch-slot-names.test.ts — a Chord action binds every entity slot by
 * the name it filled in the matched rule (parser review C1), through the
 * REAL engine. The parser names each noun phrase's slot (`INounPhrase.slot`)
 * and dispatch binds the direct and the indirect object by it, so a phrase
 * reading both nouns renders both, and a command that leaves out the second
 * noun missing. The noun the action consults is the one its seat table
 * seats direct (ADR-383 D6), so a two-pattern action naming its nouns in
 * opposite orders consults the same one on both lines (parser review C2).
 * Assertions read the turn's rendered text.
 */
import { describe, expect, it } from 'vitest';
import { bootTurns } from './helpers/boot-turns';

const STORY = `story
  title: Pegs
  authors:
    T
  id: pegs
  story-version: 0.0.1

create the Hall
  a room

  A hall.

create a coat
  a thing, singular
  in the Hall

  A coat.

create a peg
  a thing, singular, scenery
  in the Hall

  A peg.

create Bob
  a person, bob-like
  in the Hall

  Bob.

create a coin
  a thing, singular, coin-like
  in the Hall

  A coin.

create Alex
  a person
  playable
  starts in the Hall

  You.

define trait coin-like
  on the player presenting
    phrase coin-consulted

define trait bob-like
  on the player presenting
    phrase bob-consulted

define phrase coin-consulted
  The coin is consulted.

define phrase bob-consulted
  Bob is consulted.

before the game starts
  change the player to Alex

remove from action putting
  hang the item on the hook

remove from action giving
  offer the item to the recipient

remove from action waving
  wave

define action hanging
  grammar
    hang the item on the hook
  default responses
    nothing named:
      Hang up what?
  phrase hung

  phrases en-US
    hung:
      You hang {the item} on {the hook}.

define action presenting
  grammar
    offer the gift to the friend
    present the friend with the gift
  phrase presented

  phrases en-US
    presented:
      You give {the gift} to {the friend}.

extend action presenting
  grammar
    hand the friend the thing

define action zapping
  grammar
    Zap the target
  phrase zapped

  phrases en-US
    zapped:
      You zap {the target}.

define action waving
  grammar
    wave
  phrase waved with who = Bob

  phrases en-US
    waved:
      You wave to {the who}.
`;

describe('every entity slot binds by its name at dispatch', () => {
  it('`hang coat on peg` renders both nouns', async () => {
    const b = await bootTurns(STORY);
    const turn = await b.turnText('hang coat on peg');
    expect(turn.text).toContain('You hang the coat on the peg.');
    expect(turn.text).not.toContain('not bound');
  });

  it('`nothing named` is about the first noun: a missing second keeps the platform`s question', async () => {
    const b = await bootTurns(STORY);
    const turn = await b.turnText('hang coat');
    expect(turn.text).toContain('Hang it where?');
    expect(turn.text).not.toContain('Hang up what?');
    expect(turn.text).not.toContain('You hang');
  });

  it.each(['offer coin to Bob', 'present Bob with coin'])(
    '`%s` consults the gift, whichever line named it first',
    async (command) => {
      const b = await bootTurns(STORY);
      const turn = await b.turnText(command);
      expect(turn.text).toContain('The coin is consulted.');
      expect(turn.text).not.toContain('Bob is consulted.');
    },
  );

  it.each(['offer coin to Bob', 'present Bob with coin'])(
    '`%s` names each noun by its slot, whichever seat it filled',
    async (command) => {
      const b = await bootTurns(STORY.replace('a thing, singular, coin-like', 'a thing, singular').replace('a person, proper, bob-like', 'a person, proper'));
      const turn = await b.turnText(command);
      expect(turn.text).toContain('You give the coin to Bob.');
    },
  );

  it('an extension line`s new name binds under the names its seat holds: `hand Bob coin`', async () => {
    const b = await bootTurns(STORY.replace('a thing, singular, coin-like', 'a thing, singular').replace('a person, proper, bob-like', 'a person, proper'));
    const turn = await b.turnText('hand Bob coin');
    expect(turn.text).toContain('You give the coin to Bob.');
  });

  it('a pattern written `Zap the target` matches typed `zap coat` (parser review B3)', async () => {
    const b = await bootTurns(STORY);
    const turn = await b.turnText('zap coat');
    expect(turn.text).toContain('You zap the coat.');
  });

  it('a `with` binding of a proper-named entity renders with no article', async () => {
    const b = await bootTurns(STORY);
    const turn = await b.turnText('wave');
    expect(turn.text).toContain('You wave to Bob.');
    expect(turn.text).not.toContain('the Bob');
  });
});
