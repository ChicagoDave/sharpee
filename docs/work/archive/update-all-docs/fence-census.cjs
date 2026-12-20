#!/usr/bin/env node
/**
 * fence-census.cjs: compiles every Chord fence in the documents it is given
 * and lists the ones written in a form the language no longer accepts.
 *
 * A fence is a fenced code block tagged `chord`. An untagged block is read as
 * Chord too when its first line starts with `story`, `create` or `define`,
 * which is how the repository README shows its example. A fence that does not
 * open with a `story` header is compiled behind a minimal one, the way the
 * doc suites in packages/story-loader do it.
 *
 * Three kinds of finding count, and the script exits 1 while any remain:
 *   - a removed form: any `parse.removed-*` code;
 *   - a missing or unsafe number on a thing or a door: any
 *     `analysis.singular-plural-*` code;
 *   - a phrase name that is not declared, at one of the places Chord 4.4.0
 *     began checking: a rank's `says`, a hunger band's `says`, or a
 *     channel's `return phrase`.
 *
 * Everything else the compiler says is counted for information only: fences
 * that stop at another parse error, and `analysis.missing-phrase` anywhere
 * else, which is mostly a partial fence that names a phrase it does not show.
 * A fence that shows a removed form on purpose is named in SHOWN_ON_PURPOSE
 * and is listed for information too.
 *
 * One blind spot: a fence that stops at a parse error is not analysed, so a
 * missing number or an undeclared phrase name behind the error is not seen
 * until the fence parses.
 *
 * Line numbers are lines of the document, not of the fence.
 *
 * Usage:
 *   node docs/work/update-all-docs/fence-census.cjs [--summary | --json] [path ...]
 * With no path it reads website/src/app, README.md and docs/work/chord-primer.
 * A folder is read for its .mdx and .md files.
 *
 * Exit codes: 0 no finding, 1 at least one finding, 2 the run could not start
 * (a path that does not exist, or packages/chord not built).
 *
 * Public interface: the command line above. Nothing imports this file.
 * Owner context: docs/work/update-all-docs, the plan that brings the
 * author-facing documents up to Sharpee 5.8.2 and Chord 4.4.0.
 *
 * References:
 *   - ADR-410: removed the `aka` body line and the folded kind.
 *   - ADR-409: every thing and door declares `singular` or `plural`.
 *   - ADR-415: a phrase name at a rank, a band and a channel is checked.
 */
'use strict';

const fs = require('node:fs');
const path = require('node:path');

const REPO_ROOT = path.resolve(__dirname, '..', '..', '..');
const CHORD_ENTRY = path.join(REPO_ROOT, 'packages', 'chord', 'dist', 'index.js');
const DEFAULT_TARGETS = ['website/src/app', 'README.md', 'docs/work/chord-primer'];
const DOCUMENT_EXTENSIONS = ['.mdx', '.md'];

/** The header a fence is compiled behind when it has none of its own. */
const HEADER_LINES = ['story', '  title: Docs', '  authors:', '    T', '  id: docs', '  story-version: 0.0.1', ''];

/** First words that mark an untagged block as Chord. */
const UNTAGGED_CHORD_OPENERS = ['story', 'create ', 'define '];

/**
 * Fences that show a removed form on purpose, as the thing a page explains.
 * An entry allows up to `count` of `code` in that document, and they are
 * listed for information. One more than `count` and all of them are findings.
 */
const SHOWN_ON_PURPOSE = [
  {
    document: 'website/src/app/chord/guide/tooling/migrating-from-removed-constructs/content.mdx',
    code: 'parse.removed-if',
    count: 1,
  },
];

const KIND_REMOVED_FORM = 'removed form';
const KIND_NUMBER = 'number';
const KIND_PHRASE_NAME = 'phrase name';

/** Stops the run with exit code 2 and a reason. */
function cannotStart(reason) {
  console.error(`fence-census: ${reason}`);
  process.exit(2);
}

/**
 * Lists the documents under a target, sorted.
 * @param {string} target a file or folder, absolute
 * @returns {string[]} absolute paths of the documents to read
 */
function documentsUnder(target) {
  const stat = fs.statSync(target);
  if (stat.isFile()) return [target];
  const found = [];
  for (const entry of fs.readdirSync(target, { withFileTypes: true })) {
    if (entry.name.startsWith('.') || entry.name === 'node_modules') continue;
    const full = path.join(target, entry.name);
    if (entry.isDirectory()) found.push(...documentsUnder(full));
    else if (DOCUMENT_EXTENSIONS.includes(path.extname(entry.name))) found.push(full);
  }
  return found.sort();
}

/**
 * Finds the Chord fences in a document.
 * @param {string} text the document
 * @returns {{ number: number, firstLine: number, lines: string[], untagged: boolean }[]}
 *   each fence with its 1-based order in the document, the document line of
 *   its first body line, and its body with the fence's own indentation removed
 */
function chordFencesIn(text) {
  const lines = text.split('\n');
  const fences = [];
  let open = null;
  for (let i = 0; i < lines.length; i++) {
    const trimmed = lines[i].trim();
    if (open === null) {
      if (!trimmed.startsWith('```')) continue;
      const indent = lines[i].slice(0, lines[i].indexOf('```'));
      open = { tag: trimmed.slice(3).trim(), indent, firstLine: i + 2, lines: [] };
    } else if (trimmed === '```') {
      const firstWritten = open.lines.find((line) => line.trim() !== '') ?? '';
      const untagged = open.tag === '' && UNTAGGED_CHORD_OPENERS.some((word) => firstWritten.startsWith(word));
      if (open.tag === 'chord' || untagged) {
        fences.push({ number: fences.length + 1, firstLine: open.firstLine, lines: open.lines, untagged });
      }
      open = null;
    } else {
      open.lines.push(lines[i].startsWith(open.indent) ? lines[i].slice(open.indent.length) : lines[i]);
    }
  }
  return fences;
}

/**
 * Says which kind of finding a diagnostic is, or null when it is counted for
 * information only.
 * @param {{ code: string, severity: string, span: { line: number, column: number } }} diagnostic
 * @param {string[]} sourceLines the compiled source, line by line
 */
function findingKind(diagnostic, sourceLines) {
  if (diagnostic.severity !== 'error') return null;
  if (diagnostic.code.startsWith('parse.removed-')) return KIND_REMOVED_FORM;
  if (diagnostic.code.startsWith('analysis.singular-plural-')) return KIND_NUMBER;
  if (diagnostic.code === 'analysis.missing-phrase') {
    // The span is the phrase name itself, so the words before it on the line
    // say which place names it.
    const line = sourceLines[diagnostic.span.line - 1] ?? '';
    const before = line.slice(0, diagnostic.span.column - 1).trimEnd();
    if (before.endsWith(' says') || before.trim() === 'return phrase') return KIND_PHRASE_NAME;
  }
  return null;
}

/**
 * Compiles one fence and sorts what the compiler says about it.
 * @returns {{ findings: object[], otherParseCodes: string[], otherMissingPhrases: object[] }}
 */
function readFence(compile, fence) {
  const body = fence.lines.join('\n').trimEnd().split('\n');
  const ownHeader = (body[0] ?? '').startsWith('story');
  const sourceLines = ownHeader ? body : [...HEADER_LINES, ...body];
  const headerOffset = ownHeader ? 0 : HEADER_LINES.length;
  const documentLine = (span) => fence.firstLine + span.line - headerOffset - 1;

  let diagnostics;
  try {
    diagnostics = compile(sourceLines.join('\n') + '\n').diagnostics;
  } catch (error) {
    return {
      findings: [],
      otherParseCodes: [`threw: ${error.message.split('\n')[0]}`],
      otherMissingPhrases: [],
    };
  }

  const findings = [];
  const otherParseCodes = [];
  const otherMissingPhrases = [];
  for (const diagnostic of diagnostics) {
    const kind = findingKind(diagnostic, sourceLines);
    const entry = {
      fence: fence.number,
      line: documentLine(diagnostic.span),
      code: diagnostic.code,
      message: diagnostic.message.split('\n')[0],
    };
    if (kind !== null) findings.push({ kind, ...entry });
    else if (diagnostic.severity === 'error' && diagnostic.code.startsWith('parse.')) otherParseCodes.push(diagnostic.code);
    else if (diagnostic.code === 'analysis.missing-phrase') otherMissingPhrases.push(entry);
  }
  return { findings, otherParseCodes, otherMissingPhrases };
}

/** Counts occurrences and distinct documents per key. */
function tally(rows, keyOf) {
  const counts = new Map();
  for (const row of rows) {
    const key = keyOf(row);
    const held = counts.get(key) ?? { count: 0, documents: new Set() };
    held.count += 1;
    held.documents.add(row.document);
    counts.set(key, held);
  }
  return [...counts.entries()].sort((a, b) => b[1].count - a[1].count || a[0].localeCompare(b[0]));
}

function main() {
  const flags = process.argv.slice(2).filter((arg) => arg.startsWith('--'));
  const given = process.argv.slice(2).filter((arg) => !arg.startsWith('--'));
  const unknown = flags.filter((flag) => flag !== '--summary' && flag !== '--json');
  if (unknown.length > 0) cannotStart(`unknown option ${unknown.join(', ')}`);
  if (!fs.existsSync(CHORD_ENTRY)) cannotStart(`${CHORD_ENTRY} is missing; build packages/chord first`);
  const { compile } = require(CHORD_ENTRY);

  const targets = (given.length > 0 ? given : DEFAULT_TARGETS).map((target) =>
    given.length > 0 ? path.resolve(target) : path.join(REPO_ROOT, target),
  );
  for (const target of targets) {
    if (!fs.existsSync(target)) cannotStart(`${target} does not exist`);
  }

  const documents = [...new Set(targets.flatMap(documentsUnder))];
  const findings = [];
  const otherMissingPhrases = [];
  const shownOnPurpose = [];
  const parseStopped = [];
  const perDocument = [];
  let fenceCount = 0;
  let untaggedCount = 0;

  for (const file of documents) {
    const document = path.relative(REPO_ROOT, file);
    const fences = chordFencesIn(fs.readFileSync(file, 'utf8'));
    fenceCount += fences.length;
    untaggedCount += fences.filter((fence) => fence.untagged).length;
    const reads = fences.map((fence) => ({ fence, read: readFence(compile, fence) }));
    const allowed = new Set();
    for (const allowance of SHOWN_ON_PURPOSE.filter((entry) => entry.document === document)) {
      const matching = reads.flatMap(({ read }) => read.findings).filter((finding) => finding.code === allowance.code);
      if (matching.length <= allowance.count) matching.forEach((finding) => allowed.add(finding));
    }
    const own = [];
    for (const { fence, read } of reads) {
      for (const finding of read.findings) {
        if (allowed.has(finding)) shownOnPurpose.push({ document, ...finding });
        else {
          own.push(finding);
          findings.push({ document, ...finding });
        }
      }
      for (const missing of read.otherMissingPhrases) otherMissingPhrases.push({ document, ...missing });
      const parseCodes = [
        ...read.otherParseCodes,
        ...read.findings.filter((finding) => finding.code.startsWith('parse.')).map((finding) => finding.code),
      ];
      if (parseCodes.length > 0) {
        parseStopped.push({
          document,
          fence: fence.number,
          line: fence.firstLine,
          codes: [...new Set(parseCodes)],
          onlyRemovedForms: read.otherParseCodes.length === 0,
        });
      }
    }
    perDocument.push({
      document,
      fences: fences.length,
      untagged: fences.filter((fence) => fence.untagged).map((fence) => fence.firstLine - 1),
      findings: own,
    });
  }

  if (flags.includes('--json')) {
    console.log(JSON.stringify({ documents: perDocument, findings, shownOnPurpose, otherMissingPhrases, parseStopped }, null, 2));
  } else {
    if (!flags.includes('--summary')) {
      for (const { document, findings: own } of perDocument) {
        if (own.length === 0) continue;
        console.log(document);
        for (const finding of own) console.log(`  line ${finding.line}  ${finding.code}  ${finding.message}`);
      }
      console.log('');
    }
    console.log(`Read ${documents.length} documents holding ${fenceCount} Chord fences (${untaggedCount} untagged).`);
    console.log('');
    console.log('Findings:');
    if (findings.length === 0) console.log('  none');
    for (const [code, held] of tally(findings, (finding) => `${finding.kind}: ${finding.code}`)) {
      console.log(`  ${code}: ${held.count} in ${held.documents.size} documents`);
    }
    for (const [kind, held] of tally(findings, (finding) => finding.kind)) {
      console.log(`  all of kind "${kind}": ${held.count} in ${held.documents.size} documents`);
    }
    console.log('');
    console.log('For information, not counted:');
    const onlyRemoved = parseStopped.filter((fence) => fence.onlyRemovedForms).length;
    console.log(`  fences that stop at a parse error: ${parseStopped.length} of ${fenceCount} (${onlyRemoved} by removed forms alone)`);
    const missingDocuments = new Set(otherMissingPhrases.map((missing) => missing.document)).size;
    console.log(`  analysis.missing-phrase at other places: ${otherMissingPhrases.length} in ${missingDocuments} documents`);
    for (const shown of shownOnPurpose) {
      console.log(`  shown on purpose: ${shown.document} line ${shown.line} ${shown.code}`);
    }
  }

  process.exit(findings.length > 0 ? 1 : 0);
}

main();
