/**
 * tabs.ts — the Tests tab's two tabs, Lines and Cards (ADR-411 D3).
 *
 * Purpose: the lines outline and the cards are two tabs inside the Testing
 *   page. This is their model: which there are, in what order, what each is
 *   called and which is showing. The Cards tab's title always names the line
 *   it shows — `Cards (main line)` — and picking a line in Lines shows its
 *   cards.
 *
 * Invariant: a line is named here by its derived label for display only. A
 *   line's identity stays the id of the segment it begins with (ADR-355 D5);
 *   nothing in this module is a key.
 *
 * Public interface: TestsTab, TestsTabView, DEFAULT_TESTS_TAB, LINES_TAB_TITLE,
 *   cardsTabTitle, testsTabsOf, tabAfterLinePick.
 * Owner context: tools/ide — the testing play surface's web bundle.
 */

/** One of the Testing page's two tabs. */
export type TestsTab = 'lines' | 'cards';

/** One tab as the strip draws it. */
export interface TestsTabView {
  id: TestsTab;
  title: string;
  selected: boolean;
}

/** The tab a page opens on: the cards of the line it was left on. */
export const DEFAULT_TESTS_TAB: TestsTab = 'cards';

/** The Lines tab's title. */
export const LINES_TAB_TITLE = 'Lines';

/**
 * The Cards tab's title for the line it shows (ADR-411 D3: "a permanent tab
 * title Cards (line-name)").
 *
 * @param lineLabel the active line's derived label
 * @returns `Cards (` + the label + `)`
 */
export function cardsTabTitle(lineLabel: string): string {
  return `Cards (${lineLabel})`;
}

/**
 * The two tabs, in strip order.
 *
 * @param selected the tab that is showing
 * @param lineLabel the active line's derived label
 * @returns Lines, then Cards titled for that line; exactly one is selected
 */
export function testsTabsOf(selected: TestsTab, lineLabel: string): TestsTabView[] {
  return [
    { id: 'lines', title: LINES_TAB_TITLE, selected: selected === 'lines' },
    { id: 'cards', title: cardsTabTitle(lineLabel), selected: selected === 'cards' },
  ];
}

/**
 * The tab to show once a line has been picked, from Lines or by a row in the
 * Test run log: its cards, whichever tab was showing.
 */
export function tabAfterLinePick(): TestsTab {
  return 'cards';
}
