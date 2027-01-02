/**
 * types.ts — the shared shapes of both testing runtimes: parsed transcripts,
 * claims, run configuration, golden recordings, results, and runner options.
 *
 * One type set for two worlds (ADR-340 D1): the text-transcript runner here
 * and `@sharpee/branch-tester`'s tree runner build and read the same
 * `Transcript`, `Assertion`, `CommandResult`, and `RunnerOptions`. Fields one
 * world never sets are optional and say which world sets them (the golden
 * tier's `tier`/`goldenPath`, the tree world's `turn`/`ending`/`world`).
 * Type-only beyond `@sharpee/core`'s force spec, so the browser bundle can
 * import it.
 *
 * Public interface: every exported type. Owner context: transcript-tester
 * (testing tooling).
 */

import type { CharacterWordRead, StatePinRead } from '@sharpee/story-loader/pin-grammar';
import type { RandomForceSpec } from '@sharpee/core';
import type { CommandCause } from '@sharpee/ide-protocol';
import type { CoverageTracker } from './coverage.js';

// ============================================================================
// Directive Types
// ============================================================================

/**
 * Directive kinds surviving ADR-294 D4. The control-flow/condition layer
 * (IF, WHILE, RETRY, DO/UNTIL, REQUIRES, ENSURES, NAVIGATE) is removed
 * grammar — the parser rejects those forms as named errors. GOAL survives
 * as pure structural annotation (a section label; nothing is evaluated).
 */
export type DirectiveType =
  | 'goal'        // [GOAL: name] — structural label only
  | 'end_goal'    // [END GOAL]
  | 'save'        // $save <name>
  | 'restore'     // $restore <name>
  | 'test-command'; // $teleport, $take, $kill, etc. (ext-testing)

/**
 * A directive in the transcript
 */
export interface Directive {
  type: DirectiveType;
  lineNumber: number;
  goalName?: string;    // For GOAL: the goal name
  saveName?: string;    // For SAVE/RESTORE: the checkpoint name
  testCommand?: string; // For test-command: the full $command input (e.g., "$teleport kitchen")
}

/**
 * A goal segment — a named section of the transcript (structural only;
 * ADR-294 D4 removed the REQUIRES/ENSURES condition layer).
 */
export interface GoalDefinition {
  name: string;
  lineNumber: number;
  startIndex: number;   // Index in items array where goal content starts
  endIndex: number;     // Index in items array where goal ends
}

/**
 * A comment annotation from the transcript (# lines)
 */
export interface TranscriptComment {
  lineNumber: number;
  text: string;
}

/**
 * A transcript item - either a command, directive, or comment
 */
export interface TranscriptItem {
  type: 'command' | 'directive' | 'comment';
  command?: TranscriptCommand;
  directive?: Directive;
  comment?: TranscriptComment;
}

// ============================================================================
// Original Types
// ============================================================================

/**
 * Header metadata from a transcript file
 */
export interface TranscriptHeader {
  title?: string;
  story?: string;
  /** Optional story sub-entry to load (e.g. `v16` → dist/v16.js). ADR-180. */
  entry?: string;
  author?: string;
  description?: string;
  /**
   * Parent transcript's filename stem (ADR-302 D1) — this transcript begins in
   * the state its parent ended in. Absent means a root: a fresh game. Set by
   * the tree world only.
   *
   * **A stem, not a path**: no `.transcript` extension, no directory
   * component, and no way to address a point *inside* the parent. There is no
   * `at <n>` form and never will be — a parent is always a whole file, which
   * is what makes D14's rename a mechanical operation rather than a
   * renumbering.
   */
  continues?: string;
  [key: string]: string | undefined;
}

// ============================================================================
// Run configuration and golden recordings (ADR-294)
// ============================================================================

/**
 * Parsed, validated run configuration from the transcript header (ADR-294 D3).
 *
 * The parser always attaches one to the transcript with defaults applied, so
 * consumers never re-derive defaults from the raw header map.
 */
export interface TranscriptRunConfig {
  /**
   * Pinned seeds: one entry from `seed: N`, several from `seeds: A, B` (D8 —
   * each seed gets its own recording). Empty when the transcript pins nothing
   * (legal in the assertion tier; a golden transcript must pin at least one).
   */
  seeds: number[];
  /** Channels the recording scopes to (D15). Default: `[]` (ADR-300 D8). */
  channels: string[];
  /** Record the event stream alongside prose (D6). Default: `false`. */
  events: boolean;
  /** Locale the recording is bound to (D19). Absent = the story's primary. */
  locale?: string;
  /**
   * Declared outcome forces (ADR-293 D8/D9, surfaced per ADR-294 D13), as
   * canonical `point[#occurrence]=CLASS` strings — the provenance form.
   * Parsed and validated by the parser; the structured specs live in
   * `forceSpecs`.
   */
  forces: string[];
  /**
   * Structured force specs the runner loads into the engine (ADR-293 D8/D9).
   * Transcript forces are always mode `once` (D9's transcript default).
   * Present only when the transcript declares forces, so a force-less
   * transcript's config stays byte-identical to its pre-Phase-C parse.
   */
  forceSpecs?: RandomForceSpec[];
  /** Line the `forces:` header field appeared on, for load-error reporting. */
  forcesLineNumber?: number;
  /**
   * Per-point starting-seed overrides (ADR-293 D11), from the `point-seed:`
   * header field. Present only when the transcript declares overrides.
   */
  pointSeeds?: Array<{ point: string; seed: number }>;
  /** Line the `point-seed:` header field appeared on, for error reporting. */
  pointSeedsLineNumber?: number;
  /**
   * Presence presentation (ADR-328 D3), from the `presence:` header field.
   * Absent = the platform default (an `absent` entry is hidden, so goldens
   * mean what a player sees). `omniscient` shows every actor emission
   * labelled by location — for testing NPC behaviour off-stage.
   */
  presence?: 'default' | 'omniscient';
}

/**
 * Provenance header of a `.golden` recording (ADR-294 D3/D7).
 *
 * A replay whose runtime disagrees with any of these fails with the named
 * "stale recording — re-bless" error, never a raw content diff.
 */
export interface GoldenProvenance {
  /** Source transcript filename the recording was made from. */
  transcript: string;
  /** Story name the recording was made against. */
  story: string;
  /** The seed the session was pinned to. One recording per seed (D8). */
  seed: number;
  /** `SEED_DERIVATION_VERSION` at record time (ADR-293). */
  derivation: number;
  /** Save-format version at record time (e.g. `3.0.0`). */
  saveFormat: string;
  /** Channels captured by this recording (D15). */
  channels: string[];
  /** Whether the recording includes event lines (D6). */
  events: boolean;
  /** Locale the recorded prose is bound to (D19). */
  locale: string;
  /** Forces the recording was made under (D13). Serialized as `(none)` when empty. */
  forces: string[];
  /**
   * Point-seed overrides the recording was made under (ADR-293 D11), as
   * `point=seed` strings. OPTIONAL in the format: the `point-seeds:` line is
   * written only when non-empty, so pre-Phase-C recordings stay valid, and
   * absence parses as empty.
   */
  pointSeeds?: string[];
}

/**
 * One recorded event line (`• type {json}`) inside a golden turn.
 *
 * The JSON payload is kept as its raw string so a parse → serialize round
 * trip is byte-faithful (re-stringifying could reorder keys or reformat
 * numbers, which would show up as phantom recording diffs).
 */
export interface GoldenEvent {
  type: string;
  json: string;
}

/** One recorded turn: the command and its output, verbatim (ADR-294 D7). */
export interface GoldenTurn {
  /** The command as typed, without the `> ` prefix. */
  command: string;
  /** Recorded output lines, verbatim — blank lines and indentation preserved. */
  output: string[];
  /** Present only when the recording's provenance says `events: true`. */
  events?: GoldenEvent[];
  /**
   * Declared non-`main` channel captures (ADR-294 D15): flattened lines per
   * channel id, in emission order. Present only when the provenance declares
   * channels beyond `main` AND the channel emitted this turn — a declared
   * channel that emitted nothing has no key (sparse; absence is diffed).
   */
  channels?: Record<string, string[]>;
}

/** A parsed `.golden` recording: provenance plus the recorded turns. */
export interface GoldenRecording {
  provenance: GoldenProvenance;
  turns: GoldenTurn[];
}

/**
 * A single assertion about command output, events, or state.
 *
 * The retained assertion-tier DSL (ADR-294 D2): exact match, contains,
 * not-contains, expected failure, skip/todo, and the event/state pins.
 * The fuzzy forms (`ok-any`, `contains_any`, `matches`) are removed
 * grammar — at a pinned seed there is exactly one output.
 */
export interface Assertion {
  type: 'ok' | 'ok-contains' | 'ok-not-contains'
      | 'fail' | 'skip' | 'todo'
      | 'event-assert' | 'state-assert' | 'ending-assert' | 'lock-assert'
      | 'channel-contains' | 'channel-not-contains'
      | 'channel-is' | 'channel-is-not' | 'channel-absent' | 'channel-present';
  /**
   * For contains/not-contains, the text. For `lock-assert` (ADR-367 D6),
   * the locked claim's name: the tree walker records a card's lock verdicts
   * as assertions of this type, evaluated by the claims floor against the
   * world, never by the assertion core, and with no `.transcript` spelling.
   */
  value?: string;
  reason?: string;     // For fail/todo

  /**
   * The ending id an `ending-assert` claim expects the world's Ending to
   * carry (ADR-356 D4): the id the story's `win`/`lose` statement named
   * (its `messageId`) or its `kill` statement named (its `cause`). The
   * claim holds when the story has ended and the Ending carries this id;
   * it is the END STATE card's own claim, synthesized by the tree walker,
   * and has no `.transcript` spelling.
   */
  endingId?: string;

  /**
   * Channel this assertion reads, for the `channel-*` forms.
   *
   * `[OK: contains "…"]` reads the main prose, which is where a command's
   * response goes. Everything else the story says — the banner, the prologue,
   * the status line — travels on its own channel, and naming one here is how a
   * transcript asserts on it. Must be declared in the transcript's `channels:`
   * header, or there is nothing captured to read.
   */
  channelId?: string;

  /**
   * Dotted path into a record channel's value (ADR-300 D13).
   *
   * `[CHANNEL: banner.title, …]` addresses the `title` member of the `banner`
   * channel's record, so a test names the piece it means instead of
   * substring-matching a flattened rendering of the whole thing. Empty for an
   * assertion about the channel's value as a whole.
   *
   * A path segment that lands on a LIST matches if any element matches — a
   * `credits` list has no useful index for a test to name, and asserting on
   * position would fail whenever an author adds a name.
   */
  channelPath?: string[];

  /**
   * Expected scalar for the `channel-is` / `channel-is-not` forms, already
   * typed: a number when the transcript wrote a bare number, a string when it
   * wrote a quoted one. The distinction is load-bearing — `is 5` against a
   * text channel carrying `"5"` is a wrong-type failure, not a match
   * (ADR-300 D13).
   */
  channelExpected?: string | number | boolean;

  // Event assertions
  assertTrue?: boolean;         // For event-assert and state-assert: true = must exist, false = must not exist
  eventPosition?: number;       // For event-assert: optional 1-based position (omit for "any position")
  eventType?: string;           // For event-assert: the event type to match
  eventData?: Record<string, any>; // For event-assert: data properties to match

  // State assertions
  stateExpression?: string;     // For state-assert: the expression to evaluate (e.g., "egg.location = thief")

  /**
   * Literal `text` block content (ADR-287 D1), one entry per line,
   * uninterpreted — brackets, `>`, `#`, quotes, blank lines and leading
   * whitespace all survive verbatim. Storage is byte-faithful even though
   * MATCHING normalizes; that distinction is why the block delimiter is a
   * keyword and not indentation.
   *
   * Set only on `ok` (exact match against the block) and payload-less
   * `ok-contains` (the block is the fragment). Stored separately from
   * `TranscriptCommand.expectedOutput` so D1's "a block or a classic block,
   * never both" stays checkable rather than conflated.
   */
  block?: string[];

  /**
   * Line of the assertion tag this block hangs off, for failure display.
   *
   * Deliberately set ONLY on block assertions: stamping every assertion would
   * change the parse of all 182 existing transcripts and break ADR-287 D2's
   * byte-identical guarantee (tests/parse-baseline.test.ts).
   */
  lineNumber?: number;
}

/**
 * A structural problem found while parsing, carrying the line it occurred on.
 *
 * These cannot be recovered from a finished AST — an unclosed block leaves no
 * trace once parsing has swallowed the rest of the file — so the parser records
 * them as it goes and `validateTranscript` merges them into its report.
 */
export interface ParseError {
  lineNumber: number;
  message: string;
}

/**
 * A single command with its expected output and assertions
 */
export interface TranscriptCommand {
  lineNumber: number;
  input: string;
  expectedOutput: string[];
  assertions: Assertion[];
  /**
   * The id of the tree card this command came from (ADR-357 D9). Set by the
   * tree walker, which builds a transcript per line from cards that carry
   * stable ids; a `.transcript` file has no cards and never sets it. Rides
   * the result so a consumer lands on the card without re-deriving the
   * walker's command-to-card rule.
   */
  cardId?: string;
}

/**
 * A fully parsed transcript file
 */
export interface Transcript {
  filePath: string;
  header: TranscriptHeader;
  commands: TranscriptCommand[];         // Legacy: just commands (for backwards compat)
  items?: TranscriptItem[];              // New: commands + directives in order

  /**
   * Assertions about the game's opening, written above the first command.
   *
   * The banner and the prologue happen before anything is typed, so an
   * assertion about them has no command to hang off. These run once, against
   * what the story emitted on the way up. Absent when the transcript makes no
   * claim about the opening, which is nearly all of them.
   */
  opening?: Assertion[];
  /**
   * The id of the tree card whose claims `opening` holds (ADR-357 D9). The
   * runner puts it on the `(opening)` row it synthesizes, so that row names
   * its card like every typed command does. Absent for `.transcript` files.
   */
  openingCardId?: string;
  goals?: GoalDefinition[];              // Parsed goal segments
  comments: string[];

  /**
   * Structural parse failures (ADR-287 AC4), surfaced via `validateTranscript`.
   *
   * Absent — not an empty array — when the file parsed cleanly, so a clean
   * transcript's AST is byte-identical to its pre-block parse (ADR-287 D2).
   */
  parseErrors?: ParseError[];

  /**
   * Config header keys this transcript DECLARED, in declaration order
   * (ADR-302 D8). Set by the tree world only.
   *
   * Needed because `config` always carries defaults, so a field's value cannot
   * say whether the author wrote it: `channels: []` means both "declared
   * empty" and "not declared". Inheritance has to distinguish them — a child
   * that says nothing takes its parent's, a child that says something takes
   * its own — so the declaration itself is recorded rather than inferred.
   */
  declaredConfigKeys?: string[];

  /**
   * Master seed pinned by the `seed:` header field (ADR-293 D14 as amended by
   * ADR-294 D3 — the body-positional `[SEED:]` directive is a parse error).
   * Set only by the singular `seed:` form; a `seeds:` matrix (D8) lives in
   * `config.seeds` and is threaded per-recording by the runner. In a chain,
   * only the first transcript's seed is honored — the CLI rejects a pin on a
   * later chain member as a loud error.
   */
  seed?: number;
  /** Line the `seed:` header field appeared on, for chain-rule error reporting. */
  seedLineNumber?: number;

  /**
   * Validated run configuration from the header (ADR-294 D3), defaults
   * applied. Always set by the parser; optional only so hand-built
   * transcript literals in older tests keep compiling.
   */
  config?: TranscriptRunConfig;
}

/**
 * Snapshot of an entity's traits at the time of event capture.
 * Used by --emit-traits to show trait state for entities referenced in events.
 */
export interface EntityTraitSnapshot {
  entityId: string;
  traits: Record<string, Record<string, any>>;
  /** Set for a room the player does not remember having been in. The formatter has no world to ask. */
  unvisited?: true;
}

/**
 * Simplified event info for test results
 */
export interface TestEventInfo {
  type: string;
  data: Record<string, any>;
  /** Trait snapshots for entities referenced in event data. Only populated with --emit-traits. */
  entityTraits?: EntityTraitSnapshot[];
}

/**
 * Result of running a single command
 */
export interface CommandResult {
  command: TranscriptCommand;
  actualOutput: string;
  actualEvents: TestEventInfo[];
  passed: boolean;
  expectedFailure: boolean;  // Was marked [FAIL]
  skipped: boolean;          // Was marked [SKIP] or [TODO]
  assertionResults: AssertionResult[];
  error?: string;

  /**
   * Golden replay divergence (ADR-294 D1): the recorded output and the
   * actual output for this turn, verbatim. Present exactly when a golden
   * diff failed this command; the reporter renders the line diff.
   */
  diff?: { recorded: string[]; actual: string[] };

  /**
   * The engine turn this command executed as (1-based, the engine's own
   * counter via `lastTurnResult`). Engine knowledge the transcript text
   * cannot supply: meta commands do not advance the counter, a refused
   * action does. Absent when nothing executed (a synthesized error result,
   * an engine seam that does not report turns).
   */
  turn?: number;

  /**
   * The story ended during this command — the engine emitted `game.ended`
   * with a real ending (`victory`/`defeat`/`quit`) on this turn. What lets
   * the IDE mark a file terminal when its LAST command ends the story
   * cleanly (ADR-307 R9): such a command leaves no dead tail behind it to
   * observe. `restart` never sets this (the harness reboots in place — the
   * story continues); `abort` never sets it (a runtime failure, carried as
   * `error`, not an ending).
   */
  ending?: 'victory' | 'defeat' | 'quit';

  /**
   * The first failed assertion's message, verbatim (`Output does not
   * contain "…"`). Present exactly when an assertion failed this command —
   * the one-line answer a minimal consumer (the testing surface's run
   * column) shows without re-deriving it from `assertionResults`, which
   * never crosses the wire. Runtime throws keep riding `error` instead.
   */
  failure?: string;

  /**
   * Why the engine refused this command, in the author's terms (UPPS
   * finding F-15). The runner never fills it: the tree walker attaches it
   * after joining the turn's events with the story's Reach findings, and the
   * wire carries it as `command-result.cause`. Failed results only.
   */
  cause?: CommandCause;

  /**
   * The world AFTER this command (ADR-307 R3), captured under
   * `captureWorld`: player location and inventory, each named with a display
   * name and the single token a `[STATE:]` expression resolves back to the
   * entity. Deliberately only the two facts the state evaluator can provably
   * check.
   */
  world?: WorldSnapshot;

  /**
   * The auto-assertion policy wrote this command's assertions on THIS run
   * (Phase 6e, #253): the command arrived bare, the story declares
   * `auto-assertion:`, and the runner synthesized + evaluated the policy's
   * assertions from the turn's real output, then rewrote the transcript
   * file. A consumer shows "assertion written" rather than a plain pass.
   */
  autoAsserted?: boolean;
}

/**
 * The story's `auto-assertion:` policy as the runner consumes it (Phase 6e,
 * #253). Matches the `.story` header's closed value set; the loaded game
 * carries it (`GameEngine.autoAssertionPolicy`). Absent = "let me decide" —
 * a bare command keeps the ADR-294 D2 tier-boundary failure.
 */
export type AutoAssertionPolicy =
  | 'all-emitted-text'
  | 'room-description'
  | 'room-name-and-description';

/** One entity as a {@link WorldSnapshot} names it (ADR-307 R3). */
export interface WorldEntityRef {
  /** Display name — what a surface shows. */
  name: string;
  /** The single whitespace-free token `[STATE:]`'s evaluator resolves back. */
  token: string;
}

/**
 * A compact world snapshot: where the player is and what they carry
 * (ADR-307 R3/R5). A consumer derives "what changed" by comparing
 * consecutive snapshots.
 */
export interface WorldSnapshot {
  /** The player's location. Absent when the seam could not name one. */
  location?: WorldEntityRef;
  /** What the player carries, in world order. */
  inventory: WorldEntityRef[];
}

/**
 * How a story runtime keys its declared states in world state, so the state
 * evaluator can read `story.state = x` and `[the] name is state` claims
 * (GH #355) without knowing which runtime wrote them. Chord's loader keys
 * are the one instance today; branch-tester supplies them, the text
 * transcript world supplies none.
 */
export interface StoryStateKeys {
  /** World-state key holding the story's own phase (`states:` in the header). */
  storyState: string;
  /** Prefix joined with an entity's runtime id → that entity's current state. */
  entityStatePrefix: string;
  /** Entity attribute carrying the runtime id the prefix is joined with. */
  entityIdAttribute: string;
  /**
   * Prefix joined with an entity's runtime id → `true` while a story
   * `remove` has taken it out of play (the `is gone` claim, ADR-356 D3).
   * Absent → the claim is not recognized.
   */
  entityGonePrefix?: string;
  /**
   * Prefix joined with a timer's qualified key → its record, whose `phase`
   * the `<timer> has started|expired` claim reads (ADR-356 D2 as amended
   * 2026-09-27). An absent record is idle. Absent prefix → the claim is not
   * recognized.
   */
  timerPrefix?: string;
  /**
   * Prefix joined with a clause's identity — `<owner-ir-id>[.<trait>].<n>`,
   * or `story.<n>` — → that clause's firing counter, which the
   * `[the] <owner> [trait <trait>] clause <n> occurrence = <k>` claim reads
   * (ADR-356 D2 as amended 2026-10-11; the clause named by its head per
   * ADR-388 D7). An absent counter is 0. Absent prefix → the claim is not
   * recognized.
   */
  clauseOccurrencePrefix?: string;
  /**
   * Whether a character's word (`angry`, `interrupted`) holds of an entity,
   * asked of the story that is running, by the entity's runtime id. The one
   * reader here and not a key: only the story knows its own moods and which
   * states an entity declares. Undefined for any other word. Absent → no
   * character word is recognized.
   */
  characterWord?: (entityId: string, word: string) => CharacterWordRead | undefined;
  /**
   * The state an owner is in, in the group a pin means, asked of the story
   * that is running (ADR-423 change 13). The owner is an entity's runtime
   * id, `story`, or a machine's name. Undefined for an owner that declares
   * no states. Absent → the keys above are read, which know no groups.
   */
  statePin?: (owner: string, group: string | null, word: string) => StatePinRead | undefined;
}

/**
 * Result of a single assertion check
 */
export interface AssertionResult {
  assertion: Assertion;
  passed: boolean;
  message?: string;
}

/**
 * Result of running an entire transcript
 */
export interface TranscriptResult {
  transcript: Transcript;
  commands: CommandResult[];
  /**
   * Per-transcript outcome (ADR-277 D1). `error` = the transcript never ran
   * (validation or story-load failure) — it still gets a result record
   * instead of vanishing from the run.
   */
  status: 'passed' | 'failed' | 'error';
  passed: number;
  failed: number;
  expectedFailures: number;
  skipped: number;
  duration: number;  // milliseconds
  /** Present exactly when `status` is `'error'`: why the transcript never ran. */
  errorMessage?: string;

  /**
   * Which tier ran (ADR-294 D2): `golden` when a recording exists (or was
   * being created), `assertion` otherwise. Absent on `error` results that
   * never reached tier selection.
   */
  tier?: 'golden' | 'assertion';
  /** Path of the `.golden` recording this run diffed against or created. */
  goldenPath?: string;
  /** True when this run created or overwrote the recording (`--bless`). */
  blessed?: boolean;
  /**
   * Path of the divergence save written on a failed golden replay (ADR-294
   * D18): a real save (world, turn counter, RNG stream states) captured at
   * the last matching turn. Working artifact, never committed.
   */
  divergenceSavePath?: string;
}

/**
 * Result of running multiple transcripts
 */
export interface TestRunResult {
  transcripts: TranscriptResult[];
  totalPassed: number;
  totalFailed: number;
  totalExpectedFailures: number;
  totalSkipped: number;
  /** Count of transcripts with `status: 'error'` (ADR-277 D1). */
  totalErrors: number;
  totalDuration: number;
}

/**
 * Options for the test runner
 */
/**
 * Interface for ext-testing extension (optional)
 */
export interface TestingExtensionInterface {
  executeTestCommand(input: string, world: any): { success: boolean; output: string[]; error?: string };
  /** Set context for annotation commands (called after each command execution) */
  setCommandContext?(command: string, response: string): void;
  /** Add an annotation directly (for # comments) */
  addAnnotation?(type: string, text: string, world: any): any;
}

/**
 * Watches a transcript execute, as it executes.
 *
 * The runner otherwise reports only by returning a finished `TranscriptResult`,
 * which forces every consumer — the terminal reporter, the `--json` stream — to
 * wait for the whole file. A transcript takes about half a second and a tree or
 * an explorer run takes minutes, so "wait for the whole thing" is the difference
 * between a progress bar and watching the story play.
 *
 * Deliberately domain-shaped, not wire-shaped: no schema version, no sequence
 * number, no envelope. The runner reports what happened; translating that into
 * the ADR-277 event stream is the CLI's job, which keeps `@sharpee/ide-protocol`
 * out of the execution path.
 *
 * Every method is optional and every implementation must be non-throwing —
 * observation must not be able to fail a test. Callbacks are synchronous and run
 * inline, so a slow observer slows the run.
 */
export interface RunObserver {
  /**
   * A transcript is about to run — fired before its first command, and before
   * any early validation failure, so a transcript that never executes is still
   * announced rather than appearing from nowhere at its own error.
   *
   * @param info `commandCount` is the transcript's command total, known from the
   *   parse that precedes execution.
   */
  onTranscriptStart?(info: { file: string; commandCount: number }): void;
  /**
   * One command finished, in execution order. Fires for every result the run
   * accumulates — including the synthesized opening-assertion result and
   * directive failures, so the live sequence matches the returned
   * `TranscriptResult.commands` exactly.
   */
  onCommandResult?(result: CommandResult): void;
}

export interface RunnerOptions {
  verbose?: boolean;
  emitTraits?: boolean;  // Include trait snapshots for entities referenced in events
  /** Continue the RUN after a failed transcript. Never suppresses a failure (ADR-294 D5). */
  stopOnFailure?: boolean;
  savesDirectory?: string;  // Directory for $save/$restore checkpoints
  testingExtension?: TestingExtensionInterface;  // Optional ext-testing integration

  /** Create/overwrite the recording instead of diffing against it (ADR-294 D1). */
  bless?: boolean;
  /** Recording path override; defaults to the transcript's `.golden` sibling (D7). */
  goldenPath?: string;
  /**
   * The transcript's EFFECTIVE config when it runs as a tree node (ADR-302
   * D8): seeds, channels, events, forces as inherited root-to-here.
   * Declared-keyed behaviour (session instruments, reseeds) deliberately
   * does NOT read this: declaring an instrument is an instruction,
   * inheriting one is not (D8/D9). Absent for flat and chain runs, where
   * declared IS effective.
   */
  resolvedConfig?: TranscriptRunConfig;
  /**
   * Capture a {@link WorldSnapshot} after every executed command (ADR-307
   * R3), and at each tree node's entry (R5's inherited-state header). Off by
   * default: the IDE's runs always ask for it; a CLI consumer's green stream
   * stays exactly as small as it was.
   */
  captureWorld?: boolean;
  /**
   * How the story runtime keys declared states, for the Chord-spelled state
   * claims (GH #355). The tree runner supplies Chord's keys; absent, the
   * `story.state` and `[the] name is state` forms are not recognized.
   */
  storyStateKeys?: StoryStateKeys;
  /**
   * This transcript runs as a chain member (one session across transcripts).
   * Later members legally pin no seed; their recordings carry the session
   * seed, and replaying one standalone is refused (D7).
   */
  chain?: boolean;
  /**
   * The channels the session's game was assembled with (ADR-294 D15) — the
   * capability profile and capture set are fixed at assembly, so a
   * transcript declaring a different channels: set is a named failure.
   * Absent (unit stubs, legacy callers) → the check is skipped.
   */
  assembledChannels?: string[];
  /** Story name for recording provenance; falls back to the `story:` header. */
  storyName?: string;
  /** Locale for recording provenance when the transcript declares none (D19). */
  locale?: string;
  /**
   * Run-scoped coverage accumulator (ADR-293 D15). One tracker per run —
   * the CLI owns it so a chain's members fold into one report; the runner
   * feeds it each command's `system.draw` trace events.
   */
  coverage?: CoverageTracker;
  /**
   * Watches execution as it happens (live terminal output, the `--json` event
   * stream). Absent → the runner behaves exactly as it did before observers
   * existed.
   */
  observer?: RunObserver;
}

/**
 * Story loader function type
 */
export type StoryLoader = (storyPath: string) => Promise<{
  engine: any;  // GameEngine
  story: any;   // Story instance
}>;
