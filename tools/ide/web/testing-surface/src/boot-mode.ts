/**
 * boot-mode.ts — which of its two pages the bundle is booting as.
 *
 * Purpose: one bundle serves two web views (ADR-341 D3 and AC-3: one source
 *   and one build per pane). The Testing page, in the Tests tab, runs the
 *   play client and owns the test tree and the run. The Test run log, in the
 *   report group, draws the run the Testing page posts and loads no client
 *   (ADR-411 D4). The host says which by setting one global before the
 *   bundle loads; a page that sets none is the Testing page, as every page
 *   was before the log existed.
 *
 * Public interface: BootMode, TEST_RUN_LOG_FLAG, bootModeOf.
 * Owner context: tools/ide — the testing play surface's web bundle.
 */

/** The page the bundle boots as. */
export type BootMode = 'testing-page' | 'test-run-log';

/** The global the host sets to `true` on the Test run log's page, before the bundle loads. */
export const TEST_RUN_LOG_FLAG = '__SHARPEE_TEST_RUN_LOG__';

/**
 * The mode a page's globals name.
 *
 * @param globals the page's global object
 * @returns `test-run-log` only when the flag is exactly `true`; any other
 *   value, or none, is the Testing page
 */
export function bootModeOf(globals: Record<string, unknown>): BootMode {
  return globals[TEST_RUN_LOG_FLAG] === true ? 'test-run-log' : 'testing-page';
}
