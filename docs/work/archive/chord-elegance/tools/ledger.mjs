#!/usr/bin/env node
/**
 * ledger.mjs — check the feature ledger against Chord's grammar log and
 * grammar file, or check that a walk of the ledger leaves no feature behind.
 *
 * Usage:
 *   node ledger.mjs                                    check the ledger
 *   node ledger.mjs --walk <walk file> --grammar <grammar file>
 * Exit: 0 with no problem, 1 with problems, 2 when a file cannot be read.
 * Public interface: LEDGER, LOG, readLog, readLedger, checkLedger, readWalk,
 * checkWalk.
 * Owner context: docs/work/chord-elegance.
 *
 * A ledger row is a `### L<n> — <name>` heading and `- Field: value` lines.
 * A log row is cited by its date and the first words of its form, as
 * `2026-07-11 "D4 — "`; the words must pick out exactly one row of that date.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { CHORD_GRAMMAR, readGrammar } from './ebnf.mjs';
import { REPO } from './lib.mjs';

/** The feature ledger. */
export const LEDGER = path.join(REPO, 'docs/work/archive/chord-elegance/examination/feature-ledger.md');
/** Chord's grammar log. */
export const LOG = path.join(REPO, 'docs/architecture/chord-grammar-changes.md');
const GUIDE = path.join(REPO, 'website/src/app/chord/guide');
const RECORDS = path.join(REPO, 'docs/architecture/adrs');
const FIELDS = ['an author can', 'source', 'form', 'example', 'guide', 'state'];
const CITATION = /(\d{4}-\d{2}-\d{2}) "([^"]+)"/g;

const plain = (text) => text.replace(/\\\|/g, '|').replace(/[*`]/g, '').trim();

/**
 * Read the grammar log's dated rows.
 * @param {string} text the log
 * @returns {{date: string, form: string, line: number}[]} `form` without its bold and code marks
 */
export function readLog(text) {
  return text.split('\n').flatMap((line, index) => {
    const cells = line.split(/(?<!\\)\|/);
    const date = cells[1]?.trim() ?? '';
    return line.startsWith('|') && /^\d{4}-\d{2}-\d{2}$/.test(date) ? [{ date, form: plain(cells[2] ?? ''), line: index + 1 }] : [];
  });
}

/** Read `### L<n> — <name>` entries, their fields, and every line outside them. */
function readEntries(text) {
  const entries = [];
  const outside = [];
  let entry = null;
  let field = null;
  let fenced = false;
  text.split('\n').forEach((line, index) => {
    if (line.trim().startsWith('```')) fenced = !fenced;
    const head = !fenced && line.match(/^### (L\d+) — (.+)$/);
    if (head) {
      entry = { id: head[1], name: head[2].trim(), line: index + 1, fields: {} };
      entries.push(entry);
      field = null;
      return;
    }
    if (!fenced && /^#{1,3} /.test(line)) entry = null;
    if (!entry) { outside.push(line); return; }
    const start = !fenced && line.match(/^- ([A-Z][A-Za-z ]+):\s*(.*)$/);
    if (start) {
      field = start[1].toLowerCase();
      entry.fields[field] = start[2];
    } else if (field) entry.fields[field] += `\n${line}`;
  });
  for (const one of entries) for (const key of Object.keys(one.fields)) one.fields[key] = one.fields[key].trim();
  return { entries, outside };
}

/** The state word a row's State field opens with, or null. */
const stateOf = (value) => value?.match(/^(in force|changed|platform|removed)\b/)?.[1] ?? null;
const citationsIn = (value) => [...(value ?? '').matchAll(CITATION)].map((match) => ({ date: match[1], words: match[2] }));
const productionsIn = (value) => [...(value ?? '').matchAll(/`([^`]+)`/g)].map((match) => match[1]);

/**
 * Read a feature ledger.
 * @param {string} text the ledger
 * @returns {{features: {id: string, name: string, line: number, state: string|null, fields: Record<string, string>}[], closing: {date: string, words: string}[]}}
 *   `closing` holds the log rows listed outside every feature row
 */
export function readLedger(text) {
  const { entries, outside } = readEntries(text);
  return {
    features: entries.map((one) => ({ ...one, state: stateOf(one.fields.state) })),
    closing: outside.filter((line) => line.startsWith('- ')).flatMap(citationsIn),
  };
}

/**
 * Check a ledger: every log row accounted for, every production real, every
 * field present.
 * @param {ReturnType<typeof readLedger>} ledger
 * @param {{log: ReturnType<typeof readLog>, productions: Set<string>, guide?: (page: string) => boolean, record?: (number: string) => boolean}} against
 *   `guide` and `record` say whether a guide page and an ADR exist; without them neither is checked
 * @returns {{rule: string, at: string, message: string}[]}
 */
export function checkLedger({ features, closing }, { log, productions, guide, record }) {
  const problems = [];
  const report = (rule, at, message) => problems.push({ rule, at, message });
  const ids = new Set();
  const seen = new Set();
  const cite = (at, { date, words }) => {
    const rows = log.filter((row) => row.date === date && row.form.startsWith(words));
    if (rows.length !== 1) report('citation', at, `${date} "${words}" picks out ${rows.length} log rows, not one`);
    rows.forEach((row) => seen.add(row));
  };
  for (const one of features) {
    if (ids.has(one.id)) report('duplicate-id', one.id, 'the id is used twice');
    ids.add(one.id);
  }
  for (const { id, fields, state } of features) {
    for (const field of FIELDS) if (!fields[field]) report('missing-field', id, `no '${field}' field`);
    if (fields.state && !state) report('state', id, `'${fields.state}' does not open with in force, changed, platform or removed`);
    if (state && state !== 'in force' && !/\d{4}-\d{2}-\d{2} "|ADR-\d{3}/.test(fields.state)) report('state', id, `${state}, and names neither a log row nor an ADR`);
    citationsIn(fields.source).forEach((one) => cite(id, one));
    citationsIn(fields.state).forEach((one) => cite(id, one));
    const named = productionsIn(fields.form);
    if (state && state !== 'removed' && fields.form && !named.length) report('no-production', id, 'the form names no production');
    if (state !== 'removed') for (const name of named) if (!productions.has(name)) report('unknown-production', id, `'${name}' is not in the grammar`);
    if (fields.example && fields.example !== 'none' && !fields.example.includes('```')) report('missing-field', id, 'the example holds no code');
    for (const [, target] of (fields.state ?? '').matchAll(/\b(L\d+)\b/g)) if (!ids.has(target)) report('unknown-row', id, `${target} is not in the ledger`);
    if (guide && fields.guide && !fields.guide.startsWith('none')) {
      for (const page of productionsIn(fields.guide)) if (!guide(page)) report('guide', id, `the guide has no page '${page}'`);
      if (!productionsIn(fields.guide).length) report('guide', id, 'the guide field names no page');
    }
    if (record) for (const [, number] of Object.values(fields).join('\n').matchAll(/ADR-(\d{3})/g)) if (!record(number)) report('record', id, `there is no ADR-${number}`);
  }
  closing.forEach((one) => cite('closing section', one));
  for (const row of log) if (!seen.has(row)) report('log-row', `log line ${row.line}`, `${row.date} "${row.form.slice(0, 70)}" is in no feature row and not in the closing section`);
  return problems;
}

/**
 * Read a walk of the ledger: the same `### L<n>` headings, each with
 * `Carried by` and `Example`, or with `Dropped`.
 * @param {string} text the walk
 */
export function readWalk(text) {
  return readEntries(text).entries;
}

/**
 * Check that a walk leaves no feature behind.
 * @param {ReturnType<typeof readWalk>} walk
 * @param {ReturnType<typeof readLedger>} ledger
 * @param {Set<string>} productions the productions of the grammar walked to
 * @returns {{rule: string, at: string, message: string}[]}
 */
export function checkWalk(walk, { features }, productions) {
  const problems = [];
  const report = (rule, at, message) => problems.push({ rule, at, message });
  const byId = new Map(walk.map((one) => [one.id, one]));
  const known = new Set(features.map((one) => one.id));
  for (const one of walk) if (!known.has(one.id)) report('unknown-row', one.id, 'the ledger has no such row');
  for (const { id, name, state } of features) {
    if (state === 'removed') continue;
    const fields = byId.get(id)?.fields ?? {};
    if (!fields['carried by'] && !fields.dropped) { report('left-behind', id, `'${name}' is neither carried nor dropped`); continue; }
    if (fields['carried by'] && fields.dropped) report('both-ways', id, 'the row is carried and dropped');
    if (fields.dropped && !citationsIn(fields.dropped).length) report('no-ruling', id, 'dropped, with no ruling: its date, then the words in quotes');
    if (!fields['carried by']) continue;
    const named = productionsIn(fields['carried by']);
    if (!named.length) report('unknown-form', id, 'carried by no named form');
    for (const form of named) if (!productions.has(form)) report('unknown-form', id, `'${form}' is not in the grammar`);
    if (!fields.example?.includes('```')) report('no-example', id, 'carried, with no worked example');
  }
  return problems;
}

function main(argv) {
  const option = (name) => { const at = argv.indexOf(name); return at < 0 ? null : argv[at + 1]; };
  const usage = argv.length && !(argv.length === 4 && option('--walk') && option('--grammar'));
  if (usage) { console.error('usage: node ledger.mjs [--walk <walk file> --grammar <grammar file>]'); return 2; }
  try {
    const ledger = readLedger(readFileSync(LEDGER, 'utf8'));
    const productions = new Set(readGrammar(readFileSync(option('--grammar') ?? CHORD_GRAMMAR, 'utf8')).map((one) => one.name));
    let problems;
    if (argv.length) problems = checkWalk(readWalk(readFileSync(option('--walk'), 'utf8')), ledger, productions);
    else {
      const log = readLog(readFileSync(LOG, 'utf8'));
      const records = readdirSync(RECORDS);
      problems = checkLedger(ledger, {
        log,
        productions,
        guide: (page) => existsSync(path.join(GUIDE, page, 'content.mdx')),
        record: (number) => records.some((name) => name.startsWith(`adr-${number}-`)),
      });
      const missing = problems.filter((one) => one.rule === 'log-row').length;
      console.log(missing ? `${log.length - missing} of ${log.length} log rows accounted for` : `every log row accounted for (${log.length})`);
    }
    const count = (state) => ledger.features.filter((one) => one.state === state).length;
    problems.forEach((one) => console.log(`${one.rule}: ${one.at}: ${one.message}`));
    console.log(`${ledger.features.length} features: ${count('in force')} in force as first built, ${count('changed')} in force and changed since, ${count('platform')} for the platform only, ${count('removed')} removed. ${problems.length} problems`);
    return problems.length ? 1 : 0;
  } catch (error) {
    console.error(error.message);
    return 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = main(process.argv.slice(2));
