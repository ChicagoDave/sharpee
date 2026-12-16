// compile-census.cjs — the census of new compile errors for the chord-brackets
// plan (ADR-414 D2, D3).
//
// Compiles every `.story` file git knows or would add under the folders given
// (a `.chord` file is a fragment and is compiled through the story that
// imports it) with the built Chord compiler, and lists every diagnostic this
// work added: an unregistered bracket in prose, and the `define browser
// classes` block's own refusals. Read-only.
//
// The eight copies under test-stories/signwriter/seeded/ are written to be
// refused, one error each: they are what shows this census finds an error
// when there is one. Every other hit is a story this work broke.
//
// Usage: node compile-census.cjs <repo-root> [folder ...]
//        (default folders: stories branch-stories test-stories)
const path = require('node:path');
const fs = require('node:fs');
const { execFileSync } = require('node:child_process');

const ROOT = process.argv[2];
if (!ROOT) throw new Error('usage: node compile-census.cjs <repo-root> [folder ...]');
const folders = process.argv.length > 3 ? process.argv.slice(3) : ['stories', 'branch-stories', 'test-stories'];

const { compile } = require(path.join(ROOT, 'packages/chord/dist/index.js'));

/** The codes this work added to the compiler. */
const NEW_CODE = /^(analysis\.bracket-unregistered|analysis\.browser-class|analysis\.browser-classes|parse\.browser-classes)/;

// Tracked files and new files not yet added (ignored files left out), so a
// story written in this work is compiled before its first commit.
const tracked = execFileSync('git', ['-C', ROOT, 'ls-files', '--cached', '--others', '--exclude-standard', '--', ...folders], { encoding: 'utf8', maxBuffer: 64 * 1024 * 1024 })
  .split('\n')
  .filter((file) => file.endsWith('.story'));

const hits = [];
let failedToRead = 0;
for (const file of tracked) {
  let source;
  try {
    source = fs.readFileSync(path.join(ROOT, file), 'utf8');
  } catch {
    failedToRead++;
    continue;
  }
  const dir = path.dirname(path.join(ROOT, file));
  const importResolver = (name) => {
    try {
      return fs.readFileSync(path.join(dir, name), 'utf8');
    } catch {
      return null;
    }
  };
  const result = compile(source, { importResolver });
  for (const d of result.diagnostics) {
    if (NEW_CODE.test(d.code)) hits.push({ file, line: d.span.line, inFile: d.span.file ?? null, code: d.code, message: d.message });
  }
}

const byFile = {};
for (const hit of hits) byFile[hit.file] = (byFile[hit.file] ?? 0) + 1;

// The census must find what it exists to find. Each copy under
// test-stories/signwriter/seeded/ is written to be refused with one error;
// when those copies are among the files compiled, each must show exactly one
// hit, or this run is not reading the compiler (a stale build, say) and its
// "no new errors" would mean nothing.
const seeded = tracked.filter((file) => file.includes('test-stories/signwriter/seeded/'));
const unseen = seeded.filter((file) => byFile[file] !== 1);
if (unseen.length > 0) {
  console.error(`compile-census: expected exactly one new error in each seeded copy; not so for: ${unseen.join(', ')}`);
  process.exitCode = 1;
}
const seededSet = new Set(seeded);
console.log(
  JSON.stringify(
    {
      folders,
      storiesCompiled: tracked.length - failedToRead,
      failedToRead,
      seededCopies: seeded.length,
      newDiagnostics: hits.length,
      // The hits that are not the seeded copies' own: a story this work broke.
      outsideSeeded: hits.filter((hit) => !seededSet.has(hit.file)),
      filesWithNewDiagnostics: byFile,
      hits,
    },
    null,
    1,
  ),
);
