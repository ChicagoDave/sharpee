/**
 * main.ts — the testing play surface's entry point (ADR-307: the tree is the
 * model, the document is its projection).
 *
 * Purpose: wires the pieces together inside the testing page. The IDE's
 *   document-start shim queues turn-feed records the Swift side forwards
 *   (`window.__sharpeeTestingSurface.deliver`); this module drains that
 *   queue, folds records into the TreeSessionModel (always recording, D3),
 *   builds cards, renders, and posts every change over the `testingSurface`
 *   bridge: the tree files the mutation changed — segment files written,
 *   names removed, the manifest only when it changed (ADR-355; D1 — files
 *   are a projection) — and a view-state-only sidecar (D7 — active line id
 *   and dialog outcomes; nothing the tree can re-derive).
 *
 * It is also the REPLAY DRIVER (D4/D5): the session IS a replay of the tree.
 *   - Reopen assembles `<story-id>.tests/` and replays it to the
 *     board: the main line types live (delivered turns BIND to the
 *     document's cards), each branch fresh-boots with its prefix suppressed,
 *     the persisted active line replays last. A refused document — newer
 *     than this build reads, or pinned at a seed the engine did not boot at
 *     (GH #540) — shows its named message and write-locks the session; a
 *     malformed one degrades to a fresh empty tree (AC-4).
 *   - An author restart replays the tree the same way — restart has no
 *     meaning of its own in the Testing tab (D4).
 *   - Branch, chip selection, branch-delete, and tail-cut all ride the same
 *     fresh-boot primitive at the pinned seed; tail-cut realigns the engine
 *     by replaying the cut line (suppressed — its cards are retained).
 *   - Save/restore dialogs never stall a replay: outcomes are recorded as
 *     the author plays and re-applied when a replayed command opens its
 *     dialog; an outcome-less dialog is cancelled.
 *
 * Public interface: none — the bundle is self-executing inside the page.
 * Owner context: tools/ide — the testing play surface's web bundle.
 */

import { DEFAULT_AUTO_ASSERTION_POLICY, proseTextLinesOf } from '@sharpee/branch-tester/auto-assertion';
import { postToHost } from '@sharpee/platform-browser/host-bridge';
import { endingOf, endingIdOf, blocksCommand, endedPromptOf } from './ending.js';
import { visitPlanOf, type LineVisit, type ReplayStep } from './visit.js';
import { verdictOfResult } from './line-verdict.js';
import { outlineOf, positionOf } from './outline.js';
import { failureHeaderOf, failureStopsOf, filterStops, narrowedLineIds, stepIndex } from './failures.js';
import { OutlineView, renderPosition } from './outline-view.js';
import type { AutoAssertionPolicy } from '@sharpee/branch-tester/types';
import { admitBootDocument } from './boot-document';
import { isOpeningRecord } from './feed-record';
import { CardsView } from './cards';
import { characterRowsOf, explainGroups, type ExplainGroup } from './character';
import { affordanceGroupsOf, sceneExplainGroups, sceneRowsOf, threadAffordanceGroupsOf } from './scene';
import {
  cardAssertionLines, openingAssertionsOf, openingDefaultClaims, recordedTurnAssertions,
  type DeleteRef, type TurnSource,
} from './compose';
import { TreeSessionModel, type AuthoringMemento } from './model';
import { diffTreeFiles, turnOfCard, type TreeFiles } from '@sharpee/branch-tester/tree-document';
import { showListPicker, showNotice, showStatePicker, type StateFact } from './picker';
import { applyLockWritten, decodeLockResult, lockArgumentsOf, type LockStep } from './lock';
import { showLockSheet } from './lock-sheet';
import { renameEmittedStep } from './rename-emitted';
import { beginRun, createRunState, finishRun, foldRunLine, resetRun, type RunVisitTarget } from './run';
import { RUN_LOG_POST, RunSnapshotOutbox, readRunLogGesture, runLogSnapshotOf, type RunLogSnapshot } from './run-snapshot';
import { captureBaseline, evaluateStaleness as judgeStaleness, restoreRun, storedRunOf, type StoredRun } from './staleness';
import { tabAfterLinePick } from './tabs';
import { TurnPacer } from './turn-pacer';
import { busyLabel } from './busy';

/** One world-digest entity as the feed carries it. */
interface DigestEntity {
  kind: 'npc' | 'item';
  /** The entity's world id (present since the author-channel panel; older
   *  builds' records may lack it — name resolution degrades to the id). */
  id?: string;
  name: string;
  token: string;
  location: { name: string; token: string };
}

/** A turn-feed record as forwarded by the IDE (TurnEventRecord / fence). */
interface FeedRecord {
  restart?: boolean;
  turn: number;
  /** True on a new game's opening, which carries no command (ADR-404). */
  opening?: boolean;
  command?: string;
  output?: string;
  captures?: { channel: string; values: unknown[] }[];
  events?: string[];
  world?: { entities?: DigestEntity[] };
}

/** A recorded dialog interaction, keyed to its turn (D7). */
interface DialogOutcome {
  type: 'save' | 'restore';
  /** The confirmed slot name; null = the author cancelled. */
  slot: string | null;
}

/** The boot globals the IDE injects: the tree's files, the story's
 *  `auto-assertion:` policy, and the D7 view-state sidecar. */
interface BootSession {
  /** The `<story-id>.tests/` directory's files by name (ADR-355), when the
   *  story has a tree. */
  tree?: TreeFiles;
  policy?: AutoAssertionPolicy;
  /** View-state ephemera (D7): active line id, dialog outcomes, and
   *  collapsed region-group keys. */
  view?: {
    /** The active line's id — the id of the segment it begins with. */
    active?: string;
    dialogs?: [string, DialogOutcome][];
    collapsed?: string[];
    /** The last run and its baseline (ADR-357 D11), restored on boot and
     *  judged against the tree and build this page boots with. Opaque to
     *  the host; `staleness.ts` reads it. */
    lastRun?: unknown;
  };
  /**
   * The host's current build id (ADR-357 D11): a hash over the story's
   * source files and the CLI the host spawns. Compared with the baseline's
   * to judge staleness; absent when the host computes none, and then no
   * result is ever stale by build.
   */
  build?: string;
  /** The story id (the document's `story` field for a fresh tree). */
  story?: string;
  /** The pinned master seed (D5). */
  seed?: number;
  /** Room name → region name, derived from the Story IR (regions group the
   *  cards — David 2026-08-10; derived, never persisted in the document). */
  regions?: Record<string, string>;
}

interface DeliverShim {
  q?: unknown[];
  deliver(record: unknown): void;
  /** One raw NDJSON line of a `sharpee test --tree --json` run. */
  runLine?(text: string): void;
  /** The run process exited; `ok` false with no run-end is a pipeline death. */
  runExit?(ok: boolean, note?: string): void;
  /**
   * The host is about to spawn the run it was asked for, and this is the
   * build id it computed first (ADR-357 D11). Becomes the baseline's build
   * id; a host that never calls this leaves the baseline with the id the
   * page knew at the click.
   */
  runStart?(build: string): void;
  /** The host's current build id changed — a story source file was saved. */
  buildChanged?(build: string): void;
  /**
   * The host ran the `sharpee claim` step the page posted (`{lock:{args}}`,
   * ADR-367 D7) and this is the CLI's stdout — one JSON object.
   */
  lockResult?(text: string): void;
  /**
   * Start a run, when one can start (ADR-411 D4): the report group's Run
   * button and Test ▸ Run Tests call this. Answers `started` or `busy`.
   */
  run?(): 'started' | 'busy';
  /**
   * Empty everything the last run produced (ADR-411 D13, the plan's R-1): a
   * build calls this. Answers `reset`, or `busy` while a run is in flight.
   */
  resetRun?(): 'reset' | 'busy';
  /** What the author did in the Test run log, as the log posted it (`RunLogGesture`, as JSON). */
  logGesture?(text: string): void;
  /**
   * Rename a phrase in the tree's `emitted` claims (ADR-415 D6): the shell
   * calls this when a rename's source change has landed, and again with the
   * names swapped and the changed cards to rename back. The page posts the
   * changed files and then `{renamed:{cards}}`, or `{renamed:{refused}}`
   * with nothing changed.
   */
  renameEmitted?(request: unknown): void;
}

const surfaceWindow = window as unknown as {
  __sharpeeTestingSurface?: DeliverShim;
  __SHARPEE_TESTING_SESSION__?: BootSession;
};

const bootSession = surfaceWindow.__SHARPEE_TESTING_SESSION__;
const storyId = bootSession?.story ?? 'story';
const seed = bootSession?.seed ?? 42;
/** The story's declared `auto-assertion:` policy, injected by the IDE at
 *  boot; absent = the PLATFORM default (David 2026-08-10) — the same
 *  constant the CLI walker applies, so both consumers synthesize alike. */
const policy: AutoAssertionPolicy = bootSession?.policy ?? DEFAULT_AUTO_ASSERTION_POLICY;

const model = new TreeSessionModel(storyId, seed);

/** Every delivered record by ordinal — synthesis and pickers read these. */
const records = new Map<number, FeedRecord>();
/** The BOOT's channel captures — the opening defaults' carrier (question D). */
let bootCaptures: Record<string, unknown[]> | undefined;
/** The boot record's delivery ordinal — the opening's channel picker reads
 *  its captures (the opening itself has no record). */
let bootRecordOrdinal: number | undefined;
/** Room name → region name (Story IR, injected at boot) — card grouping. */
const regionByRoom: Record<string, string> = bootSession?.regions ?? {};
/** Collapsed region-group keys (view-state ephemera, D7). */
const collapsedRegions = new Set<string>(bootSession?.view?.collapsed ?? []);
/** The host's current build id (ADR-357 D11); refreshed on every source save. */
let currentBuild: string | undefined = bootSession?.build;

/** The line newly delivered visible turns fold into. */
let currentLine = model.mainLine;
/** Recorded dialog outcomes by `line:turnIndex` (D7). */
let dialogOutcomes = new Map<string, DialogOutcome>();

// ── driver flags (the deliver pipeline reads these) ───────────────────────

/** Swallow ordinary records until the driver's fence arrives (restart ack). */
let dropBeforeFence = false;
/** The next fence is a driver fork/switch boot — never an author fence. */
let expectDriverFence = false;
/** Swallow records entirely (replayed prefix turns — cards already exist). */
let suppressDelivery = false;
/** A driver replay is in flight (fork, switch, restore, or realign). */
let replayActive = false;
/** The whole driver operation spans this — while set, nothing posts (a
 *  partial mid-replay state must never overwrite the persisted document),
 *  and the input stays held. */
let driverBusy = false;
/** The outcome key armed for the command currently being typed. */
let armedOutcomeKey: string | null = null;
/** The tree on disk is NEWER than this build reads — never write (AC-4). */
let documentWriteLocked = false;
/** The tree's files as this session last posted them (or as the host read
 *  them at boot) — the base every post diffs against (ADR-355 AC-1). */
let lastTreeFiles: TreeFiles = {};

/**
 * The story has reached an Ending and the engine is in the `stopped` phase
 * (ADR-347). Set from the `story-ending` channel's STATE, never from prose:
 * the engine refuses every command once stopped and still returns a completed
 * turn record carrying its refusal, so a driver that reads only "did a turn
 * land" counts each refusal as a step and walks on. That is how a replay of a
 * tree whose prefix dies produced thousands of identical
 * "the engine is in the 'stopped' phase" turns, every assertion failing.
 */
let storyEnded = false;

/**
 * The input row's prompt as the platform's prompt renderer last wrote it —
 * the label beside the input and the input's placeholder. The tab shows its
 * own words there while the story has ended (finding C-8) and hands the row
 * back when it is live again.
 */
const platformPrompt = { label: '>', placeholder: '' };

/** The prompt label the story page provides beside the input. */
function promptLabel(): HTMLElement | null {
  return document.querySelector<HTMLElement>('.sharpee-input-prompt, [data-role="prompt"], #sharpee-input-prompt');
}

/** Show the prompt the story's state calls for: the tab's words while ended. */
function showPrompt(): void {
  const label = promptLabel();
  const input = document.getElementById('command-input') as HTMLInputElement | null;
  const want = endedPromptOf(storyEnded, platformPrompt);
  if (label && label.textContent !== want.label) label.textContent = want.label;
  if (input && input.placeholder !== want.placeholder) input.placeholder = want.placeholder;
}

/**
 * Keep up with the platform's prompt renderer: anything it writes is its
 * prompt, remembered for when the story is live again, and while the story
 * has ended the tab's words go straight back over it.
 */
function watchPrompt(): void {
  const label = promptLabel();
  const input = document.getElementById('command-input') as HTMLInputElement | null;
  const observer = new MutationObserver(() => {
    const ours = endedPromptOf(true, platformPrompt);
    if (label && label.textContent !== ours.label) platformPrompt.label = label.textContent ?? '';
    if (input && input.placeholder !== ours.placeholder) platformPrompt.placeholder = input.placeholder;
    if (storyEnded) showPrompt();
  });
  if (label) {
    platformPrompt.label = label.textContent ?? platformPrompt.label;
    observer.observe(label, { childList: true, characterData: true, subtree: true });
  }
  if (input) {
    platformPrompt.placeholder = input.placeholder;
    observer.observe(input, { attributes: true, attributeFilter: ['placeholder'] });
  }
}


/** Per-ordinal synthesis source for compose. */
/**
 * The feed record behind a card. The opening (ordinal 0) has no ordinal of
 * its own on the feed: its record is the one that seated it.
 */
function recordBehind(ordinal: number): FeedRecord | undefined {
  return ordinal === 0 && bootRecordOrdinal !== undefined
    ? records.get(bootRecordOrdinal)
    : records.get(ordinal);
}

function turnSource(ordinal: number): TurnSource | undefined {
  const record = records.get(ordinal);
  if (!record || typeof record.output !== 'string') return undefined;
  const channelValues: Record<string, unknown[]> = {};
  for (const capture of record.captures ?? []) {
    channelValues[capture.channel] =
      [...(channelValues[capture.channel] ?? []), ...capture.values];
  }
  return { output: record.output, channelValues };
}

/** The card's assertion lines — the document's claims, verbatim. */
function assertionLinesFor(ordinal: number) {
  return cardAssertionLines({ model }, ordinal);
}

/**
 * The turn's "explain this NPC's turn" groups (ADR-318 D11 + ADR-320
 * D12): the `character` capture's rows grouped per NPC, then the `scene`
 * capture's wire rows grouped per scene, then the open exchanges'
 * advertised responses ("what could the player say here?") — ids
 * resolved to names through the turn's own world digest. The opening
 * (ordinal 0) reads the boot record, exactly as the channel picker does.
 * Empty when the turn had no character-model or scene activity — all
 * three channels are author-gated and sparse/empty by design.
 */
function characterExplainFor(ordinal: number): ExplainGroup[] {
  const source = recordBehind(ordinal);
  if (!source) return [];
  const captures = capturesOf(source);
  const names = new Map<string, string>();
  for (const entity of source.world?.entities ?? []) {
    if (entity.id !== undefined) names.set(entity.id, entity.name);
  }
  const nameOf = (id: string) => names.get(id);
  return [
    ...explainGroups(characterRowsOf(captures), nameOf),
    ...sceneExplainGroups(sceneRowsOf(captures), nameOf),
    ...affordanceGroupsOf(captures, nameOf),
    ...threadAffordanceGroupsOf(captures, nameOf),
  ];
}

/** Maps a rendered line's DeleteRef onto the model mutator it names —
 *  deletion semantics live in the model, never re-derived here. Every claim
 *  is an ordinary document assertion (JSON = source of truth). */
function removeAssertion(del: DeleteRef): void {
  switch (del.kind) {
    case 'contains': model.removeContains(del.ordinal, del.index); break;
    case 'notContains': model.removeNotContains(del.ordinal, del.index); break;
    case 'state': model.removeState(del.ordinal, del.index); break;
    case 'event': model.removeEvent(del.ordinal, del.index); break;
    case 'channel': model.removeChannel(del.ordinal, del.index); break;
    case 'exact': model.setExact(del.ordinal, null); break;
  }
}

// ── undo: authoring gestures are undoable ─────────────────────────────────
//
// The stack holds authoring mementos — card assertions only, never played
// turns. Gestures that change what was PLAYED (branch, tail-cut,
// branch-delete, line switch, restart) clear it instead of joining it: a
// memento must never refer to cards whose turns are gone (D4/Q-4).
const undoStack: AuthoringMemento[] = [];
const UNDO_DEPTH = 100;

function pushUndo(): void {
  undoStack.push(model.captureAuthoring());
  if (undoStack.length > UNDO_DEPTH) undoStack.shift();
}

function clearUndo(): void {
  undoStack.length = 0;
}

function performUndo(): void {
  if (driverBusy || replayActive) return;
  const memento = undoStack.pop();
  if (!memento) return;
  model.restoreAuthoring(memento);
  update();
}

const outline = new OutlineView({
  // Picking a line in Lines shows its cards (ADR-411 D3): the Cards tab comes
  // forward, and the line is visited unless it is the one already in view.
  onSelectLine(lineId) {
    if (replayActive || driverBusy) return;
    cards.showTab(tabAfterLinePick());
    void selectLine(lineId);
  },
});

// Expanding a fork point is view state, so the column asks for a redraw
// rather than touching the model — nothing about the document changed.
document.addEventListener('ts-outline-toggle', () => renderOutline());

/** Adopt the outline column once the layout exists; idempotent. */
function attachOutline(): void {
  const host = document.getElementById('ts-outline');
  if (host) outline.attach(host);
}

/**
 * Redraw the outline from the document as it stands right now, tinted from
 * the last run (ADR-357 D4), and the position indicator for the active line
 * (D7) from the same manifest.
 */
function renderOutline(): void {
  const manifest = outlineOf(model.document);
  const keep = failNav.only ? narrowedLineIds(runState, failNav.query) : undefined;
  outline.render(manifest, model.activeLine, (lineId) => verdictOfResult(runState.results.get(lineId)), keep);
  const position = document.getElementById('ts-position');
  if (position) renderPosition(position, positionOf(manifest, model.activeLine));
}

const cards = new CardsView(model, {
  onTailCut(ordinal) {
    void performTailCut(ordinal);
  },
  onDeleteBranch(lineId) {
    void performDeleteBranch(lineId);
  },
  onAddContains(ordinal, text) {
    pushUndo();
    if (model.addContains(ordinal, text)) update();
  },
  onNotContains(ordinal, text) {
    pushUndo();
    if (model.addNotContains(ordinal, text)) update();
  },
  onToggleExact(ordinal) {
    pushUndo();
    const exact = model.claimsOf(ordinal)?.exact;
    if (exact !== undefined) {
      model.setExact(ordinal, null);
    } else {
      const output = records.get(ordinal)?.output ?? '';
      model.setExact(ordinal, output.replace(/\s+$/, '').split('\n'));
    }
    update();
  },
  onStatePicker(ordinal, anchor) {
    // The unseen slice: entity locations from the digest — never
    // player.location, and only expressions the runner's evaluator accepts.
    const entities = recordBehind(ordinal)?.world?.entities ?? [];
    const facts: StateFact[] = entities.map(entity => ({
      label: `${entity.name} — ${entity.location.name}`,
      expression: `${entity.token}.location = ${entity.location.token}`,
      kind: entity.kind === 'npc' ? 'NPC locations' : 'item locations',
    }));
    showStatePicker(anchor, facts, fact => {
      pushUndo();
      if (model.addState(ordinal, fact.expression)) update();
    });
  },
  onEventPicker(ordinal, anchor) {
    const events = recordBehind(ordinal)?.events ?? [];
    showListPicker(anchor, ordinal === 0 ? 'events the opening emitted' : 'events this turn emitted', events, event => {
      pushUndo();
      if (model.addEvent(ordinal, event)) update();
    });
  },
  onLock(ordinal, anchor) {
    // The lock is a conversation with `sharpee claim` (ADR-367 D7): the
    // host runs the CLI with the arguments the page writes and hands the
    // one object back through `lockResult`. Step one asks for the offer.
    if (replayActive || driverBusy || pendingLock !== undefined) return;
    const card = model.cardAt(ordinal);
    const cardId = card?.id;
    const lineId = cardId !== undefined ? model.lineOfCard(cardId) : undefined;
    const turn = cardId !== undefined ? turnOfCard(model.document, cardId) : undefined;
    if (card?.type !== 'turn' || cardId === undefined || lineId === undefined || turn === undefined) {
      showNotice(anchor, 'lock', 'This card is not a typed turn on a saved line, so nothing can be locked here yet.');
      return;
    }
    // The CLI reads the tree from disk, so the page's latest files must be there first.
    update();
    pendingLock = { ordinal, anchor, cardId, step: { line: lineId, turn } };
    postToBridge({ lock: { args: lockArgumentsOf(pendingLock.step) } });
  },
  onChannelPicker(ordinal, anchor) {
    // The OPENING (ordinal 0) has no ordinal of its own on the feed — its
    // channels are the captures of the record that seated it.
    const source = recordBehind(ordinal);
    const captures = source?.captures ?? [];
    const labels = captures.map(capture => {
      const flat = proseTextLinesOf(capture.values).join(' ');
      const scalar = capture.values.length === 1 && typeof capture.values[0] !== 'object'
        ? String(capture.values[0]) : null;
      if (scalar !== null) return `${capture.channel} — ${scalar}`;
      if (flat.length > 0) return `${capture.channel} — "${flat.slice(0, 40)}"`;
      // A JSON-payload channel (banner, info, …) has no prose to flatten, so
      // both branches above yield "" and the row rendered as `banner — ""` —
      // present in the list but reading as empty, which is why the banner
      // looked absent next to the prose room channels (GH #280). Summarise the
      // payload's own fields instead of showing nothing.
      const payload = capture.values.length === 1 ? capture.values[0] : undefined;
      if (payload !== null && typeof payload === 'object' && !Array.isArray(payload)) {
        const summary = Object.entries(payload as Record<string, unknown>)
          .filter(([, v]) => v !== undefined && v !== null && v !== '')
          .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(', ') : String(v)}`)
          .join(' · ');
        if (summary.length > 0) return `${capture.channel} — ${summary.slice(0, 60)}`;
      }
      return `${capture.channel} — (no content)`;
    });
    showListPicker(anchor, 'channels this turn captured', labels, (_label, index) => {
      const capture = captures[index];
      if (!capture) return;
      const flat = proseTextLinesOf(capture.values).join(' ');
      // The document's channel claims are strings (`is` a string value) —
      // scalars flatten to their rendering.
      const scalar = capture.values.length === 1
        && (typeof capture.values[0] === 'number' || typeof capture.values[0] === 'boolean')
        ? String(capture.values[0]) : null;
      const claim = scalar !== null
        ? { id: capture.channel, is: scalar }
        : { id: capture.channel, contains: [flat.slice(0, 60)] };
      pushUndo();
      if (model.addChannel(ordinal, claim)) update();
    });
  },
  onBranch(ordinal, command) {
    void performBranch(ordinal, command);
  },
  onSelectLine(lineId) {
    void selectLine(lineId);
  },
  assertionLines: assertionLinesFor,
  characterExplain: characterExplainFor,
  onAssertCharacter(ordinal, fragments, channel) {
    // The claim's contains fragments are substrings of the row's JSON as
    // the runner's channel `contains` flattens it — referencing the
    // line's channel (`character`, `scene`, or `exchange-affordances`)
    // also puts it in the run's capture set (D15), flipping the author-
    // channels gate in the CLI exactly as the testing page does at record
    // time. addChannel lifts a policy [SKIP]: asserting IS the meaning.
    pushUndo();
    if (model.addChannel(ordinal, { id: channel, contains: [...fragments] })) update();
  },
  onRemoveAssertion(del) {
    pushUndo();
    removeAssertion(del);
    update();
  },
  // Region grouping (David 2026-08-10): derived from the Story IR's map,
  // collapse state is D7 view ephemera — nothing touches the document.
  regionOf: (room) => (room !== undefined ? regionByRoom[room] : undefined),
  isRegionCollapsed: (key) => collapsedRegions.has(key),
  onToggleRegion(key) {
    if (collapsedRegions.has(key)) collapsedRegions.delete(key);
    else collapsedRegions.add(key);
    postState();
    cards.render();
  },
});

// ── the run: fold the relayed NDJSON stream, and post what the log draws ──
//
// This page is the one owner of a run (ADR-411 D3, D4): it folds the stream,
// keeps the baseline, judges staleness and walks the failure list. The Test
// run log in the report group is another web view that folds nothing; it
// draws the snapshot posted here after every change (`run-snapshot.ts`).

const runState = createRunState();
/** Where next/previous failure stands (ADR-357 D6/D10) and what the switch
 *  shows. `index` is into the FILTERED stop list; undefined means no walk
 *  has started (next goes to the first stop, previous to the last). */
const failNav: { index: number | undefined; only: boolean; query: string } = { index: undefined, only: false, query: '' };

/** The run as the log draws it, from the run and the tree as they stand now. */
function runSnapshot(): RunLogSnapshot {
  const lines = model.lineIds()
    .filter((id) => (id === model.mainLine ? model.hasOpening : true))
    .map((id) => ({
      id,
      label: model.labelOf(id),
      pending: model.isPending(id),
      turns: model.ownCommandsOf(id).length,
    }));
  return runLogSnapshotOf(runState, lines, model.hasOpening, failureHeaderOf(runState, failNav));
}

/** The run's way out to the Test run log: one post per task, none for an unchanged run. */
const runSnapshots = new RunSnapshotOutbox(
  runSnapshot,
  (text) => postToHost('testingSurface', `{"${RUN_LOG_POST}":${text}}`),
  (work) => queueMicrotask(work),
);

/** Asks for the run's snapshot to be posted for the Test run log. */
function postRunSnapshot(): void {
  runSnapshots.request();
}

/** The run changed: Lines is tinted from it (ADR-357 D4) and the log is told. */
function renderRun(): void {
  renderOutline();
  postRunSnapshot();
}

/**
 * Starts a run of the story's tree at the pinned seed, when one can start:
 * one run at a time, and never during a driver replay — the run reads the
 * document on disk, which a mid-replay session hasn't finished writing. The
 * report group's Run button and Test ▸ Run Tests both call this through the
 * host (ADR-411 D4), so the guards stay here, with the run's owner.
 *
 * @returns `started` when the run was asked of the host; `busy` when a run
 *   is in flight or the driver is replaying, and nothing was asked
 */
function startRun(): 'started' | 'busy' {
  if (runState.inFlight || driverBusy || replayActive) return 'busy';
  failNav.index = undefined;   // a new run is a new list
  beginRun(runState);
  // The baseline (ADR-357 D11): what this run runs against. The build id
  // is the one the page knows now; the host overwrites it through
  // `runStart` with the id it hashes just before the spawn.
  runState.baseline = captureBaseline(model, currentBuild);
  renderRun();
  postToBridge({ run: true });
  return 'started';
}

/**
 * Renames a phrase in the tree's `emitted` claims for the shell (ADR-415
 * D6). The changed files are posted as any change is, and `{renamed:…}`
 * after them tells the shell the page has finished. Refused, with nothing
 * changed, while a line is replaying (nothing posts then) or a run is in
 * flight (the run reads the tree on disk), and when the tree on disk is one
 * this build must not write.
 *
 * The page's own undo is emptied by a rename, as by a lock: the rename's
 * undo is the source's, and an older capture of the claims would put the
 * old name back.
 *
 * @param request `{from, to, things, cards?}`, as the shell wrote it
 */
function renameEmitted(request: unknown): void {
  const answer = renameEmittedStep(model, request, {
    busy: driverBusy || replayActive || runState.inFlight,
    writeLocked: documentWriteLocked,
  });
  if ('cards' in answer && answer.cards.length > 0) {
    clearUndo();
    update();
  }
  postToBridge({ renamed: answer });
}

/**
 * Empties everything the last run produced, together (the plan's ruling R-1
 * on ADR-411 D13): the log, the colours on Lines, the failure list and the
 * saved last run. One reset, here, because this page owns the run; a view
 * that cleared only its own part would leave two views of one run
 * disagreeing. Refused while a run is in flight: those results are not yet
 * the run's.
 *
 * @returns `reset`, or `busy` when a run is in flight and nothing changed
 */
function clearRun(): 'reset' | 'busy' {
  if (runState.inFlight) return 'busy';
  resetRun(runState);
  failNav.index = undefined;
  failNav.only = false;
  failNav.query = '';
  lastStoredRun = undefined;
  renderRun();
  postState();
  return 'reset';
}

/**
 * Acts on what the author did in the Test run log, which the host passes
 * through as text (`RunLogGesture`): a row or a step shows a card here, and
 * the switch and its field narrow Lines.
 */
function deliverLogGesture(text: string): void {
  const gesture = readRunLogGesture(text);
  if (gesture === undefined) return;
  if ('visit' in gesture) {
    void visitFailure(gesture.visit);
  } else if ('step' in gesture) {
    void stepFailure(gesture.step);
  } else if ('failuresOnly' in gesture) {
    failNav.only = gesture.failuresOnly;
    if (!gesture.failuresOnly) failNav.query = '';
    renderRun();
  } else {
    failNav.query = gesture.failureFilter;
    failNav.index = undefined;   // the filtered list is a new walk
    renderRun();
  }
}

function deliverRunLine(text: string): void {
  foldRunLine(runState, text);
  renderRun();
}

/** The lock in flight (ADR-367 D7): which card asked, and the step the host is running. */
let pendingLock: { ordinal: number; anchor: HTMLElement; cardId: string; step: LockStep } | undefined;

/**
 * The host ran `sharpee claim` for the pending step and this is its one
 * object. An offer opens the picker of facts; a proposal opens the sheet;
 * a write pins the card and the manifest through the model — the page is
 * the tree's writer while it is open — and posts the changed files; an
 * error is said where the author clicked. Each next step is another spawn.
 */
function deliverLockResult(text: string): void {
  const pending = pendingLock;
  pendingLock = undefined;
  if (pending === undefined) return;
  const result = decodeLockResult(text);
  const next = (step: LockStep): void => {
    pendingLock = { ...pending, step };
    postToBridge({ lock: { args: lockArgumentsOf(step) } });
  };
  switch (result.kind) {
    case 'offer':
      if (result.offer.length === 0) {
        showNotice(pending.anchor, 'lock', 'Nothing this line changed by this turn can be stated as a claim.');
        return;
      }
      showListPicker(pending.anchor, 'true now and not at boot — lock one', result.offer, fact => next({ ...pending.step, fact }));
      return;
    case 'proposal':
      showLockSheet(pending.anchor, result, (name, needs) => next({ ...pending.step, fact: result.fact, name, needs }));
      return;
    case 'written': {
      // The pin and the manifest key, through the same functions the CLI
      // writes with; `update()` then posts exactly the files that changed.
      applyLockWritten(model, pending.cardId, result);
      clearUndo();   // the fragment is written: there is no undo for half of a lock
      update();
      trace(`lock: pinned "${result.name}" on card ${pending.cardId} (${result.files.join(', ')})`);
      return;
    }
    case 'error':
      showNotice(pending.anchor, 'lock refused', result.message);
      return;
  }
}

function deliverRunExit(ok: boolean, note?: string): void {
  finishRun(runState, ok, note);
  // The finished run is judged at once (the author may have edited while
  // it ran) and stored in the sidecar, so a reload brings it back (D11).
  evaluateStaleness();
  renderRun();
  postState();
}

/** The host hashed the build it is about to run (D11): that id is the baseline's. */
function deliverRunStart(build: string): void {
  currentBuild = build;
  if (runState.baseline !== undefined) runState.baseline.build = build;
}

/** A story source file was saved (D11): results may now describe an older story. */
function deliverBuildChanged(build: string): void {
  currentBuild = build;
  evaluateStaleness();
  renderRun();
}

/** Re-judge the run column against the tree and build now in front of the author (D11). */
function evaluateStaleness(): void {
  judgeStaleness(runState, model, currentBuild);
}

/**
 * Says what the driver is doing, on the channel the host already logs.
 *
 * The replay is a long operation with one visible state ("replaying…") and
 * several ways to end, so from outside the page a stall, a finished line and a
 * line that ended look identical. Each of those is a different diagnosis, and
 * guessing between them from a card count has cost this project a night.
 */
function trace(what: string): void {
  postToHost('testingConsole', 'driver: ' + what);
}

function postToBridge(payload: Record<string, unknown>): void {
  postToHost('testingSurface', JSON.stringify(payload));
}

/**
 * Re-render and persist: every model change posts only the tree files it
 * changed — the segment files whose bytes differ, the names to remove, the
 * manifest only when it changed (ADR-355 AC-1: an edit to one run of cards
 * is one file's diff) — and the view-state sidecar (D7). A change to the
 * suite re-judges the run column (ADR-357 D11): a result whose line moved
 * goes stale and stays visible; it is never cleared. A refused tree
 * write-locks the session (AC-4: an older writer must never clobber a
 * newer tree).
 */
function update(): void {
  if (!driverBusy) {
    const files = model.files();
    const { written, removed } = diffTreeFiles(lastTreeFiles, files);
    if (Object.keys(written).length > 0 || removed.length > 0) {
      lastTreeFiles = files;
      if (!documentWriteLocked) postToBridge({ tree: { written, removed } });
      evaluateStaleness();
    }
    cards.render();
    renderRun();
    postState();
  } else {
    cards.render();
    renderRun();
  }
}

/** Posts the view-state sidecar (D7): active line, dialog outcomes, and
 *  collapsed region groups — session ephemera only; everything else lives
 *  in the document. */
function postState(): void {
  // The last finished run rides the sidecar too (ADR-357 D11): verdicts,
  // failures and the baseline, never passing commands. While a run is in
  // flight the previous stored run is kept as it was.
  const lastRun = storedRunOf(runState) ?? lastStoredRun;
  lastStoredRun = lastRun;
  postToBridge({
    state: {
      active: model.activeLine,
      dialogs: [...dialogOutcomes],
      collapsed: [...collapsedRegions],
      ...(lastRun !== undefined ? { lastRun } : {}),
    },
  });
}

/** The last run the sidecar holds, carried across posts made mid-run. */
let lastStoredRun: StoredRun | undefined;

// ── dialogs (D7): record as the author plays, drive under replay ──────────

/** The last dialog interaction, waiting for its turn record to land. */
let pendingDialogOutcome: DialogOutcome | null = null;

function installDialogHooks(): void {
  const saveDialog = document.getElementById('save-dialog') as HTMLDialogElement | null;
  const restoreDialog = document.getElementById('restore-dialog') as HTMLDialogElement | null;
  const startupDialog = document.getElementById('startup-dialog') as HTMLDialogElement | null;

  saveDialog?.addEventListener('close', () => {
    if (replayActive) return;
    const name = (document.getElementById('save-name-input') as HTMLInputElement | null)?.value;
    pendingDialogOutcome = saveDialog.returnValue === 'confirm' && name
      ? { type: 'save', slot: name }
      : { type: 'save', slot: null };
  });
  restoreDialog?.addEventListener('close', () => {
    if (replayActive) return;
    const selected = document.querySelector<HTMLElement>(
      '#restore-slots-list .save-slot.selected');
    pendingDialogOutcome = restoreDialog.returnValue === 'confirm'
      ? { type: 'restore', slot: selected?.dataset.slotName ?? null }
      : { type: 'restore', slot: null };
  });

  // Under replay, a dialog must resolve without a human: apply the recorded
  // outcome, or cancel — either way the turn completes (no stall).
  const observe = (dialog: HTMLDialogElement | null, drive: () => void): void => {
    if (!dialog) return;
    new MutationObserver(() => {
      if (dialog.open && replayActive) setTimeout(drive, 0);
    }).observe(dialog, { attributes: true, attributeFilter: ['open'] });
  };
  observe(saveDialog, () => {
    const outcome = armedOutcomeKey ? dialogOutcomes.get(armedOutcomeKey) : undefined;
    const input = document.getElementById('save-name-input') as HTMLInputElement | null;
    if (outcome?.type === 'save' && outcome.slot !== null && input) {
      input.value = outcome.slot;
      (document.getElementById('save-confirm-btn') as HTMLElement | null)?.click();
    } else {
      (document.getElementById('save-cancel-btn') as HTMLElement | null)?.click();
    }
  });
  observe(restoreDialog, () => {
    const outcome = armedOutcomeKey ? dialogOutcomes.get(armedOutcomeKey) : undefined;
    const slot = outcome?.type === 'restore' && outcome.slot !== null
      ? document.querySelector<HTMLElement>(
          `#restore-slots-list .save-slot[data-slot-name="${CSS.escape(outcome.slot)}"]`)
      : null;
    if (slot) {
      slot.click();
      (document.getElementById('restore-confirm-btn') as HTMLElement | null)?.click();
    } else {
      (document.getElementById('restore-cancel-btn') as HTMLElement | null)?.click();
    }
  });
  observe(startupDialog, () => {
    // Fresh boots replay their own history — never continue an autosave.
    (document.getElementById('startup-new-btn') as HTMLElement | null)?.click();
  });
}

// ── feed delivery ─────────────────────────────────────────────────────────

/** The last folded record's ordinal — the restart-ack strip reads it. */
let lastDeliveredOrdinal: number | undefined;
/** The replay driver's wait for the next delivered turn (`turn-pacer.ts`). */
const turns = new TurnPacer();
/** Resolvers waiting on the next restart fence (the replay driver). */
let fenceWaiters: (() => void)[] = [];

/** The room after this turn, from the `room-name` capture. */
function roomOf(record: FeedRecord): string | undefined {
  const capture = (record.captures ?? [])
    .filter(c => c.channel === 'room-name')
    .at(-1);
  return proseTextLinesOf(capture?.values).at(-1);
}

/** Structured captures of a record, keyed by channel id. */
function capturesOf(record: FeedRecord): Record<string, unknown[]> {
  const values: Record<string, unknown[]> = {};
  for (const capture of record.captures ?? []) {
    values[capture.channel] = [...(values[capture.channel] ?? []), ...capture.values];
  }
  return values;
}

function deliver(raw: unknown): void {
  const record = raw as FeedRecord;
  if (!record || typeof record.turn !== 'number') return;

  // Read the Ending before anything else folds: whether the driver may type
  // another command is decided by this, not by whether the last turn landed.
  const ending = endingOf(record.captures);
  // The turn the story ENDS on is this record's card (ADR-356 D4): the card
  // declares the ending's id and becomes the END STATE card. Later records
  // still carry the Ending (it is state), so only the flip stamps a card.
  let endedThisTurn: string | undefined;
  if (ending === 'ended' && !storyEnded) {
    storyEnded = true;
    endedThisTurn = endingIdOf(record.captures);
    trace(`story ended at turn ${record.turn}${endedThisTurn ? ` (${endedThisTurn})` : ''}`);
  } else if (ending === 'live' && storyEnded) {
    storyEnded = false;
    trace(`story live again at turn ${record.turn}`);
  }

  if (record.restart === true) {
    // A fence boots a fresh engine, so whatever ended belongs to the dead
    // lineage. Cleared here as well as from the channel, because the new boot
    // has no previous value to send `null` from.
    storyEnded = false;
  }
  showPrompt();

  if (record.restart === true) {
    dropBeforeFence = false;
    if (expectDriverFence) {
      // A driver fork/switch boot — a fresh line, never a dead session.
      expectDriverFence = false;
      // The new game's opening follows this fence unasked, and the host can
      // deliver it in this same batch, before the driver's code after its
      // fence wait has run. So it is suppressed from here, not from there
      // (its card exists), and kept for the driver's next wait (`turn-pacer.ts`).
      suppressDelivery = true;
      turns.holdForDriver();
      const waiters = fenceWaiters;
      fenceWaiters = [];
      for (const resolve of waiters) resolve();
      return;
    }
    // An AUTHOR restart: the session IS a replay of the tree (D4 — restart
    // has no meaning of its own). The board clears, the document does not;
    // the tree replays onto the rebooted engine. The client's ack turn
    // ("the story restarts") landed as a card just before this fence — it
    // is the restart mechanics, not a recorded turn: strip it.
    if (lastDeliveredOrdinal !== undefined
        && records.get(lastDeliveredOrdinal)?.command === 'restart') {
      model.spliceOut(lastDeliveredOrdinal);
    }
    const activeBefore = model.activeLine;
    cards.clear();
    clearUndo();
    records.clear();
    model.beginRebindAll();
    model.activateLine(model.mainLine);
    currentLine = model.mainLine;
    pendingDialogOutcome = null;
    bootCaptures = undefined;
    bootRecordOrdinal = undefined;
    update();
    void replayTree(activeBefore);
    return;
  }

  if (dropBeforeFence) return;         // the driver's restart ack — swallow
  // A new game's opening (ADR-404): the client marks its record `opening`
  // and gives it no command, because nothing was typed for it. It is the
  // first record of every fresh boot, and it seats the one opening card.
  const boot = isOpeningRecord(record);
  if (suppressDelivery) {
    // A replayed prefix turn: its card already exists — swallow, but pace
    // the driver's typing loop.
    turns.landed();
    return;
  }

  cards.ensureLayout();
  attachOutline();
  records.set(record.turn, record);
  lastDeliveredOrdinal = record.turn;
  if (boot && currentLine === model.mainLine) {
    bootCaptures = capturesOf(record);
    bootRecordOrdinal = record.turn;
  }
  const room = roomOf(record);
  model.activateLine(currentLine);
  // Record-time synthesis (David 2026-08-10: the JSON is the source of
  // truth): the effective policy reads THIS turn's real captures and what it
  // says persists into the card. The model applies these only when the
  // delivery APPENDS — a binding replay rebuilds state, never claims.
  const recorded = recordedTurnAssertions(policy, turnSource(record.turn));
  // The opening's record seats the one opening card (ADR-404 decision 12):
  // its claims are the opening's defaults followed by what the policy
  // recorded of the first look, which is part of the opening. Nothing of it
  // goes to a turn card, because the record makes none.
  const openingClaims =
    boot && currentLine === model.mainLine ? openingDefaultClaims(policy, bootCaptures) : [];
  const openingAssertions = boot
    ? openingAssertionsOf(openingClaims, recorded.assertions)
    : undefined;
  model.addTurn({
    ordinal: record.turn,
    command: record.command ?? '',
    boot,
    ...(room !== undefined ? { room } : {}),
    ...(!boot && recorded.assertions !== undefined ? { assertions: recorded.assertions } : {}),
    ...(!boot && recorded.skip === true ? { skip: true } : {}),
    ...(!boot && endedThisTurn !== undefined ? { ending: endedThisTurn } : {}),
    ...(openingAssertions !== undefined ? { openingAssertions } : {}),
  });
  if (pendingDialogOutcome) {
    const at = model.turnIndexOf(record.turn);
    if (at) dialogOutcomes.set(`${at.lineId}:${at.index}`, pendingDialogOutcome);
    pendingDialogOutcome = null;
  }
  if (boot) cards.addOpeningCard(record.turn);
  else cards.addTurnCard(record.turn, currentLine !== model.mainLine);
  update();
  cards.scrollToLatest();

  turns.landed();
}

const awaitNextTurn = (timeoutMs: number): Promise<boolean> => turns.next(timeoutMs);

const awaitFence = (timeoutMs: number): Promise<boolean> =>
  new Promise(resolve => {
    const timer = setTimeout(() => resolve(false), timeoutMs);
    fenceWaiters.push(() => { clearTimeout(timer); resolve(true); });
  });

// ── the replay driver (D4/D5) ─────────────────────────────────────────────

/** Types one command into the client's real input — the same door the
 *  author uses, so replayed turns arrive over the same feed as any turn. */
function typeCommand(command: string): void {
  // The engine refuses everything but the meta commands once it has stopped,
  // and returns each refusal as a completed turn. Typing anyway is what turned
  // one dead prefix into thousands of error turns, so the last line of defence
  // is here, whatever the caller believed.
  if (storyEnded && blocksCommand(command)) return;
  const input = document.getElementById('command-input') as HTMLInputElement | null;
  if (!input) return;
  input.value = command;
  input.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }));
}

function setInputHeld(held: boolean, placeholder = ''): void {
  const input = document.getElementById('command-input') as HTMLInputElement | null;
  if (!input) return;
  input.disabled = held;
  input.placeholder = placeholder;
  if (!held) input.focus();
}

/** Shows the busy bar with `text`, or hides it for null. `body.ts-busy`
 *  also spins the active pill, so the line clicked shows it is loading. */
function showBusy(text: string | null): void {
  document.body.classList.toggle('ts-busy', text !== null);
  const bar = document.getElementById('ts-busy');
  const label = document.getElementById('ts-busy-text');
  if (!bar || !label) return;
  bar.hidden = text === null;
  label.textContent = text ?? '';
}

/** How line `lineId` divides for a visit: prefix to replay, own cards to
 *  type live. The one derivation every replay path shares (`visit.ts`), so a
 *  step cannot be keyed one way here and another way there. */
function visitPlan(lineId: string): LineVisit {
  return visitPlanOf(model.pathStepsOf(lineId), model.prefixCommandsOf(lineId).length);
}

/** A line's full path as replay steps, keyed `line:turnIndex` so recorded
 *  dialog outcomes re-apply wherever their command replays. */
function pathSteps(lineId: string): ReplayStep[] {
  const plan = visitPlan(lineId);
  return [...plan.replay, ...plan.live];
}

/** The path steps BEFORE the line's own cards — a branch replay's prefix. */
function prefixSteps(lineId: string): ReplayStep[] {
  return visitPlan(lineId).replay;
}

/**
 * The fresh-boot primitive every fork, switch, restore branch, and realign
 * rides: storage-clean in-page restart (the fence arrives flagged as the
 * driver's, so nothing clears), the opening's record and `replay` steps suppressed
 * (their cards exist), then `live` steps typed visibly into `line`. Returns
 * false when a turn never arrived — the caller's state stays honest
 * (degraded, never an error).
 */
/**
 * How a fresh boot finished. `ended` and `failed` are deliberately different:
 * a line whose prefix reaches an Ending is FINISHED, and says nothing about
 * the lines after it, while a step that never landed means the driver lost
 * the feed and nothing further can be trusted.
 */
type BootOutcome = 'ok' | 'ended' | 'failed';

async function driveFreshBoot(
  line: string,
  replay: ReplayStep[],
  live: ReplayStep[],
): Promise<BootOutcome> {
  const wasBusy = driverBusy;
  trace(`boot line ${line}: ${replay.length} replayed + ${live.length} live step(s)`);
  driverBusy = true;
  replayActive = true;
  setInputHeld(true, 'replaying…');
  const total = replay.length + live.length;
  let done = 0;
  showBusy(busyLabel('line', done, total));
  const stepLanded = (): void => { done += 1; showBusy(busyLabel('line', done, total)); };
  try {
    localStorage.clear();       // fresh boots are storage-clean
    dropBeforeFence = true;
    expectDriverFence = true;
    // Pre-announce: the Swift side marks the coming fence as a driver boot,
    // so its own bookkeeping never mistakes it for an author restart.
    postToBridge({ forkBoot: true });
    typeCommand('restart');
    if (!(await awaitFence(15_000))) { trace(`boot line ${line}: no restart fence in 15s`); return 'failed'; }
    suppressDelivery = true;
    // The fresh boot's first record is its opening, which nobody types.
    if (!(await awaitNextTurn(15_000))) { trace(`boot line ${line}: no opening in 15s`); return 'failed'; }
    for (const step of replay) {
      // A prefix that reaches an Ending cannot be walked any further: the
      // engine is stopped and every command from here returns a refusal that
      // still looks like a landed turn.
      if (storyEnded) { trace(`boot line ${line}: ended during its prefix`); return 'ended'; }
      armedOutcomeKey = step.key;
      typeCommand(step.command);
      const landed = await awaitNextTurn(15_000);
      armedOutcomeKey = null;
      if (!landed) { trace(`boot line ${line}: prefix step "${step.command}" never landed`); return 'failed'; }
      stepLanded();
    }
    suppressDelivery = false;
    currentLine = line;
    model.activateLine(line);
    // A visit types the line's own commands live. On a RE-visit those cards
    // are already bound from the first one, and a bound line appends — so
    // unbind the line first and let the turns rebind in order (GH #541). The
    // prefix lines keep their bindings: nothing of theirs was redelivered.
    if (live.length > 0) model.beginRebind(line);
    for (const step of live) {
      if (storyEnded) { trace(`boot line ${line}: ended on its own cards`); return 'ended'; }
      armedOutcomeKey = step.key;
      typeCommand(step.command);
      const landed = await awaitNextTurn(15_000);
      armedOutcomeKey = null;
      if (!landed) { trace(`boot line ${line}: step "${step.command}" never landed`); return 'failed'; }
      stepLanded();
    }
    trace(`boot line ${line}: ok`);
    return 'ok';
  } finally {
    dropBeforeFence = false;
    expectDriverFence = false;
    suppressDelivery = false;
    turns.release();
    armedOutcomeKey = null;
    replayActive = false;
    driverBusy = wasBusy;
    setInputHeld(driverBusy, driverBusy ? 'restoring session…' : '');
    // Nested in a restore, the restore still owns the bar and relabels it.
    showBusy(driverBusy ? busyLabel('restore', 0, 0) : null);
    update();
  }
}

/** Branch… (D2/D5): the card's gesture means "try a different command FROM
 *  this state" — the fork lives ON the card. Fork the model, then boot the
 *  branch live. */
async function performBranch(ordinal: number, command: string): Promise<void> {
  if (replayActive || driverBusy) return;
  clearUndo();
  const id = model.branch(ordinal, command);
  if (id === null) return;
  currentLine = id;
  update();                     // the pending chip shows immediately
  await driveFreshBoot(id, prefixSteps(id), [{ command, key: `${id}:0` }]);
}

/** Chip selection: the viewed line is always the live line — replay the
 *  sibling live (all suppressed — its cards are retained), then show. */
/**
 * Visits one line: its prefix replayed suppressed (those cards belong to the
 * lines above and already exist), then its OWN cards typed live so they bind
 * to the turns that just happened.
 *
 * The distinction is the whole of it. Handing the full path in as suppressed
 * replay — which is what this did while the eager walk existed to bind every
 * line up front — positions the engine correctly and binds nothing, so the
 * line shows a fresh boot card and no results. With ADR-353 D1 there is no
 * eager walk any more, so visiting a line is the only thing that ever binds it.
 */
async function visitLine(lineId: string): Promise<BootOutcome> {
  const plan = visitPlan(lineId);
  return driveFreshBoot(lineId, plan.replay, plan.live);
}

async function selectLine(lineId: string): Promise<void> {
  if (replayActive || driverBusy || lineId === model.activeLine) return;
  if (!model.activateLine(lineId)) return;
  clearUndo();
  currentLine = lineId;
  update();                     // the view switches on retained cards
  await visitLine(lineId);
}

/**
 * The run-column click (ADR-357 D8 step 2): a failed row visits its line
 * and lands at the top of that line — the opening for the main line, the
 * first own card for a branch. A click on the line already in view only
 * scrolls. Once D9's card id rides the wire, this lands on the failing card.
 */
/** Next (`1`) or previous (`-1`) failure: one list, derived failures first
 *  (D10). A card stop is the D9 landing — the line made live, the card
 *  scrolled and marked. A derived failure has no card: its row is in the
 *  Test run log, which marks it from the snapshot (`failureHeader`). Inert
 *  on an empty list (AC-9). */
async function stepFailure(delta: 1 | -1): Promise<void> {
  if (replayActive || driverBusy) return;
  const stops = filterStops(failureStopsOf(runState), failNav.query);
  const index = stepIndex(stops.length, failNav.index, delta);
  if (index === undefined) return;
  failNav.index = index;
  const stop = stops[index];
  postRunSnapshot();   // the log shows where the walk stands
  if (stop.kind === 'derived') return;
  await visitFailure({ lineId: stop.lineId, ...(stop.cardId !== undefined ? { cardId: stop.cardId } : {}) });
}

/** A row of the Test run log was clicked, or the walk stepped to a card
 *  (ADR-357 D8 step 2, D9): show the cards, make the line live, then land on
 *  the failing card the wire named; the line's top when it named none or the
 *  card is no longer on the board. */
async function visitFailure(target: RunVisitTarget): Promise<void> {
  if (replayActive || driverBusy) return;
  const { lineId, cardId } = target;
  cards.showTab(tabAfterLinePick());
  if (lineId !== model.activeLine) {
    await selectLine(lineId);
    if (model.activeLine !== lineId) return;   // the line no longer exists
  }
  if (cardId !== undefined && cards.scrollToCard(cardId)) return;
  cards.scrollToLineTop(lineId);
}

/** Chip ✕: the branch, its descendants, and their cards go. Deleting the
 *  VIEWED branch replays its parent live — the view is always the live
 *  line. Not on the ⌘Z stack: it changes what was played. */
async function performDeleteBranch(lineId: string): Promise<void> {
  if (replayActive || driverBusy) return;
  const result = model.deleteBranch(lineId);
  if (result === null) return;
  clearUndo();
  currentLine = model.activeLine;
  update();                     // chips/cards/document reconcile immediately
  if (result.wasActive) {
    // The dead branch was live on the engine — replay the surviving parent.
    await driveFreshBoot(result.parentLine, pathSteps(result.parentLine), []);
  }
}

/** Card ✕ (D4/Q-4): tail-cut — the turn and everything after it, branches
 *  included. The engine holds post-cut state, so the surviving line replays
 *  (suppressed — its cards are retained) to realign. Clears ⌘Z. */
async function performTailCut(ordinal: number): Promise<void> {
  if (replayActive || driverBusy) return;
  const result = model.tailCut(ordinal);
  if (result === null) return;
  clearUndo();
  currentLine = model.activeLine;
  update();                     // the cut cards leave the board immediately
  await driveFreshBoot(model.activeLine, pathSteps(model.activeLine), []);
}

// ── restore on boot / after an author restart ─────────────────────────────

/**
 * Replays ONE line onto a booting engine (ADR-353 D1): the main line's own
 * commands type live, so delivered turns bind to the document's cards, and
 * then — only if the main line came through intact and the session was left
 * somewhere else — the active line is visited. Every other line is left
 * unvisited until someone asks for it; its verdict is the run column's job,
 * not this driver's. Any step that fails leaves what landed — degraded,
 * never an error.
 *
 * The name is older than the behavior: this replayed the whole tree until
 * the walk was deleted, and the boot path still calls it by that name.
 */
async function replayTree(activeTarget: string): Promise<void> {
  driverBusy = true;
  replayActive = true;
  setInputHeld(true, 'restoring session…');
  showBusy(busyLabel('restore', 0, 0));
  try {
    currentLine = model.mainLine;
    model.activateLine(model.mainLine);
    // The engine runs the root's opening itself — wait for its record unless
    // it already arrived (drained queue, or the fence's reboot landing first).
    if (!model.hasOpening) await awaitNextTurn(15_000);
    let intact = true;
    const mainCommands = model.ownCommandsOf(model.mainLine);
    for (const [index, command] of mainCommands.entries()) {
      showBusy(busyLabel('restore', index, mainCommands.length));
      if (storyEnded) { trace(`main line: ended after ${index} of ${mainCommands.length} command(s)`); intact = false; break; }
      armedOutcomeKey = `${model.mainLine}:${index}`;
      typeCommand(command);
      const landed = await awaitNextTurn(15_000);
      armedOutcomeKey = null;
      if (!landed) { trace(`main line: "${command}" never landed (${index} of ${mainCommands.length})`); intact = false; break; }
    }
    trace(`main line: replayed ${mainCommands.length} command(s), intact=${intact}`);
    replayActive = false;

    // ADR-353 D1: ONE LINE, NOT THE TREE. This used to continue here by
    // walking every other line — each a fresh boot plus a replay of its whole
    // prefix from the root — and then replaying the active line once more. The
    // cost was the sum of every line's prefix rather than the length of the
    // one being read: secret-letter's 565 authored commands became 3,854
    // executed, minutes of retyping to bind cards for branches nobody had
    // opened. An unvisited line is not unknown, either — the run column already
    // folds `test --tree --json` per line, which is where its verdict comes
    // from. So the walk is gone, and a line is visited when it is asked for.
    if (intact && model.lineIds().includes(activeTarget) && activeTarget !== currentLine) {
      model.activateLine(activeTarget);
      await visitLine(activeTarget);
    }
  } finally {
    replayActive = false;
    driverBusy = false;
    armedOutcomeKey = null;
    setInputHeld(false);
    showBusy(null);
    update();
  }
}

// ── boot ──────────────────────────────────────────────────────────────────

const queued = surfaceWindow.__sharpeeTestingSurface?.q ?? [];
surfaceWindow.__sharpeeTestingSurface = {
  deliver,
  runLine: deliverRunLine,
  runExit: deliverRunExit,
  runStart: deliverRunStart,
  buildChanged: deliverBuildChanged,
  lockResult: deliverLockResult,
  run: startRun,
  resetRun: clearRun,
  logGesture: deliverLogGesture,
  renameEmitted,
};

cards.ensureLayout();
attachOutline();
installDialogHooks();
// ⌘Z — undo the last authoring gesture (never inside a text field, where
// the field's own undo belongs to the field).
document.addEventListener('keydown', event => {
  if (!(event.metaKey || event.ctrlKey) || event.key !== 'z' || event.shiftKey) return;
  const target = event.target as HTMLElement | null;
  if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
  event.preventDefault();
  performUndo();
});
// F8 / Shift+F8 — next / previous failure (ADR-357 D6, D10), a Testing-tab
// command: it never leaves the tab, and it is not bound while a text field
// has focus.
document.addEventListener('keydown', event => {
  if (event.key !== 'F8' || event.metaKey || event.ctrlKey || event.altKey) return;
  const target = event.target as HTMLElement | null;
  if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) return;
  event.preventDefault();
  void stepFailure(event.shiftKey ? -1 : 1);
});

// Adopt the persisted tree BEFORE draining the queue, so the opening's record binds
// to the tree's cards rather than appending fresh ones.
let loadedDocument = false;
const admission = admitBootDocument(bootSession?.tree, seed);
// The diff base is what is on disk: an adopted tree's files, and equally a
// malformed tree's — the first post then removes the files it could not read
// rather than leaving them beside the fresh tree's (always-recording
// overwrites, AC-4). A refused tree is never written, so its base is moot.
lastTreeFiles = { ...(bootSession?.tree ?? {}) };
if (admission.document) {
  model.load(admission.document);
  currentLine = model.mainLine;
  dialogOutcomes = new Map(bootSession?.view?.dialogs ?? []);
  loadedDocument = true;
  // The last run survives the reload (ADR-357 D11): restored from the
  // sidecar and judged against this tree and build. A sidecar that does not
  // read as a stored run restores nothing — unknown, shown as no result.
  if (restoreRun(runState, bootSession?.view?.lastRun)) {
    lastStoredRun = storedRunOf(runState);
    evaluateStaleness();
  }
}
// AC-4 / GH #540: a refused tree — newer than this build reads, or pinned at
// a seed the engine did not boot at — is named and never written; the
// session works as a scratch board over a fresh tree. A malformed one is
// neither: the model already holds a fresh empty tree — degrade quietly.
if (admission.writeLocked) documentWriteLocked = true;
if (admission.notice) cards.setNotice(admission.notice);

watchPrompt();
for (const record of queued) deliver(record);

// The page as it boots, before any replay: the Cards tab titled for the line
// the tree opens on, Lines tinted from a restored run, and the run's first
// snapshot posted so the Test run log shows this page's run and no other's.
cards.render();
renderRun();

if (loadedDocument && model.document.cards.length > 0) {
  const active = bootSession?.view?.active;
  void replayTree(typeof active === 'string' ? active : model.mainLine);
}
