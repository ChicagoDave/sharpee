#!/usr/bin/env node
/**
 * draft-parse.mjs — read Chord text with a grammar file, so that an example
 * written in a syntax no compiler reads is still checked by something.
 *
 * Usage:
 *   node draft-parse.mjs --walk <walk file> --grammar <grammar file>
 *       every example of the walk is read by the grammar, and uses every form
 *       its row says carries it
 *   node draft-parse.mjs --story <story file> --grammar <grammar file>
 *       every top-level block of a story is read by the grammar
 * Exit: 0 with no problem, 1 with problems, 2 when a file cannot be read.
 * Public interface: compileGrammar, readText, checkExamples, checkStory.
 * Owner context: docs/work/chord-elegance.
 *
 * What it does not check: the depth of an indent (`>>>` is passed over), that
 * a name names anything, and what is inside a text. A line can be prose only
 * when it opens as a sentence does, or goes on from a line that did.
 */
import { readFileSync } from 'node:fs';
import { pathToFileURL } from 'node:url';
import { readGrammar } from './ebnf.mjs';
import { readWalk } from './ledger.mjs';

/** Words that end a name. `and` may stand inside one, between two capitals. */
const STOPS = new Set(['is', 'are', 'has', 'holds', 'wears', 'can', 'cannot', 'knows', 'remembers', 'was', 'does', 'do',
  'or', 'not', 'while', 'when', 'with', 'must', 'otherwise', 'then']);
/** Words that open a statement, so a person's act cannot open with one. */
const OPENERS = new Set(['refuse', 'phrase', 'emit', 'set', 'change', 'move', 'make', 'start', 'stop', 'restart', 'reset', 'send',
  'kill', 'remove', 'award', 'raise', 'lower', 'win', 'lose', 'deflect', 'leave', 'hold', 'select', 'each', 'play', 'show',
  'hide', 'clear', 'end', 'feels', 'protects', 'honor', 'on', 'in', 'at', 'after', 'before']);
/** Productions whose words are the words of a name, and stop where a name stops. */
const NAMING = new Set(['name', 'value-expr', 'verb-words']);
/** Productions whose words are an act's. They stop there too, but an act may hold `with`. */
const ACTING = new Set(['gerund', 'clause-form']);

/**
 * Turn a grammar file into plain rules.
 * @param {string} text the grammar
 * @returns {{rules: Map<string, {kind: string, word: string}[][]>, names: Set<string>, ampersand: boolean}}
 *   `names` are the productions of the file, without the rules made up for its brackets;
 *   `ampersand` says whether its words may be an `&`
 */
export function compileGrammar(text) {
  const productions = readGrammar(text);
  const rules = new Map();
  let made = 0;
  for (const { name, body } of productions) {
    let at = 0;
    const choice = (close) => {
      const options = [[]];
      while (at < body.length && body[at].word !== close) {
        const one = body[at++];
        const mark = one.kind === 'mark' ? one.word : '';
        const sequence = options[options.length - 1];
        if (mark === '|') options.push([]);
        else if (mark === '>>>') continue;
        else if ('([{'.includes(mark) && mark) {
          const inner = choice({ '(': ')', '[': ']', '{': '}' }[mark]);
          at++;
          const id = `${name}#${++made}`;
          rules.set(id, mark === '(' ? inner : mark === '[' ? [[], ...inner] : [[], ...inner.map((option) => [{ kind: 'name', word: id }, ...option])]);
          sequence.push({ kind: 'name', word: id });
        } else if (one.kind === 'literal') sequence.push({ kind: 'literal', word: one.word.slice(1, -1) });
        else sequence.push({ kind: 'name', word: one.word !== 'WORD' ? one.word : NAMING.has(name) ? 'NAME-WORD' : ACTING.has(name) ? 'ACT-WORD' : 'WORD' });
      }
      return options;
    };
    rules.set(name, choice(null));
  }
  const ampersand = productions.find((one) => one.name === 'WORD')?.body.some((one) => one.word === '"&"') ?? false;
  return { rules, names: new Set(productions.map((one) => one.name)), ampersand };
}

/** Split text into tokens. Each line ends in an NL token; blank lines are dropped. */
function lex(text) {
  const tokens = [];
  let prose = false;
  text.split('\n').forEach((line, index) => {
    const bare = line.trim();
    if (!bare) { prose = false; return; }
    prose = prose || /^[A-Z{"'[0-9(—]/.test(bare) || bare === 'nothing';
    const first = tokens.length;
    const pattern = /\d{1,2}:\d{2}(?:am|pm)?(?![\w:])|\d+(?:\.\d+)*|"[^"]*"|##|>=|<=|'s(?![\w'-])|&|[A-Za-z](?:(?!'s(?![\w'-]))[\w'-])*|\S/g;
    for (const [word] of bare.matchAll(pattern)) tokens.push({ word, line: index + 1 });
    tokens.push({ word: '\n', line: index + 1 });
    tokens[first].prose = prose ? tokens.length - first : 0;
  });
  return tokens;
}

const isWord = (word) => word !== undefined && (/^[A-Za-z]/.test(word) || word === '&');

/** The lengths a built-in token can have at a place: none when it is not there. */
const BUILT_IN = {
  NL: (tokens, at) => (tokens[at]?.word === '\n' ? [1] : []),
  WORD: (tokens, at) => (isWord(tokens[at]?.word) ? [1] : []),
  'NAME-WORD': (tokens, at) => {
    const word = tokens[at]?.word;
    if (!isWord(word) || STOPS.has(word)) return [];
    if (word === 'and' && !(/^[A-Z]/.test(tokens[at - 1]?.word ?? '') && /^[A-Z]/.test(tokens[at + 1]?.word ?? ''))) return [];
    return tokens[at + 1]?.word === "'s" ? [1, 2] : [1];
  },
  'ACT-WORD': (tokens, at) => (tokens[at]?.word === 'with' ? [1] : BUILT_IN['NAME-WORD'](tokens, at)),
  NUMBER: (tokens, at) => (/^\d+(\.\d+)*$/.test(tokens[at]?.word ?? '') ? [1] : []),
  STRING: (tokens, at) => (/^".*"$/.test(tokens[at]?.word ?? '') ? [1] : []),
  TIME: (tokens, at) => (/^(\d{1,2}:\d{2}(am|pm)?|\d{4})$/.test(tokens[at]?.word ?? '') ? [1] : []),
  'rest-of-line': (tokens, at) => {
    let end = at;
    while (tokens[end] && tokens[end].word !== '\n') end++;
    return end > at ? [end - at] : [];
  },
  'prose-line': (tokens, at) => (tokens[at]?.prose ? [tokens[at].prose] : []),
};

/**
 * Read a text from one of several starting productions (Earley's method).
 * @param {ReturnType<typeof compileGrammar>} grammar
 * @param {string} text
 * @param {string[]} [starts]
 * @returns {{ok: boolean, used: Set<string>, line: number, near: string}}
 *   `used` holds every production in some reading of the text; when there is
 *   none, `line` and `near` say where reading stopped
 */
export function readText({ rules, names, ampersand }, text, starts = ['story-file', 'claims-file', 'grammar-file']) {
  const tokens = lex(text);
  const chart = Array.from({ length: tokens.length + 1 }, () => new Map());
  const add = (at, name, option, dot, from, link) => {
    const key = `${name}/${option}/${dot}/${from}`;
    let item = chart[at].get(key);
    if (!item) chart[at].set(key, item = { name, option, dot, from, links: [] });
    if (link) item.links.push(link);
    return item;
  };
  starts.filter((name) => rules.has(name)).forEach((name) => rules.get(name).forEach((_, option) => add(0, name, option, 0, 0)));
  let last = 0;
  for (let at = 0; at <= tokens.length; at++) {
    const waiting = new Map();
    const empty = new Map();
    if (chart[at].size) last = at;
    for (const item of chart[at].values()) {
      const next = rules.get(item.name)[item.option][item.dot];
      const step = (to, child) => add(to, item.name, item.option, item.dot + 1, item.from, { before: item, child });
      if (!next) {
        if (item.from === at) empty.set(item.name, item);
        const parents = item.from === at ? waiting.get(item.name) ?? [] : [...chart[item.from].values()].filter((one) => {
          const wanted = rules.get(one.name)[one.option][one.dot];
          return wanted?.kind === 'name' && wanted.word === item.name;
        });
        for (const one of parents) add(at, one.name, one.option, one.dot + 1, one.from, { before: one, child: item });
      } else if (next.kind === 'literal') {
        if (tokens[at]?.word === next.word) step(at + 1);
      } else if (BUILT_IN[next.word]) {
        if (tokens[at]?.word === '&' && !ampersand) continue;
        if (next.word === 'NAME-WORD' && item.name.startsWith('name') && opensStatement(tokens, at)) continue;
        if (next.word === 'NAME-WORD' && !item.name.includes('#') && opensPlace(tokens, at)) continue;
        for (const length of BUILT_IN[next.word](tokens, at)) step(at + length);
      } else {
        if (!rules.has(next.word)) throw new Error(`the grammar never defines '${next.word}'`);
        if (!waiting.has(next.word)) waiting.set(next.word, []);
        waiting.get(next.word).push(item);
        rules.get(next.word).forEach((_, option) => add(at, next.word, option, 0, at));
        if (empty.has(next.word)) step(at, empty.get(next.word));
      }
    }
  }
  const whole = [...chart[tokens.length].values()].filter((one) => one.from === 0 && starts.includes(one.name) && one.dot === rules.get(one.name)[one.option].length);
  const used = new Set();
  const seen = new Set();
  const visit = [...whole];
  while (visit.length) {
    const item = visit.pop();
    if (seen.has(item)) continue;
    seen.add(item);
    if (names.has(item.name)) used.add(item.name);
    for (const { before, child } of item.links) { visit.push(before); if (child) visit.push(child); }
    for (const part of rules.get(item.name)[item.option].slice(0, item.dot)) if (part.kind === 'name' && BUILT_IN[part.word] && names.has(part.word)) used.add(part.word);
  }
  const stop = tokens[Math.min(last, tokens.length - 1)];
  return { ok: whole.length > 0, used, line: stop?.line ?? 0, near: stop?.word === '\n' ? 'the end of the line' : stop?.word ?? '' };
}

/** Whether a line's first word is a statement's own, so no name can open there. */
const opensStatement = (tokens, at) => (at === 0 || tokens[at - 1].word === '\n') && OPENERS.has(tokens[at]?.word);

/** Whether a place is said here, `on the hook`, which is a form of its own and no name. */
const opensPlace = (tokens, at) => ['on', 'in'].includes(tokens[at]?.word) && ['the', 'a', 'an'].includes(tokens[at + 1]?.word);

const codeIn = (value) => [...(value ?? '').matchAll(/```chord\n([\s\S]*?)```/g)].map((match) => match[1]);
const formsIn = (value) => [...(value ?? '').matchAll(/`([^`]+)`/g)].map((match) => match[1]);

/**
 * Read every example of a walk, and check that it uses the forms its row names.
 * @param {ReturnType<typeof readWalk>} walk
 * @param {ReturnType<typeof compileGrammar>} grammar
 * @returns {{rule: string, at: string, message: string}[]}
 */
export function checkExamples(walk, grammar) {
  const problems = [];
  for (const { id, fields } of walk) {
    if (!fields['carried by']) continue;
    const used = new Set();
    let sound = true;
    for (const code of codeIn(fields.example)) {
      const read = readText(grammar, code);
      read.used.forEach((name) => used.add(name));
      if (read.ok) continue;
      sound = false;
      problems.push({ rule: 'not-read', at: id, message: `line ${read.line} of the example, at '${read.near}': ${code.split('\n')[read.line - 1]?.trim()}` });
    }
    if (sound) for (const form of formsIn(fields['carried by'])) if (!used.has(form)) problems.push({ rule: 'form-not-shown', at: id, message: `the example does not use '${form}'` });
  }
  return problems;
}

/**
 * Read a story one top-level block at a time.
 * @param {string} text the story
 * @param {ReturnType<typeof compileGrammar>} grammar
 * @returns {{blocks: number, problems: {rule: string, at: string, message: string}[]}}
 */
export function checkStory(text, grammar) {
  const lines = text.split('\n');
  const heads = lines.flatMap((line, index) => (/^\S/.test(line) && line.trim() !== 'or' && !line.startsWith('##') ? [index] : []));
  const problems = [];
  heads.forEach((head, index) => {
    const block = lines.slice(head, heads[index + 1] ?? lines.length).filter((line) => !line.trim().startsWith('##'));
    const read = readText(grammar, block.join('\n'));
    if (!read.ok) problems.push({ rule: 'not-read', at: `line ${head + read.line}`, message: `at '${read.near}': ${block[read.line - 1]?.trim()}` });
  });
  return { blocks: heads.length, problems };
}

function main(argv) {
  const option = (name) => { const at = argv.indexOf(name); return at < 0 ? null : argv[at + 1]; };
  const file = option('--walk') ?? option('--story');
  if (argv.length !== 4 || !file || !option('--grammar')) { console.error('usage: node draft-parse.mjs (--walk | --story) <file> --grammar <grammar file>'); return 2; }
  try {
    const grammar = compileGrammar(readFileSync(option('--grammar'), 'utf8'));
    const text = readFileSync(file, 'utf8');
    const walk = option('--walk') ? readWalk(text).filter((one) => one.fields['carried by']) : null;
    const { blocks, problems } = walk ? { blocks: walk.length, problems: checkExamples(walk, grammar) } : checkStory(text, grammar);
    problems.forEach((one) => console.log(`${one.rule}: ${one.at}: ${one.message}`));
    console.log(`${blocks} ${walk ? 'examples' : 'blocks'} read, ${problems.length} problems`);
    return problems.length ? 1 : 0;
  } catch (error) {
    console.error(error.message);
    return 2;
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = main(process.argv.slice(2));
