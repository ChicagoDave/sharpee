#!/usr/bin/env node
/**
 * reduce-chord.mjs — move the repository's Chord from one syntax to the next
 * (ADR-423), and prove what moved.
 *
 * Usage:
 *   node scripts/reduce-chord.mjs ir <out directory>
 *       compile every Chord file of the set and write what the compiler made of
 *       it, with the positions in the source taken out
 *   node scripts/reduce-chord.mjs compare <before directory> <after directory>
 *       list each file whose compiled form differs, and where
 *   node scripts/reduce-chord.mjs rewrite <name> [--write] [<path>...]
 *       apply one rewrite; without --write it only says what it would change
 *   node scripts/reduce-chord.mjs surfaces [--write]
 *       change `is in` to `is on` where the compiler says things are put on the
 *       place (change 39); it compiles each story, since only the kind of the
 *       place says which word it takes
 *   node scripts/reduce-chord.mjs census [<path>...]
 *       count each old form in each file
 *   Any of them takes `--root <directory>` to work on another repository, as
 *   the script's tests do.
 * Exit: 0 when done and nothing differs, 1 when `compare` finds a difference or
 *   `rewrite` leaves something for a person, 2 when the script cannot run.
 *
 * Public interface: REWRITES, FORMS, END_WORDS, isLeftOut, kindOf,
 * withoutPositions, compileRecord, differences, rewriteEndLines,
 * rewriteFences, rewriteInline, rewriteTraitStates, rewriteSecondWith, rewriteQuestions,
 * rewriteBareAsking, rewriteSurfacesAt,
 * countForms.
 *
 * Invariants:
 *   - A rewrite never changes what Chord it does not understand: a line it
 *     cannot place is left as it is and reported.
 *   - The set is the tracked files less LEFT_OUT, and the same for every command.
 *   - `ir`, `compare` and `census` write nothing in the repository's sources.
 *
 * Owner context: repository tooling for the ADR-423 build
 * (docs/work/reduced-chord-syntax/plan.md). Nothing reads it after the merge.
 */
import { execFileSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

/** The repository this script lives in, where the built compiler is. */
const HOME = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
/** The repository whose files are read and written: `--root <directory>`, else this one. */
const REPO = (() => {
  const at = process.argv.indexOf('--root');
  return at < 0 ? HOME : path.resolve(process.argv[at + 1] ?? '');
})();

/**
 * Tracked paths no command reads, by prefix: the Secret Letter (David,
 * 2027-01-01), the published editions, finished plans, retired code, and the
 * two fixtures that are not read as Chord (the plan's Rd3).
 */
const LEFT_OUT = [
  'branch-stories/secret-letter/', 'docs/', 'tutorials/', 'website/public/', 'packages/_archive/', 'tools/_archive/',
  'tools/ide/SharpeeIDE', 'tools/ide/test-fixtures/fernhill-frozen/', 'tools/ide/test-fixtures/editor-measure/',
  'scripts/reduce-chord.mjs', 'scripts/__tests__/reduce-chord.test.ts',
];

/** The word after `end`, for every block the 4.5.0 parser closes with one. `end text` belongs to transcripts. */
export const END_WORDS = [
  'action', 'after', 'before', 'channel', 'chapters', 'claims', 'classes', 'code', 'conversation', 'each', 'every',
  'exchange', 'fact', 'goal', 'greetings', 'honor', 'influence', 'initiative', 'landmarks', 'machine', 'manner', 'on',
  'override', 'passage', 'phrase', 'phrasebook', 'position', 'profile', 'pronouns', 'pushing', 'record', 'sailing',
  'select', 'sequence', 'sound', 'temperament', 'timer', 'topics', 'trait', 'when',
];
const END = `end (?:${END_WORDS.join('|')})`;
const END_LINE = new RegExp(`^[ \\t]*${END}[ \\t]*$`);

/** @typedef {{text: string, changed: number, left: {line: number, text: string}[]}} Rewritten */

// ---------------------------------------------------------------- the set

/** Whether a tracked path is outside the set. */
export const isLeftOut = (file) => LEFT_OUT.some((prefix) => file.startsWith(prefix));

/**
 * What a file is to this script.
 * @param {string} file a path from the repository root
 * @returns {'chord'|'guide'|'inline'|'tree'|null} null when it holds no Chord this script reads
 */
export function kindOf(file) {
  if (/\.(story|chord)$/.test(file)) return 'chord';
  if (/^website\/src\/app\/(chord|learn)\/.*\.mdx$/.test(file)) return 'guide';
  if (file === 'website/src/app/playground/examples.ts') return 'inline';
  if (/\.tests\/[^/]+\.json$/.test(file)) return 'tree';
  if (/\.(ts|js|mjs|cjs|cs)$/.test(file) && /(^|\/)(tests?|__tests__|fixtures|[^/]*\.Tests)\/|\.(test|spec)\.[a-z]+$/.test(file)) return 'inline';
  return null;
}

/**
 * The tracked files of the set, sorted.
 * @param {string[]} under paths to stay within; all of the set when empty
 * @returns {string[]}
 */
function filesOfSet(under = []) {
  const tracked = execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard'], { cwd: REPO, encoding: 'utf8', maxBuffer: 1 << 28 }).split('\n');
  const within = under.map((one) => path.relative(REPO, path.resolve(one)));
  const inside = (file) => !within.length || within.some((one) => one === '' || file === one || file.startsWith(`${one}/`));
  return tracked.filter((file) => file && !isLeftOut(file) && inside(file) && kindOf(file) && existsSync(path.join(REPO, file))).sort();
}

const read = (file) => readFileSync(path.join(REPO, file), 'utf8');

// ------------------------------------------------- what the compiler makes

/**
 * A copy of a compiled form with every position in the source taken out. The
 * keys are `span` and those that end in `Span`; a thing named "spanner" stays.
 * @param {unknown} value
 * @returns {unknown}
 */
export function withoutPositions(value) {
  if (Array.isArray(value)) return value.map(withoutPositions);
  if (value === null || typeof value !== 'object') return value;
  return Object.fromEntries(Object.entries(value)
    .filter(([key]) => key !== 'span' && !/[a-z]Span$/.test(key))
    .map(([key, inner]) => [key, withoutPositions(inner)]));
}

/** An importer that reads beside the story, as the author tool does. */
const importsFrom = (directory) => (name) => {
  const file = path.join(directory, name);
  return existsSync(file) ? readFileSync(file, 'utf8') : null;
};

/**
 * What the compiler makes of one source: its IR, or its errors when it does not
 * compile. An error is kept as its code and the source line it stands on, so
 * that a line which only moved is no difference.
 * @param {object} chord the compiler's package
 * @param {string} source
 * @param {{directory?: string, claims?: string}} [options] where its imports
 *   are, and a claims file to compile against it
 * @returns {{ir: unknown}|{errors: {code: string, at: string}[]}}
 */
export function compileRecord(chord, source, { directory = '.', claims } = {}) {
  const importResolver = importsFrom(directory);
  const result = claims === undefined
    ? chord.compile(source, { importResolver })
    : chord.compileClaims(source, claims, { importResolver, claimsFile: 'claims' });
  if (result.ok) return { ir: withoutPositions(JSON.parse(JSON.stringify(claims === undefined ? result.ir : result.claims))) };
  const own = (claims ?? source).split('\n');
  const errors = result.diagnostics.filter((one) => one.severity === 'error').map((one) => {
    const imported = claims === undefined && one.span.file ? importResolver(one.span.file)?.split('\n') : own;
    return { code: one.code, at: (imported?.[one.span.line - 1] ?? '').trim() };
  });
  return { errors };
}

/** The story a claims file is about: the only `.story` beside it. */
function storyOfClaims(file) {
  const directory = path.dirname(path.join(REPO, file));
  const stories = readdirSync(directory).filter((one) => one.endsWith('.story'));
  return stories.length === 1 ? path.join(directory, stories[0]) : null;
}

/** Compile every Chord file of the set into a directory. */
function writeIr(out) {
  const chord = loadChord();
  const count = { compiled: 0, refused: 0, claims: 0, imported: 0 };
  for (const file of filesOfSet().filter((one) => kindOf(one) === 'chord')) {
    const source = read(file);
    const directory = path.dirname(path.join(REPO, file));
    let record;
    if (file.endsWith('.chord')) {
      const story = /^claims\b/m.test(source) ? storyOfClaims(file) : null;
      if (!story) { count.imported++; continue; } // read with the story that imports it
      record = compileRecord(chord, readFileSync(story, 'utf8'), { directory, claims: source });
      count.claims++;
    } else record = compileRecord(chord, source, { directory });
    count['errors' in record ? 'refused' : 'compiled']++;
    const target = path.join(out, `${file}.json`);
    mkdirSync(path.dirname(target), { recursive: true });
    writeFileSync(target, `${JSON.stringify(record, null, 1)}\n`);
  }
  console.log(`${count.compiled + count.refused} files compiled: ${count.compiled} with no error, ${count.refused} with errors (${count.claims} of all are claims files). ${count.imported} .chord files are read with the story that imports them.`);
}

/**
 * Where two compiled forms differ.
 * @param {unknown} before
 * @param {unknown} after
 * @param {string} [at]
 * @returns {{at: string, before: unknown, after: unknown}[]}
 */
export function differences(before, after, at = '') {
  if (before === after) return [];
  const plain = (value) => value !== null && typeof value === 'object';
  if (!plain(before) || !plain(after) || Array.isArray(before) !== Array.isArray(after)) return [{ at: at || '(whole)', before, after }];
  const keys = [...new Set([...Object.keys(before), ...Object.keys(after)])];
  return keys.flatMap((key) => differences(before[key], after[key], at ? `${at}.${key}` : key));
}

const filesUnder = (directory) => readdirSync(directory, { recursive: true }).map(String)
  .filter((one) => one.endsWith('.json') && statSync(path.join(directory, one)).isFile()).sort();

/** Compare two directories `ir` wrote. */
function compareIr(beforeDirectory, afterDirectory) {
  const before = new Set(filesUnder(beforeDirectory));
  const after = new Set(filesUnder(afterDirectory));
  let differ = 0;
  for (const file of [...new Set([...before, ...after])].sort()) {
    const name = file.replace(/\.json$/, '');
    if (!after.has(file) || !before.has(file)) {
      differ++;
      console.log(`${name}: only ${before.has(file) ? 'before' : 'after'}`);
      continue;
    }
    const found = differences(JSON.parse(readFileSync(path.join(beforeDirectory, file), 'utf8')), JSON.parse(readFileSync(path.join(afterDirectory, file), 'utf8')));
    if (!found.length) continue;
    differ++;
    const short = (value) => (value === undefined ? 'nothing' : JSON.stringify(value).slice(0, 90));
    console.log(`${name}: ${found.length} difference${found.length === 1 ? '' : 's'}`);
    for (const one of found.slice(0, 5)) console.log(`  ${one.at}: ${short(one.before)} -> ${short(one.after)}`);
    if (found.length > 5) console.log(`  and ${found.length - 5} more`);
  }
  console.log(`${new Set([...before, ...after]).size} files compared, ${differ} differ`);
  return differ ? 1 : 0;
}

// -------------------------------------------------------------- rewrites

/**
 * Take the lines that close a block out of Chord text. Where that leaves two
 * blank lines together, one goes. A line that starts with `end` and is not one
 * of these is left and reported: the 4.5.0 parser stops at it, so a story that
 * compiles has none.
 * @param {string} text
 * @returns {Rewritten}
 */
export function rewriteEndLines(text) {
  const kept = [];
  const left = [];
  let changed = 0;
  text.split('\n').forEach((line, index) => {
    if (END_LINE.test(line)) { changed++; kept.push(null); return; }
    if (/^[ \t]*end\b/.test(line)) left.push({ line: index + 1, text: line.trim() });
    kept.push(line);
  });
  const out = [];
  kept.forEach((line, index) => {
    if (line === null) return;
    const closedAbove = index > 0 && kept[index - 1] === null;
    if (line.trim() === '' && closedAbove && out.length && out[out.length - 1].trim() === '') return;
    out.push(line);
  });
  return { text: out.join('\n'), changed, left };
}

/**
 * Rewrite each ```chord block of a page, and nothing outside them.
 * @param {string} text
 * @param {(code: string) => Rewritten} rewrite
 * @returns {Rewritten}
 */
export function rewriteFences(text, rewrite) {
  let changed = 0;
  const left = [];
  const out = text.replace(/^([ \t]*```chord[^\n]*\n)([\s\S]*?)(^[ \t]*```)/gm, (whole, open, code, close, offset) => {
    const done = rewrite(code);
    changed += done.changed;
    const first = text.slice(0, offset).split('\n').length;
    left.push(...done.left.map((one) => ({ line: first + one.line, text: one.text })));
    return open + done.text + close;
  });
  return { text: out, changed, left };
}

/**
 * Take block-closing lines out of the Chord inside a test's source, in the
 * three ways it is written there: as a line of a template or raw string, as a
 * string of its own in a list or a sum, and between two `\n` in a string.
 * @param {string} text
 * @returns {Rewritten}
 */
export function rewriteInline(text) {
  let changed = 0;
  const left = [];
  const out = [];
  const closing = new RegExp(`^[ \\t]*${END}[ \\t]*(\`.*|""".*)$`);
  const alone = new RegExp(`^[ \\t]*(['"\`])[ \\t]*${END}(?:\\\\n)*\\1[ \\t]*([,+]?)[ \\t]*$`);
  const last = new RegExp(`^[ \\t]*(['"\`])[ \\t]*${END}(?:\\\\n)*\\1[ \\t]*([;)\\]].*)$`);
  const element = new RegExp(`(['"\`])[ \\t]*${END}\\1,[ \\t]*`, 'g');
  const final = new RegExp(`,[ \\t]*(['"\`])[ \\t]*${END}\\1(?=[ \\t]*\\])`, 'g');
  const between = new RegExp(`\\\\n[ \\t]*${END}(?=\\\\n|['"\`])`, 'g');
  text.split('\n').forEach((line, index) => {
    const note = () => left.push({ line: index + 1, text: line.trim() });
    if (END_LINE.test(line)) { changed++; out.push(null); return; }
    const own = line.match(alone);
    if (own) {
      const above = own[2] === '' ? out.findLastIndex((one) => one !== null) : -1;
      if (above >= 0) out[above] = out[above].replace(/[ \t]*\+[ \t]*$/, ''); // the sum ends one line sooner
      changed++;
      out.push(null);
      return;
    }
    const shut = line.match(closing) ?? line.match(last);
    if (shut) {
      const rest = shut[shut.length - 1];
      const above = out.findLastIndex((one) => one !== null);
      if (above < 0) { note(); out.push(line); return; }
      changed++;
      out[above] = out[above].replace(/[ \t]*\+[ \t]*$/, '') + rest;
      out.push(null);
      return;
    }
    let done = line;
    for (const pattern of [element, final, between]) done = done.replace(pattern, () => { changed++; return ''; });
    if (new RegExp(`(['"\`]|\\\\n)[ \\t]*${END}(\\\\n|['"\`])`).test(done)) note();
    out.push(done);
  });
  return { text: out.filter((line) => line !== null).join('\n'), changed, left };
}

/** `a` or `an` before a name, by how its first word sounds. */
function oneArticle(name) {
  if (/^(?:hour|honest|heir|honou?r)/i.test(name)) return 'an';
  if (/^(?:uni(?![nm])|use|usu|uku|ute|eu|ewe|one\b|once)/i.test(name)) return 'a';
  return /^[aeiou]/i.test(name) ? 'an' : 'a';
}

const KIND = /^[ \t]*an? (person|room|region|expanse|thing|door|container|supporter|vehicle)\b/;

/**
 * Rewrite the names of ADR-423 changes 1 and 4, by Rd6. `proper` comes off and
 * takes the article with it; a thing created with `the` is created with `a`,
 * `an` or `some`, as its `singular` or `plural` says; a bracketed list of
 * rooms becomes a section. A person created with `the` and a name that had no
 * article and no `proper` are left as they are: their printed article moves,
 * and `personsWhoseArticleMoves` lists them.
 *
 * It reads a block by its lines, which are parted by a line end or, inside a
 * test's string, by `\n`, so that one function serves every kind of file.
 * @param {string} text
 * @returns {Rewritten}
 */
export function rewriteNames(text) {
  const edits = [];
  const left = [];
  const lineAt = (offset) => text.slice(0, offset).split('\n').length;
  const head = /(^|\n|\\n|['"`])([ \t]*)create (?:(the|a|an|some) )?([A-Za-z0-9$][^\\\n'"`]*(?:'[a-z ][^\\\n'"`]*)*)/g;
  for (const found of text.matchAll(head)) {
    const [whole, , , article, name] = found;
    const articleAt = found.index + whole.length - name.length - (article ? article.length + 1 : 0);
    const bodyAt = found.index + whole.length;
    const rest = text.slice(bodyAt);
    const next = rest.search(/(?:\n|\\n|['"`])(?:[ \t]*)(?:create|define|before the|when the game|use|story) /);
    const body = next < 0 ? rest : rest.slice(0, next);
    let kind = null;
    let number = null;
    let proper = false;
    let at = 0;
    for (const piece of body.split(/(\\n|\n)/)) {
      const start = bodyAt + at;
      at += piece.length;
      const line = piece.replace(/^([ \t]*)['"`](?=[ \t])/, (quote) => ' '.repeat(quote.length));
      if (kind && line.trim() === '') { if (piece !== '\n' && piece !== '\\n') break; continue; }
      if (piece === '\n' || piece === '\\n') continue;
      const own = line.match(KIND);
      if (own && !kind) kind = own[1];
      if (!kind) continue;
      if (/^[ \t]*(?:[a-z][a-z' -]*[a-z], )*[a-z' -]*\b(?:proper)\b/.test(line) || own) {
        number ??= line.match(/, *(singular|plural)\b/)?.[1] ?? null;
        const word = line.match(/(, *)proper\b(?=[ \t]*(?:,|$|['"`]|\$\{))/) ?? line.match(/^([ \t]*)proper\b(?:, *|[ \t]*$)/);
        if (word) {
          proper = true;
          if (word[0].startsWith(',')) edits.push([start + word.index, start + word.index + word[0].length, '']);
          else if (line.trim() === 'proper') edits.push([start, start + piece.length + 1, '']);
          else edits.push([start + word[1].length, start + word[0].length, '']);
        }
      } else number ??= line.match(/^(?:[ \t]*|[ \t]+[a-z][a-z' ,-]*, *)(singular|plural)\b/)?.[1] ?? null;
      const list = line.match(/ (with|and) (route|allowed-rooms|forbidden-rooms) \[([^\]]*)\]( and )?/);
      if (list) {
        const [all, joint, field, rooms, more] = list;
        edits.push([start + list.index, start + list.index + all.length, more ? ` ${joint} ` : '']);
        const indent = line.match(/^[ \t]*/)[0];
        const sep = text.startsWith('\\n', start + piece.length) || !text.startsWith('\n', start + piece.length) ? '\\n' : '\n';
        const quoted = /^[ \t]*['"`]/.test(piece);
        if (quoted) { left.push({ line: lineAt(start), text: line.trim() }); edits.pop(); }
        else edits.push([start + piece.length, start + piece.length, [`${indent}${field}`, ...rooms.split(',').map((room) => `${indent}  ${room.trim()}`)].map((one) => sep + one).join('')]);
      }
    }
    if (!kind) continue;
    if (proper && article) edits.push([articleAt, articleAt + article.length + 1, '']);
    else if (!proper && article === 'the' && !['person', 'room', 'region', 'expanse'].includes(kind)) {
      if (!number) left.push({ line: lineAt(articleAt), text: `create the ${name}` });
      else edits.push([articleAt, articleAt + 3, number === 'plural' ? 'some' : oneArticle(name)]);
    }
  }
  edits.sort((a, b) => b[0] - a[0] || b[1] - a[1]);
  let out = text;
  for (const [from, to, put] of edits) out = out.slice(0, from) + put + out.slice(to);
  return { text: out, changed: edits.length, left };
}

// ---- requirements (change 8)

/** Whether a condition joins two at its top level, outside parentheses. */
function isJoined(condition, word = '(?:and|or)') {
  let flat = condition;
  while (/\([^()]*\)/.test(flat)) flat = flat.replace(/\([^()]*\)/g, '_');
  return new RegExp(` ${word} `).test(flat);
}

/** The opposite of a condition, in Chord's words. */
export function oppositeOf(condition) {
  if (isJoined(condition)) return `not (${condition})`;
  if (condition.startsWith('not ')) return condition.slice(4).replace(/^\((.*)\)$/, '$1');
  const quantified = condition.match(/^(any|no) ([\w-]+)$/);
  if (quantified) return `${quantified[1] === 'any' ? 'no' : 'any'} ${quantified[2]}`;
  const is = condition.match(/^(.+?) is (not )?(.+)$/);
  if (is && !/^(?:at least|at most|more than|less than|fewer than|any|no)\b/.test(is[3])) return `${is[1]} is ${is[2] ? '' : 'not '}${is[3]}`;
  return `not ${condition}`;
}

/** What a `must` line requires, as a condition; null when it cannot be said by rule. */
function requirementOf(subject, predicate) {
  const verbs = { be: 'is', have: 'has', hold: 'holds', wear: 'wears', see: 'can see', reach: 'can reach' };
  const [verb, ...rest] = predicate.split(' ');
  if (!verbs[verb] || (verb === 'be' && rest[0] === 'any') || / or /.test(predicate)) return null;
  return [subject, verbs[verb], ...rest].join(' ');
}

const both = (guard, reason) => (guard === null ? reason : [guard, reason].map((one) => (isJoined(one, 'or') ? `(${one})` : one)).join(' and '));

/**
 * Turn each list of `must` and `refuse when` lines into clauses, one for each
 * line and one for what the act does, whose `while` is the opposite of the
 * last refusal (Rd4). A list in a topic row becomes rows on the same topic. In
 * a `define action` block the lines of its body go into the last clause.
 *
 * Left for a person: `must be any`, a `must` with an `or`, a head with
 * `, once` or `during`, and an `on every turn` clause.
 * @param {string} text
 * @returns {Rewritten}
 */
export function rewriteRequirements(text) {
  const lines = text.split('\n');
  const left = [];
  let changed = 0;
  const indentOf = (line) => line.match(/^[ \t]*/)[0].length;
  const isBlank = (line) => line.trim() === '';
  /** The condition under which a line refuses, and its phrase; undefined for another line, null for one a person rewrites. */
  const refusalOf = (line) => {
    const when = line.match(/^\s+refuse when (.+): *([\w-]+)\s*$/);
    if (when) return { reason: when[1], phrase: when[2] };
    const must = line.match(/^\s+((?:the|it|its)\b.*?) must (.+): *([\w-]+)\s*$/);
    if (!must) return undefined;
    const needed = requirementOf(must[1], must[2]);
    return needed === null ? null : { reason: oppositeOf(needed), phrase: must[3] };
  };
  const out = [];
  for (let at = 0; at < lines.length; at++) {
    const head = lines[at];
    const clause = head.match(/^(\s+)(on (?!every turn).+?)((?:, (?:once|(?:before|after) [\w-]+))*)\s*$/);
    const row = head.match(/^(\s+)(about .+):\s*$/);
    const action = head.match(/^(\s*)define action ([\w-]+)(?: while .*)?\s*$/);
    const indent = indentOf(head);
    if (!clause && !row && !action) { out.push(head); continue; }
    let end = at + 1;
    while (end < lines.length && (isBlank(lines[end]) || indentOf(lines[end]) > indent)) end++;
    while (end > at + 1 && isBlank(lines[end - 1])) end--;
    const body = lines.slice(at + 1, end);
    const inner = body.length ? indentOf(body.find((line) => !isBlank(line)) ?? '') : 0;
    const found = body.map((line) => (indentOf(line) === inner ? refusalOf(line) : undefined));
    if (!found.some((one) => one !== undefined)) { out.push(head); continue; }
    const [base, guard] = (clause ? clause[2] : row ? row[2] : `on the player ${action[2]}`).split(/ while (.*)/s);
    if (found.includes(null) || (clause && (/once/.test(clause[3]) || / during /.test(base)))) {
      left.push({ line: at + 1, text: head.trim() });
      out.push(head);
      continue;
    }
    const pad = ' '.repeat(action ? inner : indent);
    const tail = clause ? clause[3] : row ? ':' : '';
    const headFor = (reason) => `${pad}${base} while ${both(action ? null : guard ?? null, reason)}${tail}`;
    const pieces = [];
    const rest = [];
    const kept = [];
    let notes = [];
    let last = null;
    let inBody = false;
    body.forEach((line, index) => {
      const one = found[index];
      if (one) {
        pieces.push([...notes, headFor(one.reason), `${pad}  refuse ${one.phrase}`]);
        notes = [];
        last = one.reason;
        changed++;
        return;
      }
      if (/^\s*#/.test(line) && found.slice(index).some(Boolean)) { notes.push(action ? line : line.slice(Math.min(2, inner - indent))); return; }
      if (action) {
        if (indentOf(line) === inner && !isBlank(line)) inBody = !/^\s+(?:grammar|directions|phrases\b.*|score .*|refuse without .*|otherwise refuse .*|about .*|(?:the|a) \S+ (?:must be|takes|is) .*|on .*|after .*)\s*$/.test(line);
        (inBody ? rest : kept).push(line);
      } else rest.push(line);
    });
    const trim = (some) => { while (some.length && isBlank(some[0])) some.shift(); while (some.length && isBlank(some.at(-1))) some.pop(); return some; };
    trim(rest); trim(kept);
    if (rest.length) pieces.push([headFor(oppositeOf(last)), ...rest.map((line) => (action && !isBlank(line) ? `  ${line}` : line))]);
    const between = row ? [] : [''];
    const joined = pieces.flatMap((piece, index) => (index ? [...between, ...piece] : piece));
    if (action) out.push(head, ...kept, '', ...joined);
    else out.push(...joined);
    at = end - 1;
  }
  return { text: out.join('\n'), changed, left };
}

// ---- default responses (change 9)

const WITHOUT = /^\s+refuse without ([\w-]+): *([\w-]+)\s*$/;
const OTHERWISE = /^\s+otherwise refuse ([\w-]+)\s*$/;

/**
 * Turn the `refuse without` and `otherwise refuse` lines of each action into
 * one `default responses` block, which stands where the first of them stood.
 * An action that is asked for two things by name is left for a person, since
 * `nothing named` is about the first thing only.
 * @param {string} text
 * @returns {Rewritten}
 */
export function rewriteDefaultResponses(text) {
  const lines = text.split('\n');
  const left = [];
  const out = [];
  let changed = 0;
  const indentOf = (line) => line.match(/^[ \t]*/)[0].length;
  for (let at = 0; at < lines.length; at++) {
    const head = lines[at].match(/^(\s*)define action ([\w-]+)/);
    if (!head) { out.push(lines[at]); continue; }
    let end = at + 1;
    while (end < lines.length && (lines[end].trim() === '' || indentOf(lines[end]) > head[1].length)) end++;
    const block = lines.slice(at, end);
    const without = block.filter((line) => WITHOUT.test(line));
    const otherwise = block.filter((line) => OTHERWISE.test(line));
    at = end - 1;
    if (!without.length && !otherwise.length) { out.push(...block); continue; }
    // The first thing asked for: the first slot of the first pattern that has one.
    const first = block.slice(block.findIndex((line) => /^\s+grammar\s*$/.test(line)) + 1).join('\n').match(/(?<!\[)\bthe ([\w-]+)/)?.[1];
    if (without.length > 1 || otherwise.length > 1 || (without.length && without[0].match(WITHOUT)[1] !== first)) {
      left.push({ line: at + 1 - block.length + 1, text: block[0].trim() });
      out.push(...block);
      continue;
    }
    const pad = ' '.repeat(indentOf([...without, ...otherwise][0]));
    const made = [`${pad}default responses`];
    if (without.length) made.push(`${pad}  nothing named:`, `${pad}    phrase ${without[0].match(WITHOUT)[2]}`);
    if (otherwise.length) made.push(`${pad}  no answer:`, `${pad}    phrase ${otherwise[0].match(OTHERWISE)[1]}`);
    let placed = false;
    for (const line of block) {
      if (!WITHOUT.test(line) && !OTHERWISE.test(line)) { out.push(line); continue; }
      changed++;
      if (!placed) out.push(...made);
      placed = true;
    }
  }
  return { text: out.join('\n'), changed, left };
}

/** The same for a test's source, where a line that was not read as part of a block is left for a person. */
function rewriteInlineDefaultResponses(text) {
  const done = rewriteDefaultResponses(text);
  done.text.split('\n').forEach((line, index) => {
    if (/\brefuse without [\w-]+:|\botherwise refuse [\w-]/.test(line)) done.left.push({ line: index + 1, text: line.trim().slice(0, 140) });
  });
  return done;
}

// ---- acts and the things they name (changes 5 and 6)

const UNDERSCORED = /\b(asking_for|looking_under|saying_(?:goodbye|no|sorry|yes)|setting_course|switching_on|switching_off|taking_off)\b/g;
const JOINED = /^(.*?\b[a-z]+ing) ((?:to|for|from|at|in|into|onto|with) .+)$/;

/**
 * Write each clause's head as the player types the command: an act of two
 * words with no underscore, and the block's owner named where the head named
 * only the other thing. `it` is the owner in a trait.
 *
 * Left for a person: `anything as the <role>`, and a head on asking for
 * something in a block whose owner is not a person.
 * @param {string} text
 * @returns {Rewritten}
 */
export function rewriteActs(text) {
  const lines = text.split('\n');
  const left = [];
  let changed = 0;
  let owner = null;
  let isPerson = false;
  const out = lines.map((line, at) => {
    const create = line.match(/^[\s'"`]*create (?:(the|an?|some) )?(.+?)(?: aka .*)?\s*$/);
    if (create && !/^\s{2,}/.test(line)) {
      owner = `${create[1] ? 'the ' : ''}${create[2]}`;
      const kind = (lines[at + 1] ?? '').trim();
      isPerson = /^an? person\b/.test(kind);
    } else if (/^[\s'"`]*define trait /.test(line)) {
      owner = 'it';
      isPerson = true;
    } else if (/^\S/.test(line) && !/^(?:\$|[`'"])/.test(line)) owner = null;
    let put = line;
    if (/^\s*(?:define|extend|remove from) action \w+_|^\s*when [a-z]+ing_/.test(line)) put = line.replace(UNDERSCORED, (act) => act.replace(/_/g, ' '));
    const head = line.match(/^(\s+(?:on|after) )((?!every turn|hearing\b).*?)((?: while .*| during .*|, (?:once|before |after ).*)?)$/);
    if (head) {
      let [, opens, words, tail] = head;
      if (/anything as the /.test(words)) { left.push({ line: at + 1, text: line.trim() }); return line; }
      const asked = words.match(/^(.*\b)asking_for(?: (.+))?$/);
      if (asked) {
        if (!owner || !isPerson) { left.push({ line: at + 1, text: line.trim() }); return line; }
        words = `${asked[1]}asking ${owner} for ${asked[2] ?? 'anything'}`;
      } else {
        words = words.replace(UNDERSCORED, (act) => act.replace(/_/g, ' '));
        const joined = words.match(JOINED);
        if (joined && !/\bsetting$/.test(joined[1])) {
          if (!owner) { left.push({ line: at + 1, text: line.trim() }); return line; }
          // `giving for Corvin` got round a rule that took one word after `to` for a value.
          words = `${joined[1]} ${owner} ${/\b(?:giving|showing)$/.test(joined[1]) ? joined[2].replace(/^for /, 'to ') : joined[2]}`;
        }
      }
      put = `${opens}${words}${tail}`;
    }
    if (put !== line) changed++;
    return put;
  });
  return { text: out.join('\n'), changed, left };
}

/** The same for a test's source, where an old form in a one-line string is left for a person. */
function rewriteInlineActs(text) {
  const done = rewriteActs(text);
  done.text.split('\n').forEach((line, index) => {
    if (/(?:on|after) [^'"`]*?\b(?:asking_for|looking_under|saying_\w+|setting_course|switching_o\w+|taking_off)\b/.test(line) || /\\n +(?:on|after) [^\\]*?(?<!setting)(?<=ing) (?:to|for|from|at|with) /.test(line)) done.left.push({ line: index + 1, text: line.trim().slice(0, 140) });
  });
  return done;
}

/** The same for a test's source, where a list written inside one-line strings is left for a person. */
function rewriteInlineRequirements(text) {
  const done = rewriteRequirements(text);
  done.text.split('\n').forEach((line, index) => {
    if (/\brefuse when .+: ?[\w-]+/.test(line) || /\bmust (?:be|have|hold|wear|see|reach) [^.]*: [\w-]+/.test(line)) done.left.push({ line: index + 1, text: line.trim().slice(0, 140) });
  });
  return done;
}

// ---- a trait's states line has a name (change 13)

/**
 * Give the `states` line of each trait the trait's own name. A trait with two
 * such lines is left for a person, since each needs a name of its own.
 * @param {string} text
 * @returns {Rewritten}
 */
export function rewriteTraitStates(text) {
  const left = [];
  let changed = 0;
  let trait = null;
  let seen = 0;
  const out = text.split('\n').map((line, at) => {
    const head = line.match(/^[\s'"`]*define trait ([a-z][\w-]*)/);
    if (head) { trait = head[1]; seen = 0; return line; }
    if (/^(?:\S|\s*['"`]?(?:create|define|story)\b)/.test(line) && !/^['"`]\s/.test(line)) trait = null;
    const states = trait && line.match(/^([\s'"`]+)states((?:, reversible)?:.*)$/);
    if (!states) return line;
    if (++seen > 1) { left.push({ line: at + 1, text: line.trim() }); return line; }
    changed++;
    return `${states[1]}${trait} states${states[2]}`;
  });
  return { text: out.join('\n'), changed, left };
}

/** The same for a test's source, where a trait written inside a one-line string is left for a person. */
function rewriteInlineTraitStates(text) {
  const done = rewriteTraitStates(text);
  done.text.split('\n').forEach((line, index) => {
    if (/define trait [\w-]+(?:(?!\\n\S).)*\\n\s+states(?:, reversible)?:/.test(line)) done.left.push({ line: index + 1, text: line.trim().slice(0, 140) });
  });
  return done;
}

// ---- two passed values are joined with `and` (change 17)

/**
 * Change every `with` after the first on a `phrase` line to `and`.
 * @param {string} text
 * @returns {Rewritten}
 */
export function rewriteSecondWith(text) {
  let changed = 0;
  const out = text.split('\n').map((line) => {
    if (!/^[\s'"`]*phrase [\w-]+ with [\w -]+ = /.test(line)) return line;
    const first = line.indexOf(' with ') + ' with '.length;
    const rest = line.slice(first).replace(/ with (?=[\w -]+ = )/g, () => { changed++; return ' and '; });
    return line.slice(0, first) + rest;
  });
  return { text: out.join('\n'), changed, left: [] };
}

// ---- a question names who asks it (change 23)

const TALK_HEAD = /(?:^\s*|['"`])define (?:topics|greetings|exchange [\w-]+|conversation [\w-]+|initiative) for ([^,\n'"`\\]+)/;
const THEN_ASKS = /^([\s'"`]*(?:about .*: |answer .*: |on [\w-]+: |first time: |beat: )?)then (asks|invites)\b/;

/**
 * Write the person's name for the `then` of `then asks` and `then invites`. The
 * name is that of the block of talk the line stands in; a line in no such
 * block is left for a person.
 * @param {string} text
 * @returns {Rewritten}
 */
export function rewriteQuestions(text) {
  const left = [];
  let changed = 0;
  let person = null;
  const out = text.split('\n').map((line, at) => {
    const head = line.match(TALK_HEAD);
    if (head) person = head[1].trim();
    else if (/(?:^\s*|['"`])(?:create|define) /.test(line)) person = null;
    if (!THEN_ASKS.test(line)) {
      if (/\bthen (?:asks|invites) [a-z][\w-]*(?:\\n|['"`]|$)/.test(line)) left.push({ line: at + 1, text: line.trim().slice(0, 140) });
      return line;
    }
    if (!person) { left.push({ line: at + 1, text: line.trim() }); return line; }
    changed++;
    return line.replace(THEN_ASKS, (_, before, word) => `${before}${person} ${word}`);
  });
  return { text: out.join('\n'), changed, left };
}

// ---- a feeling, and whose mood it is (changes 30 and 31)

const FEELING_MAKES = { despises: 'despise', hates: 'hate', dislikes: 'dislike', likes: 'like', trusts: 'trust', 'wary of': 'wary of', 'devoted to': 'devoted to', neutral: 'neutral toward' };
const FEELING = '(despises|hates|dislikes|wary of|neutral|likes|trusts|devoted to)';
const FEELS = new RegExp(`\\bfeels ${FEELING}(?: toward)? (?=\\S)`, 'g');
const CHANGE_FEELING = new RegExp(`\\bchange feeling toward (.+?) to ${FEELING}(?![\\w-])`);
const CHANGE_MOOD = /\bchange mood to (?=[a-z])/;
const OWNER_HEAD = /(?:^\s*|['"`]|\\n)create ((?:the |an? |some )?[^,\n'"`\\]+?)(?: aka [^\n'"`\\]*)?\s*(?=$|['"`\\])/;

/**
 * Take `feels` off each feeling, and name the person whose mood or feeling a
 * statement changes: whoever's `create` block or block of talk it stands in.
 * A statement in no such block is left for a person. `change feeling` ended
 * the feeling it took the place of, and `make` does not, so each one
 * rewritten is listed for a person too.
 * @param {string} text
 * @returns {Rewritten}
 */
export function rewriteFeelings(text) {
  const left = [];
  let changed = 0;
  let person = null;
  const out = text.split('\n').map((line, at) => {
    const head = line.match(OWNER_HEAD) ?? line.match(TALK_HEAD);
    if (head) person = head[1].trim();
    else if (/(?:^|['"`])define /.test(line)) person = null;
    let now = line.replace(FEELS, (_, word) => `${/ of$| to$|^neutral$/.test(word) ? 'is ' : ''}${word === 'neutral' ? 'neutral toward' : word} `);
    if (CHANGE_MOOD.test(now) || CHANGE_FEELING.test(now)) {
      if (!person) left.push({ line: at + 1, text: line.trim().slice(0, 140) });
      else {
        if (CHANGE_FEELING.test(now)) left.push({ line: at + 1, text: `does the old feeling end? ${line.trim().slice(0, 120)}` });
        now = now.replace(CHANGE_MOOD, () => `change ${person}'s mood to `).replace(CHANGE_FEELING, (_, target, word) => `make ${person} ${FEELING_MAKES[word]} ${target}`);
      }
    }
    if (now !== line) changed++;
    return now;
  });
  return { text: out.join('\n'), changed, left };
}

// ---- three unfinished features (change 36)

const UNFINISHED_BLOCK = /^define (?:profile|honor) [\w-]+\s*$/;
const UNFINISHED_LINE = /^\s+(?:cognitive-profile\b|protects\s|honor\s(?:[\w-]+\s)?before\b)/;
const EXCEPT_TO_PROTECT = /^(\s+never .*?), except to protect .*$/;
const TEMPERAMENT = /^(\s+temperament )(.*)$/;
const FORCES = '(?:fear|desire|duty|honor|love)';

/**
 * Take out `define profile`, `cognitive-profile`, `protects`, `except to
 * protect`, `honor before`, `define honor`, and each pair of a `temperament`
 * that weighs honor. A temperament that weighed nothing else goes. One that
 * names a `define temperament` keeps its name.
 * @param {string} text
 * @returns {Rewritten}
 */
export function rewriteUnfinished(text) {
  const left = [];
  let changed = 0;
  let inBlock = false;
  const out = [];
  text.split('\n').forEach((line, at) => {
    if (/^\S/.test(line)) inBlock = UNFINISHED_BLOCK.test(line);
    if (inBlock || UNFINISHED_LINE.test(line)) {
      changed++;
      return;
    }
    let now = line.replace(EXCEPT_TO_PROTECT, '$1');
    const temperament = now.match(TEMPERAMENT);
    if (temperament && /\bhonor over\b|\bover honor\b/.test(now)) {
      const [, head, rest] = temperament;
      const [, name, pairs, whilst] = rest.match(new RegExp(`^(?:([\\w-]+) with )?(${FORCES} over ${FORCES}(?: and ${FORCES} over ${FORCES})*)( while [\\w-]+)?\\s*$`)) ?? [];
      const kept = pairs?.split(' and ').filter((pair) => !/\bhonor\b/.test(pair));
      if (!kept) left.push({ line: at + 1, text: line.trim() });
      else {
        changed++;
        if (!kept.length && !name) return;
        now = `${head}${name ? `${name}${kept.length ? ' with ' : ''}` : ''}${kept.join(' and ')}${whilst ?? ''}`;
      }
    } else if (now !== line) changed++;
    out.push(now);
  });
  return { text: out.join('\n'), changed, left };
}

// ---- a clause on asking or telling with nothing after it (change 29)

const BARE_ASKING = /^(\s*)on (?:the player|anyone) (?:asking|telling)(?:(?: or|,) (?:asking|telling))?\s*$/;
const ABOUT_ASKING = /^\s*(?:on|after) (?!.* while .*(?:asking|telling))[A-Za-z' ]*\b(?:asking|telling)(?:(?:,| or| and) [a-z]+ing)*(?: while .*)?\s*$/;

/**
 * Turn a person's bare clause on asking or telling into `default responses`
 * with `no answer:`. It does so only where the clause is one `phrase` line, is
 * the only such clause of its block, and the person has topics in the file, so
 * that the clause was what answered when no topic did. Every other is left for
 * a person.
 * @param {string} text
 * @returns {Rewritten}
 */
export function rewriteBareAsking(text) {
  const lines = text.split('\n');
  const left = [];
  let changed = 0;
  const withTopics = new Set([...text.matchAll(/^\s*define topics for (.+?)\s*$/gm)].map((one) => one[1].replace(/^(?:the|an?) /i, '').toLowerCase()));
  const starts = lines.flatMap((line, at) => (/^\S/.test(line) ? [at] : []));
  const ownerAt = (at) => {
    const start = starts.findLast((one) => one <= at) ?? -1;
    const end = starts.find((one) => one > at) ?? lines.length;
    return { name: lines[start]?.match(/^create (?:(?:the|an?) )?(.+?)(?: aka .*)?\s*$/i)?.[1].toLowerCase(), start, end };
  };
  for (let at = 0; at < lines.length; at++) {
    if (!ABOUT_ASKING.test(lines[at])) continue;
    const { name, start, end } = ownerAt(at);
    const indent = lines[at].match(/^\s*/)[0].length;
    const body = [];
    for (let next = at + 1; next < end && (lines[next].trim() === '' || lines[next].match(/^\s*/)[0].length > indent); next++) if (lines[next].trim()) body.push(lines[next]);
    const block = lines.slice(Math.max(start, 0), end);
    const alone = block.filter((line) => ABOUT_ASKING.test(line)).length === 1 && !block.some((line) => /^\s*default responses\s*$/.test(line));
    if (!BARE_ASKING.test(lines[at]) || body.length !== 1 || !/^\s*phrase [\w-]+(?: with .*)?\s*$/.test(body[0]) || !alone || !withTopics.has(name)) {
      left.push({ line: at + 1, text: lines[at].trim() });
      continue;
    }
    const pad = ' '.repeat(indent);
    lines[at] = `${pad}default responses\n${pad}  no answer:`;
    const phrase = lines.indexOf(body[0], at);
    lines[phrase] = `${pad}    ${body[0].trim()}`;
    changed++;
  }
  return { text: lines.join('\n'), changed, left };
}

// ---- a surface takes `on` (change 39)

/**
 * Change `in` to `on` at each place the compiler reports. The report points at
 * the place's name, so the word before it is the one that changes.
 * @param {string} text
 * @param {{line: number, column: number}[]} at where each name starts, counted from 1
 * @returns {Rewritten}
 */
export function rewriteSurfacesAt(text, at) {
  const lines = text.split('\n');
  const left = [];
  let changed = 0;
  const seen = new Set();
  for (const { line, column } of [...at].sort((a, b) => b.line - a.line || b.column - a.column)) {
    if (seen.has(`${line}:${column}`)) continue;
    seen.add(`${line}:${column}`);
    const whole = lines[line - 1] ?? '';
    const before = whole.slice(0, column - 1);
    const put = before.replace(/\bin (the |an? |some )?$/, (_, article) => `on ${article ?? ''}`);
    if (put === before) { left.push({ line, text: whole.trim() }); continue; }
    lines[line - 1] = put + whole.slice(column - 1);
    changed++;
  }
  return { text: lines.join('\n'), changed, left };
}

/** Run the surfaces rewrite over every story, by compiling it. */
function applySurfaces(write) {
  const chord = loadChord();
  const spots = new Map();
  for (const file of filesOfSet().filter((one) => one.endsWith('.story'))) {
    const directory = path.dirname(path.join(REPO, file));
    const result = chord.compile(read(file), { importResolver: importsFrom(directory) });
    for (const one of result.diagnostics.filter((d) => d.code === 'analysis.place-word' && /^Things are put on/.test(d.message))) {
      const at = one.span.file ? path.relative(REPO, path.join(directory, one.span.file)) : file;
      spots.set(at, [...(spots.get(at) ?? []), one.span]);
    }
  }
  let changed = 0;
  let forPerson = 0;
  for (const [file, at] of spots) {
    const text = read(file);
    const done = rewriteSurfacesAt(text, at);
    changed += done.changed;
    for (const one of done.left) { forPerson++; console.log(`by hand: ${file}:${one.line}: ${one.text}`); }
    if (write && done.text !== text) writeFileSync(path.join(REPO, file), done.text);
  }
  console.log(`chord: ${changed} ${write ? 'changed' : 'to change'} in ${spots.size} files\n${forPerson} left for a person${write ? '' : '. Nothing was written'}`);
  return forPerson ? 1 : 0;
}

/**
 * The rewrites, by name. Each says what it does to each kind of file; a kind it
 * leaves out is not touched. A phase of the plan adds its own here.
 * @type {Record<string, Partial<Record<'chord'|'guide'|'inline'|'tree', (text: string) => Rewritten>>>}
 */
export const REWRITES = {
  'end-lines': {
    chord: rewriteEndLines,
    guide: (text) => rewriteFences(text, rewriteEndLines),
    inline: rewriteInline,
  },
  names: {
    chord: rewriteNames,
    guide: (text) => rewriteFences(text, rewriteNames),
    inline: rewriteNames,
  },
  requirements: {
    chord: rewriteRequirements,
    guide: (text) => rewriteFences(text, rewriteRequirements),
    inline: rewriteInlineRequirements,
  },
  acts: {
    chord: rewriteActs,
    guide: (text) => rewriteFences(text, rewriteActs),
    inline: rewriteInlineActs,
  },
  'trait-states': {
    chord: rewriteTraitStates,
    guide: (text) => rewriteFences(text, rewriteTraitStates),
    inline: rewriteInlineTraitStates,
  },
  'default-responses': {
    chord: rewriteDefaultResponses,
    guide: (text) => rewriteFences(text, rewriteDefaultResponses),
    inline: rewriteInlineDefaultResponses,
  },
  'second-with': {
    chord: rewriteSecondWith,
    guide: (text) => rewriteFences(text, rewriteSecondWith),
    inline: rewriteSecondWith,
  },
  questions: {
    chord: rewriteQuestions,
    guide: (text) => rewriteFences(text, rewriteQuestions),
    inline: rewriteQuestions,
  },
  feelings: {
    chord: rewriteFeelings,
    guide: (text) => rewriteFences(text, rewriteFeelings),
    inline: rewriteFeelings,
  },
  'bare-asking': {
    chord: rewriteBareAsking,
    guide: (text) => rewriteFences(text, rewriteBareAsking),
    inline: rewriteBareAsking,
  },
  unfinished: {
    chord: rewriteUnfinished,
    guide: (text) => rewriteFences(text, rewriteUnfinished),
  },
};

/** Apply one rewrite to the set. */
function applyRewrite(name, write, under) {
  const rewrite = REWRITES[name];
  if (!rewrite) { console.error(`no rewrite is named '${name}'. There are: ${Object.keys(REWRITES).join(', ')}`); return 2; }
  const totals = {};
  let forPerson = 0;
  for (const file of filesOfSet(under)) {
    const kind = kindOf(file);
    if (!rewrite[kind]) continue;
    const text = read(file);
    const done = rewrite[kind](text);
    const total = (totals[kind] ??= { files: 0, changed: 0 });
    if (done.changed) { total.files++; total.changed += done.changed; }
    for (const one of done.left) { forPerson++; console.log(`by hand: ${file}:${one.line}: ${one.text}`); }
    if (write && done.text !== text) writeFileSync(path.join(REPO, file), done.text);
  }
  for (const [kind, { files, changed }] of Object.entries(totals)) console.log(`${kind}: ${changed} ${write ? 'changed' : 'to change'} in ${files} files`);
  console.log(`${forPerson} left for a person${write ? '' : '. Nothing was written'}`);
  return forPerson ? 1 : 0;
}

// ---------------------------------------------------------------- census

/** A pattern for each old form, one line at a time, with the change of ADR-423 that removes it. */
export const FORMS = {
  'end line (38)': END_LINE,
  'proper (1)': /^\s+(?:an? .*)?\bproper\b/,
  'bracketed list (4)': /\bwith [a-z-]+ \[/,
  'act with an underscore (6)': /^\s*(?:on|after) .*\b[a-z]+ing_[a-z]+/,
  'must with a phrase (8)': /^\s+.*\bmust\b.*:\s*[a-z][a-z0-9-]*\s*$/,
  'must be any (D11)': /\bmust be any\b/,
  'refuse when (8)': /^\s*refuse when\b/,
  'refuse without (9)': /^\s*refuse without\b/,
  'otherwise refuse (9)': /^\s*otherwise refuse\b/,
  'as the <role> (10)': /\banything as the\b/,
  'otherwise in a position (19)': /^\s+otherwise: /,
  'then asks or invites (23)': /^\s*then (?:asks|invites)\b/,
  'bare asking or telling (29)': /^\s*(?:on|after) (?!.* while .*(?:asking|telling))[A-Za-z' ]*\b(?:asking|telling)(?:(?:,| or| and) [a-z]+ing)*(?: while .*)?\s*$/,
  'change mood, nobody named (30)': /^\s*change mood to\b/,
  'feels (31)': /^\s+feels\b/,
  'change feeling (31)': /^\s*change feeling\b/,
  'profile, protects, honor (36)': /\bcognitive-profile\b|^\s*define (?:profile|honor)\b|^\s+protects\b|\bexcept to protect\b|^\s+honor before\b|\bhonor over\b|\bover honor\b/,
};

/** The Chord of a file as lines, whatever it is written inside. */
function chordLines(text, kind) {
  if (kind === 'guide') return [...text.matchAll(/^[ \t]*```chord[^\n]*\n([\s\S]*?)^[ \t]*```/gm)].flatMap((one) => one[1].split('\n'));
  if (kind !== 'inline') return text.split('\n');
  // A string that holds several lines is opened up, and the quotes around a whole line are taken off.
  return text.split('\n').flatMap((line) => line.split('\\n')).map((line) => line.replace(/^(\s*)['"`]/, '$1').replace(/['"`][\s,;+)\]]*$/, ''));
}

/**
 * Count each old form in one file's text. Besides the lines of FORMS it counts
 * blocks with two `states` lines or more that have no names (change 13).
 * @param {string} text
 * @param {'chord'|'guide'|'inline'} kind
 * @returns {Record<string, number>} the forms it has, and how many of each
 */
export function countForms(text, kind) {
  const count = {};
  const add = (name) => { count[name] = (count[name] ?? 0) + 1; };
  let states = 0;
  for (const line of chordLines(text, kind)) {
    if (/^\S/.test(line)) states = 0;
    if (/^\s+states(?:, reversible)?:/.test(line) && ++states === 2) add('two states lines with no name (13)');
    for (const [name, pattern] of Object.entries(FORMS)) if (pattern.test(line)) add(name);
  }
  return count;
}

function census(under) {
  const totals = {};
  for (const file of filesOfSet(under)) {
    const kind = kindOf(file);
    if (kind === 'tree') continue;
    const count = countForms(read(file), kind);
    if (!Object.keys(count).length) continue;
    console.log(`${file}: ${Object.entries(count).map(([name, n]) => `${name} ${n}`).join('; ')}`);
    for (const [name, n] of Object.entries(count)) {
      const total = (totals[name] ??= {});
      (total[kind] ??= [0, 0])[0]++;
      total[kind][1] += n;
    }
  }
  const cell = (pair) => (pair ? `${pair[1]} in ${pair[0]}` : '0');
  console.log('\nform: in Chord files / in the guide / in tests');
  for (const name of [...Object.keys(FORMS), 'two states lines with no name (13)']) console.log(`${name}: ${cell(totals[name]?.chord)} / ${cell(totals[name]?.guide)} / ${cell(totals[name]?.inline)}`);
  return 0;
}

// ------------------------------------------------------------------- main

/** The compiler, from its built output. */
function loadChord() {
  const built = path.join(HOME, 'packages/chord/dist/index.js');
  if (!existsSync(built)) { console.error('reduce-chord: @sharpee/chord is not built. Run ./repokit build first.'); process.exit(2); }
  return createRequire(import.meta.url)(built);
}

function main(argv) {
  const root = argv.indexOf('--root');
  const [command, ...rest] = root < 0 ? argv : argv.filter((_, index) => index !== root && index !== root + 1);
  if (command === 'ir' && rest.length === 1) { writeIr(path.resolve(rest[0])); return 0; }
  if (command === 'compare' && rest.length === 2) return compareIr(path.resolve(rest[0]), path.resolve(rest[1]));
  if (command === 'rewrite' && rest.length) return applyRewrite(rest[0], rest.includes('--write'), rest.slice(1).filter((one) => one !== '--write'));
  if (command === 'surfaces') return applySurfaces(rest.includes('--write'));
  if (command === 'census') return census(rest);
  console.error('usage: node scripts/reduce-chord.mjs ir <out> | compare <before> <after> | rewrite <name> [--write] [<path>...] | surfaces [--write] | census [<path>...]');
  return 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exitCode = main(process.argv.slice(2));
