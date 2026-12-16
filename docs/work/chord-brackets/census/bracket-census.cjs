// bracket-census.cjs — a one-off census for the chord-brackets plan (ADR-414).
//
// Runs the engine's own bracket reader over every string the platform and
// Dungeo ship, and over every tracked Chord file, and lists each string a
// bracket reader would treat differently from plain text. Read-only.
//
// Usage: node bracket-census.cjs <repo-root>
//
// What it reports, per string:
//   platform     a bracket whose name is in the platform vocabulary
//   void         [br] or [p]
//   unregistered a bracket with a colon whose name is not a platform name
//   prefix       a bracket whose name begins sharpee- (full class name spelled out)
//   escape       a backslash before [ ] or \ (would print the bare character)
const path = require('node:path');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');

const ROOT = process.argv[2];
if (!ROOT) throw new Error('usage: node bracket-census.cjs <repo-root>');

// The reader moved to @sharpee/text-blocks on 2026-12-16 (ADR-414 D8). It no
// longer makes a class of a name outside the platform's list: it keeps such a
// bracket as typed and reports it, so `unregistered` and `prefix` are counted
// from its reports. Nothing inside an unregistered bracket is read, so a
// bracket nested in one is not counted on its own.
const { readBrackets, VOID_MACROS } = require(path.join(ROOT, 'packages/text-blocks/dist/index.js'));

/** What the reader finds in one string. */
function inspect(text) {
  const found = [];
  const walk = (nodes) => {
    for (const node of nodes) {
      if (typeof node === 'string') continue;
      if (node.chosen) {
        walk(node.content);
        continue;
      }
      const cls = node.className;
      const bare = cls.slice('sharpee-'.length);
      found.push({ kind: VOID_MACROS.has(bare) ? 'void' : 'platform', name: cls });
      walk(node.content);
    }
  };
  walk(
    readBrackets(text, {
      onUnregistered: (bracket) =>
        found.push({ kind: bracket.name.startsWith('sharpee-') ? 'prefix' : 'unregistered', name: bracket.name }),
    }),
  );
  const escapes = text.match(/\\[\[\]\\]/g) ?? [];
  for (const e of escapes) found.push({ kind: 'escape', name: e });
  return found;
}

const report = [];
const totals = {};
function record(source, where, text) {
  totals[source] ??= { strings: 0, hits: 0, kinds: {} };
  totals[source].strings++;
  const found = inspect(text);
  if (found.length === 0) return;
  totals[source].hits++;
  for (const f of found) totals[source].kinds[f.kind] = (totals[source].kinds[f.kind] ?? 0) + 1;
  report.push({ source, where, found: found.map((f) => `${f.kind}:${f.name}`).join(' '), text: text.replace(/\n/g, '\\n').slice(0, 200) });
}

(async () => {
  // A. The platform's own messages.
  const { EnglishLanguageProvider } = require(path.join(ROOT, 'packages/lang-en-us/dist/index.js'));
  const platform = new EnglishLanguageProvider().getAllMessages();
  for (const [id, template] of platform) record('A platform messages', id, template);

  // B. Dungeo's registered messages: what a loaded Dungeo adds to, or changes in, A.
  const { loadStory } = require(path.join(ROOT, 'packages/bootstrap/dist/index.js'));
  const warn = console.warn;
  const log = console.log;
  console.warn = () => {};
  console.log = () => {};
  let dungeo;
  try {
    dungeo = await loadStory(path.join(ROOT, 'stories/dungeo'), { seed: 42 });
  } finally {
    console.warn = warn;
    console.log = log;
  }
  const loaded = dungeo.engine.getLanguageProvider().getAllMessages();
  for (const [id, template] of loaded) {
    if (platform.get(id) === template) continue;
    record('B Dungeo messages', id, template);
  }

  // C. Dungeo's world: every string in the initialized world model.
  const worldJson = execFileSync(
    process.execPath,
    [path.join(ROOT, 'dist/cli/sharpee.js'), '--story', path.join(ROOT, 'stories/dungeo'), '--world-json'],
    { cwd: ROOT, maxBuffer: 256 * 1024 * 1024, stdio: ['ignore', 'pipe', 'ignore'] },
  ).toString('utf8');
  const world = JSON.parse(worldJson.slice(worldJson.indexOf('{')));
  const walkJson = (value, where) => {
    if (typeof value === 'string') record('C Dungeo world', where, value);
    else if (Array.isArray(value)) value.forEach((v, i) => walkJson(v, `${where}[${i}]`));
    else if (value && typeof value === 'object') for (const [k, v] of Object.entries(value)) walkJson(v, where ? `${where}.${k}` : k);
  };
  walkJson(world, '');

  // D. Quoted text in source that the inline path could be handed: a bracket
  // with a colon, a void, or an escaped bracket inside a string literal.
  const tracked = (globs) =>
    execFileSync('git', ['ls-files', ...globs], { cwd: ROOT, maxBuffer: 64 * 1024 * 1024 }).toString('utf8').split('\n').filter(Boolean);
  const literal = /(['"`])(?:(?!\1).)*(?:\[[A-Za-z][A-Za-z0-9_-]*(?:=[^\]:\s]*)?:|\[(?:br|p)\]|\\\\\[)(?:(?!\1).)*\1/;
  const sources = tracked(['packages/*/src/**/*.ts', 'packages/extensions/*/src/**/*.ts', 'stories/dungeo/src/**/*.ts']).filter(
    (f) => !f.includes('/prose-pipeline/decorations/') && !/\.(test|spec)\.ts$/.test(f) && !f.includes('__tests__'),
  );
  totals['D source literals'] = { strings: 0, hits: 0, kinds: {} };
  for (const file of sources) {
    const lines = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n');
    lines.forEach((line, i) => {
      const trimmed = line.trim();
      totals['D source literals'].strings++;
      if (trimmed.startsWith('*') || trimmed.startsWith('//') || trimmed.startsWith('/*')) return;
      if (!literal.test(line)) return;
      totals['D source literals'].hits++;
      report.push({ source: 'D source literals', where: `${file}:${i + 1}`, found: 'literal', text: trimmed.slice(0, 200) });
    });
  }

  // E. Every tracked Chord file: prose lines holding a bracket with a colon,
  // a void, or an escaped bracket. A report; these do not gate.
  const chordLine = /\[[A-Za-z][A-Za-z0-9 _-]*(?:=[^\]:\s]*)?:|\[(?:br|p)\]|\\[\[\]]/;
  const chordFiles = tracked(['*.story', '*.chord']);
  totals['E Chord files'] = { strings: 0, hits: 0, kinds: {}, files: chordFiles.length };
  for (const file of chordFiles) {
    const lines = fs.readFileSync(path.join(ROOT, file), 'utf8').split('\n');
    lines.forEach((line, i) => {
      totals['E Chord files'].strings++;
      if (line.trim().startsWith('##')) return;
      if (!chordLine.test(line)) return;
      totals['E Chord files'].hits++;
      report.push({ source: 'E Chord files', where: `${file}:${i + 1}`, found: inspect(line).map((f) => `${f.kind}:${f.name}`).join(' ') || 'pattern', text: line.trim().slice(0, 200) });
    });
  }

  console.log(JSON.stringify({ totals, report }, null, 1));
  process.exit(0);
})().catch((error) => {
  console.error(error);
  process.exit(1);
});
