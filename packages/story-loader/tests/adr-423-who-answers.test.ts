/**
 * adr-423-who-answers.test.ts — ADR-423 changes 5, 6, 7, 7a, 10 and 35,
 * REAL-PATH: who answers a story's own verb, in what order, and how a clause
 * names who acts and the two things of a command. Real compiler, parser,
 * language layer and engine; no doubles. The cases are those of
 * docs/work/reduced-chord-syntax/paper-test-phase-7.md.
 *
 * Behavior Statement — answering a story's own verb
 *   DOES: asks the action's clauses, its rows, the things named (or the room
 *         when none is), the traits of each and the one who acts; each that
 *         holds does its work and prints its text.
 *   WHEN: a command of a `define action` passes the parser.
 *   BECAUSE: whatever a command names may answer it (R25).
 *   REJECTS WHEN: any of them refuses: nothing is changed by any of them. With
 *                 no answer, the `no answer` line is printed.
 *
 * Public interface: none — a test module. Owner context: `@sharpee/story-loader`.
 */
import { describe, expect, it } from 'vitest';
import { bootTurns } from './helpers/boot-turns';

const STORY = `story
  title: Market
  authors:
    T
  id: market
  story-version: 0.0.1
  use scoring

create the Market
  a room
  north to the Shed

  A market.

  on the player whistling
    phrase gulls-scatter

create the Shed
  a room
  south to the Market

  A shed.

  after anyone entering while the one who acts is a person
    phrase someone-comes

create a cold box
  a thing, singular, roped
  in the Market
  counter ice

  A box.

  on anyone icing while the cold box's ice is at least 60
    refuse box-full

  on the player icing while the cold box's ice is less than 60
    set the cold box's ice to 60
    phrase box-iced

  on the player examining
    phrase tally with n = the cold box's ice

create a crate
  a thing, singular
  in the Market

  A crate.

create an oil cask
  a thing, singular, plain
  in the Market

  A cask.

create a rope
  a thing, singular, crate-lover
  in the Market

  A rope.

create a rain jar
  a thing, singular
  in the Market
  states, reversible: dry, rainy

  A jar.

  on the player touching
    change the rain jar to rainy
    phrase jar-filled

  on the player pouring while the rain jar is dry
    refuse jar-dry

create a beacon
  a thing, singular, scenery
  in the Market
  states: low, brimming

  A beacon.

  on the player pouring the rain jar into the beacon while the beacon is low
    change the beacon to brimming
    phrase beacon-filled

  on the player pouring anything into the beacon while the beacon is brimming
    refuse beacon-full

create a bell
  a thing, singular, scenery
  in the Market

  A bell.

  on the player touching
    change the cold box to loose
    phrase box-untied

  after anyone pushing while the one who acts is in the Market
    phrase bell-swings

create a horn
  a thing, singular, scenery
  in the Market

  A horn.

  after anyone pushing while the one who acts is in the Shed
    phrase horn-honks

create a waiting slip
  a thing, singular
  in the Market
  score corvin-persuaded worth 5

  A slip.

  on the player matching the waiting slip with the jumper lead
    phrase they-match

  on the player matching the jumper lead with the waiting slip
    phrase they-match

create Corvin
  a person
  in the Market

  Corvin.

  after the player showing or giving the waiting slip to Corvin
    phrase corvin-reads
    award corvin-persuaded

create Ozzie
  a person
  in the Market

  Ozzie.

  on the player asking Ozzie for the jumper lead
    refuse ozzie-no-lead

define topics for Ozzie
  about "lead":
    phrase ozzie-on-leads

create a red comet
  a thing, singular, scenery
  in the Market

  A comet, painted on the wall.

create an almanac
  a thing, singular
  in the Market

  An almanac.

  on the player researching the red comet in the almanac
    phrase comet-page

create a tray
  a supporter, singular
  in the Market

  A tray.

  on the player putting anything on the tray
    refuse tray-full

create a ledge
  a supporter, singular, scenery
  in the Market

  A ledge.

create a brass key
  a thing, singular
  in the Market

  A key.

  on the player unlocking
    refuse key-has-no-lock

  after the player unlocking anything with the brass key
    phrase key-bites

create a chest
  a container, singular, openable, lockable with the brass key, scenery
  in the Market
  starts locked

  A chest.

create a jumper lead
  a thing, singular
  in the Market

  A lead.

create Ada
  a person, mender
  in the Market

  Ada.

create Bram
  a person, mender
  in the Market

  Bram.

create a porter
  a person, playable, short-armed
  in the Market

  You.

  on icing while the porter is not in the Market
    refuse too-far-from-ice

  on whistling or pondering while holding the oil cask
    refuse out-of-breath

create Odile
  a person, playable
  in the Market

  Odile.

before the game starts
  change the player to the porter

define trait roped
  roped states: tied, loose

  on the player icing, opening or pushing while it is tied
    refuse roped-down

define trait crate-lover
  on the player matching the crate with it
    phrase suits-crate

define trait plain
  on the player matching anything with it
    refuse poor-match

define trait short-armed
  on taking or pushing while holding the rope
    refuse arms-full

define trait mender
  score well-thanked worth 5

  after the player thanking
    award well-thanked
    phrase mender-nods

define action icing
  grammar
    ice the target
  the target must be reachable
  default responses
    nothing named:
      Ice what?
    no answer:
      There is no icing {the target}.

define action pouring
  grammar
    pour the source
    pour the source into the target
  default responses
    no answer:
      Nothing would come of that.

define action whistling
  grammar
    whistle
  default responses
    nothing named:
      You whistle to yourself.

define action pondering
  grammar
    ponder the subject
  the subject is a topic
  default responses
    no answer:
      You get nowhere with that.
  about "rope":
    phrase rope-thought

define action pinging
  grammar
    ping the target
  default responses
    no answer:
      No ping.

  on the player pinging, once
    phrase pinged

define action matching
  grammar
    match the piece with the other
    compare the left with the right
  default responses
    no answer:
      No match.

define action researching
  grammar
    research the subject in the book
  the subject is a topic
  default responses
    no answer:
      The almanac is silent.

define action thanking
  grammar
    thank the friend

define phrases en-US
  comet-page:
    The almanac has a page on it.
  tray-full:
    The tray is full.
  key-has-no-lock:
    The key has no lock.
  key-bites:
    The key bites your thumb.
  pinged:
    Ping.
  suits-crate:
    The rope suits the crate.
  they-match:
    They match.
  poor-match:
    The cask is a poor match for anything.
  gulls-scatter:
    The gulls scatter.
  box-full:
    The box is full.
  box-iced:
    You pack the box with ice.
  tally:
    Ice {number:n}.
  jar-filled:
    The jar is rainy.
  jar-dry:
    The jar is dry.
  beacon-filled:
    The rain goes into the beacon.
  beacon-full:
    The beacon is full.
  box-untied:
    The rope falls off the box.
  horn-honks:
    The horn honks.
  someone-comes:
    Somebody comes in from the market.
  bell-swings:
    The bell swings.
  corvin-reads:
    Corvin reads the slip.
  ozzie-no-lead:
    Ozzie keeps the lead.
  ozzie-on-leads:
    Ozzie talks about leads.
  too-far-from-ice:
    You are too far from the ice.
  out-of-breath:
    You have no breath for it.
  roped-down:
    The box is roped down.
  arms-full:
    Your arms are full.
  mender-nods:
    A nod.
  rope-thought:
    Rope is long.
`;

/** Play the commands and give the text of each, without the opening and the prompt. */
async function play(...commands: string[]) {
  const booted = await bootTurns(STORY);
  await booted.turnText('wait');
  const texts: string[] = [];
  for (const command of commands) texts.push((await booted.turnText(command)).text.replace(/\n>\s*$/, '').trim());
  return { texts, world: booted.world, booted };
}

describe('who answers a story\'s own verb', () => {
  it('the thing named, in its own block', async () => {
    expect((await play('touch bell', 'ice box', 'x box', 'ice box')).texts).toEqual(['The rope falls off the box.', 'You pack the box with ice.', 'Ice 60.', 'The box is full.']);
  });

  it('a trait\'s refusal stops the thing\'s own clause before it changes anything', async () => {
    expect((await play('ice box', 'x box')).texts).toEqual(['The box is roped down.', 'Ice 0.']);
  });

  it('the one who acts, last: a refusal stops the thing, and holds for that person alone', async () => {
    const away = ['touch bell', 'take box', 'north', 'ice box', 'x box'];
    expect((await play(...away)).texts.slice(3)).toEqual(['You are too far from the ice.', 'Ice 0.']);
    const { booted } = await play(...away);
    booted.world.moveEntity(booted.id('odile'), booted.id('shed'));
    booted.world.moveEntity(booted.id('cold-box'), booted.id('odile'));
    booted.world.changePlayer(booted.id('odile'));
    expect((await booted.turnText('ice box')).text).toContain('You pack the box with ice.');
  });

  it('the room, when nothing is named, before the line for that; and the one who acts can refuse it (fault 89)', async () => {
    expect((await play('whistle', 'north', 'whistle')).texts.filter((_, at) => at !== 1)).toEqual(['The gulls scatter.', 'You whistle to yourself.']);
    expect((await play('take cask', 'whistle', 'north', 'whistle')).texts.filter((_, at) => at % 2 === 1)).toEqual(['You have no breath for it.', 'You have no breath for it.']);
  });

  it('nobody: the `no answer` line, for the one who acts named as the thing too', async () => {
    expect((await play('ice crate', 'ice me')).texts[0]).toBe('There is no icing the crate.');
    expect((await play('ice me')).texts[0]).toMatch(/^There is no icing/);
  });

  it('a topic no row lists does not end the asking', async () => {
    expect((await play('ponder rope', 'ponder string', 'take cask', 'ponder string')).texts.filter((_, at) => at !== 2)).toEqual(['Rope is long.', 'You get nowhere with that.', 'You have no breath for it.']);
  });
});

describe('two things in one clause', () => {
  it('the second thing named answers, and the first is asked before it', async () => {
    const { texts, world, booted } = await play('pour jar into beacon', 'touch jar', 'pour jar into beacon', 'pour jar into beacon', 'pour cask into beacon');
    expect(texts).toEqual(['The jar is dry.', 'The jar is rainy.', 'The rain goes into the beacon.', 'The beacon is full.', 'The beacon is full.']);
    expect(world.getStateValue(`chord.state.${booted.id('beacon')}`)).toBe('brimming');
  });

  it('a clause that names one thing is not about that thing as the second (fault 240)', async () => {
    const { texts } = await play('pour cask into jar', 'pour jar');
    expect(texts).toEqual(['Nothing would come of that.', 'The jar is dry.']);
  });

  it('the same for a tool of the platform\'s: the key answers only where the head names both', async () => {
    const { texts } = await play('take brass key', 'unlock chest with brass key', 'unlock brass key');
    expect(texts[1]).toContain('The key bites your thumb.');
    expect(texts[1]).not.toContain('The key has no lock.');
    expect(texts[2]).toContain('The key has no lock.');
  });

  it('works either way round when each block has its clause (faults 32 and 207)', async () => {
    const { texts } = await play('match slip with lead', 'match lead with slip', 'match slip with crate');
    expect(texts).toEqual(['They match.', 'They match.', 'No match.']);
  });

  it('a trait\'s clause answers for its carrier in the second place', async () => {
    expect((await play('match crate with cask', 'match cask with crate')).texts).toEqual(['The cask is a poor match for anything.', 'No match.']);
  });

  it('a trait\'s clause reads the other thing it names (fault 13)', async () => {
    expect((await play('match crate with rope', 'match slip with rope')).texts).toEqual(['The rope suits the crate.', 'No match.']);
  });

  it('is for the thing in its place: the beacon poured into something is not its clause', async () => {
    expect((await play('touch jar', 'pour jar into beacon', 'pour beacon into crate')).texts[2]).toBe('Nothing would come of that.');
  });

  it('one clause answers two of the platform\'s acts, and pays a score another thing owns (fault 95)', async () => {
    const { texts, world } = await play('take slip', 'show slip to corvin', 'give slip to corvin');
    expect(texts[1]).toContain('Corvin reads the slip.');
    expect(texts[2]).toContain('Corvin reads the slip.');
    expect(world.getScore()).toBe(5);
  });

  it('names the one person it is about: another gets the platform\'s answer (faults 183 and 209)', async () => {
    const { texts, world } = await play('take slip', 'show slip to ozzie', 'ask corvin for lead');
    expect(texts[1]).not.toContain('Corvin reads the slip.');
    expect(texts[2]).toContain('Corvin');
    expect(texts[2]).not.toContain('Ozzie keeps the lead.');
    expect(world.getScore()).toBe(0);
  });

  it('on a platform verb, is for the thing in its place too', async () => {
    const { texts } = await play('take slip', 'put slip on tray', 'take tray', 'put tray on ledge');
    expect(texts[1]).toBe('The tray is full.');
    expect(texts[3]).not.toContain('The tray is full.');
  });

  it('answers whichever of its grammar lines the player types', async () => {
    expect((await play('compare slip with lead')).texts).toEqual(['They match.']);
  });

  it('matches a thing named in a topic slot by what it is', async () => {
    const { texts } = await play('research red comet in almanac', 'research crate in almanac');
    expect(texts).toEqual(['The almanac has a page on it.', 'The almanac is silent.']);
  });

  it('asking for a thing is not asking about it', async () => {
    const { texts } = await play('ask ozzie for lead', 'ask ozzie about lead');
    expect(texts).toEqual(['Ozzie keeps the lead.', 'Ozzie talks about leads.']);
  });
});

describe('who acts', () => {
  it('`anyone` who arrives is known to the room\'s clause', async () => {
    expect((await play('north')).texts[0]).toContain('Somebody comes in from the market.');
  });

  it('a trait\'s clause that names nobody is asked of the one who carries it (fault 149)', async () => {
    expect((await play('take rope', 'take crate', 'push bell')).texts.slice(1)).toEqual(['Your arms are full.', 'Your arms are full.']);
  });

  it('`anyone` is whoever acts, and `the one who acts` is that person in the `while`', async () => {
    expect((await play('push bell')).texts[0]).toContain('The bell swings.');
    const { texts } = await play('push horn');
    expect(texts[0]).not.toContain('The horn honks.');
  });
});

describe('a list given to a story\'s verb', () => {
  it('asks each thing in turn, and one refusal leaves the others', async () => {
    const { texts } = await play('ice box and crate', 'touch bell', 'ice crate and box', 'x box');
    expect(texts[0].split(/\n+/)).toEqual(['The cold box:', 'The box is roped down.', 'The crate:', 'There is no icing the crate.']);
    expect(texts[2].split(/\n+/)).toEqual(['The crate:', 'There is no icing the crate.', 'The cold box:', 'You pack the box with ice.']);
    expect(texts[3]).toBe('Ice 60.');
  });

  it('reads the second thing for each, and uses up a `, once` at the first', async () => {
    const { texts } = await play('pour crate and cask into beacon', 'ping crate and cask');
    expect(texts[0].split(/\n+/)).toEqual(['The crate:', 'Nothing would come of that.', 'The oil cask:', 'Nothing would come of that.']);
    expect(texts[1].split(/\n+/)).toEqual(['The crate:', 'Ping.', 'The oil cask:', 'No ping.']);
  });

  it('ALL asks nobody and gets the `no answer` line (issue 1110)', async () => {
    const { texts } = await play('touch bell', 'ice all', 'x box', 'pour all');
    expect(texts[2]).toBe('Ice 0.');
    expect(texts[3]).toBe('Nothing would come of that.');
  });
});

describe('a character who acts', () => {
  it('`anyone` fits a character, and a clause about the player does not', async () => {
    const { booted } = await play('touch bell');
    const actAs = (who: string) => booted.engine.executeAsActor(booted.id(who), 'chord.action.icing', { directObject: booted.world.getEntity(booted.id('cold-box'))! });
    actAs('odile');
    expect((await booted.turnText('x box')).text).toContain('Ice 0.');
    await booted.turnText('ice box');
    const refused = actAs('odile');
    expect(JSON.stringify(refused)).toContain('box-full');
  });
});

describe('scores', () => {
  it('a trait\'s score is one for each that carries it, and is in the maximum for each (fault 57)', async () => {
    const { world } = await play('thank ada', 'thank ada', 'thank bram');
    expect(world.getMaxScore()).toBe(15);
    expect(world.getScore()).toBe(10);
  });
});
