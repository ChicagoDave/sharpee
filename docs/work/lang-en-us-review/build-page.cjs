/**
 * Builds lang-en-us-phrases.html: every phrase in packages/lang-en-us/src on
 * one page that can be edited, with a preview from the package's own renderer.
 * It reads the source, not dist/, so the page is never behind the code.
 *
 * Run from anywhere: node docs/work/lang-en-us-review/build-page.cjs
 * Owner context: docs/work/lang-en-us-review (a review tool, not shipped).
 */
const fs = require('fs'), os = require('os'), path = require('path');
const { execFileSync } = require('child_process');
const here = __dirname, repo = path.resolve(here, '../../..');
const pkg = path.join(repo, 'packages/lang-en-us/src');
const tmp = fs.mkdtempSync(path.join(os.tmpdir(), 'phrases-'));
const bundle = (args, out) => {
  execFileSync(path.join(repo, 'node_modules/.bin/esbuild'), [path.join(pkg, 'index.ts'), '--bundle', '--log-level=warning', `--outfile=${out}`, ...args], { cwd: repo });
  return out;
};
const LANG = require(bundle(['--platform=node', '--format=cjs'], path.join(tmp, 'lang.cjs')));
const browser = fs.readFileSync(bundle(['--platform=browser', '--format=iife', '--global-name=LANG', '--minify'], path.join(tmp, 'lang.js')), 'utf8');
const { renderSample } = require('./sample-values.js').PhraseSample;

const walk = (dir, keep, out = []) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) { if (!/^(node_modules|dist|dist-esm|_archive|tests|__tests__)$/.test(entry.name)) walk(full, keep, out); }
    else if (keep(full)) out.push(full);
  }
  return out;
};
const files = walk(pkg, (f) => f.endsWith('.ts')).map((f) => ({ file: path.relative(pkg, f), lines: fs.readFileSync(f, 'utf8').split('\n') }));
const escape = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** Where a key is written: the file, the line and the comment just above it. */
function locate(key, after, only) {
  const pattern = new RegExp(`^\\s*(['"]?)${escape(key)}\\1\\s*:`);
  for (const { file, lines } of files) {
    if (only && !only(file)) continue;
    let from = 0;
    if (after) { from = lines.findIndex((l) => l.includes(`'${after}'`) && l.includes('actionId')); if (from < 0) continue; }
    for (let i = from; i < lines.length; i++) if (pattern.test(lines[i])) return { file, line: i + 1 };
  }
  return undefined;
}

const sections = new Map();
const add = (group, section, row) => {
  const name = `${group}\u0000${section}`;
  if (!sections.has(name)) sections.set(name, { group, section, rows: [] });
  sections.get(name).rows.push(row);
};
const provider = new LANG.EnglishLanguageProvider();
const actions = LANG.standardActionLanguage;
const problems = [];
let count = 0;
const row = (id, text, at, extra) => {
  count++;
  if (!at) problems.push(`no source line: ${id}`);
  return { id, text, at: at ? `${at.file}:${at.line}` : '', ...extra };
};
for (const [id, text] of provider.messages) {
  const action = actions.find((a) => id.startsWith(`${a.actionId}.`) && Object.hasOwn(a.messages, id.slice(a.actionId.length + 1)));
  const key = action ? id.slice(action.actionId.length + 1) : id;
  const at = action ? locate(key, action.actionId) : locate(id);
  let group = 'System', section = 'Parser, scope and prompts';
  if (action) { group = 'Actions'; section = action.actionId.replace('if.action.', ''); }
  else if (id.startsWith('sound.heard.if.action.')) { group = 'Sounds'; section = 'Actions heard, not seen'; }
  else if (id.startsWith('sound.')) { group = 'Sounds'; section = 'Speech and other sounds'; }
  else if (id.startsWith('npc.')) { group = 'Characters'; section = 'Standard behaviors'; }
  else if (id.startsWith('character.')) { group = 'Characters'; section = id.split('.')[1]; }
  else if (id.startsWith('platform.') || id === 'core.save_reconciled') { section = 'Save, restore and undo'; }
  add(group, section, row(id, text, at));
  const shown = renderSample(LANG, text, 'you');
  if (shown.error) problems.push(`does not render: ${id}: ${shown.error}`);
}
for (const action of actions) for (const part of ['summary', 'description', 'examples']) {
  add('Help text', action.actionId.replace('if.action.', ''), row(`${action.actionId}.help.${part}`, action.help[part], locate(part, action.actionId), { help: true }));
}
const order = ['System', 'Actions', 'Characters', 'Sounds', 'Help text'];
const data = [...sections.values()].sort((a, b) => order.indexOf(a.group) - order.indexOf(b.group));
const safe = (s) => s.replace(/<\/(script)/gi, '<\\/$1').replace(/<!--/g, '<\\!--');
const commit = execFileSync('git', ['log', '-1', '--format=%h', '--', 'packages/lang-en-us/src'], { cwd: repo, encoding: 'utf8' }).trim();
const page = fs.readFileSync(path.join(here, 'page-template.html'), 'utf8')
  .replace('/*LANG*/', () => safe(browser))
  .replace('/*SAMPLE*/', () => safe(fs.readFileSync(path.join(here, 'sample-values.js'), 'utf8')))
  .replace('/*DATA*/', () => `const COMMIT=${JSON.stringify(commit)};const DATA=${safe(JSON.stringify(data)).replace(/\u2028|\u2029/g, '')};`);
fs.writeFileSync(path.join(here, 'lang-en-us-phrases.html'), page);
fs.rmSync(tmp, { recursive: true });
console.log(`${count} phrases, ${provider.messages.size} messages and ${count - provider.messages.size} help texts, source ${commit}`);
console.log(problems.length ? problems.join('\n') : 'every phrase was found in the source and renders');
