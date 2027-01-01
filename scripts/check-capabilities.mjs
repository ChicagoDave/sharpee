#!/usr/bin/env node
/**
 * check-capabilities.mjs — the finish line of the ADR-423 build: play the
 * stories that show what an author can do, and check every row of the list.
 *
 * Usage:
 *   node scripts/check-capabilities.mjs [--list <file>] [--plan <file>] [--stories <directory>]
 * Exit: 0 when every row that is due passes, 1 when one does not, 2 when the
 *   list, the plan or a story cannot be read.
 *
 * A row of the list is due when it is delivered by `4.5.0`, or by a phase the
 * plan marks DONE or CURRENT. The rest are counted and not judged. A due row
 * names, in its last cell:
 *   card `<id>` of `<story directory>`: `<words>`
 *       the card is played and passes, and one of its claims is those words
 *   test `<file>`: `<the test's name>`
 *       for what prints nothing: the package test passes
 *
 * Public interface: readList, dueThrough, judge.
 * Owner context: repository tooling for the ADR-423 build
 * (docs/work/reduced-chord-syntax/plan.md, "The finish line").
 */
import { spawn } from 'node:child_process';
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import os from 'node:os';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const REPO = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const WORK = path.join(REPO, 'docs/work/reduced-chord-syntax');
/** Where a story directory may be, in the order they are tried. */
const STORY_ROOTS = ['capability-stories', 'test-stories'];
/** Runs going at one time. */
const AT_ONCE = Math.max(2, Math.min(6, os.cpus().length - 2));

/** @typedef {{id: string, part: string, by: string, shown: string}} Row */
/** @typedef {{passed: boolean, skipped: boolean, claims: string[]}} Card */
/** @typedef {{cards: Map<string, Map<string, Card>>, tests: Map<string, boolean|null>}} Results */

/**
 * Read the rows of the list.
 * @param {string} text the list, in Markdown
 * @returns {Row[]}
 * @throws {Error} when two rows have one id
 */
export function readList(text) {
  const rows = [];
  for (const line of text.split('\n')) {
    const cells = line.split(/(?<!\\)\|/).slice(1, -1).map((cell) => cell.trim());
    if (cells.length !== 5 || !/^[A-Z]\d+[a-z]?$/.test(cells[0])) continue;
    if (rows.some((row) => row.id === cells[0])) throw new Error(`two rows are named ${cells[0]}`);
    rows.push({ id: cells[0], part: cells[2], by: cells[3], shown: cells[4].replaceAll('\\|', '|') });
  }
  return rows;
}

/**
 * The phases whose rows are due: those the plan marks DONE or CURRENT.
 * @param {string} plan the plan, in Markdown
 * @returns {Set<number>}
 */
export function dueThrough(plan) {
  const due = new Set();
  let phase = null;
  for (const line of plan.split('\n')) {
    phase = Number(line.match(/^### Phase (\d+):/)?.[1] ?? phase);
    if (/^- \*\*Status\*\*: (DONE|CURRENT)\b/.test(line)) due.add(phase);
  }
  return due;
}

/** What a row says shows it, or null when it names nothing that can be checked. */
function shownBy(shown) {
  const card = shown.match(/card `([^`]+)` of `([^`]+)`: `([^`]+)`/);
  if (card) return { kind: 'card', card: card[1], story: card[2], words: card[3] };
  const test = shown.match(/test `([^`]+)`: `([^`]+)`/) ?? shown.match(/test `([^`]+)`: ``(.+?)``(?!`)/);
  return test ? { kind: 'test', file: test[1], name: test[2].trim() } : null;
}

/** Whether a row is due now. */
const isDue = ({ part, by }, phases) => part === '1' && (by === '4.5.0' || (/^Phases? /.test(by) && by.match(/\d+/g).every((n) => phases.has(Number(n)))));

/**
 * Judge each due row against what was played and run.
 * @param {Row[]} rows
 * @param {Set<number>} phases from `dueThrough`
 * @param {Results} results
 * @returns {{passed: string[], failed: {id: string, why: string}[], waiting: string[]}}
 */
export function judge(rows, phases, results) {
  const outcome = { passed: [], failed: [], waiting: [] };
  for (const row of rows) {
    if (!isDue(row, phases)) { outcome.waiting.push(row.id); continue; }
    const why = fault(shownBy(row.shown), results);
    if (why) outcome.failed.push({ id: row.id, why });
    else outcome.passed.push(row.id);
  }
  return outcome;
}

/** Why what shows a row does not show it, or null. */
function fault(shown, { cards, tests }) {
  if (!shown) return 'it names no card and no test';
  if (shown.kind === 'test') {
    const passed = tests.get(`${shown.file}\n${shown.name}`);
    return passed ? null : `the test '${shown.name}' of ${shown.file} ${passed === false ? 'fails' : 'was not found'}`;
  }
  const card = cards.get(shown.story)?.get(shown.card);
  if (!card) return `${shown.story} has no card ${shown.card}`;
  if (card.skipped || !card.claims.length) return `card ${shown.card} of ${shown.story} claims nothing`;
  if (!card.claims.includes(shown.words)) return `card ${shown.card} of ${shown.story} does not claim '${shown.words}'`;
  return card.passed ? null : `card ${shown.card} of ${shown.story} fails`;
}

// -------------------------------------------------------- playing and running

/** Run a command and give back what it printed. */
const run = (command, args, cwd) => new Promise((resolve, reject) => {
  const child = spawn(command, args, { cwd, stdio: ['ignore', 'pipe', 'ignore'] });
  let out = '';
  child.stdout.setEncoding('utf8').on('data', (text) => { out += text; });
  child.on('error', reject);
  child.on('close', () => resolve(out));
});

/** Do work on each item, a few at a time. */
async function each(items, work) {
  const waiting = [...items];
  await Promise.all(Array.from({ length: AT_ONCE }, async () => { while (waiting.length) await work(waiting.shift()); }));
}

/** Every string a card's assertions hold, whatever family it is in. */
const stringsIn = (value) => (typeof value === 'string' ? [value]
  : value && typeof value === 'object' ? Object.values(value).flatMap(stringsIn) : []);

/** The claims of each card of a story's tree, by card id. */
function claimsOf(directory) {
  const claims = new Map();
  const tree = readdirSync(directory).find((one) => one.endsWith('.tests'));
  if (!tree) throw new Error(`${directory} has no test tree`);
  for (const name of readdirSync(path.join(directory, tree)).filter((one) => one.endsWith('.json') && one !== 'manifest.json')) {
    for (const card of JSON.parse(readFileSync(path.join(directory, tree, name), 'utf8')).cards) {
      claims.set(card.id, [...stringsIn(card.assertions), ...(card.ending ? [card.ending] : [])]);
    }
  }
  return claims;
}

/** Play one story's tree. Gives its cards, and how many of its derived rule tests fail. */
async function playStory(directory) {
  const claims = claimsOf(directory);
  const out = await run(path.join(REPO, 'sharpee'), ['test', directory, '--json'], REPO);
  const records = out.split('\n').filter((line) => line.startsWith('{')).map((line) => JSON.parse(line));
  if (!records.some((one) => one.type === 'run-end')) throw new Error(`${path.basename(directory)} was not played to its end`);
  const cards = new Map();
  for (const one of records.filter((record) => record.type === 'command-result' && record.cardId)) {
    const before = cards.get(one.cardId);
    cards.set(one.cardId, { passed: one.passed && (before?.passed ?? true), skipped: one.skipped, claims: claims.get(one.cardId) ?? [] });
  }
  return { cards, derivedFailures: records.filter((one) => one.type === 'derived-branch' && one.status === 'failed').length };
}

/** Run the tests of one file, and say of each by name whether it passed. */
async function runTests(file) {
  const inPackage = file.match(/^(packages\/[^/]+)\/(.+)$/);
  if (!inPackage || !existsSync(path.join(REPO, file))) return new Map();
  const cwd = path.join(REPO, inPackage[1]);
  const vitest = path.join(path.dirname(createRequire(path.join(cwd, 'package.json')).resolve('vitest/package.json')), 'vitest.mjs');
  const out = await run(process.execPath, [vitest, 'run', inPackage[2], '--reporter=json'], cwd);
  const report = JSON.parse(out.slice(out.indexOf('{"numTotalTestSuites"')));
  return new Map(report.testResults.flatMap((one) => one.assertionResults).map((one) => [one.title, one.status === 'passed']));
}

async function main(argv) {
  const option = (name, other) => { const at = argv.indexOf(name); return at < 0 ? other : path.resolve(argv[at + 1]); };
  const roots = argv.includes('--stories') ? [option('--stories')] : STORY_ROOTS.map((one) => path.join(REPO, one));
  try {
    const rows = readList(readFileSync(option('--list', path.join(WORK, 'capabilities.md')), 'utf8'));
    const phases = dueThrough(readFileSync(option('--plan', path.join(WORK, 'plan.md')), 'utf8'));
    if (!rows.length) throw new Error('the list has no rows');
    const due = rows.filter((row) => isDue(row, phases)).map((row) => shownBy(row.shown)).filter(Boolean);
    const named = new Set(due.filter((one) => one.kind === 'card').map((one) => one.story));
    // Every capability story is played, whether or not a row names it.
    const all = existsSync(roots[0]) ? readdirSync(roots[0], { withFileTypes: true }).filter((one) => one.isDirectory()).map((one) => one.name) : [];
    const results = { cards: new Map(), tests: new Map() };
    let played = 0;
    let failedCards = 0;
    let derivedFailures = 0;
    await each(new Set([...all, ...named]), async (story) => {
      const root = roots.find((one) => existsSync(path.join(one, story)));
      if (!root) return;
      const { cards, derivedFailures: failures } = await playStory(path.join(root, story));
      results.cards.set(story, cards);
      played += cards.size;
      derivedFailures += failures;
      for (const [id, card] of cards) if (!card.passed) { failedCards++; console.log(`card fails: ${story} ${id}`); }
    });
    await each(new Set(due.filter((one) => one.kind === 'test').map((one) => one.file)), async (file) => {
      for (const [name, passed] of await runTests(file)) results.tests.set(`${file}\n${name}`, passed);
    });
    const { passed, failed, waiting } = judge(rows, phases, results);
    for (const { id, why } of failed) console.log(`${id}: ${why}`);
    console.log(`${played} cards played in ${results.cards.size} stories, ${failedCards} fail. ${derivedFailures} derived rule tests fail.`);
    console.log(`${passed.length} rows pass, ${failed.length} fail, ${waiting.length} are not due yet, of ${rows.length}.`);
    return failed.length || failedCards ? 1 : 0;
  } catch (error) {
    console.error(`check-capabilities: ${error.message}`);
    return 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = await main(process.argv.slice(2));
