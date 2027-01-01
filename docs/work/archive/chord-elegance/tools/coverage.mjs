#!/usr/bin/env node
/**
 * coverage.mjs — check that every feature in force has a story and a turn
 * where a player can see it work, or stands on one of the two lists of gaps.
 *
 * Usage: node coverage.mjs
 * Exit: 0 with no problem, 1 with problems, 2 when a file cannot be read.
 * Public interface: COVERAGE, readCoverage, rowForms, findsRow, checkTable,
 * checkLines, checkUnused, checkTurns, playStories.
 * Owner context: docs/work/chord-elegance.
 *
 * How coverage.md is written. A feature in the table:
 *   | L46 | Food and drink | `<story>/<file>:<line>` | `eat loaf` | `the words it prints` |
 * or, when it prints nothing by design, `none` for the turn and how else it is
 * seen for the words. A gap, under either list's heading:
 *   - L58 — Fighting. For `e071-port-of-honest-thieves`: what is to show.
 *   - L208 — Conscience. `<story>/<file>:<line>`. For `e053-snow-school`: why nothing shows.
 * Files are named from the corpus directory. A turn is named by what is typed,
 * and `(opening)` is what is printed before the first command.
 */
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { MAP } from './forms.mjs';
import { LEDGER, readLedger } from './ledger.mjs';
import { CORPUS, REPO, storyFiles, storySource } from './lib.mjs';
import { declaredNames, matches, readLines } from './story-lines.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
/** The coverage table. */
export const COVERAGE = path.resolve(HERE, '../examination/coverage.md');
const AREAS = path.resolve(HERE, '../examination/areas');
const CATALOGUE = path.resolve(HERE, '../catalogue.json');
/** The genres that have no story yet, each of which gives one premise (Phase 20). */
const OWED = ['amish', 'civil-war', 'northern-ice', 'tropical-islands', 'pirates'];
/** Stories played at one time. */
const AT_ONCE = 6;

/** Rows whose form finds more than the row: the cited line has to match this too. */
const NARROWER = {
  L21: /\b(scenery|pushable|pullable)\b/, L35: /\bstarts \w+/, L40: /\btransparent\b/, L41: /\bunlisted\b/,
  L42: /\bopen-inventory\b/, L55: /\b(light-source|powered by)\b/, L57: /\bnight-vision\b/, L61: /^(in|out) to /,
  L62: /, one-way/, L70: /pushing/, L82: /^(send|start|stop) /, L84: /admits|aboard|boarded/, L110: /\brandom\b/,
  L119: /\bbreaking\b/, L124: /\bcan(not)? (see|reach) /, L143: /^(win|lose)\b/, L172: /\{/, L174: /\{/,
  L175: /\{(br|p)\}/, L186: /^define topics for the /, L202: /^make .* know /, L218: /\bhearing\b/, L219: /^define sound /,
  L220: /, audible/, L221: /\bacute-hearing\b/, L222: /\baction-sounds\b/, L223: /\bcan(not)? hear /,
};
/** Rows no form of the map finds, or whose form finds another line of the block. */
const OWN = {
  L5: { match: '^prologue:', top: '^story$' },
  L91: { match: '\\b(it|its)\\b', in: '^define trait ' },
  L135: { match: '^states', top: '^define trait ' },
  L187: { match: '^(on|after) .* asking_for (the|a|an|[A-Z])' },
};

/** @typedef {{rule: string, at: string, message: string}} Problem */
/** @typedef {{file: string, line: number}} Place */
/** @typedef {{id: string, name: string, line: number, place: Place, command: string|null, words: string}} Shown */
/** @typedef {{id: string, name: string, line: number, list: 'unused'|'unseen', place: Place|null, premise: string|null}} Gap */
/** @typedef {{command: string, output: string}} Turn */

const plain = (text) => text.replace(/\s+/g, ' ').trim();
const placeIn = (text) => {
  const found = text.match(/`([\w@.-]+(?:\/[\w@.-]+)+\.(?:story|chord)):(\d+)`/);
  return found ? { file: found[1], line: Number(found[2]) } : null;
};
const quoted = (text) => text.trim().match(/^`([^`]+)`$/)?.[1] ?? null;
const say = ({ file, line }) => `${file}:${line}`;

/**
 * Read the coverage document.
 * @param {string} text
 * @returns {{shown: Shown[], gaps: Gap[]}}
 * @throws {Error} naming a line that opens like a row and cannot be read
 */
export function readCoverage(text) {
  const shown = [];
  const gaps = [];
  let list = null;
  text.split('\n').forEach((raw, index) => {
    const line = index + 1;
    if (/^## /.test(raw)) list = /no story uses/i.test(raw) ? 'unused' : /nothing in play shows/i.test(raw) ? 'unseen' : null;
    if (/^\| L\d+ \|/.test(raw)) {
      const [id, name, where, turn, words, ...rest] = raw.split('|').slice(1, -1).map((cell) => cell.trim());
      const place = placeIn(where ?? '');
      const command = turn === 'none' ? null : quoted(turn ?? '');
      const says = command === null ? words : quoted(words ?? '');
      if (rest.length || !place || !says || (command === null && turn !== 'none')) throw new Error(`line ${line}: cannot read the row of ${id}`);
      shown.push({ id, name, line, place, command, words: says });
    }
    const gap = raw.match(/^- (L\d+) — ([^.]+)\.(.*)$/);
    if (gap && list) gaps.push({ id: gap[1], name: gap[2], line, list, place: placeIn(gap[3]), premise: gap[3].match(/For `(e\d{3}-[\w-]+)`:/)?.[1] ?? null });
  });
  return { shown, gaps };
}

/**
 * Which forms carry each ledger row, as the area reports say.
 * @param {string} [directory] the reports
 * @returns {Map<string, string[]>} form ids by row id
 */
export function rowForms(directory = AREAS) {
  const forms = new Map();
  for (const file of readdirSync(directory).filter((one) => one.endsWith('.md'))) {
    let form = null;
    for (const line of readFileSync(path.join(directory, file), 'utf8').split('\n')) {
      form = line.match(/^### `([a-z-]+)`/)?.[1] ?? form;
      const rows = line.match(/^- Ledger rows: (L\d+(?:, L\d+)*)/);
      for (const row of rows?.[1].split(', ') ?? []) forms.set(row, [...(forms.get(row) ?? []), form]);
    }
  }
  return forms;
}

/**
 * A test of whether a line of source holds a row's form.
 * @param {{id: string, find: object[]}[]} forms the map's forms
 * @param {Map<string, string[]>} carried from `rowForms`
 * @returns {(id: string, line: object, names: object) => boolean}
 */
export function findsRow(forms, carried) {
  const finders = new Map(forms.map((form) => [form.id, form.find]));
  return (id, line, names) => {
    const own = OWN[id] ? [OWN[id]] : (carried.get(id) ?? []).flatMap((form) => finders.get(form) ?? []);
    if (!own.some((finder) => matches(finder, line, names))) return false;
    return !NARROWER[id] || NARROWER[id].test(line.code) || NARROWER[id].test(line.prose);
  };
}

/** Whether a ledger row is something an author can do today. */
const forAuthors = ({ state }) => state !== 'removed' && state !== 'platform';

/**
 * Check that every feature in force is in the document once, and every gap
 * has a premise. A form only the platform uses is not a feature in force.
 * @param {ReturnType<typeof readCoverage>} coverage
 * @param {{id: string, name: string, state: string}[]} features the ledger's rows
 * @param {{id: string, genre: string}[]} stories the catalogue's
 * @returns {Problem[]}
 */
export function checkTable({ shown, gaps }, features, stories) {
  const problems = [];
  const report = (rule, at, message) => problems.push({ rule, at, message });
  const written = [...shown, ...gaps];
  const inForce = new Map(features.filter(forAuthors).map((one) => [one.id, one]));
  for (const { id, name } of inForce.values()) {
    const found = written.filter((one) => one.id === id);
    if (!found.length) report('left-out', id, `'${name}' has no row and is on neither list`);
    if (found.length > 1) report('twice', id, `it is written ${found.length} times`);
  }
  for (const one of written) {
    const feature = inForce.get(one.id);
    if (!feature) report('unknown-row', one.id, 'the ledger has no such row in force');
    else if (feature.name !== one.name) report('name', one.id, `the ledger calls it '${feature.name}', not '${one.name}'`);
  }
  const byGenre = new Map();
  for (const one of gaps) {
    const genre = stories.find((story) => story.id === one.premise)?.genre;
    if (!OWED.includes(genre)) { report('premise', one.id, `'${one.premise ?? 'nothing'}' is not a premise of a genre that has no story`); continue; }
    byGenre.set(genre, (byGenre.get(genre) ?? new Set()).add(one.premise));
    if (one.list === 'unseen' && !one.place) report('no-place', one.id, 'a story uses it, and no line is named');
  }
  for (const [genre, premises] of byGenre) if (premises.size > 1) report('premise', genre, `two premises of one genre: ${[...premises].join(', ')}`);
  return problems;
}

/** The lines of one story, by file, and the names it declares. */
function sourceOf(story, corpus) {
  const files = new Map(storySource(path.join(corpus, story)).map(({ name, text }) => [name, readLines(text)]));
  return { files, names: declaredNames([...files.values()].flat()) };
}

/**
 * Check that each cited line holds its feature's form.
 * @param {ReturnType<typeof readCoverage>} coverage
 * @param {ReturnType<typeof findsRow>} finds
 * @param {string} [corpus]
 * @returns {Problem[]}
 */
export function checkLines({ shown, gaps }, finds, corpus = CORPUS) {
  const problems = [];
  const sources = new Map();
  for (const { id, place } of [...shown, ...gaps].filter((one) => one.place)) {
    const [story, ...rest] = place.file.split('/');
    if (!existsSync(path.join(corpus, place.file))) { problems.push({ rule: 'no-line', at: id, message: `there is no file ${place.file}` }); continue; }
    if (!sources.has(story)) sources.set(story, sourceOf(story, corpus));
    const { files, names } = sources.get(story);
    const line = files.get(rest.join('/'))?.find((one) => one.line === place.line);
    if (!line) problems.push({ rule: 'no-line', at: id, message: `${say(place)} is blank or is not there` });
    else if (!finds(id, line, names)) problems.push({ rule: 'no-form', at: id, message: `${say(place)} reads '${line.text.slice(0, 80)}', which is not its form` });
  }
  return problems;
}

/**
 * Check that what is listed as used by no story is used by none.
 * @param {ReturnType<typeof readCoverage>} coverage
 * @param {ReturnType<typeof findsRow>} finds
 * @param {string} [corpus]
 * @returns {Problem[]}
 */
export function checkUnused({ gaps }, finds, corpus = CORPUS) {
  const unused = gaps.filter((one) => one.list === 'unused').map((one) => one.id);
  const used = new Map();
  for (const story of readdirSync(corpus).filter((one) => existsSync(storyFiles(path.join(corpus, one)).story))) {
    const { files, names } = sourceOf(story, corpus);
    for (const [file, lines] of files) for (const line of lines) {
      for (const id of unused) if (!used.has(id) && finds(id, line, names)) used.set(id, `${story}/${file}:${line.line}`);
    }
  }
  return [...used].map(([id, at]) => ({ rule: 'used-after-all', at: id, message: `it is listed as used by no story, and ${at} uses it` }));
}

/**
 * Check each cited turn against what the story printed.
 * @param {ReturnType<typeof readCoverage>} coverage
 * @param {Map<string, Turn[]>} played turns by story
 * @returns {Problem[]}
 */
export function checkTurns({ shown }, played) {
  const problems = [];
  for (const { id, place, command, words } of shown.filter((one) => one.command !== null)) {
    const story = place.file.split('/')[0];
    const answers = (played.get(story) ?? []).filter((turn) => turn.command === command);
    if (!answers.length) problems.push({ rule: 'no-turn', at: id, message: `${story} is never given '${command}'` });
    else if (!answers.some((turn) => plain(turn.output).includes(plain(words)))) problems.push({ rule: 'not-printed', at: id, message: `${story} does not print '${words}' after '${command}'` });
  }
  return problems;
}

/** Play one story's stored test tree at its seed. */
function play(directory) {
  return new Promise((resolve, reject) => {
    const run = spawn(path.join(REPO, 'sharpee'), ['test', directory, '--json', '--capture-output'], { cwd: REPO, stdio: ['ignore', 'pipe', 'ignore'] });
    let out = '';
    run.stdout.setEncoding('utf8').on('data', (text) => { out += text; });
    run.on('error', reject);
    run.on('close', () => {
      const records = out.split('\n').filter((line) => line.startsWith('{')).map((line) => JSON.parse(line));
      const turns = records.filter((one) => one.type === 'command-result').map((one) => ({ command: one.input, output: one.actualOutput ?? '' }));
      if (turns.length && records.some((one) => one.type === 'run-end')) resolve(turns);
      else reject(new Error(`${path.basename(directory)} was not played to its end`));
    });
  });
}

/**
 * Play stories, a few at a time.
 * @param {string[]} stories their ids
 * @param {string} [corpus]
 * @returns {Promise<Map<string, Turn[]>>}
 * @throws {Error} when a story does not play to its end
 */
export async function playStories(stories, corpus = CORPUS) {
  const waiting = [...stories];
  const played = new Map();
  const next = async () => { while (waiting.length) { const story = waiting.shift(); played.set(story, await play(path.join(corpus, story))); } };
  await Promise.all(Array.from({ length: AT_ONCE }, next));
  return played;
}

async function main(argv) {
  if (argv.length) { console.error('usage: node coverage.mjs'); return 2; }
  const coverage = readCoverage(readFileSync(COVERAGE, 'utf8'));
  const { features } = readLedger(readFileSync(LEDGER, 'utf8'));
  const { stories } = JSON.parse(readFileSync(CATALOGUE, 'utf8'));
  const finds = findsRow(JSON.parse(readFileSync(MAP, 'utf8')).forms, rowForms());
  const seen = coverage.shown.filter((one) => one.command !== null);
  const played = await playStories([...new Set(seen.map((one) => one.place.file.split('/')[0]))]);
  const problems = [...checkTable(coverage, features, stories), ...checkLines(coverage, finds), ...checkUnused(coverage, finds), ...checkTurns(coverage, played)];
  problems.forEach((one) => console.log(`${one.rule}: ${one.at}: ${one.message}`));
  const listed = (list) => coverage.gaps.filter((one) => one.list === list).length;
  const premises = new Map();
  for (const { premise } of coverage.gaps) premises.set(premise, (premises.get(premise) ?? 0) + 1);
  console.log(`${features.filter(forAuthors).length} features in force: ${seen.length} with a story and a turn, ${coverage.shown.length - seen.length} that print nothing by design, ${listed('unused')} no story uses, ${listed('unseen')} used and not seen. ${played.size} stories played`);
  console.log(`gaps by premise: ${[...premises].sort().map(([premise, count]) => `${premise} ${count}`).join(', ')}. ${problems.length} problems`);
  return problems.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { process.exitCode = await main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 2; }
}
