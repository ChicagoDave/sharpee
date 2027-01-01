#!/usr/bin/env node
/**
 * catalogue-check.mjs — check that the hundred premises are spread out, and
 * write the readable page from the data.
 *
 * Usage: node catalogue-check.mjs           check, and print the spread
 *        node catalogue-check.mjs --write   also regenerate catalogue.md
 *        node catalogue-check.mjs --show <id>   print one entry
 * Public interface: checkCatalogue(catalogue, pages) → problems, each naming
 * its rule; likeness(a, b); GENRES; render(catalogue).
 * Two stories are too alike when the topics and mechanisms they share are more
 * than half of all that either uses. Pages every story uses are left out.
 * Owner context: docs/work/chord-elegance.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { REPO } from './lib.mjs';

const HERE = path.dirname(fileURLToPath(import.meta.url));
/** The genres David named, each owed five stories. */
export const GENRES = [
  'treasure-hunt', 'murder-mystery', 'egypt-hieroglyphs', 'space', 'ocean-sailing', 'city-transport', 'magic',
  'mechanical-engineering', 'science-chemistry', 'amish', 'civil-war', 'northern-ice', 'tropical-islands', 'pirates',
];

/** Every page of the Chord guide, as `section/page`. */
export function guidePages() {
  const root = path.join(REPO, 'website/src/app/chord/guide');
  return readdirSync(root, { recursive: true }).map(String)
    .filter((one) => path.basename(one) === 'content.mdx').map((one) => path.dirname(one)).sort();
}

const marksOf = (story) => new Set([...story.topics, ...story.puzzles.map((one) => one.mechanism)]);

/** How alike two stories are: the share of their topics and mechanisms that both use, 0 to 1. */
export function likeness(a, b) {
  const [left, right] = [marksOf(a), marksOf(b)];
  const shared = [...left].filter((one) => right.has(one)).length;
  return shared / (left.size + right.size - shared);
}

const countBy = (stories, keysOf) => {
  const counts = new Map();
  stories.forEach((story) => new Set(keysOf(story)).forEach((key) => counts.set(key, (counts.get(key) ?? 0) + 1)));
  return counts;
};
const mechanismsOf = (story) => story.puzzles.map((one) => one.mechanism);

/**
 * Check the catalogue.
 * @param {object} catalogue the parsed catalogue.json
 * @param {string[]} pages every guide page
 * @param {number} [size] how many stories there must be
 * @returns {{rule: string, message: string}[]}
 */
export function checkCatalogue({ stories, everyStoryUses, mechanisms }, pages, size = 100) {
  const problems = [];
  const report = (rule, message) => problems.push({ rule, message });
  if (stories.length !== size) report('size', `${stories.length} stories, and ${size} are needed`);
  const ids = new Set();
  for (const story of stories) {
    if (ids.has(story.id)) report('unique-id', `${story.id} is used twice`);
    ids.add(story.id);
    if (story.people.length < 4) report('people', `${story.id}: ${story.people.length} people`);
    if (story.puzzles.length < 5) report('puzzles', `${story.id}: ${story.puzzles.length} puzzles`);
    mechanismsOf(story).filter((one) => !mechanisms.includes(one)).forEach((one) => report('mechanism-name', `${story.id}: '${one}' is not a listed mechanism`));
    story.topics.filter((one) => !pages.includes(one)).forEach((one) => report('topic-name', `${story.id}: '${one}' is not a guide page`));
    if (!GENRES.includes(story.genre) && !/^other: .+/.test(story.genre)) report('genre-name', `${story.id}: '${story.genre}' is not a genre`);
  }
  const atLeast = (rule, wanted, counts, least) => wanted.filter((one) => (counts.get(one) ?? 0) < least)
    .forEach((one) => report(rule, `${one}: ${counts.get(one) ?? 0} stories, and ${least} are needed`));
  atLeast('topic-spread', pages.filter((one) => !everyStoryUses.includes(one)), countBy(stories, (one) => one.topics), 3);
  atLeast('mechanism-spread', mechanisms, countBy(stories, mechanismsOf), 5);
  atLeast('genre-spread', GENRES, countBy(stories, (one) => [one.genre]), 5);
  atLeast('person-spread', ['first', 'second', 'third'], countBy(stories, (one) => [one.person]), 3);
  const pilot = stories.filter((one) => one.batch === 'pilot');
  if (pilot.length !== 5 || new Set(pilot.map((one) => one.genre)).size !== 5 || !pilot.some((one) => one.topics.includes('characters-and-conversation/memory'))) {
    report('pilot', 'the pilot is five stories of five genres, at least one of them about memory');
  }
  stories.forEach((a, index) => stories.slice(index + 1).forEach((b) => {
    if (a.setting === b.setting && a.puzzles[0]?.mechanism === b.puzzles[0]?.mechanism) report('near-copy', `${a.id} and ${b.id} share a setting and a first mechanism`);
    if (likeness(a, b) > 0.5) report('near-copy', `${a.id} and ${b.id} share ${Math.round(likeness(a, b) * 100)}% of their topics and mechanisms`);
  }));
  return problems;
}

/** One entry as Markdown. */
export const renderStory = (story) => [
  `### ${story.id} — ${story.title}`, '',
  `*${story.genre}. ${story.setting}, ${story.era}. ${story.tone}. Batch ${story.batch}.* The player is ${story.player}. **Told in the ${story.person} person.**`, '', story.premise, '',
  ...story.people.map((one) => `- **${one.name}**: ${one.role} (${one.features.map((feature) => path.basename(feature)).join(', ')})`), '',
  ...story.puzzles.map((one, index) => `${index + 1}. ${one.does} (${one.mechanism})`), '',
  `Topics: ${story.topics.join(', ')}.`, '',
].join('\n');

/** The whole catalogue as Markdown. */
export const render = (catalogue) => [
  '# The hundred premises', '', 'Generated from `catalogue.json` by `tools/catalogue-check.mjs --write`. Edit the JSON.', '',
  `Every story also uses these guide pages: ${catalogue.everyStoryUses.join(', ')}.`, '',
  ...catalogue.stories.map(renderStory),
].join('\n');

function main(argv) {
  const file = path.join(HERE, '../catalogue.json');
  const page = path.join(HERE, '../catalogue.md');
  const catalogue = JSON.parse(readFileSync(file, 'utf8'));
  if (argv[0] === '--show') {
    const story = catalogue.stories.find((one) => one.id === argv[1]);
    console.log(story ? renderStory(story) : `no story ${argv[1]}`);
    return story ? 0 : 1;
  }
  if (argv[0] === '--write') writeFileSync(page, render(catalogue));
  const pages = guidePages();
  const problems = checkCatalogue(catalogue, pages);
  let written = '';
  try { written = readFileSync(page, 'utf8'); } catch { /* reported below */ }
  if (written !== render(catalogue)) problems.push({ rule: 'page', message: 'catalogue.md does not match catalogue.json; run with --write' });
  const print = (title, counts) => console.log(`${title}: ${[...counts].sort((a, b) => b[1] - a[1]).map(([key, count]) => `${key} ${count}`).join(', ')}\n`);
  print('Genres', countBy(catalogue.stories, (one) => [one.genre.replace(/^other: .*/, 'other')]));
  print('Told in person', countBy(catalogue.stories, (one) => [one.person]));
  print('Mechanisms', countBy(catalogue.stories, mechanismsOf));
  print('Topics', countBy(catalogue.stories, (one) => one.topics));
  problems.forEach((one) => console.log(`[${one.rule}] ${one.message}`));
  console.log(problems.length ? `the catalogue fails: ${problems.length} problems` : `the catalogue passes: ${catalogue.stories.length} stories, ${pages.length} guide pages`);
  return problems.length ? 1 : 0;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) process.exit(main(process.argv.slice(2)));
