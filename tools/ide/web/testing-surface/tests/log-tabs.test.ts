/**
 * log-tabs.test.ts — the Test run log's tabs (AC-12 round 1, C-5).
 *
 * Derived from the Behavior Statement: Lines first and always, then Claims,
 * Story rules, Coverage and Writing, each only when its category has
 * something to show; each tab's cell says its state in a number and a word;
 * Lines lists only the lines that failed, errored or were not reached; each
 * tab keeps the fuller counts its section header carried, as its tooltip; one
 * tab is selected — the author's pick while it is present, else the first
 * that holds a failure, else Lines. Runs are folded from wire literals through the real
 * `foldRunLine`, so the counts are the ones a real run would give a tab. How
 * the strip draws them (one row, titles alone, the counts opening the panes)
 * is judged on the real page by tools/ide/check-real-pages.sh.
 *
 * Owner context: tools/ide — the testing play surface's web bundle.
 */
import { describe, expect, it } from 'vitest';
import { LOG_TAB_ORDER, failureRowsOf, logTabsOf, selectedLogTab, walkTabAfter, type LogTab } from '../src/log-tabs';
import { beginRun, createRunState, foldRunLine, runRowsOf, type RunColumnLine, type RunColumnState } from '../src/run';

let seq = 0;
const wire = (event: Record<string, unknown>): string =>
  JSON.stringify({ schemaVersion: 2, seq: seq++, elapsedMs: seq, ...event });

const LINES: RunColumnLine[] = [{ id: 'main', label: 'main line', pending: false }];

const lineRun = (status: 'passed' | 'failed'): string[] => [
  wire({ type: 'transcript-start', file: 'main', index: 0, label: 'main line' }),
  wire({
    type: 'command-result', file: 'main', line: 0, input: 'look', passed: status === 'passed', expectedFailure: false,
    skipped: false, actualOutput: 'You look.', cardId: 'c1', ...(status === 'failed' ? { failure: 'expected a lamp' } : {}),
  }),
  wire({
    type: 'transcript-end', file: 'main', status, passed: status === 'passed' ? 1 : 0, failed: status === 'passed' ? 0 : 1,
    expectedFailures: 0, skipped: 0, duration: 5,
  }),
];

const derived = (label: string, extra: Record<string, unknown> = {}): string =>
  wire({ type: 'derived-branch', label, span: { line: 12, column: 3, endLine: 12, endColumn: 9 }, status: 'passed', ...extra });

const derivedSummary = (): string =>
  wire({
    type: 'derived-summary',
    branches: { declared: 4, exercised: 2, passed: 1, failed: 1, gaps: [] },
    endings: { declared: 2, reached: 1, unreached: [], unnamed: [] },
    rooms: { declared: 3, entered: 3, unentered: [] },
  });

const claim = (name: string, extra: Record<string, unknown> = {}): string =>
  wire({
    type: 'claim-result', name, kind: 'room', verdict: 'held', settledBy: 'line',
    set: 'the declared set', thingsInSet: 3, inertInSet: 0,
    line: { id: 'main', label: 'main line', turn: 2 }, floored: true, ...extra,
  });

const claimsSummary = (): string =>
  wire({ type: 'claims-summary', source: 'x.claims.chord', declared: 2, held: 1, unproven: 1, walks: 1, totalWalkMs: 12, seed: 7, floored: true });

const lensSummary = (): string =>
  wire({
    type: 'lens-summary', lens: 'examinable', seed: 42, maxSeconds: 30,
    reach: { roomsReached: 2, roomsDeclared: 2, unreached: [], commandsTyped: 1, ms: 90, maxSeconds: 30, stoppedBy: 'every-route' },
    phrasesExecuted: 42, counts: { 'resolved-default': 1 },
  });

const lensFinding = (): string =>
  wire({
    type: 'lens-finding', lens: 'examinable', phrase: 'whetstone', kind: 'resolved-default',
    detail: 'if.action.examining.default_description', thing: true, target: 'whetstone', targetId: 'whetstone',
    targetSpan: { line: 35, column: 1, endLine: 37, endColumn: 17 },
    sources: [{ key: 'scullery.description', kind: 'description', ownerId: 'scullery', ownerName: 'Scullery', span: { line: 18, column: 3, endLine: 19, endColumn: 39 } }],
    rooms: [{ roomId: 'scullery', room: 'Scullery' }],
  });

const runEnd = (): string =>
  wire({ type: 'run-end', totalPassed: 1, totalFailed: 0, totalExpectedFailures: 0, totalSkipped: 0, totalErrors: 0, totalUnreached: 0, totalDuration: 9, exitCode: 0 });

function runOf(events: string[]): RunColumnState {
  const state = createRunState();
  beginRun(state);
  for (const event of events) foldRunLine(state, event);
  return state;
}

const tabsOf = (state: RunColumnState): LogTab[] => logTabsOf(state, runRowsOf(state, LINES));

const countsOf = (tabs: LogTab[], id: string): string[] => tabs.find((tab) => tab.id === id)!.counts.map((count) => count.text);

const stateOf = (tabs: LogTab[], id: string): { text: string; className: string } => tabs.find((tab) => tab.id === id)!.state;

const FOUR_LINES: RunColumnLine[] = [
  { id: 'main', label: 'main line', pending: false },
  { id: 'side', label: 'side line', pending: false },
  { id: 'far', label: 'far line', pending: false },
  { id: 'new', label: 'new line', pending: false },
];

const lineEnd = (file: string, label: string, status: string, extra: Record<string, unknown> = {}): string[] => [
  wire({ type: 'transcript-start', file, index: 0, label }),
  wire({ type: 'transcript-end', file, status, passed: status === 'passed' ? 1 : 0, failed: status === 'failed' ? 1 : 0, expectedFailures: 0, skipped: 0, duration: 5, ...extra }),
];

describe('logTabsOf — which tabs a run has', () => {
  it('a run that has reported only its lines so far has the Lines tab and no other', () => {
    const tabs = tabsOf(runOf([...lineRun('passed')]));

    expect(tabs.map((tab) => tab.title)).toEqual(['Lines']);
    expect(tabs[0].counts).toEqual([]);
    expect(tabs[0].holdsFailure).toBe(false);
  });

  it('a run with every category has the five tabs in the fixed order, titled as the author reads them', () => {
    const tabs = tabsOf(runOf([
      ...lineRun('passed'), claim('the Landing is reached'), claimsSummary(),
      derived('vine · on pruning'), derivedSummary(), lensFinding(), lensSummary(), runEnd(),
    ]));

    expect(tabs.map((tab) => tab.id)).toEqual([...LOG_TAB_ORDER]);
    expect(tabs.map((tab) => tab.title)).toEqual(['Lines', 'Claims', 'Story rules', 'Coverage', 'Writing']);
  });

  it('a category with nothing to show has no tab: claims without derived rules, and the other way round', () => {
    const claimsOnly = tabsOf(runOf([...lineRun('passed'), claim('the Landing is reached'), claimsSummary()]));
    expect(claimsOnly.map((tab) => tab.id)).toEqual(['lines', 'claims']);

    // Derived rows without their summary: the rules have a tab, coverage (which is the summary's ratios) does not.
    const derivedRowsOnly = tabsOf(runOf([...lineRun('passed'), derived('vine · on pruning')]));
    expect(derivedRowsOnly.map((tab) => tab.id)).toEqual(['lines', 'derived']);

    const withSummary = tabsOf(runOf([...lineRun('passed'), derived('vine · on pruning'), derivedSummary()]));
    expect(withSummary.map((tab) => tab.id)).toEqual(['lines', 'derived', 'coverage']);
  });

  it('a run that ended with no lens results still has the Writing tab, saying it was not run', () => {
    const open = tabsOf(runOf([...lineRun('passed')]));
    const ended = tabsOf(runOf([...lineRun('passed'), runEnd()]));

    expect(open.map((tab) => tab.id)).toEqual(['lines']);
    expect(ended.map((tab) => tab.id)).toEqual(['lines', 'lens']);
    expect(countsOf(ended, 'lens')).toEqual(['not run']);
    expect(stateOf(ended, 'lens')).toEqual({ text: 'not run', className: 'ts-count-skip' });
  });
});

describe('logTabsOf — what a cell says under its title', () => {
  it('Lines says how many fail, in the failing colour, whatever else passed', () => {
    const state = runOf([
      ...lineEnd('main', 'main line', 'passed'),
      ...lineEnd('side', 'side line', 'failed'),
      ...lineEnd('far', 'far line', 'error', { errorMessage: '2 parse error(s)' }),
    ]);
    expect(stateOf(logTabsOf(state, runRowsOf(state, FOUR_LINES)), 'lines')).toEqual({ text: '2 fail', className: 'ts-count-fail' });

    const one = runOf([...lineEnd('main', 'main line', 'passed'), ...lineEnd('side', 'side line', 'failed')]);
    expect(stateOf(logTabsOf(one, runRowsOf(one, FOUR_LINES)), 'lines')).toEqual({ text: '1 fails', className: 'ts-count-fail' });
  });

  it('Lines says how many were not reached when none failed, and how many pass when all that ran passed', () => {
    const unreached = runOf([...lineEnd('main', 'main line', 'passed'), ...lineEnd('far', 'far line', 'unreached')]);
    expect(stateOf(logTabsOf(unreached, runRowsOf(unreached, FOUR_LINES)), 'lines')).toEqual({ text: '1 not reached', className: 'ts-count-warn' });

    const passing = runOf([...lineEnd('main', 'main line', 'passed'), ...lineEnd('side', 'side line', 'passed')]);
    expect(stateOf(logTabsOf(passing, runRowsOf(passing, FOUR_LINES)), 'lines')).toEqual({ text: '2 pass', className: 'ts-count-pass' });
  });

  it('Lines says nothing before any line has a result', () => {
    const none = runOf([]);
    expect(stateOf(logTabsOf(none, runRowsOf(none, FOUR_LINES)), 'lines').text).toBe('');
  });

  it('Claims says held of declared once the summary has arrived, how many so far before it, and a broken lock over both', () => {
    const before = tabsOf(runOf([...lineRun('passed'), claim('a'), claim('b', { verdict: 'unproven', settledBy: 'budget' })]));
    expect(stateOf(before, 'claims')).toEqual({ text: '2 so far', className: 'ts-count-skip' });

    const after = tabsOf(runOf([...lineRun('passed'), claim('a'), claim('b', { verdict: 'unproven', settledBy: 'budget' }), claimsSummary()]));
    expect(stateOf(after, 'claims')).toEqual({ text: '1 of 2 held', className: 'ts-count-skip' });

    const allHeld = tabsOf(runOf([
      ...lineRun('passed'), claim('a'), claim('b'),
      wire({ type: 'claims-summary', source: 'x.claims.chord', declared: 2, held: 2, unproven: 0, walks: 1, totalWalkMs: 12, seed: 7, floored: true }),
    ]));
    expect(stateOf(allHeld, 'claims')).toEqual({ text: '2 of 2 held', className: 'ts-count-pass' });

    const broken = tabsOf(runOf([
      ...lineRun('passed'),
      claim('the Landing is reached', { locks: [{ lineId: 'main', label: 'main line', turn: 3, cardId: 'c1', outcome: 'not-held', message: 'the player is in the Hall' }] }),
      claimsSummary(),
    ]));
    expect(stateOf(broken, 'claims')).toEqual({ text: '1 lock broken', className: 'ts-count-fail' });
  });

  it('Story rules says how many fail, counting errors, over how many pass; and how many were skipped when none ran', () => {
    const failing = tabsOf(runOf([
      ...lineRun('passed'), derived('vine · a'),
      derived('door · c', { status: 'failed', failure: 'the door stayed shut' }),
      derived('door · d', { status: 'error', detail: 'no such room' }),
      derivedSummary(),
    ]));
    expect(stateOf(failing, 'derived')).toEqual({ text: '2 fail', className: 'ts-count-fail' });

    const passing = tabsOf(runOf([...lineRun('passed'), derived('vine · a'), derived('vine · b'), derivedSummary()]));
    expect(stateOf(passing, 'derived')).toEqual({ text: '2 pass', className: 'ts-count-pass' });

    const skippedOnly = tabsOf(runOf([...lineRun('passed'), derived('clock · e', { status: 'skipped', shape: 'timer-phase', detail: 'the phase is a timer' })]));
    expect(stateOf(skippedOnly, 'derived')).toEqual({ text: '1 skipped', className: 'ts-count-skip' });
  });

  it('Coverage says the first measure that is short, endings before rooms, and complete when neither is', () => {
    const summary = (endings: [number, number], rooms: [number, number]): string => wire({
      type: 'derived-summary',
      branches: { declared: 1, exercised: 1, passed: 1, failed: 0, gaps: [] },
      endings: { declared: endings[1], reached: endings[0], unreached: [], unnamed: [] },
      rooms: { declared: rooms[1], entered: rooms[0], unentered: [] },
    });
    const coverageOf = (endings: [number, number], rooms: [number, number]) =>
      stateOf(tabsOf(runOf([...lineRun('passed'), derived('vine · a'), summary(endings, rooms)])), 'coverage');

    // Short coverage is information, not a failure and not faint text.
    expect(coverageOf([1, 2], [2, 3])).toEqual({ text: 'endings 1/2', className: 'ts-count-info' });
    expect(coverageOf([2, 2], [2, 3])).toEqual({ text: 'rooms 2/3', className: 'ts-count-info' });
    // A story that declares no ending has only rooms to be short of.
    expect(coverageOf([0, 0], [3, 4])).toEqual({ text: 'rooms 3/4', className: 'ts-count-info' });
    expect(coverageOf([2, 2], [3, 3])).toEqual({ text: 'complete', className: 'ts-count-pass' });
  });

  it('Writing says what there is to write in the warning colour, and nothing when there is none', () => {
    const toWrite = tabsOf(runOf([...lineRun('passed'), lensFinding(), lensSummary(), runEnd()]));
    const nothing = tabsOf(runOf([...lineRun('passed'), lensSummary(), runEnd()]));

    expect(stateOf(toWrite, 'lens')).toEqual({ text: '1 to write', className: 'ts-count-warn' });
    // "nothing" read as if the check had not run; the lens ran and has no suggestion.
    expect(stateOf(nothing, 'lens')).toEqual({ text: 'no suggestions', className: 'ts-count-skip' });
  });
});

describe('failureRowsOf — the lines the Lines tab lists', () => {
  const TWO_LINES = FOUR_LINES;

  it('lists a line that failed, one that errored and one that was not reached, and leaves out a passing line and one that has not run', () => {
    const state = runOf([
      ...lineEnd('main', 'main line', 'passed'),
      ...lineEnd('side', 'side line', 'failed'),
      ...lineEnd('far', 'far line', 'unreached'),
    ]);
    const rows = runRowsOf(state, TWO_LINES);

    // The precondition: the run's rows hold all four lines, so leaving two out is the function's doing.
    expect(rows.map((row) => row.lineId)).toEqual(['main', 'side', 'far', 'new']);
    expect(failureRowsOf(rows).map((row) => row.lineId)).toEqual(['side', 'far']);

    const errored = runRowsOf(runOf([...lineEnd('main', 'main line', 'error', { errorMessage: '2 parse error(s)' })]), LINES);
    expect(failureRowsOf(errored).map((row) => row.lineId)).toEqual(['main']);
  });

  it('lists nothing when every line passed', () => {
    expect(failureRowsOf(runRowsOf(runOf([...lineRun('passed')]), LINES))).toEqual([]);
  });

  it('a line that was not reached is listed, and is not itself a failure for the log to open on', () => {
    const state = runOf([...lineEnd('far', 'far line', 'unreached'), derived('vine · a'), derivedSummary()]);
    const rows = runRowsOf(state, [{ id: 'far', label: 'far line', pending: false }]);
    const tabs = logTabsOf(state, rows);

    expect(failureRowsOf(rows).map((row) => row.lineId)).toEqual(['far']);
    expect(tabs.map((tab) => tab.id)).toEqual(['lines', 'derived', 'coverage']);
    expect(tabs[0].holdsFailure).toBe(false);
  });
});

describe('logTabsOf — the fuller counts a cell\'s tooltip carries', () => {
  it('Claims carries the ratio once the summary has arrived, and the arrived verdicts before it', () => {
    const before = tabsOf(runOf([...lineRun('passed'), claim('a'), claim('b', { verdict: 'unproven', settledBy: 'budget' })]));
    const after = tabsOf(runOf([...lineRun('passed'), claim('a'), claim('b', { verdict: 'unproven', settledBy: 'budget' }), claimsSummary()]));

    expect(before.find((tab) => tab.id === 'claims')!.counts).toEqual([
      { text: '1 held', className: 'ts-count-pass' },
      { text: '1 unproven', className: 'ts-count-skip' },
    ]);
    // The summary's own line, without its `claims:` lead; not every claim held, so it is not the passing colour.
    expect(after.find((tab) => tab.id === 'claims')!.counts).toEqual([
      { text: '1 of 2 held, 1 unproven (seed 7)', className: 'ts-count-skip' },
    ]);

    const allHeld = tabsOf(runOf([
      ...lineRun('passed'), claim('a'), claim('b'),
      wire({ type: 'claims-summary', source: 'x.claims.chord', declared: 2, held: 2, unproven: 0, walks: 1, totalWalkMs: 12, seed: 7, floored: true }),
    ]));
    expect(allHeld.find((tab) => tab.id === 'claims')!.counts).toEqual([
      { text: '2 of 2 held (seed 7)', className: 'ts-count-pass' },
    ]);
  });

  it('Derived rules and Coverage both say so when the story was rebuilt since the run', () => {
    const state = runOf([...lineRun('passed'), derived('vine · a'), derivedSummary()]);
    const fresh = tabsOf(state);
    state.derivedStale = true;
    const stale = tabsOf(state);

    expect(countsOf(fresh, 'derived')).toEqual(['1 pass']);
    expect(countsOf(stale, 'derived')).toEqual(['1 pass', 'story rebuilt since — unverified']);
    expect(countsOf(fresh, 'coverage')).toEqual(['endings 1/2 · rooms 3/3']);
    expect(countsOf(stale, 'coverage')).toEqual(['endings 1/2 · rooms 3/3 · story rebuilt since — unverified']);
  });

  it('Lens says refused when the lens refused to run', () => {
    const tabs = tabsOf(runOf([
      ...lineRun('passed'),
      wire({ type: 'lens-summary', lens: 'examinable', seed: 42, maxSeconds: 30, refusal: 'no extractor for this story' }),
      runEnd(),
    ]));

    expect(tabs.find((tab) => tab.id === 'lens')!.counts).toEqual([{ text: 'refused', className: 'ts-count-skip' }]);
    expect(tabs.find((tab) => tab.id === 'lens')!.holdsFailure).toBe(false);
  });

  it('Derived rules carries pass, fail, error and skipped counts, each only when it is not zero', () => {
    const tabs = tabsOf(runOf([
      ...lineRun('passed'),
      derived('vine · a'), derived('vine · b'),
      derived('door · c', { status: 'failed', failure: 'the door stayed shut' }),
      derived('door · d', { status: 'error', detail: 'no such room' }),
      derived('clock · e', { status: 'skipped', shape: 'timer-phase', detail: 'the phase is a timer' }),
      derivedSummary(),
    ]));
    expect(countsOf(tabs, 'derived')).toEqual(['2 pass', '1 fail', '1 error', '1 skipped']);
    expect(tabs.find((tab) => tab.id === 'derived')!.counts.map((count) => count.className))
      .toEqual(['ts-count-pass', 'ts-count-fail', 'ts-count-fail', 'ts-count-skip']);

    const passing = tabsOf(runOf([...lineRun('passed'), derived('vine · a'), derivedSummary()]));
    expect(countsOf(passing, 'derived')).toEqual(['1 pass']);
  });

  it('Coverage carries endings and rooms, reached over declared', () => {
    const tabs = tabsOf(runOf([...lineRun('passed'), derived('vine · a'), derivedSummary()]));

    expect(countsOf(tabs, 'coverage')).toEqual(['endings 1/2 · rooms 3/3']);
  });

  it('Lens carries what there is to write, in the warning colour only when there is something', () => {
    const toWrite = tabsOf(runOf([...lineRun('passed'), lensFinding(), lensSummary(), runEnd()]));
    const nothing = tabsOf(runOf([...lineRun('passed'), lensSummary(), runEnd()]));

    expect(toWrite.find((tab) => tab.id === 'lens')!.counts).toEqual([{ text: '1 to write', className: 'ts-count-warn' }]);
    expect(nothing.find((tab) => tab.id === 'lens')!.counts).toEqual([{ text: 'nothing to write', className: 'ts-count-skip' }]);
  });
});

describe('logTabsOf — which tabs hold a failure', () => {
  it('Lines holds one when a line failed; Story rules when a rule failed or errored; Claims when a lock did not hold', () => {
    const failingLine = tabsOf(runOf([...lineRun('failed'), derived('vine · a'), derivedSummary()]));
    expect(failingLine.filter((tab) => tab.holdsFailure).map((tab) => tab.id)).toEqual(['lines']);

    // A line that could not run at all is a failure too, not only one whose checks failed.
    const erroredLine = tabsOf(runOf([
      wire({ type: 'transcript-start', file: 'main', index: 0, label: 'main line' }),
      wire({ type: 'transcript-end', file: 'main', status: 'error', passed: 0, failed: 0, expectedFailures: 0, skipped: 0, duration: 5, errorMessage: '2 parse error(s)' }),
      derived('vine · a'), derivedSummary(),
    ]));
    expect(erroredLine.filter((tab) => tab.holdsFailure).map((tab) => tab.id)).toEqual(['lines']);

    const failingRule = tabsOf(runOf([...lineRun('passed'), derived('door · c', { status: 'failed', failure: 'shut' }), derivedSummary()]));
    expect(failingRule.filter((tab) => tab.holdsFailure).map((tab) => tab.id)).toEqual(['derived']);

    const brokenLock = tabsOf(runOf([
      ...lineRun('passed'),
      claim('the Landing is reached', { locks: [{ lineId: 'main', label: 'main line', turn: 3, cardId: 'c1', outcome: 'not-held', message: 'the player is in the Hall' }] }),
      claimsSummary(),
    ]));
    expect(brokenLock.filter((tab) => tab.holdsFailure).map((tab) => tab.id)).toEqual(['claims']);
  });

  it('an unproven claim, coverage short of full and lens findings to write are not failures', () => {
    const tabs = tabsOf(runOf([
      ...lineRun('passed'), claim('b', { verdict: 'unproven', settledBy: 'budget' }), claimsSummary(),
      derived('vine · a'), derivedSummary(), lensFinding(), lensSummary(), runEnd(),
    ]));

    expect(tabs).toHaveLength(5);
    expect(tabs.filter((tab) => tab.holdsFailure)).toEqual([]);
  });
});

describe('selectedLogTab — which tab is showing', () => {
  const everything = (line: 'passed' | 'failed', rule: Record<string, unknown> = {}): LogTab[] =>
    tabsOf(runOf([...lineRun(line), claim('a'), claimsSummary(), derived('door · c', rule), derivedSummary(), lensSummary(), runEnd()]));

  it('is Lines when nothing failed and the author picked nothing', () => {
    expect(selectedLogTab(everything('passed'), undefined)).toBe('lines');
  });

  it('is the first tab that holds a failure when the author picked nothing', () => {
    expect(selectedLogTab(everything('passed', { status: 'failed', failure: 'shut' }), undefined)).toBe('derived');
    // Lines comes first, so a failing line wins over a failing rule.
    expect(selectedLogTab(everything('failed', { status: 'failed', failure: 'shut' }), undefined)).toBe('lines');
  });

  it('is the author\'s pick while that tab is present, whatever failed', () => {
    expect(selectedLogTab(everything('failed'), 'coverage')).toBe('coverage');
    expect(selectedLogTab(everything('passed', { status: 'failed', failure: 'shut' }), 'lens')).toBe('lens');
  });

  it('ignores a pick the run no longer has a tab for, and falls back to the default', () => {
    const noClaims = tabsOf(runOf([...lineRun('passed'), derived('vine · a'), derivedSummary()]));

    expect(noClaims.some((tab) => tab.id === 'claims')).toBe(false);
    expect(selectedLogTab(noClaims, 'claims')).toBe('lines');
  });

  it('refuses a log with no tabs', () => {
    expect(() => selectedLogTab([], undefined)).toThrow('the log has no tabs');
  });
});

describe('walkTabAfter — the failure walk and the tabs', () => {
  const tabs = (): LogTab[] =>
    tabsOf(runOf([...lineRun('failed'), derived('door · c', { status: 'failed', failure: 'shut' }), derivedSummary(), lensSummary(), runEnd()]));

  it('asks for Derived rules when the walk lands on a derived rule\'s failure, over the author\'s pick', () => {
    const asked = walkTabAfter(undefined, 0, undefined);

    expect(asked).toBe('derived');
    expect(selectedLogTab(tabs(), asked ?? 'coverage')).toBe('derived');
    // From one derived failure to the next, it still asks.
    expect(walkTabAfter(0, 1, 'derived')).toBe('derived');
  });

  it('asks for nothing once the walk moves on to a line\'s failure, so the author\'s tab is back', () => {
    const asked = walkTabAfter(0, undefined, 'derived');

    expect(asked).toBeUndefined();
    expect(selectedLogTab(tabs(), asked ?? 'coverage')).toBe('coverage');
    // With no pick of the author's, the default is back: the first tab holding a failure.
    expect(selectedLogTab(tabs(), asked ?? undefined)).toBe('lines');
  });

  it('changes nothing while the walk stands where it stood, so a click on another tab stands', () => {
    // The author clicked Lens while the walk stood on derived row 0: the click cleared what the walk asked for.
    const afterClick = walkTabAfter(0, 0, undefined);

    expect(afterClick).toBeUndefined();
    expect(selectedLogTab(tabs(), afterClick ?? 'lens')).toBe('lens');
    // And a snapshot that leaves the walk in place keeps what it was asking for.
    expect(walkTabAfter(0, 0, 'derived')).toBe('derived');
    expect(walkTabAfter(undefined, undefined, undefined)).toBeUndefined();
  });
});
