/**
 * build-review.cjs: the review page for issue 1049, the messages the English
 * package registers and Sharpee does not print.
 *
 * Usage, from the repository root, with the platform built:
 *   node docs/work/never-printed-messages/build-review.cjs
 *     Writes review.html from `sharpee messages --json` and outcomes.json, and
 *     prints the count of each outcome. Stops when a message on the list has no
 *     outcome or two, when outcomes.json names a message that is not on the
 *     list, or when a line it cites does not exist.
 *   node docs/work/never-printed-messages/build-review.cjs --check-deleted
 *     Prints every place that still names a message marked for deletion, by its
 *     id, its alias or its key, and exits 1 when there is one. It reads only
 *     outcomes.json and the tree, so it works after the messages are gone.
 *
 * Owner context: docs/work/never-printed-messages (issue 1049).
 */
'use strict';
const { execFileSync } = require('node:child_process');
const { existsSync, readFileSync, writeFileSync } = require('node:fs');
const { join, resolve } = require('node:path');

const ROOT = resolve(__dirname, '..', '..', '..');
const OUTCOMES = ['connect', 'delete', 'keep'];
const TREES = ['packages', 'tools', 'stories', 'test-stories', 'scripts'];
const TEXT_FILE = /\.(ts|tsx|js|cjs|mjs|cs|story|chord|json|md|mdx|transcript)$/;
const entries = JSON.parse(readFileSync(join(__dirname, 'outcomes.json'), 'utf8'));

function stop(problems) {
  for (const problem of problems) console.error(problem);
  process.exit(1);
}

/** Every tracked text file under the trees, as its lines. */
function readTree() {
  const listed = execFileSync('git', ['ls-files', ...TREES], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
  return listed.split('\n')
    .filter((file) => TEXT_FILE.test(file) && !file.includes('_archive/') && existsSync(join(ROOT, file)))
    .map((file) => ({ file, lines: readFileSync(join(ROOT, file), 'utf8').split('\n') }));
}

/** The files where an action's messages are named by key alone. */
function namesByKey(file, action, key) {
  if (key.startsWith('combat.') && file.startsWith('packages/extensions/basic-combat/')) return true;
  const dashed = action.replace(/_/g, '-');
  if (file === `packages/lang-en-us/src/actions/${dashed}.ts`) return true;
  if (!/^packages\/stdlib\/(src|tests)\//.test(file)) return false;
  return [action, dashed].some((name) => [`/${name}/`, `/${name}.`, `/${name}-`].some((part) => file.includes(part)));
}

/** Where each message is named: by id or alias anywhere, and by key in its action's files. */
function findNames() {
  const byName = new Map();
  const places = new Map(entries.map((entry) => [entry.id, []]));
  for (const entry of entries) {
    byName.set(entry.id, entry.id);
    if (entry.alias) byName.set(entry.alias, entry.id);
  }
  const keyed = entries.filter((entry) => entry.id.startsWith('if.action.')).map((entry) => {
    const [action, ...rest] = entry.id.slice('if.action.'.length).split('.');
    const key = rest.join('.');
    return { id: entry.id, action, key, quoted: [`'${key}'`, `"${key}"`, `\`${key}\``] };
  });
  for (const { file, lines } of readTree()) {
    const here = keyed.filter((entry) => namesByKey(file, entry.action, entry.key));
    lines.forEach((line, index) => {
      const found = new Set();
      for (const [word] of line.matchAll(/[A-Za-z][\w.-]*/g)) {
        const id = byName.get(word.replace(/[.-]+$/, ''));
        if (id) found.add(id);
      }
      for (const entry of here) if (entry.quoted.some((text) => line.includes(text))) found.add(entry.id);
      for (const id of found) places.get(id).push(`${file}:${index + 1}`);
    });
  }
  return places;
}

if (process.argv.includes('--check-deleted')) {
  const places = findNames();
  const left = entries.filter((entry) => entry.outcome === 'delete' && places.get(entry.id).length > 0);
  for (const entry of left) console.log(`${entry.id}\n${places.get(entry.id).map((place) => `  ${place}`).join('\n')}`);
  process.exit(left.length > 0 ? 1 : 0);
}

const printed = execFileSync('node', ['packages/devkit/dist/cli.js', 'messages', '--json'], { cwd: ROOT, encoding: 'utf8', maxBuffer: 1 << 26 });
const catalog = JSON.parse(printed.slice(printed.indexOf('{"schemaVersion"'))).messages;
const texts = new Map(catalog.map((message) => [message.id, message]));
const listed = new Set(catalog.filter((message) => message.neverPrints).map((message) => message.id));

const problems = [];
const seen = new Set();
for (const entry of entries) {
  if (seen.has(entry.id)) problems.push(`${entry.id} has two outcomes`);
  seen.add(entry.id);
  if (!listed.has(entry.id)) problems.push(`${entry.id} is not on the list`);
  if (!OUTCOMES.includes(entry.outcome)) problems.push(`${entry.id} has no known outcome: ${entry.outcome}`);
  if (!entry.reason) problems.push(`${entry.id} has no reason`);
  if (entry.printsInstead && !texts.has(entry.printsInstead)) problems.push(`${entry.id} names ${entry.printsInstead}, which is not a message`);
  if (entry.code) {
    const [file, line] = entry.code.split(':');
    const path = join(ROOT, file);
    if (!existsSync(path) || readFileSync(path, 'utf8').split('\n').length < Number(line)) problems.push(`${entry.id} cites ${entry.code}, which does not exist`);
  }
}
for (const id of listed) if (!seen.has(id)) problems.push(`${id} has no outcome`);
if (problems.length > 0) stop(problems);

const places = findNames();
const escape = (text) => String(text).replace(/[&<>"]/g, (mark) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[mark]);
const code = (text) => `<code>${escape(text)}</code>`;
const nameOf = (entry) => entry.alias ?? entry.id;
const instead = (entry) => {
  const message = entry.printsInstead && texts.get(entry.printsInstead);
  return message ? `${escape(message.template)}<br>${code(message.alias ?? message.id)}` : '';
};
const evidence = (entry) => `${entry.code ? `<p>${code(entry.code)}</p>` : ''}<details><summary>Named in ${places.get(entry.id).length} places</summary>${places.get(entry.id).map(code).join('<br>')}</details>`;
const table = (heads, rows) => `<div class="wide"><table><thead><tr>${heads.map((head) => `<th scope="col">${head}</th>`).join('')}</tr></thead><tbody>${rows.map((cells) => `<tr>${cells.map((cell) => `<td>${cell}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const messageCell = (entry) => `${escape(entry.text)}<br>${code(nameOf(entry))}`;

const connect = entries.filter((entry) => entry.outcome === 'connect');
const keep = entries.filter((entry) => entry.outcome === 'keep');
const closeCalls = entries.filter((entry) => entry.closeCall);
const deleted = entries.filter((entry) => entry.outcome === 'delete');
const ruled = (ruling) => entries.filter((entry) => entry.ruling === ruling);
const GROUPS = [
  ['same words', 'The same words as a line that prints'],
  ['shared refusal', 'A shared line prints instead'],
  ['taken first', 'The thing is picked up first, so the refusal is not needed'],
  ['replaced', 'Another line does the job'],
  ['variant', 'Another way to say a line the action prints on purpose'],
  ["the author's to say", "The author's to say"],
  ['not built', 'For something Sharpee does not do'],
  ['half built', 'For something half built'],
  ['never happens', 'For something that cannot happen'],
  ['never chosen', 'The action never chooses it'],
  ['says nothing on purpose', 'The action says nothing here on purpose'],
];
const grouped = new Set([...GROUPS.map(([why]) => why), 'close call', 'ruling R-2', 'ruling R-3', 'ruling R-4']);
const stray = deleted.filter((entry) => !grouped.has(entry.why));
if (stray.length > 0) stop(stray.map((entry) => `${entry.id} has a reason group the page does not show: ${entry.why}`));

const ruling = (id, title, options, pick, rows = '') => `<section id="${id}"><h3>${id}. ${title}</h3><ul>${options.map((option) => `<li>${option}</li>`).join('')}</ul><p class="prop"><b>Proposed:</b> ${pick}</p>${rows}</section>`;
const rulingRows = (id) => `<details><summary>The ${ruled(id).length} messages</summary>${table(['Message', 'What happens now', 'Prints instead', 'Evidence'], ruled(id).map((entry) => [messageCell(entry), escape(entry.reason), instead(entry), evidence(entry)]))}</details>`;

const html = `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Messages Sharpee never prints: what happens to each</title>
<style>
:root{color-scheme:light dark;--bg:#f7f8f8;--panel:#fff;--ink:#1d2426;--soft:#5d6a6d;--line:#d5dcdd;--accent:#0b6670;--mark:#e4f1f2}
@media (prefers-color-scheme:dark){:root{--bg:#15191a;--panel:#1d2324;--ink:#e4eaea;--soft:#9aa8aa;--line:#364042;--accent:#6cc5cf;--mark:#20383b}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,sans-serif}
main{max-width:1100px;margin:0 auto;padding:24px 20px 80px}h1{font-size:26px;margin:0 0 6px}h2{font-size:21px;margin:34px 0 6px;border-top:1px solid var(--line);padding-top:22px}h3{font-size:17px;margin:20px 0 4px}
p,li{max-width:76ch}p{margin:8px 0}a,summary{color:var(--accent)}summary{cursor:pointer}ul{margin:6px 0;padding-left:22px}nav{display:flex;flex-wrap:wrap;gap:6px 16px;margin:14px 0}
.prop{background:var(--mark);border-radius:6px;padding:10px 14px}code{font:12.5px ui-monospace,Menlo,Consolas,monospace;overflow-wrap:anywhere;color:var(--soft)}
.wide{overflow-x:auto;margin:8px 0}table{border-collapse:collapse;width:100%;min-width:760px;background:var(--panel);font-size:14px}th,td{border:1px solid var(--line);padding:6px 9px;text-align:left;vertical-align:top;overflow-wrap:anywhere;white-space:pre-line}td p{margin:0}
input{font:inherit;color:inherit;background:var(--panel);border:1px solid var(--line);border-radius:4px;padding:7px 9px;width:100%;max-width:420px}:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
</style></head><body><main>
<h1>Messages Sharpee never prints: what happens to each</h1>
<p>Issue 1049. The English package has ${entries.length} messages marked as never printed. This page proposes an outcome for each, from reading the code on 2026-12-28. No code has changed.</p>
<p><b>${connect.length} would start to print, ${deleted.length} would be deleted, and ${keep.length} already prints</b> and only comes off the list. Answer in the chat with "all as proposed", or name the items you want different.</p>
<nav aria-label="Parts of this page"><a href="#connect">Would start to print</a><a href="#close">Close calls</a><a href="#rulings">Rulings R-1 to R-6</a><a href="#keep">Already prints</a><a href="#delete">Would be deleted</a></nav>

<h2 id="connect">Would start to print (${connect.length})</h2>
<p>In each of these the code already knows the situation, and prints a more general line or nothing.</p>
${table(['When', 'Now', 'After', 'Why', 'What moves', 'Evidence'], connect.map((entry) => [`${escape(entry.situation)}<br>${code(nameOf(entry))}${entry.ruling ? `<br>Decided by <a href="#${entry.ruling}">${entry.ruling}</a>` : ''}`, escape(entry.now), escape(entry.then), escape(entry.reason), escape(entry.moves), evidence(entry)]))}

<h2 id="close">Close calls (${closeCalls.length})</h2>
<p>Deletion is proposed for these too, but the code does know something about the situation, so you may want one of them printed.</p>
${table(['Message', 'Why delete it', 'What printing it would mean', 'Prints now', 'Evidence'], closeCalls.map((entry) => [messageCell(entry), escape(entry.reason), escape(entry.closeCall), instead(entry), evidence(entry)]))}

<h2 id="rulings">Rulings</h2>
${ruling('R-1', 'What "mitigate every text block" means', ['(a) Each message prints in a situation the code already recognizes, or is deleted, and the list ends empty. A text for a feature that is not built is deleted. If the feature is built later, it brings its own text.', '(b) Another reading, in your words.'], '(a). You approved the plan on this reading on 2026-12-28.')}
${ruling('R-2', 'The six parser sentences the engine drops', ['(a) Print all six.', '(b) Delete all six.', '(c) Print "I don\'t know the verb" and delete the other five.'], '(c). It is the only one that tells the player something the printed line does not. ADR-387 gave these sentences to the English package and left changes of wording to you.', rulingRows('R-2'))}
${ruling('R-3', 'The 26 character messages', ['(a) Delete all 26.', '(b) Delete 25, and build what "You overhear..." needs. That is new behavior and needs its own design discussion.', '(c) Hold all 26 for a design discussion. The list stays until it is settled.'], '(a). Your rulings so far keep these lines the author\'s: ADR-320 and ADR-421 for conversation, and 2026-08-16 for an influence that ends.', rulingRows('R-3'))}
${ruling('R-4', 'The 23 older replies to ASK, TELL and TALK TO', ['(a) Delete them.', '(b) A design discussion about letting mood or disposition choose among them.'], '(a), for the same reason as R-3.', rulingRows('R-4'))}
${ruling('R-5', 'The list itself, once it is empty', ['(a) Remove it, with the mark, filter and export note in Chord Ava\'s Language tab.', '(b) Keep the empty list.'], '(a). The next Chord Ava release then carries the change.')}
${ruling('R-6', 'Writing the rule down', ['(a) A dated note on ADR-422 and a line in the English package\'s instructions: a message no code prints is deleted, not listed.', '(b) A new ADR.', '(c) Neither.'], '(a).')}

<h2 id="keep">Already prints (${keep.length})</h2>
${table(['Message', 'What was found', 'Evidence'], keep.map((entry) => [messageCell(entry), escape(entry.reason), evidence(entry)]))}

<h2 id="delete">Would be deleted</h2>
<p>These are the ${deleted.filter((entry) => !entry.closeCall && !entry.ruling).length} that are not listed above, grouped by reason.</p>
<p><label>Find a message<br><input id="find" type="search" autocomplete="off"></label></p>
${GROUPS.map(([why, title]) => {
  const rows = deleted.filter((entry) => entry.why === why);
  return rows.length === 0 ? '' : `<section class="group"><h3>${title} (${rows.length})</h3>${table(['Action', 'Message', 'Why', 'Prints instead', 'Evidence'], rows.map((entry) => [escape(entry.section), messageCell(entry), escape(entry.reason), instead(entry), evidence(entry)]))}</section>`;
}).join('\n')}
</main><script>
document.getElementById('find').addEventListener('input', (event) => {
  const wanted = event.target.value.trim().toLowerCase();
  for (const group of document.querySelectorAll('.group')) {
    let shown = 0;
    for (const row of group.querySelectorAll('tbody tr')) {
      row.hidden = !row.textContent.toLowerCase().includes(wanted);
      if (!row.hidden) shown += 1;
    }
    group.hidden = shown === 0;
  }
});
</script></body></html>
`;
writeFileSync(join(__dirname, 'review.html'), html);
console.log(`${entries.length} outcomes: ${connect.length} connect, ${deleted.length} delete, ${keep.length} keep`);
console.log(`of the ${deleted.length}: ${closeCalls.length} close calls; rulings R-2 ${ruled('R-2').length}, R-3 ${ruled('R-3').length}, R-4 ${ruled('R-4').length} (R-2 includes one to connect)`);
