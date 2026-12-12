/**
 * log-main.ts — the Test run log's entry point (ADR-411 D4).
 *
 * Purpose: the report group's Test run tab is a web view of its own. It
 *   draws the one run the Testing page owns, from the snapshot that page
 *   posts and the host passes through as text (`run-snapshot.ts`), and it
 *   hands back what the author does here on the same `testingSurface` door:
 *   a row or a step as a gesture for the Testing page, a source link and a
 *   lens edit as the posts the host already reads.
 *
 * Invariants:
 *   - It folds nothing: no run line and no turn record is delivered here.
 *   - It never posts `{tree:…}` or `{state:…}`. The Testing page is the
 *     tree's only writer and the sidecar's only author.
 *
 * Public interface: none — the bundle is self-executing inside the page.
 * Owner context: tools/ide — the testing play surface's web bundle.
 */

import { postToHost } from '@sharpee/platform-browser/host-bridge';
import { applyFixPost, openSourcePost } from './lens';
import { RunLogView } from './run-log';
import { RUN_LOG_GESTURE_POST, readRunLogSnapshot, type RunLogGesture } from './run-snapshot';

/** The entry the host calls into: one snapshot, as JSON text. */
interface LogShim {
  /** Snapshots the host delivered before this module ran. */
  q?: unknown[];
  runSnapshot(text: string): void;
}

const logWindow = window as unknown as { __sharpeeTestingSurface?: LogShim };

function postToBridge(payload: Record<string, unknown>): void {
  postToHost('testingSurface', JSON.stringify(payload));
}

/** Hands one gesture to the host, which passes it to the Testing page. */
function postGesture(gesture: RunLogGesture): void {
  postToBridge({ [RUN_LOG_GESTURE_POST]: gesture });
}

const view = new RunLogView({
  onVisitFailure: (target) => postGesture({ visit: target }),
  onStepFailure: (delta) => postGesture({ step: delta }),
  onFailuresOnly: (on) => postGesture({ failuresOnly: on }),
  onFailureFilter: (query) => postGesture({ failureFilter: query }),
  onOpenSource(file, line, range) {
    // A span is a place in the author's source: the host opens the editor
    // there (GH #524 Phase 2). `file` is relative to the story file's
    // directory, or null for the story file itself — the host resolves it,
    // since only the host knows where the story lives. A lens card adds the
    // phrase's range (ADR-408 D9); a request without one opens the line.
    postToBridge({ openSource: openSourcePost(file, line, range) });
  },
  onApplyFix(fix) {
    // A Singular/plural card's edit (ADR-409 D7.4): the host applies it to
    // the source exactly as it applies a compose diagnostic's fix; the next
    // run's lens shows whether the finding cleared.
    postToBridge({ applyFix: applyFixPost(fix) });
  },
});

/** Shows the snapshot the host passed through; text that is not one leaves the log as it was. */
function deliverRunSnapshot(text: string): void {
  const snapshot = readRunLogSnapshot(text);
  if (snapshot !== undefined) view.show(snapshot);
}

const queued = logWindow.__sharpeeTestingSurface?.q ?? [];
logWindow.__sharpeeTestingSurface = { runSnapshot: deliverRunSnapshot };

view.ensureLayout();
for (const text of queued) {
  if (typeof text === 'string') deliverRunSnapshot(text);
}
