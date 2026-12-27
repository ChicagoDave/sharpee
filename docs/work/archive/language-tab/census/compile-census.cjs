/**
 * compile-census.cjs: compiles every story under test-stories/, stories/ and
 * branch-stories/ with the message contract in force, and lists every
 * diagnostic the contract gives (ADR-395's rule for a plan that adds an error).
 *
 *   node docs/work/language-tab/census/compile-census.cjs
 *
 * test-stories/typesetter/seeded is left out: overrides in it break their
 * contracts on purpose, for the Language tab's tests.
 *
 * Exit 1 when the contract gives an error. Reads the built compiler.
 * Owner context: docs/work/language-tab/census (ADR-422 Phase 2; not shipped).
 */
const fs = require('fs'), path = require('path');
const repo = path.resolve(__dirname, '../../../..');
const { compile } = require(path.join(repo, 'packages/chord/dist/index.js'));
const stories = [];
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (full.endsWith(path.join('typesetter', 'seeded'))) continue;
    if (entry.isDirectory()) { if (!/^(node_modules|dist|_archive)$/.test(entry.name)) walk(full); }
    else if (entry.name.endsWith('.story')) stories.push(full);
  }
}
for (const root of ['test-stories', 'stories', 'branch-stories']) walk(path.join(repo, root));
let overrides = 0, errors = 0;
for (const file of stories) {
  const folder = path.dirname(file);
  const importResolver = (name) => { const at = path.resolve(folder, name); return fs.existsSync(at) ? fs.readFileSync(at, 'utf8') : null; };
  const { diagnostics, ir } = compile(fs.readFileSync(file, 'utf8'), { importResolver });
  for (const table of Object.values(ir?.messageOverrides?.locales ?? {})) overrides += Object.keys(table).length;
  for (const d of diagnostics) {
    if (!/^analysis\.message-/.test(d.code)) continue;
    if (d.severity === 'error') errors++;
    console.log(`${d.severity} ${path.relative(repo, file)}:${d.span.line} [${d.code}] ${d.message}`);
  }
}
console.log(`stories compiled: ${stories.length}, overrides in them: ${overrides}, contract errors: ${errors}`);
process.exit(errors > 0 ? 1 : 0);
