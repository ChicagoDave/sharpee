/**
 * Actions module exports
 */

// Core types - export enhanced types as the primary interface
export * from './enhanced-types.js';
export * from './enhanced-context.js';

// Meta-command support
export { MetaAction } from './meta-action.js';
export { MetaCommandRegistry } from './meta-registry.js';

// Implementation
export * from './registry.js';
export * from './constants.js';

// Interceptor lifecycle engine (ADR-228) — descriptors + shared hook runner
export * from './lifecycle/index.js';

// Wired-action registry (ADR-228 D5) — the descriptor table + derived id set.
// Exported here, NOT from the lifecycle barrel: actions import that barrel,
// and this module imports the actions (cycle otherwise).
export * from './lifecycle/registry.js';

// Phase runner (ADR-337 D1) — the four phases with the lifecycle hooks
// around them; the executor's one call site. Beside the registry for the
// same cycle reason.
export * from './lifecycle/phase-runner.js';

// The record of an act, which `after seeing` answers (ADR-423 D12).
export * from './lifecycle/act-record.js';

// Standard actions
export * from './standard/index.js';

// Author/debug actions
export * from './author/index.js';

// Helper functions
export { createEvent } from '@sharpee/core';

// Exit legality (ADR-320 D8) — going's read points as one probe; the Chord
// loader's dialogue registrant pre-checks `leave` outcomes against it.
export { hasTraversableExit, canActorLeave } from './helpers/exit-legality.js';
export { GREETING_EVENT } from './helpers/dialogue-selector.js';
