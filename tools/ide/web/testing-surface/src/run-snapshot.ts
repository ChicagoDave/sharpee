/**
 * run-snapshot.ts — the one run, as the Testing page hands it to the Test
 * run log (ADR-411 D3, D4).
 *
 * Purpose: a run has one owner, the Testing page: it folds the stream, keeps
 *   the baseline and judges staleness. The Test run log in the report group
 *   is a second web view that folds nothing; it draws what the page last
 *   posted. This module is that post's shape and both of its ends, so the
 *   page and the log share one definition (DEVARCH 8b): the page builds a
 *   snapshot from its folded run (`runLogSnapshotOf`), the log reads it back
 *   (`readRunLogSnapshot`) and rebuilds the state the run-column code draws
 *   from (`runStateOfSnapshot`).
 *
 *   The snapshot carries what the log draws and nothing else. A line's
 *   passing commands are not drawn in the log, so each result keeps only the
 *   command its first failure names; the baseline stays with the page, which
 *   is the only reader that judges staleness.
 *
 *   The other direction is here too: what the author does in the log is a
 *   `RunLogGesture`, posted on the same door, which the host hands to the
 *   Testing page by id (ADR-355 D5 and D7), never by label.
 *
 * Invariant: no DOM and no host types — both pages and the tests import it.
 *
 * Public interface: RunLogSnapshot, RunLogLine, RunLogRun, RunLogFailures,
 *   RunLogStrip, RunLogGesture, runLogSnapshotOf, runStateOfSnapshot,
 *   readRunLogSnapshot, emptyRunLogSnapshot, runLogStripOf, readRunLogGesture,
 *   RunSnapshotOutbox, RUN_LOG_POST, RUN_LOG_GESTURE_POST.
 * Owner context: tools/ide — the testing play surface's web bundle.
 */

import type { ClaimRow, ClaimsSummary } from './claims';
import type { DerivedBranchRow, DerivedSummary } from './derived';
import type { LensAbsence, LensFindingRow, LensSummary } from './lens';
import {
  createRunState, runHeadlineOf, type RunColumnState, type RunVerdict, type RunVisitTarget, type TranscriptRunResult,
} from './run';

/** The key the page posts a snapshot under, on the `testingSurface` door. */
export const RUN_LOG_POST = 'runLog';

/** The key the log posts a gesture under, on the same door. */
export const RUN_LOG_GESTURE_POST = 'logGesture';

/** One line of the tree, as the log's rows need it. */
export interface RunLogLine {
  /** The line's id — the id of the segment it begins with (ADR-355 D5). */
  id: string;
  /** Its derived label: the row's title, never its key. */
  label: string;
  /** Just forked, no turn landed yet. */
  pending: boolean;
  /** How many commands are the line's own — the row's turn count. */
  turns: number;
}

/** The failure header's state: the page owns the walk, the log shows it (ADR-357 D6). */
export interface RunLogFailures {
  /** `no failures`, `3 failing`, `3 failing, 1 edited since run`. */
  count: string;
  /** Whether next and previous have anywhere to go. */
  canStep: boolean;
  /** The switch is on: Lines is narrowed and the filter field shows. */
  only: boolean;
  query: string;
  /** The derived row the walk stands on, as an index into the run's derived rows; absent while it stands on a card or nowhere. */
  derivedStop?: number;
}

/** What the report group's strip shows: the page's own words, so the strip and the log cannot differ. */
export interface RunLogStrip {
  /** The verdict's text; empty until a run is made (ADR-411 D13). */
  verdict: string;
  tone: RunVerdict['tone'];
  /** A run is in flight: the strip's button reads "Running…" and is off. */
  inFlight: boolean;
}

/** The folded run, reduced to what the log draws, in a shape JSON carries. */
export interface RunLogRun {
  inFlight: boolean;
  /** Results by line id, in run order; each keeps only its first failure's command. */
  results: Array<[lineId: string, result: TranscriptRunResult]>;
  tally?: RunColumnState['tally'];
  note?: string;
  derived: DerivedBranchRow[];
  derivedSummary?: DerivedSummary;
  claims: ClaimRow[];
  claimsSummary?: ClaimsSummary;
  lensFindings: LensFindingRow[];
  lensSummary?: LensSummary;
  lensAbsence?: LensAbsence;
  derivedStale?: boolean;
}

/** One run as the log draws it. */
export interface RunLogSnapshot {
  version: 1;
  /** Whether the tree has an opening: without one and with nothing run, there are no tests yet. */
  hasOpening: boolean;
  /** The tree's lines in model order (the main line only once it has its opening). */
  lines: RunLogLine[];
  run: RunLogRun;
  failures: RunLogFailures;
  /** The verdict over this run and these lines (`runHeadlineOf`). */
  verdict: RunVerdict;
  strip: RunLogStrip;
}

/**
 * What the author did in the log. Each names what it wants by id or by value;
 * the Testing page, which owns the run and the failure walk, acts on it.
 */
export type RunLogGesture =
  /** A row was clicked: show that line, on its failing card when the wire named one. */
  | { visit: RunVisitTarget }
  /** Next (`1`) or previous (`-1`) failure. */
  | { step: 1 | -1 }
  /** The "failures only" switch moved. */
  | { failuresOnly: boolean }
  /** The text in the switch's filter field changed. */
  | { failureFilter: string };

/**
 * A line's result as the log draws it: its verdict and its failure, with the
 * one command the first failure names (for `got:` and the cause) re-indexed
 * to 0. Passing commands are dropped — the cards show those.
 */
function logResultOf(result: TranscriptRunResult): TranscriptRunResult {
  const failure = result.firstFailure;
  const command = failure?.command !== undefined ? result.commands[failure.command] : undefined;
  return {
    ...result,
    commands: command !== undefined ? [command] : [],
    ...(failure !== undefined
      ? { firstFailure: { ...failure, ...(command !== undefined ? { command: 0 } : {}) } }
      : {}),
  };
}

/** What the strip shows for a run: nothing until one is made, then the verdict's own text. */
export function runLogStripOf(run: Pick<RunColumnState, 'inFlight' | 'results'>, verdict: RunVerdict): RunLogStrip {
  const made = run.inFlight || run.results.size > 0;
  return { verdict: made ? verdict.text : '', tone: made ? verdict.tone : 'none', inFlight: run.inFlight };
}

/**
 * The snapshot of a folded run.
 *
 * @param run the page's run state
 * @param lines the tree's lines, the main line only once it has its opening
 * @param hasOpening whether the tree has an opening
 * @param failures the failure header's state
 * @returns what the log draws; a pure function of its arguments, so the same
 *   run always posts the same snapshot
 */
export function runLogSnapshotOf(
  run: RunColumnState,
  lines: readonly RunLogLine[],
  hasOpening: boolean,
  failures: RunLogFailures,
): RunLogSnapshot {
  const { verdict } = runHeadlineOf(run, lines);
  return {
    version: 1,
    hasOpening,
    lines: lines.map((line) => ({ ...line })),
    run: {
      inFlight: run.inFlight,
      results: [...run.results].map(([lineId, result]) => [lineId, logResultOf(result)]),
      ...(run.tally !== undefined ? { tally: run.tally } : {}),
      ...(run.note !== undefined ? { note: run.note } : {}),
      derived: run.derived,
      ...(run.derivedSummary !== undefined ? { derivedSummary: run.derivedSummary } : {}),
      claims: run.claims,
      ...(run.claimsSummary !== undefined ? { claimsSummary: run.claimsSummary } : {}),
      lensFindings: run.lensFindings,
      ...(run.lensSummary !== undefined ? { lensSummary: run.lensSummary } : {}),
      ...(run.lensAbsence !== undefined ? { lensAbsence: run.lensAbsence } : {}),
      ...(run.derivedStale === true ? { derivedStale: true } : {}),
    },
    failures: { ...failures },
    verdict,
    strip: runLogStripOf(run, verdict),
  };
}

/** The snapshot of a tree with no lines and nothing run: what the log shows before the page posts. */
export function emptyRunLogSnapshot(): RunLogSnapshot {
  return runLogSnapshotOf(createRunState(), [], false, { count: 'no failures', canStep: false, only: false, query: '' });
}

/**
 * The run state the run-column code draws from, rebuilt from a snapshot. It
 * has no baseline, labels or mid-stream commands: the log judges nothing and
 * folds nothing.
 */
export function runStateOfSnapshot(snapshot: RunLogSnapshot): RunColumnState {
  const run = snapshot.run;
  return {
    ...createRunState(),
    inFlight: run.inFlight,
    results: new Map(run.results),
    ...(run.tally !== undefined ? { tally: run.tally } : {}),
    ...(run.note !== undefined ? { note: run.note } : {}),
    derived: run.derived,
    ...(run.derivedSummary !== undefined ? { derivedSummary: run.derivedSummary } : {}),
    claims: run.claims,
    ...(run.claimsSummary !== undefined ? { claimsSummary: run.claimsSummary } : {}),
    lensFindings: run.lensFindings,
    ...(run.lensSummary !== undefined ? { lensSummary: run.lensSummary } : {}),
    ...(run.lensAbsence !== undefined ? { lensAbsence: run.lensAbsence } : {}),
    ...(run.derivedStale === true ? { derivedStale: true } : {}),
  };
}

/**
 * Reads a snapshot from the text the host passed through.
 *
 * @param text the snapshot as JSON
 * @returns the snapshot, or undefined when the text is not one this build
 *   reads (not JSON, another version, a missing part) — the log then keeps
 *   what it was showing
 */
export function readRunLogSnapshot(text: string): RunLogSnapshot | undefined {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return undefined;
  }
  if (typeof value !== 'object' || value === null) return undefined;
  const snapshot = value as Partial<RunLogSnapshot>;
  if (snapshot.version !== 1) return undefined;
  if (typeof snapshot.hasOpening !== 'boolean' || !Array.isArray(snapshot.lines)) return undefined;
  const run = snapshot.run;
  if (typeof run !== 'object' || run === null) return undefined;
  if (typeof run.inFlight !== 'boolean' || !Array.isArray(run.results)) return undefined;
  if (!Array.isArray(run.derived) || !Array.isArray(run.claims) || !Array.isArray(run.lensFindings)) return undefined;
  if (typeof snapshot.failures !== 'object' || snapshot.failures === null) return undefined;
  if (typeof snapshot.verdict?.text !== 'string' || typeof snapshot.strip?.verdict !== 'string') return undefined;
  return snapshot as RunLogSnapshot;
}

/**
 * Posts the run's snapshots for the Test run log: at most one per task
 * however many times it is asked in that task, and never one equal to the
 * last it sent. The host relays a run's lines in batches and each line of a
 * batch folds in the same task, so asking once per fold would send a batch's
 * worth of snapshots where the last one says everything.
 */
export class RunSnapshotOutbox {
  /** The snapshot last sent, as text. */
  private sent: string | undefined;
  /** A send is already queued for the end of this task. */
  private queued = false;

  /**
   * @param snapshot reads the run as it stands when the send happens, not when it was asked for
   * @param send posts one snapshot, as JSON text
   * @param defer runs work at the end of the current task; the page's is `queueMicrotask`
   */
  constructor(
    private readonly snapshot: () => RunLogSnapshot,
    private readonly send: (text: string) => void,
    private readonly defer: (work: () => void) => void,
  ) {}

  /** Asks for the run to be posted. Any number of asks in one task make one send, and an unchanged run makes none. */
  request(): void {
    if (this.queued) return;
    this.queued = true;
    this.defer(() => {
      this.queued = false;
      const text = JSON.stringify(this.snapshot());
      if (text === this.sent) return;
      this.sent = text;
      this.send(text);
    });
  }
}

/**
 * Reads a gesture from the text the host passed through.
 *
 * @param text the gesture as JSON
 * @returns the gesture, or undefined for anything that is not one of the four
 */
export function readRunLogGesture(text: string): RunLogGesture | undefined {
  let value: unknown;
  try {
    value = JSON.parse(text);
  } catch {
    return undefined;
  }
  if (typeof value !== 'object' || value === null) return undefined;
  const gesture = value as Record<string, unknown>;
  if (typeof gesture.visit === 'object' && gesture.visit !== null) {
    const visit = gesture.visit as Record<string, unknown>;
    if (typeof visit.lineId !== 'string') return undefined;
    return { visit: { lineId: visit.lineId, ...(typeof visit.cardId === 'string' ? { cardId: visit.cardId } : {}) } };
  }
  if (gesture.step === 1 || gesture.step === -1) return { step: gesture.step };
  if (typeof gesture.failuresOnly === 'boolean') return { failuresOnly: gesture.failuresOnly };
  if (typeof gesture.failureFilter === 'string') return { failureFilter: gesture.failureFilter };
  return undefined;
}
