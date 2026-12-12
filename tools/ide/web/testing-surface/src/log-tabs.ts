/**
 * log-tabs.ts — the Test run log's tabs: Lines, Claims, Story rules,
 *   Coverage, Writing.
 *
 * Purpose: the log's categories are tabs, not sections that fold (David,
 *   2026-12-08, reading the 3.0.0 package: "Claims and Derived Rules need tabs
 *   in Test Run", then "as do all the categories in Test Run"). This is their
 *   model: which tabs a run has, in what order, what each one says about
 *   itself, and which is showing. `run-log.ts` draws what this module answers.
 *
 * A tab is a cell: its title, and under it its state, a number and a word
 *   ("2 pass", "4 of 4 held", "rooms 3/4", "3 to write"). Every category's
 *   state is therefore on screen without a click (David, 2026-12-12, after a
 *   second opinion on the panel: "build it"). The state is short by rule: a
 *   cell is a fifth of the panel's width, and the titles that carried their
 *   whole counts wrapped to a row each (David, 2026-12-11: "The test run
 *   categories are still listed vertically and I asked for tabs"). The fuller
 *   counts are the cell's tooltip.
 *
 * Lines is always there and always first, so a failing line has a fixed
 *   place. Its pane lists only the lines that need explaining (`failureRowsOf`):
 *   the Tests tab's own Lines tab lists every line with its verdict (David,
 *   2026-12-12: "I'm not sure we need Lines in the top and bottom - maybe just
 *   the top?").
 *
 * Two titles are an author's words, not the platform's: the derived tier is
 *   "Story rules" and the examinable lens is "Writing".
 *
 * Invariants:
 *   - Lines is always the first tab of a run. Every other tab is present only
 *     when its category has something to show, in the fixed order above.
 *   - Exactly one tab is selected, and it is one of the tabs present.
 *
 * Public interface: LogTabId, LogTabCount, LogTab, LOG_TAB_ORDER,
 *   failureRowsOf, logTabsOf, selectedLogTab, walkTabAfter.
 * Owner context: tools/ide — the testing play surface's web bundle.
 */

import { claimsCountsOf, claimsHeaderText } from './claims';
import { groupDerivedRows } from './derived';
import { lensHeaderSummary, lensStatusOf, lensWriteRowsOf } from './lens';
import type { RunColumnRow, RunColumnState } from './run';

/** One of the log's tabs. */
export type LogTabId = 'lines' | 'claims' | 'derived' | 'coverage' | 'lens';

/** A short text with the class that colours it. */
export interface LogTabCount {
  text: string;
  className: string;
}

/** One tab as the strip draws it. */
export interface LogTab {
  id: LogTabId;
  title: string;
  /** What the cell says under its title: a number and a word. Its text is empty when the category has nothing to count yet. */
  state: LogTabCount;
  /** The fuller counts, shown as the cell's tooltip; empty for a tab that has none. */
  counts: LogTabCount[];
  /** True when the category holds a failure, which makes it the tab a run opens on. */
  holdsFailure: boolean;
}

/** Every tab, in strip order. */
export const LOG_TAB_ORDER: readonly LogTabId[] = ['lines', 'claims', 'derived', 'coverage', 'lens'];

const TITLES: Record<LogTabId, string> = {
  lines: 'Lines',
  claims: 'Claims',
  derived: 'Story rules',
  coverage: 'Coverage',
  lens: 'Writing',
};

const PASS = 'ts-count-pass';
const FAIL = 'ts-count-fail';
const WARN = 'ts-count-warn';
/** Something worth reading that is neither a failure nor a pass: coverage that is short. */
const INFO = 'ts-count-info';
const QUIET = 'ts-count-skip';

/** What the Writing cell says when the lens ran and found nothing to write. "nothing" read as if the check had not run. */
const NO_SUGGESTIONS = 'no suggestions';

/** True for a line the run failed on or could not run at all. */
const failed = (row: RunColumnRow): boolean =>
  row.kind === 'result' && (row.result.status === 'failed' || row.result.status === 'error');

/** True for a line whose result is the given status. */
const hasStatus = (row: RunColumnRow, status: string): boolean => row.kind === 'result' && row.result.status === status;

/**
 * The lines the Lines tab lists: each that failed or errored, and each the
 * run could not reach, in the order the run reported them. A line that
 * passed, was skipped or has not run is the Tests tab's to show.
 *
 * @param rows the run's line rows, as `runRowsOf` answered them
 * @returns the rows to list; empty when no line needs explaining
 */
export function failureRowsOf(rows: readonly RunColumnRow[]): RunColumnRow[] {
  return rows.filter((row) => failed(row) || hasStatus(row, 'unreached'));
}

/** `1 fails`, `3 fail`: the verb agrees with the count. */
const failText = (count: number): string => `${count} fail${count === 1 ? 's' : ''}`;

/** The Lines cell: the failing lines first, else the unreached, else the passing. */
function linesStateOf(rows: readonly RunColumnRow[]): LogTabCount {
  const failing = rows.filter(failed).length;
  if (failing > 0) return { text: failText(failing), className: FAIL };
  const unreached = rows.filter((row) => hasStatus(row, 'unreached')).length;
  if (unreached > 0) return { text: `${unreached} not reached`, className: WARN };
  const passing = rows.filter((row) => hasStatus(row, 'passed')).length;
  return { text: passing > 0 ? `${passing} pass` : '', className: PASS };
}

/**
 * The tabs a run has, in strip order.
 *
 * @param run the run-column state the log is drawing
 * @param rows the run's line rows, as `runRowsOf` answered them
 * @returns Lines, then each category that has something to show; a count with
 *   no text is left out of `counts`
 */
export function logTabsOf(run: RunColumnState, rows: readonly RunColumnRow[]): LogTab[] {
  const tabs: LogTab[] = [];
  const add = (id: LogTabId, state: LogTabCount, counts: Array<[text: string, className: string]>, holdsFailure: boolean): void => {
    tabs.push({
      id,
      title: TITLES[id],
      state,
      counts: counts.filter(([text]) => text.length > 0).map(([text, className]) => ({ text, className })),
      holdsFailure,
    });
  };

  add('lines', linesStateOf(rows), [], rows.some(failed));

  // The claims tier (ADR-365 D6, ADR-367 D6), only when the manifest named a
  // fragment. Verdicts never gate (D9): an unproven claim is not a failure,
  // but a lock that did not hold is.
  if (run.claims.length > 0 || run.claimsSummary !== undefined) {
    const countClass = { held: PASS, unproven: QUIET } as const;
    const header = claimsHeaderText(run.claimsSummary, run.claims).replace(/^claims:\s*/, '');
    const allHeld = run.claims.every((claim) => claim.verdict === 'held');
    const broken = run.claims.reduce(
      (count, claim) => count + (claim.locks ?? []).filter((lock) => lock.outcome !== 'held').length, 0);
    const state: LogTabCount = broken > 0
      ? { text: `${broken} lock${broken === 1 ? '' : 's'} broken`, className: FAIL }
      : run.claimsSummary !== undefined
        ? { text: `${run.claimsSummary.held} of ${run.claimsSummary.declared} held`, className: allHeld ? PASS : QUIET }
        : { text: `${run.claims.length} so far`, className: QUIET };
    add('claims', state,
      run.claimsSummary !== undefined
        ? [[header, allHeld ? PASS : QUIET]]
        : claimsCountsOf(run.claimsSummary, run.claims).map((entry): [string, string] => [entry.text, countClass[entry.verdict]]),
      broken > 0);
  }

  // The derived tier (ADR-356). It reads the story, so only a build change
  // makes its results stale (ADR-357 D11): said in the tooltip and the pane.
  if (run.derived.length > 0 || run.derivedSummary !== undefined) {
    const groups = groupDerivedRows(run.derived);
    const failing = groups.failed + groups.errors;
    const counts: Array<[string, string]> = [];
    if (groups.passed > 0) counts.push([`${groups.passed} pass`, PASS]);
    if (groups.failed > 0) counts.push([`${groups.failed} fail`, FAIL]);
    if (groups.errors > 0) counts.push([`${groups.errors} error${groups.errors === 1 ? '' : 's'}`, FAIL]);
    if (groups.skipped > 0) counts.push([`${groups.skipped} skipped`, QUIET]);
    if (run.derivedStale === true) counts.push(['story rebuilt since — unverified', QUIET]);
    const state: LogTabCount = failing > 0
      ? { text: failText(failing), className: FAIL }
      : groups.passed > 0
        ? { text: `${groups.passed} pass`, className: PASS }
        : { text: groups.skipped > 0 ? `${groups.skipped} skipped` : '', className: QUIET };
    add('derived', state, counts, failing > 0);
  }

  if (run.derivedSummary !== undefined) {
    const { endings, rooms } = run.derivedSummary;
    const parts: string[] = [];
    if (endings.declared > 0) parts.push(`endings ${endings.reached}/${endings.declared}`);
    if (rooms.declared > 0) parts.push(`rooms ${rooms.entered}/${rooms.declared}`);
    // The cell has room for one measure: the first that is short, endings
    // before rooms; when neither is, it says so. Short coverage is not a
    // failure, and it is information, so it is not drawn as faint text.
    const short = endings.reached < endings.declared
      ? `endings ${endings.reached}/${endings.declared}`
      : rooms.entered < rooms.declared ? `rooms ${rooms.entered}/${rooms.declared}` : undefined;
    const state: LogTabCount = short !== undefined
      ? { text: short, className: INFO }
      : { text: parts.length > 0 ? 'complete' : '', className: PASS };
    if (run.derivedStale === true) parts.push('story rebuilt since — unverified');
    add('coverage', state, [[parts.join(' · '), QUIET]], false);
  }

  // The examinable lens (ADR-408 D1, D8). It never gates (D7), so it never
  // holds a failure; its cell says what there is to write.
  const lens = lensStatusOf(run);
  if (lens.kind === 'refused' || lens.kind === 'reported' || lens.kind === 'absent') {
    const summary = lensHeaderSummary(lens, run.lensFindings);
    const toWrite = lens.kind === 'reported' && lensWriteRowsOf(run.lensFindings).length > 0;
    const nothing = lens.kind === 'reported' && !toWrite;
    add('lens', { text: nothing ? NO_SUGGESTIONS : summary, className: toWrite ? WARN : QUIET },
      [[summary, toWrite ? WARN : QUIET]], false);
  }

  return tabs;
}

/**
 * The tab the failure walk asks for. A derived-rules failure has no card to
 * show, so when next or previous lands on one the Story rules tab comes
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
