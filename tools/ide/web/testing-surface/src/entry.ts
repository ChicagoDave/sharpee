/**
 * entry.ts — the bundle's entry point: boots the page the host asked for.
 *
 * Purpose: the Testing page (`main.ts`) and the Test run log (`log-main.ts`)
 *   are both self-executing modules, and a page must run exactly one of
 *   them. Each is imported only on its own page, so the log never builds a
 *   tree model or reaches for a play client that its page does not have.
 *   esbuild bundles both into the one `surface.js` and runs the chosen
 *   module when its import is reached.
 *
 * Public interface: none — the bundle is self-executing inside the page.
 * Owner context: tools/ide — the testing play surface's web bundle.
 */

import { bootModeOf } from './boot-mode';

if (bootModeOf(window as unknown as Record<string, unknown>) === 'test-run-log') {
  void import('./log-main');
} else {
  void import('./main');
}
