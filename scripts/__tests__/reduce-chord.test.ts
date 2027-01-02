/**
 * reduce-chord.test.ts — the script that moves the repository's Chord from one
 * syntax to the next (ADR-423): what it takes out, what it leaves alone, and
 * that its comparison reports a compiled form that changed.
 *
 * Public interface: none (run by `pnpm test:scripts`).
 * Owner context: repository tooling for the ADR-423 build.
 */
import { spawnSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { afterAll, beforeEach, describe, expect, it } from 'vitest';
import { compileRecord, countForms, differences, isLeftOut, kindOf, oppositeOf, REWRITES, rewriteEndLines, rewriteFences, rewriteInline, rewriteNames, rewriteActs, rewriteDefaultResponses, rewriteFeelings, rewriteQuestions, rewriteBareAsking, rewriteUnfinished, rewriteRequirements, rewriteSurfacesAt, rewriteSecondWith, rewriteTraitStates, withoutPositions } from '../reduce-chord.mjs';

const REPO = resolve(dirname(fileURLToPath(import.meta.url)), '..', '..');
const SCRIPT = join(REPO, 'scripts/reduce-chord.mjs');
const chord = createRequire(import.meta.url)(join(REPO, 'packages/chord/dist/index.js'));

/** A story of one room whose bell is rung, with the text it prints; `closing` writes it with the old `end` lines. */
const story = (text: string, { more = '', closing = false } = {}): string => {
  const closed = (line: string): string => (closing ? `${line}\n` : '');
  return `story
  title: Bell
  authors:
    Test
  id: bell

create the Porch
  a room

  A porch.
${more}
create the bell
  a thing, singular
  in the Porch

  on the player pushing
    phrase rung
${closed('  end on')}
create the ringer
  a person, playable
  in the Porch

before the game starts
  change the player to the ringer
${closed('end before')}
define phrase rung
  ${text}
${closed('end phrase')}`;
};

describe('the rewrite for names', () => {
  const names = (text: string): string => rewriteNames(text).text;

  it('gives a thing `a`, `an` or `some`, by its `singular` or `plural`, and leaves that line', () => {
    expect(names('create the lamp\n  a thing, singular\n')).toBe('create a lamp\n  a thing, singular\n');
    expect(names('create the ukulele\n  a thing, singular\n')).toBe('create a ukulele\n  a thing, singular\n');
    expect(names('create the uninhabited island\n  a thing, singular\n')).toBe('create an uninhabited island\n  a thing, singular\n');
    expect(names('create the oil can aka can\n  a container, singular\n')).toBe('create an oil can aka can\n  a container, singular\n');
    expect(names('create the signs\n  a thing\n  scenery, plural\n')).toBe('create some signs\n  a thing\n  scenery, plural\n');
  });

  it('takes `proper` off, and the article with it', () => {
    expect(names('create the Colonel\n  a person, proper, vain\n')).toBe('create Colonel\n  a person, vain\n');
    expect(names('create Ann\n  a person\n  proper\n  in the Hall\n')).toBe('create Ann\n  a person\n  in the Hall\n');
  });

  it('leaves rooms, regions and a person created with `the`', () => {
    const text = 'create the Hall\n  a room\n\ncreate the North\n  a region\n\ncreate the porter\n  a person\n';
    expect(rewriteNames(text)).toEqual({ text, changed: 0, left: [] });
  });

  it('makes a section of a bracketed list, and keeps the other settings', () => {
    expect(names('create a guard\n  a person, patrol with route [the Hall, Mill Road] and wait-turns 2\n  in the Hall\n'))
      .toBe('create a guard\n  a person, patrol with wait-turns 2\n  route\n    the Hall\n    Mill Road\n  in the Hall\n');
  });

  it('reads the Chord in a test, and never takes one block for the next', () => {
    expect(names("'create the lamp\\n  a thing, singular\\n'")).toBe("'create a lamp\\n  a thing, singular\\n'");
    const sum = "'create Tobias\\n' +\n'  a person\\n' +\n'create Greta\\n' +\n'  a person, proper\\n' +\n'  A woman.\\n'";
    expect(names(sum)).toBe(sum.replace(', proper', ''));
  });

  it('leaves a thing that says neither number, and reports it', () => {
    expect(rewriteNames('create the rock\n  a thing\n').left).toEqual([{ line: 1, text: 'create the rock' }]);
  });
});

describe('the rewrite for requirements', () => {
  const requirements = (text: string): string => rewriteRequirements(text).text;

  it('says the opposite of a condition', () => {
    const table: Array<[string, string]> = [
      ['the jar is dry', 'the jar is not dry'],
      ['the jar is not dry', 'the jar is dry'],
      ['the player has the jar', 'not the player has the jar'],
      ['not the player has the jar', 'the player has the jar'],
      ['any stray-crate', 'no stray-crate'],
      ['no stray-crate', 'any stray-crate'],
      ['air is at most 6', 'not air is at most 6'],
      ['it is low or it is flat', 'not (it is low or it is flat)'],
      ['not (it is low or it is flat)', 'it is low or it is flat'],
    ];
    for (const [condition, opposite] of table) expect(oppositeOf(condition)).toBe(opposite);
  });

  it('makes a clause of each reason, in order, and gives the last the opposite of the one above it', () => {
    expect(rewriteRequirements('  on the player pouring\n    the player must have the jar: no-jar\n    refuse when the jar is dry: jar-dry\n    phrase poured\n')).toEqual({
      text: '  on the player pouring while not the player has the jar\n    refuse no-jar\n\n  on the player pouring while the jar is dry\n    refuse jar-dry\n\n  on the player pouring while the jar is not dry\n    phrase poured\n',
      changed: 2,
      left: [],
    });
  });

  it('keeps the clause\'s own `while` on every clause it makes', () => {
    expect(requirements('  on the player pushing while calm or late\n    refuse when the crate is tied: tied-down\n    phrase slides\n'))
      .toBe('  on the player pushing while (calm or late) and the crate is tied\n    refuse tied-down\n\n  on the player pushing while (calm or late) and the crate is not tied\n    phrase slides\n');
  });

  it('makes rows of a list in a topic row, on the same topic', () => {
    expect(requirements('  about "the lift":\n    refuse when the porter is asleep: snores\n    phrase lift-told\n'))
      .toBe('  about "the lift" while the porter is asleep:\n    refuse snores\n  about "the lift" while the porter is not asleep:\n    phrase lift-told\n');
  });

  it('keeps an action\'s grammar lines, and puts its body in the last clause', () => {
    expect(requirements('define action tolling\n  grammar\n    toll the target\n  refuse when the bell is cracked: cracked\n  otherwise refuse no-toll\n  phrase tolls\n'))
      .toBe('define action tolling\n  grammar\n    toll the target\n  otherwise refuse no-toll\n\n  on the player tolling while the bell is cracked\n    refuse cracked\n\n  on the player tolling while the bell is not cracked\n    phrase tolls\n');
  });

  it('leaves `must be any`, a `must` with an `or` and a head with `, once` to a person', () => {
    const lists = [
      '  on the player showing\n    it must be any treasure: dull\n',
      '  on the player showing\n    it must be gold or silver: dull\n',
      '  on the player showing, once\n    refuse when it is dull: dull\n',
    ];
    for (const text of lists) expect(rewriteRequirements(text)).toEqual({ text, changed: 0, left: [{ line: 1, text: text.split('\n')[0].trim() }] });
  });

  it('leaves a slot\'s reach and text with no old line, and changes nothing the second time', () => {
    const reach = 'define action tolling\n  grammar\n    toll the target\n  the target must be reachable\n';
    expect(rewriteRequirements(reach)).toEqual({ text: reach, changed: 0, left: [] });
    const once = requirements('  on the player pushing\n    refuse when the crate is tied: tied-down\n    phrase slides\n');
    expect(rewriteRequirements(once)).toEqual({ text: once, changed: 0, left: [] });
  });

  it('reports a list written in a one-line string inside a test', () => {
    const source = "const line = '    refuse when calm: seized';";
    expect(REWRITES.requirements.inline!(source)).toEqual({ text: source, changed: 0, left: [{ line: 1, text: source }] });
  });
});

describe('the rewrite for acts', () => {
  const inBlock = (create: string, line: string) => rewriteActs(`create ${create}\n  a person\n\n  ${line}\n    phrase said\n`).text.split('\n')[3].trim();

  it('takes out the underscore, and names who is asked', () => {
    expect(inBlock('a lamp', 'on the player switching_on, touching while it is dark')).toBe('on the player switching on, touching while it is dark');
    expect(inBlock('Ozzie aka driver', 'on the player asking_for the jumper lead while Ozzie is gloomy')).toBe('on the player asking Ozzie for the jumper lead while Ozzie is gloomy');
    expect(inBlock('the grocer', 'on the player asking_for')).toBe('on the player asking the grocer for anything');
  });

  it('names the owner where the head had only the second thing', () => {
    expect(inBlock('a lemon', 'after the player giving to Slate')).toBe('after the player giving the lemon to Slate');
    expect(inBlock('a waiting slip', 'after the player showing for Corvin')).toBe('after the player showing the waiting slip to Corvin');
    expect(rewriteActs('define trait sharp\n  on the player throwing at the gong\n').text).toBe('define trait sharp\n  on the player throwing it at the gong\n');
  });

  it('leaves a value, a sound and a head with one thing as they are', () => {
    for (const head of ['on the player setting to noon', 'after hearing the bell', 'on the player giving the coin', 'on every turn while dusk']) expect(inBlock('a dial', head)).toBe(head);
  });

  it('leaves a role head, and asking in a thing\'s block, to a person', () => {
    const role = 'create a cask\n  a thing\n\n  on the player taking anything as the taker\n    refuse no\n';
    const asked = 'create a cask\n  a thing\n\n  on the player asking_for\n    refuse no\n';
    for (const text of [role, asked]) expect(rewriteActs(text)).toEqual({ text, changed: 0, left: [{ line: 4, text: text.split('\n')[3].trim() }] });
  });

  it('writes an action\'s name in words, and changes nothing the second time', () => {
    const once = rewriteActs('extend action looking_under\n  grammar\n    peer under the thing\n').text;
    expect(once).toContain('extend action looking under');
    expect(rewriteActs(once)).toEqual({ text: once, changed: 0, left: [] });
  });
});

describe('the rewrite for default responses', () => {
  const action = (lines: string) => `define action tolling\n  grammar\n    toll\n    toll the target with the hammer\n${lines}  phrase tolls\n`;

  it('makes one block of both lines, where the first of them stood', () => {
    expect(rewriteDefaultResponses(action('  refuse without target: toll-what\n  the target must be reachable\n  otherwise refuse no-toll\n'))).toEqual({
      text: action('  default responses\n    nothing named:\n      phrase toll-what\n    no answer:\n      phrase no-toll\n  the target must be reachable\n'),
      changed: 2,
      left: [],
    });
  });

  it('leaves an action that asks for its second thing by name to a person', () => {
    const text = action('  refuse without hammer: with-what\n  otherwise refuse no-toll\n');
    expect(rewriteDefaultResponses(text)).toEqual({ text, changed: 0, left: [{ line: 1, text: 'define action tolling' }] });
  });

  it('leaves an action with two lines of one kind to a person', () => {
    const text = action('  refuse without target: one\n  refuse without target: two\n');
    expect(rewriteDefaultResponses(text)).toEqual({ text, changed: 0, left: [{ line: 1, text: 'define action tolling' }] });
  });

  it('changes nothing the second time, and nothing outside an action', () => {
    const once = rewriteDefaultResponses(action('  otherwise refuse no-toll\n')).text;
    expect(rewriteDefaultResponses(once)).toEqual({ text: once, changed: 0, left: [] });
    const prose = 'create the bell\n  a thing\n\n  otherwise refuse no-toll\n';
    expect(rewriteDefaultResponses(prose)).toEqual({ text: prose, changed: 0, left: [] });
  });

  it('reports a line written in a one-line string inside a test', () => {
    const source = "const line = '  otherwise refuse no-toll\\n';";
    expect(REWRITES['default-responses'].inline!(source)).toEqual({ text: source, changed: 0, left: [{ line: 1, text: source }] });
  });
});

describe('the rewrite for a trait\'s states', () => {
  it('gives the line the trait\'s own name, and leaves a thing\'s line alone', () => {
    const text = 'define trait wound-up\n  states, reversible: slack, tight\n\ncreate a toy\n  a thing, singular, wound-up\n  states: whole, dented\n';
    expect(rewriteTraitStates(text)).toEqual({ text: text.replace('  states, reversible', '  wound-up states, reversible'), changed: 1, left: [] });
  });

  it('leaves a second line of one trait to a person, and changes nothing the second time', () => {
    const two = rewriteTraitStates('define trait toy\n  states: slack, tight\n  states: whole, dented\n');
    expect(two).toMatchObject({ changed: 1, left: [{ line: 3, text: 'states: whole, dented' }] });
    const once = rewriteTraitStates('define trait toy\n  states: slack, tight\n').text;
    expect(rewriteTraitStates(once)).toEqual({ text: once, changed: 0, left: [] });
  });

  it('reports a trait written in a one-line string inside a test', () => {
    const source = "const line = 'define trait toy\\n  states: slack, tight\\n';";
    expect(REWRITES['trait-states'].inline!(source)).toEqual({ text: source, changed: 0, left: [{ line: 1, text: source }] });
  });
});

describe('the rewrite for passed values', () => {
  it('joins every value after the first with `and`, and changes nothing the second time', () => {
    const text = '    phrase the-time with hours = hour with minutes = the minute when late\n    phrase one with a = 1\n  They went with a = b with c = d.\n';
    const once = rewriteSecondWith(text);
    expect(once).toEqual({ text: text.replace('hour with minutes', 'hour and minutes'), changed: 1, left: [] });
    expect(rewriteSecondWith(once.text)).toEqual({ text: once.text, changed: 0, left: [] });
  });
});

describe('the rewrite for questions', () => {
  it('writes the name of whoever the block is for, and keeps the rest of the line', () => {
    const text = 'define topics for the old porter\n  about "x":\n    then asks why when it is late\n\ndefine conversation tale for Ann, passive\n  beat:\n    then invites more\n';
    const done = rewriteQuestions(text);
    expect(done).toEqual({ text: text.replace('then asks why', 'the old porter asks why').replace('then invites', 'Ann invites'), changed: 2, left: [] });
    expect(rewriteQuestions(done.text).changed).toBe(0);
  });

  it('reads the block from a string that begins in the middle of a line', () => {
    const text = "const A = `define exchange a for Ann\n  answer \"b\":\n    phrase c\n`;\nconst B = `define topics for Bob\n  about \"x\":\n    then asks why\n`;\n";
    expect(rewriteQuestions(text).text).toContain('    Bob asks why');
  });

  it('leaves a line in no such block, and one inside a one-line string, to a person', () => {
    expect(rewriteQuestions('create Ann\n  a person\n    then asks why\n').left).toEqual([{ line: 3, text: 'then asks why' }]);
    expect(rewriteQuestions("const a = '    phrase b\\n    then asks why\\n';\n")).toMatchObject({ changed: 0, left: [{ line: 1 }] });
  });
});

describe('the rewrite for feelings', () => {
  it('takes `feels` off a line and a condition', () => {
    const text = 'create Ann\n  a person\n  feels wary of Bob\n  feels likes toward the cat\n  feels neutral toward Cy\n\n  phrase detail while Ann feels trusts toward Bob:\n    It feels likely.\n';
    const done = rewriteFeelings(text);
    expect(done.text).toBe('create Ann\n  a person\n  is wary of Bob\n  likes the cat\n  is neutral toward Cy\n\n  phrase detail while Ann trusts Bob:\n    It feels likely.\n');
    expect(done).toMatchObject({ changed: 4, left: [] });
    expect(rewriteFeelings(done.text).changed).toBe(0);
  });

  it('names whoever the block is for, and lists each changed feeling for a person', () => {
    const text = 'create the old porter aka porter\n  a person\n\n  after the player waiting\n    change mood to angry\n\ndefine topics for Ann\n  about "x":\n    change feeling toward the cat to wary of when it is late\n';
    const done = rewriteFeelings(text);
    expect(done.text).toContain("    change the old porter's mood to angry\n");
    expect(done.text).toContain('    make Ann wary of the cat when it is late\n');
    expect(done.left).toEqual([{ line: 9, text: 'does the old feeling end? change feeling toward the cat to wary of when it is late' }]);
  });

  it('leaves a mood in no person\'s block to a person', () => {
    expect(rewriteFeelings('define trait moody\n  on every turn\n    change mood to sad\n')).toMatchObject({ changed: 0, left: [{ line: 3 }] });
  });
});

describe('the rewrite for the unfinished features', () => {
  it('takes out each line and block, and leaves the rest as it was', () => {
    const text = 'define profile fevered\n  lucidity episodic\n\ndefine code rule\n  never lies\n  protects Bob\n\ncreate Ann\n  a person\n  cognitive-profile fevered\n  never harms, except to protect Bob\n  honor before anyone\n  temperament honor over fear\n\n  She protects nobody.\n';
    const done = rewriteUnfinished(text);
    expect(done.text).toBe('define code rule\n  never lies\n\ncreate Ann\n  a person\n  never harms\n\n  She protects nobody.\n');
    expect(done.left).toEqual([]);
    expect(rewriteUnfinished(done.text).changed).toBe(0);
  });

  it('keeps what else a temperament weighs, its name and its state', () => {
    const one = (line: string): string => rewriteUnfinished(`create Ann\n  a person\n${line}\n`).text.split('\n')[2];
    expect(one('  temperament honor over fear and duty over desire while calm')).toBe('  temperament duty over desire while calm');
    expect(one('  temperament steady with honor over fear')).toBe('  temperament steady');
    expect(one('  temperament duty over fear')).toBe('  temperament duty over fear');
  });

  it('leaves a line it cannot read to a person', () => {
    expect(rewriteUnfinished('create Ann\n  temperament honor over courage\n')).toMatchObject({ changed: 0, left: [{ line: 2 }] });
  });
});

describe('the rewrite for a bare clause on asking', () => {
  const ann = (clause: string, more = ''): string => `create Ann aka old Ann\n  a person\n\n${clause}\n${more}\ndefine topics for Ann\n  about "x": phrase b\n`;

  it('makes one phrase line the person\'s `no answer:`', () => {
    for (const head of ['on the player asking', 'on the player telling', 'on the player asking, telling']) {
      const done = rewriteBareAsking(ann(`  ${head}\n    phrase shrugs`));
      expect(done).toEqual({ text: ann('  default responses\n    no answer:\n      phrase shrugs'), changed: 1, left: [] });
    }
  });

  it('leaves every other to a person: a `while`, two lines, `after`, two clauses, no topics', () => {
    for (const clause of ['  on the player asking while Ann is up\n    phrase a', '  on the player asking\n    phrase a\n    move Ann to the Hall', '  after the player asking\n    phrase a', '  on the player asking, telling, talking\n    phrase a']) {
      expect(rewriteBareAsking(ann(clause))).toMatchObject({ text: ann(clause), changed: 0, left: [{ line: 4 }] });
    }
    expect(rewriteBareAsking(ann('  on the player asking\n    phrase a\n\n  on the player telling\n    phrase b'))).toMatchObject({ changed: 0, left: [{ line: 4 }, { line: 7 }] });
    expect(rewriteBareAsking('create Ann\n  a person\n\n  on the player asking\n    phrase a\n')).toMatchObject({ changed: 0, left: [{ line: 4 }] });
  });

  it('does not take a state that is called asking for the act', () => {
    expect(rewriteBareAsking(ann('  on the player opening while Ann is asking\n    phrase a'))).toMatchObject({ changed: 0, left: [] });
  });
});

describe('the rewrite for surfaces', () => {
  it('changes the word before each name the compiler points at, and no other', () => {
    const text = 'phrase a when the lamp is in the shelf and the coin is not in shelf and the cup is in the box';
    const at = [{ line: 1, column: text.indexOf('shelf') + 1 }, { line: 1, column: text.lastIndexOf('shelf') + 1 }];
    expect(rewriteSurfacesAt(text, at)).toEqual({ text: 'phrase a when the lamp is on the shelf and the coin is not on shelf and the cup is in the box', changed: 2, left: [] });
  });

  it('leaves a place it cannot find the word before to a person', () => {
    expect(rewriteSurfacesAt('the shelf', [{ line: 1, column: 5 }])).toEqual({ text: 'the shelf', changed: 0, left: [{ line: 1, text: 'the shelf' }] });
  });
});

describe('the rewrite for end lines', () => {
  it('takes out each line that closes a block, and nothing else', () => {
    const done = rewriteEndLines('create the bell\n  a thing\n\n  on the player pushing\n    select randomly\n      phrase one\n    or\n      phrase two\n    end select\n  end on\n\ncreate the rope\n  a thing\n');
    expect(done.text).toBe('create the bell\n  a thing\n\n  on the player pushing\n    select randomly\n      phrase one\n    or\n      phrase two\n\ncreate the rope\n  a thing\n');
    expect(done.changed).toBe(2);
    expect(done.left).toEqual([]);
  });

  it('drops one of two blank lines it brings together', () => {
    expect(rewriteEndLines('define phrase a\n  One.\n\nend phrase\n\ndefine phrase b\n').text).toBe('define phrase a\n  One.\n\ndefine phrase b\n');
  });

  it('leaves a prose line that begins with the word, and reports it', () => {
    const text = 'create the lane\n  a room\n\n  The lane runs to the\n  end of the orchard.\n';
    const done = rewriteEndLines(text);
    expect(done.text).toBe(text);
    expect(done.changed).toBe(0);
    expect(done.left).toEqual([{ line: 5, text: 'end of the orchard.' }]);
  });

  it('leaves the `end text` of a transcript', () => {
    expect(rewriteEndLines('text\nend text\n').text).toBe('text\nend text\n');
  });

  it('changes a page only inside its Chord blocks', () => {
    const page = 'Write `end on`.\n\n```chord\n  on the player pushing\n    phrase a\n  end on\n```\n\n```text\nend on\n```\n';
    const done = rewriteFences(page, rewriteEndLines);
    expect(done.text).toBe('Write `end on`.\n\n```chord\n  on the player pushing\n    phrase a\n```\n\n```text\nend on\n```\n');
    expect(done.changed).toBe(1);
  });
});

describe('the rewrite for Chord inside a test', () => {
  const cases: [string, string, string][] = [
    ['a line of a template', 'const a = `\n  on the player pushing\n    phrase a\n  end on\n`;', 'const a = `\n  on the player pushing\n    phrase a\n`;'],
    ['the last line of a template', 'const a = `define phrase a\n  One.\nend phrase`;', 'const a = `define phrase a\n  One.`;'],
    ['a string of a list', "const a = [\n  '    phrase a',\n  '  end on',\n  '',\n];", "const a = [\n  '    phrase a',\n  '',\n];"],
    ['the last string of a list on one line', "join(['define sound a', '  heard: A.', 'end sound'])", "join(['define sound a', '  heard: A.'])"],
    ['the last string of a sum', "const a =\n  '    phrase a\\n' +\n  '  end on\\n';", "const a =\n  '    phrase a\\n';"],
    ['the last string of a sum that closes on the next line', "f(\n  '    phrase a\\n' +\n  '  end on\\n'\n);", "f(\n  '    phrase a\\n'\n);"],
    ['between two line ends in one string', "const a = '    phrase a\\n  end on\\n\\ncreate';", "const a = '    phrase a\\n\\ncreate';"],
  ];
  it.each(cases)('%s', (_name, before, after) => {
    const done = rewriteInline(before);
    expect(done.text).toBe(after);
    expect(done.changed).toBe(1);
    expect(done.left).toEqual([]);
  });

  it('leaves what a test says about an end line, and reports it', () => {
    const text = "expect(message).toContain('end after');";
    expect(rewriteInline(text)).toEqual({ text, changed: 0, left: [{ line: 1, text }] });
  });
});

describe('the command that rewrites files', () => {
  const root = mkdtempSync(join(tmpdir(), 'reduce-chord-root-'));
  afterAll(() => rmSync(root, { recursive: true, force: true }));
  const inside = 'stories/bell/bell.story';
  const outside = 'branch-stories/secret-letter/bell.story';
  const other = 'stories/other/other.story';
  const text = story('It rings.', { closing: true });
  const without = text.split('\n').filter((line) => !/^\s*end (on|before|phrase)$/.test(line)).join('\n');
  const onDisk = (file: string): string => readFileSync(join(root, file), 'utf8');
  const rewrite = (...more: string[]) => spawnSync('node', [SCRIPT, 'rewrite', 'end-lines', '--root', root, ...more], { encoding: 'utf8' });

  beforeEach(() => {
    spawnSync('git', ['init', '--quiet', root]);
    for (const file of [inside, outside, other]) {
      mkdirSync(dirname(join(root, file)), { recursive: true });
      writeFileSync(join(root, file), text);
    }
  });

  it('writes nothing without --write, and says what it would change', () => {
    const done = rewrite();
    expect(done.stdout).toContain('chord: 6 to change in 2 files');
    expect(done.stdout).toContain('Nothing was written');
    for (const file of [inside, outside, other]) expect(onDisk(file)).toBe(text);
  });

  it('writes each file of the set with --write, and never one that is left out', () => {
    const done = rewrite('--write');
    expect(done.status).toBe(0);
    expect(onDisk(inside)).toBe(without);
    expect(onDisk(other)).toBe(without);
    expect(onDisk(outside)).toBe(text);
  });

  it('stays within the paths it is given', () => {
    rewrite('--write', join(root, 'stories/bell'));
    expect(onDisk(inside)).toBe(without);
    expect(onDisk(other)).toBe(text);
  });

  it('changes nothing for a rewrite it does not have', () => {
    const done = spawnSync('node', [SCRIPT, 'rewrite', 'no-such-rewrite', '--write', '--root', root], { encoding: 'utf8' });
    expect(done.status).toBe(2);
    expect(onDisk(inside)).toBe(text);
  });
});

describe('the comparison', () => {
  const scratch = mkdtempSync(join(tmpdir(), 'reduce-chord-'));
  afterAll(() => rmSync(scratch, { recursive: true, force: true }));
  /** Compare two sources through the command, as a phase does. */
  const compare = (name: string, before: string, after: string): { status: number | null; stdout: string } => {
    for (const [side, source] of [['before', before], ['after', after]]) {
      const file = join(scratch, name, side, 'bell.story.json');
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, JSON.stringify(compileRecord(chord, source)));
    }
    return spawnSync('node', [SCRIPT, 'compare', join(scratch, name, 'before'), join(scratch, name, 'after')], { encoding: 'utf8' });
  };

  it('passes a story whose lines only moved', () => {
    const moved = compare('moved', story('It rings.'), story('It rings.').replace('\ncreate the bell', '\n\n\ncreate the bell'));
    expect(moved.stdout).toContain('1 files compared, 0 differ');
    expect(moved.status).toBe(0);
  });

  it('reports a story whose compiled form changed', () => {
    const changed = compare('changed', story('It rings.'), story('It cracks.'));
    expect(changed.stdout).toContain('bell.story');
    expect(changed.stdout).toContain('It cracks.');
    expect(changed.status).toBe(1);
  });

  it('passes a broken story whose errors only moved, and reports one whose errors changed', () => {
    const broken = story('It rings.').replace('phrase rung\n', 'phrase missing\n');
    expect(compileRecord(chord, broken)).toEqual({ errors: [{ code: 'analysis.missing-phrase', at: 'phrase missing' }] });
    expect(compare('broken-moved', broken, broken.replace('\ncreate the bell', '\n\ncreate the bell')).status).toBe(0);
    const other = compare('broken-changed', broken, broken.replace('phrase missing\n', 'phrase absent\n'));
    expect(other.stdout).toContain('phrase absent');
    expect(other.status).toBe(1);
  });

  it('takes positions out and keeps a thing named for one', () => {
    expect(withoutPositions({ span: { line: 1 }, nameSpan: { line: 2 }, spanner: { id: 'spanner' } })).toEqual({ spanner: { id: 'spanner' } });
    expect(differences({ a: [1, 2] }, { a: [1, 3] })).toEqual([{ at: 'a.1', before: 2, after: 3 }]);
  });
});

describe('the set and the census', () => {
  it('leaves out the Secret Letter, the published editions and finished plans', () => {
    for (const file of ['branch-stories/secret-letter/secret-letter.story', 'docs/work/archive/a/b.story', 'website/public/chord-manual/a.story', 'tutorials/relighting/a.story']) expect(isLeftOut(file)).toBe(true);
    for (const file of ['branch-stories/fernhill/fernhill.story', 'test-stories/lodge/lodge.story', 'website/src/app/chord/guide/a/content.mdx']) expect(isLeftOut(file)).toBe(false);
  });

  it('knows what each file is', () => {
    expect(kindOf('a/b.chord')).toBe('chord');
    expect(kindOf('website/src/app/chord/guide/a/content.mdx')).toBe('guide');
    expect(kindOf('website/src/app/learn/fernhill/a/content.mdx')).toBe('guide');
    expect(kindOf('website/src/app/playground/examples.ts')).toBe('inline');
    expect(kindOf('stories/a/a.tests/x.json')).toBe('tree');
    expect(kindOf('packages/chord/tests/parser.test.ts')).toBe('inline');
    expect(kindOf('packages/chord/src/parser.ts')).toBeNull();
  });

  it('counts each old form, in a file and inside a string', () => {
    expect(countForms('create Ann\n  a person, proper\n  states: up, down\n  states: in, out\n\n  on the player asking while Ann is up\n    refuse when Ann is down: no\n  end on\n', 'chord')).toEqual({
      'proper (1)': 1, 'two states lines with no name (13)': 1, 'bare asking or telling (29)': 1, 'refuse when (8)': 1, 'end line (38)': 1,
    });
    expect(countForms("const a = '  on the player pushing\\n    then asks why\\n  end on\\n';", 'inline')).toEqual({ 'then asks or invites (23)': 1, 'end line (38)': 1 });
  });

  it('does not count the new forms', () => {
    expect(countForms('create Ann\n  a person\n  mood states: up, down\n  place states: in, out\n\n  on the player asking Ann about anything while Ann is up\n    refuse no\n\n  on the player asking Ann for the key\n    refuse no\n', 'chord')).toEqual({});
  });
});
