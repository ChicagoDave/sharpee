/**
 * Impressions: what happened in a turn and is to be remembered at its end.
 *
 * The enrichment funnel notes them as events pass, and the memory step takes
 * them. They are emptied when a turn's action starts and when the opening
 * does, so one that a failed turn left is never kept. They are never saved.
 *
 * Public interface: `Impression`.
 * Owner context: `@sharpee/engine` — the turn cycle.
 *
 * References: ADR-418 D14.
 */

import type { EntityId } from '@sharpee/core';
import type { MemoryMark, MemorySubject } from '@sharpee/world-model';

/** Something that happened and reached someone. */
export interface Impression {
  readonly actorId: EntityId;
  readonly subject: MemorySubject;
  /** Empty when no sense was asked: someone's own doing. */
  readonly marks: readonly MemoryMark[];
  readonly place: EntityId | null;
}
