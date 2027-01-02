// index.ts - World model exports

// Export all types and the WorldModel interface/class from the same file
export {
  WorldModel,
  IWorldModel,
  WorldState,
  WorldConfig,
  ContentsOptions,
  WorldChange,
  EventHandler,
  EventValidator,
  EventPreviewer,
  // Event chaining types (ADR-094)
  EventChainHandler,
  ChainEventOptions,
  // Score Ledger (ADR-129)
  ScoreEntry,
  // Rank ladder (ADR-260)
  RankDefinition,
  // Region Management (ADR-149)
  RegionOptions,
  RegionCrossings,
  // Scene Management (ADR-149)
  SceneOptions,
  SceneConditions,
  // Scene reaction callbacks (ADR-186)
  SceneEventContext,
  SceneReaction,
  SceneCallback,
  // Pre-removal observer seam (ADR-213)
  EntityRemovalObserver,
  // `, one-way` exits (ADR-234 D4, GH #327)
  ConnectRoomsOptions
} from './WorldModel.js';

// Re-export grammar vocabulary types from if-domain for convenience
export {
  IGrammarVocabularyProvider,
  GrammarVocabularyProvider,
  GrammarVocabularyConfig,
  GrammarVocabularyMatch
} from '@sharpee/if-domain';

// Banded-scalar crossing engine (ADR-262)
export { bandOf } from './band.js';

// Export other classes
export { SpatialIndex } from './SpatialIndex.js';
export { VisibilityBehavior, darkKey } from './VisibilityBehavior.js';
export { ReachabilityBehavior } from './ReachabilityBehavior.js';
// Sight and place across an expanse (ADR-376 D6; systems by ADR-379)
export * from './SightBehavior.js';
export * from './ExpansePlaceBehavior.js';
export { PresenceBehavior } from './PresenceBehavior.js';
// Does this actor remember this now? (ADR-418 D18)
export * from './RecallBehavior.js';
export { FeelingBehavior, type FeelingReader, type HeldFeeling, type ConditionalFeeling } from './FeelingBehavior.js';
export {
  TraversalBehavior,
  exitLineKey,
  exitHiddenKey,
  exitBlockedKey,
  exitMessageKey,
  type TraversalMover,
  type Way,
  type WayRefusal,
  type ResolvedWay
} from './TraversalBehavior.js';

// What a hearer hears (ADR-401 D1, D5)
export { SmellBehavior } from './SmellBehavior.js';
export { HearingBehavior, type SoundSource, type Hearing, type HearingWays } from './HearingBehavior.js';

// The per-turn location-heading projection (ADR-349 D3/D11)
export { LocationHeadingBehavior } from './LocationHeadingBehavior.js';
export type { HeadingPart } from './LocationHeadingBehavior.js';
export { AuthorModel, IDataStore, IItemSpec } from './AuthorModel.js';

// Wall Adjacency (ADR-173)
export { createWall, createWalls } from './wall-creation.js';
export type { IWallCreationWorld } from './wall-creation.js';
export { validateWallSpec } from './wall-validation.js';
export type { IWallValidationWorld } from './wall-validation.js';

// Export capability types
export {
  ICapabilityData,
  ICapabilitySchema,
  ICapabilityStore,
  ICapabilityRegistration,
  StandardCapabilities,
  StandardCapabilityName
} from './capabilities.js';
