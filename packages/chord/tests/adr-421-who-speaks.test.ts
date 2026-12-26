/**
 * adr-421-who-speaks.test.ts — the Chord forms that say who speaks first and
 * who is interrupted: `interrupts`, a list of phrases under `say`, a priority
 * on an `initiative` row and on a conversation, `is interrupted`, `is asked`.
 *
 * Each form is asserted on the compiled story, and each mistake on its whole
 * message, because David approved the wording (2026-12-25,
 * docs/work/archive/who-speaks-first/messages-phase4.md; the numbers in the test
 * names are that file's). Criteria 9 and 24 of ADR-421 are here whole, and
 * the compile halves of 3, 11, 15 and 21.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { compile, complete, validateIR } from '../src';
import type { IREntity, IRSayEntry } from '../src';

const LISTING = readFileSync(join(__dirname, 'fixtures', 'drawing-room.story'), 'utf8');

/** What each story below varies; every part has a working default. */
interface Parts {
  /** Lines of William's block, after his placement. */
  william?: string;
  /** The body of Alice's goal. */
  alice?: string;
  /** Lines of Alice's block, after her placement. */
  aliceBlock?: string;
  /** Lines of the detective's block, after the placement. */
  detective?: string;
  /** Lines of the Hall's block. */
  hall?: string;
  /** Blocks at the end of the file. */
  after?: string;
  secondPlayable?: boolean;
}

const PHRASES = ['cut-in', 'one', 'two', 'three', 'four'];

function story(parts: Parts = {}): string {
  const lines = (text: string | undefined, indent = '  ') => (text ? text.split('\n').map((l) => `${indent}${l}\n`).join('') : '');
  return `story
  title: T
  authors:
    N
  id: t
  story-version: 0.0.1
  states: before-meeting, met

before the game starts
  change the player to the detective
end before

create the Hall
  a room
${lines(parts.hall)}
  A hall.

create the lamp
  a thing, singular
  in the Hall

  A lamp.

create the detective
  a person, playable
  in the Hall
${lines(parts.detective)}
  A detective.

create Cara
  a person, proper${parts.secondPlayable ? ', playable' : ''}
  in the Hall

  Cara.

create William
  a person, proper
  in the Hall
  mood calm
${lines(parts.william)}
  A broad man.

create Alice
  a person, proper
  in the Hall
  mood calm
${lines(parts.aliceBlock)}
  A slight woman.

  goal tell, medium
    active when met
${lines(parts.alice ?? 'say one to the player', '    ')}  end goal

${PHRASES.map((key) => `define phrase ${key}\n  Words.\nend phrase\n`).join('\n')}
${parts.after ?? ''}`;
}

const errors = (parts: Parts) =>
  compile(story(parts)).diagnostics.filter((d) => d.severity === 'error').map((d) => `[${d.code}] ${d.message}`);

function person(parts: Parts, id: string): IREntity {
  const result = compile(story(parts));
  expect(result.diagnostics.filter((d) => d.severity === 'error').map((d) => d.message)).toEqual([]);
  return result.ir.entities.find((e) => e.id === id)!;
}

/** The entries of the one `say` step in Alice's goal. */
function sayEntries(alice: string): IRSayEntry[] {
  const step = person({ alice }, 'alice').character!.goals[0].steps[0];
  if (step.kind !== 'say') throw new Error(`expected a say step, got ${step.kind}`);
  return step.phrases;
}

const row = (head: string, body = 'phrase one') => `define initiative for William\n  ${head}\n    ${body}\nend initiative\n`;
const thread = (marks: string, beat = 'phrase one', conclusion = 'phrase two') =>
  `define conversation the-alibi for William${marks}\n  about "alibi"\n  beat:\n    ${beat}\n  conclusion:\n    ${conclusion}\nend conversation\n`;

describe('the Drawing Room listing of ADR-421', () => {
  it('compiles with no diagnostic', () => {
    const result = compile(LISTING);
    expect(result.diagnostics).toEqual([]);
    const william = result.ir.entities.find((e) => e.id === 'william')!;
    expect(william.character!.interrupts).toMatchObject([{ target: 'alice', condition: null, phrase: 'william-cuts-in' }]);
  });
});

describe('`interrupts` compiles', () => {
  it('bare, with a condition, and with a cut-in phrase', () => {
    expect(person({ william: 'interrupts Alice' }, 'william').character!.interrupts).toMatchObject([{ target: 'alice', condition: null }]);
    expect(person({ william: 'interrupts Alice' }, 'william').character!.interrupts[0]).not.toHaveProperty('phrase');
    const both = person({ william: 'interrupts Alice while met:\n  phrase cut-in\ninterrupts Cara' }, 'william').character!.interrupts;
    expect(both).toMatchObject([
      { target: 'alice', condition: { kind: 'story-state', state: 'met' }, phrase: 'cut-in' },
      { target: 'cara', condition: null },
    ]);
  });

  it('gives a person with no other character line a character model', () => {
    const source = story({ william: 'interrupts Alice' }).replace('  mood calm\n  interrupts', '  interrupts');
    expect(compile(source).ir.entities.find((e) => e.id === 'william')!.character!.interrupts).toHaveLength(1);
  });

  it('may name a character who might become the player, when there are several', () => {
    expect(person({ william: 'interrupts Cara', secondPlayable: true }, 'william').character!.interrupts).toMatchObject([{ target: 'cara' }]);
  });

  it('may stand in a playable character’s block, when there are several', () => {
    expect(person({ detective: 'interrupts Alice', secondPlayable: true }, 'detective').character!.interrupts).toMatchObject([{ target: 'alice' }]);
  });

  it('takes one person whose own name holds `and`', () => {
    const source = story({ william: 'interrupts Salt and Pepper' }) + 'create Salt and Pepper\n  a person, proper\n  in the Hall\n\n  An act.\n';
    const result = compile(source);
    expect(result.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
    expect(result.ir.entities.find((e) => e.id === 'william')!.character!.interrupts).toHaveLength(1);
  });
});

describe('`interrupts` refuses (criterion 24)', () => {
  const william = (text: string) => errors({ william: text });

  it('1: yourself', () => {
    expect(william('interrupts William')).toEqual(['[analysis.interrupts-self] `William` cannot interrupt `William`. Name another person.']);
  });
  it('2: the player', () => {
    for (const line of ['interrupts the player', 'interrupts the Player']) {
      expect(william(line)).toEqual([
        "[analysis.interrupts-player] The player cannot be interrupted, because a line of the player's is never held back. Name another person.",
      ]);
    }
  });
  it('3: the only playable character', () => {
    expect(william('interrupts the detective')).toEqual([
      '[analysis.interrupts-player] `the detective` is the only playable character, so this names the player, and the player cannot be interrupted. Name another person.',
    ]);
  });
  it('4: a thing', () => {
    expect(william('interrupts the lamp')).toEqual([
      '[analysis.interrupts-not-person] `the lamp` is not a person, so it has no lines to hold back. `interrupts` takes the name of a person.',
    ]);
  });
  it('5: the same person twice, naming the first line', () => {
    const source = story({ william: 'interrupts Alice\ninterrupts Alice while met' });
    const first = source.split('\n').findIndex((l) => l === '  interrupts Alice') + 1;
    expect(compile(source).diagnostics.map((d) => d.message)).toEqual([
      `\`William\` already has an \`interrupts Alice\` line, at line ${first}. Keep one. To cover two cases, join them with \`or\` after \`while\`.`,
    ]);
  });
  it('6: two people, joined by `and` or by a comma', () => {
    const message = '`interrupts` takes one person. Write a line for each: `interrupts Alice`, then `interrupts Cara`.';
    expect(william('interrupts Alice and Cara')).toEqual([`[analysis.interrupts-one-person] ${message}`]);
    expect(william('interrupts Alice, Cara')).toEqual([`[parse.interrupts-one-person] ${message}`]);
  });
  it('7: everyone', () => {
    for (const word of ['everyone', 'everybody', 'anyone', 'anybody', 'all']) {
      expect(william(`interrupts ${word}`)).toEqual([
        `[parse.interrupts-everyone] \`interrupts\` takes the name of one person, not \`${word}\`. Write a line for each person \`William\` interrupts.`,
      ]);
    }
  });
  it('8: `when` for `while`', () => {
    expect(william('interrupts Alice when met')).toEqual(['[parse.interrupts-when] `interrupts` takes `while`, not `when`: `interrupts Alice while met`.']);
  });
  it('9: no name, and words left over', () => {
    const message = '[parse.interrupts] Expected `interrupts <person>`, with `while <condition>` after it if it applies only some of the time.';
    expect(william('interrupts')).toEqual([message]);
    expect(william('interrupts Alice "loudly"')).toEqual([message]);
  });
  it('10: anything but one phrase under the colon', () => {
    const message =
      '[parse.interrupts-cut-in] Expected one line under `interrupts Alice:`, `phrase <key>`, which is what `William` says to cut in. To cut in with no words, leave off the `:`.';
    for (const text of ['interrupts Alice:', 'interrupts Alice: phrase cut-in', 'interrupts Alice:\n  phrase cut-in when met', 'interrupts Alice:\n  phrase cut-in\n  phrase one']) {
      expect(william(text)).toEqual([message]);
    }
  });
  it('a line under it with no colon', () => {
    expect(william('interrupts Alice\n  phrase cut-in')).toEqual([
      '[parse.interrupts-cut-in] Expected `:` at the end of this line, because there is a line under it: `interrupts Alice:`.',
    ]);
  });
  it('a `phrase` line after a blank line is still the cut-in, and never the description', () => {
    expect(william('interrupts Alice\n\n  phrase cut-in')).toEqual([
      '[parse.interrupts-cut-in] Expected `:` at the end of this line, because there is a line under it: `interrupts Alice:`.',
    ]);
    expect(person({ william: 'interrupts Alice:\n\n  phrase cut-in' }, 'william').character!.interrupts).toMatchObject([{ phrase: 'cut-in' }]);
  });
  it('in a group of rooms', () => {
    const source = story() + 'create the Wing\n  a region\n  rooms Room 1 to 2\n    interrupts Alice\n\n    A room.\n';
    expect(compile(source).diagnostics.map((d) => d.code)).toContain('analysis.room-group-line');
  });
  it('A: in the block of something that is not a person', () => {
    expect(errors({ hall: 'interrupts Alice' })).toEqual(['[analysis.interrupts-host] `interrupts` is for a person, and `the Hall` is a room.']);
  });
  it('B: in the block of the only playable character', () => {
    expect(errors({ detective: 'interrupts Alice' })).toEqual([
      '[analysis.interrupts-by-player] `the detective` is the only playable character, and the player never interrupts anyone. Remove this line.',
    ]);
  });
  it('a cut-in phrase the story does not have', () => {
    expect(william('interrupts Alice:\n  phrase nowhere')[0]).toMatch(/^\[analysis\.missing-phrase\] Phrase `nowhere`/);
  });
});

describe('a list of phrases under `say`', () => {
  it('one line is a list of one phrase with no condition', () => {
    const step = person({ alice: 'say one to Cara' }, 'alice').character!.goals[0].steps[0];
    expect(step).toMatchObject({ kind: 'say', target: 'cara', phrases: [{ kind: 'phrase', phraseKey: 'one', condition: null }] });
  });

  it('is said to whoever the list names', () => {
    const target = (to: string) => {
      const step = person({ alice: `say to ${to}:\n  phrase one when met\n  phrase two` }, 'alice').character!.goals[0].steps[0];
      return step.kind === 'say' ? step.target : null;
    };
    expect(target('Cara')).toBe('cara');
    expect(target('the player')).toBe('player');
  });

  it('keeps the entries in the order written, with `hold their tongue` among them', () => {
    expect(sayEntries('say to the player:\n  hold their tongue when Alice is interrupted and Alice is not asked\n  phrase one')).toMatchObject([
      { kind: 'hold-tongue', condition: { kind: 'and' } },
      { kind: 'phrase', phraseKey: 'one', condition: null },
    ]);
  });

  it('may name nobody, and may leave out the last phrase with no `when`', () => {
    const step = person({ alice: 'say:\n  phrase one when met and Alice is not asked\n  phrase two when Alice is asked' }, 'alice').character!.goals[0].steps[0];
    expect(step).not.toHaveProperty('target');
    expect(step).toMatchObject({ kind: 'say', phrases: [{ phraseKey: 'one' }, { phraseKey: 'two' }] });
  });

  it('the four-phrase list of ADR-421 D4 leaves no choice open (criterion 15)', () => {
    const entries = sayEntries(
      'say to Cara:\n' +
      '  phrase one when Alice can see Cara and met and Alice is not interrupted\n' +
      '  phrase two when Alice is interrupted and Alice is asked\n' +
      '  phrase three when Alice is interrupted and Alice is not asked\n' +
      '  phrase four',
    );
    expect(entries).toHaveLength(4);
  });

  it('`is asked` and `is not interrupted` can stand together, in either order (criterion 15)', () => {
    expect(sayEntries('say to Cara:\n  phrase one when Alice is asked\n  phrase two when Alice is not interrupted')).toHaveLength(2);
    expect(sayEntries('say to Cara:\n  phrase one when not Alice is interrupted\n  phrase two when Alice is asked')).toHaveLength(2);
  });

  it('11: `when` on one line', () => {
    expect(errors({ alice: 'say one to the player when met' })).toEqual([
      '[parse.say-when] A `say` step on one line takes no `when`. Write a list: `say to the player:`, and under it `phrase one when met`.',
    ]);
    expect(errors({ alice: 'say one when met' })).toEqual([
      '[parse.say-when] A `say` step on one line takes no `when`. Write a list: `say:`, and under it `phrase one when met`.',
    ]);
  });
  it('12: a head with no colon, with or without lines under it', () => {
    const message = '[parse.say-list-head] Expected `say <phrase> to the player`, or `say to the player:` with a list of phrases under it.';
    expect(errors({ alice: 'say to the player' })).toEqual([message]);
    expect(errors({ alice: 'say to the player\n  phrase one' })).toEqual([message]);
  });
  it('13: nothing under it', () => {
    expect(errors({ alice: 'say to the player:' })).toEqual([
      '[parse.say-list-empty] This `say` has no phrases. Add at least one line under it: `phrase <key>`, with `when <condition>` after it if it is for one case.',
    ]);
  });
  it('14: a line that is not an entry', () => {
    expect(errors({ alice: 'say to the player:\n  change Alice to frightened' })).toEqual([
      '[parse.say-list-entry] A `say` list holds `phrase <key>` and `hold their tongue` lines, each with `when <condition>` after it if it is for one case. This line is neither: `change Alice to frightened`.',
    ]);
  });
  it('15: two entries with no `when`', () => {
    const source = story({ alice: 'say to the player:\n  phrase one\n  phrase two' });
    const first = source.split('\n').findIndex((l) => l === '      phrase one') + 1;
    expect(compile(source).diagnostics.map((d) => d.message)).toEqual([
      `This list already has an entry with no \`when\`: \`one\`, at line ${first}. Give \`two\` a \`when\`, or remove one of them.`,
    ]);
  });
  it('16: the one with no `when` is not last', () => {
    expect(errors({ alice: 'say to the player:\n  phrase one\n  phrase two when met\n  hold their tongue when not met' })).toEqual([
      '[analysis.phrase-overlap] `one` has no `when`, so it must be the last entry. Move it below `hold their tongue`.',
    ]);
  });
  it('17: two that can both apply (criterion 15)', () => {
    const [message] = errors({ alice: 'say to the player:\n  phrase one when met\n  phrase two when Alice is interrupted' });
    expect(message).toMatch(
      /^\[analysis\.phrase-overlap\] `one` \(line \d+\) and `two` can apply at the same time, but only one of them can be said\. Change one `when` so that only one of them can be true, for example with `not`\.$/,
    );
  });
  it('17: whoever is interrupted need not be asked, and one person asked says nothing of another', () => {
    for (const [first, second] of [['Alice is interrupted', 'Alice is not asked'], ['Alice is asked', 'William is not interrupted']]) {
      const found = errors({ alice: `say to Cara:\n  phrase one when ${first}\n  phrase two when ${second}` });
      expect(found).toHaveLength(1);
      expect(found[0]).toMatch(/^\[analysis\.phrase-overlap\]/);
    }
  });
  it('a head with no name, and a phrase on the line of a list', () => {
    expect(errors({ alice: 'say to :\n  phrase one' })).toEqual(['[parse.goal-step] Expected an entity after `to`.']);
    expect(errors({ alice: 'say one to the player:\n  phrase two' })).toEqual(['[parse.goal-step] Unexpected trailing text in the `say` step: `:`.']);
  });
  it('18: `hold their tongue` where nothing can be held', () => {
    expect(errors({ after: 'define topics for William\n  about "weather":\n    hold their tongue\nend topics\n' })[0]).toBe(
      '[parse.hold-tongue-context] `hold their tongue` can be used only in a `define initiative` row or in a list under `say`.',
    );
  });
});

describe('`is interrupted` and `is asked` (criterion 9)', () => {
  const clause = (condition: string): Parts => ({ aliceBlock: `on every turn while ${condition}\n  phrase one\nend on` });

  it('`is interrupted` compiles in an ordinary condition', () => {
    expect(person(clause('Alice is interrupted'), 'alice').onClauses[0].condition).toMatchObject({
      kind: 'predicate', pred: 'is', negated: false, subject: { kind: 'entity', id: 'alice' }, object: { kind: 'symbol', name: 'interrupted' },
    });
  });
  it('19: about a thing', () => {
    expect(errors(clause('the lamp is interrupted'))).toEqual(['[analysis.interrupted-not-person] `the lamp` is not a person, so it is never interrupted.']);
  });
  it('C: about the player, or the only playable character', () => {
    const message = '[analysis.interrupted-player] The player is never interrupted, so this is never true.';
    expect(errors(clause('the player is interrupted'))).toEqual([message]);
    expect(errors(clause('the detective is interrupted'))).toEqual([message]);
  });
  it('`is interrupted` compiles about one of several who may be the player, and about a trait’s carrier', () => {
    expect(errors({ ...clause('Cara is interrupted'), secondPlayable: true })).toEqual([]);
    expect(errors({ after: 'define trait hushed\n  on every turn while it is interrupted\n    phrase one\n  end on\nend trait\n' })).toEqual([]);
  });
  it('20: `is asked` where no line is chosen', () => {
    const message =
      "[analysis.asked-outside-line] `is asked` can be used only where a character's line is chosen: in a list under `say`, or on a `phrase` line of a `define initiative` row or of a conversation's `beat:` or `conclusion:`.";
    expect(errors(clause('Alice is asked'))).toEqual([message]);
    expect(errors({ after: row('on taking, when William is asked:') })).toEqual([message]);
    expect(errors({ after: row('on taking:', 'change mood to calm when William is asked') })).toEqual([message]);
  });
  it('21: `is asked` about someone else', () => {
    expect(errors({ alice: 'say to Cara:\n  phrase one when William is asked\n  phrase two when William is not asked' })).toEqual(
      Array(2).fill('[analysis.asked-not-speaker] `is asked` can be used only about the character who is speaking, and here that is `Alice`.'),
    );
  });
  it('21: `is asked` about the player', () => {
    expect(errors({ alice: 'say to Cara:\n  phrase one when the player is asked' })).toEqual([
      '[analysis.asked-not-speaker] `is asked` can be used only about the character who is speaking, and here that is `Alice`.',
    ]);
  });
  it('`is asked` compiles on a row’s, a beat’s and a conclusion’s phrase line', () => {
    const two = 'phrase one when William is asked\n    phrase two when William is not asked';
    expect(errors({ after: row('on taking:', two) })).toEqual([]);
    expect(errors({ after: thread('', two, two) })).toEqual([]);
  });
  it('a declared state of the same name keeps the word', () => {
    const own = { aliceBlock: 'states: composed, interrupted, asked\non every turn while Alice is asked or Alice is interrupted\n  phrase one\nend on' };
    expect(errors(own)).toEqual([]);
    // As a state of her own, `asked` says nothing about `interrupted`, but the two are one set, and cannot both hold.
    expect(errors({ ...own, alice: 'say to Cara:\n  phrase one when Alice is asked\n  phrase two when Alice is interrupted' })).toEqual([]);
    expect(errors({ aliceBlock: 'states: composed, asked', alice: 'say to Cara:\n  phrase one when Alice is asked\n  phrase two when Alice is not interrupted' })[0])
      .toMatch(/^\[analysis\.phrase-overlap\]/);
  });
});

describe('priority words', () => {
  it('a row and a conversation carry theirs, and neither has one when it is not written (criterion 11)', () => {
    const rows = person({ after: 'define initiative for William\n  on taking, critical, when met:\n    phrase one\n  on dropping, low:\n    phrase two\n  on silence:\n    phrase three\nend initiative\n' }, 'william').initiative!;
    expect(rows.map((r) => r.priority)).toEqual(['critical', 'low', undefined]);
    expect(rows[0].condition).toMatchObject({ kind: 'story-state', state: 'met' });
    const marks = (text: string) => {
      const { strength, priority } = person({ after: thread(text) }, 'william').conversations![0];
      return [strength, priority];
    };
    expect(marks(', blocking, high')).toEqual(['blocking', 'high']);
    expect(marks(', high')).toEqual([undefined, 'high']);
    expect(marks(', blocking')).toEqual(['blocking', undefined]);
    expect(marks('')).toEqual([undefined, undefined]);
  });

  it('22: an unknown word on a row, one error', () => {
    expect(errors({ after: row('on taking, urgent:') })).toEqual([
      '[parse.initiative-priority] `urgent` is not a priority. The priorities are `critical`, `high`, `medium` and `low`. A condition here starts with `when`.',
    ]);
  });
  it('23: the priority after `when`, one error', () => {
    expect(errors({ after: row('on taking, when met, critical:') })).toEqual([
      '[parse.initiative-priority] The priority goes before `when`: `on taking, critical, when met:`.',
    ]);
  });
  it('one mistake in a head is one error, and the row’s body is still its own', () => {
    const unknown = '[parse.initiative-priority] `urgent` is not a priority. The priorities are `critical`, `high`, `medium` and `low`.';
    expect(errors({ after: row('on taking, when met, urgent:') })).toEqual([unknown]);
    expect(errors({ after: row('on taking, urgent when met:') })).toEqual([`${unknown} A condition here starts with \`when\`.`]);
    expect(errors({ after: row('on taking, urgent, when met:') })).toEqual([`${unknown} A condition here starts with \`when\`.`]);
    for (const head of ['on taking, critical when met:', 'on taking, critical, low:', 'on taking, critical, when met, high:']) {
      expect(errors({ after: row(head) })).toHaveLength(1);
    }
  });
  it('is read in any letter case, and kept in lower case', () => {
    expect(person({ after: row('on taking, Critical:') }, 'william').initiative![0].priority).toBe('critical');
  });
  it('24: on a row with no `phrase` line', () => {
    for (const body of ['hold their tongue', 'change mood to calm', 'first time\n      change mood to calm']) {
      expect(errors({ after: row('on taking, critical:', body) })).toEqual([
        '[analysis.initiative-priority-silent] This row says nothing, so a priority has no effect on it. Remove `critical`.',
      ]);
    }
  });
  it('is kept on a row that deflects, because the topic row says its line (GH #1039)', () => {
    const topics = 'define topics for William\n  about "manners":\n    phrase one\nend topics\n';
    const source = { after: topics + row('when the subject changes, high:', 'deflect to "manners"') };
    expect(errors(source)).toEqual([]);
    expect(person(source, 'william').initiative![0].priority).toBe('high');
  });
  it('is kept on a row whose `phrase` line stands inside a block', () => {
    for (const body of ['first time\n      phrase one', 'select cycling\n      phrase one\n    or\n      phrase two\n    end select']) {
      expect(person({ after: row('on taking, critical:', body) }, 'william').initiative![0].priority).toBe('critical');
    }
  });
  it('25: a word that is neither on a conversation', () => {
    expect(errors({ after: thread(', urgent') })).toEqual([
      '[parse.conversation-strength] `urgent` is not a strength or a priority. The strengths are `passive`, `assertive` and `blocking`. The priorities are `critical`, `high`, `medium` and `low`.',
    ]);
  });
  it('25 and 27: one error each, with more words after it or none', () => {
    expect(errors({ after: thread(', urgent, high') })).toHaveLength(1);
    const lists = 'The strengths are `passive`, `assertive` and `blocking`. The priorities are `critical`, `high`, `medium` and `low`.';
    expect(errors({ after: thread(',') })).toEqual([`[parse.conversation-strength] Expected a strength or a priority after the comma. ${lists}`]);
    expect(errors({ after: thread(', blocking,') })).toEqual([
      '[parse.conversation-priority] Expected a priority after the comma. The priorities are `critical`, `high`, `medium` and `low`.',
    ]);
  });
  it('26: the priority before the strength', () => {
    expect(errors({ after: thread(', high, blocking') })).toEqual(['[parse.conversation-order] The strength goes before the priority: `blocking, high`.']);
  });
  it('27: an unknown word after the strength', () => {
    expect(errors({ after: thread(', blocking, urgent') })).toEqual([
      '[parse.conversation-priority] `urgent` is not a priority. The priorities are `critical`, `high`, `medium` and `low`.',
    ]);
  });
});

describe('the phrases of one row (D)', () => {
  it('two that can both apply are an error in a row and in a conclusion', () => {
    const two = 'phrase one when met\n    phrase two when William is interrupted';
    expect(errors({ after: row('on taking:', two) })[0]).toMatch(/^\[analysis\.phrase-overlap\] `one` \(line \d+\) and `two` can both match the same state/);
    expect(errors({ after: thread('', 'phrase one', two) })[0]).toMatch(/^\[analysis\.phrase-overlap\] `one` \(line \d+\) and `two` can both match the same state/);
  });
});

describe('the id of an `initiative` row (ADR-388 D2)', () => {
  const ids = (body: string) =>
    person({ after: `define initiative for William\n${body}end initiative\n` }, 'william').initiative!.map((r) => r.id);
  const taking = '  on taking:\n    phrase one\n';
  const met = '  on taking, when met:\n    phrase two\n';

  it('is the head, and a row written before it does not change it', () => {
    expect(ids(met)).toEqual(['william.initiative.on-taking-when-met']);
    expect(ids(`  on silence:\n    phrase three\n${met}`)).toEqual(['william.initiative.on-silence', 'william.initiative.on-taking-when-met']);
  });
  it('is in lower case, with a name’s spaces as hyphens', () => {
    expect(ids('  on taking, when Alice is in the Hall:\n    phrase two\n')).toEqual(['william.initiative.on-taking-when-alice-is-in-the-hall']);
  });
  it('leaves the priority out', () => {
    expect(ids('  on taking, high, when met:\n    phrase two\n')).toEqual(ids(met));
  });
  it('is numbered among identical heads only', () => {
    expect(ids(taking + met + taking)).toEqual(['william.initiative.on-taking#1', 'william.initiative.on-taking-when-met', 'william.initiative.on-taking#2']);
  });
});

describe('validateIR on IR the compiler did not make', () => {
  const codes = (change: (william: IREntity) => void) => {
    const { ir } = compile(story({ william: 'interrupts Alice', after: row('on taking:') }));
    expect(validateIR(ir).filter((d) => d.severity === 'error')).toEqual([]);
    change(ir.entities.find((e) => e.id === 'william')!);
    return validateIR(ir).filter((d) => d.severity === 'error').map((d) => d.code);
  };
  it('refuses an `interrupts` line that names a thing or its owner', () => {
    expect(codes((w) => { w.character!.interrupts[0].target = 'lamp'; })).toEqual(['analysis.interrupts-target']);
    expect(codes((w) => { w.character!.interrupts[0].target = 'william'; })).toEqual(['analysis.interrupts-target']);
  });
  it('refuses a row with no id, or with another row’s', () => {
    expect(codes((w) => { w.initiative![0].id = ''; })).toEqual(['analysis.initiative-row-id']);
    expect(codes((w) => { w.initiative!.push(w.initiative![0]); })).toEqual(['analysis.initiative-row-id']);
  });
});

describe('phrase names in the two new places (ADR-415)', () => {
  const source = story({ william: 'interrupts Alice:\n  phrase cut-in', alice: 'say to the player:\n  phrase one when met\n  phrase two' });
  const lineOf = (text: string) => source.split('\n').findIndex((l) => l.trim() === text) + 1;

  it('are recorded as uses, on exactly the name', () => {
    const { ir } = compile(source);
    for (const [name, text] of [['cut-in', 'phrase cut-in'], ['one', 'phrase one when met'], ['two', 'phrase two']]) {
      const use = ir.phrases.uses.find((u) => u.name === name && u.span.line === lineOf(text))!;
      const written = source.split('\n')[use.span.line - 1].slice(use.span.column - 1, use.span.endColumn - 1);
      expect(written).toBe(name);
    }
  });
  it('are offered while the author types', () => {
    for (const text of ['phrase cut-in', 'phrase two']) {
      const line = lineOf(text);
      const answer = complete({ story: source, line, column: source.split('\n')[line - 1].length + 1 });
      expect(answer.quiet).toBe(false);
      expect(answer.entries.map((e) => e.label)).toEqual([...PHRASES].sort());
    }
  });
});
