/**
 * adr-423-seeing.test.ts — ADR-423 D12 in play: a feeling with a `while`,
 * `after seeing <person> <act>`, and `makes them <feeling> <target>`.
 * REAL-PATH: real compiler, parser, language layer, perception service and
 * engine, real save, restore and undo; no doubles.
 *
 * Behavior Statement — what a person feels now
 *   DOES: puts together what a line or a `make` gave, what a line with a
 *         `while` gives as it is asked, and what an influence gives while it is
 *         on them; the stronger of two like feelings counts.
 *   BECAUSE: a feeling lasts as long as what gives it.
 *   REJECTS WHEN: the condition is false, the influence is not on them or they
 *         resist it: they do not have it. `make … stop` ends only the first kind.
 *
 * Behavior Statement — `after seeing <person> <act>`
 *   DOES: runs its body once for each such act its owner perceived, and counts
 *         the answer.
 *   WHEN: the same turn for what a command does, the next for what somebody
 *         does on their own turn.
 *   REJECTS WHEN: the act was refused, was the owner's own, was another act or
 *         was done to another thing, or the owner could not see who did it.
 *
 * Public interface: none — a test module. Owner context: `@sharpee/story-loader`.
 */
import type { ISaveData, ISemanticEvent } from '@sharpee/core';
import { CharacterModelTrait, FeelingBehavior, type FeelingWord, HealthTrait } from '@sharpee/world-model';
import { describe, expect, it, vi } from 'vitest';
import { bootTurns, eventsOfType, type BootedTurns } from './helpers/boot-turns';

interface Parts { ann?: string; bea?: string; spoon?: string; dial?: string; more?: string; alex?: string; phrases?: string; hall?: string }

/** A hall with a yard north of it. Ann and Bea stand in the hall with a lamp, a spoon, a cup, a box and a dial; Cal is in the yard. */
const story = ({ ann = '', bea = '', spoon = '', dial = '', more = '', alex = '', phrases = '', hall = '' }: Parts) => `story
  title: Hall
  authors:
    T
  id: hall
  story-version: 0.0.1

create the Hall
  a room${hall}
  north to the Yard

  A hall.

create the Yard
  a room
  south to the Hall

  A yard.

create Ann
  a person
  in the Hall
${ann}

create Bea
  a person
  in the Hall
  mood calm
  states, reversible: idle, busy
${bea}

create Cal
  a person
  in the Yard
  mood calm

create the lamp
  a thing, singular, light-source, switchable
  in the Hall

create the spoon
  a thing, singular
  in the Hall
${spoon}

create the cup
  a thing, singular
  in the Hall

create the box
  a container, singular
  in the Hall

create the coin
  a thing, singular
  in the box

create the dial
  a thing, singular, scenery
  in the Hall
  states, reversible: low, high

  on the player touching while the dial is low
    change the dial to high
    phrase done

  on the player touching while the dial is high
    change the dial to low
    phrase done
${dial}
${more}

create Alex
  a person
  playable
  starts in the Hall
${alex}

before the game starts
  change the player to Alex

define phrases en-US
  done:
    Done.
  saw:
    Ann saw it.
  saw-again:
    Ann saw it again.
  noticed:
    You noticed.
  gloom:
    Gloom settles.
${phrases}
`;

const feels = (b: BootedTurns, who: string, target: string, feeling: FeelingWord): boolean =>
  FeelingBehavior.has(b.world.getEntity(b.id(who))!, target === 'player' ? b.player.id : b.id(target), feeling, b.world);
const strengthOf = (b: BootedTurns, who: string, target: string): string[] =>
  FeelingBehavior.toward(b.world.getEntity(b.id(who))!, b.id(target), b.world).map((one) => `${one.strength} ${one.feeling}`);
const textOf = async (b: BootedTurns, ...commands: string[]): Promise<string[]> => {
  const out: string[] = [];
  for (const command of commands) out.push((await b.turnText(command)).text);
  return out;
};
/** How often a phrase was said where the player could take it in, or anywhere with `anywhere`. */
const timesSaid = (events: readonly ISemanticEvent[], key: string, anywhere = false): number =>
  events.filter((event) => (event.data as { messageId?: string } | undefined)?.messageId === key
    && (anywhere || (event.presence !== 'absent' && event.perceived !== false))).length;
/** Which commands Ann's clause answered with a line the player reads. */
const sawOn = async (b: BootedTurns, ...commands: string[]): Promise<boolean[]> => {
  const out: boolean[] = [];
  for (const command of commands) out.push(timesSaid(await b.turn(command), 'saw') > 0);
  return out;
};
const seeing = (head: string, body = 'phrase saw'): string => `\n  after seeing ${head}\n    ${body}\n`;

describe('a feeling with a `while`', () => {
  const ann = '  mood calm\n  likes Bea\n  strongly likes Bea while the dial is high\n  is wary of Cal while the dial is low\n';

  it('comes and goes with its condition, and the stronger of two counts', async () => {
    const b = await bootTurns(story({ ann }));
    expect([feels(b, 'ann', 'cal', 'wary of'), strengthOf(b, 'ann', 'bea')]).toEqual([true, ['plain likes']]);
    await b.turn('touch dial');
    expect([feels(b, 'ann', 'cal', 'wary of'), strengthOf(b, 'ann', 'bea')]).toEqual([false, ['very likes']]);
  });

  it('is asked anew by the next line of the same clause', async () => {
    const b = await bootTurns(story({
      ann,
      more: '\ncreate the bell\n  a thing, singular, scenery\n  in the Hall\n\n  on the player touching\n    change the dial to high\n    phrase done when Ann is not wary of Cal\n',
    }));
    expect((await b.turnText('touch bell')).text).toContain('Done.');
  });

  it('`stop` and `neutral toward` leave it, and end only what the person was given', async () => {
    const b = await bootTurns(story({
      ann,
      more: '\ncreate the bell\n  a thing, singular, scenery\n  in the Hall\n\n  on the player touching\n    make Ann stop being wary of Cal\n    make Ann neutral toward Bea\n    phrase done\n',
    }));
    await b.turn('touch bell');
    expect([feels(b, 'ann', 'cal', 'wary of'), strengthOf(b, 'ann', 'bea')]).toEqual([true, []]);
    await b.turn('touch dial');
    expect(strengthOf(b, 'ann', 'bea')).toEqual(['very likes']);
  });

  it('is not kept in the save, and follows the world that is restored or undone', async () => {
    const b = await bootTurns(story({ ann }));
    let kept: ISaveData | null = null;
    b.engine.registerSaveRestoreHooks({ onSaveRequested: async (data) => { kept = data; }, onRestoreRequested: async () => kept });
    expect(await b.engine.save()).toBe(true);
    await b.turn('touch dial');
    expect(feels(b, 'ann', 'cal', 'wary of')).toBe(false);
    b.engine.undo();
    expect(feels(b, 'ann', 'cal', 'wary of')).toBe(true);
    await b.turn('touch dial');
    expect(await b.engine.restore()).toBe(true);
    expect(feels(b, 'ann', 'cal', 'wary of')).toBe(true);
    expect(b.world.getEntity(b.id('ann'))!.get(CharacterModelTrait)!.feelings).toEqual({ [b.id('bea')]: { likes: 'plain' } });
  });

  it('is enough for `spreads … to trusted`', async () => {
    const b = await bootTurns(story({
      ann: '  mood calm\n  knows the-fire, witnessed, certain\n  trusts Bea while the dial is high\n  spreads the-fire to trusted\n',
      bea: '  spreads nothing\n',
    }));
    const beaKnows = () => b.world.getEntity(b.id('bea'))!.get(CharacterModelTrait)!.knows('the-fire');
    await b.turn('wait');
    expect(beaKnows()).toBe(false);
    await b.turn('touch dial');
    expect(beaKnows()).toBe(true);
  });
});

describe('`makes them <feeling> <target>` in an influence', () => {
  const bea = '\n  influence menace, passive, room while the dial is high\n    makes them strongly dislike Bea\n    makes them wary of Cal\n    makes mood nervous\n    phrase gloom on witnessed\n';

  it('gives it to whoever the influence is on, for as long as it is, and not to the one it is about', async () => {
    const b = await bootTurns(story({ ann: '  mood calm\n  dislikes Bea\n', bea }));
    expect(strengthOf(b, 'ann', 'bea')).toEqual(['plain dislikes']);
    await b.turn('touch dial');
    expect([strengthOf(b, 'ann', 'bea'), strengthOf(b, 'ann', 'cal')]).toEqual([['very dislikes'], ['plain wary of']]);
    expect(strengthOf(b, 'bea', 'bea')).toEqual([]);
    expect(strengthOf(b, 'cal', 'bea')).toEqual([]);
    await b.turn('touch dial');
    expect([strengthOf(b, 'ann', 'bea'), strengthOf(b, 'ann', 'cal')]).toEqual([['plain dislikes'], []]);
  });

  it('does not reach one who resists it', async () => {
    const b = await bootTurns(story({ ann: '  mood calm\n  resists menace\n', bea }));
    await b.turn('touch dial');
    expect(strengthOf(b, 'ann', 'bea')).toEqual([]);
  });

  it('is saved with the influence', async () => {
    const b = await bootTurns(story({ ann: '  mood calm\n', bea }));
    let kept: ISaveData | null = null;
    b.engine.registerSaveRestoreHooks({ onSaveRequested: async (data) => { kept = data; }, onRestoreRequested: async () => kept });
    await b.turn('touch dial');
    expect(await b.engine.save()).toBe(true);
    await b.turn('touch dial');
    expect(strengthOf(b, 'ann', 'bea')).toEqual([]);
    expect(await b.engine.restore()).toBe(true);
    expect(strengthOf(b, 'ann', 'bea')).toEqual(['very dislikes']);
  });
});

describe('`after seeing` answers the act it names', () => {
  it('on the player\'s turn, for that thing alone, and not when the act is refused', async () => {
    const b = await bootTurns(story({ ann: seeing('the player taking the spoon') }));
    expect(await sawOn(b, 'take cup', 'take spoon', 'take spoon', 'drop spoon')).toEqual([false, true, false, false]);
  });

  it('with no thing named, with `anything`, and for each act of a list', async () => {
    expect(await sawOn(await bootTurns(story({ ann: seeing('the player taking') })), 'take cup', 'drop cup')).toEqual([true, false]);
    expect(await sawOn(await bootTurns(story({ ann: seeing('the player taking anything') })), 'take cup', 'wait')).toEqual([true, false]);
    expect(await sawOn(await bootTurns(story({ ann: seeing('the player taking or dropping the cup') })), 'take cup', 'drop cup', 'take spoon')).toEqual([true, true, false]);
  });

  it('for each thing of a list, once each', async () => {
    const b = await bootTurns(story({ ann: seeing('the player taking anything', 'make Ann dislike the spoon') + '  mood calm\n' }));
    const [text] = await textOf(await bootTurns(story({ ann: seeing('the player taking anything') })), 'take spoon and cup');
    expect(text.match(/Ann saw it\./g)).toHaveLength(2);
    await b.turn('take spoon and cup');
    expect(feels(b, 'ann', 'spoon', 'dislikes')).toBe(true);
  });

  it('with two things, each in its place', async () => {
    const b = await bootTurns(story({ ann: seeing('the player giving anything to Bea') }));
    expect(await sawOn(b, 'take spoon', 'give spoon to bea')).toEqual([false, true]);
    const other = await bootTurns(story({ ann: seeing('the player giving the cup to Bea') }));
    expect(await sawOn(other, 'take spoon', 'give spoon to bea', 'take cup', 'give cup to bea')).toEqual([false, false, false, true]);
  });

  it('taking a thing from a box is taking and removing, and putting one in is inserting', async () => {
    for (const [head, commands, answered] of [
      ['the player taking the coin', ['open box', 'take coin from box'], [false, true]],
      ['the player removing the coin from the box', ['open box', 'take coin from box'], [false, true]],
      ['the player putting the spoon in the box', ['open box', 'take spoon', 'put spoon in box'], [false, false, true]],
      ['the player putting the spoon', ['open box', 'take spoon', 'put spoon in box'], [false, false, true]],
    ] as const) {
      const b = await bootTurns(story({ ann: seeing(head) }));
      expect(await sawOn(b, ...commands), head).toEqual(answered);
    }
  });

  it('a verb of the story\'s own, also for a list', async () => {
    const more = '\ndefine action polishing\n  grammar\n    polish the item\n\n  on anyone polishing\n    phrase done\n';
    const b = await bootTurns(story({ ann: seeing('the player polishing the spoon'), more }));
    expect(await sawOn(b, 'polish cup', 'polish spoon', 'polish cup and spoon')).toEqual([false, true, true]);
  });

  it('somebody walking out, and somebody walking in', async () => {
    const b = await bootTurns(story({ ann: seeing('the player going') }));
    expect(await sawOn(b, 'wait')).toEqual([false]);
    // The line is said in the hall, where the player no longer is.
    const north = await b.turn('north');
    expect([timesSaid(north, 'saw'), timesSaid(north, 'saw', true)]).toEqual([0, 1]);
    expect(await sawOn(b, 'south')).toEqual([true]);
  });
});

describe('who sees it, and when', () => {
  it('nobody in the dark, and nobody in another room', async () => {
    /** The hall is dark, and the player carries the lamp. */
    const dark = (ann: string) => bootTurns(story({ ann, hall: ', dark', alex: '  carries the lamp\n' })
      .replace('light-source, switchable\n  in the Hall', 'light-source, switchable'));
    const b = await dark('  mood calm\n  trusts the player\n' + seeing('the player dropping anything', 'make Ann stop trusting the one who acts'));
    await textOf(b, 'switch on lamp', 'take cup', 'switch off lamp', 'drop cup', 'wait');
    expect(b.world.getLocation(b.id('cup'))).toBe(b.id('hall'));
    expect(feels(b, 'ann', 'player', 'trusts')).toBe(true);
    await textOf(b, 'switch on lamp', 'take cup', 'drop cup');
    expect(feels(b, 'ann', 'player', 'trusts')).toBe(false);

    const away = await bootTurns(story({ ann: seeing('the player dropping anything') }));
    expect(await sawOn(away, 'take cup', 'north', 'drop cup', 'south')).toEqual([false, false, false, false]);
    expect(away.world.getLocation(away.id('cup'))).toBe(away.id('yard'));
  });

  it('a person with nothing else in their block has a queue, and gets no inner life', async () => {
    const b = await bootTurns(story({ ann: seeing('the player taking anything') }));
    expect(await sawOn(b, 'take cup')).toEqual([true]);
    expect(b.world.getEntity(b.id('ann'))!.has(CharacterModelTrait.type)).toBe(false);
  });

  it('what somebody does on their own turn, on the next', async () => {
    const b = await bootTurns(story({
      ann: seeing('Bea dropping the spoon'),
      bea: '  carries the spoon\n\n  goal tidy, high\n    active when the dial is high\n    drop the spoon\n',
      spoon: '',
    }).replace('create the spoon\n  a thing, singular\n  in the Hall', 'create the spoon\n  a thing, singular'));
    expect(await sawOn(b, 'touch dial', 'wait', 'wait')).toEqual([false, true, false]);
    expect(b.world.getLocation(b.id('spoon'))).toBe(b.id('hall'));
  });

  it('what somebody does in the player\'s command, on that turn', async () => {
    const b = await bootTurns(story({
      ann: '  mood calm\n' + seeing('Bea taking the spoon', 'make Ann trust the one who acts'),
      dial: '\n  after the player touching\n    Bea takes the spoon\n',
    }));
    await b.turn('touch dial');
    expect(b.world.getLocation(b.id('spoon'))).toBe(b.id('bea'));
    expect(feels(b, 'ann', 'bea', 'trusts')).toBe(true);
  });

  it('never the person\'s own act', async () => {
    const b = await bootTurns(story({
      ann: '  mood calm\n' + seeing('anyone dropping the spoon') + '\n  goal tidy, high\n    active when the dial is high\n    drop the spoon\n  carries the spoon\n',
    }).replace('create the spoon\n  a thing, singular\n  in the Hall', 'create the spoon\n  a thing, singular'));
    expect(await sawOn(b, 'touch dial', 'wait', 'wait')).toEqual([false, false, false]);
    expect(b.world.getLocation(b.id('spoon'))).toBe(b.id('hall'));
    expect(await sawOn(b, 'take spoon', 'drop spoon')).toEqual([false, true]);
  });

  it('the character being played sees too', async () => {
    const b = await bootTurns(story({
      alex: '  mood calm\n\n  after seeing Bea dropping the spoon\n    make Alex dislike Bea\n    phrase noticed\n',
      bea: '  carries the spoon\n\n  goal tidy, high\n    active when the dial is high\n    drop the spoon\n',
    }).replace('create the spoon\n  a thing, singular\n  in the Hall', 'create the spoon\n  a thing, singular'));
    expect((await textOf(b, 'touch dial', 'wait', 'wait')).map((text) => text.includes('You noticed.'))).toEqual([false, true, false]);
    expect(feels(b, 'alex', 'bea', 'dislikes')).toBe(true);
  });
});

describe('the clause itself', () => {
  it('`while` is asked as it runs, `once` is once, and the first that holds answers', async () => {
    const ann = '\n  after seeing anyone taking anything while the one who acts has the coin\n    phrase saw-again\n\n  after seeing the player taking the cup while the dial is low, once\n    phrase saw\n';
    const b = await bootTurns(story({ ann }));
    const printed = (await textOf(b, 'take cup', 'drop cup', 'take cup', 'open box', 'take coin', 'drop cup', 'take cup')).map((text) => (text.match(/Ann saw it( again)?\./) ?? [''])[0]);
    expect(printed).toEqual(['Ann saw it.', '', '', '', 'Ann saw it again.', '', 'Ann saw it again.']);
  });

  it('`the one who acts` is whoever did it, and the change is undone with the turn', async () => {
    const b = await bootTurns(story({ ann: '  mood calm\n  trusts the player\n  trusts Bea\n' + seeing('anyone taking the spoon', 'make Ann stop trusting the one who acts') }));
    await b.turn('take spoon');
    expect([feels(b, 'ann', 'player', 'trusts'), feels(b, 'ann', 'bea', 'trusts')]).toEqual([false, true]);
    b.engine.undo();
    expect(feels(b, 'ann', 'player', 'trusts')).toBe(true);
  });

  it('a question it asks is said with its phrase, by the step that decides who speaks', async () => {
    const b = await bootTurns(story({
      ann: '  mood calm\n\n  after seeing the player taking the spoon\n    make Ann dislike the player\n    phrase ann-asks\n    Ann asks whose-spoon\n',
      more: '\ndefine exchange whose-spoon for Ann\n  answer "mine":\n    phrase ann-nods\n',
      phrases: '  ann-asks:\n    "Whose spoon is that?" says Ann.\n  ann-nods:\n    Ann nods.\n',
    }));
    const taken = await b.turnText('take spoon');
    expect(taken.text).toContain('"Whose spoon is that?" says Ann.');
    expect(taken.text.match(/Whose spoon/g)).toHaveLength(1);
    expect(eventsOfType(taken.events, 'character.line.spoken').length + eventsOfType(taken.events, 'character.scene.utterance').length).toBeGreaterThan(0);
    expect(feels(b, 'ann', 'player', 'dislikes')).toBe(true);
    expect((await b.turnText('say mine')).text).toContain('Ann nods.');
  });
});

describe('what the review of Phase 14 found', () => {
  const stops = (act: string): string => '  mood calm\n  trusts the player\n' + seeing(act, 'make Ann stop trusting the one who acts');
  const trusts = (b: BootedTurns): boolean => feels(b, 'ann', 'player', 'trusts');

  it('a move that is stopped on its way is not an act, by any word for it', async () => {
    const source = story({
      ann: stops('the player going'),
      more: '\ncreate the Airlock\n  a room\n  west to outside\n\n  A closet.\n\ncreate the Sparrow\n  a vehicle, singular\n  in the Hall\n  movement: flight\n  drive: player\n  commands: destinations\n  destinations: the Hall, the Yard\n  pace: 9 turns\n  aboard: the Airlock\n  boarded through: the Airlock\n\n  A courier.\n',
    }).replace('create Ann\n  a person\n  in the Hall', 'create Ann\n  a person\n  in the Airlock');
    for (const command of ['west', 'disembark']) {
      const b = await bootTurns(source);
      await b.turn('board sparrow');
      expect(b.world.getLocation(b.player.id)).toBe(b.id('airlock'));
      await b.turn('set course for yard');
      await b.turn(command);
      expect([b.world.getLocation(b.player.id), trusts(b)], command).toEqual([b.id('airlock'), true]);
    }
  });

  it('EXIT is seen in the room it reaches, as NORTH is', async () => {
    const source = story({ ann: stops('the player going'), hall: '\n  out to the Yard' }).replace('create Ann\n  a person\n  in the Hall', 'create Ann\n  a person\n  in the Yard');
    for (const command of ['north', 'out', 'exit']) {
      const b = await bootTurns(source);
      await b.turn(command);
      expect([b.world.getLocation(b.player.id), trusts(b)], command).toEqual([b.id('yard'), false]);
    }
  });

  it('a thing taken first is seen taken, whatever it is taken for', async () => {
    for (const commands of [['give spoon to bea'], ['open box', 'put spoon in box']]) {
      const b = await bootTurns(story({ ann: stops('the player taking the spoon') }));
      await textOf(b, ...commands);
      expect(trusts(b), commands.join()).toBe(false);
      expect(b.stream.filter((event) => event.type === 'if.event.acted' && JSON.stringify(event.data).includes('if.action.taking'))).toHaveLength(1);
    }
  });

  it('somebody who walks off answers before they go', async () => {
    const b = await bootTurns(story({ ann: seeing('the player taking anything') }).replace('create Ann\n  a person\n', 'create Ann\n  a person, wanderer with move-chance 100\n'));
    await b.turn('wait');
    await b.turn('wait');
    expect(b.world.getLocation(b.id('ann'))).toBe(b.id('hall'));
    expect(await sawOn(b, 'take cup')).toEqual([true]);
    expect(b.world.getLocation(b.id('ann'))).toBe(b.id('yard'));
  });

  it('nobody dead or asleep answers, then or on waking', async () => {
    const b = await bootTurns(story({ ann: stops('the player taking anything') }));
    const ann = b.world.getEntity(b.id('ann'))!;
    ann.add(new HealthTrait({ health: 5, maxHealth: 5, asleep: true }));
    await b.turn('take cup');
    expect(trusts(b)).toBe(true);
    ann.get(HealthTrait)!.asleep = false;
    await b.turn('wait');
    expect(trusts(b)).toBe(true);
    await b.turn('take spoon');
    expect(trusts(b)).toBe(false);
  });

  it('nor somebody struck down since the turn began', async () => {
    const b = await bootTurns(story({ ann: stops('the player taking anything') }));
    const ann = b.world.getEntity(b.id('ann'))!;
    const turnOrder = b.engine.getNpcService().getActiveNpcs(b.world);
    vi.spyOn(b.engine.getNpcService(), 'getActiveNpcs').mockReturnValue(turnOrder);
    ann.add(new HealthTrait({ health: 0, maxHealth: 5 }));
    await b.turn('take cup');
    expect(trusts(b)).toBe(true);
  });

  it('the played character does not get the feeling of an influence they resist', async () => {
    const bea = '\n  influence menace, passive, room while the dial is high\n    makes them dislike Cal\n';
    for (const [resists, expected] of [['', true], ['  resists menace\n', false]] as const) {
      const b = await bootTurns(story({ alex: `  mood calm\n${resists}`, bea }));
      await b.turn('touch dial');
      expect(feels(b, 'alex', 'cal', 'dislikes')).toBe(expected);
    }
  });

  const asking = (body: string): Parts => ({
    ann: `  mood calm\n\n  after seeing anyone taking anything\n${body}`,
    more: '\ndefine exchange whose-spoon for Ann\n  answer "mine":\n    phrase done\n',
    phrases: '  glares:\n    Ann glares at {the thief}.\n  asks-it:\n    "Whose is that?" says Ann.\n  turns-away:\n    Ann turns away.\n',
  });

  it('two answers in one turn each keep their own words, and who they are about', async () => {
    const b = await bootTurns(story({
      ...asking('    phrase glares with thief = the one who acts\n    Ann asks whose-spoon\n'),
      spoon: '\n  after the player taking\n    Bea takes the cup\n',
    }));
    const said = (await textOf(b, 'take spoon', 'wait', 'wait')).join('\n');
    expect(b.world.getLocation(b.id('cup'))).toBe(b.id('bea'));
    expect(said.match(/Ann glares at \w+/g)?.sort()).toEqual(['Ann glares at Alex', 'Ann glares at Bea']);
  });

  it('the question waits with the phrase before it, and a later phrase is told at once', async () => {
    const b = await bootTurns(story(asking('    phrase asks-it\n    Ann asks whose-spoon\n    phrase turns-away\n')));
    const events = await b.turn('take cup');
    const spoken = events.filter((event) => event.type.startsWith('character.') && JSON.stringify(event.data).includes('asks-it'));
    expect(spoken.length).toBeGreaterThan(0);
    expect([timesSaid(events.filter((event) => event.type === 'chord.phrase'), 'turns-away'), timesSaid(events.filter((event) => event.type === 'chord.phrase'), 'asks-it')]).toEqual([1, 0]);
  });
});

describe('what works and had no test', () => {
  it('an act in a clause\'s own body is seen by somebody else on the next turn', async () => {
    const b = await bootTurns(story({
      ann: seeing('the player taking the spoon', 'Ann takes the cup'),
      bea: '\n  after seeing Ann taking the cup\n    make Bea dislike Ann\n',
    }));
    await b.turn('take spoon');
    expect([b.world.getLocation(b.id('cup')), feels(b, 'bea', 'ann', 'dislikes')]).toEqual([b.id('ann'), false]);
    await b.turn('wait');
    expect(feels(b, 'bea', 'ann', 'dislikes')).toBe(true);
  });

  it('breaking a thing is seen, and is not the same act as dropping it', async () => {
    const b = await bootTurns(story({
      ann: '  mood calm\n' + seeing('the player breaking the jar', 'make Ann dislike the player'),
      more: '\ncreate the jar\n  a thing, singular, fragile, breakable\n  in the Hall\n',
    }));
    await textOf(b, 'take jar', 'drop cup');
    expect(feels(b, 'ann', 'player', 'dislikes')).toBe(false);
    await b.turn('drop jar');
    expect(feels(b, 'ann', 'player', 'dislikes')).toBe(true);
  });

  it('a feeling with a `while` is read by a goal and by another influence\'s `while`', async () => {
    const b = await bootTurns(story({
      ann: '  mood calm\n  is wary of Cal while the dial is high\n\n  goal flee, high\n    active when Ann is wary of Cal\n    take the cup\n',
      bea: '\n  influence dread, passive, room while Ann is wary of Cal\n    makes them dislike Cal\n',
    }));
    await b.turn('wait');
    expect([b.world.getLocation(b.id('cup')), feels(b, 'ann', 'cal', 'dislikes')]).toEqual([b.id('hall'), false]);
    await b.turn('touch dial');
    expect([b.world.getLocation(b.id('cup')), feels(b, 'ann', 'cal', 'dislikes')]).toEqual([b.id('ann'), true]);
  });

  it('whoever is played now answers, and whoever was played answers again', async () => {
    const b = await bootTurns(story({
      ann: '  playable\n  mood calm\n' + seeing('anyone taking the spoon', 'make Ann dislike the one who acts'),
      dial: '\n  after the player touching\n    change the player to Ann\n',
    }));
    await b.turn('take spoon');
    expect(feels(b, 'ann', 'alex', 'dislikes')).toBe(true);
    await b.turn('touch dial');
    expect(b.world.playerCharacter.id).toBe(b.id('ann'));
    await b.turn('take cup');
    expect(feels(b, 'ann', 'ann', 'dislikes')).toBe(false);
  });
});

describe('a story with no such clause', () => {
  it('records no act, and keeps no queue for the player', async () => {
    const b = await bootTurns(story({ ann: '  mood calm\n' }));
    const events = await b.turn('take cup');
    expect(eventsOfType(events, 'if.event.taken')).toHaveLength(1);
    expect(eventsOfType(events, 'if.event.acted')).toHaveLength(0);
  });
});
