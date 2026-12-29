#!/usr/bin/env node
/**
 * ebnf.mjs — read a grammar file written in the notation of
 * packages/chord/chord.ebnf into its productions, and report what is wrong
 * with it: names used and never defined, names defined and never reached,
 * names defined twice.
 *
 * Usage: node ebnf.mjs [<grammar file>]   (packages/chord/chord.ebnf if absent)
 * Exit: 0 with no problem, 1 with problems, 2 when the file cannot be read.
 * Public interface: CHORD_GRAMMAR, ROOTS, readGrammar, checkGrammar,
 * alternatives, partsOf, countForms.
 * Owner context: docs/work/chord-elegance.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { REPO } from './lib.mjs';

/** The grammar of the language as it is. */
export const CHORD_GRAMMAR = path.join(REPO, 'packages/chord/chord.ebnf');
/** The productions a file starts from; nothing has to use them. */
export const ROOTS = ['story-file', 'grammar-file', 'claims-file'];
/** Names the notation leaves to the reader: characters and the line end. */
const PRIMITIVES = new Set(['letter', 'digit', 'content', 'NL', 'any-except-NL', 'any-except-']);

/** Split grammar text into tokens: quoted words, names and marks. */
function tokens(text) {
  const bare = text.replace(/\(\*[\s\S]*?\*\)/g, (comment) => comment.replace(/[^\n]/g, ' '));
  const found = [];
  const pattern = /"[^"\n]+"|'[^'\n]+'|>>>|[A-Za-z][A-Za-z0-9-]*|[=;|()[\]{}*]|\S/g;
  for (const match of bare.matchAll(pattern)) {
    const word = match[0];
    const kind = /^["']/.test(word) ? 'literal' : /^[A-Za-z]/.test(word) ? 'name' : 'mark';
    found.push({ kind, word, line: bare.slice(0, match.index).split('\n').length });
  }
  return found;
}

/**
 * Read a grammar's productions.
 * @param {string} text the grammar file
 * @returns {{name: string, line: number, body: {kind: string, word: string}[]}[]}
 * @throws {Error} naming the line where a production does not read as one
 */
export function readGrammar(text) {
  const all = tokens(text);
  const productions = [];
  for (let at = 0; at < all.length;) {
    const head = all[at];
    if (head.kind !== 'name' || all[at + 1]?.word !== '=') {
      throw new Error(`line ${head.line}: expected a production, found '${head.word}'`);
    }
    let end = at + 2;
    while (end < all.length && all[end].word !== ';') end++;
    if (end === all.length) throw new Error(`line ${head.line}: '${head.word}' has no closing ';'`);
    productions.push({ name: head.word, line: head.line, body: all.slice(at + 2, end) });
    at = end + 1;
  }
  return productions;
}

const namesIn = (body) => body.filter((one) => one.kind === 'name').map((one) => one.word);

/**
 * Check a grammar against itself.
 * @param {ReturnType<typeof readGrammar>} productions
 * @returns {{rule: string, name: string, line: number, message: string}[]}
 */
export function checkGrammar(productions) {
  const problems = [];
  const byName = new Map();
  for (const one of productions) {
    if (byName.has(one.name)) problems.push({ rule: 'defined-twice', name: one.name, line: one.line, message: `'${one.name}' is defined again` });
    else byName.set(one.name, one);
  }
  const told = new Set();
  for (const one of productions) {
    for (const name of namesIn(one.body)) {
      if (byName.has(name) || PRIMITIVES.has(name) || told.has(name)) continue;
      told.add(name);
      problems.push({ rule: 'never-defined', name, line: one.line, message: `'${name}' is used in '${one.name}' and never defined` });
    }
  }
  const reached = new Set();
  const visit = (name) => {
    if (reached.has(name) || !byName.has(name)) return;
    reached.add(name);
    namesIn(byName.get(name).body).forEach(visit);
  };
  ROOTS.forEach(visit);
  for (const one of byName.values()) {
    if (!reached.has(one.name)) problems.push({ rule: 'never-reached', name: one.name, line: one.line, message: `'${one.name}' is defined and nothing uses it` });
  }
  return problems;
}

/**
 * Split a body at the `|` marks that stand outside every bracket.
 * @param {{kind: string, word: string}[]} body
 * @returns {{kind: string, word: string}[][]}
 */
export function alternatives(body) {
  const parts = [[]];
  let depth = 0;
  for (const one of body) {
    if ('([{'.includes(one.word)) depth++;
    if (')]}'.includes(one.word)) depth--;
    if (one.word === '|' && depth === 0) parts.push([]);
    else parts[parts.length - 1].push(one);
  }
  return parts;
}

/** A body without what is optional: every `[ ]` and `{ }` group, `>>>` and `NL`. */
function required(body) {
  const kept = [];
  let depth = 0;
  for (const one of body) {
    if (one.kind === 'mark' && '[{'.includes(one.word)) depth++;
    else if (one.kind === 'mark' && ']}'.includes(one.word)) depth--;
    else if (depth === 0 && one.word !== '>>>' && one.word !== 'NL') kept.push(one);
  }
  return kept;
}

/**
 * The parts of a production that holds many forms: one for each alternative,
 * and one for each choice of a round bracket that stands first or second in
 * it (`has` seen or examined is two). An alternative that is only another
 * production's name is not a part, since that production is mapped itself.
 * @param {{body: {kind: string, word: string}[]}} production
 * @returns {string[]} each part's words, without quotes and without what is optional
 */
export function partsOf(production) {
  return alternatives(production.body).flatMap((alternative) => {
    const words = required(alternative);
    if (words.length === 1 && words[0].kind === 'name') return [];
    const open = words.findIndex((one) => one.kind === 'mark' && one.word === '(');
    if (open !== 0 && open !== 1) return [words];
    let depth = 0;
    const close = words.findIndex((one, index) => {
      if (index < open || one.kind !== 'mark') return false;
      if (one.word === '(') depth++;
      return one.word === ')' && --depth === 0;
    });
    return alternatives(words.slice(open + 1, close)).map((choice) => [...words.slice(0, open), ...choice, ...words.slice(close + 1)]);
  }).map((words) => words.map((one) => one.word.replace(/^["'](.+)["']$/, '$1')).join(' '));
}

/** The most choices any round bracket of an alternative offers, or one. */
function choices(alternative) {
  let most = 1;
  let depth = 0;
  let start = -1;
  alternative.forEach((one, index) => {
    if ('([{'.includes(one.word)) { if (depth++ === 0) start = one.word === '(' ? index : -1; }
    if (')]}'.includes(one.word) && --depth === 0 && start >= 0) {
      most = Math.max(most, alternatives(alternative.slice(start + 1, index)).length);
    }
  });
  return most;
}

/**
 * Count the forms a production offers. Each alternative counts once, or once
 * for each choice in its widest round bracket (`can` see, reach or hear is
 * three). An alternative that is only another production's name counts as that
 * production's forms when `follow` is set.
 * @param {ReturnType<typeof readGrammar>} productions
 * @param {string} name the production
 * @param {boolean} [follow]
 * @returns {number} 0 when the grammar has no such production
 */
export function countForms(productions, name, follow = false) {
  const found = productions.find((one) => one.name === name);
  if (!found) return 0;
  return alternatives(found.body).reduce((sum, alternative) => {
    const lone = alternative.length === 1 && alternative[0].kind === 'name';
    return sum + (lone && follow ? countForms(productions, alternative[0].word, true) || 1 : choices(alternative));
  }, 0);
}

function main(argv) {
  const file = argv[0] ?? CHORD_GRAMMAR;
  let productions;
  try {
    productions = readGrammar(readFileSync(file, 'utf8'));
  } catch (error) {
    console.error(`${file}: ${error.message}`);
    return 2;
  }
  const problems = checkGrammar(productions);
  problems.forEach((one) => console.log(`${one.rule}: line ${one.line}: ${one.message}`));
  console.log(`${productions.length} productions, ${countForms(productions, 'declaration')} top-level blocks, `
    + `${countForms(productions, 'statement', true)} statements, ${countForms(productions, 'predicate')} predicates, ${problems.length} problems`);
  return problems.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = main(process.argv.slice(2));
