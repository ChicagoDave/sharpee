/**
 * page.cjs: writes the page David rules from, out of census.json's data.
 * Public interface: writePage(census, file).
 * Owner context: docs/work/language-tab/census (ADR-422 Phase 1; not shipped).
 */
const fs = require('fs');
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const code = (s) => `<code>${esc(s)}</code>`;
const list = (items) => `<ul>${items.map((i) => `<li>${i}</li>`).join('')}</ul>`;
const table = (head, rows) => `<div class="wide"><table><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const more = (title, body) => `<details><summary>${title}</summary>${body}</details>`;
const PRINTED = { played: 'printed in a story', tested: 'reached in package tests', possible: 'not reached; the code names it', dropped: 'never: replaced before it prints', 'no place found': 'no code found that prints it' };

function writePage(c, file) {
  const m = c.messages;
  const never = m.filter((x) => /^(no place found|dropped)$/.test(x.printed));
  const newNames = m.filter((x) => !x.hadName && !/^(no place found|dropped)$/.test(x.printed));
  const silent = (x) => /^(no place found|dropped)$/.test(x.printed);
  const alike = new Map();
  for (const x of m) if (!silent(x)) alike.set(x.text, [...(alike.get(x.text) ?? []), x.name]);
  const once = added => added.filter(({ x }) => x.played + x.tested < 3).length;
  const required = m.flatMap((x) => x.variables.filter((v) => v.required).map((v) => ({ x, v })));
  const added = m.flatMap((x) => x.variables.filter((v) => v.from === 'engine').map((v) => ({ x, v })));
  const out = new Map();
  for (const x of m) for (const o of x.outside) out.set(o.why, (out.get(o.why) ?? new Set()).add(o.name));
  const missing = m.flatMap((x) => x.variables.filter((v) => v.from === 'text' && v.given && ['dropping-dropped-on', 'drinking-empty-now'].includes(x.name) && /^0 of /.test(v.given)).map((v) => [code(x.name), esc(x.text), code(`{${v.name}}`)]));
  const articles = m.filter((x) => x.plain.length && /^(played|tested|possible)$/.test(x.printed));
  const broken = c.blocks.filter((b) => b.breaks.length);
  const change = c.calls.filter((x) => x.sort === 'change');
  const byVariable = new Map();
  for (const { x, v } of added) byVariable.set(v.name, [...(byVariable.get(v.name) ?? []), x.name]);
  const item = (id, title, question, proposal, body) => `<section id="${id}"><h2>${id}. ${title}</h2><p class="ask">${question}</p><div class="prop"><b>Proposed</b>${proposal}</div>${body}</section>`;

  const sections = [
    item('R-1', 'Which variables an override must use', 'ADR-422 D11 marks every variable required or not required. Are these rules right?',
      `<p>Not required, unless one of these rules fits. That makes ${required.length} variables required out of ${m.reduce((n, x) => n + x.variables.length, 0)}.</p>${list(c.reasons.map((r, i) => `${esc(r)} <span class="soft">(${required.filter(({ v }) => v.rule === i).length})</span>`))}
       <p>Everything else, such as <code>{the item}</code> in a reply to TAKE LAMP, can be left out, because the player just named it. A message that never prints has no required variable. When in doubt a variable is marked required: loosening a mark later breaks nothing, and tightening one can stop a story compiling.</p>`,
      `<p>Tried on the ${c.blocks.length} overrides in the test stories, the stories, every book edition and the website: ${broken.length === 0 ? 'none would stop compiling.' : `${broken.length} would stop compiling.`}</p>${broken.length ? table(['Where', 'Override', 'Why'], broken.map((b) => [code(b.at), code(b.alias), esc(b.breaks.join('; '))])) : ''}`
      + c.reasons.map((r, i) => more(esc(r), table(['Message', 'Required', 'Text'], required.filter(({ v }) => v.rule === i).map(({ x, v }) => [code(x.name), code(`{${v.name}}`), esc(x.text)])))).join('')),
    item('R-2', `Names for ${newNames.length} messages that have none`, 'Each name becomes a word of Chord. Is this the right rule?',
      `<p>A word for the family, then the message's own words, joined by hyphens.</p>${table(['Family', 'Names begin', 'Example'], [
        ['An action heard and not seen, speech and other sounds', code('sound-'), 'sound.heard.if.action.taking.full'], ['A character passing something on', code('propagation-'), 'character.propagation.witnessed.neutral'],
        ['What a character does by itself', code('npc-'), 'npc.guard.blocks'], ['A command that is not understood', code('parser-'), 'core.entity_not_found'], ['Out of sight, reach or hand', code('scope-'), 'scope.not_visible'],
        ['Saving, restoring, undoing', `${code('save-')} ${code('restore-')} ${code('undo-')}`, 'platform.save_completed'], ['The rest', 'no family word', 'if.platform.prompt.ended'],
      ].map(([a, b, id]) => [a, b, code(m.find((x) => x.id === id).name)]))}`,
      more('Every name', table(['Name', 'Id today', 'Text'], newNames.map((x) => [code(x.name), code(x.id), esc(x.text)])))),
    item('R-3', 'Messages that never print', 'An override of one of these would do nothing. What should happen to them?',
      `<p>The ${never.filter((x) => !x.hadName).length} below that have no name get none. The ${never.filter((x) => x.hadName).length} action messages keep the names they already have, and the Language tab says at each one that Sharpee does not print it, and lists any phrase that does print and has the same words. Deleting their texts is a separate decision, in issue 1049, and not part of this plan.</p><p>Six of the parser's sentences below are more exact than the ones that print: the parser asks for "I don't know the verb …" and the player reads "I don't understand that command." Leaving them unnamed accepts that for now. Printing them would change what every story says, so it is kept apart, in the same issue.</p>`,
      `<p>For each message no run reached, the code was searched for its id, its key and the ids that are built from parts. For ${never.length} of the ${m.length} nothing was found. A search can miss a place, so read these as "no code found". A TypeScript story can still print any of them by id.</p>
       ${table(['Id', 'Text', 'What was found'], never.filter((x) => !x.hadName).map((x) => [code(x.id), esc(x.text), x.dropped ? `The parser names it; ${code(x.dropped)} drops the name and a <code>core.*</code> message prints instead` : 'Named nowhere']))}
       ${more(`The ${never.filter((x) => x.hadName).length} action messages`, table(['Name', 'Text', 'Same words, and prints'], never.filter((x) => x.hadName).map((x) => [code(x.name), esc(x.text), (alike.get(x.text) ?? []).map(code).join(' ')])))}`),
    item('R-4', 'Values the engine gives that no text uses', 'Should an override be able to use these? <code>{You} {take} {the item}.</code> already works for <code>taking-taken</code>, whose own text is only "Taken."',
      `<p>Yes in principle, all not required, but each one goes in only after the code that gives it has been read and gives it on every path. The recording is not proof: ${once(added)} of these ${added.length} were seen in one or two prints. Also, when an override cannot be printed, the package's own text prints instead of a blank turn, and the log says why.</p><p>The list below holds ${added.length} candidates in ${new Set(added.map(({ x }) => x.name)).size} messages. Left out are ids, the engine's own bookkeeping, yes-or-no values, facts about the turn and not the message, and any value that was missing in even one of the prints recorded.</p>`,
      more('Those proposed in', table(['Variable', 'Messages'], [...byVariable].sort((a, b) => b[1].length - a[1].length).map(([n, names]) => [code(`{${n}}`), names.map(code).join(' ')])))
      + more('Those left out, and why', table(['Why', 'Names'], [...out].map(([why, names]) => [esc(why), [...names].map(code).join(' ')])))
      + `<p>Recorded for ${m.filter((x) => x.played + x.tested).length} messages. For the other ${m.filter((x) => !(x.played + x.tested)).length} nothing was recorded, so their contract holds only what their own text uses, and can be widened later without breaking an override.</p>`),
    item('R-5', 'Package designs the ADR leaves open', 'Eleven points. Three of them, f, j and k, correct the ADR.', '<p>Each point below gives its own proposal.</p>', `<dl>
      <dt>a. Where Chord Ava reads the overrides and their places</dt><dd>Beside the errors in the check's output, so they are there when the story does not compile. This differs from ADR-415 D4, where you chose the compiled story for phrase uses and accepted that they are known only after a clean check. ADR-422 D4 lets an author mend a broken override in the tab, and that cannot work after a clean check only.</dd>
      <dt>b. What <code>sharpee overrides --json</code> prints</dt><dd><pre>{ "schemaVersion": 1, "contract": "broken",
  "overrides": [ { "name": "taking-taken", "locale": "en-US",
    "file": "en-us-lang.chord", "line": 3, "contract": "broken",
    "breaks": [ { "code": "unknown-variable", "variable": "itme",
      "start": { "line": 4, "column": 14 }, "end": { "line": 4, "column": 24 },
      "offer": "{the item}", "message": "…" } ],
    "warnings": [] } ] }</pre><p><code>contract</code> is "kept" or "broken", for the story and for each override.</p></dd>
      <dt>c. Where the contract lives</dt><dd>The variables a text uses, and their kinds where the form shows them, are worked out from the text. The hand-written table in the English package, <code>message-contract.ts</code>, holds the rest: the required marks, the kinds a form does not show, and the engine's values. A test fails when a variable has no mark. <code>repokit aliases</code> reads the table's source with the TypeScript parser, as <code>repokit protocol</code> does, and writes Chord's copy. Reading the built package instead is what broke a site deploy in issue 878.</dd>
      <dt>d. The permanent recording test</dt><dd>It wraps the English package's render methods from outside, as this census did, so no package changes. The test stories run in the package test. Dungeo's chain runs in <code>pnpm test:scripts</code>, which already needs the CLI bundle. The stories and the chain together print only ${m.filter((x) => x.played).length} messages, counting Dungeo's unit transcripts, so the proposal adds the stdlib and story-loader suites to the recording: they reach ${m.filter((x) => x.printed === 'tested').length} more, and they are what found the faults under "Faults found". One stdlib test file cannot run with a recorder, because the recorder loads a package the file means to replace; it is left out of the recording and still runs in the normal suite.</dd>
      <dt>e. Every place that has to look for the override first</dt><dd>${table(['Place', 'What it prints'], change.map((x) => [code(`${x.file.replace('packages/', '')}:${x.line}`), esc(x.note)]))}All of them go through one function, and the test in AC-13 fails when any other file reads a message for the player. The row for <code>revealed.ts</code> is not in the ADR. The two prompts end in a space that the override path removes, so the engine adds the space back after the text.</dd>
      <dt>f. A capital letter in a variable (corrects D11)</dt><dd>The package's own "{Verb} it where?" breaks the rule on capitals, and does not print at all on the override path. The ADR's suggestion, <code>{capitalize verb}</code>, prints "A put it where?". Write it as <code>{capitalize bare verb}</code>, which prints "Put it where?".</dd>
      <dt>g. <code>{quote:…}</code></dt><dd>A form of a text variable. The renderer has it, and D11's table leaves it out.</dd>
      <dt>h. Slots in the recording test</dt><dd>A slot is filled by whatever has something to add, and is often empty. The test does not ask that it was given.</dd>
      <dt>i. The test language package in Chord Ava's tests</dt><dd>The real builder writes its list and previews to a file the tests read, and a check fails when that file is out of date.</dd>
      <dt>j. How a plain text variable is written (corrects D11)</dt><dd>D11 allows <code>{reason}</code> for a text. The renderer takes a bare text for a thing and puts an article before it: "Because an it is stuck." Make <code>{verbatim:reason}</code> and <code>{bare reason}</code> the forms, make a bare <code>{reason}</code> an error that offers them, and write all of the package's own texts the same way, those that never print included. ${articles.length} package texts that can print have one today: ${articles.map((x) => code(x.name)).join(' ')}.</dd>
      <dt>k. Lists</dt><dd>D11 has no kind for a list such as <code>{items}</code>. Add one, <code>list</code>, for items, options, sources, devices, saves, values and the inventory lists. It takes <code>{items}</code>, <code>{bare items}</code>, <code>{verbatim:items}</code> and <code>{verb:is items}</code>, and no article. The engine gives <code>{options}</code> as plain words today and gives a list instead.</dd></dl>`),
    item('R-6', 'Issue 1045', 'Today an override that names one of the story\'s own phrases compiles and prints nothing. Phase 2 makes the compiler refuse it. Close the issue then?', '<p>Yes. Making such overrides work would be a new feature.</p>', ''),
    item('R-7', 'The book', 'ADR-422 says chapter 22 and its appendix change. Your rule of 2026-12-19 says an edition is never updated for a later release.', '<p>Keep the rule: no edition changes, and the website guide carries the new material. The 4.4.0 book stays right for Chord 4.4.0.</p>', ''),
    `<section id="faults"><h2>Faults found</h2><p>These are faults in Sharpee today (issue 1047). Phase 2 mends both before the contract is written, so that it does not record a wrong name. The first was played on the real engine: with the player on a stage, DROP BALL prints an empty turn.</p>${table(['Message', 'Text', 'Never given'], missing)}<p>The bare text variables under R-5 j print a stray article. Dungeo's own walkthrough shows one: "earning you the rank of a Master Adventurer" (issue 1048).</p></section>`,
  ];
  const rows = m.map((x) => ({ n: silent(x) && !x.hadName ? '(no name)' : x.name, i: x.id, t: x.text, p: PRINTED[x.printed], c: x.played + x.tested, k: x.hadName ? 0 : 1, v: x.variables.map((v) => [v.name, v.kind, v.required ? 1 : 0, v.from === 'engine' ? 1 : 0]), o: x.outside.map((o) => o.name) }));
  const data = JSON.stringify(rows).replace(/</g, '\\u003c');
  fs.writeFileSync(file, `<!DOCTYPE html>
<html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1"><title>Language tab: what needs your ruling</title>
<style>
:root{color-scheme:light dark;--bg:#f7f8f8;--panel:#fff;--ink:#1d2426;--soft:#5d6a6d;--line:#d5dcdd;--accent:#0b6670;--mark:#e4f1f2}
@media (prefers-color-scheme:dark){:root{--bg:#15191a;--panel:#1d2324;--ink:#e4eaea;--soft:#9aa8aa;--line:#364042;--accent:#6cc5cf;--mark:#20383b}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:16px/1.5 system-ui,sans-serif}
main{max-width:1000px;margin:0 auto;padding:24px 20px 80px}h1{font-size:26px;margin:0 0 6px}h2{font-size:20px;margin:0 0 6px}
nav{display:flex;flex-wrap:wrap;gap:6px 14px;margin:14px 0 6px}a{color:var(--accent)}p{max-width:74ch;margin:8px 0}.soft{color:var(--soft)}
section{border-top:1px solid var(--line);padding:22px 0 10px;scroll-margin-top:8px}.ask{font-weight:600}.prop{background:var(--mark);border-radius:6px;padding:10px 16px;margin:10px 0}
code{font:13px ui-monospace,Menlo,Consolas,monospace;overflow-wrap:anywhere}pre{background:var(--panel);border:1px solid var(--line);border-radius:6px;padding:10px;overflow:auto;font:13px/1.45 ui-monospace,Menlo,Consolas,monospace}
.wide{overflow-x:auto;margin:8px 0}table{border-collapse:collapse;width:100%;background:var(--panel);font-size:14px}th,td{border:1px solid var(--line);padding:5px 9px;text-align:left;vertical-align:top;overflow-wrap:anywhere}td{white-space:pre-line}
details{margin:8px 0}summary{cursor:pointer;color:var(--accent)}dt{font-weight:600;margin-top:14px}dd{margin:2px 0 0}ul{margin:6px 0;padding-left:22px}
.bar{display:flex;flex-wrap:wrap;gap:8px;margin:10px 0}input,select{font:inherit;color:inherit;background:var(--panel);border:1px solid var(--line);border-radius:4px;padding:6px 9px}input{flex:1 1 240px;min-width:0}:focus-visible{outline:2px solid var(--accent);outline-offset:1px}
.req{font-weight:700}#all td:nth-child(4){min-width:120px}
</style></head><body><main>
<h1>Language tab: what needs your ruling</h1>
<p>Phase 1 of the plan for ADR-422 collected these facts, ${esc(c.made)}. Nothing under <code>packages/</code> has changed. Each item has a proposal. Answer in the chat with "all as proposed", or name the items you want different.</p>
<nav aria-label="Items">${['R-1', 'R-2', 'R-3', 'R-4', 'R-5', 'R-6', 'R-7'].map((i) => `<a href="#${i}">${i}</a>`).join('')}<a href="#faults">Faults found</a><a href="#all">Every message</a></nav>
${sections.join('\n')}
<section id="all"><h2>Every message</h2><p>A variable in bold is proposed as required. One with a plus sign comes from the engine and not from the text.</p>
<div class="bar"><input id="find" type="search" placeholder="Find words, a name or an id" aria-label="Find words, a name or an id"><select id="only" aria-label="Which messages to show"><option value="">All messages</option><option value="req">With a required variable</option><option value="add">With an added variable</option><option value="new">With no name today</option>${Object.values(PRINTED).map((p) => `<option value="${esc(p)}">${esc(p[0].toUpperCase() + p.slice(1))}</option>`).join('')}</select></div>
<p id="count" role="status" class="soft"></p><div class="wide"><table><thead><tr><th scope="col">Name</th><th scope="col">Text</th><th scope="col">Variables</th><th scope="col">Printed</th></tr></thead><tbody id="rows"></tbody></table></div></section>
<section><h2>How it was collected</h2>${list(c.runs.map(esc))}<p>Runs that exit with 1 have failing tests. Dungeo's unit transcripts fail without the recorder too (issue 818). The three failures in the stdlib suite come from the recorder, which loads a package before the test can replace it; that file passes without it.</p></section>
</main><script>
const ROWS=${data};
const $=(i)=>document.getElementById(i);const el=(t,x,c)=>{const n=document.createElement(t);if(x!=null)n.textContent=x;if(c)n.className=c;return n};
function draw(){const q=$('find').value.toLowerCase(),o=$('only').value;const hit=ROWS.filter(r=>(!q||(r.n+' '+r.i+' '+r.t).toLowerCase().includes(q))&&(!o||(o==='req'?r.v.some(v=>v[2]):o==='add'?r.v.some(v=>v[3]):o==='new'?r.k:r.p===o)));
$('count').textContent=hit.length+' of '+ROWS.length+' messages';$('rows').replaceChildren(...hit.map(r=>{const tr=el('tr'),a=el('td'),v=el('td');a.append(el('code',r.n),el('br'),el('span',r.i,'soft'));r.v.forEach((x,i)=>{if(i)v.append(', ');v.append(el('span',(x[3]?'+':'')+x[0]+' ('+x[1]+')',x[2]?'req':''))});tr.append(a,el('td',r.t),v,el('td',r.p+(r.c?' ('+r.c+')':'')));return tr}))}
$('find').addEventListener('input',draw);$('only').addEventListener('change',draw);draw();
</script></body></html>
`);
}
module.exports = { writePage };
