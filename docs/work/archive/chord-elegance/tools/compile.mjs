#!/usr/bin/env node
/**
 * compile.mjs — compile a corpus story and keep a record of every version the
 * compiler saw.
 *
 * Usage: node compile.mjs <story directory>
 * Appends the diff from the previous compile and the compiler's own words to
 * `<id>.compiles.log` (imported `.chord` files included), prints those words, and exits as the compiler did.
 * Refuses (exit 2) when `<id>.intent.md` is missing: what the author meant is
 * written before any Chord. Its hash is recorded at the first compile.
 * Owner context: docs/work/chord-elegance.
 */
import { spawnSync } from 'node:child_process';
import { appendFileSync, existsSync, renameSync, readFileSync, writeFileSync } from 'node:fs';
import { sha, sharpee, storyFiles, storySource } from './lib.mjs';

if (!process.argv[2]) {
  console.error('usage: node compile.mjs <story directory>');
  process.exit(2);
}
const files = storyFiles(process.argv[2]);
if (!existsSync(files.intent)) {
  console.error(`write ${files.intent} first: what you mean, in plain English, before any Chord`);
  process.exit(2);
}
if (!existsSync(files.compiles)) writeFileSync(files.compiles, `intent ${sha(files.intent)}\n`);
if (!existsSync(files.last)) writeFileSync(files.last, '');

const number = (readFileSync(files.compiles, 'utf8').match(/^=== compile /gm)?.length ?? 0) + 1;
const next = `${files.last}.next`;
const parts = storySource(files.root);
writeFileSync(next, parts.length === 1 ? parts[0].text : parts.map((one) => `:::: ${one.name}\n${one.text}`).join('\n'));
const diff = spawnSync('diff', ['-U1', files.last, next], { encoding: 'utf8', maxBuffer: 1 << 28 })
  .stdout.split('\n').slice(2).join('\n');
const run = sharpee(['compose', files.story, '--check']);
const words = (run.stdout + run.stderr).replaceAll(`${files.root}/`, '').trim();
appendFileSync(files.compiles,
  `\n=== compile ${number} — exit ${run.status}\n--- changed\n${diff || '(nothing)\n'}--- compiler\n${words}\n`);
renameSync(next, files.last);
console.log(words);
process.exit(run.status ?? 1);
