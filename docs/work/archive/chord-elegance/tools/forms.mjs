#!/usr/bin/env node
/**
 * forms.mjs — the map of Chord's forms: check that nothing is left off it,
 * count how much each form is used, and list the friction entries of an area.
 *
 * Usage:
 *   node forms.mjs --check                       every production, page and entry has its one place
 *   node forms.mjs --census                      count each form's use and write census.md
 *   node forms.mjs --entries <area>              the area's friction entries, by the form they name
 *   node forms.mjs --coverage <area>             the area's report covers every form and entry
 *   node forms.mjs --cited <kind> <document>     every entry of a kind is cited in a document
 * Exit: 0 with no problem, 1 with problems, 2 when it cannot run.
 * Public interface: MAP, checkMap, areaOfEntry, formsNamed, corpusEntries,
 * countUse, checkReport, checkCited, vocabulary.
 * Owner context: docs/work/chord-elegance.
 *
 * A form covers a production by its name, or a part of a split production by
 * its words: `statement "change mood"`. The words are a whole part when one
 * reads exactly so, and otherwise the first words of one or more parts.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import { CHORD_GRAMMAR, partsOf, readGrammar } from './ebnf.mjs';
import { CORPUS, KINDS, REPO, readFriction, storyFiles, storySource } from './lib.mjs';
import { declaredNames, matches, readLines } from './story-lines.mjs';

const EXAMINATION = path.join(REPO, 'docs/work/archive/chord-elegance/examination');
/** The map of forms. */
export const MAP = path.join(EXAMINATION, 'forms.json');
const CENSUS = path.join(EXAMINATION, 'census.md');
const GUIDE = path.join(REPO, 'website/src/app/chord/guide');
const REPOSITORY_STORIES = ['stories', 'branch-stories', 'test-stories', 'tutorials'];
/** Fewer stories than this, in the corpus and in the repository, is hardly tried. */
const FEW = 3;
/** The fields of a form's entry in an area report (D25). */
const FIELDS = ['what it is for', 'what the guide promises', 'what it does in play', 'where it is used', 'friction', 'what else says the same', 'verdict', 'ledger rows'];
const VERDICT = /^(keep|reword|merge into `([a-z-]+)`|cut)(?=[.,: ]|$)/;

/** @typedef {{rule: string, at: string, message: string}} Problem */
/** @typedef {{id: string, story: string, title: string, fields: Record<string, string>}} Entry */

/** The words Chord lets stand as a kind or a trait, from the compiler and its extensions. */
export function vocabulary() {
  const chord = createRequire(import.meta.url)(path.join(REPO, 'packages/chord'));
  const extensions = [...chord.EXTENSION_MANIFESTS.values()];
  return new Set([
    ...chord.KIND_NOUNS, ...chord.TRAIT_ADJECTIVES,
    ...extensions.flatMap((one) => [...(one.kindNouns ?? []), ...one.traitAdjectives.map((adjective) => adjective.word)]),
  ]);
}

/**
 * Every friction entry of the corpus. An entry's id is its story's number and
 * its own: `e001-F3`.
 * @param {string} [corpus]
 * @returns {Entry[]}
 */
export function corpusEntries(corpus = CORPUS) {
  return readdirSync(corpus).filter((one) => /^e\d{3}-/.test(one)).sort().flatMap((story) =>
    readFriction(readFileSync(storyFiles(path.join(corpus, story)).friction, 'utf8'))
      .map((one) => ({ ...one, story, id: `${story.slice(0, 4)}-${one.id}` })));
}

/** The area an entry falls in: where it was placed by hand, or its topic's page. Null when neither places it. */
export function areaOfEntry(map, entry) {
  const placed = map.placed.find((one) => one.entry === entry.id);
  return placed?.area ?? map.areas.find((area) => area.pages.includes(entry.fields.topic))?.id ?? null;
}

/** The ids of the forms an entry's Construct names. */
export function formsNamed(map, entry) {
  return map.forms.filter((form) => form.named && new RegExp(form.named, 'i').test(entry.fields.construct ?? '')).map((form) => form.id);
}

/**
 * Check the map against the grammar, the guide, the vocabulary and the entries.
 * @param {object} map
 * @param {{productions: ReturnType<typeof readGrammar>, pages: string[], words: Set<string>, entries: Entry[]}} against
 * @returns {Problem[]}
 */
export function checkMap(map, { productions, pages, words, entries }) {
  const problems = [];
  const report = (rule, at, message) => problems.push({ rule, at, message });
  const areas = new Set(map.areas.map((one) => one.id));
  const byName = new Map(productions.map((one) => [one.name, one]));
  const holders = new Map(productions.flatMap((one) => {
    if (one.name in map.plumbing) return [];
    return map.split.includes(one.name) ? partsOf(one).map((part) => [`${one.name} "${part}"`, []]) : [[one.name, []]];
  }));
  const seen = new Set();
  for (const form of map.forms) {
    if (seen.has(form.id)) report('duplicate-form', form.id, 'the id is used twice');
    seen.add(form.id);
    if (!areas.has(form.area)) report('form-area', form.id, `there is no area '${form.area}'`);
    if (!form.name) report('form-name', form.id, 'the form has no name');
    if (!form.find?.length) report('no-finder', form.id, 'the form has nothing to find it by');
    for (const page of form.guide ?? []) if (!pages.includes(page)) report('guide-page', form.id, `the guide has no page '${page}'`);
    for (const cover of form.covers) {
      const [, name, words] = cover.match(/^([\w-]+)(?: "(.+)")?$/) ?? [];
      if (!byName.has(name)) { report('unknown-production', form.id, `'${cover}' names nothing in the grammar`); continue; }
      if (name in map.plumbing) { report('plumbing-covered', form.id, `'${name}' is listed as plumbing`); continue; }
      const whole = words ? `${name} "${words}"` : name;
      const found = holders.has(whole) ? [whole] : words ? [...holders.keys()].filter((key) => key.startsWith(`${name} "${words} `)) : [];
      if (!found.length) report('unknown-part', form.id, `'${cover}' picks out no part of '${name}'`);
      found.forEach((key) => holders.get(key).push(form.id));
    }
  }
  for (const [key, forms] of holders) {
    if (!forms.length) report('in-no-form', key, 'the production is in no form and is not listed as plumbing');
    if (forms.length > 1) report('in-two-forms', key, `the production is in ${forms.join(' and ')}`);
  }
  for (const name of [...Object.keys(map.plumbing), ...map.split]) if (!byName.has(name)) report('unknown-production', name, 'it is listed in the map and is not in the grammar');
  for (const word of words) {
    const forms = map.forms.filter((form) => form.words?.includes(word));
    if (forms.length !== 1) report('word', word, forms.length ? `the word is in ${forms.map((one) => one.id).join(' and ')}` : 'the word is in no form');
  }
  for (const page of new Set([...pages, ...map.areas.flatMap((one) => one.pages)])) {
    const holding = map.areas.filter((one) => one.pages.includes(page));
    if (!pages.includes(page)) report('guide-page', holding[0].id, `the guide has no page '${page}'`);
    else if (holding.length !== 1) report('page-area', page, holding.length ? `the page is in ${holding.map((one) => one.id).join(' and ')}` : 'the page is in no area');
  }
  const ids = new Set(entries.map((one) => one.id));
  const placed = new Set();
  for (const one of map.placed) {
    if (!ids.has(one.entry)) report('placed', one.entry, 'no friction entry has this id');
    if (placed.has(one.entry)) report('placed', one.entry, 'the entry is placed twice');
    placed.add(one.entry);
    if (!areas.has(one.area)) report('placed', one.entry, `there is no area '${one.area}'`);
    if (!one.why) report('placed', one.entry, 'the entry is placed with no reason');
  }
  for (const entry of entries) if (!areaOfEntry(map, entry)) report('entry-area', entry.id, `its topic '${entry.fields.topic}' is in no area`);
  return problems;
}

/**
 * Count each form's use over a set of stories.
 * @param {object} map
 * @param {{family: string, texts: string[]}[]} stories a family's stories are versions of one story, counted once
 * @returns {Map<string, {stories: number, lines: number}>} by form id. A family's
 *   lines are those of the version that has most
 */
export function countUse(map, stories) {
  const most = new Map(map.forms.map((form) => [form.id, new Map()]));
  for (const { family, texts } of stories) {
    const lines = texts.flatMap(readLines);
    const names = declaredNames(lines);
    for (const form of map.forms) {
      const count = lines.filter((line) => form.find.some((finder) => matches(finder, line, names))).length;
      const families = most.get(form.id);
      if (count > (families.get(family) ?? 0)) families.set(family, count);
    }
  }
  return new Map([...most].map(([id, families]) => [id, { stories: families.size, lines: [...families.values()].reduce((sum, one) => sum + one, 0) }]));
}

/** Read the `### \`form-id\`` entries of an area report. */
function readReport(text) {
  const entries = [];
  let entry = null;
  let field = null;
  let fenced = false;
  for (const line of text.split('\n')) {
    if (line.trim().startsWith('```')) fenced = !fenced;
    const head = !fenced && line.match(/^### `([a-z-]+)`/);
    if (head) { entry = { id: head[1], fields: {} }; entries.push(entry); field = null; continue; }
    if (!fenced && /^#{1,3} /.test(line)) entry = null;
    if (!entry) continue;
    const start = !fenced && line.match(/^- ([A-Z][A-Za-z ]+):\s*(.*)$/);
    if (start) { field = start[1].toLowerCase(); entry.fields[field] = start[2]; } else if (field) entry.fields[field] += `\n${line}`;
  }
  return entries;
}

/** Whether a document cites an entry by its whole id. */
const cites = (text, id) => new RegExp(`\\b${id}\\b`).test(text);

/**
 * Check an area's report: every form with every field and a verdict, every
 * friction entry cited.
 * @returns {Problem[]}
 */
export function checkReport(map, area, text, entries) {
  const problems = [];
  const report = (rule, at, message) => problems.push({ rule, at, message });
  const written = readReport(text);
  const known = new Set(map.forms.map((one) => one.id));
  for (const form of map.forms.filter((one) => one.area === area)) {
    const found = written.filter((one) => one.id === form.id);
    if (found.length !== 1) { report('form-entry', form.id, `the report has ${found.length} entries for it`); continue; }
    const { fields } = found[0];
    for (const field of FIELDS) if (!fields[field]?.trim()) report(field === 'verdict' ? 'no-verdict' : 'missing-field', form.id, `no '${field}' field`);
    const verdict = fields.verdict?.trim();
    const read = verdict?.match(VERDICT);
    if (verdict && !read) report('no-verdict', form.id, 'the verdict does not open with keep, reword, merge into `<form>` or cut');
    if (read?.[2] && !known.has(read[2])) report('no-verdict', form.id, `there is no form '${read[2]}' to merge into`);
  }
  for (const one of written) if (map.forms.find((form) => form.id === one.id)?.area !== area) report('form-entry', one.id, 'the form is not in this area');
  for (const entry of entries) if (areaOfEntry(map, entry) === area && !cites(text, entry.id)) report('uncited-entry', entry.id, entry.title);
  return problems;
}

/** Check that a document cites every entry of a kind. @returns {Problem[]} */
export function checkCited(kind, text, entries) {
  return entries.filter((one) => one.fields.kind === kind && !cites(text, one.id)).map((one) => ({ rule: 'uncited-entry', at: one.id, message: one.title }));
}

/** The guide's pages, as `world/doors`. */
function guidePages() {
  return readdirSync(GUIDE, { recursive: true }).map(String).filter((one) => one.endsWith('/content.mdx')).map((one) => path.dirname(one)).sort();
}

/** The corpus stories, each its own family. */
function corpusStories() {
  return readdirSync(CORPUS).filter((one) => /^e\d{3}-/.test(one)).sort()
    .map((one) => ({ family: one, texts: storySource(path.join(CORPUS, one)).map((part) => part.text) }));
}

/** The repository's own stories. Chapter copies and numbered versions of one story are one family. */
function repositoryStories() {
  const listed = spawnSync('git', ['ls-files', '--', ...REPOSITORY_STORIES], { cwd: REPO, encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 });
  if (listed.status !== 0) throw new Error(`git ls-files failed: ${listed.stderr}`);
  const files = listed.stdout.split('\n').filter((one) => /\.(story|chord)$/.test(one) && !/\/(_archive|dist)\//.test(one) && existsSync(path.join(REPO, one)));
  const directories = new Set(files.filter((one) => one.endsWith('.story')).map((one) => path.dirname(one)));
  const read = (file) => readFileSync(path.join(REPO, file), 'utf8');
  return files.filter((one) => one.endsWith('.story')).map((story) => {
    const home = path.dirname(story);
    const parts = files.filter((one) => {
      if (!one.endsWith('.chord') || !one.startsWith(`${home}/`)) return false;
      let at = path.dirname(one);
      while (at !== home && !directories.has(at)) at = path.dirname(at);
      return at === home;
    });
    return { family: story.split('/')[1].replace(/-v\d+$/, ''), texts: [story, ...parts].map(read) };
  });
}

/** The part of census.md written by hand, kept when the counts are written again. */
const HAND = '<!-- written by hand below -->';

function writeCensus(map) {
  const corpus = corpusStories();
  const repository = repositoryStories();
  const inCorpus = countUse(map, corpus);
  const inRepository = countUse(map, repository);
  const families = new Set(repository.map((one) => one.family)).size;
  const hardly = map.forms.filter((one) => inCorpus.get(one.id).stories < FEW && inRepository.get(one.id).stories < FEW);
  const row = (form) => {
    const [c, r] = [inCorpus.get(form.id), inRepository.get(form.id)];
    return `| \`${form.id}\` | ${form.name} | ${c.stories} | ${c.lines} | ${r.stories} | ${r.lines} |`;
  };
  const head = '| Form | What it is | Corpus stories | Corpus lines | Repository stories | Repository lines |\n|---|---|---|---|---|---|';
  const kept = existsSync(CENSUS) ? readFileSync(CENSUS, 'utf8').split(HAND)[1] : undefined;
  writeFileSync(CENSUS, `# How much each form is used

Written by \`node docs/work/chord-elegance/tools/forms.mjs --census\`. Do not edit the tables by hand.

- **Corpus**: the ${corpus.length} stories of \`docs/work/chord-elegance/corpus/\`. They were given their topics, so a form's use there shows that it was tried, not that an author would choose it.
- **Repository**: ${repository.length} story files under ${REPOSITORY_STORIES.map((one) => `\`${one}/\``).join(', ')}, which are ${families} stories. A tutorial's chapters and a story's numbered versions are one story, and its lines are those of the version that has most.
- A line counts once for a form, however often the form stands on it. What the player reads is left out, except for the forms that live in prose.

## Hardly tried

Used by fewer than ${FEW} corpus stories and fewer than ${FEW} repository stories. Each gets a probe in its area's phase. ${hardly.length} of ${map.forms.length} forms.

| Form | What it is | Area | Corpus stories | Repository stories |
|---|---|---|---|---|
${hardly.map((one) => `| \`${one.id}\` | ${one.name} | ${one.area} | ${inCorpus.get(one.id).stories} | ${inRepository.get(one.id).stories} |`).join('\n')}

${map.areas.map((area) => `## ${area.name}\n\n${head}\n${map.forms.filter((one) => one.area === area.id).map(row).join('\n')}`).join('\n\n')}

${HAND}${kept ?? '\n'}`);
  console.log(`${map.forms.length} forms counted over ${corpus.length} corpus stories and ${families} repository stories. ${hardly.length} hardly tried. Written to ${path.relative(REPO, CENSUS)}`);
}

function showEntries(map, area, entries) {
  const mine = entries.filter((one) => areaOfEntry(map, one) === area);
  const line = (one) => `  ${one.id} [${one.fields.kind}${one.fields.known ? `, ${one.fields.known}` : ''}] ${one.fields.construct}: ${one.title}`;
  for (const form of map.forms) {
    const naming = mine.filter((one) => formsNamed(map, one).includes(form.id));
    if (naming.length) console.log(`\n${form.id}${form.area === area ? '' : ` (${form.area})`}: ${naming.length}\n${naming.map(line).join('\n')}`);
  }
  const none = mine.filter((one) => !formsNamed(map, one).length);
  console.log(`\nno form named: ${none.length}\n${none.map(line).join('\n')}\n\n${mine.length} entries in ${area}`);
}

function main(argv) {
  const [flag, first, second] = argv;
  const map = JSON.parse(readFileSync(MAP, 'utf8'));
  const show = (problems, summary) => {
    problems.forEach((one) => console.log(`${one.rule}: ${one.at}: ${one.message}`));
    console.log(`${summary}. ${problems.length} problems`);
    return problems.length ? 1 : 0;
  };
  const isArea = map.areas.some((one) => one.id === first);
  if (flag === '--check' && argv.length === 1) {
    const productions = readGrammar(readFileSync(CHORD_GRAMMAR, 'utf8'));
    const entries = corpusEntries();
    const problems = checkMap(map, { productions, pages: guidePages(), words: vocabulary(), entries });
    return show(problems, `${productions.length} productions, ${Object.keys(map.plumbing).length} of them plumbing; ${map.forms.length} forms in ${map.areas.length} areas; ${entries.length} friction entries, ${map.placed.length} placed by hand`);
  }
  if (flag === '--census' && argv.length === 1) { writeCensus(map); return 0; }
  if (flag === '--entries' && isArea) { showEntries(map, first, corpusEntries()); return 0; }
  if (flag === '--coverage' && isArea) {
    const text = readFileSync(path.join(EXAMINATION, 'areas', `${first}.md`), 'utf8');
    const written = new Map(readReport(text).map((one) => [one.id, one.fields.verdict?.split('\n')[0] ?? 'no verdict']));
    const mine = map.forms.filter((one) => one.area === first);
    mine.forEach((one) => console.log(`${one.id}: ${written.get(one.id) ?? 'not in the report'}`));
    return show(checkReport(map, first, text, corpusEntries()), `${mine.length} forms in ${first}`);
  }
  if (flag === '--cited' && KINDS.includes(first) && second) {
    const entries = corpusEntries();
    return show(checkCited(first, readFileSync(second, 'utf8'), entries), `${entries.filter((one) => one.fields.kind === first).length} ${first} entries`);
  }
  console.error('usage: node forms.mjs --check | --census | --entries <area> | --coverage <area> | --cited <kind> <document>');
  return 2;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  try { process.exitCode = main(process.argv.slice(2)); } catch (error) { console.error(error.message); process.exitCode = 2; }
}
