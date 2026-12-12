/**
 * boot-mode.test.ts — which of its two pages the bundle boots as.
 *
 * Derived from the Behavior Statement: the Test run log only when the host's
 * flag is exactly `true`; every other page is the Testing page.
 *
 * Owner context: tools/ide — the testing play surface's web bundle.
 */
import { describe, expect, it } from 'vitest';
import { TEST_RUN_LOG_FLAG, bootModeOf } from '../src/boot-mode';

describe('bootModeOf', () => {
  it('a page with no flag is the Testing page', () => {
    expect(bootModeOf({})).toBe('testing-page');
  });

  it('a page whose flag is true is the Test run log', () => {
    expect(bootModeOf({ [TEST_RUN_LOG_FLAG]: true })).toBe('test-run-log');
  });

  it('any other value of the flag is the Testing page, never the log', () => {
    for (const value of [false, 'true', 1, null, undefined, {}]) {
      expect(bootModeOf({ [TEST_RUN_LOG_FLAG]: value })).toBe('testing-page');
    }
  });

  it('reads the flag and no other global', () => {
    expect(bootModeOf({ __SHARPEE_TESTING_SESSION__: true, testRunLog: true })).toBe('testing-page');
  });
});
