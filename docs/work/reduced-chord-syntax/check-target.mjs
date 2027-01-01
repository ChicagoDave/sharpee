#!/usr/bin/env node
/**
 * check-target.mjs — read the examples of ADR-423 and of the examination's
 * account of the changes with the target grammar, and check the one rule the
 * grammar's notation cannot hold: a clause on asking or telling says what it
 * is about.
 *
 * Usage:
 *   node check-target.mjs                 every document listed in DOCUMENTS
 *   node check-target.mjs <file>          one story or one document
 *   node check-target.mjs --self-test     the planted defects must be reported
 * Exit: 0 with no problem, 1 with problems, 2 when a file cannot be read.
 * Public interface: checkText, bareTopicClauses, examplesIn.
 * Owner context: docs/work/reduced-chord-syntax. It is used during the build
 * and archived with the plan.
 */
import { readFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { compileGrammar, readText } from '../archive/chord-elegance/tools/draft-parse.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
const DOCS = path.resolve(HERE, '../..');
const GRAMMAR = path.join(HERE, 'reduced-chord.ebnf');
const DOCUMENTS = [
  path.join(DOCS, 'architecture/adrs/adr-423-the-reduced-chord-syntax.md'),
  path.join(DOCS, 'work/archive/chord-elegance/examination/reduced/reduced-syntax.md'),
];
/** Blocks a part of a story may have been cut out of. */
const OWNERS = ['create the sample', 'define trait sample', 'define action sampling', 'define topics for the sample',
  'define conversation sample for the sample', 'define exchange sample for the sample', 'define greetings for the sample', 'define machine sample', 'before the game starts', 'story'];

/**
 * Find clauses on asking or telling that name nothing after the act.
 * @param {string} text Chord
 * @returns {{line: number, text: string}[]}
 */
export function bareTopicClauses(text) {
  return text.split('\n').flatMap((line, index) => {
    const words = line.trim().split(/\s+/);
    if (words[0] !== 'on' && words[0] !== 'after') return [];
    const end = words.findIndex((word) => word === 'while' || word === 'during');
    const head = (end < 0 ? words : words.slice(0, end)).map((word) => word.replace(/,$/, ''));
    const topical = head.some((word) => word === 'asking' || word === 'telling');
    const named = head.slice(head.findLastIndex((word) => word.endsWith('ing') && word !== 'anything') + 1).length > 0;
    return topical && !named ? [{ line: index + 1, text: line.trim() }] : [];
  });
}

/**
 * The Chord examples of a document that are written in the new syntax. A fence
 * that names the 4.5.0 story it was taken from is left out.
 * @param {string} text Markdown
 * @returns {{line: number, code: string}[]}
 */
export function examplesIn(text) {
  return [...text.matchAll(/^```chord[ \t]*\n([\s\S]*?)^```/gm)].map((match) => ({
    line: text.slice(0, match.index).split('\n').length, code: match[1],
  }));
}

/**
 * Read one piece of Chord with the grammar and the rule.
 * @param {ReturnType<typeof compileGrammar>} grammar
 * @param {string} code
 * @returns {{line: number, message: string}[]}
 */
export function checkText(grammar, code) {
  const problems = bareTopicClauses(code).map((one) => ({ line: one.line, message: `says what it is about nowhere: ${one.text}` }));
  const cut = /^\s/.test(code);
  const tries = cut ? OWNERS.map((owner) => `${owner}\n${code}`) : [code];
  const reads = tries.map((one) => readText(grammar, one));
  if (reads.some((one) => one.ok)) return problems;
  const best = reads.reduce((a, b) => (b.line > a.line ? b : a));
  const line = best.line - (cut ? 1 : 0);
  return [...problems, { line, message: `not read at '${best.near}': ${code.split('\n')[line - 1]?.trim()}` }];
}

/** Planted texts, each with whether it has to be reported. */
const PLANTED = [
  ['create Ozzie\n  a person\n\n  on the player asking\n    phrase ozzie-shrugs\n', true],
  ['create Ozzie\n  a person\n\n  on the player telling while Ozzie is asleep\n    phrase ozzie-grunts\n', true],
  ['create Ozzie\n  a person\n\n  on the player asking, telling or talking\n    phrase ozzie-grunts\n', true],
  ['create Ozzie\n  a person\n\n  on the player asking Ozzie about anything\n    phrase ozzie-grunts\n', false],
  ['create Ozzie\n  a person\n\n  on the player asking Ozzie for the jumper lead\n    phrase ozzie-grunts\n', false],
  ['create Ozzie\n  a person\n\n  on the player talking\n    phrase ozzie-grunts\n', false],
  ['define clock building-time\n  starts at 4:40am\n', true],
  ['create Bram\n  a person\n\n  after seeing anyone taking the silver spoon\n    make Bram stop trusting the one who acts\n', false],
  ['create Bram\n  a person\n\n  is wary of Hale while the kitchen lamp is not lit\n', false],
];

function main(argv) {
  try {
    const grammar = compileGrammar(readFileSync(GRAMMAR, 'utf8'));
    if (argv[0] === '--self-test') {
      const wrong = PLANTED.filter(([code, bad]) => (checkText(grammar, code).length > 0) !== bad);
      wrong.forEach(([code, bad]) => console.log(`${bad ? 'not reported' : 'reported and sound'}:\n${code}`));
      console.log(`${PLANTED.length} planted texts, ${wrong.length} judged wrongly`);
      return wrong.length ? 1 : 0;
    }
    let read = 0;
    let found = 0;
    for (const file of argv.length ? argv : DOCUMENTS) {
      const text = readFileSync(file, 'utf8');
      const parts = file.endsWith('.md') ? examplesIn(text) : [{ line: 0, code: text }];
      for (const part of parts) {
        read++;
        for (const one of checkText(grammar, part.code)) { found++; console.log(`${path.basename(file)}:${part.line + one.line}: ${one.message}`); }
      }
    }
    console.log(`${read} examples read, ${found} problems`);
    return found ? 1 : 0;
  } catch (error) {
    console.error(error.message);
    return 2;
  }
}

if (process.argv[1] === fileURLToPath(import.meta.url)) process.exitCode = main(process.argv.slice(2));
