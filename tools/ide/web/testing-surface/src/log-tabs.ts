/**
 * log-tabs.ts — the Test run log's tabs: Lines, Claims, Derived rules,
 *   Coverage, Lens.
 *
 * Purpose: the log's categories are tabs, not sections that fold (David,
 *   2026-12-08, reading the 3.0.0 package: "Claims and Derived Rules need tabs
 *   in Test Run", then "as do all the categories in Test Run"). This is their
 *   model: which tabs a run has, in what order, what each one's title carries,
 *   and which is showing. `run-log.ts` draws what this module answers.
 *
 * A tab's title carries the counts its section header used to: the claims'
 *   ratio, the derived rules' pass, fail, error and skipped counts, coverage's
 *   endings and rooms, the lens's summary. Lines carries none, as its header
 *   carried none.
 *
 * Invariants:
 *   - Lines is always the first tab of a run. Every other tab is present only
 *     when its category has something to show, in the fixed order above.
 *   - Exactly one tab is selected, and it is one of the tabs present.
 *
 * Public interface: LogTabId, LogTabCount, LogTab, LOG_TAB_ORDER, logTabsOf,
 *   selectedLogTab, walkTabAfter.
 * Owner context: tools/ide — the testing play surface's web bundle.
 */

import { claimsCountsOf, claimsHeaderText } from './claims';
import { groupDerivedRows } from './derived';
import { lensHeaderSummary, lensStatusOf, lensWriteRowsOf } from './lens';
import type { RunColumnRow, RunColumnState } from './run';

/** One of the log's tabs. */
export type LogTabId = 'lines' | 'claims' | 'derived' | 'coverage' | 'lens';

/** One count in a tab's title, with the class that colours it. */
export interface LogTabCount {
  text: string;
  className: string;
}

/** One tab as the strip draws it. */
export interface LogTab {
  id: LogTabId;
  title: string;
  /** The counts beside the title; empty for a tab that carries none. */
  counts: LogTabCount[];
  /** True when the category holds a failure, which makes it the tab a run opens on. */
  holdsFailure: boolean;
}

/** Every tab, in strip order. */
export const LOG_TAB_ORDER: readonly LogTabId[] = ['lines', 'claims', 'derived', 'coverage', 'lens'];

const TITLES: Record<LogTabId, string> = {
  lines: 'Lines',
  claims: 'Claims',
  derived: 'Derived rules',
  coverage: 'Coverage',
  lens: 'Lens',
};

/**
 * The tabs a run has, in strip order.
 *
 * @param run the run-column state the log is drawing
 * @param rows the run's line rows, as `runRowsOf` answered them
 * @returns Lines, then each category that has something to show; a count with
 *   no text is left out
 */
export function logTabsOf(run: RunColumnState, rows: readonly RunColumnRow[]): LogTab[] {
  const tabs: LogTab[] = [];
  const add = (id: LogTabId, counts: Array<[text: string, className: string]>, holdsFailure: boolean): void => {
    tabs.push({
      id,
      title: TITLES[id],
      counts: counts.filter(([text]) => text.length > 0).map(([text, className]) => ({ text, className })),
      holdsFailure,
    });
  };

  add('lines', [], rows.some((row) => row.kind === 'result' && (row.result.status === 'failed' || row.result.status === 'error')));

  // The claims tier (ADR-365 D6, ADR-367 D6), only when the manifest named a
  // fragment. Verdicts never gate (D9): an unproven claim is not a failure,
  // but a lock that did not hold is.
  if (run.claims.length > 0 || run.claimsSummary !== undefined) {
    const countClass = { held: 'ts-count-pass', unproven: 'ts-count-skip' } as const;
    const header = claimsHeaderText(run.claimsSummary, run.claims).replace(/^claims:\s*/, '');
    const broken = run.claims.some((claim) => (claim.locks ?? []).some((lock) => lock.outcome !== 'held'));
    add('claims',
      run.claimsSummary !== undefined
        ? [[header, run.claims.every((claim) => claim.verdict === 'held') ? 'ts-count-pass' : 'ts-count-skip']]
        : claimsCountsOf(run.claimsSummary, run.claims).map((entry): [string, string] => [entry.text, countClass[entry.verdict]]),
      broken);
  }

  // The derived tier (ADR-356). It reads the story, so only a build change
  // makes its results stale (ADR-357 D11): said in the title.
  if (run.derived.length > 0 || run.derivedSummary !== undefined) {
    const groups = groupDerivedRows(run.derived);
    const counts: Array<[string, string]> = [];
    if (groups.passed > 0) counts.push([`${groups.passed} pass`, 'ts-count-pass']);
    if (groups.failed > 0) counts.push([`${groups.failed} fail`, 'ts-count-fail']);
    if (groups.errors > 0) counts.push([`${groups.errors} error${groups.errors === 1 ? '' : 's'}`, 'ts-count-fail']);
    if (groups.skipped > 0) counts.push([`${groups.skipped} skipped`, 'ts-count-skip']);
    if (run.derivedStale === true) counts.push(['story rebuilt since — unverified', 'ts-count-skip']);
    add('derived', counts, groups.failed + groups.errors > 0);
  }

  if (run.derivedSummary !== undefined) {
    const summary = run.derivedSummary;
    const parts: string[] = [];
    if (summary.endings.declared > 0) parts.push(`endings ${summary.endings.reached}/${summary.endings.declared}`);
    if (summary.rooms.declared > 0) parts.push(`rooms ${summary.rooms.entered}/${summary.rooms.declared}`);
    if (run.derivedStale === true) parts.push('story rebuilt since — unverified');
    add('coverage', [[parts.join(' · '), 'ts-count-skip']], false);
  }

  // The examinable lens (ADR-408 D1, D8). It never gates (D7), so it never
  // holds a failure; its summary says what to write.
  const lens = lensStatusOf(run);
  if (lens.kind === 'refused' || lens.kind === 'reported' || lens.kind === 'absent') {
    const toWrite = lens.kind === 'reported' && lensWriteRowsOf(run.lensFindings).length > 0;
    add('lens', [[lensHeaderSummary(lens, run.lensFindings), toWrite ? 'ts-count-warn' : 'ts-count-skip']], false);
  }

  return tabs;
}

/**
 * The tab the failure walk asks for. A derived-rules failure has no card to
 * show, so when next or previous lands on one the Derived rules tab comes
 * forward for it; when the walk moves on to a line's failure, or ends, the
 * log goes back to the tab the author picked. While the walk stands where it
 * stood, what it asked for is unchanged: that is what lets a click on another
 * tab stand (the click clears it) until the walk moves again.
 *
 * @param previousStop the derived row the walk stood on at the last snapshot, if any
 * @param stop the derived row it stands on now, if any
 * @param asked what the walk was asking for before this snapshot
 * @returns `derived` when the walk has just landed on a derived row;
 *   undefined when it has just left one; `asked` when it has not moved
 */
export function walkTabAfter(
  previousStop: number | undefined,
  stop: number | undefined,
  asked: LogTabId | undefined,
): LogTabId | undefined {
  if (stop === previousStop) return asked;
  return stop === undefined ? undefined : 'derived';
}

/**
 * The tab that is showing: the one the author picked while it is still
 * present; else the first that holds a failure; else the first tab. A caller
 * with a failure walk passes `walkTabAfter(...) ?? the author's pick`.
 *
 * @param tabs the tabs present, from `logTabsOf`
 * @param choice the tab asked for (by the walk, else by the author), if any
 * @returns the selected tab's id
 * @throws when `tabs` is empty: a log with no tabs has nothing to select
 */
export function selectedLogTab(tabs: readonly LogTab[], choice: LogTabId | undefined): LogTabId {
  if (tabs.length === 0) throw new Error('selectedLogTab: the log has no tabs');
  if (choice !== undefined && tabs.some((tab) => tab.id === choice)) return choice;
  return (tabs.find((tab) => tab.holdsFailure) ?? tabs[0]).id;
}
