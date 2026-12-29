/**
 * Event type definitions for the remembering action (ADR-418 D8).
 *
 * Public interface: RememberedEventData.
 * Owner context: stdlib / standard actions / observation
 */

import { type EntityId } from '@sharpee/core';
import type { MemoryKind } from '@sharpee/if-domain';

/** What someone called to mind. */
export interface RememberedEventData {
  actorId: EntityId;
  /** The one thing, person or place asked for. */
  target?: EntityId;
  /** The list asked for. Neither this nor `target` is there for the bare command. */
  kind?: MemoryKind;
}
