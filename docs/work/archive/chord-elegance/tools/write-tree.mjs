#!/usr/bin/env node
/**
 * write-tree.mjs — turn a story's play script (`<id>.play`) into its test tree
 * through branch-tester's own writer, so the bytes are canonical, then play it.
 *
 * Usage: node write-tree.mjs <story directory> [--show [all | <card or branch> ...]]
 *   (no flag)       write the tree, run it, print what failed and the totals
 *   --show all      also print every command and what the game answered
 *   --show <name>   print only the named cards, or every card of the named branches
 * The run is seeded (42), so what it prints can be quoted as evidence.
 * Exits as `sharpee test` did. Script format: `readPlay` in lib.mjs.
 * Owner context: docs/work/chord-elegance.
 */
import { createRequire } from 'node:module';
import { existsSync, mkdirSync, readFileSync, readdirSync, rmSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { REPO, readPlay, sharpee, storyFiles, treeId } from './lib.mjs';

const [dir, flag, ...asked] = process.argv.slice(2);
const wanted = asked.length ? asked : ['all'];
if (!dir || (flag && flag !== '--show')) {
  console.error('usage: node write-tree.mjs <story directory> [--show [all | <card or branch>]]');
  process.exit(2);
}
const files = storyFiles(dir);
const { segmentTree } = createRequire(import.meta.url)(path.join(REPO, 'packages/branch-tester'));

let tree;
let names;
try {
  const script = readPlay(readFileSync(files.play, 'utf8'));
  const { cards } = script;
  names = script.names;
  tree = segmentTree({ version: 3, story: files.id, seed: 42, id: treeId('main line'), cards });
} catch (error) {
  console.error(error.message);
  process.exit(2);
}
mkdirSync(files.tests, { recursive: true });
for (const name of readdirSync(files.tests)) if (!(name in tree)) rmSync(path.join(files.tests, name));
for (const [name, text] of Object.entries(tree)) {
  const at = path.join(files.tests, name);
  if (!existsSync(at) || readFileSync(at, 'utf8') !== text) writeFileSync(at, text);
}

const run = sharpee(['test', files.root, '--json', '--capture-output']);
const records = run.stdout.split('\n').filter((line) => line.startsWith('{')).map((line) => JSON.parse(line));
if (!records.some((one) => one.type === 'command-result')) console.log(run.stderr.trim() || 'nothing was played');
const isWanted = (name) => wanted.some((one) => one === 'all' || one === name || name.startsWith(`${one.toLowerCase().replace(/[^a-z0-9]+/g, '-')}-`));
for (const one of records) {
  if (one.type === 'command-result') {
    const name = names.get(one.cardId) ?? one.cardId ?? '';
    const named = isWanted(name);
    const failed = one.passed === false && !one.skipped;
    if (!failed && !(flag && named)) continue;
    console.log(`\n${failed ? 'FAILED ' : ''}[${name}] > ${one.input}\n${one.actualOutput ?? ''}`);
    if (one.error) console.log(`   error: ${one.error}`);
    for (const check of one.assertionResults ?? []) {
      if (!check.passed) console.log(`   not so: ${check.description}${check.message ? ` (${check.message})` : ''}`);
    }
  } else if (one.type === 'derived-branch' && one.status === 'failed') {
    console.log(`\nFAILED derived rule test: ${one.label} — line ${one.span?.line}, command: ${one.command}\n   ${JSON.stringify(one)}`);
  } else if (one.type === 'derived-summary') {
    console.log(`\nendings not reached: ${JSON.stringify(one.endings.unreached)}   rooms not entered: ${JSON.stringify(one.rooms.unentered)}`);
  } else if (one.type === 'run-end') {
    console.log(`${one.totalPassed} passing, ${one.totalFailed} failing, ${one.totalSkipped} not judged, ${one.totalUnreached} not reached`);
  }
}
if (run.timedOut) console.log('the run passed its time limit and was stopped');
console.log(`exit ${run.status}`);
process.exit(run.status ?? 1);
