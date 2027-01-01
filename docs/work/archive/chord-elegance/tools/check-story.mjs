#!/usr/bin/env node
/**
 * check-story.mjs — the mechanical check that a corpus story is finished.
 *
 * Usage: node check-story.mjs <story directory> [thresholds]
 *        node check-story.mjs --batch <pilot|a|b|c|d|e|all>
 *   thresholds: --rooms 20 --people 4 --objects 10 --puzzles 5
 * Public interface: checkStory(dir, thresholds) → {id, counts, problems}, each
 * problem carrying the name of the rule it breaks.
 * A room is an entity of kind `room`. A person is a `person` that is not
 * playable. An object is a thing, container or supporter that is not scenery.
 * Exits 0 when every story checked has no problem. In a batch, BLOCKED stories
 * are listed and not checked.
 * Owner context: docs/work/chord-elegance.
 */
import { existsSync, readFileSync, readdirSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { CORPUS, KINDS, compileIr, knownFailures, readFriction, sha, sharpee, storyFiles, storyIdsOfBatch, storySource, treeId } from './lib.mjs';

/** The size every corpus story must reach. */
export const THRESHOLDS = { rooms: 20, people: 4, objects: 10, puzzles: 5 };

const FRICTION_FIELDS = ['kind', 'topic', 'construct', 'found by', 'wanted', 'first attempt', 'what happened', 'final form', 'cost', 'changed the puzzle'];
/** What an entry needs when it repeats a failure in confirmed-failures.md. */
const KNOWN_FIELDS = ['kind', 'topic', 'construct', 'found by', 'first attempt', 'final form'];
const PRAISE_FIELDS = ['kind', 'topic', 'construct', 'final form'];

/** Every `{kind: 'win'}` phrase key anywhere in the compiled story. */
function winKeys(node, found = new Set()) {
  if (Array.isArray(node)) node.forEach((one) => winKeys(one, found));
  else if (node && typeof node === 'object') {
    if (node.kind === 'win' && 'phraseKey' in node) found.add(node.phraseKey);
    Object.values(node).forEach((one) => winKeys(one, found));
  }
  return found;
}

/** Count rooms, people and objects in a compiled story. */
export function countEntities(ir) {
  const kind = (entity) => entity.kinds?.[0]?.name;
  const is = (entity, trait) => entity.traits.some((one) => one.name === trait);
  return {
    rooms: ir.entities.filter((one) => kind(one) === 'room').length,
    people: ir.entities.filter((one) => kind(one) === 'person' && !one.isPlayable).length,
    objects: ir.entities.filter((one) => ['thing', 'container', 'supporter'].includes(kind(one)) && !is(one, 'scenery')).length,
  };
}

/** The cards and derived rule tests that failed in a `sharpee test --json` run. */
function testFailures({ stdout }) {
  return stdout.split('\n').filter((line) => line.startsWith('{')).map((line) => JSON.parse(line)).flatMap((one) => {
    if (one.type === 'command-result' && one.passed === false && !one.skipped) return [{ message: `card failed: > ${one.input}` }];
    if (one.type === 'derived-branch' && one.status === 'failed') {
      return [{ derived: true, label: one.label, message: `derived rule test failed: ${one.label}: ${one.detail ?? one.failure ?? ''}` }];
    }
    return [];
  });
}

/** Read a tree directory into its cards by id, and the ids on its main line. */
function readTree(dir) {
  const segments = new Map();
  for (const name of readdirSync(dir)) {
    if (name === 'manifest.json' || !name.endsWith('.json')) continue;
    const segment = JSON.parse(readFileSync(path.join(dir, name), 'utf8'));
    segments.set(segment.id, segment);
  }
  const cards = new Map();
  for (const segment of segments.values()) segment.cards.forEach((card) => cards.set(card.id, card));
  const main = [];
  let at = [...segments.values()].find((one) => one.parent === undefined);
  while (at) {
    main.push(...at.cards);
    const from = at.id;
    at = [...segments.values()].find((one) => one.parent === from && one.ordinal === 0);
  }
  return { cards, main };
}

/**
 * Check one story.
 * @param {string} dir its directory
 * @param {typeof THRESHOLDS} [thresholds] the least it must have
 * @returns {{id: string, counts: object, problems: {rule: string, message: string}[]}}
 */
export function checkStory(dir, thresholds = THRESHOLDS) {
  const files = storyFiles(dir);
  const problems = [];
  const report = (rule, message) => problems.push({ rule, message });
  const counts = {};
  const missing = ['story', 'intent', 'play', 'puzzles', 'friction', 'compiles', 'tests'].filter((key) => !existsSync(files[key]));
  missing.forEach((key) => report('files', `${path.basename(files[key])} is missing`));
  if (missing.length) return { id: files.id, counts, problems };

  counts.lines = 0;
  for (const { name, text } of storySource(dir)) {
    const lines = text.split('\n');
    counts.lines += lines.length;
    lines.forEach((line, index) => {
      if (/\bADR[- ]?\d+/i.test(line)) report('adr-reference', `${name}:${index + 1} names a decision record`);
    });
  }
  if (!readFileSync(files.compiles, 'utf8').startsWith(`intent ${sha(files.intent)}\n`)) {
    report('intent', 'the intent file changed after the first compile');
  }

  const check = sharpee(['compose', files.story, '--check']);
  if (check.status !== 0) report('compile', check.stderr.trim());
  const { ir, message } = compileIr(files.story);
  if (!ir) {
    report('compile', message);
    return { id: files.id, counts, problems };
  }
  Object.assign(counts, countEntities(ir));

  const { cards, main } = readTree(files.tests);
  counts.cards = cards.size;
  const manifest = JSON.parse(readFileSync(files.puzzles, 'utf8'));
  counts.puzzles = manifest.puzzles.length;
  for (const key of ['rooms', 'people', 'objects', 'puzzles']) {
    if (counts[key] < thresholds[key]) report(key, `${counts[key]} ${key}, and ${thresholds[key]} are needed`);
  }
  const onMain = new Set(main.map((card) => card.id));
  for (const puzzle of manifest.puzzles) {
    const solve = cards.get(treeId(puzzle.solve));
    if (!solve) report('puzzle-card', `${puzzle.id}: solving card '${puzzle.solve}' is not in the tree`);
    else {
      if (!solve.assertions?.states?.length) report('puzzle-solve', `${puzzle.id}: solving card '${puzzle.solve}' claims no state`);
      if (!onMain.has(solve.id)) report('puzzle-solve', `${puzzle.id}: solving card '${puzzle.solve}' is not on the main line`);
    }
    if (!puzzle.wrong?.length) report('puzzle-wrong', `${puzzle.id}: no wrong attempt`);
    for (const id of puzzle.wrong ?? []) {
      const wrong = cards.get(treeId(id));
      if (!wrong) report('puzzle-card', `${puzzle.id}: wrong-attempt card '${id}' is not in the tree`);
      else if (!wrong.assertions?.contains?.length) report('puzzle-wrong', `${puzzle.id}: wrong-attempt card '${id}' claims no text`);
    }
  }
  if (main.at(-1)?.ending !== manifest.ending) report('ending', `the main line does not end at '${manifest.ending}'`);
  if (!winKeys(ir).has(manifest.ending)) report('ending', `the story has no 'win ${manifest.ending}'`);

  const entries = readFriction(readFileSync(files.friction, 'utf8'));
  const accepted = manifest.derivedFailures ?? [];
  accepted.filter((one) => !entries.some((entry) => entry.id === one.entry))
    .forEach((one) => report('derived', `'${one.label}' is accepted under ${one.entry}, which is not in the friction log`));
  const test = sharpee(['test', files.root, '--json']);
  const failures = testFailures(test);
  const excused = failures.filter((one) => one.derived && accepted.some((other) => other.label === one.label));
  counts.derivedFailures = excused.length;
  failures.filter((one) => !excused.includes(one)).forEach((one) => report('test', one.message));
  if (test.status !== 0 && failures.length === 0) {
    report('test', test.timedOut ? 'sharpee test passed its time limit' : `sharpee test exits ${test.status}: ${test.stderr.trim().split('\n')[0]}`);
  }

  counts.friction = entries.filter((one) => one.fields.kind !== 'read-well').length;
  if (entries.length === 0) report('friction', 'the friction log has no entries');
  for (const entry of entries) {
    if (!KINDS.includes(entry.fields.kind)) report('friction', `${entry.id}: '${entry.fields.kind}' is not a kind`);
    const { known } = entry.fields;
    if (known !== undefined && !knownFailures().has(known)) report('friction', `${entry.id}: '${known}' is not in confirmed-failures.md`);
    const needed = entry.fields.kind === 'read-well' ? PRAISE_FIELDS : known ? KNOWN_FIELDS : FRICTION_FIELDS;
    needed.filter((field) => !entry.fields[field]).forEach((field) => report('friction', `${entry.id}: no '${field}'`));
  }
  return { id: files.id, counts, problems };
}

function main(argv) {
  const thresholds = { ...THRESHOLDS };
  let batch = null;
  const dirs = [];
  for (let at = 0; at < argv.length; at++) {
    if (argv[at] === '--batch') batch = argv[++at];
    else if (argv[at].startsWith('--') && argv[at].slice(2) in thresholds) thresholds[argv[at].slice(2)] = Number(argv[++at]);
    else if (argv[at].startsWith('--')) { console.error(`unknown option ${argv[at]}`); return 2; }
    else dirs.push(argv[at]);
  }
  if (batch) {
    for (const row of storyIdsOfBatch(batch)) {
      if (row.status === 'BLOCKED') console.log(`${row.id}: BLOCKED, not checked`);
      else dirs.push(path.join(CORPUS, row.id));
    }
  }
  if (dirs.length === 0) { console.error('usage: node check-story.mjs <story directory> | --batch <name>'); return 2; }
  let failed = 0;
  for (const dir of dirs) {
    const { id, counts, problems } = checkStory(dir, thresholds);
    if (problems.length) failed++;
    console.log(`${id}: ${problems.length ? 'NOT FINISHED' : 'passes'}  ${JSON.stringify(counts)}`);
    problems.forEach((one) => console.log(`   [${one.rule}] ${one.message}`));
  }
  console.log(`${dirs.length - failed} passing, ${failed} failures`);
  return failed ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(main(process.argv.slice(2)));
