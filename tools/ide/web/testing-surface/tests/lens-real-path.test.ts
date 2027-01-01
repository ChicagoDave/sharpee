/**
 * lens-real-path.test.ts — the examinable lens's tier, folded from a REAL
 * `sharpee test --tree --json` run of a real story (rule 13a — nothing
 * stubbed; ADR-408 D8).
 *
 * The story is the test story `test-stories/scullery` (OB-54 to OB-61), read
 * and never written; the run uses the Testing tab's exact arguments. What is
 * asserted: every `lens-finding` line decodes and folds to a row; the one
 * `lens-summary` folds into the section's reported state; the whetstone's
 * row carries the passage span and declaration span the section's card
 * needs; and the run's exit stays the tree's (D7).
 *
 * Owner context: tools/ide — the testing play surface's web bundle.
 */
import { cpSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { applyFixPost, lensCardRequest, lensDescriptionRequest, lensFixOffer, lensStatusOf, lensWriteRowsOf, openSourcePost } from '../src/lens';
import { beginRun, createRunState, finishRun, foldRunLine } from '../src/run';
import { spawnCli } from './spawn-cli';

const testsDir = fileURLToPath(new URL('.', import.meta.url));
const repoRoot = resolve(testsDir, '../../../../..');
const devkitCli = join(repoRoot, 'packages/devkit/dist/cli.js');
const storyDir = join(repoRoot, 'test-stories/scullery');
const storyFile = join(storyDir, 'scullery.story');

const available = existsSync(devkitCli) && existsSync(storyFile);

describe.skipIf(!available)('the lens tier from a real run of the scullery test story', () => {
  it('folds every lens-finding and the summary, and the whetstone row carries the spans its card needs', async () => {
    const run = await spawnCli(
      [devkitCli, 'test', storyFile, '--tree', '--capture-output', '--capture-world', '--json'],
      storyDir,
    );
    expect(run.error).toBeUndefined();

    const state = createRunState();
    beginRun(state);
    const lines = run.stdout.split('\n').filter((line) => line.trim() !== '');
    for (const line of lines) foldRunLine(state, line);
    finishRun(state, run.status === 0);

    const findingLines = lines.filter((line) => line.includes('"type":"lens-finding"'));
    // Re-recorded 2026-11-28 (thing-answers-both-numbers Phase 4): 20 → 16, as
    // jar, crock, whetstones and cheeses now resolve (scullery's OB-56, OB-58).
    // Re-recorded 2026-11-29 (ide-stable Phase 4): 16 → 18, as the mouse and
    // the onions (OB-65 to OB-67) bring two Singular/plural findings.
    expect(findingLines).toHaveLength(18);
    expect(state.lensFindings).toHaveLength(18);

    const status = lensStatusOf(state);
    expect(status.kind).toBe('reported');
    if (status.kind !== 'reported') return;
    expect(status.summary).toMatchObject({ seed: 42, maxSeconds: 30, phrasesExecuted: 48 });
    expect(status.summary.reach).toMatchObject({ roomsReached: 2, roomsDeclared: 2, stoppedBy: 'every-route' });
    expect(state.lensAbsence).toBeUndefined();

    const whetstone = state.lensFindings.find((row) => row.phrase === 'whetstone' && row.kind === 'resolved-default');
    expect(whetstone).toMatchObject({ targetId: 'whetstone', targetSpan: { line: 34 } });
    expect(whetstone?.sources[0]).toMatchObject({ key: 'scullery.description', span: { line: 18, endLine: 19 } });

    // The card's activation asks for the phrase's range devkit located (ADR-408 D9), and its
    // "Write the description" offer for the whetstone's declaration line (D10). The
    // declaration moved 35 → 34 when its aka joined the create line (ADR-410).
    const request = lensCardRequest(whetstone!);
    expect(request).toEqual({ file: null, line: 19, range: { column: 3, length: 9 } });
    expect(openSourcePost(request!.file, request!.line, request!.range)).toEqual({ file: null, line: 19, column: 3, length: 9 });
    expect(readFileSync(storyFile, 'utf8').split('\n')[18].slice(3 - 1, 3 - 1 + 9)).toBe('whetstone');
    expect(lensDescriptionRequest(whetstone!)).toEqual({ file: null, line: 34 });

    // The section leads with what to write (C-5): the whetstone's No text, then
    // the two Singular/plural findings, each with the edit devkit placed.
    expect(lensWriteRowsOf(state.lensFindings).map((row) => [row.kind, row.phrase])).toEqual([
      ['resolved-default', 'whetstone'],
      ['singular-plural', 'bunch'],
      ['singular-plural', 'mice'],
    ]);
    const mice = state.lensFindings.find((row) => row.phrase === 'mice')!;
    expect(lensFixOffer(mice)).toMatchObject({ label: 'Write `singular of mice`' });
    expect(lensFixOffer(state.lensFindings.find((row) => row.phrase === 'bunch')!)).toMatchObject({ label: 'Add `bunch` to aka' });

    // A lens never gates (ADR-408 D7): findings are present and the exit is the tree's.
    expect(run.status).toBe(0);
  }, 120_000);

  it('applying a Singular/plural card\'s edit and running again clears its finding (ADR-409 AC-12)', async () => {
    const first = await spawnCli([devkitCli, 'test', storyFile, '--tree', '--json'], storyDir);
    const before = createRunState();
    beginRun(before);
    for (const line of first.stdout.split('\n').filter((l) => l.trim() !== '')) foldRunLine(before, line);
    finishRun(before, first.status === 0);
    const offers = before.lensFindings.flatMap((row) => {
      const offer = lensFixOffer(row);
      return offer === null ? [] : [applyFixPost(offer.fix)];
    });
    expect(offers.map((fix) => fix.label).sort()).toEqual(['Add `bunch` to aka', 'Write `singular of mice`']);

    // A copy of the story, never the test story itself (ADR-395), with each
    // card's edit applied as a host applies a compose fix: 1-based line and
    // column, end exclusive, last edit first so earlier spans stay put.
    const copy = mkdtempSync(join(tmpdir(), 'scullery-ac12-'));
    cpSync(storyDir, copy, { recursive: true });
    const copied = join(copy, 'scullery.story');
    const lines = readFileSync(copied, 'utf8').split('\n');
    const edits = offers.flatMap((fix) => fix.edits).sort((a, b) => b.span.line - a.span.line || b.span.column - a.span.column);
    for (const edit of edits) {
      expect(edit.span.line).toBe(edit.span.endLine);
      const text = lines[edit.span.line - 1];
      lines[edit.span.line - 1] = text.slice(0, edit.span.column - 1) + edit.text + text.slice(edit.span.endColumn - 1);
    }
    writeFileSync(copied, lines.join('\n'));
    expect(lines[45 - 1]).toBe('  a thing, singular of mice');
    expect(lines[50 - 1]).toBe('create some onions aka bunches, bunch');

    const second = await spawnCli([devkitCli, 'test', copied, '--tree', '--json'], copy);
    const after = createRunState();
    beginRun(after);
    for (const line of second.stdout.split('\n').filter((l) => l.trim() !== '')) foldRunLine(after, line);
    finishRun(after, second.status === 0);
    expect(lensStatusOf(after).kind).toBe('reported');
    expect(after.lensFindings.filter((row) => row.kind === 'singular-plural')).toEqual([]);
    expect(lensWriteRowsOf(after.lensFindings).map((row) => row.phrase)).toEqual(['whetstone']);
  }, 240_000);
});
