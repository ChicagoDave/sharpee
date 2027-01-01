/**
 * forms.test.mjs — proves the map checker reports each defect it exists to
 * find, by its own rule, and that forms are counted where they stand and not
 * where their words are only read by the player.
 *
 * Run: node --test docs/work/chord-elegance/tools/forms.test.mjs
 * Owner context: docs/work/chord-elegance.
 */
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { partsOf, readGrammar } from './ebnf.mjs';
import { MAP, areaOfEntry, checkCited, checkMap, checkReport, corpusEntries, countUse, formsNamed, vocabulary } from './forms.mjs';
import { readFriction } from './lib.mjs';
import { conditionOf, matches, readLines } from './story-lines.mjs';

const fixture = (name) => readFileSync(new URL(`./fixtures/examination/${name}`, import.meta.url), 'utf8');
const sound = JSON.parse(fixture('sound-map.json'));
const report = fixture('area-report.md');
const entries = readFriction(fixture('friction.md')).map((one) => ({ ...one, story: 'e001-lamps', id: `e001-${one.id}` }));
const against = { productions: readGrammar(fixture('map.ebnf')), pages: ['world/lamps', 'world/bells'], words: new Set(['lamp']), entries };

const found = (problems) => problems.map((one) => [one.rule, one.at]);
/** Check a copy of the sound map with one change made to it. */
const mapRules = (change, other = {}) => { const map = structuredClone(sound); change(map); return found(checkMap(map, { ...against, ...other })); };
const plant = (from, to) => { assert.ok(report.includes(from), from); return report.replace(from, to); };
const reportRules = (text) => found(checkReport(sound, 'sounds', text, entries));

test('the parts of a production are its alternatives and the choices that open them, without what is optional', () => {
  assert.deepEqual(partsOf(against.productions.find((one) => one.name === 'statement')), ['ring WORD', 'raise WORD', 'lower WORD']);
});

test('a map with nothing wrong passes', () => {
  assert.deepEqual(mapRules(() => {}), []);
});

test('a production in no form is reported, and so is a part of one', () => {
  assert.deepEqual(mapRules((map) => { map.forms[0].covers = []; }), [['in-no-form', 'create']]);
  assert.deepEqual(mapRules((map) => { map.forms[2].covers.pop(); }), [['in-no-form', 'statement "lower WORD"']]);
});

test('a production in two forms is reported', () => {
  assert.deepEqual(mapRules((map) => { map.forms[1].covers.push('create'); }), [['in-two-forms', 'create']]);
});

test('a form that names a production, a part or a page that is not there is reported', () => {
  assert.deepEqual(mapRules((map) => { map.forms[0].covers.push('lamp-line'); }), [['unknown-production', 'create']]);
  assert.deepEqual(mapRules((map) => { map.forms[0].covers.push('statement "sing"'); }), [['unknown-part', 'create']]);
  assert.deepEqual(mapRules((map) => { map.forms[0].covers.push('WORD'); }), [['plumbing-covered', 'create']]);
  assert.deepEqual(mapRules((map) => { map.forms[0].guide = ['world/ships']; }), [['guide-page', 'create']]);
});

test('a form with no area, no finder or an id used twice is reported', () => {
  assert.deepEqual(mapRules((map) => { map.forms[0].area = 'ships'; }), [['form-area', 'create']]);
  assert.deepEqual(mapRules((map) => { map.forms[0].find = []; }), [['no-finder', 'create']]);
  assert.deepEqual(mapRules((map) => { map.forms[2].id = 'bell'; }), [['duplicate-form', 'bell']]);
});

test('a word of the language in no form, or in two, is reported', () => {
  assert.deepEqual(mapRules(() => {}, { words: new Set(['lamp', 'sail']) }), [['word', 'sail']]);
  assert.deepEqual(mapRules((map) => { map.forms[1].words = ['lamp']; }), [['word', 'lamp']]);
});

test('a guide page in no area, or in two, is reported', () => {
  assert.deepEqual(mapRules(() => {}, { pages: [...against.pages, 'world/ships'] }), [['page-area', 'world/ships']]);
  assert.deepEqual(mapRules((map) => { map.areas[0].pages.push('world/bells'); }), [['page-area', 'world/bells']]);
});

test('a friction entry in no area is reported', () => {
  const stray = { ...entries[0], id: 'e001-F9', fields: { ...entries[0].fields, topic: 'world/ships' } };
  assert.deepEqual(mapRules(() => {}, { entries: [...entries, stray] }), [['entry-area', 'e001-F9']]);
});

test('an entry placed by hand needs to exist, to have an area and to have a reason', () => {
  assert.deepEqual(mapRules((map) => { map.placed.push({ entry: 'e001-F7', area: 'things', why: 'a reason' }); }), [['placed', 'e001-F7']]);
  assert.deepEqual(mapRules((map) => { map.placed[0].area = 'ships'; }), [['placed', 'e001-F2']]);
  assert.deepEqual(mapRules((map) => { delete map.placed[0].why; }), [['placed', 'e001-F2']]);
});

test('an entry falls in the area it is placed in, before that of its topic, and names forms by its construct', () => {
  assert.deepEqual(entries.map((one) => areaOfEntry(sound, one)), ['things', 'sounds', 'sounds']);
  assert.deepEqual(entries.map((one) => formsNamed(sound, one)), [['create'], [], []]);
});

test('a report with every form and every entry passes', () => {
  assert.deepEqual(reportRules(report), []);
});

test('a form with no verdict, or a verdict that is not one of the four, is reported', () => {
  assert.deepEqual(reportRules(plant('- Verdict: keep. It reads well.\n', '')), [['no-verdict', 'bell']]);
  assert.deepEqual(reportRules(plant('- Verdict: keep. It', '- Verdict: perhaps. It')), [['no-verdict', 'bell']]);
  assert.deepEqual(reportRules(plant('merge into `bell`', 'merge into `gong`')), [['no-verdict', 'level']]);
});

test('a form left out of the report, or with a field left out, is reported', () => {
  assert.deepEqual(reportRules(plant('### `level`', '### `gong`')), [['form-entry', 'level'], ['form-entry', 'gong']]);
  assert.deepEqual(reportRules(plant('- Ledger rows: L2.\n', '')), [['missing-field', 'bell']]);
});

test('an entry left uncited is reported, and a longer id does not stand for a shorter one', () => {
  assert.deepEqual(reportRules(plant('e001-F2 (cannot-be-said), ', '')), [['uncited-entry', 'e001-F2']]);
  assert.deepEqual(found(checkCited('cannot-be-said', 'e001-F12, e001-F21', entries)), [['uncited-entry', 'e001-F2']]);
  assert.deepEqual(checkCited('cannot-be-said', 'see e001-F2.', entries), []);
});

test('a source is read as code and prose, each code line with the blocks it stands in', () => {
  const lines = readLines(fixture('lines.story'));
  const at = (code) => lines.find((one) => one.code.startsWith(code));
  assert.deepEqual(at('phrase bell-rings').above, ['on the player ringing', 'create the bell']);
  assert.equal(at('phrase bell-rings').proseBelow, true);
  assert.equal(at('on the player').body, true);
  assert.equal(at('on the hook').body, false);
  assert.equal(lines.find((one) => one.text.startsWith('Change the bell,')).code, '');
  assert.equal(conditionOf('phrase bell-rings when the bell is loud'), 'the bell is loud');
});

test('a form is not found in prose, in a comment or in what the player types, and is found after a row\'s colon', () => {
  const count = (finder) => readLines(fixture('lines.story')).filter((one) => matches(finder, one, { trait: ['brassy'] })).length;
  assert.equal(count({ match: '^[Cc]hange the bell' }), 1);
  assert.equal(count({ match: 'ring the bell' }), 0);
  assert.equal(count({ prose: true, match: '\\{the bell\\}' }), 1);
  assert.equal(count({ match: '^on ', body: true }), 1);
  assert.equal(count({ match: '(^|, )(%trait%)\\b', top: '^create' }), 1);
  assert.equal(count({ match: '^a ', top: '^define' }), 0);
  assert.equal(count({ match: 'loud', part: 'condition' }), 1);
});

test('versions of one story are counted as one, by the version that has most', () => {
  const stories = [{ family: 'yard', texts: ['create the lamp\n'] }, { family: 'yard', texts: ['create the lamp\n\ncreate the bell\n'] }, { family: 'loft', texts: ['create the lamp\n'] }];
  const use = countUse(sound, stories);
  assert.deepEqual(use.get('create'), { stories: 2, lines: 3 });
  assert.deepEqual(use.get('bell'), { stories: 0, lines: 0 });
});

test("the finders of Chord's own map agree with the compiler's syntax tree on a corpus story", async () => {
  const map = JSON.parse(readFileSync(MAP, 'utf8'));
  const { createRequire } = await import('node:module');
  const { CORPUS, REPO, storySource } = await import('./lib.mjs');
  const { parse } = createRequire(import.meta.url)(`${REPO}/packages/chord`);
  const forms = { move: 'move', 'change-state': 'change', must: 'must', emit: 'emit', remove: 'remove', 'select-on': 'select-on', each: 'each', 'win-lose': ['win', 'lose'], goal: 'goal', 'then-asks': 'then-open', chance: 'chance', 'when-moves': 'move-clause' };
  for (const story of ['e010-snowbound-chess-club', 'e024-chronometer', 'e042-elevator-inspector']) {
    const texts = storySource(`${CORPUS}/${story}`).map((one) => one.text);
    const seen = new Map();
    texts.forEach((text, file) => {
      const walk = (node) => {
        if (!node || typeof node !== 'object') return;
        if (node.kind && node.span) seen.set(node.kind, (seen.get(node.kind) ?? new Set()).add(`${file}:${node.span.line}`));
        Object.values(node).forEach(walk);
      };
      walk(parse(text).ast);
    });
    const use = countUse(map, [{ family: story, texts }]);
    for (const [form, kinds] of Object.entries(forms)) {
      const lines = new Set([kinds].flat().flatMap((kind) => [...(seen.get(kind) ?? [])]));
      assert.equal(use.get(form).lines, lines.size, `${story}: ${form}`);
    }
  }
});

test("Chord's own map has a place for every kind and trait word and every corpus entry", () => {
  const map = JSON.parse(readFileSync(MAP, 'utf8'));
  for (const word of ['lockable', 'expanse', 'combatant', 'patrol']) assert.ok(vocabulary().has(word), word);
  assert.ok(corpusEntries().length > 1900);
  assert.ok(corpusEntries().every((one) => areaOfEntry(map, one)));
});
