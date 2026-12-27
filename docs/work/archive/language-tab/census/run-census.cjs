/**
 * run-census.cjs: collects what David rules on before ADR-422 is built, and
 * writes census.json and ../review/gate-a.html. It reads the built packages
 * and changes none of them.
 *
 *   node docs/work/language-tab/census/run-census.cjs            everything
 *   node docs/work/language-tab/census/run-census.cjs --reuse    keep the last recording, redo the rest
 *
 * The recording plays every test story and Dungeo's walkthrough chain, plays
 * Dungeo's unit transcripts, and runs three packages' own test suites with a
 * recorder added. The runs go side by side. A test that fails under the
 * recorder is reported and does not stop the census: a recording is wanted
 * from it, not a verdict.
 * Owner context: docs/work/language-tab/census (ADR-422 Phase 1; not shipped).
 */
const fs = require('fs'), os = require('os'), path = require('path');
const { spawn } = require('child_process');
const here = __dirname, repo = path.resolve(here, '../../../..');
const at = (...p) => path.join(repo, ...p);
const { variablesIn, kindOf, markOf, REASONS, breaksOf, isVerb } = require('./contract.cjs');
const { findNames } = require('./printed.cjs');
const { nameFor } = require('./names.cjs');
const { writePage } = require('./page.cjs');
const recordings = path.join(os.tmpdir(), 'sharpee-language-census');

/** What the stories with no test tree are played with: one line for each common kind of reply. */
const COMMANDS = ['look', 'inventory', 'examine me', 'take all', 'inventory', 'drop all', 'frobnicate', 'take', 'take xyzzy', 'open door', 'north', 'south', 'east', 'west', 'wait', 'listen', 'smell', 'score', 'version', 'undo', 'take it', ''];

function run(name, args, { cwd = repo, env = {}, input } = {}) {
  return new Promise((done) => {
    const child = spawn(process.execPath, args, { cwd, env: { ...process.env, CI: '1', CENSUS_OUT: recordings, CENSUS_RUN: name, ...env }, stdio: ['pipe', 'pipe', 'pipe'] });
    let text = '';
    child.stdout.on('data', (d) => { text += d; });
    child.stderr.on('data', (d) => { text += d; });
    child.on('error', (e) => done({ name, code: -1, text: String(e) }));
    child.on('close', (code) => done({ name, code, text }));
    child.stdin.end(input ?? '');
  });
}

async function record() {
  fs.rmSync(recordings, { recursive: true, force: true });
  fs.mkdirSync(recordings, { recursive: true });
  const recorder = ['-r', path.join(here, 'recorder.cjs')];
  const devkit = at('packages/devkit/dist/cli.js'), bundle = at('dist/cli/sharpee.js');
  const files = (dir) => fs.readdirSync(at(dir)).filter((f) => f.endsWith('.transcript')).sort().map((f) => `${dir}/${f}`);
  const jobs = [];
  for (const story of fs.readdirSync(at('test-stories')).filter((d) => fs.existsSync(at('test-stories', d, `${d}.story`))).sort()) {
    const tree = fs.existsSync(at('test-stories', story, `${story}.tests`));
    jobs.push(tree ? run(story, [...recorder, devkit, 'test', `test-stories/${story}/${story}.story`])
      : run(story, [...recorder, devkit, 'play', `test-stories/${story}`], { input: COMMANDS.join('\n') }));
  }
  jobs.push(run('dungeo chain', [...recorder, bundle, '--test', '--chain', ...files('stories/dungeo/walkthroughs')]));
  jobs.push(run('dungeo units', [...recorder, bundle, '--test', ...files('stories/dungeo/tests/transcripts')]));
  // The suites' workers together stay within the machine's processors.
  const share = Math.max(1, Math.floor((os.cpus().length - 2) / 4));
  const vitest = at('node_modules/vitest/vitest.mjs');
  for (const [name, watch, parts] of [['stdlib', 'events', 1], ['story-loader', 'render', 2], ['engine', 'render', 1]]) {
    const folder = at('packages', name);
    jobs.push(run(`tests of ${name}`.replace(/ /g, '_'), [vitest, 'run', '--config', path.join(here, 'suite-config.mts')],
      { cwd: folder, env: { CENSUS_PACKAGE: folder, CENSUS_WATCH: watch, CENSUS_WORKERS: String(share * parts) } }));
  }
  const results = await Promise.all(jobs);
  const lines = results.map(({ name, code, text }) => {
    const plain = text.replace(/\x1b\[[0-9;]*m/g, '');
    const suite = /^\s*Tests {2}(.*)$/m.exec(plain)?.[1];
    const failed = /(\d+) test\(s\) failed/.exec(plain)?.[1];
    const count = suite ?? (failed ? `${failed} failed` : /All tests passed/.test(plain) ? 'all passed' : '');
    return `${name}: exit ${code}${count ? `, ${count.trim()}` : ''}`;
  });
  fs.writeFileSync(path.join(recordings, 'runs.txt'), lines.join('\n'));
}

/** Every recording file, folded into one entry for each message. */
function readRecordings() {
  const all = new Map();
  for (const file of fs.readdirSync(recordings).filter((f) => f.endsWith('.json'))) {
    const { run: name, messages } = JSON.parse(fs.readFileSync(path.join(recordings, file), 'utf8'));
    // A play that prints is one thing, a package's test suite another: the suites also try odd inputs.
    const played = !name.startsWith('tests_');
    for (const [id, m] of Object.entries(messages)) {
      const e = all.get(id) ?? { played: 0, tested: 0, routes: {}, params: {}, sets: {}, samples: {}, runs: new Set() };
      all.set(id, e);
      e[played ? 'played' : 'tested'] += m.count;
      e.runs.add(name.replace(/_/g, ' '));
      for (const [r, n] of Object.entries(m.routes)) e.routes[r] = (e.routes[r] || 0) + n;
      for (const [s, n] of Object.entries(m.sets)) e.sets[s] = (e.sets[s] || 0) + n;
      for (const [p, sorts] of Object.entries(m.params)) for (const [s, n] of Object.entries(sorts)) (e.params[p] ??= {})[s] = (e.params[p][s] || 0) + n;
      for (const [p, v] of Object.entries(m.samples || {})) e.samples[p] ??= v;
    }
  }
  return all;
}

/** Why a value the engine gives is proposed out of the contract, or null when it is proposed in. */
function leftOut(name, sorts, sample, everyTime) {
  const kinds = Object.keys(sorts).filter((s) => !/^(undefined|null)$/.test(s));
  if (name.startsWith('_')) return 'the engine\'s own bookkeeping';
  if (/^(messageId|actionId|turn|timestamp|success|error|context|restoredToTurn)$/.test(name)) return 'the event\'s own bookkeeping';
  if (/Ids?$|^previousLocation$/.test(name) || kinds.every((k) => k === 'string') && /^[a-z]{1,2}[0-9]{2,}[a-z0-9]*$|^[a-z0-9]+(\.[a-z0-9_-]+)+$/i.test(sample || '')) return 'an id, not words';
  if (kinds.length === 0) return 'never holds anything';
  if (kinds.some((k) => ['boolean', 'array', 'object'].includes(k))) return 'not something a text can print';
  if (/^(locationName|turnsPassed|clientVersion|percentage|band|bands|from|to|degrees|buildDate|portedBy)$/.test(name) || (name === 'location' && kinds.every((k) => k === 'string'))) return 'about the turn or the game, and not about this message';
  if (!everyTime) return 'not given every time, so a text that used it would sometimes print nothing';
  if (kinds.length > 1 && !kinds.every((k) => k.startsWith('phrase:'))) return 'not always the same sort of value';
  return null;
}

/** Every override block in the stories, the book and the website, read from the source text. */
function overrideBlocks(messages) {
  const byAlias = new Map(messages.map((m) => [m.name, m]));
  const roots = ['test-stories', 'stories', 'branch-stories', 'docs/book', 'website/src/app'];
  const blocks = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) { if (!/^(node_modules|dist|\.next|_archive|build|output)$/.test(entry.name)) walk(full); }
      else if (/\.(story|chord|mdx?)$/.test(entry.name)) read(full);
    }
  };
  const add = (file, line, alias, texts, verbatim) => {
    const message = byAlias.get(alias);
    blocks.push({ at: `${path.relative(repo, file)}:${line}`, alias, breaks: message ? breaksOf(message.variables, texts, verbatim) : ['no message has this name'] });
  };
  const read = (file) => {
    const lines = fs.readFileSync(file, 'utf8').split('\n');
    for (let i = 0; i < lines.length; i++) {
      // The word after must be an alias and nothing but options may follow, so prose about overrides is passed over.
      const one = /^(\s*)override message ([a-z][a-z0-9-]*)((?:, *(?:cycling|stopping|sticky|randomly|first-time|verbatim))*)(?: while .+)?\s*$/.exec(lines[i]);
      const many = /^(\s*)override messages ([A-Za-z-]+)\s*$/.exec(lines[i]);
      if (one) {
        const texts = [[]];
        let j = i + 1;
        for (; j < lines.length && !/^\s*end override\s*$/.test(lines[j]) && !/^\s*```/.test(lines[j]); j++) {
          if (/^\s*or\s*$/.test(lines[j])) texts.push([]); else texts[texts.length - 1].push(lines[j].trim());
        }
        if (/^\s*end override\s*$/.test(lines[j] ?? '')) add(file, i + 1, one[2], texts.map((t) => t.join(' ')), one[3].includes('verbatim'));
      } else if (many) {
        const margin = many[1].length;
        let key = null, from = 0, text = [];
        const flush = () => { if (key) add(file, from, key, [text.join(' ')], false); key = null; text = []; };
        for (let j = i + 1; j < lines.length; j++) {
          if (lines[j].trim() === '') continue;
          if (lines[j].search(/\S/) <= margin) break;
          const entry = /^\s*([a-z][a-z0-9-]*):\s*(.*)$/.exec(lines[j]);
          if (entry) { flush(); key = entry[1]; from = j + 1; if (entry[2]) text.push(entry[2]); } else text.push(lines[j].trim());
        }
        flush();
      }
    }
  };
  for (const root of roots) walk(at(root));
  return blocks;
}

/** Every call that reads a message in the engine and the tool. The three sorts were read by hand on 2026-12-26; a call not on the list stops the census. */
function messageCalls() {
  const known = JSON.parse(fs.readFileSync(path.join(here, 'calls.json'), 'utf8'));
  const found = [];
  const walk = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) { if (entry.name !== 'tests') walk(full); }
      else if (entry.name.endsWith('.ts') && !entry.name.endsWith('.test.ts')) fs.readFileSync(full, 'utf8').split('\n').forEach((line, i) => {
        if (/^\s*(\*|\/\/)/.test(line)) return;
        if (/\.(getMessage|renderMessage|renderTemplate|getTemplate)[!?.]*\(/.test(line)) found.push({ file: path.relative(repo, full), line: i + 1, code: line.trim() });
      });
    }
  };
  walk(at('packages/engine/src')); walk(at('packages/devkit/src'));
  return found.map((call) => {
    const entry = known.find((k) => k.file === call.file && call.code.includes(k.code));
    if (!entry) throw new Error(`census: ${call.file}:${call.line} reads a message and is not in calls.json`);
    return { ...call, sort: entry.sort, note: entry.note };
  });
}

(async () => {
  if (!process.argv.includes('--reuse')) await record();
  const recorded = readRecordings();
  const { EnglishLanguageProvider } = require(at('packages/lang-en-us/dist/index.js'));
  const { MESSAGE_ALIAS_TO_ACTION_ID } = require(at('packages/story-loader/dist/index.js'));
  const texts = new EnglishLanguageProvider().getAllMessages();
  const aliasOf = new Map(Object.entries(MESSAGE_ALIAS_TO_ACTION_ID).map(([alias, id]) => [id, alias]));
  const named = findNames(repo, [...texts.keys()]);
  const verbs = new Set();

  const messages = [...texts].map(([id, text]) => {
    const rec = recorded.get(id);
    const uses = variablesIn(text);
    const lowered = (n) => (n === 'Verb' ? 'verb' : n);
    const forms = new Map();
    for (const u of uses) forms.set(lowered(u.name), (forms.get(lowered(u.name)) ?? new Set()).add(u.form));
    for (const [, word] of text.matchAll(/\{([a-zA-Z']+)\}/g)) if (isVerb(word)) verbs.add(word.toLowerCase());
    const total = rec ? rec.played + rec.tested : 0;
    const times = (name) => (rec ? Object.entries(rec.sets).filter(([s]) => s.split(',').includes(name)).reduce((sum, [, n]) => sum + n, 0)
      - (rec.params[name]?.undefined ?? 0) - (rec.params[name]?.null ?? 0) : 0);
    const variables = [...forms].map(([name, f]) => ({ name, kind: kindOf(name, f, rec?.params[name]), from: 'text', forms: [...f], given: rec ? `${times(name)} of ${total}` : null }));
    const outside = [];
    for (const [name, sorts] of Object.entries(rec?.params ?? {})) {
      if (forms.has(name)) continue;
      const why = leftOut(name, sorts, rec.samples[name], times(name) === total);
      if (why) outside.push({ name, sorts: Object.keys(sorts), sample: rec.samples[name], why });
      else variables.push({ name, kind: kindOf(name, new Set(['bare']), sorts), from: 'engine', forms: [], given: `${total} of ${total}` });
    }
    const own = variables.filter((v) => v.from === 'text');
    const foundFirst = named.get(id);
    // A message that never prints has nothing to lose, so none of its variables is required.
    const silent = !(rec?.played || rec?.tested) && !foundFirst.named || foundFirst.dropped;
    for (const v of variables) { const mark = v.from === 'text' && !silent ? markOf(id, v, own) : { required: false }; v.required = mark.required; if (mark.required) v.rule = mark.rule; }
    const found = named.get(id);
    const printed = rec?.played ? 'played' : rec?.tested && !found.dropped ? 'tested' : found.dropped ? 'dropped' : found.named ? 'possible' : 'no place found';
    // A bare name whose value is a plain string prints with "a" before it on the phrase path.
    const plain = own.filter((v) => v.kind === 'text' && v.forms.includes('bare')).map((v) => v.name);
    return { id, name: aliasOf.get(id) ?? nameFor(id), hadName: aliasOf.has(id), text, variables, outside, played: rec?.played ?? 0, tested: rec?.tested ?? 0, runs: [...(rec?.runs ?? [])], routes: rec?.routes ?? {}, printed, where: found.where, dropped: found.dropped, plain,
      ownBreaks: breaksOf(variables, [text], false) };
  });
  const names = new Map();
  for (const m of messages) names.set(m.name, [...(names.get(m.name) ?? []), m.id]);
  const clashes = [...names].filter(([, ids]) => ids.length > 1);
  const blocks = overrideBlocks(messages);
  const calls = messageCalls();
  const runs = fs.readFileSync(path.join(recordings, 'runs.txt'), 'utf8').split('\n');
  const census = { made: new Date().toISOString().slice(0, 10), runs, reasons: REASONS, verbs: [...verbs].sort(), clashes, calls, blocks, messages };
  fs.writeFileSync(path.join(here, 'census.json'), JSON.stringify(census, null, 1) + '\n');
  writePage(census, at('docs/work/language-tab/review/gate-a.html'));

  const count = (f) => messages.filter(f).length;
  const lines = [
    `messages covered: ${messages.length} of ${texts.size}`,
    `printed in the stories played: ${count((m) => m.played)}; reached only in the package tests: ${count((m) => m.printed === 'tested')}`,
    `not reached, but the code names them: ${count((m) => m.printed === 'possible')}`,
    `no code path found that prints them: ${count((m) => /^(no place found|dropped)$/.test(m.printed))} (${count((m) => /^(no place found|dropped)$/.test(m.printed) && !m.hadName)} of them have no name today)`,
    `variables: ${messages.reduce((n, m) => n + m.variables.filter((v) => v.from === 'text').length, 0)} from the texts, ${messages.reduce((n, m) => n + m.variables.filter((v) => v.from === 'engine').length, 0)} proposed from what the engine gives; ${messages.reduce((n, m) => n + m.variables.filter((v) => v.required).length, 0)} proposed as required`,
    `override blocks tried: ${blocks.length}, would break: ${blocks.filter((b) => b.breaks.length).length}`,
    `package texts that break their own draft contract, and are rewritten if R-5 f and j are ruled as proposed: ${count((m) => m.ownBreaks.length)}`,
    `names used twice: ${clashes.map(([n, ids]) => `${n} (${ids.join(', ')})`).join('; ') || 'none'}`,
    '', 'runs:', ...runs.map((r) => `  ${r}`), '',
    'no code path prints these:', ...messages.filter((m) => /^(no place found|dropped)$/.test(m.printed)).map((m) => `  ${m.id}`),
  ];
  console.log(lines.join('\n'));
})();
