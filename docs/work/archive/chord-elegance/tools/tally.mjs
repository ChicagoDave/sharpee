#!/usr/bin/env node
/**
 * tally.mjs — count friction entries over a batch, or over every story.
 *
 * Usage: node tally.mjs --batch <name> | --all   (prints Markdown)
 * Public interface: tally(logs) → {kinds, topics, constructs, known, readerFound}.
 * Owner context: docs/work/chord-elegance.
 */
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { CORPUS, KINDS, readFriction, storyFiles, storyIdsOfBatch } from './lib.mjs';

/**
 * Count entries, and the stories each count comes from.
 * @param {{id: string, text: string}[]} logs friction logs by story
 */
export function tally(logs) {
  const sets = { kinds: new Map(), topics: new Map(), constructs: new Map(), known: new Map() };
  let readerFound = 0;
  const add = (map, key, story) => {
    const at = map.get(key) ?? { entries: 0, stories: new Set() };
    at.entries++;
    at.stories.add(story);
    map.set(key, at);
  };
  for (const log of logs) {
    for (const { fields } of readFriction(log.text)) {
      add(sets.kinds, fields.kind, log.id);
      if (fields.kind === 'read-well') continue;
      if (fields.known) add(sets.known, fields.known, log.id);
      add(sets.topics, fields.topic, log.id);
      add(sets.constructs, fields.construct?.toLowerCase(), log.id);
      if (fields['found by'] === 'reader') readerFound++;
    }
  }
  return { ...sets, readerFound };
}

function main(argv) {
  const batch = argv[0] === '--all' ? 'all' : argv[0] === '--batch' ? argv[1] : null;
  if (!batch) { console.error('usage: node tally.mjs --batch <name> | --all'); return 2; }
  const logs = storyIdsOfBatch(batch)
    .map((row) => ({ id: row.id, file: storyFiles(path.join(CORPUS, row.id)).friction }))
    .filter((one) => existsSync(one.file))
    .map((one) => ({ id: one.id, text: readFileSync(one.file, 'utf8') }));
  const { kinds, topics, constructs, known, readerFound } = tally(logs);
  const table = (title, map, order) => {
    console.log(`\n## ${title}\n\n| ${title} | Entries | Stories |\n|---|---|---|`);
    const keys = order ?? [...map.keys()].sort((a, b) => map.get(b).stories.size - map.get(a).stories.size || map.get(b).entries - map.get(a).entries);
    keys.filter((key) => map.has(key)).forEach((key) => console.log(`| ${key} | ${map.get(key).entries} | ${map.get(key).stories.size} |`));
  };
  console.log(`# Friction tally: ${batch}\n\n${logs.length} stories. ${readerFound} entries were found by the reader and not by the writer.`);
  const repeats = [...known.values()].reduce((sum, one) => sum + one.entries, 0);
  const problems = [...kinds].reduce((sum, [kind, one]) => sum + (kind === 'read-well' ? 0 : one.entries), 0);
  console.log(`\n${problems} problems: ${repeats} repeat a confirmed failure, ${problems - repeats} do not.`);
  table('Kind', kinds, KINDS);
  table('Known', known);
  table('Topic', topics);
  table('Construct', constructs);
  return 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(main(process.argv.slice(2)));
