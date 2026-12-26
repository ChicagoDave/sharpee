/**
 * @sharpee/branch-tester — the tree-document testing runtime (ADR-307).
 *
 * The Testing tab holds one test tree per story; this package owns that tree's
 * at-rest format (the `<story-id>.tests/` directory of segments, ADR-355),
 * the walker that replays it against a real engine, and the shared assertion
 * machinery (channel claims, policy synthesis) the walker and the IDE surface
 * both consume.
 *
 * The v2 transcript grammar this package originally carried (ADR-300/302 —
 * `continues:` trees of `.transcript` files, parser/serializer/rename, the
 * v1 tree runner) was retired by ADR-307's cutover: the tree IS the model and
 * JSON is its only serialization. Sharpee's own hand-authored text transcript
 * world (`@sharpee/transcript-tester` — walkthroughs, unit transcripts,
 * Dungeo) is a separate package and stays text; it owns the assertion core
 * both worlds evaluate their claims with (ADR-340), which this package
 * imports and never copies.
 *
 * Usage: as a LIBRARY. An author runs `sharpee test` (devkit), which
 * discovers the tree document and drives `runTreeDocument`.
 */

// Types
export * from './types.js';

// The Testing tree's model and at-rest format — a directory of segments
// and a manifest per story (ADR-307, ADR-355)
export {
  TREE_DOCUMENT_VERSION,
  TREE_MANIFEST_FILE_NAME,
  treeDirectoryNameFor,
  createSegmentId,
  emptyTreeDocument,
  ensureSegmentIds,
  segmentTree,
  assembleTree,
  diffTreeFiles,
  turnOfCard,
  checkCanonicalTree,
  channelIdsReferencedBy,
  splitChannelClaimId,
  renameEmittedClaims,
  type RenamedEmittedClaims,
  type TreeDocument,
  type TreeCard,
  type TreeCardType,
  type TreeBranch,
  type TreeAssertions,
  type TreeChannelAssertion,
  type TreeDocumentReadResult,
  type TreeFiles,
  type TreeCanonicalCheck,
} from './tree-document.js';

// The tree-document walker — the greenfield ADR-307 runtime (D4/D5/D6):
// lines not files, derived labels, seams never block, execution errors do
export {
  runTreeDocument,
  flattenTreeLines,
  formatTreeDocumentRun,
  type TreeLine,
  type TreeLineDefect,
  type TreeLineOutcome,
  type TreeLineObserver,
  type CardLockVerdict,
  type TreeDocumentRunResult,
  type TreeDocumentRunOptions,
  type RefusalExplainer,
  type TreeWalkerGame,
  type TreeGameLoader,
} from './tree-walker.js';

// Channel assertions over structured values (ADR-300 D13, D14) — the
// assertion core's, re-exported so this package's consumers keep their
// imports (ADR-340 D1/D5)
export {
  resolveChannelPath,
  checkChannelAssertion,
  channelsReferencedBy,
  type PathResolution,
} from '@sharpee/transcript-tester';

// The auto-assertion synthesis engine (ADR-294 D2, ADR-307 record-time synthesis)
export {
  DEFAULT_AUTO_ASSERTION_POLICY,
  describeAssertion,
  streamableCommandResult,
  synthesizePolicyAssertions,
  proseTextLinesOf,
} from './auto-assertion.js';

// Runner — the tree runner's loop the walker drives; the per-command core
// and the run aggregation are the assertion core's (ADR-340 D1)
export { runTranscript } from './runner.js';
export { CHORD_STORY_STATE_KEYS } from './story-words.js';
// What a runner tells its loader about the game it is about to boot.
export { typesUndo, type GameLoadRequest } from './game-load-request.js';
// The derived rule-test runner (ADR-356 D3): the story's own clause
// branches, enumerated by world-index, arranged through the loader, run one
// command each through the real engine, and asserted through the core.
export { runDerivedSuite, runDerivedBranch, planBranch, derivedBranchLabel } from './derived-runner.js';
export {
  branchCoverageOf,
  endingCoverageOf,
  roomCoverageOf,
  formatDerivedRun,
  formatCoverageSummary,
  streamableDerivedOutcome,
  streamableDerivedSummary,
} from './coverage.js';
export type { BranchCoverage, BranchGap, EndingCoverage, RoomCoverage } from './coverage.js';
export type {
  ActionPatterns,
  ArrangeTerm,
  ClaimPlan,
  CommandPlan,
  DerivedClaimResult,
  DerivedEngine,
  DerivedEntity,
  DerivedGame,
  DerivedGameLoader,
  DerivedRowStart,
  DerivedOutcome,
  DerivedPlan,
  DerivedRunOptions,
  DerivedStatus,
  DerivedSuiteResult,
  DerivedWorld,
  NegativeRead,
} from './derived-runner.js';
export { aggregateTestRun } from '@sharpee/transcript-tester';

// The claims runner (ADR-365 D10): claims under a necessary set, settled by
// a breadth-first walk of the forked real engine. The walk is exported so a
// lens can borrow it; the model is typed input — a Chord `claims` block or a
// test fixture is normalized into it before any engine boots.
export {
  CLAIM_KINDS,
  normalizeClaimSet,
  groupClaimsBySet,
  type Claim,
  type ClaimDeclaration,
  type ClaimGroup,
  type ClaimKind,
  type ClaimPredicate,
  type ClaimSet,
  type ClaimSetDeclaration,
  type NecessarySet,
} from './claims/claim-set.js';
export { claimHolds, claimNamesOf, describeClaimMiss, type ClaimContext, type ClaimNames } from './claims/claim-predicates.js';
export { writtenName, participleOf, FLAG_SENTENCES, type FlagSentence } from './claims/claim-vocabulary.js';
export { candidateCommands, deriveCommandVocabulary, type CommandVocabulary } from './claims/claim-candidates.js';
export { walkClaims, type ClaimsWalkOptions } from './claims/claims-walk.js';
// The breadth-first walk the claims runner and the lenses share (ADR-408 D3).
export {
  walkStory,
  STORY_WALK_DEFAULTS,
  type StoryWalkClient,
  type StoryWalkOptions,
  type StoryWalkReport,
  type StoryWalkRoomSighting,
  type StoryWalkTurn,
} from './walk/story-walk.js';
// The examinable lens (ADR-294 D23, ADR-407, ADR-408): description nouns the
// player cannot use, or that name a thing with no text, through the real engine.
// The document it writes is `@sharpee/ide-protocol`'s `LensOutput` (ADR-408
// D4); import the document's types from there.
export {
  runExaminableLens,
  countDeclaredRooms,
  type ExaminableLensOptions,
  type LensEngine,
  type LensGame,
} from './lens/examinable-lens.js';
export { planRoomRoutes, type RoomRoute, type RoomRoutes, type RouteStep, type UnroutedRoom } from './lens/room-routes.js';
export {
  classifyExamine,
  classifyCandidates,
  foldFindings,
  isFinding,
  sourceIdentity,
  unionSources,
  singularPluralSuggestion,
  type ExamineTurn,
  type ExamineVerdict,
  type IrIdOf,
  type SuggestionEntity,
  type SuggestionEntityOf,
} from './lens/examinable-classify.js';
export { formatExaminableReport, type LensSourceLocator, type LensSourcePlace } from './lens/examinable-report.js';
// The lens's words, browser-safe: the console form above and the Testing tab
// both print them (ADR-408 Consequences).
export {
  EXAMINABLE_CLASS_TITLES,
  examinableClassTitle,
  LENS_SOURCE_KIND_WORDS,
  lensSourceWords,
  singularPluralFixWords,
  singularPluralFixLabel,
  LENS_SOUNDNESS_FOOTER,
} from './lens/lens-words.js';
export { necessaryIdentity, IDENTITY_IGNORES, type IdentityIgnore } from './claims/claim-identity.js';
export { runClaims, formatClaimsRun, type ClaimsRunOptions } from './claims/claims-runner.js';
// The claims tier's result data, declared once and browser-safe: the walk,
// the floor and the runner build it, the report reads it.
export type {
  CandidateBreadth,
  ClaimLockResult,
  ClaimVerdict,
  ClaimsRunResult,
  ClaimsWalkReport,
  WalkStopReason,
} from './claims/claim-results.js';
// The claims tier's wire rows and the one vocabulary the CLI report and the
// Testing tab read them in (ADR-367 D6).
export {
  claimResultRowOf,
  claimsSummaryRowOf,
  lockRowOf,
  claimTitle,
  claimVerdictWord,
  claimHeadline,
  claimSentence,
  claimLockLine,
  claimsRatioLine,
  claimsPendingLine,
  claimCounts,
  type ClaimCount,
  type ClaimResultRow,
  type ClaimsSummaryRow,
} from './claims/claim-report.js';
// The lock (ADR-367): a reached state locked as a claim, its set proposed
// from the line; and the floor (D5): every line a proof, every lock checked
// at its card. Both filesystem-free; devkit and the tab's sidecar write.
export {
  proposeLock,
  lockOnCard,
  type LockGame,
  type LockOffer,
  type LockProposal,
  type LockRequest,
} from './claims/claim-lock.js';
export { checkCanonicalFragment, type FragmentCanonicalCheck, type FragmentProblem } from './claims/claim-fragment-gate.js';
export {
  createClaimFloor,
  type ClaimFloor,
  type ClaimFloorReach,
  type ClaimFloorReading,
} from './claims/claim-floor.js';
export type { ClaimsEngine, ClaimsEntity, ClaimsGame, ClaimsGameLoader, ClaimsTurnEvent, ClaimsWorld, WorldSnapshot } from './claims/claims-game.js';
