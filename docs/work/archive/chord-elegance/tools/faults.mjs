#!/usr/bin/env node
/**
 * faults.mjs — check the grouping of the friction logs' faults, and that the
 * report's table of faults is the one the grouping gives.
 *
 * Usage: node faults.mjs                    check synthesis/fault-grouping.md against every log
 *        node faults.mjs --table            print the report's table of faults
 *        node faults.mjs --report <file>    check the grouping, and that the file holds that table
 * Exit: 0 with no problem, 1 with problems, 2 when a file cannot be read.
 * Public interface: readGroups, checkGroups, reportTable.
 * Owner context: docs/work/chord-elegance.
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { CORPUS, knownFailures, readFriction, storyFiles, storyIdsOfBatch } from './lib.mjs';

const GROUPING = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../synthesis/fault-grouping.md');
/** The kinds of entry the grouping covers (D11, rank 1). */
const FAULT_KINDS = ['wrong-silently', 'platform-defect'];

/** @typedef {{number: number, stories: number, known: string, fault: string, gap: string, draft: string, entries: string[]}} Group */

/**
 * Read the rows of the grouping's table.
 * @param {string} text the grouping document
 * @returns {Group[]} one for each row; `entries` holds only friction entries
 */
export function readGroups(text) {
  return text.split('\n')
    .map((line) => line.split('|').map((cell) => cell.trim()))
    .filter((cells) => cells.length === 9 && /^\d+$/.test(cells[1]))
    .map(([, number, stories, known, fault, gap, draft, entries]) => ({
      number: Number(number), stories: Number(stories), known, fault, gap, draft,
      entries: entries.match(/\be\d{3}-F\d+\b/g) ?? [],
    }));
}

/**
 * Compare the grouping with the logs.
 * @param {Group[]} groups the rows
 * @param {{id: string, text: string}[]} logs friction logs by story
 * @param {Set<string>} confirmed the ids of the confirmed failures
 * @returns {string[]} one line for each problem
 */
export function checkGroups(groups, logs, confirmed) {
  const problems = [];
  const faults = new Set();
  const repeats = new Map();
  for (const log of logs) {
    const story = log.id.slice(0, 4);
    for (const { id, fields } of readFriction(log.text)) {
      if (fields.known) repeats.set(fields.known, (repeats.get(fields.known) ?? new Set()).add(story));
      else if (FAULT_KINDS.includes(fields.kind)) faults.add(`${story}-${id}`);
    }
  }
  const placed = new Map();
  const seen = new Set();
  groups.forEach((group, index) => {
    if (group.number !== index + 1) problems.push(`row ${index + 1} is numbered ${group.number}`);
    for (const entry of group.entries) {
      if (!faults.has(entry)) problems.push(`fault ${group.number}: ${entry} is not a fault entry without a known failure`);
      if (placed.has(entry)) problems.push(`${entry} is in faults ${placed.get(entry)} and ${group.number}`);
      placed.set(entry, group.number);
    }
    if (group.known) {
      if (seen.has(group.known)) problems.push(`${group.known} is in two rows`);
      if (!confirmed.has(group.known)) problems.push(`fault ${group.number}: ${group.known} is not a confirmed failure`);
      seen.add(group.known);
    }
    const stories = new Set([...group.entries.map((entry) => entry.slice(0, 4)), ...(repeats.get(group.known) ?? [])]);
    if (stories.size !== group.stories) problems.push(`fault ${group.number} says ${group.stories} stories, and its entries come from ${stories.size}`);
    if (!group.gap) problems.push(`fault ${group.number} is neither matched to a known gap nor marked new`);
    if (index && group.stories > groups[index - 1].stories) problems.push(`fault ${group.number} is ranked below one met by fewer stories`);
  });
  for (const entry of faults) if (!placed.has(entry)) problems.push(`${entry} is in no row`);
  for (const id of confirmed) if (!seen.has(id)) problems.push(`${id} is in no row`);
  return problems;
}

/**
 * The table of faults as the report holds it.
 * @param {Group[]} groups the rows
 * @returns {string} Markdown
 */
export function reportTable(groups) {
  return ['| No. | Stories | K | Fault | Known gap | In the draft |', '|---|---|---|---|---|---|',
    ...groups.map((one) => `| ${one.number} | ${one.stories} | ${one.known} | ${one.fault} | ${one.gap} | ${one.draft} |`)].join('\n');
}

function main(argv) {
  let groups;
  let report = null;
  try {
    groups = readGroups(readFileSync(GROUPING, 'utf8'));
    if (argv[0] === '--report') report = readFileSync(argv[1], 'utf8');
  } catch (error) {
    console.error(error.message);
    return 2;
  }
  if (argv[0] === '--table') { console.log(reportTable(groups)); return 0; }
  const logs = storyIdsOfBatch('all')
    .map((row) => ({ id: row.id, file: storyFiles(path.join(CORPUS, row.id)).friction }))
    .filter((one) => existsSync(one.file))
    .map((one) => ({ id: one.id, text: readFileSync(one.file, 'utf8') }));
  const problems = checkGroups(groups, logs, knownFailures());
  if (report !== null && !report.includes(reportTable(groups))) problems.push('the report does not hold the table the grouping gives');
  problems.forEach((one) => console.log(one));
  const entries = groups.reduce((sum, one) => sum + one.entries.length, 0);
  const isNew = groups.filter((one) => one.gap === 'new').length;
  console.log(`${groups.length} faults, ${groups.filter((one) => one.stories > 0).length} of them met by a story, ${entries} entries placed, ${isNew} faults marked new: ${problems.length} problems`);
  return problems.length ? 1 : 0;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) process.exitCode = main(process.argv.slice(2));
