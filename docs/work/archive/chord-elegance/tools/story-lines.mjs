/**
 * story-lines.mjs — read a story's source as lines of code and lines of
 * prose, each code line with the blocks it stands in, so that a form can be
 * looked for without finding its words in what the player reads.
 *
 * Which lines are prose is the compiler's own answer (`proseRunsOf`), not a
 * guess from the text.
 *
 * Public interface: readLines, declaredNames, matches, conditionOf.
 * Owner context: docs/work/chord-elegance.
 */
import { createRequire } from 'node:module';
import path from 'node:path';
import { REPO } from './lib.mjs';

const require = createRequire(import.meta.url);
const { parse } = require(path.join(REPO, 'packages/chord'));
const { proseRunsOf } = require(path.join(REPO, 'packages/chord/dist/prose-brackets.js'));

/**
 * @typedef {{text: string, code: string, prose: string, line: number, above: string[], proseBelow: boolean, body: boolean}} StoryLine
 *   `code` is the line without its prose, `prose` only its prose, `above` the
 *   lines it is indented under, nearest first, and `body` says whether code is
 *   indented under it
 * @typedef {{match?: string, top?: string, in?: string, notIn?: string, parent?: string, part?: string, prose?: boolean, followedByProse?: boolean, body?: boolean}} Finder
 */

/**
 * Read one source file.
 * @param {string} text a `.story` or `.chord` file
 * @returns {StoryLine[]} every line that is not blank
 */
export function readLines(text) {
  const proseAt = new Map(proseRunsOf(parse(text).ast).flatMap((run) => run.lines.map((one) => [one.span.line, one])));
  const lines = [];
  const open = [];
  text.split('\n').forEach((raw, index) => {
    if (raw.trim() === '') return;
    const prose = proseAt.get(index + 1);
    const code = (prose ? raw.slice(0, prose.span.column - 1) : raw).trim();
    const indent = raw.length - raw.trimStart().length;
    if (code === '') { if (lines.length && lines.at(-1).code !== '') lines.at(-1).proseBelow = true; }
    else while (open.length && open.at(-1).indent >= indent) open.pop();
    const line = { text: raw.trim(), code, prose: prose?.text ?? '', line: index + 1, above: open.map((one) => one.code).reverse(), proseBelow: false, body: false };
    lines.push(line);
    if (code === '') return;
    if (open.length) open.at(-1).line.body = true;
    open.push({ indent, code, line });
  });
  return lines;
}

/**
 * The names a story declares, for finders that look for them.
 * @param {StoryLine[]} lines all the story's lines
 * @returns {Record<string, string[]>} by the word that declares them
 */
export function declaredNames(lines) {
  const names = { trait: [], personality: [] };
  for (const { code } of lines) {
    const found = code.match(/^define (trait|personality) ([\w-]+)/);
    if (found) names[found[1]].push(found[2]);
  }
  return names;
}

/** The condition a code line carries, or '' when it carries none. */
export function conditionOf(code) {
  const found = code.match(/^define condition [\w-]+:\s*(.*)$/) ?? code.match(/^wait for (.*)$/) ?? code.match(/(?:^|[ ,])(?:when|while)\s+(.*)$/);
  return found ? found[1] : '';
}

/** The statement written after a row's colon (`about "key": phrase moss-shrugs`), or ''. */
function inlineOf(code) {
  return code.match(/^(?:about|answer|beat|on|first time|asked|conclusion|when the subject changes)\b(?:"[^"]*"|[^":])*: *(.+)$/)?.[1] ?? '';
}

/** Whether a line is what the player types: a wording under `grammar` or in `remove from action`. */
const isWording = (line) => /^(grammar$|remove from action )/.test(line.above[0] ?? '');

const compiled = new Map();
const expression = (source) => {
  if (!compiled.has(source)) compiled.set(source, new RegExp(source));
  return compiled.get(source);
};

/**
 * Whether a finder finds its form on a line. Comments and the wordings of a
 * command hold no form but their own.
 * @param {Finder} finder
 * @param {StoryLine} line
 * @param {Record<string, string[]>} [names] from `declaredNames`; `%trait%` in a finder stands for them
 */
export function matches(finder, line, names = {}) {
  if (finder.prose ? line.prose === '' : line.code === '') return false;
  if (!finder.prose && (isWording(line) || (line.code.startsWith('##') && !finder.match?.startsWith('^##')))) return false;
  const top = line.above.at(-1) ?? '';
  if (finder.top && !expression(finder.top).test(top)) return false;
  if (finder.in && !line.above.some((one) => expression(finder.in).test(one))) return false;
  if (finder.notIn && line.above.some((one) => expression(finder.notIn).test(one))) return false;
  if (finder.parent && !expression(finder.parent).test(line.above[0] ?? '')) return false;
  if (finder.body !== undefined && finder.body !== line.body) return false;
  if (finder.followedByProse && !line.proseBelow) return false;
  if (!finder.match) return true;
  const wanted = finder.match.replace(/%(\w+)%/g, (_, kind) => (names[kind]?.length ? names[kind].join('|') : '(?!)'));
  if (finder.prose) return expression(wanted).test(line.prose);
  if (finder.part === 'condition') return expression(wanted).test(conditionOf(line.code));
  return expression(wanted).test(line.code) || expression(wanted).test(inlineOf(line.code));
}
