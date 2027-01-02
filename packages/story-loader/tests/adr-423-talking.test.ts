/**
 * adr-423-talking.test.ts — talking in the reduced syntax (ADR-423 changes 23
 * to 29), played through a real engine: who answers a question, when a question
 * is asked, and when a beat waits. Faults 21, 27, 119, 123, 141, 157 and 184.
 */
import { threadStateFor } from '@sharpee/character';
import { sceneWith } from '@sharpee/world-model';
import { describe, expect, it } from 'vitest';
import { bootTurns, type BootedTurns } from './helpers/boot-turns';

const phrase = (key: string, text: string) => `define phrase ${key}\n  ${text}\n\n`;

/** A lobby, with what is given for Ozzie's block and for the rest of the file. */
const lobby = (ozzie: string, rest = '', lines = '') => `story
  title: T
  authors:
    T
  id: t
  story-version: 0.0.1

${lines}create the Lobby
  a room
  north to the Yard

  A lobby.

create the Yard
  a room
  south to the Lobby

  A yard.

create Alex
  a person
  playable
  in the Lobby
  carries the sandwich

  Me.

before the game starts
  change the player to Alex

create the lift
  a thing, singular
  in the Lobby
  states, reversible: waiting, moving

  A lift.

  on the player pushing the lift
    change the lift to moving
    phrase lift-goes

create a sandwich
  a thing, singular

  Cheese.

create Ozzie
  a person
  in the Lobby
  states, reversible: awake, asleep

  A man.

  on the player touching Ozzie
    change Ozzie to asleep when Ozzie is awake
    phrase ozzie-nods

${ozzie}
${rest}
${phrase('lift-goes', 'Off it goes.')}${phrase('ozzie-nods', 'His chin drops.')}${phrase('one', 'Line one.')}${phrase('two', 'Line two.')}${phrase('three', 'Line three.')}${phrase('four', 'Line four.')}${phrase('grunts', 'Ozzie grunts.')}${phrase('later', 'Afterwards.')}${phrase('asks-it', 'Which floor?')}`;

const play = (ozzie: string, rest = '') => bootTurns(lobby(ozzie, rest));
const say = async (game: BootedTurns, command: string) => (await game.turnText(command)).text;
const openQuestion = (game: BootedTurns) => sceneWith(game.world, game.id('ozzie'))?.openExchange?.exchangeId;

const WHICH_FLOOR = `define exchange which-floor for Ozzie
  answer "ground", "g" while the lift is waiting:
    phrase two
  answer "ground", "g" while the lift is moving:
    phrase three

`;
const TOPICS = `define topics for Ozzie
  about "the lift":
    phrase one

`;

describe('a clause about every question (change 29)', () => {
  const ASLEEP = '  on the player asking or telling Ozzie about anything while Ozzie is asleep\n    phrase grunts\n';
  const TALE = 'define conversation old-days for Ozzie, passive\n  about "the old days"\n  beat:\n    phrase two\n  beat:\n    phrase three\n  conclusion:\n    phrase four\n\n';

  it('is asked before the topics while it holds, for ASK and for TELL', async () => {
    const game = await play(ASLEEP, TOPICS);
    expect(await say(game, 'ask ozzie about the lift')).toContain('Line one.');
    await say(game, 'touch ozzie');
    for (const act of ['ask', 'tell']) {
      const text = await say(game, `${act} ozzie about the lift`);
      expect(text).toContain('Ozzie grunts.');
      expect(text).not.toContain('Line one.');
    }
  });

  it('is asked before a tale\'s subject, which does not move on', async () => {
    const game = await play(ASLEEP, TALE);
    await say(game, 'touch ozzie');
    expect(await say(game, 'ask ozzie about the old days')).toContain('Ozzie grunts.');
    const awake = await play(ASLEEP, TALE);
    expect(await say(awake, 'ask ozzie about the old days')).toContain('Line two.');
  });

  it('comes after the answer to a question the person has open', async () => {
    const game = await play(ASLEEP + '\n  after the player giving the sandwich to Ozzie\n    phrase asks-it\n    Ozzie asks which-floor\n', WHICH_FLOOR);
    await say(game, 'touch ozzie');
    await say(game, 'give sandwich to ozzie');
    expect(openQuestion(game)).toBe('ozzie.which-floor');
    expect(await say(game, 'tell ozzie about ground')).toContain('Line two.');
  });

  it('stays the one that answers when it makes its own `while` false', async () => {
    const game = await play('  on the player asking Ozzie about anything while Ozzie is asleep\n    change Ozzie to awake\n    phrase grunts\n', TOPICS);
    await say(game, 'touch ozzie');
    const text = await say(game, 'ask ozzie about the lift');
    expect(text).toContain('Ozzie grunts.');
    expect(text).not.toContain('Line one.');
    expect(await say(game, 'ask ozzie about the lift')).toContain('Line one.');
  });

  it('with `after`, runs after a topic, the stock line, and a beat (fault 27), and not after an answer', async () => {
    const game = await play('  after the player asking Ozzie about anything\n    phrase later\n\n  after the player giving the sandwich to Ozzie\n    Ozzie asks which-floor\n', TOPICS + TALE + WHICH_FLOOR);
    for (const [about, line] of [['the lift', 'Line one.'], ['the weather', 'about the weather'], ['the old days', 'Line two.']]) {
      const text = await say(game, `ask ozzie about ${about}`);
      expect(text.indexOf(line)).toBeGreaterThanOrEqual(0);
      expect(text.indexOf('Afterwards.')).toBeGreaterThan(text.indexOf(line));
    }
    await say(game, 'give sandwich to ozzie');
    const answer = await say(game, 'ask ozzie about ground');
    expect(answer).toContain('Line two.');
    expect(answer).not.toContain('Afterwards.');
  });

  it('works in a trait, ahead of the topics of whoever has it', async () => {
    const source = lobby('', TOPICS).replace('create Ozzie\n  a person\n', 'create Ozzie\n  a person, sleeper\n')
      .replace('create the Lobby', 'define trait sleeper\n  on the player asking it about anything while it is asleep\n    phrase grunts\n\ncreate the Lobby');
    const game = await bootTurns(source);
    expect(await say(game, 'ask ozzie about the lift')).toContain('Line one.');
    await say(game, 'touch ozzie');
    const text = await say(game, 'ask ozzie about the lift');
    expect(text).toContain('Ozzie grunts.');
    expect(text).not.toContain('Line one.');
  });
});

describe('when no topic covers it (change 27)', () => {
  it('ASK names the subject: a thing with its article, the player\'s own words otherwise', async () => {
    const game = await play('');
    expect(await say(game, 'ask ozzie about the weather')).toContain('Ozzie says, "I don\'t know anything about the weather."');
    expect(await say(game, 'ask ozzie about casimir')).toContain('about casimir."');
    expect(await say(game, 'ask ozzie about lift')).toContain('about the lift."');
    expect(await say(game, 'tell ozzie about the weather')).toContain("doesn't seem interested");
  });

  it('a person\'s own line answers ASK and TELL (fault 119), and a topic keeps it unsaid', async () => {
    const game = await play('  default responses\n    no answer:\n      Couldn\'t say.\n', TOPICS);
    for (const act of ['ask', 'tell']) {
      const text = await say(game, `${act} ozzie about the weather`);
      expect(text).toContain("Couldn't say.");
      expect(text).not.toMatch(/know anything|seem interested/);
    }
    expect(await say(game, 'ask ozzie about the lift')).not.toContain("Couldn't say.");
  });

  it('may do what a row does: say each line that applies, change and ask', async () => {
    const game = await play('  default responses\n    no answer:\n      phrase one\n      phrase two when the lift is waiting\n      phrase three when the lift is moving\n      first time\n        phrase four\n      change Ozzie to asleep when Ozzie is awake\n      Ozzie asks which-floor\n', WHICH_FLOOR);
    const text = await say(game, 'ask ozzie about the weather');
    expect(text).toContain('Line one.');
    expect(text).toContain('Line two.');
    expect(text).toContain('Line four.');
    expect(text).not.toContain('Line three.');
    expect(openQuestion(game)).toBe('ozzie.which-floor');
    expect(game.world.getStateValue('chord.state.ozzie')).toBe('asleep');
    expect(await say(game, 'ask ozzie about the weather')).not.toContain('Line four.');
  });

  it('on a first meeting the greeting is said, and then the line (fault 123)', async () => {
    const GREETS = 'define greetings for Ozzie\n  first time:\n    phrase one\n\n';
    for (const [lines, answer] of [['', 'about the weather'], ['  default responses\n    no answer:\n      phrase two\n', 'Line two.']]) {
      const game = await play(lines, GREETS + TOPICS);
      const text = await say(game, 'ask ozzie about the weather');
      expect(text.indexOf('Line one.')).toBeGreaterThanOrEqual(0);
      expect(text.indexOf(answer)).toBeGreaterThan(text.indexOf('Line one.'));
    }
    const met = await play('', GREETS + TOPICS.replace('phrase one', 'phrase three'));
    expect(await say(met, 'ask ozzie about the lift')).not.toContain('Line one.');
  });
});

describe('told and asked (change 25)', () => {
  it('give two answers on one subject, and `about` gives one to both', async () => {
    const game = await play('', 'define topics for Ozzie\n  told about "the fire":\n    phrase one\n  asked about "the fire":\n    phrase two\n  about "the lift":\n    phrase three\n  told about "rain":\n    phrase four\n\n');
    expect(await say(game, 'tell ozzie about the fire')).toContain('Line one.');
    expect(await say(game, 'ask ozzie about the fire')).toContain('Line two.');
    expect(await say(game, 'tell ozzie about the lift')).toContain('Line three.');
    expect(await say(game, 'ask ozzie about rain')).toContain('know anything about rain');
  });
});

describe('answers and greetings with a `while` (change 28)', () => {
  const ASKED = '  after the player giving the sandwich to Ozzie\n    Ozzie asks which-floor\n';

  it('the first answer that holds is the one', async () => {
    const waiting = await play(ASKED, WHICH_FLOOR);
    await say(waiting, 'give sandwich to ozzie');
    expect(await say(waiting, 'say ground')).toContain('Line two.');
    const moving = await play(ASKED, WHICH_FLOOR);
    await say(moving, 'push lift');
    await say(moving, 'give sandwich to ozzie');
    expect(await say(moving, 'answer g')).toContain('Line three.');
  });

  it('with none that holds the question stays open and the words are an ordinary question', async () => {
    const game = await play(ASKED, 'define exchange which-floor for Ozzie\n  answer "ground" while the lift is moving:\n    phrase two\n\ndefine topics for Ozzie\n  about "ground":\n    phrase one\n\n');
    await say(game, 'give sandwich to ozzie');
    expect(await say(game, 'ask ozzie about ground')).toContain('Line one.');
    expect(openQuestion(game)).toBe('ozzie.which-floor');
    await say(game, 'push lift');
    expect(await say(game, 'ask ozzie about ground')).toContain('Line two.');
    expect(openQuestion(game)).toBeUndefined();
  });

  it('the first greeting of a kind that holds is said', async () => {
    const GREETS = 'define greetings for Ozzie\n  first time while the lift is moving:\n    phrase one\n  first time while the lift is waiting:\n    phrase two\n\n';
    expect(await say(await play('', GREETS), 'talk to ozzie')).toContain('Line two.');
    const moving = await play('', GREETS);
    await say(moving, 'push lift');
    expect(await say(moving, 'talk to ozzie')).toContain('Line one.');
  });
});

describe('a question asked when it matters (change 23)', () => {
  it('from a clause starts a conversation with the player, when its `when` holds', async () => {
    const GIVEN = '  after the player giving the sandwich to Ozzie\n    phrase asks-it\n    Ozzie asks which-floor when the lift is waiting\n';
    const game = await play(GIVEN, WHICH_FLOOR);
    expect(await say(game, 'give sandwich to ozzie')).toContain('Which floor?');
    expect(openQuestion(game)).toBe('ozzie.which-floor');
    const moving = await play(GIVEN, WHICH_FLOOR);
    await say(moving, 'push lift');
    await say(moving, 'give sandwich to ozzie');
    expect(sceneWith(moving.world, moving.id('ozzie'))).toBeUndefined();
  });

  it('asks nothing of a player who is somewhere else', async () => {
    const TURNS = '  on every turn while the lift is moving\n    Ozzie asks which-floor\n';
    const game = await play(TURNS, WHICH_FLOOR);
    await say(game, 'north');
    game.world.setStateValue('chord.state.lift', 'moving');
    await say(game, 'wait');
    expect(sceneWith(game.world, game.id('ozzie'))).toBeUndefined();
    await say(game, 'south');
    expect(openQuestion(game)).toBe('ozzie.which-floor');
  });

  it('ends a talk the player has with somebody else', async () => {
    const game = await play('  after the player giving the sandwich to Ozzie\n    Ozzie asks which-floor\n', WHICH_FLOOR + 'create Bea\n  a person\n  in the Lobby\n  mood calm\n\n  B.\n\ndefine topics for Bea\n  about "rain":\n    phrase four\n\n');
    await say(game, 'ask bea about rain');
    expect(sceneWith(game.world, game.id('bea'))).toBeDefined();
    await say(game, 'give sandwich to ozzie');
    expect(sceneWith(game.world, game.id('bea'))).toBeUndefined();
    expect(openQuestion(game)).toBe('ozzie.which-floor');
  });

  it('works inside `first time` and `select`, in a row, a greeting, an answer and a beat (fault 21)', async () => {
    const ONCE = '    first time\n      Ozzie asks which-floor\n';
    const PICKED = '    select cycling\n      Ozzie asks which-floor\n    or\n      phrase four\n';
    const row = await play('', WHICH_FLOOR + `define topics for Ozzie\n  about "the lift":\n    phrase one\n${ONCE}\n`);
    await say(row, 'ask ozzie about the lift');
    expect(openQuestion(row)).toBe('ozzie.which-floor');
    await say(row, 'say ground');
    await say(row, 'ask ozzie about the lift');
    expect(openQuestion(row)).toBeUndefined();

    const greeting = await play('', WHICH_FLOOR + `define greetings for Ozzie\n  first time:\n    phrase one\n${PICKED}\n`);
    await say(greeting, 'talk to ozzie');
    expect(openQuestion(greeting)).toBe('ozzie.which-floor');

    const beat = await play('', WHICH_FLOOR + `define conversation old-days for Ozzie, passive\n  about "old days"\n  beat:\n    phrase one\n${ONCE}  conclusion:\n    phrase two\n\n`);
    await say(beat, 'ask ozzie about old days');
    expect(openQuestion(beat)).toBe('ozzie.which-floor');
  });
});

describe('a beat that waits (change 24, faults 157 and 184)', () => {
  const TALE = 'define conversation old-days for Ozzie, passive\n  about "the old days"\n  beat:\n    phrase one\n  beat, when asked:\n    phrase two\n  beat, when asked:\n    phrase three\n  conclusion:\n    phrase four\n\n';

  it.each(['go on', 'talk to ozzie', 'ask ozzie about the old days'])('is not brought by WAIT, and is by %s', async (command) => {
    const game = await play('', TALE);
    expect(await say(game, 'ask ozzie about the old days')).toContain('Line one.');
    for (let turn = 0; turn < 2; turn++) expect(await say(game, 'wait')).not.toMatch(/Line/);
    expect(await say(game, command)).toContain('Line two.');
    expect(await say(game, 'wait')).not.toMatch(/Line/);
  });

  it('is followed by the conclusion by itself', async () => {
    const game = await play('', TALE);
    await say(game, 'ask ozzie about the old days');
    await say(game, 'go on');
    expect(await say(game, 'go on')).toContain('Line three.');
    expect(await say(game, 'wait')).toContain('Line four.');
  });

  it('a plain beat still comes on the person\'s own turn', async () => {
    const game = await play('', TALE.replace('  beat, when asked:\n    phrase two', '  beat:\n    phrase two'));
    await say(game, 'ask ozzie about the old days');
    expect(await say(game, 'wait')).toContain('Line two.');
  });
});

describe('a creature (fault 141)', () => {
  it('says the stock line, unless its block says otherwise', async () => {
    const DOG = (lines: string) => `create a dog\n  a person\n  pronouns it\n  in the Lobby\n\n  A dog.\n\n${lines}\n`;
    expect(await say(await play('', DOG('')), 'ask dog about the weather')).toMatch(/dog says, "I don't know anything about the weather\."/);
    expect(await say(await play('', DOG('  default responses\n    no answer:\n      Woof.\n')), 'ask dog about the weather')).toContain('Woof.');
  });
});

describe('someone with a conversation and no line about their character', () => {
  it('can be talked with: a greeting and a question need no `mood`', async () => {
    const game = await play('', WHICH_FLOOR + 'define greetings for Ozzie\n  first time:\n    phrase one\n    Ozzie asks which-floor\n\n');
    expect(await say(game, 'talk to ozzie')).toContain('Line one.');
    expect(openQuestion(game)).toBe('ozzie.which-floor');
  });
});

describe('what answers is decided before anything changes', () => {
  const stateOf = (game: BootedTurns, id: string) => game.world.getStateValue(`chord.state.${id}`);
  const beatOf = (game: BootedTurns) => threadStateFor(game.world, game.id('ozzie'), game.id('alex'), 'old-days')?.beatCursor;
  const ASKS = '  after the player giving the sandwich to Ozzie\n    Ozzie asks which-floor\n';
  const ONLY_MOVING = 'define exchange which-floor for Ozzie\n  answer "ground" while the lift is moving:\n    change Ozzie to asleep\n    phrase two\n\n';
  const TALE = (first: string) => `define conversation old-days for Ozzie, passive\n  about "the old days"\n${first}  beat:\n    phrase three\n  conclusion:\n    phrase four\n\n`;
  const BY_STATE = 'define greetings for Ozzie\n  first time while Ozzie is awake:\n    phrase one\n  first time while Ozzie is asleep:\n    phrase two\n\n';

  it.each([
    ['a topic', '', 'define topics for Ozzie\n  about "ground":\n    change the lift to moving\n    phrase one\n\n'],
    ['a clause about every question', '\n  on the player asking Ozzie about anything\n    change the lift to moving\n    phrase one\n', ''],
  ])('%s that makes an answer hold does not answer the open question too', async (_name, clause, topics) => {
    const game = await play(ASKS + clause, ONLY_MOVING + topics);
    await say(game, 'give sandwich to ozzie');
    expect(await say(game, 'ask ozzie about ground')).toContain('Line one.');
    expect(stateOf(game, 'lift')).toBe('moving');
    expect(stateOf(game, 'ozzie')).not.toBe('asleep');
    expect(openQuestion(game)).toBe('ozzie.which-floor');
  });

  it('what an `after` clause changes is not read by the beat or the greeting it comes after', async () => {
    const MOVES = '  after the player asking Ozzie about anything\n    change the lift to moving\n    change Ozzie to asleep when Ozzie is awake\n';
    const gated = await play(MOVES, TALE('  beat, when the lift is waiting:\n    phrase one when Ozzie is awake\n    phrase two when Ozzie is asleep\n'));
    const text = await say(gated, 'ask ozzie about the old days');
    expect(text).toContain('Line one.');
    expect(text).not.toContain('Line two.');
    expect([stateOf(gated, 'lift'), stateOf(gated, 'ozzie'), beatOf(gated)]).toEqual(['moving', 'asleep', 1]);
    const greeted = await play(MOVES, BY_STATE);
    expect(await say(greeted, 'ask ozzie about rain')).toContain('Line one.');
    expect(stateOf(greeted, 'ozzie')).toBe('asleep');
  });

  it('what `no answer:` changes is not read by the greeting, and spends no beat', async () => {
    const greeted = await play('  default responses\n    no answer:\n      change Ozzie to asleep\n      phrase three\n', BY_STATE);
    const text = await say(greeted, 'ask ozzie about rain');
    expect(text.indexOf('Line one.')).toBeGreaterThanOrEqual(0);
    expect(text.indexOf('Line three.')).toBeGreaterThan(text.indexOf('Line one.'));
    expect(text).not.toContain('Line two.');
    expect(stateOf(greeted, 'ozzie')).toBe('asleep');
    for (const [lines, topics] of [
      ['  default responses\n    no answer:\n      change the lift to moving\n      phrase two\n', ''],
      ['', 'define topics for Ozzie\n  about "the old days":\n    change the lift to moving\n    phrase two\n\n'],
    ]) {
      const game = await play(lines, topics + TALE('  beat, when the lift is moving:\n    phrase one\n'));
      expect(await say(game, 'ask ozzie about the old days')).toContain('Line two.');
      expect(beatOf(game)).toBeUndefined();
      expect(await say(game, 'ask ozzie about the old days')).toContain('Line one.');
      expect(beatOf(game)).toBe(1);
    }
  });

  it('a tale stays where it is while a clause answers every question', async () => {
    const game = await play('  on the player asking Ozzie about anything while Ozzie is asleep\n    phrase grunts\n', TALE('').replace('  beat:', '  beat, when asked:\n    phrase one\n  beat, when asked:'));
    await say(game, 'ask ozzie about the old days');
    await say(game, 'touch ozzie');
    await say(game, 'ask ozzie about the old days');
    expect(beatOf(game)).toBe(1);
  });

  it('`asked once` under `no answer:` is about the subject the player named', async () => {
    const game = await play('  default responses\n    no answer:\n      phrase one when asked once\n      phrase two when asked again\n', TOPICS.replace('phrase one', 'phrase three') + BY_STATE.replace(/phrase (one|two)/g, 'phrase four'));
    expect(await say(game, 'ask ozzie about rain')).toContain('Line one.');
    expect(await say(game, 'ask ozzie about rain')).toContain('Line two.');
    expect(await say(game, 'ask ozzie about snow')).toContain('Line one.');
  });

  it('a person\'s own clause on asking runs when they ask, whatever topics they have', async () => {
    const source = lobby('', TOPICS + 'define topics for Alex\n  about "the lift":\n    phrase four\n\n').replace('  Me.\n', '  Me.\n\n  on asking\n    change the lift to moving\n\n  default responses\n    no answer:\n      phrase three\n');
    const game = await bootTurns(source);
    const text = await say(game, 'ask ozzie about the lift');
    expect(text).toContain('Line one.');
    expect(text).not.toMatch(/Line (three|four)/);
    expect(stateOf(game, 'lift')).toBe('moving');
  });

  it('of two questions in one body the last stays open, on either one\'s turn', async () => {
    const TWO = '    Ozzie asks other\n    Ozzie asks which-floor\n';
    const OTHER = WHICH_FLOOR + 'define exchange other for Ozzie\n  answer "x":\n    phrase one\n\n';
    const greeting = await play('', OTHER + `define greetings for Ozzie\n  first time:\n    phrase one\n${TWO}\n`);
    await say(greeting, 'talk to ozzie');
    expect(openQuestion(greeting)).toBe('ozzie.which-floor');
    const own = await play('', OTHER + `define conversation old-days for Ozzie, passive\n  about "the old days"\n  beat:\n    phrase one\n  beat:\n    phrase two\n${TWO}  conclusion:\n    phrase four\n\n`);
    await say(own, 'ask ozzie about the old days');
    expect(await say(own, 'wait')).toContain('Line two.');
    expect(openQuestion(own)).toBe('ozzie.which-floor');
  });
});

describe('the rest of what `no answer:` and a question may do', () => {
  it('`no answer:` moves somebody, and deflects to a topic', async () => {
    const gone = await play('  default responses\n    no answer:\n      phrase two\n      move Ozzie to the Yard\n');
    expect(await say(gone, 'ask ozzie about rain')).toContain('Line two.');
    expect(gone.world.getLocation(gone.id('ozzie'))).toBe(gone.id('yard'));
    const steers = await play('  default responses\n    no answer:\n      deflect to "the lift"\n', TOPICS);
    expect(await say(steers, 'ask ozzie about rain')).toContain('Line one.');
  });

  it('UNDO takes back a question and what the clause that asked it did', async () => {
    const game = await play('  after the player giving the sandwich to Ozzie\n    change the lift to moving\n    Ozzie asks which-floor\n', WHICH_FLOOR);
    await say(game, 'wait');
    await say(game, 'give sandwich to ozzie');
    expect(openQuestion(game)).toBe('ozzie.which-floor');
    await say(game, 'undo');
    expect(openQuestion(game)).toBeUndefined();
    expect(game.world.getStateValue('chord.state.lift')).not.toBe('moving');
  });
});
