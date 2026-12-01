/**
 * run-events.ts — the run-event stream the testing tools emit while they run.
 *
 * Purpose: the versioned NDJSON event stream a Sharpee run writes to stdout, one
 *   JSON object per line, **as each thing happens** — not as a burst assembled
 *   after the fact. A run opens with `run-start`, may announce `phase` events for
 *   the work before and between transcripts (compile, load, assemble), emits
 *   `transcript-start` BEFORE a transcript executes, one `command-result` as each
 *   command completes, `transcript-end` when it finishes, optional `progress`
 *   throughout, and closes with `run-end`. Streaming is the point: a tree run or
 *   an explorer run lasts minutes, and the IDE's Testing tab fills live rather
 *   than jumping when each file completes.
 *
 *   The derived rule-test tier (ADR-356) rides the same stream after the
 *   tree's own events: one `derived-branch` per clause branch as it completes,
 *   then one `derived-summary` carrying the three coverage ratios and their
 *   gap lists, before `run-end`. A SKIPPED branch is its own status on the
 *   wire, never a failure in disguise (D5a).
 *
 *   The claims tier (ADR-365 D6, ADR-367 D5/D6) follows the derived tier:
 *   one `claim-result` per declared claim with its verdict, how it was
 *   settled, and every lock the tree run checked on it, then one
 *   `claims-summary` with the held-over-declared ratio, before `run-end`.
 *   Verdicts never move the exit code (ADR-365 D9).
 *
 *   The examinable lens's tier (ADR-408 D8) follows the claims tier: one
 *   `lens-finding` per folded finding, each passage with its span resolved,
 *   then one `lens-summary` with the soundness line, or the refusal of a
 *   language with no extractor, before `run-end`. A lens never gates (D7).
 *
 *   Supersedes `test-results.ts` (ADR-277 D1), whose records were constructed
 *   from a COMPLETED `TranscriptResult` and written together — which made
 *   `transcript-start` ("a transcript is about to run") false by construction.
 *   That module stays until its consumers move; new emitters use this one.
 *
 * Public interface: RUN_EVENT_SCHEMA_VERSION, RunEvent and its fourteen
 *   variants, isRunEvent plus one guard per variant.
 * Owner context: @sharpee/ide-protocol — the shared wire contract. TypeScript
 *   producers (the transcript runner, the tree runner, eventually the explorer)
 *   write these shapes; the IDE's Testing tab imports this module DIRECTLY
 *   rather than mirroring it, so the two sides cannot silently disagree
 *   (DEVARCH 8b).
 */

import type { Span } from '@sharpee/chord';
import type { ExaminableKind, LensReach, LensRoomRef, LensSource, SingularPluralSuggestion, UnreachedRoom } from './lens-output.js';
import { isComposeFix, type ComposeFix } from './compose-diagnostics.js';

/**
 * Version of the run-event shapes. Distinct from `COMPOSE_JSON_SCHEMA_VERSION`
 * and the ADR-184 `SCHEMA_VERSION` — separate contracts version separately.
 *
 * **2** is a deliberate break from `TEST_RESULTS_SCHEMA_VERSION = 1`, not an
 * additive widening: `transcript-start` now precedes execution, `command-result`
 * now arrives per command, and every event carries an envelope. Backwards
 * compatibility bought nothing here — every consumer of this stream lives in
 * this repository and ships from this build.
 */
export const RUN_EVENT_SCHEMA_VERSION = 2 as const;

/**
 * Carried by every event, so a consumer can order and time the stream without
 * inferring either from arrival.
 *
 * `seq` is monotonic within a run and starts at 0. `elapsedMs` is measured from
 * the emission of `run-start`, which makes "this command has been running for
 * four seconds" answerable from the stream alone — the difference between a slow
 * command and a hung one.
 */
export interface RunEventEnvelope {
  schemaVersion: typeof RUN_EVENT_SCHEMA_VERSION;
  /** Monotonic within the run, starting at 0. */
  seq: number;
  /** Milliseconds since `run-start` was emitted. */
  elapsedMs: number;
}

/**
 * The run model. `chain` = one game instance with state persisting across
 * transcripts (ADR-277 D3); `tree` = parentage via `continues:`, where a shared
 * prefix is re-executed for siblings (ADR-302 D17); `explore` = a search that
 * proposes paths rather than replaying authored ones (ADR-131 / ADR-294's
 * explorer), which is why `transcriptCount` is optional below.
 */
export type RunMode = 'tests' | 'chain' | 'tree' | 'explore';

/** First event of every run: what is about to happen. */
export interface RunStartEvent extends RunEventEnvelope {
  type: 'run-start';
  mode: RunMode;
  /**
   * Transcripts about to run. Absent when the count is not knowable in advance,
   * which is the explorer's normal case — it discovers candidates as it goes.
   */
  transcriptCount?: number;
}

/**
 * Work that is not a transcript but costs real time. Emitted in pairs
 * (`started` then `finished`), and the reason the stream is not silent for the
 * seconds before the first command: a Chord project compiles, then loads, then
 * — for a tree — assembles and validates the whole tree before executing
 * anything (ADR-302 D11).
 */
export interface PhaseEvent extends RunEventEnvelope {
  type: 'phase';
  name: 'compile' | 'load' | 'assemble' | 'execute';
  status: 'started' | 'finished';
  /** What specifically, when one phase covers several units of work. */
  detail?: string;
}

/**
 * A transcript is about to run — emitted BEFORE its first command, which is the
 * whole reason this module exists.
 *
 * In a tree run this fires once per *execution*, so a node that is re-executed
 * to build a sibling's state appears more than once: once authored, once per
 * replay. Consumers pair start and end **positionally** (the last unclosed
 * start), never by `file`, because a file legitimately recurs within one run.
 */
export interface TranscriptStartEvent extends RunEventEnvelope {
  type: 'transcript-start';
  /**
   * The unit's identity, the key every later event of this execution
   * carries: a `.transcript` file's absolute path, or — in a test-tree run —
   * the tree line's id, the id of the segment it begins with (ADR-355 D5).
   * Opaque and stable, so two lines sharing a display label never fold.
   */
  file: string;
  /**
   * The unit's display name, when its identity is not one (a tree line's
   * derived label, `hallway · open door`). Absent for a transcript, whose
   * path is its own name. Display only — never a key.
   */
  label?: string;
  /** 0-based position in the run's execution order. */
  index: number;
  /**
   * Commands this transcript will run, known from the parse that precedes
   * execution. Turns a spinner into a progress bar at no cost.
   */
  commandCount?: number;
  /**
   * The unit this one descends from: the transcript it `continues:`
   * (ADR-302), or the tree line it forks from. Absent = root. Same identity
   * domain as `file`, so a consumer joins on one key.
   */
  parent?: string;
  /**
   * True when this execution exists to build a descendant's state (ADR-302
   * D17), not because the transcript is its own test here. A consumer dims or
   * collapses these rather than reading them as duplicate turns.
   */
  replayed?: boolean;
  /**
   * The world as this transcript ENTERS — after its ancestry replayed, before
   * its first command (R5's inherited-state header: where the file starts
   * from, without holding its ancestors in your head). Present when the
   * producer captured world state (`--capture-world`).
   */
  world?: WorldSnapshot;
}

/**
 * One entity as a {@link WorldSnapshot} names it.
 *
 * `token` is the single whitespace-free token that parses inside a `[STATE:]`
 * expression — an alias when the entity has one, else its id. A consumer that
 * emits state assertions emits the TOKEN, never `name`, so the grammar's
 * single-token rule never reaches an author (R3). The runner picks it, because
 * only the runner's own `findEntity` can vouch that it resolves back.
 */
export interface WorldEntityRef {
  /** Display name — what a surface shows. */
  name: string;
  /** The single token a `[STATE:]` expression resolves back to this entity. */
  token: string;
}

/**
 * A compact world snapshot: where the player is and what they carry (R3/R5).
 *
 * Deliberately small — the two facts the runner's `[STATE:]` evaluator can
 * provably check (`player.location = …`, `player.inventory contains …`).
 * Entity trait states (open/lit/worn) are NOT here: the evaluator does not
 * reliably read trait properties yet, and offering an assertion that cannot
 * be evaluated would be the editor claiming what it cannot substantiate.
 * A consumer derives "what changed" by comparing consecutive snapshots.
 */
export interface WorldSnapshot {
  /** The player's location. Absent when the seam could not name one. */
  location?: WorldEntityRef;
  /** What the player carries, in world order. */
  inventory: WorldEntityRef[];
}

/**
 * One assertion's verdict on a command — the run detail view's unit (ADR-307,
 * David 2026-08-10: the run shows every card and its assertions). The
 * `description` is the producer's human rendering of the assertion
 * (`contains "gravel crunching"`, `channel info.title is "Mini"`), matching
 * the Testing tab's claim-line idiom so the two read as one vocabulary.
 */
export interface AssertionOutcome {
  description: string;
  passed: boolean;
  /** The failure message when `passed` is false, verbatim from the runner. */
  message?: string;
}

/**
 * Why the engine refused a command, in the author's terms (UPPS finding
 * F-15). The producer joins the turn's refusal with the story's Reach
 * findings and composes both sentences, so the CLI reporter and the Testing
 * tab say the same words; a consumer prints `says` and `fix` and never
 * recomposes them. Present only on a FAILED result the producer could
 * explain; a refusal no rule covers carries none.
 */
export interface CommandCause {
  /** Which rule explained it. */
  kind: 'placed-nowhere' | 'not-wearable';
  /** IR id of the entity behind the refusal. */
  entity: string;
  /** Its display name, without article. */
  name: string;
  /** The word of the command that named it. */
  word: string;
  /** The sentence that says what is wrong. */
  says: string;
  /** The sentence that says what to do. */
  fix: string;
}

/** One command's outcome, emitted as the command completes. */
export interface CommandResultEvent extends RunEventEnvelope {
  type: 'command-result';
  file: string;
  /** 1-based `.transcript` source line of the `> command` (parser-tracked). */
  line: number;
  input: string;
  passed: boolean;
  /** The command was marked `[FAIL: …]` — failure is the expectation. */
  expectedFailure: boolean;
  skipped: boolean;
  /**
   * The id of the tree card this result came from (ADR-357 D9): the card
   * whose command ran, or the opening card for the `(opening)` row. What
   * lets a consumer land on the failing card without re-deriving the
   * walker's command-to-card rule, which is off by one whenever the
   * opening card has claims. Absent for `.transcript` runs, which have no
   * cards, and when the producer predates the field.
   */
  cardId?: string;
  /** Runtime error text when the command threw rather than merely failing. */
  error?: string;
  /**
   * What the story actually printed. Present on FAILED results by default — the
   * "new" side of the old-vs-new failure view. Under `--capture-output` it
   * rides every executed command instead, which is what replay verification
   * consumes. The default stays failures-only so a green chain run is not
   * inflated by every transcript's full text.
   */
  actualOutput?: string;
  /**
   * The engine turn this command executed as (1-based, the engine's own
   * counter). Engine knowledge, not text knowledge: meta commands (`score`,
   * `inventory`) do not advance the counter — consecutive results legitimately
   * share a turn — while a refused action still consumes one. This is what
   * lets a consumer show turn numbers against a transcript and warn when an
   * edit moves a turn-scheduled beat in a descendant (R4). Absent when the
   * producer did not execute the command against a live engine (a synthesized
   * error result) or its harness predates the field.
   */
  turn?: number;
  /**
   * The story ended during this command — the engine announced it
   * (`game.ended`) on the turn this command executed. This is what lets a
   * consumer mark a file terminal when its LAST command ends the story
   * cleanly: no later command exists to die against the stopped engine, so
   * without this field the ending leaves no wire trace at all (R9's honest
   * limit, now closed). `restart` is deliberately not a value here — the
   * engine stops but the harness reboots the story within the same command,
   * so nothing ended from the transcript's point of view. `abort` is not
   * carried either: an aborted story is a runtime failure surfaced through
   * `error`, not an ending an author would badge. Absent when the story did
   * not end this turn or the producer predates the field.
   */
  ending?: 'victory' | 'defeat' | 'quit';
  /**
   * The first failed assertion's message, verbatim from the runner
   * (`Output does not contain "…"`, `player.location = … (actual: …)`).
   * Present exactly when `passed` is false and an assertion (rather than a
   * runtime error) failed the command — `error` keeps carrying the throw
   * case. One message, not the list: the consumer this exists for (the
   * testing surface's run column) shows one line per transcript, and a
   * consumer that wants every failure re-runs with the file open in the
   * Testing tab, which has the full old-vs-new view.
   */
  failure?: string;
  /**
   * The world AFTER this command (R3). A consumer diffs consecutive
   * snapshots — this one against the previous command's, or against the
   * transcript-start snapshot for the first command — to show what the
   * command changed and offer each change as a `[STATE:]` assertion.
   * Present when the producer captured world state (`--capture-world`).
   */
  world?: WorldSnapshot;
  /**
   * Every assertion this command evaluated, in authored order, each with its
   * own verdict — what the run detail view renders per card (ADR-307, David
   * 2026-08-10). `failure` stays the FIRST failed message for compact
   * consumers; this is the full list. Absent when the producer predates the
   * field or evaluated nothing.
   */
  assertionResults?: AssertionOutcome[];
  /**
   * The cause behind this command's refusal, when the producer could name
   * one (UPPS finding F-15). Failed results only; absent when the refusal
   * was not explained or the producer predates the field.
   */
  cause?: CommandCause;
}

/**
 * A transcript finished, or never ran.
 *
 * `error` covers validation failures and story-load failures; `unreached` covers
 * a tree node whose ancestor failed (ADR-302 D13). Both exist for the same
 * reason: a transcript that does not run must still be *reported*, never
 * silently absent from the stream. `unreached` is not a failure — one broken
 * node produces one failure and a count of what it blocked, not a wall of red
 * proportional to how much of the story depends on it.
 *
 * `skipped` covers a transcript with no commands: the editor's designed
 * starting state (a new transcript carries no placeholder), so it runs as a
 * skip rather than aborting the suite as a parse failure (David's ruling
 * 2026-08-08, go-live phase-6 F1). Not a failure either — and never a block:
 * an empty node contributes zero commands to a child's replay, so its
 * children run normally.
 */
export interface TranscriptEndEvent extends RunEventEnvelope {
  type: 'transcript-end';
  file: string;
  status: 'passed' | 'failed' | 'error' | 'unreached' | 'skipped';
  passed: number;
  failed: number;
  expectedFailures: number;
  skipped: number;
  /** Milliseconds. */
  duration: number;
  /** Present exactly when `status` is `'error'`: why the transcript never ran. */
  errorMessage?: string;
  /**
   * Present exactly when `status` is `'unreached'`: the identity (`file`) of
   * the unit whose failure blocked this one — a path, or a tree line's id.
   */
  blockedBy?: string;
}

/**
 * One dimension of a bounded search's budget.
 *
 * The explorer's soundness contract (ADR-294) is that absence of findings is not
 * proof of absence — it claims "none found within N states / depth D / T
 * minutes", and **the budget is part of the report**. That is three dimensions
 * at once, which is why this is a list rather than a single limit.
 */
export interface BudgetUse {
  unit: 'states' | 'seconds' | 'depth' | 'commands';
  spent: number;
  limit: number;
}

/**
 * How far along the current work is. Optional and advisory — a consumer that
 * ignores every `progress` event still receives a complete, correct run.
 *
 * Cheap for a transcript run ("command 40 of 120"); mandatory in spirit for the
 * explorer, which runs for minutes and whose budget consumption IS its primary
 * live output.
 */
export interface ProgressEvent extends RunEventEnvelope {
  type: 'progress';
  scope: 'commands' | 'transcripts' | 'nodes' | 'states';
  done: number;
  /** Absent when the total is not knowable in advance (the explorer's case). */
  total?: number;
  /** Budget consumption, when the producer runs under one. */
  budgets?: BudgetUse[];
}

/** One declared point's coverage row (ADR-293 D15) inside a {@link CoverageEvent}. */
export interface CoveragePoint {
  /** The point's dotted name (ADR-293 D2). */
  name: string;
  /** Declared outcome classes. Absent = plain draw (no coverage classes, D4). */
  classes?: string[];
  /** Firing count over the run/chain — 0 = never fired. */
  fired: number;
  /** Classes observed at least once (drawn or forced — D8 reports class coverage). */
  observed?: string[];
  /** Declared classes never observed — the report's actionable column. */
  unobserved?: string[];
}

/**
 * The run's coverage report (ADR-293 D15 / ADR-294 D13): every declared point,
 * `catalog − fired`, and unobserved classes per point. One event per run —
 * coverage aggregates across a chain, never per transcript (D15). Emitted only
 * when the caller opts in (`--coverage`).
 */
export interface CoverageEvent extends RunEventEnvelope {
  type: 'coverage';
  /** Every declared point in scope, sorted by name. */
  points: CoveragePoint[];
  /** Count of points with `fired > 0`. */
  pointsFired: number;
  /** Count of points never fired (`catalog − fired`, D2). */
  pointsNeverFired: number;
  /** Total declared classes never observed, across all points. */
  classesUnobserved: number;
}

/**
 * A derived branch's verdict. Four values, never a boolean: `skipped` is a
 * limit of the arrange floor and `error` a harness fault, and neither is a
 * failure of the story (ADR-356 D5a). A consumer cannot construct "SKIPPED
 * counts as failed" from this shape, which is the point of it.
 */
export type DerivedBranchStatus = 'passed' | 'failed' | 'skipped' | 'error';

/**
 * One derived rule test's outcome (ADR-356 D1 to D3), emitted as the branch
 * completes. The enumerator's label and span identify the branch; nothing
 * here is keyed on a tree line, because a derived branch is an IR concept.
 */
export interface DerivedBranchEvent extends RunEventEnvelope {
  type: 'derived-branch';
  /** The enumerator's label (`vine · on pruning · when flowering`). */
  label: string;
  /** The clause's source span, or null when the compiler carried none. */
  span: Span | null;
  status: DerivedBranchStatus;
  /** Present exactly when `status` is `'skipped'`: the named arrange-floor shape. */
  shape?: string;
  /** Why it was skipped, what failed at parse, or what the engine threw. */
  detail?: string;
  /**
   * Present when `status` is `'failed'`: the first failing claim rendered
   * with its message, or the parse failure when no claim ran. One line, the
   * way `command-result`'s `failure` is one line.
   */
  failure?: string;
  /** The command typed, when one ran. */
  command?: string;
  /** The precondition expressions arranged before the command, in order. */
  arranged?: string[];
}

/** One declared branch the run did not exercise, for the summary's gap list. */
export interface DerivedBranchGap {
  label: string;
  status: 'skipped' | 'error';
  shape?: string;
  detail?: string;
  span: Span | null;
}

/** One declared ending, for the summary's unreached and unnamed lists. */
export interface DerivedEndingGap {
  /** The story's phrase key, or null for a `win`/`lose`/`kill` written without one. */
  id: string | null;
  statement: 'win' | 'lose' | 'kill';
  /** The statement's source line, or null when it carries no span. */
  line: number | null;
  /** The source file the line is in, relative to the main file; null for the main file. */
  file: string | null;
}

/**
 * The derived tier's report (ADR-356 D5): three ratios, each measured against
 * what the story declares, and every gap by its source site. One per run,
 * after every `derived-branch` and before `run-end`. Unnamed endings are
 * listed apart and never folded into the ratio, matching the CLI report.
 */
export interface DerivedRunSummaryEvent extends RunEventEnvelope {
  type: 'derived-summary';
  branches: {
    declared: number;
    exercised: number;
    passed: number;
    failed: number;
    gaps: DerivedBranchGap[];
  };
  endings: {
    declared: number;
    reached: number;
    unreached: DerivedEndingGap[];
    unnamed: DerivedEndingGap[];
  };
  rooms: {
    declared: number;
    entered: number;
    /** IR ids of declared rooms neither tier placed the player in. */
    unentered: string[];
  };
}

/** A claim's verdict (ADR-365 D6, ADR-397 D2): held, or unproven (left open). */
export type ClaimVerdictStatus = 'held' | 'unproven';

/**
 * How a claim's verdict was reached (ADR-367 D5): a played line reached the
 * state, a walk found a witness, the walk exhausted the set, or a budget
 * stopped the walk with the claim still open.
 */
export type ClaimSettledBy = 'line' | 'witness' | 'exhaustion' | 'budget';

/** One lock's check at the card it was taken on (ADR-367 D5, D6). */
export interface ClaimLock {
  lineId: string;
  /** The line's derived label, display only. */
  label: string;
  /** Typed turns from the root through the card. */
  turn: number;
  cardId?: string;
  outcome: 'held' | 'not-held' | 'unknown-claim';
  /** What was so instead, in the claim's words, when not held. */
  message?: string;
}

/**
 * One claim's verdict (ADR-365 D6; GH #555's claims row), emitted after the
 * derived tier and before `claims-summary`. The sentence the Testing tab
 * shows beside the verdict is built from these fields by one function both
 * the tab and the CLI report call, so the two cannot drift.
 */
export interface ClaimResultEvent extends RunEventEnvelope {
  type: 'claim-result';
  name: string;
  /** The predicate kind (`room`, `flag`, …). */
  kind: string;
  verdict: ClaimVerdictStatus;
  settledBy: ClaimSettledBy;
  /** The set the claim was walked under, as the report names it. */
  set: string;
  thingsInSet: number;
  inertInSet: number;
  /** The line and turn that reached it — present with `settledBy: 'line'`. */
  line?: { id: string; label: string; turn: number };
  /** The witness path — present with `settledBy: 'witness'`. */
  witness?: string[];
  depth?: number;
  /** The walk that left it open — present with `settledBy: 'budget'` when a walk ran. */
  stopped?: { reason: string; states: number };
  /** A tree run's floor stood under the claims (ADR-367 D5) — the sentence's vocabulary depends on it. */
  floored: boolean;
  /** Every lock on this claim the tree run checked, in run order. */
  locks?: ClaimLock[];
}

/** The claims tier's ratio (ADR-365 D6), once per run, after every `claim-result` and before `run-end`. */
export interface ClaimsSummaryEvent extends RunEventEnvelope {
  type: 'claims-summary';
  /** The fragment the manifest names. */
  source: string;
  declared: number;
  held: number;
  unproven: number;
  walks: number;
  totalWalkMs: number;
  seed?: number;
  floored: boolean;
}

/**
 * One passage a lens finding was read from, with its span resolved by
 * devkit's test command as the consumer (ADR-333 D2, ADR-408 D8): the lens
 * document's `LensSource` plus where the passage sits.
 */
export interface LensFindingSource extends LensSource {
  /**
   * The passage's whole region for a keyed source; the owner's declaration
   * for a source with no key (the literal sits there); null when the IR
   * carries neither.
   */
  span: Span | null;
  /**
   * The phrase's own span inside `span`, as the author wrote it (ADR-408 D2,
   * D9): found by world-index's words rule, clipped to the passage, with no
   * fallback. Absent, never null, when the phrase was not located — a source
   * with no key, a span whose file could not be read, or words not in the
   * passage. Present exactly when `length` is.
   */
  at?: Span;
  /**
   * The phrase's extent from `at`'s start to its end, in UTF-16 code units,
   * any line break inside it counted as the source writes it (ADR-408 D9,
   * Amendment 2). Present exactly when `at` is.
   */
  length?: number;
}

/**
 * One examinable-lens finding (ADR-408 D8), folded across the rooms it was
 * seen in: a phrase in the prose a player reads that the parser cannot use,
 * or that names a thing with no text. Emitted after the claims tier, one per
 * finding, before `lens-summary`. Never moves the exit code (D7).
 */
export interface LensFindingEvent extends RunEventEnvelope {
  type: 'lens-finding';
  lens: 'examinable';
  phrase: string;
  kind: ExaminableKind;
  /** The engine's message id or refusal reason the class was read from. */
  detail: string;
  /** False when the phrase's head noun is not a thing an author could implement. */
  thing: boolean;
  /** The display name of the thing that answered, when one did. */
  target?: string;
  /** The IR id of the thing that answered, when one did. */
  targetId?: string;
  /** The answering thing's declaration span; present with `targetId`, null when the IR carries none. */
  targetSpan?: Span | null;
  /** For a singular-plural finding: the form that did resolve. */
  resolvedForm?: string;
  /** For a singular-plural finding: what to write, as the lens document carries it. */
  suggestion?: SingularPluralSuggestion;
  /**
   * The card's edit (ADR-409 D7.4): the suggestion placed in the source by
   * devkit's test command, in the compose fix's shape, so a host applies it
   * as it applies a diagnostic's fix. Absent when the finding has no
   * suggestion or its place in the source was not found.
   */
  fix?: ComposeFix;
  sources: LensFindingSource[];
  /** The rooms it was seen in, by IR id, in the order the lens reached them. */
  rooms: LensRoomRef[];
}

/**
 * The examinable lens's soundness line (ADR-408 D8, ADR-322 D7), once per
 * run, after every `lens-finding` and before `run-end`. A run the lens
 * refused carries `refusal` and nothing it would have measured; a run it
 * made carries `reach`, `phrasesExecuted` and `counts`, and no `refusal`.
 */
export interface LensSummaryEvent extends RunEventEnvelope {
  type: 'lens-summary';
  lens: 'examinable';
  /** The seed the lens booted at: the tree document's. */
  seed: number;
  /** The tier's fixed time budget, in seconds. */
  maxSeconds: number;
  /**
   * Why the lens did not report: the one refusal line when the story's
   * language has no extractor (ADR-407 D6), or the reason a lens that could
   * not finish stopped, named.
   */
  refusal?: string;
  /** How far the lens got: rooms reached of declared, each room unreached with its reason, and why it stopped. */
  reach?: LensReach;
  phrasesExecuted?: number;
  /** Rows per class, keyed by `ExaminableKind`. */
  counts?: Record<string, number>;
}

/** Last event of every run: the aggregate and the process exit code. */
export interface RunEndEvent extends RunEventEnvelope {
  type: 'run-end';
  totalPassed: number;
  totalFailed: number;
  totalExpectedFailures: number;
  totalSkipped: number;
  /** Count of transcripts that ended `status: 'error'`. */
  totalErrors: number;
  /** Count of transcripts that never ran because an ancestor failed. */
  totalUnreached: number;
  totalDuration: number;
  /** The exit code the CLI returns: 0 pass, 1 fail/error, 2 defect, 3 load error. */
  exitCode: number;
}

/**
 * One line of the run-event stream. Discriminate on `type`.
 *
 * A future `finding` event — the explorer's real output — is deliberately NOT
 * declared here. Its shape is not knowable until the explorer exists, and
 * inventing one now would pin a guess. Adding a variant is additive for every
 * producer and requires only that consumers ignore what they do not recognise,
 * which is the contract `isRunEvent` already implies.
 */
export type RunEvent =
  | RunStartEvent
  | PhaseEvent
  | TranscriptStartEvent
  | CommandResultEvent
  | TranscriptEndEvent
  | ProgressEvent
  | CoverageEvent
  | DerivedBranchEvent
  | DerivedRunSummaryEvent
  | ClaimResultEvent
  | ClaimsSummaryEvent
  | LensFindingEvent
  | LensSummaryEvent
  | RunEndEvent;

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

function isStringArray(v: unknown): boolean {
  return Array.isArray(v) && v.every((entry) => typeof entry === 'string');
}

/**
 * Shared preamble: the version gate plus the envelope every event carries.
 * Rejects unknown `schemaVersion`s loudly rather than best-guessing a shape.
 */
function hasEnvelopeAndType(v: Record<string, unknown>, type: string): boolean {
  return (
    v.schemaVersion === RUN_EVENT_SCHEMA_VERSION &&
    v.type === type &&
    typeof v.seq === 'number' &&
    typeof v.elapsedMs === 'number'
  );
}

/** Narrow a value to a valid {@link RunStartEvent}. */
export function isRunStartEvent(value: unknown): value is RunStartEvent {
  if (!isObject(value)) return false;
  return (
    hasEnvelopeAndType(value, 'run-start') &&
    (value.mode === 'tests' || value.mode === 'chain' || value.mode === 'tree' || value.mode === 'explore') &&
    (value.transcriptCount === undefined || typeof value.transcriptCount === 'number')
  );
}

/** Narrow a value to a valid {@link PhaseEvent}. */
export function isPhaseEvent(value: unknown): value is PhaseEvent {
  if (!isObject(value)) return false;
  return (
    hasEnvelopeAndType(value, 'phase') &&
    (value.name === 'compile' || value.name === 'load' || value.name === 'assemble' || value.name === 'execute') &&
    (value.status === 'started' || value.status === 'finished') &&
    (value.detail === undefined || typeof value.detail === 'string')
  );
}

/** Narrow a value to a valid {@link TranscriptStartEvent}. */
export function isTranscriptStartEvent(value: unknown): value is TranscriptStartEvent {
  if (!isObject(value)) return false;
  return (
    hasEnvelopeAndType(value, 'transcript-start') &&
    typeof value.file === 'string' &&
    (value.label === undefined || typeof value.label === 'string') &&
    typeof value.index === 'number' &&
    (value.commandCount === undefined || typeof value.commandCount === 'number') &&
    (value.parent === undefined || typeof value.parent === 'string') &&
    (value.replayed === undefined || typeof value.replayed === 'boolean') &&
    (value.world === undefined || isWorldSnapshot(value.world))
  );
}

/** Narrow a value to a valid {@link CommandResultEvent}. */
export function isCommandResultEvent(value: unknown): value is CommandResultEvent {
  if (!isObject(value)) return false;
  return (
    hasEnvelopeAndType(value, 'command-result') &&
    typeof value.file === 'string' &&
    typeof value.line === 'number' &&
    typeof value.input === 'string' &&
    typeof value.passed === 'boolean' &&
    typeof value.expectedFailure === 'boolean' &&
    typeof value.skipped === 'boolean' &&
    (value.cardId === undefined || typeof value.cardId === 'string') &&
    (value.error === undefined || typeof value.error === 'string') &&
    (value.actualOutput === undefined || typeof value.actualOutput === 'string') &&
    (value.turn === undefined || typeof value.turn === 'number') &&
    (value.ending === undefined ||
      value.ending === 'victory' ||
      value.ending === 'defeat' ||
      value.ending === 'quit') &&
    (value.failure === undefined || typeof value.failure === 'string') &&
    (value.world === undefined || isWorldSnapshot(value.world)) &&
    (value.assertionResults === undefined || isAssertionOutcomeArray(value.assertionResults)) &&
    (value.cause === undefined || isCommandCause(value.cause))
  );
}

/** Narrow a value to a valid {@link CommandCause}. */
export function isCommandCause(value: unknown): value is CommandCause {
  if (!isObject(value)) return false;
  return (
    (value.kind === 'placed-nowhere' || value.kind === 'not-wearable') &&
    typeof value.entity === 'string' &&
    typeof value.name === 'string' &&
    typeof value.word === 'string' &&
    typeof value.says === 'string' &&
    typeof value.fix === 'string'
  );
}

/** Narrow a value to a valid {@link AssertionOutcome} array. */
function isAssertionOutcomeArray(value: unknown): value is AssertionOutcome[] {
  return (
    Array.isArray(value) &&
    value.every(
      (entry) =>
        isObject(entry) &&
        typeof entry.description === 'string' &&
        typeof entry.passed === 'boolean' &&
        (entry.message === undefined || typeof entry.message === 'string'),
    )
  );
}

/** Narrow a value to a valid {@link WorldEntityRef}. */
function isWorldEntityRef(value: unknown): value is WorldEntityRef {
  if (!isObject(value)) return false;
  return typeof value.name === 'string' && typeof value.token === 'string';
}

/** Narrow a value to a valid {@link WorldSnapshot}. */
function isWorldSnapshot(value: unknown): value is WorldSnapshot {
  if (!isObject(value)) return false;
  return (
    (value.location === undefined || isWorldEntityRef(value.location)) &&
    Array.isArray(value.inventory) &&
    value.inventory.every(isWorldEntityRef)
  );
}

/** Narrow a value to a valid {@link TranscriptEndEvent}. */
export function isTranscriptEndEvent(value: unknown): value is TranscriptEndEvent {
  if (!isObject(value)) return false;
  return (
    hasEnvelopeAndType(value, 'transcript-end') &&
    typeof value.file === 'string' &&
    (value.status === 'passed' ||
      value.status === 'failed' ||
      value.status === 'error' ||
      value.status === 'unreached' ||
      value.status === 'skipped') &&
    typeof value.passed === 'number' &&
    typeof value.failed === 'number' &&
    typeof value.expectedFailures === 'number' &&
    typeof value.skipped === 'number' &&
    typeof value.duration === 'number' &&
    (value.errorMessage === undefined || typeof value.errorMessage === 'string') &&
    (value.blockedBy === undefined || typeof value.blockedBy === 'string')
  );
}

/** Narrow a value to a valid {@link BudgetUse}. */
function isBudgetUse(value: unknown): value is BudgetUse {
  if (!isObject(value)) return false;
  return (
    (value.unit === 'states' || value.unit === 'seconds' || value.unit === 'depth' || value.unit === 'commands') &&
    typeof value.spent === 'number' &&
    typeof value.limit === 'number'
  );
}

/** Narrow a value to a valid {@link ProgressEvent}. */
export function isProgressEvent(value: unknown): value is ProgressEvent {
  if (!isObject(value)) return false;
  return (
    hasEnvelopeAndType(value, 'progress') &&
    (value.scope === 'commands' ||
      value.scope === 'transcripts' ||
      value.scope === 'nodes' ||
      value.scope === 'states') &&
    typeof value.done === 'number' &&
    (value.total === undefined || typeof value.total === 'number') &&
    (value.budgets === undefined || (Array.isArray(value.budgets) && value.budgets.every(isBudgetUse)))
  );
}

/** Narrow a value to a valid {@link CoveragePoint}. */
function isCoveragePoint(value: unknown): value is CoveragePoint {
  if (!isObject(value)) return false;
  return (
    typeof value.name === 'string' &&
    typeof value.fired === 'number' &&
    (value.classes === undefined || isStringArray(value.classes)) &&
    (value.observed === undefined || isStringArray(value.observed)) &&
    (value.unobserved === undefined || isStringArray(value.unobserved))
  );
}

/** Narrow a value to a valid {@link CoverageEvent}. */
export function isCoverageEvent(value: unknown): value is CoverageEvent {
  if (!isObject(value)) return false;
  return (
    hasEnvelopeAndType(value, 'coverage') &&
    Array.isArray(value.points) &&
    value.points.every(isCoveragePoint) &&
    typeof value.pointsFired === 'number' &&
    typeof value.pointsNeverFired === 'number' &&
    typeof value.classesUnobserved === 'number'
  );
}

/** Narrow a value to a valid {@link Span} — the compiler's shape, no more. */
function isSpan(value: unknown): value is Span {
  if (!isObject(value)) return false;
  return (
    (value.file === undefined || typeof value.file === 'string') &&
    typeof value.line === 'number' &&
    typeof value.column === 'number' &&
    typeof value.endLine === 'number' &&
    typeof value.endColumn === 'number'
  );
}

function isSpanOrNull(value: unknown): boolean {
  return value === null || isSpan(value);
}

function isDerivedBranchStatus(value: unknown): value is DerivedBranchStatus {
  return value === 'passed' || value === 'failed' || value === 'skipped' || value === 'error';
}

/** Narrow a value to a valid {@link DerivedBranchEvent}. */
export function isDerivedBranchEvent(value: unknown): value is DerivedBranchEvent {
  if (!isObject(value)) return false;
  return (
    hasEnvelopeAndType(value, 'derived-branch') &&
    typeof value.label === 'string' &&
    'span' in value &&
    isSpanOrNull(value.span) &&
    isDerivedBranchStatus(value.status) &&
    (value.shape === undefined || typeof value.shape === 'string') &&
    (value.detail === undefined || typeof value.detail === 'string') &&
    (value.failure === undefined || typeof value.failure === 'string') &&
    (value.command === undefined || typeof value.command === 'string') &&
    (value.arranged === undefined || isStringArray(value.arranged))
  );
}

/** Narrow a value to a valid {@link DerivedBranchGap}. */
function isDerivedBranchGap(value: unknown): value is DerivedBranchGap {
  if (!isObject(value)) return false;
  return (
    typeof value.label === 'string' &&
    (value.status === 'skipped' || value.status === 'error') &&
    (value.shape === undefined || typeof value.shape === 'string') &&
    (value.detail === undefined || typeof value.detail === 'string') &&
    'span' in value &&
    isSpanOrNull(value.span)
  );
}

/** Narrow a value to a valid {@link DerivedEndingGap}. */
function isDerivedEndingGap(value: unknown): value is DerivedEndingGap {
  if (!isObject(value)) return false;
  return (
    (value.id === null || typeof value.id === 'string') &&
    (value.statement === 'win' || value.statement === 'lose' || value.statement === 'kill') &&
    (value.line === null || typeof value.line === 'number') &&
    (value.file === null || typeof value.file === 'string')
  );
}

/** Narrow a value to a valid {@link DerivedRunSummaryEvent}. */
export function isDerivedRunSummaryEvent(value: unknown): value is DerivedRunSummaryEvent {
  if (!isObject(value)) return false;
  if (!hasEnvelopeAndType(value, 'derived-summary')) return false;
  const { branches, endings, rooms } = value;
  if (!isObject(branches) || !isObject(endings) || !isObject(rooms)) return false;
  return (
    typeof branches.declared === 'number' &&
    typeof branches.exercised === 'number' &&
    typeof branches.passed === 'number' &&
    typeof branches.failed === 'number' &&
    Array.isArray(branches.gaps) &&
    branches.gaps.every(isDerivedBranchGap) &&
    typeof endings.declared === 'number' &&
    typeof endings.reached === 'number' &&
    Array.isArray(endings.unreached) &&
    endings.unreached.every(isDerivedEndingGap) &&
    Array.isArray(endings.unnamed) &&
    endings.unnamed.every(isDerivedEndingGap) &&
    typeof rooms.declared === 'number' &&
    typeof rooms.entered === 'number' &&
    isStringArray(rooms.unentered)
  );
}

/** Narrow a value to a valid {@link ClaimLock}. */
function isClaimLock(value: unknown): value is ClaimLock {
  if (!isObject(value)) return false;
  return (
    typeof value.lineId === 'string' &&
    typeof value.label === 'string' &&
    typeof value.turn === 'number' &&
    (value.cardId === undefined || typeof value.cardId === 'string') &&
    (value.outcome === 'held' || value.outcome === 'not-held' || value.outcome === 'unknown-claim') &&
    (value.message === undefined || typeof value.message === 'string')
  );
}

/** Narrow a value to a valid {@link ClaimResultEvent}. */
export function isClaimResultEvent(value: unknown): value is ClaimResultEvent {
  if (!isObject(value)) return false;
  const line = value.line;
  const stopped = value.stopped;
  return (
    hasEnvelopeAndType(value, 'claim-result') &&
    typeof value.name === 'string' &&
    typeof value.kind === 'string' &&
    (value.verdict === 'held' || value.verdict === 'unproven') &&
    (value.settledBy === 'line' || value.settledBy === 'witness' || value.settledBy === 'exhaustion' || value.settledBy === 'budget') &&
    typeof value.set === 'string' &&
    typeof value.thingsInSet === 'number' &&
    typeof value.inertInSet === 'number' &&
    (line === undefined || (isObject(line) && typeof line.id === 'string' && typeof line.label === 'string' && typeof line.turn === 'number')) &&
    (value.witness === undefined || isStringArray(value.witness)) &&
    (value.depth === undefined || typeof value.depth === 'number') &&
    (stopped === undefined || (isObject(stopped) && typeof stopped.reason === 'string' && typeof stopped.states === 'number')) &&
    typeof value.floored === 'boolean' &&
    (value.locks === undefined || (Array.isArray(value.locks) && value.locks.every(isClaimLock)))
  );
}

/** Narrow a value to a valid {@link ClaimsSummaryEvent}. */
export function isClaimsSummaryEvent(value: unknown): value is ClaimsSummaryEvent {
  if (!isObject(value)) return false;
  return (
    hasEnvelopeAndType(value, 'claims-summary') &&
    typeof value.source === 'string' &&
    typeof value.declared === 'number' &&
    typeof value.held === 'number' &&
    typeof value.unproven === 'number' &&
    typeof value.walks === 'number' &&
    typeof value.totalWalkMs === 'number' &&
    (value.seed === undefined || typeof value.seed === 'number') &&
    typeof value.floored === 'boolean'
  );
}

const EXAMINABLE_KINDS: readonly ExaminableKind[] = ['resolved-described', 'resolved-default', 'not-in-scope', 'singular-plural', 'ambiguous', 'unclassified'];

function isSingularPluralSuggestion(value: unknown): value is SingularPluralSuggestion {
  return isObject(value) && (value.where === 'declaration' || value.where === 'aka') && typeof value.text === 'string' && value.text.length > 0;
}

function isExaminableKind(value: unknown): value is ExaminableKind {
  return typeof value === 'string' && (EXAMINABLE_KINDS as readonly string[]).includes(value);
}

/** Narrow a value to a valid {@link LensFindingSource}. */
function isLensFindingSource(value: unknown): value is LensFindingSource {
  if (!isObject(value)) return false;
  return (
    (value.key === null || typeof value.key === 'string') &&
    (value.kind === 'description' || value.kind === 'first-visit' || value.kind === 'state') &&
    (value.ownerId === null || typeof value.ownerId === 'string') &&
    typeof value.ownerName === 'string' &&
    'span' in value &&
    isSpanOrNull(value.span) &&
    isPhrasePlace(value.at, value.length)
  );
}

/**
 * A source's phrase place: `at` and `length` both absent, or both present —
 * a valid span and a positive whole number of UTF-16 code units.
 */
function isPhrasePlace(at: unknown, length: unknown): boolean {
  if (at === undefined && length === undefined) return true;
  return isSpan(at) && typeof length === 'number' && Number.isInteger(length) && length > 0;
}

function isLensRoomRef(value: unknown): value is LensRoomRef {
  return isObject(value) && typeof value.roomId === 'string' && typeof value.room === 'string';
}

function isUnreachedRoom(value: unknown): value is UnreachedRoom {
  return isObject(value) && typeof value.roomId === 'string' && typeof value.room === 'string' && typeof value.reason === 'string';
}

function isLensReach(value: unknown): value is LensReach {
  if (!isObject(value)) return false;
  return (
    typeof value.roomsReached === 'number' &&
    typeof value.roomsDeclared === 'number' &&
    Array.isArray(value.unreached) &&
    value.unreached.every(isUnreachedRoom) &&
    typeof value.commandsTyped === 'number' &&
    typeof value.ms === 'number' &&
    typeof value.maxSeconds === 'number' &&
    (value.stoppedBy === 'every-route' || value.stoppedBy === 'budget')
  );
}

function isCountMap(value: unknown): value is Record<string, number> {
  return isObject(value) && Object.values(value).every((count) => typeof count === 'number');
}

/** Narrow a value to a valid {@link LensFindingEvent}. */
export function isLensFindingEvent(value: unknown): value is LensFindingEvent {
  if (!isObject(value)) return false;
  return (
    hasEnvelopeAndType(value, 'lens-finding') &&
    value.lens === 'examinable' &&
    typeof value.phrase === 'string' &&
    isExaminableKind(value.kind) &&
    typeof value.detail === 'string' &&
    typeof value.thing === 'boolean' &&
    (value.target === undefined || typeof value.target === 'string') &&
    (value.targetId === undefined || typeof value.targetId === 'string') &&
    (value.targetSpan === undefined || isSpanOrNull(value.targetSpan)) &&
    (value.resolvedForm === undefined || typeof value.resolvedForm === 'string') &&
    (value.suggestion === undefined || isSingularPluralSuggestion(value.suggestion)) &&
    (value.fix === undefined || isComposeFix(value.fix)) &&
    Array.isArray(value.sources) &&
    value.sources.every(isLensFindingSource) &&
    Array.isArray(value.rooms) &&
    value.rooms.every(isLensRoomRef)
  );
}

/**
 * Narrow a value to a valid {@link LensSummaryEvent}: exactly one of a
 * refusal or the measurements (reach, phrases, counts) is present.
 */
export function isLensSummaryEvent(value: unknown): value is LensSummaryEvent {
  if (!isObject(value)) return false;
  if (!(hasEnvelopeAndType(value, 'lens-summary') && value.lens === 'examinable' && typeof value.seed === 'number' && typeof value.maxSeconds === 'number')) return false;
  const measured = value.reach !== undefined || value.phrasesExecuted !== undefined || value.counts !== undefined;
  if (value.refusal !== undefined) return typeof value.refusal === 'string' && !measured;
  return isLensReach(value.reach) && typeof value.phrasesExecuted === 'number' && isCountMap(value.counts);
}

/** Narrow a value to a valid {@link RunEndEvent}. */
export function isRunEndEvent(value: unknown): value is RunEndEvent {
  if (!isObject(value)) return false;
  return (
    hasEnvelopeAndType(value, 'run-end') &&
    typeof value.totalPassed === 'number' &&
    typeof value.totalFailed === 'number' &&
    typeof value.totalExpectedFailures === 'number' &&
    typeof value.totalSkipped === 'number' &&
    typeof value.totalErrors === 'number' &&
    typeof value.totalUnreached === 'number' &&
    typeof value.totalDuration === 'number' &&
    typeof value.exitCode === 'number'
  );
}

/**
 * Narrow one untrusted NDJSON line to a valid {@link RunEvent} at the decode
 * boundary. Rejects unknown `schemaVersion`s and unknown event types.
 */
export function isRunEvent(value: unknown): value is RunEvent {
  return (
    isRunStartEvent(value) ||
    isPhaseEvent(value) ||
    isTranscriptStartEvent(value) ||
    isCommandResultEvent(value) ||
    isTranscriptEndEvent(value) ||
    isProgressEvent(value) ||
    isCoverageEvent(value) ||
    isDerivedBranchEvent(value) ||
    isDerivedRunSummaryEvent(value) ||
    isClaimResultEvent(value) ||
    isClaimsSummaryEvent(value) ||
    isLensFindingEvent(value) ||
    isLensSummaryEvent(value) ||
    isRunEndEvent(value)
  );
}
