#!/usr/bin/env node
/**
 * matrix.mjs — put every statement in every kind of body that holds
 * statements, compile and play each pair with the real `./sharpee`, and
 * record what became of it.
 *
 * Usage: node matrix.mjs --set statements [--redraw]
 *        node matrix.mjs --set endings [--block <id>]
 *        node matrix.mjs --set statements [--body <id>] [--statement <id>] [--show]
 *   endings       compile every block without its end line, with a wrong one,
 *                 and with a blank line inside, and write rules/block-endings.md
 *   (no filter)   run every pair and write rules/statements-by-body.md
 *   --redraw      write the table again from the last whole run, playing nothing
 *   a filter      run only those pairs, print them, and write nothing
 *   --show        also print the story and what the game answered
 * Exit: 0 when every pair has an outcome, 1 when one has none, 2 when it cannot run.
 * Public interface: OUTCOMES, readTemplates, compose, playStory, judge, runPairs,
 * causeOf, endingVariants, runEndings.
 * Owner context: docs/work/chord-elegance.
 *
 * The outcomes:
 *   refused   the compiler does not take the statement there; its code is kept
 *   ran       the statement's effect is seen, and nothing beside it is lost
 *   in part   the effect is seen, and a phrase beside the statement is lost
 *   silent    accepted, and no effect is seen
 *   failed    accepted, and the story fails to load or a rule fails in play
 * A pair is judged against its body's control: the same body, typed the same
 * way, with no statement in it.
 */
import { spawn } from 'node:child_process';
import { existsSync, mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import { availableParallelism, tmpdir } from 'node:os';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { CHORD_GRAMMAR, readGrammar } from './ebnf.mjs';
import { REPO, treeId } from './lib.mjs';
import { MOMENTS, runConditions } from './matrix-conditions.mjs';
import { SHAPES, runNames } from './matrix-names.mjs';
import { VALUES, runValues } from './matrix-values.mjs';
import { looseCells, summaryOf as sheetSummary, writeSheet } from './matrix-sheet.mjs';

const EXAMINATION = path.join(REPO, 'docs/work/archive/chord-elegance/examination');
const TEMPLATES = path.join(EXAMINATION, 'matrix');
const TABLE = path.join(EXAMINATION, 'rules/statements-by-body.md');
const ENDINGS = path.join(EXAMINATION, 'rules/block-endings.md');
/** Every outcome a pair can have, with its letter in the table. */
export const OUTCOMES = { refused: '·', ran: 'R', 'in part': 'P', silent: 'S', failed: 'F' };
const RULE_FAILED = "One of the story's rules failed here";
const ENDED = 'The game has ended';
const RESULTS = path.join(TEMPLATES, 'results.json');
const { segmentTree } = createRequire(import.meta.url)(path.join(REPO, 'packages/branch-tester'));

/** @typedef {{id: string, name: string, fields: Record<string, string>, places: Record<string, string[]>, lines: string[]}} Template */
/** @typedef {{turns: {command: string, output: string, held?: boolean}[], codes: string[], message: string}} Played */
/** @typedef {{outcome: string, detail: string}} Judged */

/**
 * Read a file of templates: `== id — name`, then `field: value` lines, then
 * lines for the base story under `@place`, or indented lines of a statement.
 * @param {string} text
 * @returns {Template[]}
 * @throws {Error} naming a line that belongs to no template
 */
export function readTemplates(text) {
  const templates = [];
  let place = null;
  text.split('\n').forEach((line, index) => {
    const head = line.match(/^== ([a-z-]+) — (.+)$/);
    if (head) { templates.push({ id: head[1], name: head[2], fields: {}, places: {}, lines: [] }); place = null; return; }
    if (line.startsWith('#') || (!templates.length && !line.trim())) return;
    const one = templates.at(-1);
    if (!one) throw new Error(`line ${index + 1}: '${line}' is in no template`);
    const at = line.match(/^@([a-z ]+)$/); // `@whole <words>` stands in place of the base's own lines
    if (at) { place = one.places[at[1]] = []; return; }
    if (place) { place.push(line); return; }
    const field = line.match(/^([a-z]+): (.+)$/);
    if (field) one.fields[field[1]] = field[2];
    else if (line.trim()) one.lines.push(line.replace(/^ {2}/, ''));
  });
  return templates;
}

const listOf = (value) => (value ? value.split(' / ') : []);

/**
 * Write the story of one pair.
 * @param {string} base base.story, with its `%at place%` lines
 * @param {Template[]} statements every statement, for what `report` prints
 * @param {Template} body
 * @param {Template|null} statement null for the control
 * @returns {string}
 */
export function compose(base, statements, body, statement) {
  const kinds = { none: [], say: ['say mark-before', 'say mark-after'], one: statement?.fields.voice ? [] : ['', 'phrase mark-after'] };
  const marks = statement?.fields.alone ? [] : kinds[body.fields.marks] ?? ['phrase mark-before', 'phrase mark-after'];
  const inside = [statement?.fields.ends ? '' : marks[0], ...(statement?.lines ?? []), marks[1]].filter(Boolean).map((line) => line.replace('%score%', body.fields.score));
  const seen = statements.filter((one) => one.fields.seen);
  const places = {
    ...Object.fromEntries(Object.entries(body.places).map(([place, lines]) => [`at ${place}`, lines])),
    reports: seen.map((one) => `  phrase seen-${one.id} when shows-${one.id}`),
  };
  if (!body.places.greetings) places['at greetings'] = ['define greetings for Rook', '  on leaving:', '    phrase rook-leaves', 'end greetings'];
  if (body.places['after rook']) places['after rook'] = body.places['after rook'];
  const lines = base.split('\n').flatMap((line) => {
    const at = line.match(/^%(.+)%$/);
    if (!at) return [line];
    const added = [...(places[at[1]] ?? [])];
    if (at[1] === 'at top') added.push(...seen.map((one) => `define condition shows-${one.id}: ${one.fields.seen}`), '');
    if (at[1] === 'at phrases') added.push(...seen.flatMap((one) => [`  seen-${one.id}:`, `    SEEN ${one.id}.`]));
    return added.flatMap((text) => {
      const indent = text.match(/^( *)%body%$/)?.[1];
      return indent === undefined ? [text] : inside.map((one) => indent + one);
    });
  });
  return lines.join('\n');
}

/**
 * Run `./sharpee` without waiting for it, so that pairs are played side by side.
 * @param {string[]} args
 * @param {string} [enough] text that ends what is wanted of its output. The run
 *   is stopped there: what `sharpee test` does after the played turns (its own
 *   rule tests and its walk of the map) takes longer than the turns themselves
 */
function sharpee(args, enough) {
  return new Promise((resolve, reject) => {
    const run = spawn(path.join(REPO, 'sharpee'), args, { cwd: REPO });
    let stdout = '';
    let stderr = '';
    run.stdout.on('data', (part) => { stdout += part; if (enough && stdout.includes(enough)) run.kill(); });
    run.stderr.on('data', (part) => { stderr += part; });
    run.on('error', reject);
    run.on('close', () => resolve({ stdout, stderr }));
  });
}

/**
 * Compile a story and play commands into it, at seed 42. Its files are gone
 * afterwards.
 * @param {string} text the story
 * @param {string[]} commands
 * @param {object|null} [claim] a test tree's assertions, asked of every turn: `{ events: ['media.clear'] }`
 * @returns {Promise<Played>} `codes` are the compiler's, when it refused the story
 */
export async function playStory(text, commands, claim = null) {
  const root = mkdtempSync(path.join(tmpdir(), 'matrix-'));
  const dir = path.join(root, 'matrix');
  try {
    mkdirSync(path.join(dir, 'matrix.tests'), { recursive: true });
    writeFileSync(path.join(dir, 'matrix.story'), text);
    const asked = claim ? { assertions: claim } : { skip: true };
    const cards = [{ id: treeId('opening'), type: 'opening', ...asked }, ...commands.map((command, index) => ({ id: treeId(`turn ${index}`), type: 'turn', command, ...asked }))];
    for (const [name, content] of Object.entries(segmentTree({ version: 3, story: 'matrix', seed: 42, id: treeId('main line'), cards }))) writeFileSync(path.join(dir, 'matrix.tests', name), content);
    const run = await sharpee(['test', dir, '--json', '--capture-output'], '"type":"transcript-end"');
    const turns = run.stdout.split('\n').filter((line) => line.startsWith('{') && line.includes('"type":"command-result"')).map((line) => JSON.parse(line))
      .map((one) => ({ command: one.input, output: one.actualOutput ?? one.error ?? '', held: Boolean(claim) && one.passed === true }));
    const message = turns.length ? '' : run.stderr.replaceAll(dir, '').trim();
    return { turns, message, codes: turns.length ? [] : [...new Set([...message.matchAll(/\[((?:parse|analysis|lex)\.[\w-]+)\]/g)].map((one) => one[1]))] };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

/** What a statement claims of a turn when its effect is not text: an event raised, or what a channel carries. */
function claimOf(statement) {
  if (statement.fields.event) return { events: [statement.fields.event] };
  if (!statement.fields.channel) return null;
  const [id, words] = statement.fields.channel.split(' carries ');
  return { channels: [{ id, contains: [words] }] };
}

/** Whether a run shows a statement's effect. */
function shows(statement, played) {
  if (claimOf(statement)) return played.turns.some((one) => one.held);
  const text = said(played);
  return (statement.fields.says?.split(' or ') ?? [`SEEN ${statement.id}.`]).some((words) => text.includes(words));
}

const said = (played) => played.turns.map((one) => one.output).join('\n');

/**
 * Say what became of a pair.
 * @param {Template} statement
 * @param {Played} played the pair's run
 * @param {Played} control the body's run with no statement in it
 * @returns {Judged}
 * @throws {Error} when the control did not play, or shows the effect by itself
 */
export function judge(statement, played, control) {
  if (!control.turns.length) throw new Error(`the control did not play: ${control.message}`);
  if (played.codes.length) return { outcome: 'refused', detail: played.codes.join(', ') };
  if (!played.turns.length) return { outcome: 'failed', detail: `does not load: ${played.message.split('\n')[0]}` };
  const [text, plain] = [said(played), said(control)];
  if (shows(statement, control)) throw new Error('the control shows the effect with no statement in it');
  const broke = played.turns.find((one) => one.output.includes(RULE_FAILED));
  if (broke) return { outcome: 'failed', detail: broke.output.slice(broke.output.indexOf(RULE_FAILED)).split('\n').filter(Boolean).slice(0, 2).join(' ') };
  if (!shows(statement, played)) {
    if (played.turns.some((one) => one.output.includes(ENDED)) && !plain.includes(ENDED)) return { outcome: 'silent', detail: 'the story ends, and its words are lost' };
    if (statement.fields.ends) return { outcome: 'silent', detail: text.includes('MARKAFTER') ? 'the phrase after it is still said' : '' };
    return { outcome: 'silent', detail: plain.includes('MARKBEFORE') && !text.includes('MARKBEFORE') ? 'the phrase before it is lost too' : '' };
  }
  const standsAlone = statement.fields.alone || (statement.fields.voice && !plain.includes('MARKBEFORE'));
  const lost = [['MARKBEFORE', 'before'], ['MARKAFTER', 'after']]
    .filter(([mark, side]) => plain.includes(mark) && !text.includes(mark) && !statement.fields.ends && !standsAlone).map(([, side]) => side);
  return lost.length ? { outcome: 'in part', detail: `the phrase ${lost.join(' and the phrase ')} it is lost` } : { outcome: 'ran', detail: '' };
}

/** Run jobs side by side, as many at once as the machine has cores to spare. */
async function sideBySide(jobs) {
  const results = [];
  let next = 0;
  const worker = async () => { while (next < jobs.length) { const at = next++; results[at] = await jobs[at](); } };
  await Promise.all(Array.from({ length: Math.max(1, Math.min(12, availableParallelism() - 4)) }, worker));
  return results;
}

/**
 * Play every pair of the bodies and statements given.
 * @param {{base: string, all: Template[], bodies: Template[], statements: Template[]}} set `all` is every statement `report` knows
 * @returns {Promise<{body: Template, statement: Template, story: string, played: Played, control: Played, judged: Judged|null, problem: string}[]>}
 */
export async function runPairs({ base, all, bodies, statements }) {
  const typed = (body, statement) => [...listOf(body.fields.play), ...listOf(statement.fields.then), 'report'];
  const keyOf = (body, statement) => `${body.id} ${typed(body, statement).join(' / ')} ${JSON.stringify(claimOf(statement))}`;
  const controls = new Map();
  for (const body of bodies) for (const statement of statements) controls.set(keyOf(body, statement), { body, commands: typed(body, statement), claim: claimOf(statement) });
  const keys = [...controls.keys()];
  const ran = await sideBySide(keys.map((key) => () => { const { body, commands, claim } = controls.get(key); return playStory(compose(base, all, body, null), commands, claim); }));
  const controlOf = new Map(keys.map((key, index) => [key, ran[index]]));
  return sideBySide(bodies.flatMap((body) => statements.map((statement) => async () => {
    const story = compose(base, all, body, statement);
    const commands = typed(body, statement);
    const control = controlOf.get(keyOf(body, statement));
    const played = await playStory(story, commands, claimOf(statement));
    try { return { body, statement, story, played, control, judged: judge(statement, played, control), problem: '' }; } catch (error) { return { body, statement, story, played, control, judged: null, problem: error.message }; }
  })));
}

/**
 * The cause a lost pair is put down to: the first whose bodies and statements hold it.
 * @param {{id: string, bodies: string[], statements: string[], met: string, why: string}[]} causes
 * @returns the cause, or undefined when none holds the pair
 */
export function causeOf(causes, body, statement) {
  const holds = (list, id) => list.includes('*') || list.includes(id);
  return causes.find((one) => holds(one.bodies, body) && holds(one.statements, statement));
}

/** The part of the document written by hand, kept when the table is written again. */
const HAND = '<!-- written by hand below -->';

/**
 * Write the table from the results of a whole run.
 * @param {Template[]} bodies
 * @param {Template[]} statements
 * @param {Record<string, Record<string, Judged>>} results by body, then statement
 * @returns {string[]} the lost pairs no cause holds
 */
function writeTable(bodies, statements, results) {
  const causes = JSON.parse(readFileSync(path.join(TEMPLATES, 'causes.json'), 'utf8'));
  const at = (body, statement) => results[body.id]?.[statement.id];
  const kept = existsSync(TABLE) ? readFileSync(TABLE, 'utf8').split(HAND)[1] : undefined;
  const lost = bodies.flatMap((body) => statements.filter((statement) => ['silent', 'in part', 'failed'].includes(at(body, statement)?.outcome)).map((statement) => ({ body: body.id, statement: statement.id, ...at(body, statement), cause: causeOf(causes, body.id, statement.id) })));
  const codes = (statement) => [...new Set(bodies.map((body) => at(body, statement)).filter((one) => one?.outcome === 'refused').flatMap((one) => one.detail.split(', ')))];
  const known = causes.filter((cause) => lost.some((one) => one.cause === cause));
  mkdirSync(path.dirname(TABLE), { recursive: true });
  writeFileSync(TABLE, `# Which statement works in which body

Written by \`node docs/work/chord-elegance/tools/matrix.mjs --set statements\`. Do not edit the tables by hand.

Each statement was put in each kind of body, between two phrases, in a story of its own, and played at seed 42. The templates are in [\`../matrix/\`](../matrix/). ${summaryOf(bodies, statements, results)}

**R** ran, with its effect seen. **P** ran in part: its effect was seen, and a phrase beside it was lost. **S** silent: accepted, with no effect seen. **F** failed: the story did not load, or a rule failed in play. **·** refused by the compiler.

## The bodies

${bodies.map((body, index) => `${index + 1}. ${body.name} (\`${body.id}\`)`).join('\n')}

## The table

| Statement | ${bodies.map((_, index) => index + 1).join(' | ')} |
|---|${bodies.map(() => '---').join('|')}|
${statements.map((statement) => `| ${statement.name} | ${bodies.map((body) => OUTCOMES[at(body, statement)?.outcome] ?? '?').join(' | ')} |`).join('\n')}

## What is lost, by cause

"Met by" names the confirmed failure and the friction entries that met it. **New** means that no story met it.

| Cause | What happens | Pairs | Met by |
|---|---|---|---|
${known.map((cause) => `| \`${cause.id}\` | ${cause.why} | ${lost.filter((one) => one.cause === cause).length} | ${cause.met === 'new' ? '**New**' : cause.met} |`).join('\n')}

## Every pair that was silent, ran in part or failed

| Body | Statement | Outcome | What was seen | Cause |
|---|---|---|---|---|
${lost.map((one) => `| \`${one.body}\` | \`${one.statement}\` | ${one.outcome} | ${one.detail.replaceAll('|', '\\|') || 'no effect'} | ${one.cause ? `\`${one.cause.id}\`` : 'none given'} |`).join('\n')}

## Why the compiler refuses

| Statement | Refused in | Codes |
|---|---|---|
${statements.map((statement) => [statement, bodies.filter((body) => at(body, statement)?.outcome === 'refused').length]).filter(([, count]) => count).map(([statement, count]) => `| ${statement.name} | ${count} | ${codes(statement).map((one) => `\`${one}\``).join(', ')} |`).join('\n')}

${HAND}${kept ?? '\n'}`);
  return lost.filter((one) => !one.cause).map((one) => `${one.body} × ${one.statement}`);
}

/** Count the outcomes of a run in one sentence. */
function summaryOf(bodies, statements, results) {
  const every = bodies.flatMap((body) => statements.map((statement) => results[body.id]?.[statement.id]?.outcome));
  const counts = Object.keys(OUTCOMES).map((outcome) => `${every.filter((one) => one === outcome).length} ${outcome}`).join(', ');
  return `${bodies.length} bodies, ${statements.length} statements, ${every.length} pairs: ${counts}. ${every.filter((one) => !one).length} with no outcome.`;
}

/** Put a block's lines into the base story: at a place, or instead of the lines that open the same way. */
function placeBlock(base, place, lines) {
  let text = base;
  if (place.startsWith('whole ')) {
    const own = base.split('\n');
    const from = own.indexOf(lines[0]);
    const to = own.findIndex((line, index) => index > from && (line.startsWith('end ') || !line.trim() || (lines[0].startsWith('  ') && index === from + 1)));
    text = [...own.slice(0, from), ...lines, ...own.slice(own[to].startsWith('end ') ? to + 1 : to)].join('\n');
  } else text = base.replace(`%${place.startsWith('after ') ? place : `at ${place}`}%`, lines.join('\n'));
  return text.split('\n').filter((line) => !/^%.+%$/.test(line)).join('\n');
}

/**
 * The ways one block is written for the endings table.
 * @param {string} base
 * @param {Template} block
 * @returns {{written: string, missing?: string, wrong?: string, extra?: string, blank: string}}
 *   whole stories: `written` as it should be; `missing` and `wrong` for a
 *   block with an end line, `extra` for one without
 */
export function endingVariants(base, block) {
  const places = Object.entries(block.places).map(([place, lines]) => [place, lines.join('\n').trimEnd().split('\n')]);
  const [last, lines] = places.at(-1);
  const others = places.slice(0, -1).reduce((text, [place, added]) => text.replace(`%at ${place}%`, added.join('\n')), base);
  const indentOf = (line) => line.length - line.trimStart().length;
  const head = block.fields.head ? lines.findIndex((line) => line.trim().startsWith(block.fields.head)) : 0;
  if (head < 0) throw new Error(`${block.id}: no line opens with '${block.fields.head}'`);
  const after = lines.findIndex((line, index) => index > head && line.trim() && line.trim() !== 'or' && indentOf(line) <= indentOf(lines[head]));
  const close = after < 0 ? lines.length : after;
  const story = (changed) => placeBlock(others, last, changed);
  const pad = ' '.repeat(indentOf(lines[head]));
  const second = close - head > 2 ? head + 2 : head + 1;
  const blank = story([...lines.slice(0, second), '', ...lines.slice(second)]);
  if (block.fields.ends === 'none') {
    return { written: story(lines), extra: story([...lines.slice(0, close), `${pad}end ${block.fields.word}`, ...lines.slice(close)]), blank };
  }
  if (lines[close]?.trim() !== `end ${block.fields.ends}`) throw new Error(`${block.id}: the block does not end with 'end ${block.fields.ends}'`);
  return {
    written: story(lines),
    missing: story([...lines.slice(0, close), ...lines.slice(close + 1)]),
    wrong: story([...lines.slice(0, close), `${pad}end block`, ...lines.slice(close + 1)]),
    blank,
  };
}

/** Compile a story to its IR without the places its parts were written at, or to the codes that refused it. */
async function compileStory(text) {
  const root = mkdtempSync(path.join(tmpdir(), 'matrix-'));
  try {
    const [story, out] = [path.join(root, 'matrix.story'), path.join(root, 'ir.json')];
    writeFileSync(story, text);
    const run = await sharpee(['compose', story, '-o', out]);
    if (!existsSync(out)) return { codes: [...new Set([...run.stderr.matchAll(/\[((?:parse|analysis|lex)\.[\w-]+)\]/g)].map((one) => one[1]))], message: run.stderr };
    const bare = (key, value) => (/span|^line$|column|hash|source/i.test(key) ? undefined : value);
    return { ir: JSON.stringify(JSON.parse(readFileSync(out, 'utf8')), bare), codes: [], message: '' };
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
}

/**
 * Compile every way of ending each block.
 * @param {string} base
 * @param {Template[]} blocks
 * @returns {Promise<{block: Template, results: Record<string, string>, problem: string}[]>}
 *   a result is `same story`, `another story`, or the codes that refused it
 */
export async function runEndings(base, blocks) {
  return sideBySide(blocks.map((block) => async () => {
    const { written, ...ways } = endingVariants(base, block);
    const right = await compileStory(written);
    if (!right.ir) return { block, results: {}, problem: right.message.trim() };
    const results = {};
    for (const [way, text] of Object.entries(ways)) {
      const { ir, codes, message } = await compileStory(text);
      results[way] = ir ? (ir === right.ir ? 'same story' : 'another story') : codes.map((one) => `\`${one}\``).join(', ') || message.trim().split('\n')[0];
    }
    return { block, results, problem: '' };
  }));
}

function writeEndings(rows, summary) {
  const kept = existsSync(ENDINGS) ? readFileSync(ENDINGS, 'utf8').split(HAND)[1] : undefined;
  const lineOf = new Map(readGrammar(readFileSync(CHORD_GRAMMAR, 'utf8')).map((one) => [one.name, one.line]));
  const place = (block) => `\`packages/chord/chord.ebnf:${lineOf.get(block.fields.production)}\``;
  const table = (list, ways, head) => `| Block | In the grammar | ${head.join(' | ')} |\n|---|---|${head.map(() => '---').join('|')}|\n`
    + list.map(({ block, results }) => `| ${block.name} | ${place(block)} | ${ways.map((way) => (way === 'ends' ? `\`end ${block.fields.ends}\`` : results[way])).join(' | ')} |`).join('\n');
  mkdirSync(path.dirname(ENDINGS), { recursive: true });
  writeFileSync(ENDINGS, `# How every block ends

Written by \`node docs/work/chord-elegance/tools/matrix.mjs --set endings\`. Do not edit the tables by hand.

Each block was compiled as it should be written and then with its ending changed. The examples are in [\`../matrix/endings.txt\`](../matrix/endings.txt). ${summary}

**Same story**: the compiler accepted the change and built the same story. **Another story**: it accepted the change and built something else, without saying so. A code: it refused.

## Blocks with an end line

${table(rows.filter((one) => one.block.fields.ends !== 'none'), ['ends', 'missing', 'wrong', 'blank'], ['Ends with', 'End line left out', '`end block` instead', 'A blank line inside'])}

## Blocks that end when the indent does

${table(rows.filter((one) => one.block.fields.ends === 'none'), ['extra', 'blank'], ['An `end` line added', 'A blank line inside'])}

${HAND}${kept ?? '\n'}`);
}

async function mainEndings(only) {
  const read = (name) => readFileSync(path.join(TEMPLATES, name), 'utf8');
  const blocks = readTemplates(read('endings.txt')).filter((one) => !only || only.split(',').includes(one.id));
  const rows = await runEndings(read('base.story'), blocks);
  const bad = rows.filter((one) => one.problem);
  bad.forEach((one) => console.log(`NOT WRITTEN RIGHT: ${one.block.id}: ${one.problem}`));
  const count = (word) => rows.flatMap((one) => Object.values(one.results)).filter((one) => one === word).length;
  const summary = `${rows.length} blocks, ${rows.filter((one) => one.block.fields.ends !== 'none').length} with an end line and ${rows.filter((one) => one.block.fields.ends === 'none').length} without. Of the changes, ${count('same story')} built the same story, ${count('another story')} built another story, and the rest were refused.`;
  if (only) rows.forEach((one) => console.log(`${one.block.id}: ${JSON.stringify(one.results)}`));
  else if (!bad.length) writeEndings(rows, summary);
  console.log(`${summary} ${bad.length} examples do not compile.`);
  return bad.length ? 1 : 0;
}

/** The sets whose pairs are a place and what is tried in it: how each is run and written. */
const SETS = {
  conditions: {
    columns: MOMENTS, run: runConditions, rowWord: 'Where the condition is', words: ['places', 'moments'], title: 'When a condition is read',
    intro: 'A condition was put in every place one may be written, and what it asks about was changed at four moments: by the act the place answers, by a line above or below it in the same body, and on another turn. Each was played at seed 42 with the condition and with its opposite. The templates are in [`../matrix/conditions.txt`](../matrix/conditions.txt).',
  },
  names: {
    columns: SHAPES, run: runNames, rowWord: 'Where the name is', words: ['places', 'shapes of name'], title: 'How a name is matched',
    intro: 'A name was written in every place one may be written, in eleven shapes, and played at seed 42 to see whether it found its thing. Where another thing could stand in its place, that was played too. The head of each column shows the shape for a thing; a room, a person and a door have names of the same shapes. The templates are in [`../matrix/names.txt`](../matrix/names.txt), and the names are in `tools/matrix-names.mjs`.',
  },
  values: {
    columns: VALUES, run: runValues, rowWord: 'How the value is passed', words: ['ways', 'values'], title: 'What arrives when a value is passed',
    intro: 'A value was passed by every way Chord has, and what arrived was printed, or read from a channel. Each was played at seed 42. The templates are in [`../matrix/values.txt`](../matrix/values.txt), and the values are in `tools/matrix-values.mjs`.',
  },
};

/** Run one of SETS, or write its document again from its last whole run. */
async function mainSheet(name, argv, option) {
  const set = SETS[name];
  const file = (kind) => path.join(TEMPLATES, `${name}${kind}`);
  const every = readTemplates(readFileSync(file('.txt'), 'utf8'));
  const rows = option('--place') ? every.filter((one) => option('--place').split(',').includes(one.id)) : every;
  if (!rows.length) { console.error('there is no such place'); return 2; }
  const draw = (cells) => {
    const sheet = { rows: every, columns: set.columns, cells };
    const causes = existsSync(file('-causes.json')) ? JSON.parse(readFileSync(file('-causes.json'), 'utf8')) : [];
    const loose = looseCells(sheet, causes);
    const summary = sheetSummary(sheet, set.words);
    writeSheet(path.join(EXAMINATION, `rules/${name}.md`), { ...set, command: `node docs/work/chord-elegance/tools/matrix.mjs --set ${name}`, sheet, causes, summary });
    loose.forEach((one) => console.log(`NO CAUSE: ${one}`));
    console.log(`${summary} ${loose.length} of those with no cause given.`);
    return loose.length || !summary.endsWith(' 0 with no outcome.') ? 1 : 0;
  };
  if (argv.includes('--redraw')) return draw(JSON.parse(readFileSync(file('-results.json'), 'utf8')));
  const results = await set.run(readFileSync(file('-base.story'), 'utf8'), rows, playStory, sideBySide);
  const cells = {};
  for (const one of results) if (one.cell) (cells[one.row] ??= {})[one.column] = one.cell;
  if (rows.length === every.length) {
    writeFileSync(file('-results.json'), `{\n${Object.entries(cells).map(([row, all]) => `${JSON.stringify(row)}: {\n${Object.entries(all).map(([id, one]) => `  ${JSON.stringify(id)}: ${JSON.stringify(one)}`).join(',\n')}\n}`).join(',\n')}\n}\n`);
    return draw(cells);
  }
  const only = option('--column');
  for (const one of results.filter((each) => !only || only.split(',').includes(each.column))) {
    if (argv.includes('--show')) for (const { story, played } of one.runs) console.log(`\n${story}\n${played.message}${played.turns.map((turn) => `\n> ${turn.command}\n${turn.output}`).join('\n')}`);
    console.log(`${one.row} × ${one.column}: ${one.cell?.outcome ?? 'NO OUTCOME'}${one.cell?.odd ? ' (ODD)' : ''} ${one.cell?.detail ?? ''}`);
  }
  return results.every((one) => one.cell) ? 0 : 1;
}

async function main(argv) {
  const option = (name) => { const at = argv.indexOf(name); return at < 0 ? null : argv[at + 1]; };
  if (SETS[option('--set')]) return mainSheet(option('--set'), argv, option);
  if (option('--set') === 'endings') return mainEndings(option('--block'));
  if (option('--set') !== 'statements') { console.error('usage: node matrix.mjs --set endings [--block <id>] | --set statements [--body <id>] [--statement <id>] [--show]'); return 2; }
  const read = (name) => readFileSync(path.join(TEMPLATES, name), 'utf8');
  const [every, all] = [readTemplates(read('bodies.txt')), readTemplates(read('statements.txt'))];
  const chosen = (list, name) => (option(name) ? list.filter((one) => option(name).split(',').includes(one.id)) : list);
  const [bodies, statements] = [chosen(every, '--body'), chosen(all, '--statement')];
  if (!bodies.length || !statements.length) { console.error('there is no such body or statement'); return 2; }
  const draw = (results) => {
    const loose = writeTable(every, all, results);
    loose.forEach((one) => console.log(`NO CAUSE: ${one}`));
    const summary = summaryOf(every, all, results);
    console.log(`${summary} ${loose.length} lost with no cause given.`);
    return loose.length || !summary.endsWith(' 0 with no outcome.') ? 1 : 0;
  };
  if (argv.includes('--redraw')) return draw(JSON.parse(readFileSync(RESULTS, 'utf8')));
  const pairs = await runPairs({ base: read('base.story'), all, bodies, statements });
  const results = {};
  for (const one of pairs) if (one.judged) (results[one.body.id] ??= {})[one.statement.id] = one.judged;
  if (bodies.length === every.length && statements.length === all.length) {
    pairs.filter((one) => !one.judged).forEach((one) => console.log(`NO OUTCOME: ${one.body.id} × ${one.statement.id}: ${one.problem.slice(0, 300)}`));
    writeFileSync(RESULTS, `{\n${Object.entries(results).map(([body, row]) => `${JSON.stringify(body)}: {\n${Object.entries(row).map(([id, one]) => `  ${JSON.stringify(id)}: ${JSON.stringify(one)}`).join(',\n')}\n}`).join(',\n')}\n}\n`);
    return draw(results);
  }
  for (const one of pairs) {
    if (argv.includes('--show')) console.log(`\n${one.story}\n${one.played.message}${one.played.turns.map((turn) => `\n> ${turn.command}\n${turn.output}`).join('\n')}`);
    console.log(`${one.body.id} × ${one.statement.id}: ${one.judged ? `${one.judged.outcome}${one.judged.detail ? ` (${one.judged.detail})` : ''}` : `NO OUTCOME: ${one.problem}`}`);
  }
  const summary = summaryOf(bodies, statements, results);
  console.log(summary);
  return summary.endsWith(' 0 with no outcome.') ? 0 : 1;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main(process.argv.slice(2)).then((code) => { process.exitCode = code; }, (error) => { console.error(error.message); process.exitCode = 2; });
}
