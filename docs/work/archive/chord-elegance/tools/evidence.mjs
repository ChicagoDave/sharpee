#!/usr/bin/env node
/**
 * evidence.mjs — check what the examination's documents quote: every probe is
 * played again and has to print what is quoted from it, and every cited line
 * has to exist and read as quoted.
 *
 * Usage: node evidence.mjs <document or directory> ...
 * Exit: 0 with no problem, 1 with problems, 2 when a document cannot be read.
 * Public interface: PROBES, readEvidence, checkSources, checkProbes, playProbe.
 * Owner context: docs/work/chord-elegance.
 *
 * How evidence is written (paths are from the repository root):
 *   `path/file.ext:12` or `path/file.ext:12-15`     the lines exist
 *   `path/file.ext:12` reads `some words`           the words are on those lines
 *   ```chord path/file.ext:12                       the block is the source from line 12,
 *                                                   apart from its indentation
 *   `probes/some-id`                                the probe exists and is played
 *   `probes/some-id` prints `some words`            its run prints the words
 *   ```play some-id                                 each `> command` was typed, and what is
 *                                                   under it was answered to it. A line of
 *                                                   `...` stands for what is left out
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, statSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { REPO, storyFiles } from './lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
/** The directory holding one directory per probe. */
export const PROBES = path.resolve(HERE, '../examination/probes');
const PLACE = String.raw`([\w@.-]+(?:/[\w@.-]+)+\.\w+):(\d+)(?:-(\d+))?`;

/** @typedef {{rule: string, at: string, message: string}} Problem */
/** @typedef {{line: number, path: string, from: number, to: number, words?: string, block?: string[]}} SourceCitation */
/** @typedef {{line: number, probe: string, words?: string, turns?: {command: string|null, lines: string[]}[]}} ProbeCitation */

/** One space for any run of white space, so that a wrapped line still matches. */
const plain = (text) => text.replace(/\s+/g, ' ').trim();

/** Split the lines of a `play` block into the turns it quotes. */
function turnsOf(block) {
  const turns = [{ command: null, lines: [] }];
  for (const line of block) {
    const typed = line.match(/^> ?(.*)$/);
    if (typed) turns.push({ command: typed[1].trim(), lines: [] });
    else if (line.trim() && line.trim() !== '...') turns.at(-1).lines.push(line);
  }
  return turns.filter((one) => one.command !== null || one.lines.length);
}

/**
 * Read a document's evidence.
 * @param {string} text the document
 * @returns {{sources: SourceCitation[], probes: ProbeCitation[]}} `line` is the document's own line
 */
export function readEvidence(text) {
  const sources = [];
  const probes = [];
  let fence = null;
  text.split('\n').forEach((raw, index) => {
    const line = index + 1;
    const mark = raw.trim().match(/^(`{3,})(.*)$/);
    if (fence) {
      if (!mark || mark[1].length < fence.mark || mark[2].trim()) { fence.block.push(raw); return; }
      const place = fence.info.match(new RegExp(`^\\w+ ${PLACE}$`));
      const played = fence.info.match(/^play ([\w-]+)$/);
      if (place) sources.push({ line: fence.line, path: place[1], from: Number(place[2]), to: Number(place[2]) + fence.block.length - 1, block: fence.block });
      if (played) probes.push({ line: fence.line, probe: played[1], turns: turnsOf(fence.block) });
      fence = null;
      return;
    }
    if (mark) { fence = { mark: mark[1].length, info: mark[2].trim(), line, block: [] }; return; }
    for (const found of raw.matchAll(new RegExp(`\`${PLACE}\`(?: reads \`([^\`]+)\`)?`, 'g'))) {
      sources.push({ line, path: found[1], from: Number(found[2]), to: Number(found[3] ?? found[2]), ...(found[4] ? { words: found[4] } : {}) });
    }
    for (const found of raw.matchAll(/`probes\/([\w-]+)`(?: prints `([^`]+)`)?/g)) probes.push({ line, probe: found[1], ...(found[2] ? { words: found[2] } : {}) });
  });
  if (fence) throw new Error(`line ${fence.line}: the code block has no end`);
  return { sources, probes };
}

/** A block's lines without the indentation they share, and without trailing space. */
function outdented(lines) {
  const indents = lines.filter((one) => one.trim()).map((one) => one.length - one.trimStart().length);
  const shared = indents.length ? Math.min(...indents) : 0;
  return lines.map((one) => one.slice(shared).trimEnd());
}

/**
 * Check the cited lines against their files.
 * @param {SourceCitation[]} sources
 * @param {string} [root] what the paths are from
 * @returns {Problem[]}
 */
export function checkSources(sources, root = REPO) {
  const problems = [];
  for (const one of sources) {
    const report = (rule, message) => problems.push({ rule, at: `line ${one.line}`, message });
    const place = `${one.path}:${one.from}${one.to > one.from ? `-${one.to}` : ''}`;
    const file = path.join(root, one.path);
    if (!existsSync(file)) { report('no-file', `there is no file ${one.path}`); continue; }
    const lines = readFileSync(file, 'utf8').replace(/\n$/, '').split('\n');
    if (one.from < 1 || one.to < one.from || one.to > lines.length) { report('no-line', `${place} is not in the file, which has ${lines.length} lines`); continue; }
    const cited = lines.slice(one.from - 1, one.to);
    if (one.words && !plain(cited.join(' ')).includes(plain(one.words))) report('source-quote', `${place} does not read '${one.words}'`);
    if (one.block) {
      const [quoted, written] = [outdented(one.block), outdented(cited)];
      const at = quoted.findIndex((text, index) => text !== written[index]);
      if (at >= 0) report('source-quote', `${one.path}:${one.from + at} reads '${written[at].trim()}', not '${quoted[at].trim()}'`);
    }
  }
  return problems;
}

/**
 * Play a probe through write-tree.mjs, at its seed of 42.
 * @param {string} dir the probe's directory
 * @returns {{whole: string, turns: {command: string, output: string}[]}}
 *   `whole` is everything the run printed, a compiler's refusal included
 */
export function playProbe(dir) {
  const run = spawnSync(process.execPath, [path.join(HERE, 'write-tree.mjs'), dir, '--show', 'all'], { cwd: REPO, encoding: 'utf8', maxBuffer: 256 * 1024 * 1024 });
  if (run.error) throw run.error;
  const whole = `${run.stdout}\n${run.stderr}`;
  const turns = [];
  for (const line of run.stdout.split('\n')) {
    const typed = line.match(/^(?:FAILED )?\[[^\]]*\] > (.*)$/);
    if (typed) turns.push({ command: typed[1].trim(), output: '' });
    else if (turns.length) turns.at(-1).output += `${line}\n`;
  }
  return { whole, turns };
}

/**
 * Check what is quoted from probes against a new run of each.
 * @param {ProbeCitation[]} probes
 * @param {string} [root] the directory of probes
 * @returns {Problem[]}
 */
export function checkProbes(probes, root = PROBES) {
  const problems = [];
  const runs = new Map();
  for (const one of probes) {
    const report = (rule, message) => problems.push({ rule, at: `line ${one.line}`, message });
    const files = storyFiles(path.join(root, one.probe));
    if (!existsSync(files.story) || !existsSync(files.play)) { report('no-probe', `there is no probe ${one.probe} with a story and a play script`); continue; }
    if (!runs.has(one.probe)) runs.set(one.probe, playProbe(files.root));
    const run = runs.get(one.probe);
    if (one.words && !plain(run.whole).includes(plain(one.words))) report('probe-quote', `${one.probe} does not print '${one.words}'`);
    for (const { command, lines } of one.turns ?? []) {
      const answers = command === null ? [run.whole] : run.turns.filter((turn) => turn.command === command).map((turn) => turn.output);
      if (!answers.length) { report('probe-quote', `${one.probe} is never given '${command}'`); continue; }
      const missing = answers.map((answer) => lines.find((line) => !plain(answer).includes(plain(line))));
      if (missing.every((line) => line !== undefined)) report('probe-quote', `${one.probe} does not print '${plain(missing[0])}'${command === null ? '' : ` after '${command}'`}`);
    }
  }
  return problems;
}

/** The markdown documents a path names: itself, or every one under it but a probe's own. */
function documentsAt(target) {
  if (!statSync(target).isDirectory()) return [target];
  return readdirSync(target, { recursive: true }).map(String).filter((one) => one.endsWith('.md') && !one.startsWith('probes/')).sort().map((one) => path.join(target, one));
}

function main(argv) {
  if (!argv.length) { console.error('usage: node evidence.mjs <document or directory> ...'); return 2; }
  let failed = 0;
  let sources = 0;
  let quotes = 0;
  const played = new Set();
  const documents = argv.flatMap(documentsAt);
  for (const document of documents) {
    const found = readEvidence(readFileSync(document, 'utf8'));
    sources += found.sources.length;
    quotes += found.probes.length;
    found.probes.forEach((one) => played.add(one.probe));
    const problems = [...checkSources(found.sources), ...checkProbes(found.probes)];
    problems.forEach((one) => console.log(`${one.rule}: ${path.relative(REPO, path.resolve(document))} ${one.at}: ${one.message}`));
    failed += problems.length;
  }
  console.log(`${documents.length} documents, ${sources} source citations, ${quotes} probe citations, ${played.size} probes played. ${failed} problems`);
  return failed ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { process.exitCode = main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 2; }
}
