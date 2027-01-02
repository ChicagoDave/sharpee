/**
 * adr-423-goals.test.ts — ADR-423 changes 32, 33, 34 and 37 in play,
 * REAL-PATH: real compiler, parser, language layer and engine, real save,
 * restore and undo; no doubles. It holds faults 1, 35, 62, 83 and 267.
 *
 * Behavior Statement — a person's goals
 *   DOES: starts, stops and starts again a goal on the person's model, counts
 *         each time it finishes, and does what its steps say: a state, a
 *         feeling, a place, an act of losing face.
 *   WHEN: on the person's own turn; a `change`, a feeling and losing face in
 *         the same turn as the step before them.
 *   BECAUSE: a goal lasts as long as its reason, and the author says how often.
 *   REJECTS WHEN: its `while` is false, or it is `once` and has finished; a
 *         step whose `when` is false is passed over and takes no turn.
 *
 * Behavior Statement — an influence with a `while`
 *   DOES: takes the influence off everybody when it stops holding, and says
 *         its `on expired` line once.
 *   REJECTS WHEN: it does not hold: nobody is under it.
 *
 * Behavior Statement — `<person> <act of losing face>`
 *   DOES: raises one event, where the person is; each person who perceives it
 *         knows the topic from then on.
 *   REJECTS WHEN: nobody sees them: nobody knows.
 *
 * Public interface: none — a test module. Owner context: `@sharpee/story-loader`.
 */
import type { ISaveData } from '@sharpee/core';
import { CharacterModelTrait } from '@sharpee/world-model';
import { describe, expect, it } from 'vitest';
import { bootTurns, eventsOfType, type BootedTurns } from './helpers/boot-turns';

interface Parts { ann?: string; bea?: string; dial?: string; more?: string; hall?: string; phrases?: string }

/** A hall, a yard north of it and a loft with no way in; Ann in the hall, Bea beside her, and a dial of three words. */
const story = ({ ann = '', bea = '', dial = '', more = '', hall = '', phrases = '' }: Parts) => `story
  title: Hall
  authors:
    T
  id: hall
  story-version: 0.0.1

create the Hall
  a room
  north to the Yard
${hall}

  A hall.

create the Yard
  a room
  south to the Hall

  A yard.

create the Loft
  a room

  A loft.

create Ann
  a person
  in the Hall
  mood calm
  states, reversible: idle, busy
${ann}

create Bea
  a person
  in the Hall
  mood calm
${bea}

create Cal
  a person
  in the Yard
  mood calm

create a dial
  a thing, singular
  in the Hall
  states, reversible: low, high

  on the player touching while the dial is low
    change the dial to high
    phrase done

  on the player touching while the dial is high
    change the dial to low
    phrase done
${dial}

create a lever
  a thing, singular
  in the Hall
  states, reversible: up, down

  on the player touching while the lever is up
    change the lever to down
    phrase done

  on the player touching while the lever is down
    change the lever to up
    phrase done

create a spoon
  a thing, singular
  in the Hall
${more}

create Alex
  a person
  playable
  starts in the Hall

before the game starts
  change the player to Alex

define phrases en-US
  done:
    Done.
  one:
    Ann does one.
  two:
    Ann does two.
  three:
    Ann does three.
  spoken:
    "Listen," says Ann.
  gloom:
    Gloom settles.
  lifted:
    Gloom lifts.
${phrases}
`;

const modelOf = (b: BootedTurns, who: string) => b.world.getEntity(b.id(who))!.get(CharacterModelTrait)!;
const placeOf = (b: BootedTurns, who: string) => b.world.getLocation(b.id(who));
/** What one command printed, without the title over the first and the prompt under each. */
const printed = (text: string): string => text.replace(/^Hall\nStory v0\.0\.1\nBy T\n/, '').replace(/>\s*$/, '').trim();
/** What each command printed of Ann's doings, in order. */
const played = async (b: BootedTurns, ...commands: string[]): Promise<string[]> => {
  const lines: string[] = [];
  for (const command of commands) {
    const { text } = await b.turnText(command);
    lines.push((text.match(/Ann does \w+|"Listen," says Ann|Gloom \w+/g) ?? []).join(' + '));
  }
  return lines;
};
const wait = (times: number): string[] => Array<string>(times).fill('wait');

describe('how often a goal runs (fault 35)', () => {
  const goal = (header: string, active = '') => `\n  goal act, high${header}\n${active && `    active when ${active}\n`}    act one\n    act two\n`;

  it('with neither word, once each time `active when` becomes true, as before', async () => {
    const b = await bootTurns(story({ ann: goal('', 'the dial is high') }));
    expect(await played(b, 'touch dial', ...wait(3))).toEqual(['Ann does one', 'Ann does two', '', '']);
    expect(await played(b, 'touch dial', 'touch dial', 'wait')).toEqual(['', 'Ann does one', 'Ann does two']);
    expect(modelOf(b, 'ann').goalState.act.runs).toBe(2);
  });

  it('`repeating` starts again on the turn after it finishes, while `active when` is true', async () => {
    const b = await bootTurns(story({ ann: goal(', repeating', 'the dial is high') }));
    expect(await played(b, 'touch dial', ...wait(4))).toEqual(['Ann does one', 'Ann does two', 'Ann does one', 'Ann does two', 'Ann does one']);
    // It carries on to its end, and then does not start again.
    expect(await played(b, 'touch dial', 'wait', 'wait')).toEqual(['Ann does two', '', '']);
  });

  it('`repeating` with no `active when` always starts again', async () => {
    const b = await bootTurns(story({ ann: goal(', repeating') }));
    expect(await played(b, ...wait(4))).toEqual(['Ann does one', 'Ann does two', 'Ann does one', 'Ann does two']);
  });

  it('`once` never runs again after it has finished', async () => {
    const b = await bootTurns(story({ ann: goal(', once', 'the dial is high') }));
    expect(await played(b, 'touch dial', 'wait', 'touch dial', 'touch dial', 'wait')).toEqual(['Ann does one', 'Ann does two', '', '', '']);
    expect(modelOf(b, 'ann').goalState.act.runs).toBe(1);
  });

  it('the count is saved, restored and undone', async () => {
    const b = await bootTurns(story({ ann: goal(', once', 'the dial is high') }));
    let kept: ISaveData | null = null;
    b.engine.registerSaveRestoreHooks({ onSaveRequested: async (data) => { kept = data; }, onRestoreRequested: async () => kept });
    await played(b, 'touch dial', 'wait');
    expect(await b.engine.save()).toBe(true);
    b.engine.undo();
    expect(modelOf(b, 'ann').goalState.act.runs).toBeUndefined();
    expect(modelOf(b, 'ann').goalState.act.active).toBe(true);
    expect(await b.engine.restore()).toBe(true);
    expect(modelOf(b, 'ann').goalState.act.runs).toBe(1);
    expect(await played(b, 'touch dial', 'touch dial', 'wait')).toEqual(['', '', '']);
  });
});

describe('a goal with a `while` (fault 62)', () => {
  const three = '    act one\n    act two\n    act three\n';

  it('stops partway when it does not hold, and starts from its first step when it does again', async () => {
    const b = await bootTurns(story({ ann: `\n  goal act, high while the dial is low\n${three}` }));
    expect(await played(b, 'wait', 'touch dial', 'wait', 'touch dial', 'wait', 'wait', 'wait'))
      .toEqual(['Ann does one', '', '', 'Ann does one', 'Ann does two', 'Ann does three', '']);
  });

  it('starts again with no second asking of `active when`', async () => {
    const b = await bootTurns(story({ ann: `\n  goal act, high while the dial is low\n    active when the lever is down\n${three}` }));
    expect(await played(b, 'touch lever', 'touch dial', 'touch lever', 'touch dial', 'wait'))
      .toEqual(['Ann does one', '', '', 'Ann does one', 'Ann does two']);
  });

  it('runs once after a restart, though `active when` becomes true while it runs', async () => {
    const b = await bootTurns(story({ ann: `\n  goal act, high while the dial is low\n    active when the lever is down\n${three}` }));
    await played(b, 'touch lever', 'touch dial', 'touch lever');
    expect(await played(b, 'touch dial', 'touch lever', 'wait', 'wait', 'wait')).toEqual(['Ann does one', 'Ann does two', 'Ann does three', '', '']);
  });

  it('that it was stopped, and that a step was begun, are saved and undone', async () => {
    const b = await bootTurns(story({ ann: '\n  goal act, high while the dial is low\n    act one\n    say spoken to Cal when the lever is up\n' }));
    let kept: ISaveData | null = null;
    b.engine.registerSaveRestoreHooks({ onSaveRequested: async (data) => { kept = data; }, onRestoreRequested: async () => kept });
    await played(b, 'wait', 'wait');
    expect(modelOf(b, 'ann').goalState.act).toMatchObject({ active: true, currentStep: 1, stepBegun: true });
    await b.turn('touch dial');
    expect(modelOf(b, 'ann').goalState.act).toMatchObject({ active: false, stopped: true });
    await b.engine.save();
    b.engine.undo();
    expect(modelOf(b, 'ann').goalState.act).toMatchObject({ active: true, currentStep: 1, stepBegun: true });
    expect(modelOf(b, 'ann').goalState.act.stopped).toBeUndefined();
    await b.engine.restore();
    expect(modelOf(b, 'ann').goalState.act).toMatchObject({ active: false, stopped: true });
    expect(await played(b, 'touch dial')).toEqual(['Ann does one']);
  });

  it('does not start until both hold', async () => {
    const b = await bootTurns(story({ ann: `\n  goal act, high while the dial is high\n    active when the lever is down\n${three}` }));
    expect(await played(b, 'touch lever', 'touch dial', 'wait')).toEqual(['', 'Ann does one', 'Ann does two']);
  });

  it('with `once`, a goal that was stopped has not run, and may still', async () => {
    const b = await bootTurns(story({ ann: `\n  goal act, high, once while the dial is low\n${three}` }));
    expect(await played(b, 'wait', 'touch dial', 'touch dial', 'wait', 'wait', 'touch dial', 'touch dial', 'wait'))
      .toEqual(['Ann does one', '', 'Ann does one', 'Ann does two', 'Ann does three', '', '', '']);
  });

  it('drops a line it had waiting', async () => {
    const b = await bootTurns(story({ ann: '\n  goal act, high while the dial is low\n    say spoken to Cal\n' }));
    await b.turn('wait');
    expect(modelOf(b, 'ann').pendingLines).toHaveLength(1);
    await b.turn('touch dial');
    expect(modelOf(b, 'ann').pendingLines ?? []).toEqual([]);
  });

  it('keeps somebody after the player when it repeats (fault 83)', async () => {
    const b = await bootTurns(story({ ann: '\n  goal follow, high, repeating while the dial is low\n    seek the player\n' }));
    await b.turn('wait');
    await b.turn('north');
    await b.turn('wait');
    await b.turn('wait');
    expect(placeOf(b, 'ann')).toBe(b.id('yard'));
    await b.turn('south');
    await b.turn('wait');
    await b.turn('wait');
    expect(placeOf(b, 'ann')).toBe(b.id('hall'));
  });
});

describe('what a step may be', () => {
  it('`change` and a feeling are done in the turn of the step before them', async () => {
    const b = await bootTurns(story({ ann: '\n  goal act, high\n    act one\n    change Ann to busy\n    change Bea\'s mood to angry\n    make Ann trust Bea\n    act two\n' }));
    const events = await b.turn('wait');
    expect((await b.turnText('wait')).text).toContain('Ann does two');
    expect(modelOf(b, 'ann').feelings).toEqual({ bea: { trusts: 'plain' } });
    expect(eventsOfType(events, 'npc.character.mood_changed')[0].data).toMatchObject({ to: 'angry' });
  });

  it('a goal of nothing else is done at once, and a lower goal still has its turn', async () => {
    const b = await bootTurns(story({ ann: '\n  goal first, high\n    make Ann trust Bea\n  goal second, low\n    act one\n' }));
    expect(await played(b, 'wait')).toEqual(['Ann does one']);
    expect(modelOf(b, 'ann').feelings).toEqual({ bea: { trusts: 'plain' } });
  });

  it('`move <person> to` puts them there with no way between, and takes the turn (fault 267)', async () => {
    const b = await bootTurns(story({ ann: '\n  goal act, high\n    move Ann to the Loft\n    move Bea to the Yard\n' }));
    const events = await b.turn('wait');
    expect(placeOf(b, 'ann')).toBe(b.id('loft'));
    expect(placeOf(b, 'bea')).toBe(b.id('hall'));
    expect(eventsOfType(events, 'if.event.actor_moved')).toEqual([]);
    await b.turn('wait');
    expect(placeOf(b, 'bea')).toBe(b.id('yard'));
  });

  it('shows the player the room a goal moves them to, in the same turn', async () => {
    const b = await bootTurns(story({ ann: '\n  goal act, high\n    move the player to the Loft\n' }));
    expect((await b.turnText('wait')).text).toContain('A loft.');
  });

  it('a step whose `when` is false is passed over and takes no turn', async () => {
    const b = await bootTurns(story({ ann: '\n  goal act, high\n    act one\n    act two when the dial is high\n    change Ann to busy when the dial is high\n    act three\n' }));
    expect(await played(b, 'wait', 'wait')).toEqual(['Ann does one', 'Ann does three']);
  });

  it('asks a step\'s `when` once, when it is reached', async () => {
    const b = await bootTurns(story({ ann: '\n  goal act, high\n    seek Cal when the dial is low\n    act one\n', hall: '', more: '' }));
    await b.turn('wait'); // she sets out
    await b.turn('touch dial');
    expect(placeOf(b, 'ann')).toBe(b.id('yard'));
    expect(modelOf(b, 'ann').goalState.act.currentStep).toBe(1);
  });

  it('a line that waits is asked its `when` again, and dropped if it no longer holds', async () => {
    const b = await bootTurns(story({ ann: '\n  goal act, high\n    say spoken to Cal when the dial is low\n    act one\n' }));
    await b.turn('wait');
    expect(modelOf(b, 'ann').pendingLines).toHaveLength(1);
    await b.turn('touch dial');
    await b.turn('north');
    await b.turn('south');
    await b.turn('wait');
    expect(modelOf(b, 'ann').goalState.act.currentStep).toBe(0);
    b.world.moveEntity(b.id('cal'), b.id('hall'));
    expect(await played(b, 'wait', 'wait')).toEqual(['', 'Ann does one']);
  });
});

describe('an influence with a `while` (change 33)', () => {
  const gloom = '\n  influence gloom, passive, room while the dial is low\n    makes mood sad\n    phrase gloom on witnessed\n    phrase lifted on expired\n';

  it('ends for everybody with one line, and comes back with its own', async () => {
    const b = await bootTurns(story({ ann: gloom }));
    expect(await played(b, 'wait')).toEqual(['Gloom settles']);
    expect(modelOf(b, 'bea').getEffectiveMood()).toBe('sad');
    const ended = await b.turnText('touch dial');
    expect(ended.text.match(/Gloom lifts/g)).toHaveLength(1);
    expect(eventsOfType(ended.events, 'character.influence.expired').map((e) => (e.data as { targetIds: string[] }).targetIds.sort())).toEqual([['alex', 'bea']]);
    expect(modelOf(b, 'bea').getEffectiveMood()).toBe('calm');
    expect(modelOf(b, 'bea').influencesInForce).toEqual([]);
    expect(modelOf(b, 'ann').influencesInForce).toEqual([]);
    expect(await played(b, 'wait', 'touch dial', 'wait')).toEqual(['', 'Gloom settles', '']);
  });
});

describe('an influence with a `while`, and who it is on', () => {
  const gloom = (holds: string) => `\n  influence gloom, passive, room while ${holds}\n    makes mood sad\n    phrase gloom on witnessed\n    phrase lifted on expired\n`;
  const lifts = (text: string): number => (text.match(/Gloom lifts/g) ?? []).length;
  /** The player has an inner life of their own, and so has Ann, who may be played. */
  const modeled = (ann: string): string => story({ ann })
    .replace('create Alex\n  a person\n  playable\n', 'create Alex\n  a person\n  playable\n  mood calm\n')
    .replace('create Ann\n  a person\n', 'create Ann\n  a person\n  playable\n');

  it('ends for a player who has a model of their own', async () => {
    const b = await bootTurns(modeled(gloom('the dial is low')));
    await b.turn('wait');
    expect(modelOf(b, 'alex').getEffectiveMood()).toBe('sad');
    expect(lifts((await b.turnText('touch dial')).text)).toBe(1);
    expect(modelOf(b, 'alex').getEffectiveMood()).toBe('calm');
    expect(modelOf(b, 'alex').influencesInForce).toEqual([]);
  });

  it('ends once for everybody when whoever has it has become the player', async () => {
    const source = story({ ann: gloom('the dial is low'), bea: '\n  on the player touching\n    change the player to Ann\n    phrase done\n' })
      .replace('create Ann\n  a person\n', 'create Ann\n  a person\n  playable\n');
    const b = await bootTurns(source);
    await b.turn('wait');
    await b.turn('touch bea');
    await b.turn('wait');
    expect(b.world.playerCharacter.id).toBe('ann');
    await b.turn('touch dial');
    expect(modelOf(b, 'ann').influencesInForce).toEqual([]);
    expect(modelOf(b, 'bea').influencesInForce).toEqual([]);
  });

  it('says so once when what ended it also parted them', async () => {
    const b = await bootTurns(story({ ann: gloom('the player is in the Hall') }));
    await b.turn('wait');
    expect(lifts((await b.turnText('north')).text)).toBe(1);
    const c = await bootTurns(story({ ann: `${gloom('Ann is in the Hall')}\n  goal leave, high\n    active when the dial is high\n    move Ann to the Loft\n` }));
    await c.turn('touch dial');
    expect(placeOf(c, 'ann')).toBe(c.id('loft'));
    expect(lifts((await c.turnText('wait')).text)).toBe(1);
    expect(lifts((await c.turnText('wait')).text)).toBe(0);
  });
});

describe('losing face (change 34)', () => {
  const topic = 'define topic Ann admits fault as anns-fault\n';
  const more = `\n${topic}\ndefine topic Alex backs down as alexs-climbdown\n`;
  const admits = '\n  on the player touching\n    Ann admits fault\n    phrase done\n';

  it('prints nothing, and those who see it know of it that turn', async () => {
    const b = await bootTurns(story({ ann: admits, more }));
    const { text, events } = await b.turnText('touch ann');
    expect(printed(text)).toBe('Done.');
    expect(eventsOfType(events, 'npc.character.lost_face')).toMatchObject([{ entities: { actor: 'ann', location: 'hall' }, data: { act: 'admits fault' } }]);
    expect(modelOf(b, 'bea').getFact('anns-fault')).toMatchObject({ source: 'witnessed', confidence: 'certain' });
    expect(modelOf(b, 'ann').knows('anns-fault')).toBe(false);
    expect(modelOf(b, 'cal').knows('anns-fault')).toBe(false);
  });

  it('happens where the person is, and not where the player is', async () => {
    const dee = '\ncreate Dee\n  a person\n  in the Yard\n  mood calm\n';
    const fault = 'define topic Cal admits fault as cals-fault\n\ndefine topics for Bea\n  about "cal":\n    Cal admits fault\n    phrase done\n';
    for (const [clause, command] of [['on the player touching', 'touch ann'], ['after the player touching', 'touch ann'], ['', 'ask bea about cal']]) {
      const b = await bootTurns(story({ ann: clause && `\n  ${clause}\n    Cal admits fault\n    phrase done\n`, more: `${dee}\n${fault}` }));
      const events = await b.turn(command);
      expect(eventsOfType(events, 'npc.character.lost_face')).toMatchObject([{ entities: { actor: 'cal', location: 'yard' } }]);
      expect(modelOf(b, 'dee').knows('cals-fault')).toBe(true);
      expect(modelOf(b, 'bea').knows('cals-fault')).toBe(false);
    }
  });

  it('is done at its own line, whatever a later line changes', async () => {
    const idlers = `\ndefine condition idlers: it is idle\n${more}`;
    const each = '\n  on the player touching\n    each idlers\n      the match admits fault when the match is idle\n      change the match to busy\n    phrase done\n';
    const b = await bootTurns(story({ ann: each, more: idlers }));
    expect(eventsOfType(await b.turn('touch ann'), 'npc.character.lost_face')).toHaveLength(1);
    expect(modelOf(b, 'bea').knows('anns-fault')).toBe(true);

    const leaves = '\ndefine action sulking\n  grammar\n    sulk\n\n  Ann admits fault\n  move Ann to the Loft\n  phrase done\n';
    const c = await bootTurns(story({ more: `${leaves}${more}` }));
    expect(eventsOfType(await c.turn('sulk'), 'npc.character.lost_face')).toMatchObject([{ entities: { location: 'hall' } }]);
    expect(modelOf(c, 'bea').knows('anns-fault')).toBe(true);
  });

  it('nobody knows of it in the dark', async () => {
    const b = await bootTurns(story({ ann: '\n  on every turn while the dial is low\n    Ann admits fault\n', hall: '  dark', more }));
    await b.turn('wait');
    await b.turn('wait');
    expect(modelOf(b, 'bea').knows('anns-fault')).toBe(false);
  });

  it('is a step of a goal that takes no turn, and is known on the other\'s next turn', async () => {
    const b = await bootTurns(story({ bea: '', ann: '\n  goal own, high\n    act one\n    Ann admits fault\n    act two\n', more }));
    expect(await played(b, 'wait')).toEqual(['Ann does one']);
    expect(modelOf(b, 'bea').knows('anns-fault')).toBe(false);
    expect(await played(b, 'wait')).toEqual(['Ann does two']);
    expect(modelOf(b, 'bea').knows('anns-fault')).toBe(true);
  });

  it('works for the player, and only when its `when` holds', async () => {
    const b = await bootTurns(story({ bea: '\n  on the player touching\n    the player backs down when the dial is high\n    phrase done\n', more }));
    await b.turn('touch bea');
    expect(modelOf(b, 'bea').knows('alexs-climbdown')).toBe(false);
    await b.turn('touch dial');
    await b.turn('touch bea');
    expect(modelOf(b, 'bea').knows('alexs-climbdown')).toBe(true);
  });
});

describe('a burden from before the story (change 37, fault 1)', () => {
  const burden = (words: string) => story({
    more: `
define fact the name
  dunn
  laird

create Dunn
  a person${words}
  in the Hall
  thinks the name is laird, certain, witnessed
  knows secret, witnessed, certain
  burdened by secret

define topics for Dunn
  about "his name":
    phrase lie when Dunn is clear
    phrase lie-again when Dunn is burdened
    phrase breaks when Dunn is breaking

define phrase lie, claims the name is dunn
  Lie.

define phrase lie-again, claims the name is dunn
  Lie again.

define phrase breaks, claims the name is laird
  Truth.
`,
  });
  const asked = async (b: BootedTurns, times: number) => {
    const said: string[] = [];
    for (let i = 0; i < times; i++) said.push(printed((await b.turnText('ask dunn about his name')).text));
    return said;
  };

  it('begins burdened', async () => {
    const b = await bootTurns(burden(''));
    expect(modelOf(b, 'dunn').pressure).toEqual({ value: 30, band: 'burdened' });
    expect(modelOf(b, 'ann').pressure.band).toBe('clear');
  });

  it('breaks after three lies, and after two for somebody remorseful', async () => {
    expect(await asked(await bootTurns(burden('')), 4)).toEqual(['Lie again.', 'Lie again.', 'Lie again.', 'Truth.']);
    expect(await asked(await bootTurns(burden(', very remorseful')), 3)).toEqual(['Lie again.', 'Lie again.', 'Truth.']);
  });
});
