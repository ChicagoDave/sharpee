/**
 * run-snapshot.test.ts — the one run, as the Testing page hands it to the
 * Test run log (ADR-411 D3, D4; AC-4).
 *
 * Derived from the Behavior Statement: the log draws from the snapshot what
 * the page holds in its state (the round trip); a second run replaces the
 * first; a cleared run empties the log and the strip together; the strip
 * shows no verdict until a run is made; the snapshot drops what the log does
 * not draw; gestures and snapshots that are not what they claim are refused.
 * Runs are folded from real wire literals through the real `foldRunLine`.
 *
 * Owner context: tools/ide — the testing play surface's web bundle.
 */
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import { emptyTreeDocument, type TreeCard, type TreeDocument } from '@sharpee/branch-tester/tree-document';
import { TreeSessionModel } from '../src/model';
import {
  beginRun, createRunState, finishRun, firstFailureOutput, firstFailureText, foldRunLine, resetRun, runHeadlineOf,
  runRowVisitTarget, type RunColumnRow, type RunColumnState,
} from '../src/run';
import {
  RunSnapshotOutbox, emptyRunLogSnapshot, readRunLogGesture, readRunLogSnapshot, runLogSnapshotOf, runStateOfSnapshot,
  type RunLogFailures, type RunLogLine, type RunLogSnapshot,
} from '../src/run-snapshot';
import { failureHeaderOf } from '../src/failures';
import { captureBaseline } from '../src/staleness';

const card = (id: string, command: string, extra: Partial<TreeCard> = {}): TreeCard => ({
  id, type: 'turn', command, assertions: { contains: [`did ${command}`] }, ...extra,
});

/** A main line of three turns with a two-card branch off the second. */
function document(): TreeDocument {
  return {
    ...emptyTreeDocument('teststory', 42, 'main'),
    cards: [
      { id: 'c-open', type: 'opening' },
      card('c1', 'look'),
      card('c2', 'north', { branches: [{ id: 'side', cards: [card('s1', 'east'), card('s2', 'west')] }] }),
      card('c3', 'south'),
    ],
  };
}

function loaded(): TreeSessionModel {
  const model = new TreeSessionModel('teststory', 42);
  model.load(document());
  return model;
}

/** The tree's lines as the page hands them to the snapshot. */
function linesOf(model: TreeSessionModel): RunLogLine[] {
  return model.lineIds().map((id) => ({
    id,
    label: model.labelOf(id),
    pending: model.isPending(id),
    turns: model.ownCommandsOf(id).length,
  }));
}

const NO_FAILURES: RunLogFailures = { count: 'no failures', canStep: false, only: false, query: '' };

const wire = (event: Record<string, unknown>): string =>
  JSON.stringify({ schemaVersion: 2, seq: 1, elapsedMs: 1, ...event });

/** A refusal's cause as the wire carries it (`CommandCause`): every field, or the guard drops the whole event. */
const CAUSE = {
  kind: 'placed-nowhere', entity: 'cellar-door', name: 'cellar door', word: 'south',
  says: 'The cellar door is placed nowhere.', fix: 'Give it a place, or change the command.',
};

/** A run where the main line fails on its third command and the branch passes, with one derived failure. */
const FAILING_RUN = [
  wire({ type: 'transcript-start', file: 'main', index: 0, label: 'main line' }),
  wire({ type: 'command-result', file: 'main', line: 0, input: 'look', passed: true, expectedFailure: false, skipped: false, actualOutput: 'You look.', cardId: 'c1' }),
  wire({ type: 'command-result', file: 'main', line: 0, input: 'north', passed: true, expectedFailure: false, skipped: false, actualOutput: 'You go north.', cardId: 'c2' }),
  wire({
    type: 'command-result', file: 'main', line: 0, input: 'south', passed: false, expectedFailure: false, skipped: false, turn: 3,
    failure: 'Output does not contain "did south"', actualOutput: 'You cannot\n\ngo that way.', cardId: 'c3',
    cause: CAUSE,
  }),
  wire({ type: 'transcript-end', file: 'main', status: 'failed', passed: 2, failed: 1, expectedFailures: 0, skipped: 0, duration: 5 }),
  wire({ type: 'transcript-start', file: 'side', index: 1, label: 'north · east' }),
  wire({ type: 'command-result', file: 'side', line: 0, input: 'east', passed: true, expectedFailure: false, skipped: false, actualOutput: 'East.', cardId: 's1' }),
  wire({ type: 'transcript-end', file: 'side', status: 'passed', passed: 1, failed: 0, expectedFailures: 0, skipped: 0, duration: 5 }),
  wire({ type: 'derived-branch', label: 'door · when opened', span: { line: 9, column: 1, endLine: 9, endColumn: 4 }, status: 'failed', failure: 'the door stayed shut' }),
  wire({
    type: 'derived-summary',
    branches: { declared: 2, exercised: 1, passed: 0, failed: 1, gaps: [] },
    endings: { declared: 1, reached: 0, unreached: [], unnamed: [] },
    rooms: { declared: 3, entered: 2, unentered: [] },
  }),
  wire({ type: 'run-end', totalPassed: 3, totalFailed: 1, totalExpectedFailures: 0, totalSkipped: 0, totalErrors: 0, totalUnreached: 0, totalDuration: 9, exitCode: 1 }),
];

/** A run where both lines pass and nothing else is reported. */
const PASSING_RUN = [
  wire({ type: 'transcript-start', file: 'main', index: 0, label: 'main line' }),
  wire({ type: 'command-result', file: 'main', line: 0, input: 'look', passed: true, expectedFailure: false, skipped: false }),
  wire({ type: 'transcript-end', file: 'main', status: 'passed', passed: 3, failed: 0, expectedFailures: 0, skipped: 0, duration: 5 }),
  wire({ type: 'transcript-start', file: 'side', index: 1, label: 'north · east' }),
  wire({ type: 'command-result', file: 'side', line: 0, input: 'east', passed: true, expectedFailure: false, skipped: false }),
  wire({ type: 'transcript-end', file: 'side', status: 'passed', passed: 1, failed: 0, expectedFailures: 0, skipped: 0, duration: 5 }),
  wire({ type: 'run-end', totalPassed: 4, totalFailed: 0, totalExpectedFailures: 0, totalSkipped: 0, totalErrors: 0, totalUnreached: 0, totalDuration: 9, exitCode: 0 }),
];

function run(state: RunColumnState, model: TreeSessionModel, lines: string[], ok: boolean): void {
  beginRun(state);
  state.baseline = captureBaseline(model, 'build-1');
  for (const raw of lines) foldRunLine(state, raw);
  finishRun(state, ok);
}

/** The snapshot as the log receives it: through JSON text, the way the host passes it. */
function throughTheHost(snapshot: RunLogSnapshot): RunLogSnapshot {
  const read = readRunLogSnapshot(JSON.stringify(snapshot));
  if (read === undefined) throw new Error('the snapshot did not read back');
  return read;
}

/** What one row of the log draws: its mark's status, its title, its failure line, `got:`, the cause, and where a click goes. */
function drawnRow(row: RunColumnRow) {
  if (row.kind === 'unrun') return { lineId: row.lineId, label: row.label, status: 'unrun', why: row.why };
  const result = row.result;
  const at = result.firstFailure?.command;
  return {
    lineId: row.lineId,
    label: row.label,
    status: result.status,
    stale: result.stale === true,
    why: result.firstFailure !== undefined ? firstFailureText(result.firstFailure) : undefined,
    more: result.moreFailures,
    got: firstFailureOutput(result),
    cause: at !== undefined ? result.commands[at]?.cause : undefined,
    visit: runRowVisitTarget(row),
  };
}

describe('the snapshot round trip — the log draws what the page holds', () => {
  it('rows, verdict, `got:` and cause read the same from the snapshot as from the page\'s state', () => {
    const model = loaded();
    const state = createRunState();
    run(state, model, FAILING_RUN, false);
    const lines = linesOf(model);

    const received = throughTheHost(runLogSnapshotOf(state, lines, model.hasOpening, NO_FAILURES));
    const page = runHeadlineOf(state, lines);
    const log = runHeadlineOf(runStateOfSnapshot(received), received.lines);

    expect(log.rows.map(drawnRow)).toEqual(page.rows.map(drawnRow));
    expect(log.verdict).toEqual(page.verdict);
    expect(received.verdict).toEqual(page.verdict);
    // Not vacuous: the failing row really carries each of these.
    const failing = log.rows.map(drawnRow).find((row) => row.lineId === 'main');
    expect(failing).toMatchObject({
      status: 'failed',
      why: 'turn 3 — Output does not contain "did south"',
      got: 'You cannot go that way.',
      cause: CAUSE,
      visit: { lineId: 'main', cardId: 'c3' },
    });
    expect(page.verdict.text).toBe('✗ 1 of 2 lines fails');
  });

  it('the derived rows, their summary, the tally and the lens absence arrive unchanged', () => {
    const model = loaded();
    const state = createRunState();
    run(state, model, FAILING_RUN, false);

    const received = runStateOfSnapshot(throughTheHost(runLogSnapshotOf(state, linesOf(model), true, NO_FAILURES)));

    expect(received.derived).toEqual(state.derived);
    expect(received.derived).toHaveLength(1);
    expect(received.derivedSummary).toEqual(state.derivedSummary);
    expect(received.tally).toEqual(state.tally);
    expect(received.lensAbsence).toEqual(state.lensAbsence);
    expect(received.claims).toEqual(state.claims);
  });

  it('a recorded scullery run reads the same from the snapshot as from the page\'s state', () => {
    const fixture = fileURLToPath(new URL('./fixtures/scullery-run-without-lens.ndjson', import.meta.url));
    const state = createRunState();
    beginRun(state);
    for (const raw of readFileSync(fixture, 'utf8').split('\n')) foldRunLine(state, raw);
    finishRun(state, true);
    const lines: RunLogLine[] = [{ id: 'sclmain1', label: 'main line', pending: false, turns: 1 }];

    const received = throughTheHost(runLogSnapshotOf(state, lines, true, NO_FAILURES));
    const page = runHeadlineOf(state, lines);
    const log = runHeadlineOf(runStateOfSnapshot(received), received.lines);

    expect(log.rows.map(drawnRow)).toEqual(page.rows.map(drawnRow));
    expect(log.verdict).toEqual(page.verdict);
    expect(page.verdict.text).toBe('✓ The 1 line passes');
    expect(runStateOfSnapshot(received).derivedSummary).toEqual(state.derivedSummary);
  });

  it('a run in flight reads as in flight, its unreported lines as running', () => {
    const model = loaded();
    const state = createRunState();
    beginRun(state);
    for (const raw of FAILING_RUN.slice(0, 5)) foldRunLine(state, raw);

    const received = throughTheHost(runLogSnapshotOf(state, linesOf(model), true, NO_FAILURES));
    const log = runHeadlineOf(runStateOfSnapshot(received), received.lines);

    expect(received.strip).toEqual({ verdict: 'running…', tone: 'none', inFlight: true });
    expect(log.rows.map(drawnRow).find((row) => row.lineId === 'side')).toMatchObject({ status: 'unrun', why: 'running…' });
  });
});

describe('what the snapshot leaves out', () => {
  it('keeps only the command a line\'s first failure names, re-indexed, and none for a passing line', () => {
    const model = loaded();
    const state = createRunState();
    run(state, model, FAILING_RUN, false);
    expect(state.results.get('main')?.commands).toHaveLength(3);

    const snapshot = runLogSnapshotOf(state, linesOf(model), true, NO_FAILURES);
    const results = new Map(snapshot.run.results);

    expect(results.get('main')?.commands.map((command) => command.input)).toEqual(['south']);
    expect(results.get('main')?.firstFailure?.command).toBe(0);
    expect(results.get('side')?.commands).toEqual([]);
  });

  it('carries no baseline, and leaves the page\'s own state as it was', () => {
    const model = loaded();
    const state = createRunState();
    run(state, model, FAILING_RUN, false);

    const text = JSON.stringify(runLogSnapshotOf(state, linesOf(model), true, NO_FAILURES));

    expect(text).not.toContain('fingerprints');
    expect(runStateOfSnapshot(JSON.parse(text) as RunLogSnapshot).baseline).toBeUndefined();
    expect(state.baseline?.build).toBe('build-1');
    expect(state.results.get('main')?.commands).toHaveLength(3);
    expect(state.results.get('main')?.firstFailure?.command).toBe(2);
  });
});

describe('one run at a time', () => {
  it('a second run replaces the first: nothing of the failing run is in the passing run\'s snapshot', () => {
    const model = loaded();
    const state = createRunState();
    const lines = linesOf(model);
    run(state, model, FAILING_RUN, false);
    const first = runLogSnapshotOf(state, lines, true, NO_FAILURES);

    run(state, model, PASSING_RUN, true);
    const second = throughTheHost(runLogSnapshotOf(state, lines, true, NO_FAILURES));

    expect(first.verdict.text).toBe('✗ 1 of 2 lines fails');
    expect(first.run.derived).toHaveLength(1);
    expect(second.verdict.text).toBe('✓ All 2 lines pass');
    expect(second.strip).toEqual({ verdict: '✓ All 2 lines pass', tone: 'pass', inFlight: false });
    expect(second.run.derived).toEqual([]);
    expect(second.run.derivedSummary).toBeUndefined();
    expect(second.run.results.map(([lineId, result]) => [lineId, result.status])).toEqual([['main', 'passed'], ['side', 'passed']]);
    expect(JSON.stringify(second)).not.toContain('did south');
  });

  it('a cleared run empties the log and the strip together', () => {
    const model = loaded();
    const state = createRunState();
    const lines = linesOf(model);
    run(state, model, FAILING_RUN, false);
    expect(runLogSnapshotOf(state, lines, true, NO_FAILURES).strip.verdict).toBe('✗ 1 of 2 lines fails');

    resetRun(state);
    const cleared = throughTheHost(runLogSnapshotOf(state, lines, true, NO_FAILURES));

    expect(cleared.strip).toEqual({ verdict: '', tone: 'none', inFlight: false });
    expect(cleared.verdict.text).toBe('not run yet');
    expect(cleared.run.results).toEqual([]);
    expect(cleared.run.derived).toEqual([]);
    expect(cleared.run.tally).toBeUndefined();
    // The tree's lines are still the tree's: only the run went.
    expect(cleared.lines).toEqual(lines);
  });
});

describe('the strip', () => {
  it('shows no verdict before a run is made', () => {
    const model = loaded();
    const snapshot = runLogSnapshotOf(createRunState(), linesOf(model), true, NO_FAILURES);

    expect(snapshot.strip).toEqual({ verdict: '', tone: 'none', inFlight: false });
    expect(snapshot.verdict.text).toBe('not run yet');
  });

  it('uses the verdict\'s own words and tone once a run has reported', () => {
    const model = loaded();
    const state = createRunState();
    run(state, model, FAILING_RUN, false);

    const snapshot = runLogSnapshotOf(state, linesOf(model), true, NO_FAILURES);

    expect(snapshot.strip.verdict).toBe(snapshot.verdict.text);
    expect(snapshot.strip.tone).toBe('fail');
  });

  it('the empty snapshot is a tree with no tests and no verdict', () => {
    const empty = emptyRunLogSnapshot();

    expect(empty.hasOpening).toBe(false);
    expect(empty.lines).toEqual([]);
    expect(empty.verdict.text).toBe('no tests yet');
    expect(empty.strip.verdict).toBe('');
  });
});

describe('the failure header', () => {
  it('carries the count, the switch and the derived row the walk stands on', () => {
    const model = loaded();
    const state = createRunState();
    run(state, model, FAILING_RUN, false);
    const failures: RunLogFailures = { count: '2 failing', canStep: true, only: true, query: 'door', derivedStop: 0 };

    const received = throughTheHost(runLogSnapshotOf(state, linesOf(model), true, failures));

    expect(received.failures).toEqual(failures);
  });
});

describe('failureHeaderOf — where the walk stands, as the log is told', () => {
  function failingRun(): RunColumnState {
    const state = createRunState();
    run(state, loaded(), FAILING_RUN, false);
    return state;
  }

  it('counts the derived failure and the failing card, and names no row before a walk starts', () => {
    const header = failureHeaderOf(failingRun(), { index: undefined, only: false, query: '' });

    expect(header).toEqual({ count: '2 failing', canStep: true, only: false, query: '' });
  });

  it('a walk standing on the derived failure names its row in the run\'s derived rows', () => {
    // Derived failures are walked first (ADR-357 D10), so stop 0 is the derived one.
    const header = failureHeaderOf(failingRun(), { index: 0, only: false, query: '' });

    expect(header.derivedStop).toBe(0);
  });

  it('a walk standing on a card names no row: the card is shown in the Tests tab', () => {
    const header = failureHeaderOf(failingRun(), { index: 1, only: false, query: '' });

    expect(header.derivedStop).toBeUndefined();
    expect(header.count).toBe('2 failing');
  });

  it('the filter narrows the count, and the same index then stands on what is left', () => {
    const header = failureHeaderOf(failingRun(), { index: 0, only: true, query: 'did south' });

    // Only the card's failure mentions the text, so stop 0 is now that card.
    expect(header).toEqual({ count: '1 failing', canStep: true, only: true, query: 'did south' });
  });

  it('a run with nothing failing has nowhere to step', () => {
    const state = createRunState();
    run(state, loaded(), PASSING_RUN, true);

    expect(failureHeaderOf(state, { index: undefined, only: false, query: '' }))
      .toEqual({ count: 'no failures', canStep: false, only: false, query: '' });
  });

  it('the header a walk produces is the one the log receives', () => {
    const model = loaded();
    const state = failingRun();
    const header = failureHeaderOf(state, { index: 0, only: false, query: '' });

    const received = throughTheHost(runLogSnapshotOf(state, linesOf(model), true, header));

    expect(received.failures.derivedStop).toBe(0);
    // The row the log marks is that index in the derived rows it was handed.
    expect(received.run.derived[received.failures.derivedStop as number].label).toBe('door · when opened');
  });
});

describe('RunSnapshotOutbox — one post per task, none for an unchanged run', () => {
  /** An outbox whose deferred work runs when the test says the task has ended. */
  function outbox(snapshot: () => RunLogSnapshot) {
    const sent: string[] = [];
    const deferred: Array<() => void> = [];
    const box = new RunSnapshotOutbox(snapshot, (text) => sent.push(text), (work) => deferred.push(work));
    const endTask = (): void => { for (const work of deferred.splice(0)) work(); };
    return { box, sent, deferred, endTask };
  }

  it('sends nothing until the task ends, then one snapshot for any number of asks', () => {
    const { box, sent, deferred, endTask } = outbox(() => emptyRunLogSnapshot());

    box.request();
    box.request();
    box.request();
    expect(sent).toEqual([]);
    expect(deferred).toHaveLength(1);

    endTask();
    expect(sent).toHaveLength(1);
    expect(readRunLogSnapshot(sent[0])).toEqual(emptyRunLogSnapshot());
  });

  it('sends the run as it stands when the task ends, not when it was asked for', () => {
    const model = loaded();
    const state = createRunState();
    const { box, sent, endTask } = outbox(() => runLogSnapshotOf(state, linesOf(model), true, NO_FAILURES));

    box.request();
    run(state, model, PASSING_RUN, true);   // the batch's lines fold after the first ask
    endTask();

    expect(readRunLogSnapshot(sent[0])?.verdict.text).toBe('✓ All 2 lines pass');
  });

  it('does not send an unchanged run twice, and sends again once it changes', () => {
    const model = loaded();
    const state = createRunState();
    const { box, sent, endTask } = outbox(() => runLogSnapshotOf(state, linesOf(model), true, NO_FAILURES));

    box.request();
    endTask();
    box.request();
    endTask();
    expect(sent).toHaveLength(1);

    run(state, model, FAILING_RUN, false);
    box.request();
    endTask();
    expect(sent).toHaveLength(2);
    expect(readRunLogSnapshot(sent[1])?.verdict.text).toBe('✗ 1 of 2 lines fails');
  });

  it('can be asked again after a task that sent nothing', () => {
    const { box, sent, deferred, endTask } = outbox(() => emptyRunLogSnapshot());
    box.request();
    endTask();
    box.request();   // unchanged: queued, then dropped
    endTask();

    box.request();
    expect(deferred).toHaveLength(1);
    expect(sent).toHaveLength(1);
  });
});

describe('readRunLogSnapshot', () => {
  it('refuses text that is not a snapshot this build reads', () => {
    const good = JSON.stringify(emptyRunLogSnapshot());
    expect(readRunLogSnapshot(good)).toBeDefined();

    expect(readRunLogSnapshot('not json')).toBeUndefined();
    expect(readRunLogSnapshot('null')).toBeUndefined();
    expect(readRunLogSnapshot('[]')).toBeUndefined();
    expect(readRunLogSnapshot(JSON.stringify({ ...emptyRunLogSnapshot(), version: 2 }))).toBeUndefined();
    expect(readRunLogSnapshot(JSON.stringify({ ...emptyRunLogSnapshot(), run: undefined }))).toBeUndefined();
    expect(readRunLogSnapshot(JSON.stringify({ ...emptyRunLogSnapshot(), lines: 'main' }))).toBeUndefined();
    expect(readRunLogSnapshot(JSON.stringify({ ...emptyRunLogSnapshot(), strip: {} }))).toBeUndefined();
  });
});

describe('readRunLogGesture', () => {
  it('reads a visit by line id, with the card id when there is one', () => {
    expect(readRunLogGesture('{"visit":{"lineId":"side","cardId":"s1"}}')).toEqual({ visit: { lineId: 'side', cardId: 's1' } });
    expect(readRunLogGesture('{"visit":{"lineId":"main"}}')).toEqual({ visit: { lineId: 'main' } });
  });

  it('reads a step, the switch and the filter text', () => {
    expect(readRunLogGesture('{"step":1}')).toEqual({ step: 1 });
    expect(readRunLogGesture('{"step":-1}')).toEqual({ step: -1 });
    expect(readRunLogGesture('{"failuresOnly":true}')).toEqual({ failuresOnly: true });
    expect(readRunLogGesture('{"failureFilter":"door"}')).toEqual({ failureFilter: 'door' });
  });

  it('refuses anything else', () => {
    expect(readRunLogGesture('not json')).toBeUndefined();
    expect(readRunLogGesture('{"visit":{"label":"main line"}}')).toBeUndefined();
    expect(readRunLogGesture('{"visit":"main"}')).toBeUndefined();
    expect(readRunLogGesture('{"step":2}')).toBeUndefined();
    expect(readRunLogGesture('{"failuresOnly":"yes"}')).toBeUndefined();
    expect(readRunLogGesture('{"run":true}')).toBeUndefined();
    expect(readRunLogGesture('"step"')).toBeUndefined();
  });
});
