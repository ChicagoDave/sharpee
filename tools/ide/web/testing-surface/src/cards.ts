/**
 * cards.ts — the testing play surface's DOM layer (ADR-307: the tree is the
 * model; the cards column is its human view).
 *
 * Purpose: builds the two-column layout over the testing page and renders
 *   the cards column from the TreeSessionModel — one outlined card per bound
 *   turn holding the client's OWN rendered elements (moved out of the prose
 *   staging pane by their `data-turn` anchors, so engine.css fidelity is
 *   kept), the card's assertion lines, the authoring action row, the Branch
 *   gesture with sibling chip rows, and the card's tail-cut ✕ (D4/Q-4,
 *   armed-then-confirmed like the chip ✕ — one destruction idiom). The v1
 *   checkbox rail, title strips, summary cards, and collapse controls are
 *   gone with the range model (D3). All state changes go through the model;
 *   this layer only renders and forwards gestures.
 *
 * Public interface: CardsView (ensureLayout, addOpeningCard, addTurnCard, clear, render,
 *   scrollToLatest, scrollToCard, scrollToLineTop, focusDerivedRow, setNotice),
 *   CardsDelegate, FailureNavState.
 * Owner context: tools/ide — the testing play surface's web bundle.
 */

import type { ExplainGroup } from './character';
import type { DeleteRef, SourceLine } from './compose';
import {
  endingSiteLabel,
  groupDerivedRows,
  restOf,
  siteLabel,
  type DerivedBranchRow,
  type DerivedSummary,
  type SourceSpan,
} from './derived';
import { claimBadgeText, claimLockText, claimLockVisit, claimNameText, claimWhyText, claimsCountsOf, claimsHeaderText, type ClaimRow } from './claims';
import type { ComposeFix } from '@sharpee/ide-protocol';
import {
  LENS_NEVER_GATES, LENS_NOTHING_TO_WRITE, lensAbsenceText, lensCardLines, lensCardRequest, lensDescriptionRequest,
  lensFixOffer, lensFoldStripsOf, lensFoldText, lensHeaderSummary, lensSoundnessLines, lensSourceLabel, lensSourceRequest,
  lensStatusOf, lensWriteRowsOf, type LensFindingRow, type LensStatus, type SourceRange, type SourceRequest,
} from './lens';
import type { BranchPoint, TreeSessionModel } from './model';
import {
  firstFailureOutput, firstFailureText, runRowVisitTarget, runRowsOf, runVerdictOf, type RunColumnRow, type RunVisitTarget,
  type RunColumnState,
} from './run';

/** Chip labels interpolate model strings into innerHTML — escape them. */
function escapeHtml(text: string): string {
  return text.replace(/&/g, '&amp;').replace(/</g, '&lt;');
}

/** Gesture sink — main.ts routes these into the model and re-renders. */
export interface CardsDelegate {
  /** The card's ✕ — tail-cut: this turn and everything after it (D4/Q-4). */
  onTailCut(ordinal: number): void;
  /** A chip's ✕ — delete that branch (and every branch forked from it). */
  onDeleteBranch(lineId: string): void;
  /** Authoring gestures — all routed to model mutators. */
  onAddContains(ordinal: number, text: string): void;
  onNotContains(ordinal: number, text: string): void;
  onToggleExact(ordinal: number): void;
  /** Pickers open anchored to their buttons; main.ts owns the options. */
  onStatePicker(ordinal: number, anchor: HTMLElement): void;
  onEventPicker(ordinal: number, anchor: HTMLElement): void;
  onChannelPicker(ordinal: number, anchor: HTMLElement): void;
  /** Lock… (ADR-367 D7): lock a fact true after this turn as a claim — main.ts runs `sharpee claim` through the host. */
  onLock(ordinal: number, anchor: HTMLElement): void;
  /** Branching (D5): fork ON this card with the typed alternate. */
  onBranch(ordinal: number, command: string): void;
  /** A sibling chip was clicked — replay that line live and view it. */
  onSelectLine(lineId: string): void;
  /** A failed row in the run column was clicked — visit its line and land
   *  on the failing card when the wire named it, else at the top of the
   *  line (ADR-357 D8 step 2, D9). */
  onVisitFailure(target: RunVisitTarget): void;
  /** The Run button: run the story's tree document at the pinned seed. */
  onRun(): void;
  /** The run column's current state — main.ts owns the fold. */
  runColumn(): RunColumnState;
  /** Next (`1`) or previous (`-1`) failure (ADR-357 D6/D10) — main.ts walks the list. */
  onStepFailure(delta: 1 | -1): void;
  /** The "failures only" switch moved. */
  onFailuresOnly(on: boolean): void;
  /** The text in the switch's filter field changed. */
  onFailureFilter(query: string): void;
  /** What the failure header shows — main.ts owns the walk's state. */
  failureNav(): FailureNavState;
  /** A span in the run column was clicked: open the editor there. `file`
   *  is relative to the story file's directory, null for the story file.
   *  `range`, when present, is the phrase to select on that line (ADR-408
   *  D9); without it the host opens the line, as before. */
  onOpenSource(file: string | null, line: number, range?: SourceRange): void;
  /** A lens card's edit was chosen (ADR-409 D7.4): the host applies it to the source. */
  onApplyFix(fix: ComposeFix): void;
  /** The card's assertion lines (authored claims or live defaults). */
  assertionLines(ordinal: number): SourceLine[];
  /** The turn's explain groups — per-NPC character rows (ADR-318 D11)
   *  plus scene wire and exchange affordances (ADR-320 D12); empty when
   *  the turn had no character-model or scene activity. */
  characterExplain(ordinal: number): ExplainGroup[];
  /** A panel line's ✓ — assert this event as a channel claim on the card
   *  (the claim's fragments pin the event on the line's own channel —
   *  `character`, `scene`, or `exchange-affordances`; the run validates
   *  it). */
  onAssertCharacter(ordinal: number, fragments: string[], channel: string): void;
  /** A line's ✕ — delete that assertion through its DeleteRef. */
  onRemoveAssertion(del: DeleteRef): void;
  /** The region a room belongs to (Story IR), or undefined — grouping
   *  (David 2026-08-10: derived, never persisted). */
  regionOf(room: string | undefined): string | undefined;
  /** Collapsed state for a region-group key (view-state ephemera, D7). */
  isRegionCollapsed(key: string): boolean;
  /** A region header was clicked — toggle its collapse. */
  onToggleRegion(key: string): void;
}

/** Per-turn DOM handles, keyed by ordinal. */
/** The failure header's state, as main.ts holds it (ADR-357 D6). */
export interface FailureNavState {
  /** `no failures`, `3 failing`, `3 failing, 1 edited since run`. */
  count: string;
  /** Whether next/previous have anywhere to go. */
  canStep: boolean;
  /** The switch is on: the outline is narrowed and the filter field shows. */
  only: boolean;
  query: string;
}

interface CardRow {
  row: HTMLElement;
  /** The END STATE mark in the card's meta line (ADR-356 D4), shown while
   *  the card declares an ending. */
  endState: HTMLElement;
  /** The LOCK marks (ADR-367 D5/D7): one per claim the card's `locks` names,
   *  read off the card on every render. */
  locks: HTMLElement;
  asserts: HTMLElement;
  exactButton: HTMLButtonElement | null;
  branchButton: HTMLButtonElement | null;
  /** The card's "explain this NPC's turn" section (ADR-318 D11). */
  character: HTMLElement;
  characterButton: HTMLButtonElement;
  /** Panel open state — view ephemera, per card, never persisted. */
  characterOpen: boolean;
}

/** One contiguous run of same-region cards on the active path. `region`
 *  undefined = an ungrouped run (region-less rooms) — no header. */
export interface RegionGroup {
  /** Collapse-state key (`Grounds#0`) — absent for ungrouped runs. */
  key?: string;
  region?: string;
  ordinals: number[];
}

/**
 * Cut the path's ordinals into contiguous region runs (David 2026-08-10:
 * grouping is DERIVED from each turn's room via the Story IR's regions,
 * chronological — re-entering a region starts a NEW group; nothing
 * persists in the document). A card without a room (the opening) inherits
 * its neighbors' region: the previous card's, or for leading cards the
 * first known one. A room in no region breaks the run (ungrouped).
 *
 * @param ordinals the active path's ordinals, in play order.
 * @param roomOf the session's room for an ordinal (derived-label data).
 * @param regionOf the Story IR's region for a room.
 * @returns the runs in order; empty input → empty.
 */
export function groupByRegion(
  ordinals: number[],
  roomOf: (ordinal: number) => string | undefined,
  regionOf: (room: string | undefined) => string | undefined,
): RegionGroup[] {
  const HOLE = Symbol('no room');
  const raw: (string | undefined | typeof HOLE)[] = ordinals.map((ordinal) => {
    const room = roomOf(ordinal);
    return room === undefined ? HOLE : regionOf(room);
  });
  // Fill holes from the previous card's region; leading holes take the
  // first known value (an all-hole path carries undefined — one flat run).
  let carry: string | undefined = raw.find(
    (entry): entry is string | undefined => entry !== HOLE,
  );
  const assigned: (string | undefined)[] = raw.map((entry) => {
    if (entry !== HOLE) carry = entry;
    return carry;
  });

  const groups: RegionGroup[] = [];
  for (let index = 0; index < ordinals.length; index += 1) {
    const region = assigned[index];
    const last = groups.at(-1);
    if (last !== undefined && last.region === region) {
      last.ordinals.push(ordinals[index]);
    } else {
      groups.push({
        ...(region !== undefined ? { region, key: `${region}#${groups.length}` } : {}),
        ordinals: [ordinals[index]],
      });
    }
  }
  return groups;
}

export class CardsView {
  private cards = new Map<number, CardRow>();
  /** One chip row per fork-point card, keyed by the card's bound ordinal. */
  private branchRows = new Map<number, HTMLElement>();
  /** One header row per region group on the path, keyed by group key. */
  private regionRows = new Map<string, HTMLElement>();
  private host!: HTMLElement;
  private session!: HTMLElement;
  private notice: HTMLElement | null = null;
  /** Run-column groups the author opened — `subject:<s>`, `shape:<s>`
   *  (closed by default) — view ephemera, never persisted. */
  private openGroups = new Set<string>();
  /** Coverage rows the author closed — `branches`, `endings`, `rooms`
   *  (open by default while they have gaps) — view ephemera. */
  private closedCoverage = new Set<string>();
  /** Run-column sections the author opened or closed — `claims`, `derived`,
   *  `coverage`, `lens` — overriding each one's default (open only while it
   *  holds a failure). View ephemera, never persisted. */
  private sectionChoice = new Map<string, boolean>();
  /** Whether the lens section's fold (the findings not to write, and what the
   *  lens did not check) is open. View ephemera. */
  private lensFoldOpen = false;
  /** The card whose controls show (finding C-7); undefined before any card. */
  private selectedOrdinal: number | undefined;
  /** Whether the selection follows the play point: true until the author
   *  selects a card that is not the last, and again when they select the last. */
  private selectionFollowsPlay = true;

  constructor(
    private readonly model: TreeSessionModel,
    private readonly delegate: CardsDelegate,
  ) {}

  /**
   * Takes the page over once: hides the client's window (its prose pane
   * keeps receiving turns as staging), builds the cards and run columns, and
   * reparents the client's input bar under the cards column so play
   * continues to work untouched.
   */
  ensureLayout(): void {
    if (document.getElementById('ts-root')) return;
    document.body.classList.add('ts-active');

    const root = document.createElement('div');
    root.id = 'ts-root';
    root.innerHTML = `
      <div class="ts-outline-col">
        <div class="ts-col-head"><span>lines</span></div>
        <div id="ts-outline"></div>
      </div>
      <div class="ts-left">
        <div class="ts-busy" id="ts-busy" role="status" aria-live="polite" hidden>
          <span class="ts-spinner" aria-hidden="true"></span><span id="ts-busy-text"></span>
        </div>
        <div class="ts-position" id="ts-position" aria-label="where this line sits"></div>
        <div class="ts-session"><div id="ts-cards"></div></div>
        <div class="ts-input-row"></div>
      </div>
      <div class="ts-run-col">
        <div class="ts-col-head"><span>test run</span>
          <button class="ts-run-btn" id="ts-run-btn"
                  title="Run the story's test tree at the pinned seed">Run</button>
        </div>
        <div class="ts-fail-nav" id="ts-fail-nav">
          <button type="button" class="ts-fail-step" id="ts-fail-prev" title="Previous failure (Shift+F8)" disabled>‹</button>
          <button type="button" class="ts-fail-step" id="ts-fail-next" title="Next failure (F8)" disabled>›</button>
          <span class="ts-fail-count" id="ts-fail-count">no failures</span>
          <label class="ts-fail-only-label"><input type="checkbox" id="ts-fail-only"> failures only</label>
          <input type="search" class="ts-fail-filter" id="ts-fail-filter" placeholder="filter failures" aria-label="filter failures" hidden>
        </div>
        <div id="ts-run-results"><span class="ts-pending-note">not run yet</span></div>
      </div>`;
    document.body.appendChild(root);
    document.getElementById('ts-run-btn')!
      .addEventListener('click', () => this.delegate.onRun());
    // Failure navigation (ADR-357 D6/D10): next/previous step the one list,
    // the switch narrows the outline, the field narrows by failure text.
    document.getElementById('ts-fail-prev')!.addEventListener('click', () => this.delegate.onStepFailure(-1));
    document.getElementById('ts-fail-next')!.addEventListener('click', () => this.delegate.onStepFailure(1));
    document.getElementById('ts-fail-only')!.addEventListener('change', (event) =>
      this.delegate.onFailuresOnly((event.target as HTMLInputElement).checked));
    document.getElementById('ts-fail-filter')!.addEventListener('input', (event) =>
      this.delegate.onFailureFilter((event.target as HTMLInputElement).value));

    const inputBar = document.getElementById('input-area');
    if (inputBar) root.querySelector('.ts-input-row')!.appendChild(inputBar);

    this.host = document.getElementById('ts-cards')!;
    this.session = root.querySelector('.ts-session')!;
    this.installSelectionGesture();
    this.installFocusGuard();
  }

  /** A one-line notice above the cards (the refused-document message, AC-4).
   *  Pass undefined to clear. */
  setNotice(text: string | undefined): void {
    if (text === undefined) {
      this.notice?.remove();
      this.notice = null;
      return;
    }
    if (!this.notice) {
      this.notice = document.createElement('div');
      this.notice.className = 'ts-notice';
      this.host.before(this.notice);
    }
    this.notice.textContent = text;
  }

  /**
   * The client keeps a document-level click handler that refocuses its
   * command input on every click — which would yank focus out of the
   * surface's inline inputs (the Branch…/Not contains… prompts, the picker
   * filter) the instant they spawn or are clicked. The guard runs after the
   * whole click dispatch (capture + setTimeout) and gives focus back to the
   * surface field the click was for; a click anywhere else retires any open
   * inline prompt.
   */
  private installFocusGuard(): void {
    document.addEventListener('click', event => {
      const target = event.target instanceof Element ? event.target : null;
      const container = target?.closest('.ts-actions, .ts-picker') ?? null;
      if (container) {
        const field = container.querySelector('input');
        if (field) setTimeout(() => field.focus(), 0);
      } else {
        this.retirePrompt();
      }
    }, true);
  }

  /** The one open inline action-row prompt, if any. */
  private activePrompt: HTMLInputElement | null = null;

  private retirePrompt(): void {
    this.activePrompt?.remove();
    this.activePrompt = null;
  }

  /** Contains-by-selection (ADR-301's default gesture): select prose in a
   *  card and a floating Add contains button appears. */
  private installSelectionGesture(): void {
    const button = document.createElement('button');
    button.id = 'ts-add-contains';
    button.textContent = 'Add contains';
    document.body.appendChild(button);
    let pending: { ordinal: number; text: string } | null = null;

    document.addEventListener('selectionchange', () => {
      const selection = window.getSelection();
      const text = selection ? selection.toString().trim() : '';
      if (!text || !selection || selection.rangeCount === 0) {
        button.style.display = 'none';
        pending = null;
        return;
      }
      const node = selection.anchorNode instanceof Element
        ? selection.anchorNode
        : selection.anchorNode?.parentElement;
      const prose = node?.closest?.('.ts-prose');
      const row = prose?.closest?.('[data-ts-ordinal]');
      const ordinal = row ? Number(row.getAttribute('data-ts-ordinal')) : NaN;
      if (!Number.isFinite(ordinal)) {
        button.style.display = 'none';
        pending = null;
        return;
      }
      const rect = selection.getRangeAt(0).getBoundingClientRect();
      button.style.left = `${Math.max(8, rect.left)}px`;
      button.style.top = `${rect.bottom + 6}px`;
      button.style.display = 'block';
      pending = { ordinal, text };
    });

    button.addEventListener('mousedown', event => {
      event.preventDefault(); // keep the selection alive through the click
      if (!pending) return;
      this.delegate.onAddContains(pending.ordinal, pending.text);
      window.getSelection()?.removeAllRanges();
      button.style.display = 'none';
      pending = null;
    });
  }

  /** The prose staging pane the client renders into. */
  private stagingPane(): HTMLElement | null {
    return document.getElementById('text-content');
  }

  /**
   * Builds the opening card (ordinal 0) from the opening's record by MOVING
   * what the client staged for it out of the staging pane: everything staged
   * ahead of the first stamped element (the prologue), then every element
   * stamped with the record's ordinal (the banner and the first room; the 6f
   * anchor contract — the client stamps before it posts, so the elements are
   * there by delivery time). The record makes no card of its own: the opening
   * is one card, and the first look is part of it (ADR-404 decision 12).
   * Nothing is built while the model has no opening seated.
   *
   * @param recordOrdinal the feed ordinal of the record that seated the opening
   */
  addOpeningCard(recordOrdinal: number): void {
    const staging = this.stagingPane();
    if (!staging || !this.model.hasOpening) return;
    const prose = [
      ...this.unstampedHead(staging),
      ...[...staging.children].filter(el => el.getAttribute('data-turn') === String(recordOrdinal)),
    ];
    const existing = this.cards.get(0);
    if (existing === undefined) {
      this.buildRow(0, false, prose);
      return;
    }
    const host = existing.row.querySelector('.ts-prose');
    for (const el of prose) host?.appendChild(el);
  }

  /**
   * Builds the card for a delivered turn by MOVING its `data-turn`-stamped
   * elements out of the staging pane (the 6f anchor contract). A turn that
   * finds the opening seated in the model and not yet on the board (a replay
   * that types the line's commands with its opening's record suppressed)
   * builds the opening card first, from whatever is staged ahead of the
   * first stamped element.
   */
  addTurnCard(ordinal: number, branch = false): void {
    const staging = this.stagingPane();
    if (!staging) return;

    const stamped = [...staging.children]
      .filter(el => el.getAttribute('data-turn') === String(ordinal));

    if (!this.cards.has(0) && this.model.hasOpening) {
      this.buildRow(0, false, this.unstampedHead(staging));
    }

    this.buildRow(ordinal, branch, stamped);
  }

  /** What the client staged ahead of its first turn-stamped element. */
  private unstampedHead(staging: HTMLElement): Element[] {
    const head: Element[] = [];
    for (const child of [...staging.children]) {
      if (child.hasAttribute('data-turn')) break;
      head.push(child);
    }
    return head;
  }

  private buildRow(ordinal: number, branch: boolean, prose: Element[]): void {
    const row = document.createElement('div');
    row.className = 'ts-turn';
    row.setAttribute('data-ts-ordinal', String(ordinal));

    const column = document.createElement('div');
    column.className = 'ts-card-column';

    const block = document.createElement('div');
    block.className = 'ts-block';
    const meta = document.createElement('div');
    meta.className = 'ts-meta';
    meta.textContent = ordinal === 0
      ? 'opening'
      : `turn ${ordinal}${branch ? ' · branch' : ''}`;
    // END STATE (ADR-356 D4): the story ended on this turn. The mark reads
    // the card's own `ending`, filled by render() — a loaded document's
    // ending card shows it before any replay, a live ending the moment it
    // lands. No command lands here and nothing forks from here.
    const endState = document.createElement('span');
    endState.className = 'ts-end-state';
    endState.style.display = 'none';
    meta.appendChild(endState);
    // LOCK (ADR-367 D5): the claims locked on this card, from the card's
    // own `locks` — a loaded document shows them before any replay.
    const locks = document.createElement('span');
    locks.className = 'ts-lock-marks';
    meta.appendChild(locks);

    // Tail-cut (D4/Q-4): the card's hover ✕, armed-then-confirmed — the
    // same two-act destruction idiom as the chip's ✕. Turn cards only: the
    // opening is the session's fabric.
    if (this.model.cardAt(ordinal)?.type === 'turn') {
      const cut = document.createElement('button');
      cut.className = 'ts-card-delete';
      cut.textContent = '✕';
      cut.title = 'Delete this turn and everything after it — branches too';
      cut.addEventListener('click', event => {
        event.stopPropagation();
        if (cut.classList.contains('ts-armed')) {
          this.delegate.onTailCut(ordinal);
        } else {
          cut.classList.add('ts-armed');
          cut.textContent = 'delete?';
          setTimeout(() => {
            cut.classList.remove('ts-armed');
            cut.textContent = '✕';
          }, 2500);
        }
      });
      meta.appendChild(cut);
    }

    const proseHost = document.createElement('div');
    proseHost.className = 'ts-prose';
    for (const el of prose) proseHost.appendChild(el);
    // The card's assertions: under the prose, above the action row.
    // Filled by render() — claims change on every gesture.
    const asserts = document.createElement('div');
    asserts.className = 'ts-asserts';
    asserts.style.display = 'none';
    // "Explain this NPC's turn" (ADR-318 D11): under the assertions, filled
    // by render() while the toggle is open. Observation only — nothing here
    // touches the document.
    const character = document.createElement('div');
    character.className = 'ts-character';
    character.style.display = 'none';
    block.append(meta, proseHost, asserts, character);

    // The action row: assertion gestures for THIS turn. The buttons write
    // into the card's assertion list in the document.
    const actions = document.createElement('div');
    actions.className = 'ts-actions';
    // Finding C-7: the row shows on the selected card only (CSS keys on
    // `ts-card-selected`), grouped as the approved mock draws it — the five
    // assertion gestures under "assert", then a gap, then the NPC toggle,
    // Lock… and Branch….
    const assertLabel = document.createElement('span');
    assertLabel.className = 'ts-actions-label';
    assertLabel.textContent = 'assert';
    actions.appendChild(assertLabel);

    /** Spawns an inline input in the row; Enter commits, Esc cancels, a
     *  click outside the row retires it (never on blur — the client's
     *  refocus handler blurs surface fields on every click). */
    const promptText = (placeholder: string, commit: (text: string) => void): void => {
      this.retirePrompt();
      const input = document.createElement('input');
      input.placeholder = placeholder;
      actions.appendChild(input);
      this.activePrompt = input;
      input.focus();
      input.addEventListener('keydown', event => {
        if (event.key === 'Enter' && input.value.trim()) {
          commit(input.value.trim());
          this.retirePrompt();
        } else if (event.key === 'Escape') {
          this.retirePrompt();
        }
      });
    };

    const notButton = document.createElement('button');
    notButton.textContent = 'Not contains…';
    notButton.title = 'Text that must NOT appear in this turn';
    notButton.addEventListener('click', () =>
      promptText('text that must NOT appear…',
                 text => this.delegate.onNotContains(ordinal, text)));
    actions.appendChild(notButton);

    // Exact is a typed turn's alone: the opening's row is checked against
    // everything the opening printed, in no single block a whole-output
    // match could name.
    let exactButton: HTMLButtonElement | null = null;
    if (ordinal > 0) {
      exactButton = document.createElement('button');
      exactButton.textContent = 'Exact';
      exactButton.title = 'This turn asserts its whole output — the literal block';
      exactButton.addEventListener('click', () => this.delegate.onToggleExact(ordinal));
      actions.appendChild(exactButton);
    }

    // State and Event serve the opening too: the first look is part of it,
    // so the world it left and the events it emitted are the opening's.
    const stateButton = document.createElement('button');
    stateButton.textContent = 'State…';
    stateButton.title = ordinal === 0
      ? 'Assert something the world holds after the opening'
      : 'Assert something the world holds after this turn';
    stateButton.addEventListener('click', () =>
      this.delegate.onStatePicker(ordinal, stateButton));
    actions.appendChild(stateButton);

    const eventButton = document.createElement('button');
    eventButton.textContent = 'Event…';
    eventButton.title = ordinal === 0
      ? 'Assert an event the opening emitted'
      : 'Assert an event this turn emitted';
    eventButton.addEventListener('click', () =>
      this.delegate.onEventPicker(ordinal, eventButton));
    actions.appendChild(eventButton);

    // Lock… (ADR-367 D7): a typed turn's reached state becomes a claim
    // with its set proposed from the line — through `sharpee claim`.
    let lockButton: HTMLButtonElement | null = null;
    if (this.model.cardAt(ordinal)?.type === 'turn') {
      const lock = document.createElement('button');
      lock.textContent = 'Lock…';
      lock.title = 'Lock a fact true after this turn as a claim, its necessary set proposed from this line';
      lock.addEventListener('click', () => this.delegate.onLock(ordinal, lock));
      lockButton = lock;
    }

    // The Channel picker serves the OPENING too (David 2026-08-10): its
    // claims ARE channel claims (prologue, title, description, …), read
    // from the boot captures.
    const channelButton = document.createElement('button');
    channelButton.textContent = 'Channel…';
    channelButton.title = ordinal === 0
      ? 'Assert on a channel the opening captured (prologue, banner, …)'
      : 'Assert on a channel this turn captured';
    channelButton.addEventListener('click', () =>
      this.delegate.onChannelPicker(ordinal, channelButton));
    actions.appendChild(channelButton);
    const gap = document.createElement('span');
    gap.className = 'ts-actions-gap';
    actions.appendChild(gap);

    // The NPC toggle: shown by render() only when the turn carried
    // character-model rows (the author channel is sparse), with the count.
    const characterButton = document.createElement('button');
    characterButton.className = 'ts-npc-toggle';
    characterButton.style.display = 'none';
    characterButton.title =
      "Explain this turn's character-model activity — forces, lies, conscience, "
      + 'transitions, conversation scenes, and open-exchange responses';
    characterButton.addEventListener('click', () => {
      const card = this.cards.get(ordinal);
      if (!card) return;
      card.characterOpen = !card.characterOpen;
      this.renderCharacter(card, ordinal);
    });
    actions.appendChild(characterButton);
    if (lockButton !== null) actions.appendChild(lockButton);

    // The opening forks too: its branch is an alternate first command.
    const branchButton = document.createElement('button');
    branchButton.textContent = 'Branch…';
    branchButton.title = ordinal === 0
      ? 'Try a different first command — what follows becomes a sibling branch'
      : 'Try a different command from this point — what follows becomes a sibling branch';
    branchButton.style.display = 'none';
    branchButton.addEventListener('click', () =>
      promptText('alternate command, e.g. east',
                 command => this.delegate.onBranch(ordinal, command)));
    actions.appendChild(branchButton);
    block.appendChild(actions);

    // Selecting a card (C-7): a click on the card that is not on one of its
    // controls, a link or a text selection, or focus arriving anywhere in it
    // (Tab reaches the card itself), makes it the card whose controls show.
    block.tabIndex = 0;
    block.addEventListener('click', (event) => {
      const target = event.target instanceof Element ? event.target : null;
      if (target?.closest('button, input, a, .ts-picker')) return;
      if ((window.getSelection()?.toString().trim() ?? '') !== '') return;
      this.selectCard(ordinal);
    });
    block.addEventListener('focusin', () => this.selectCard(ordinal));

    column.append(block);
    row.append(column);
    this.host.appendChild(row);
    this.cards.set(ordinal, {
      row, endState, locks, asserts, exactButton, branchButton,
      character, characterButton, characterOpen: false,
    });
  }

  /** Re-fills one card's assertion list from the delegate's composed lines.
   *  Literal block lines (Exact's whole-turn text) render dimmed and are
   *  never deletable line-by-line — the exact tag deletes the block whole. */
  private renderAssertions(card: CardRow, ordinal: number): void {
    const lines = this.delegate.assertionLines(ordinal);
    card.asserts.innerHTML = '';
    card.asserts.style.display = lines.length === 0 ? 'none' : '';
    for (const line of lines) {
      const row = document.createElement('div');
      row.className = `ts-assert-line ts-assert-${line.kind}`;
      const text = document.createElement('span');
      text.className = 'ts-assert-text';
      text.textContent = line.text;
      row.appendChild(text);
      if (line.del) {
        const del = line.del;
        const remove = document.createElement('button');
        remove.className = 'ts-assert-delete';
        remove.textContent = '✕';
        remove.title = 'Delete this assertion';
        remove.addEventListener('click', () => this.delegate.onRemoveAssertion(del));
        row.appendChild(remove);
      }
      // A policy [SKIP] on a turn that carried character-model rows: say
      // where the turn's assertable meaning lives, and take the author
      // there (David 2026-08-16 — the bare tag read as "nothing to assert").
      if (line.kind === 'skip' && line.text === '[SKIP]'
          && this.delegate.characterExplain(ordinal).length > 0) {
        const hint = document.createElement('button');
        hint.className = 'ts-skip-npc-hint';
        hint.textContent = 'assert from the NPC panel →';
        hint.title = 'The auto-assertion policy had nothing to read this turn — '
          + "assert one of the NPC panel's character events instead";
        hint.addEventListener('click', () => {
          card.characterOpen = true;
          this.renderCharacter(card, ordinal);
        });
        row.appendChild(hint);
      }
      card.asserts.appendChild(row);
    }
  }

  /**
   * Re-fills one card's NPC panel (ADR-318 D11). The toggle shows only when
   * the turn carried character rows; the panel body renders while open —
   * per-NPC groups, one line per model event, the raw payload folding out
   * on a line click. Rows never change after delivery, so rebuilding per
   * render stays cheap and keeps one repaint path.
   */
  private renderCharacter(card: CardRow, ordinal: number): void {
    const groups = this.delegate.characterExplain(ordinal);
    const total = groups.reduce((n, group) => n + group.lines.length, 0);
    card.characterButton.style.display = total === 0 ? 'none' : '';
    card.characterButton.textContent = `NPC ×${total}`;
    card.characterButton.classList.toggle('ts-active', card.characterOpen);
    const open = card.characterOpen && total > 0;
    card.character.style.display = open ? '' : 'none';
    if (!open) return;

    card.character.innerHTML = '';
    for (const group of groups) {
      const head = document.createElement('div');
      head.className = 'ts-character-npc';
      head.textContent = group.npcLabel;
      card.character.appendChild(head);
      for (const line of group.lines) {
        const row = document.createElement('div');
        row.className = `ts-character-line${line.tone === 'warn' ? ' ts-warn' : ''}`;
        const text = document.createElement('span');
        text.className = 'ts-character-text';
        text.textContent = line.text;
        text.title = 'Click for the raw payload';
        let raw: HTMLElement | null = null;
        text.addEventListener('click', () => {
          if (raw) {
            raw.remove();
            raw = null;
            return;
          }
          raw = document.createElement('div');
          raw.className = 'ts-character-raw';
          raw.textContent = line.raw;
          row.after(raw);
        });
        row.appendChild(text);
        if (line.fragments.length > 0) {
          const assert = document.createElement('button');
          assert.className = 'ts-character-assert';
          assert.textContent = 'assert';
          assert.title =
            `Assert this event — a channel claim on \`${line.claimChannel}\` the test run validates`;
          assert.addEventListener('click', (event) => {
            event.stopPropagation();
            this.delegate.onAssertCharacter(ordinal, line.fragments, line.claimChannel);
          });
          row.appendChild(assert);
        }
        card.character.appendChild(row);
      }
    }
  }

  /** Dead session (restart replay): every card, chip, and header row goes. */
  clear(): void {
    for (const { row } of this.cards.values()) row.remove();
    for (const row of this.branchRows.values()) row.remove();
    for (const row of this.regionRows.values()) row.remove();
    this.cards.clear();
    this.branchRows.clear();
    this.regionRows.clear();
  }

  /**
   * Makes `ordinal` the selected card (finding C-7): its row gains
   * `ts-card-selected`, which shows its controls, and every other row loses
   * it. An inline prompt open on another card retires. Selecting the last
   * visible card makes the selection follow the play point again.
   *
   * @param ordinal the card to select; a card not on the board is ignored
   */
  selectCard(ordinal: number): void {
    if (!this.cards.has(ordinal)) return;
    if (this.selectedOrdinal !== ordinal) this.retirePrompt();
    this.selectedOrdinal = ordinal;
    const visible = this.model.visibleOrdinals();
    this.selectionFollowsPlay = visible.length === 0 || visible[visible.length - 1] === ordinal;
    for (const [each, card] of this.cards) card.row.classList.toggle('ts-card-selected', each === ordinal);
  }

  /** The selected card's ordinal, for the real-path tests and the host. */
  get selectedCard(): number | undefined {
    return this.selectedOrdinal;
  }

  /** The header row for one region group: collapse triangle + region name
   *  (just the name — David 2026-08-10). Click toggles collapse. */
  private regionHeader(key: string, region: string, collapsed: boolean): HTMLElement {
    let header = this.regionRows.get(key);
    if (!header) {
      header = document.createElement('div');
      header.className = 'ts-region-header';
      header.addEventListener('click', () => this.delegate.onToggleRegion(key));
      this.regionRows.set(key, header);
    }
    header.classList.toggle('ts-region-collapsed', collapsed);
    header.textContent = `${collapsed ? '▸' : '▾'} ${region}`;
    return header;
  }

  /**
   * Re-derives every card's visuals from the model: rows for ordinals that
   * left the model go; the active path orders and shows the rest (a card
   * past a fork shows only while the branch that played it is viewed); chip
   * rows render per fork point on the path; the run column folds.
   */
  render(): void {
    for (const [ordinal, card] of [...this.cards]) {
      if (this.model.cardAt(ordinal) === undefined) {
        card.row.remove();
        this.cards.delete(ordinal);
      }
    }

    // Path order IS the display order: reanchor rows (and each fork card's
    // chip row after it) so rebuilt or spliced cards land where the path
    // says, not where delivery happened to append them. Cards group into
    // region runs (David 2026-08-10) — a collapsed group hides its cards
    // but keeps its header and its fork points' chip rows visible; the LAST
    // group (the play point) never collapses.
    const pathOrdinals = this.model.visibleOrdinals();
    const points = this.model.branchPointsOnPath();
    const groups = groupByRegion(
      pathOrdinals,
      (ordinal) => this.model.roomOf(ordinal),
      (room) => this.delegate.regionOf(room),
    );
    const liveKeys = new Set(groups.map((group) => group.key).filter(Boolean) as string[]);
    for (const [key, header] of this.regionRows) {
      if (!liveKeys.has(key)) {
        header.remove();
        this.regionRows.delete(key);
      }
    }
    const collapsedOrdinals = new Set<number>();
    for (let index = 0; index < groups.length; index += 1) {
      const group = groups[index];
      const collapsed =
        group.key !== undefined &&
        index < groups.length - 1 &&
        this.delegate.isRegionCollapsed(group.key);
      if (group.key !== undefined && group.region !== undefined) {
        this.host.appendChild(this.regionHeader(group.key, group.region, collapsed));
      }
      for (const ordinal of group.ordinals) {
        if (collapsed) collapsedOrdinals.add(ordinal);
        const card = this.cards.get(ordinal);
        if (!card) continue;
        this.host.appendChild(card.row);
        const chipRow = this.branchRows.get(ordinal);
        if (chipRow && points.some(p => p.ordinal === ordinal)) {
          this.host.appendChild(chipRow);
        }
      }
    }

    const visible = new Set(pathOrdinals);
    for (const [ordinal, card] of this.cards) {
      card.row.style.display =
        visible.has(ordinal) && !collapsedOrdinals.has(ordinal) ? '' : 'none';
      if (card.branchButton) {
        card.branchButton.style.display = this.model.canBranch(ordinal) ? '' : 'none';
      }
      const ending = this.model.cardAt(ordinal)?.ending;
      card.endState.textContent = ending !== undefined ? `· END STATE · ${ending}` : '';
      card.endState.title = ending !== undefined
        ? `The story ended here (${ending}) — no further command lands on this card, and nothing forks from it`
        : '';
      card.endState.style.display = ending !== undefined ? '' : 'none';
      // One LOCK mark per claim pinned on the card (ADR-367 D5/D7).
      const lockNames = this.model.cardAt(ordinal)?.locks ?? [];
      card.locks.textContent = '';
      for (const name of lockNames) {
        const mark = document.createElement('span');
        mark.className = 'ts-lock-mark';
        mark.textContent = `· LOCK · ${name}`;
        mark.title = 'This claim is locked here: the run checks it holds at this card';
        card.locks.appendChild(mark);
      }
      card.exactButton?.classList.toggle(
        'ts-active',
        this.model.claimsOf(ordinal)?.exact !== undefined,
      );
      this.renderAssertions(card, ordinal);
      this.renderCharacter(card, ordinal);
    }

    // The selection (C-7) follows the play point until the author picks an
    // earlier card, and falls back to it when the picked card leaves the path.
    const shown = pathOrdinals.filter((ordinal) => this.cards.has(ordinal) && !collapsedOrdinals.has(ordinal));
    const last = shown[shown.length - 1];
    if (last !== undefined && (this.selectionFollowsPlay || this.selectedOrdinal === undefined || !shown.includes(this.selectedOrdinal))) {
      this.selectCard(last);
    }

    this.renderBranchRows(points);
    this.renderRunColumn();
  }

  /**
   * One chip row per fork point on the active path (D5): the fork card's own
   * continuation first (the main chip), then each sibling branch in creation
   * order — "all continue from this card".
   */
  private renderBranchRows(points: BranchPoint[]): void {
    const liveOrdinals = new Set(points.map(p => p.ordinal));
    for (const [ordinal, row] of this.branchRows) {
      if (!liveOrdinals.has(ordinal)) {
        row.remove();
        this.branchRows.delete(ordinal);
      }
    }
    for (const point of points) {
      let row = this.branchRows.get(point.ordinal);
      if (!row) {
        row = document.createElement('div');
        row.className = 'ts-turn ts-branch-point';
        row.innerHTML =
          '<div class="ts-card-column"><div class="ts-branch-row"></div></div>';
        const anchor = this.cards.get(point.ordinal)?.row.nextSibling ?? null;
        this.host.insertBefore(row, anchor);
        this.branchRows.set(point.ordinal, row);
      }
      this.renderChips(row, point);
    }
  }

  /** The line ids on the active path, root line first. */
  private activeChain(): string[] {
    const chain: string[] = [];
    let cursor: string | undefined = this.model.activeLine;
    while (cursor !== undefined) {
      chain.unshift(cursor);
      cursor = this.model.lineParentOf(cursor);
    }
    return chain;
  }

  private renderChips(row: HTMLElement, point: BranchPoint): void {
    const container = row.querySelector('.ts-branch-row')!;
    container.innerHTML = '';
    const chain = this.activeChain();
    const selectedSibling = point.siblings.find(id => chain.includes(id));

    // No turn counts on chips: turns have no meaning unless the author
    // gives them meaning (David 2026-08-10) — the fork command is the
    // navigation cue, the count was noise. The main chip shows what its line
    // plays NEXT, as each sibling shows what it plays first; the fork card's
    // own command is shared by all of them and told nothing (finding C-3).
    const next = this.model.continuationCommandOf(point);
    const mainSpan = next === undefined ? 'ends here' : `&gt; ${escapeHtml(next)}`;
    const mainChip = document.createElement('div');
    mainChip.className = 'ts-branch-chip' +
      (selectedSibling === undefined ? ' ts-chip-selected' : '');
    mainChip.innerHTML =
      `<div class="ts-meta">branch</div>
       <div class="ts-chip-title">${escapeHtml(this.model.labelOf(point.lineId))}</div>
       <div class="ts-chip-span">${mainSpan}</div>`;
    mainChip.addEventListener('click', () =>
      this.delegate.onSelectLine(point.lineId));
    container.appendChild(mainChip);

    for (const sibling of point.siblings) {
      const pending = this.model.isPending(sibling);
      const firstCommand = this.model.ownCommandsOf(sibling)[0]
        ?? this.model.labelOf(sibling).split(' · ').at(-1) ?? '';
      const span = pending
        ? `&gt; ${escapeHtml(firstCommand)} · replay pending`
        : `&gt; ${escapeHtml(firstCommand)}`;
      const chip = document.createElement('div');
      chip.className = 'ts-branch-chip' +
        (selectedSibling === sibling ? ' ts-chip-selected' : '');
      chip.innerHTML =
        `<div class="ts-meta">branch</div>
         <div class="ts-chip-title">${escapeHtml(this.model.labelOf(sibling))}</div>
         <div class="ts-chip-span">${span}</div>`;
      chip.addEventListener('click', () => this.delegate.onSelectLine(sibling));
      // Delete the branch: two deliberate acts — arm, then confirm.
      const remove = document.createElement('button');
      remove.className = 'ts-chip-delete';
      remove.textContent = '✕';
      remove.title = 'Delete this branch — its turns (and any branches forked from it) go too';
      remove.addEventListener('click', event => {
        event.stopPropagation();
        if (remove.classList.contains('ts-armed')) {
          this.delegate.onDeleteBranch(sibling);
        } else {
          remove.classList.add('ts-armed');
          remove.textContent = 'delete?';
          setTimeout(() => {
            remove.classList.remove('ts-armed');
            remove.textContent = '✕';
          }, 2500);
        }
      });
      chip.appendChild(remove);
      container.appendChild(chip);
    }

    row.title = 'all continue from this card';
  }

  /**
   * The run column (finding C-4; the August design's §7): it answers "do my
   * tests pass?" first — one verdict line, then one row per line of the tree
   * with its mark and its own turn count. A failing row adds its first
   * failure, what the story printed there, the cause when the wire named
   * one, and `+n more`; passing checks are never repeated here (the cards
   * show them). Below the lines, four sections, each one header with its
   * summary, closed unless it holds a failure or the author opened it:
   * claims, derived rules, coverage, the lens. A pending branch shows a dash.
   */
  private renderRunColumn(): void {
    const results = document.getElementById('ts-run-results');
    if (!results) return;
    const run = this.delegate.runColumn();

    const button = document.getElementById('ts-run-btn') as HTMLButtonElement | null;
    if (button) {
      button.disabled = run.inFlight;
      button.textContent = run.inFlight ? 'Running…' : 'Run';
    }
    this.renderFailureNav();

    const lineIds = this.model.lineIds().filter(id =>
      id === this.model.mainLine ? this.model.hasOpening : true);
    results.innerHTML = '';
    if (!this.model.hasOpening && run.results.size === 0
        && run.derived.length === 0 && run.derivedSummary === undefined
        && run.claims.length === 0 && run.claimsSummary === undefined) {
      results.innerHTML = '<span class="ts-pending-note">no tests yet</span>';
      return;
    }

    if (run.note) {
      const note = document.createElement('div');
      note.className = 'ts-run-note';
      note.textContent = run.note;
      results.appendChild(note);
    }

    // Rows key on line id (`runRowsOf`, ADR-353 AC-3): two lines sharing a
    // derived label stay two rows (GH #494).
    const columnLines = lineIds.map((id) => ({
      id,
      label: this.model.labelOf(id),
      pending: this.model.isPending(id),
    }));
    const entries = runRowsOf(run, columnLines);

    const verdict = runVerdictOf(entries, {
      inFlight: run.inFlight,
      ...(run.tally?.rules !== undefined ? { rules: run.tally.rules } : {}),
      ...((run.lensSummary?.seed ?? run.claimsSummary?.seed) !== undefined
        ? { seed: (run.lensSummary?.seed ?? run.claimsSummary?.seed) as number }
        : {}),
    });
    const verdictEl = document.createElement('div');
    verdictEl.className = 'ts-run-verdict';
    verdictEl.dataset.tsVerdict = verdict.tone;
    // The run closed cleanly (`run-end` folded): what the real-path harnesses
    // wait on, as they once waited on the footer tally this verdict replaced.
    verdictEl.dataset.tsRunDone = String(run.tally !== undefined);
    const verdictText = document.createElement('div');
    verdictText.className = `ts-verdict-text${verdict.tone === 'none' ? '' : ` ts-${verdict.tone}`}`;
    verdictText.textContent = verdict.text;
    verdictEl.appendChild(verdictText);
    if (verdict.detail.length > 0) {
      const detail = document.createElement('div');
      detail.className = 'ts-verdict-detail';
      detail.textContent = verdict.detail;
      verdictEl.appendChild(detail);
    }
    results.appendChild(verdictEl);

    results.appendChild(this.sectionHeader('lines', []));
    for (const entry of entries) results.appendChild(this.lineRow(entry));

    // The claims tier (ADR-365 D6, ADR-367 D6), only when the manifest named
    // a fragment. Verdicts never gate (D9): an unproven claim is not a failure.
    if (run.claims.length > 0 || run.claimsSummary !== undefined) {
      const countClass = { held: 'ts-count-pass', unproven: 'ts-count-skip' } as const;
      const header = claimsHeaderText(run.claimsSummary, run.claims).replace(/^claims:\s*/, '');
      const broken = run.claims.some((claim) => (claim.locks ?? []).some((lock) => lock.outcome !== 'held'));
      this.collapsible(results, 'claims', 'claims',
        run.claimsSummary !== undefined
          ? [[header, run.claims.every((claim) => claim.verdict === 'held') ? 'ts-count-pass' : 'ts-count-skip']]
          : claimsCountsOf(run.claimsSummary, run.claims).map((entry): [string, string] => [entry.text, countClass[entry.verdict]]),
        broken,
        (host) => this.renderClaimsRows(host, run.claims));
    }

    // The derived tier (ADR-356): its rule-path ratio lives here, not in
    // Coverage, so the number appears once (finding C-6). A failure or an
    // error opens the section.
    if (run.derived.length > 0 || run.derivedSummary !== undefined) {
      const groups = groupDerivedRows(run.derived);
      const counts: Array<[string, string]> = [];
      if (groups.passed > 0) counts.push([`${groups.passed} pass`, 'ts-count-pass']);
      if (groups.failed > 0) counts.push([`${groups.failed} fail`, 'ts-count-fail']);
      if (groups.errors > 0) counts.push([`${groups.errors} error${groups.errors === 1 ? '' : 's'}`, 'ts-count-fail']);
      if (groups.skipped > 0) counts.push([`${groups.skipped} skipped`, 'ts-count-skip']);
      // The derived tier reads the story, so only a build change makes its
      // results stale (ADR-357 D11): said in the header, open or closed.
      if (run.derivedStale === true) counts.push(['story rebuilt since — unverified', 'ts-count-skip']);
      this.collapsible(results, 'derived', 'derived rules', counts, groups.failed + groups.errors > 0,
        (host) => this.renderDerivedRows(host, run.derived, run.derivedSummary, run.derivedStale === true));
    }

    if (run.derivedSummary) {
      const summary = run.derivedSummary;
      const parts: string[] = [];
      if (summary.endings.declared > 0) parts.push(`endings ${summary.endings.reached}/${summary.endings.declared}`);
      if (summary.rooms.declared > 0) parts.push(`rooms ${summary.rooms.entered}/${summary.rooms.declared}`);
      if (run.derivedStale === true) parts.push('story rebuilt since — unverified');
      this.collapsible(results, 'coverage', 'coverage', [[parts.join(' · '), 'ts-count-skip']], false,
        (host) => this.renderCoverageStrip(host, summary, run.derivedStale === true));
    }

    // The examinable lens (ADR-408 D1, D8; finding C-5). It never gates
    // (D7), so it never opens by itself; its summary says what to write.
    const lens = lensStatusOf(run);
    if (lens.kind === 'refused' || lens.kind === 'reported' || lens.kind === 'absent') {
      const summary = lensHeaderSummary(lens, run.lensFindings);
      const toWrite = lens.kind === 'reported' && lensWriteRowsOf(run.lensFindings).length > 0;
      this.collapsible(results, 'lens', 'lens', [[summary, toWrite ? 'ts-count-warn' : 'ts-count-skip']], false,
        (host) => this.renderLensSection(host, lens, run.lensFindings));
    }
  }

  /**
   * One line's row: its mark, its name and its own turn count; a failing
   * line adds its first failure, the story's output there (`got:`), the
   * cause when the wire named one, and `+n more`. A failing row visits its
   * failing card (ADR-357 D8, D9); every other row visits the line's top.
   */
  private lineRow(entry: RunColumnRow): HTMLElement {
    const line = document.createElement('div');
    const turns = this.model.ownCommandsOf(entry.lineId).length;
    const mark = document.createElement('span');
    mark.className = 'ts-line-mark';
    const name = document.createElement('span');
    name.className = 'ts-name';
    name.textContent = entry.label;
    const count = document.createElement('span');
    count.className = 'ts-line-turns';
    count.textContent = turns > 0 ? String(turns) : '';
    const head = document.createElement('div');
    head.className = 'ts-head';
    head.append(mark, name, count);
    line.appendChild(head);
    line.dataset.tsLine = entry.lineId;

    const why = (text: string, className = 'ts-why'): void => {
      const el = document.createElement('div');
      el.className = className;
      el.textContent = text;
      line.appendChild(el);
    };

    let status: string;
    if (entry.kind === 'unrun') {
      status = 'unrun';
      mark.textContent = '–';
      why(entry.why);
    } else {
      const result = entry.result;
      status = result.status;
      // A stale result keeps its verdict (ADR-357 D11); the row says so.
      if (result.stale) {
        line.classList.add('ts-stale');
        why('edited since this run — unverified');
      }
      switch (result.status) {
        case 'passed':
          mark.textContent = '✓';
          break;
        case 'skipped':
          mark.textContent = '–';
          why('no commands — ran as a skip');
          break;
        case 'unreached':
          mark.textContent = '–';
          why(result.firstFailure !== undefined ? firstFailureText(result.firstFailure) : 'blocked by an ancestor');
          break;
        default: {
          mark.textContent = '✗';
          const more = result.moreFailures > 0 ? ` +${result.moreFailures} more` : '';
          why(`${result.firstFailure !== undefined ? firstFailureText(result.firstFailure) : 'failed'}${more}`, 'ts-why ts-fail');
          const got = firstFailureOutput(result);
          if (got !== undefined) why(`got: ${got}`, 'ts-why ts-got');
          const index = result.firstFailure?.command;
          const cause = index !== undefined ? result.commands[index]?.cause : undefined;
          if (cause !== undefined) {
            why(cause.says, 'ts-run-cause');
            why(cause.fix, 'ts-run-cause');
          }
        }
      }
    }
    line.className = `ts-run-row ts-line-row ts-line-${status}${line.classList.contains('ts-stale') ? ' ts-stale' : ''}`;

    const visit = runRowVisitTarget(entry) ?? (entry.kind === 'result' ? { lineId: entry.lineId } : undefined);
    if (visit !== undefined) {
      line.classList.add('ts-run-row-visit');
      line.setAttribute('role', 'button');
      line.tabIndex = 0;
      line.title = status === 'failed' || status === 'error' ? 'Visit the failing card' : 'Visit this line';
      const go = (): void => this.delegate.onVisitFailure(visit);
      line.addEventListener('click', go);
      line.addEventListener('keydown', (event) => {
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); go(); }
      });
    }
    return line;
  }

  /**
   * One run-column section that folds (finding C-4): a header button with a
   * caret, the title and its summary, then the body when open. A section is
   * open when the author opened it, else when `holdsFailure` (the default),
   * and an author's choice holds for the session.
   */
  private collapsible(
    results: HTMLElement,
    key: string,
    title: string,
    summary: Array<[text: string, className: string]>,
    holdsFailure: boolean,
    body: (host: HTMLElement) => void,
  ): void {
    const open = this.sectionChoice.get(key) ?? holdsFailure;
    const section = document.createElement('div');
    section.className = 'ts-run-fold';
    section.dataset.tsSection = key;
    section.dataset.tsOpen = String(open);
    const head = document.createElement('button');
    head.type = 'button';
    head.className = 'ts-run-section ts-fold-head';
    head.setAttribute('aria-expanded', String(open));
    const caret = document.createElement('span');
    caret.className = 'ts-caret';
    caret.textContent = open ? '▾' : '▸';
    const name = document.createElement('span');
    name.className = 'ts-fold-title';
    name.textContent = title;
    const right = document.createElement('span');
    right.className = 'ts-fold-summary';
    for (const [text, className] of summary) {
      if (text.length === 0) continue;
      const span = document.createElement('span');
      span.className = className;
      span.textContent = text;
      if (right.childElementCount > 0) right.append(' · ');
      right.appendChild(span);
    }
    head.append(caret, name, right);
    head.addEventListener('click', () => {
      this.sectionChoice.set(key, !open);
      this.renderRunColumn();
    });
    section.appendChild(head);
    if (open) {
      const host = document.createElement('div');
      host.className = 'ts-fold-body';
      body(host);
      section.appendChild(host);
    }
    results.appendChild(section);
  }

  /** A section header in the run column: a title, right-aligned counts. */
  private sectionHeader(
    title: string,
    counts: Array<[text: string, className: string]>,
    dashed = false,
  ): HTMLElement {
    const head = document.createElement('div');
    head.className = `ts-run-section${dashed ? ' ts-dashed' : ''}`;
    const left = document.createElement('span');
    left.textContent = title;
    const right = document.createElement('span');
    for (const [text, className] of counts) {
      const count = document.createElement('span');
      count.className = className;
      count.textContent = text;
      if (right.childElementCount > 0) right.append(' ');
      right.appendChild(count);
    }
    head.append(left, right);
    return head;
  }

  /** A span as a link into the editor (GH #524 Phase 2) — the host opens
   *  the file at the line. Null for no span. */
  private sourceLink(file: string | null, line: number, label: string): HTMLElement {
    const link = document.createElement('a');
    link.className = 'ts-src';
    link.href = '#';
    link.textContent = label;
    link.title = 'open in the editor';
    link.addEventListener('click', event => {
      event.preventDefault();
      this.delegate.onOpenSource(file, line);
    });
    return link;
  }

  /** A source request as a link: the line, or the phrase's range on it (ADR-408 D9). */
  private requestLink(request: SourceRequest, label: string): HTMLElement {
    const link = document.createElement('a');
    link.className = 'ts-src';
    link.href = '#';
    link.textContent = label;
    link.title = request.range ? 'select the phrase in the editor' : 'open in the editor';
    link.addEventListener('click', event => {
      event.preventDefault();
      event.stopPropagation();
      this.delegate.onOpenSource(request.file, request.line, request.range);
    });
    return link;
  }

  /**
   * The examinable lens's section (ADR-408 D1, D2, D8, D10): the soundness
   * lines, or the refusal or absence sentence; then a strip per class, No
   * text first, each listing its findings as cards and counting its
   * not-a-thing ones. A card's activation selects the phrase where devkit
   * located it; each source is its own link; a No-text card offers to
   * open the target's declaration to write its description.
   */
  private renderLensSection(results: HTMLElement, status: Extract<LensStatus, { kind: 'refused' | 'reported' | 'absent' }>, rows: LensFindingRow[]): void {
    const note = (host: HTMLElement, text: string, className = 'ts-lens-note'): void => {
      const el = document.createElement('div');
      el.className = className;
      el.textContent = text;
      host.appendChild(el);
    };
    note(results, LENS_NEVER_GATES, 'ts-lens-never');
    if (status.kind === 'refused') { note(results, status.message); return; }
    if (status.kind === 'absent') { note(results, lensAbsenceText(status.absence)); return; }

    // What to write leads (finding C-5): No text, then Singular/plural.
    const write = lensWriteRowsOf(rows);
    if (write.length === 0) note(results, LENS_NOTHING_TO_WRITE, 'ts-lens-empty');
    for (const row of write) results.appendChild(this.lensCard(row, rows.indexOf(row)));

    // Everything else folds behind one line: the other classes' findings,
    // the not-a-thing counts, and the soundness lines (ADR-322 D7).
    const fold = document.createElement('div');
    fold.className = 'ts-lens-fold';
    fold.dataset.tsOpen = String(this.lensFoldOpen);
    const toggle = document.createElement('button');
    toggle.type = 'button';
    toggle.className = 'ts-lens-fold-head';
    toggle.setAttribute('aria-expanded', String(this.lensFoldOpen));
    toggle.textContent = `${this.lensFoldOpen ? '▾' : '▸'} ${lensFoldText(rows)}`;
    toggle.addEventListener('click', () => {
      this.lensFoldOpen = !this.lensFoldOpen;
      this.renderRunColumn();
    });
    fold.appendChild(toggle);
    if (this.lensFoldOpen) {
      const body = document.createElement('div');
      body.className = 'ts-lens-fold-body';
      for (const line of lensSoundnessLines(status.summary)) note(body, line, 'ts-lens-soundness');
      for (const strip of lensFoldStripsOf(rows)) {
        const stripEl = document.createElement('div');
        stripEl.className = 'ts-lens-strip';
        stripEl.dataset.tsLensKind = strip.kind;
        const title = document.createElement('div');
        title.className = 'ts-lens-strip-title';
        title.textContent = `${strip.title} · ${strip.listed.length + strip.notAThing}`;
        stripEl.appendChild(title);
        for (const row of strip.listed) stripEl.appendChild(this.lensCard(row, rows.indexOf(row)));
        if (strip.notAThing > 0) {
          const hidden = document.createElement('div');
          hidden.className = 'ts-lens-note';
          hidden.textContent = `${strip.notAThing} more not a thing an author could implement; not listed`;
          stripEl.appendChild(hidden);
        }
        body.appendChild(stripEl);
      }
      fold.appendChild(body);
    }
    results.appendChild(fold);
  }

  /** One lens finding's card. */
  private lensCard(row: LensFindingRow, index: number): HTMLElement {
    const text = lensCardLines(row);
    const card = document.createElement('div');
    card.className = 'ts-lens-card';
    card.dataset.tsLensIndex = String(index);
    const head = document.createElement('div');
    head.className = 'ts-head';
    const name = document.createElement('span');
    name.className = 'ts-name';
    name.textContent = text.phrase;
    const badge = document.createElement('span');
    badge.className = 'ts-badge';
    badge.textContent = text.badge;
    head.append(name, badge);
    card.appendChild(head);
    if (text.fix !== undefined) {
      const fixLine = document.createElement('div');
      fixLine.className = 'ts-lens-fix';
      fixLine.textContent = text.fix;
      card.appendChild(fixLine);
    }
    const rooms = document.createElement('div');
    rooms.className = 'ts-why';
    rooms.textContent = text.rooms;
    card.appendChild(rooms);

    const request = lensCardRequest(row);
    if (request !== null) {
      card.classList.add('ts-run-row-visit');
      card.setAttribute('role', 'button');
      card.tabIndex = 0;
      card.title = request.range ? 'Select the phrase in the editor' : 'Open the passage in the editor';
      const go = (): void => this.delegate.onOpenSource(request.file, request.line, request.range);
      card.addEventListener('click', go);
      card.addEventListener('keydown', (event) => {
        if (event.target !== card) return;
        if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); go(); }
      });
    }

    const sites = document.createElement('div');
    sites.className = 'ts-site';
    for (const source of row.sources) {
      const sourceRequest = lensSourceRequest(source);
      const label = lensSourceLabel(source);
      if (sites.childElementCount > 0) sites.append(' · ');
      if (sourceRequest === null) {
        const plain = document.createElement('span');
        plain.textContent = label;
        sites.appendChild(plain);
      } else {
        sites.appendChild(this.requestLink(sourceRequest, label));
      }
    }
    card.appendChild(sites);

    const describe = lensDescriptionRequest(row);
    if (describe !== null) {
      const offer = document.createElement('div');
      offer.className = 'ts-lens-offer';
      offer.appendChild(this.offerButton('Write the description', 'Open the thing\'s declaration to write its description',
        () => this.delegate.onOpenSource(describe.file, describe.line, describe.range)));
      card.appendChild(offer);
    }
    // A Singular/plural card offers the edit its words name (ADR-409 D7.4);
    // the host applies it as it applies a compose diagnostic's fix.
    const fix = lensFixOffer(row);
    if (fix !== null) {
      const offer = document.createElement('div');
      offer.className = 'ts-lens-offer';
      offer.appendChild(this.offerButton(fix.label, 'Apply this edit to the story source', () => this.delegate.onApplyFix(fix.fix)));
      card.appendChild(offer);
    }
    return card;
  }

  /** A lens card's action button: it acts without activating the card. */
  private offerButton(label: string, title: string, act: () => void): HTMLButtonElement {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'ts-lens-action';
    button.textContent = label;
    button.title = title;
    button.addEventListener('click', (event) => {
      event.stopPropagation();
      act();
    });
    button.addEventListener('keydown', (event) => event.stopPropagation());
    return button;
  }

  private spanLink(span: SourceSpan | null): HTMLElement | null {
    const label = siteLabel(span);
    if (!span || label === undefined) return null;
    return this.sourceLink(span.file ?? null, span.line, label);
  }

  /**
   * The coverage section's body (ADR-356 D5): two ratios, each a bar and
   * `n / m`, each opening its gap list — the unreached endings by span, the
   * unentered rooms by id. Open by default while a row has gaps; a full row
   * has nothing to open. The rule-path ratio is the derived section's
   * (finding C-6: one place for the number).
   */
  private renderCoverageStrip(results: HTMLElement, summary: DerivedSummary, stale = false): void {
    const strip = document.createElement('div');
    strip.className = 'ts-cov';
    // The ratios describe the story the run compiled; a build change since
    // makes them unverified (ADR-357 D11). Said here because a restored run
    // keeps no passing derived rows, so the headline may be all there is.
    if (stale) {
      const note = document.createElement('div');
      note.className = 'ts-cov-stale';
      note.textContent = 'story rebuilt since this run — unverified';
      strip.appendChild(note);
    }

    const ratioRow = (
      key: string,
      name: string,
      numerator: number,
      denominator: number,
      failed: number,
      hasDetail: boolean,
    ): boolean => {
      const open = hasDetail && !this.closedCoverage.has(key);
      const rowEl = document.createElement('button');
      rowEl.type = 'button';
      rowEl.className = 'ts-cov-row';
      rowEl.dataset.tsCoverage = key;
      const caret = document.createElement('span');
      caret.className = 'ts-caret';
      caret.textContent = hasDetail ? (open ? '▾' : '▸') : '';
      const label = document.createElement('span');
      label.className = 'ts-cov-name';
      label.textContent = name;
      const bar = document.createElement('span');
      bar.className = 'ts-cov-bar';
      const passWidth = denominator > 0 ? ((numerator - failed) / denominator) * 100 : 0;
      const failWidth = denominator > 0 ? (failed / denominator) * 100 : 0;
      const pass = document.createElement('span');
      pass.className = 'ts-cov-pass';
      pass.style.width = `${Math.max(0, passWidth)}%`;
      const fail = document.createElement('span');
      fail.className = 'ts-cov-fail';
      fail.style.width = `${Math.max(0, failWidth)}%`;
      bar.append(pass, fail);
      const ratio = document.createElement('span');
      ratio.className = 'ts-cov-ratio';
      ratio.textContent = `${numerator} / ${denominator}`;
      rowEl.append(caret, label, bar, ratio);
      if (hasDetail) {
        rowEl.addEventListener('click', () => {
          if (this.closedCoverage.has(key)) this.closedCoverage.delete(key);
          else this.closedCoverage.add(key);
          this.renderRunColumn();
        });
      }
      strip.appendChild(rowEl);
      return open;
    };

    const detailBlock = (): HTMLElement => {
      const block = document.createElement('div');
      block.className = 'ts-cov-detail';
      strip.appendChild(block);
      return block;
    };
    const countSpan = (text: string, className: string): HTMLElement => {
      const span = document.createElement('span');
      span.className = className;
      span.textContent = text;
      return span;
    };

    // Endings: reached over declared; unreached by span, unnamed apart.
    const e = summary.endings;
    const endingsHaveDetail = e.unreached.length > 0 || e.unnamed.length > 0;
    const endingsOpen = ratioRow('endings', 'Endings', e.reached, e.declared, 0, endingsHaveDetail);
    if (endingsOpen) {
      const block = detailBlock();
      for (const ending of e.unreached) {
        const line = document.createElement('div');
        line.append(countSpan('◌', 'ts-count-skip'), ` ${ending.id ?? ''} `, countSpan(`(${ending.statement})`, 'ts-count-skip'));
        const site = endingSiteLabel(ending);
        if (site !== undefined && ending.line !== null) {
          line.append(' · ', this.sourceLink(ending.file, ending.line, site));
        }
        block.appendChild(line);
      }
      if (e.unreached.length > 0) {
        const hint = document.createElement('div');
        hint.className = 'ts-hint';
        hint.textContent = 'no line reaches it — play one and its last card becomes the END STATE card';
        block.appendChild(hint);
      }
      for (const ending of e.unnamed) {
        const line = document.createElement('div');
        line.append(countSpan('◌', 'ts-count-skip'), ` ${ending.statement} without an id`);
        const site = endingSiteLabel(ending);
        if (site !== undefined && ending.line !== null) {
          line.append(' · ', this.sourceLink(ending.file, ending.line, site));
        }
        block.appendChild(line);
      }
      if (e.unnamed.length > 0) {
        const hint = document.createElement('div');
        hint.className = 'ts-hint';
        hint.textContent = 'no END STATE card can name it — give it an id';
        block.appendChild(hint);
      }
    } else if (!endingsHaveDetail && e.declared > 0) {
      const block = detailBlock();
      block.textContent = 'every declared ending reached';
    }

    // Rooms: entered over declared; unentered by IR id.
    const r = summary.rooms;
    const roomsOpen = ratioRow('rooms', 'Rooms', r.entered, r.declared, 0, r.unentered.length > 0);
    if (roomsOpen) {
      const block = detailBlock();
      for (const room of r.unentered) {
        const line = document.createElement('div');
        line.append(countSpan('◌', 'ts-count-skip'), ` ${room}`);
        block.appendChild(line);
      }
    } else if (r.unentered.length === 0 && r.declared > 0) {
      const block = detailBlock();
      block.textContent = 'every declared room entered';
    }

    results.appendChild(strip);
  }

  /**
   * The derived rules section (ADR-356): failures and errors first and
   * open — the label, what was arranged and typed, the failing claim, the
   * span — then passes grouped by subject and SKIPPED grouped by shape,
   * each group closed until opened. A SKIPPED row shows its shape and is
   * never styled as a failure (D5a).
   */
  /** The failure header: count, step buttons, the switch and its field (ADR-357 D6). */
  private renderFailureNav(): void {
    const nav = this.delegate.failureNav();
    const count = document.getElementById('ts-fail-count');
    if (count) count.textContent = nav.count;
    for (const id of ['ts-fail-prev', 'ts-fail-next']) {
      const step = document.getElementById(id) as HTMLButtonElement | null;
      if (step) step.disabled = !nav.canStep;
    }
    const only = document.getElementById('ts-fail-only') as HTMLInputElement | null;
    if (only && only.checked !== nav.only) only.checked = nav.only;
    const filter = document.getElementById('ts-fail-filter') as HTMLInputElement | null;
    if (filter) {
      filter.hidden = !nav.only;
      if (filter.value !== nav.query) filter.value = nav.query;
    }
  }

  /**
   * Focus the derived-tier row at `index` in the run's `derived` rows and
   * scroll it into view (ADR-357 D10: a derived step stays in the Testing
   * tab). Returns false when no such row is rendered — only failures and
   * errors have rows.
   */
  focusDerivedRow(index: number): boolean {
    const row = document.querySelector<HTMLElement>(`.ts-derived-row[data-ts-derived-index="${index}"]`);
    if (!row) return false;
    row.focus();
    row.scrollIntoView({ block: 'nearest' });
    return true;
  }

  /**
   * The claims section's body (ADR-365 D6, ADR-367 D6; GH #555): the ratio
   * is the section header's summary; here, one row per declared claim in arrival order — its verdict,
   * its name, and the sentence `sharpee test` prints for it — and under a
   * claim with locks, one line per lock that visits the card it was taken
   * on. A lock that did not hold is already a failed card in the tree
   * section; its line here is the way to that card. Verdicts never gate
   * (D9), so nothing here touches the tally.
   */
  private renderClaimsRows(results: HTMLElement, rows: ClaimRow[]): void {
    for (const [index, claim] of rows.entries()) {
      const rowEl = document.createElement('div');
      rowEl.className = 'ts-claim-row';
      rowEl.dataset.tsClaim = claim.verdict;
      rowEl.dataset.tsClaimIndex = String(index);
      const head = document.createElement('div');
      head.className = 'ts-head';
      const name = document.createElement('span');
      name.className = 'ts-name';
      name.textContent = claimNameText(claim);
      const badge = document.createElement('span');
      badge.className = `ts-badge ${claim.verdict === 'held' ? 'ts-pass' : 'ts-open'}`;
      badge.textContent = claimBadgeText(claim);
      head.append(name, badge);
      rowEl.appendChild(head);
      const why = document.createElement('div');
      why.className = 'ts-why';
      why.textContent = claimWhyText(claim);
      rowEl.appendChild(why);
      for (const lock of claim.locks ?? []) {
        const lockEl = document.createElement('div');
        lockEl.className = `ts-claim-lock ts-run-row-visit${lock.outcome === 'held' ? '' : ' ts-broken'}`;
        lockEl.setAttribute('role', 'button');
        lockEl.tabIndex = 0;
        lockEl.title = 'Visit the locked card';
        lockEl.textContent = claimLockText(claim, lock);
        const go = (): void => this.delegate.onVisitFailure(claimLockVisit(lock));
        lockEl.addEventListener('click', go);
        lockEl.addEventListener('keydown', (event) => {
          if (event.key === 'Enter' || event.key === ' ') { event.preventDefault(); go(); }
        });
        rowEl.appendChild(lockEl);
      }
      results.appendChild(rowEl);
    }
  }

  private renderDerivedRows(results: HTMLElement, rows: DerivedBranchRow[], summary: DerivedSummary | undefined, stale = false): void {
    const groups = groupDerivedRows(rows);
    // The derived tier reads the story, so only a build change makes its
    // results stale (ADR-357 D11); the section says so once, not per row.
    if (stale) {
      const note = document.createElement('div');
      note.className = 'ts-cov-stale';
      note.textContent = 'story rebuilt since this run — unverified';
      results.appendChild(note);
    }
    // The rule-path ratio, once (finding C-6): exercised of declared, and
    // whether the exercised ones pass.
    if (summary !== undefined && summary.branches.declared > 0) {
      const b = summary.branches;
      const ratio = document.createElement('div');
      ratio.className = 'ts-derived-ratio';
      const verdict = b.failed > 0 ? `${b.passed} pass, ${b.failed} fail` : b.exercised > 0 ? 'all pass' : 'none exercised';
      ratio.textContent = `${b.exercised} of ${b.declared} rule paths exercised${b.exercised > 0 || b.failed > 0 ? `, ${verdict}` : ''}`;
      results.appendChild(ratio);
    }

    for (const failure of groups.failures) {
      const rowEl = document.createElement('div');
      rowEl.className = 'ts-derived-row';
      rowEl.dataset.tsDerived = failure.status;
      // A stop for next/previous (ADR-357 D10): focusable in place, and
      // Enter opens the editor at the span — the explicit action, never
      // the step itself.
      rowEl.dataset.tsDerivedIndex = String(rows.indexOf(failure));
      rowEl.tabIndex = -1;
      rowEl.addEventListener('keydown', (event) => {
        if (event.key !== 'Enter') return;
        event.preventDefault();
        rowEl.querySelector<HTMLElement>('.ts-site .ts-src')?.click();
      });
      const head = document.createElement('div');
      head.className = 'ts-head';
      const name = document.createElement('span');
      name.className = 'ts-name';
      name.textContent = failure.label;
      const badge = document.createElement('span');
      badge.className = `ts-badge ${failure.status === 'error' ? 'ts-error' : 'ts-fail'}`;
      badge.textContent = failure.status === 'error' ? 'ERROR' : 'FAIL';
      head.append(name, badge);
      rowEl.appendChild(head);
      const arranged = failure.arranged ?? [];
      if (arranged.length > 0 || failure.command !== undefined) {
        const arrange = document.createElement('div');
        arrange.className = 'ts-arrange';
        const parts: string[] = [];
        if (arranged.length > 0) parts.push(`arrange ${arranged.join(' · ')}`);
        if (failure.command !== undefined) parts.push(`> ${failure.command}`);
        arrange.textContent = parts.join(' · ');
        rowEl.appendChild(arrange);
      }
      const why = failure.status === 'error'
        ? `error${failure.detail !== undefined ? `: ${failure.detail}` : ''}`
        : failure.failure ?? failure.detail ?? 'failed';
      const failureEl = document.createElement('div');
      failureEl.className = 'ts-failure';
      failureEl.textContent = `✗ ${why}`;
      rowEl.appendChild(failureEl);
      const link = this.spanLink(failure.span);
      if (link) {
        const site = document.createElement('div');
        site.className = 'ts-site';
        site.appendChild(link);
        rowEl.appendChild(site);
      }
      results.appendChild(rowEl);
    }

    const groupBlock = (
      key: string,
      title: string,
      titleClass: string,
      countEls: Array<[string, string]>,
      list: DerivedBranchRow[],
      render: (row: DerivedBranchRow) => HTMLElement,
      hint?: string,
    ): void => {
      const open = this.openGroups.has(key);
      const group = document.createElement('div');
      group.className = 'ts-group';
      group.dataset.tsGroup = key;
      const head = document.createElement('button');
      head.type = 'button';
      head.className = 'ts-group-head';
      const caret = document.createElement('span');
      caret.className = 'ts-caret';
      caret.textContent = open ? '▾' : '▸';
      const name = document.createElement('span');
      name.className = titleClass;
      name.textContent = title;
      head.append(caret, name);
      for (const [text, className] of countEls) {
        const count = document.createElement('span');
        count.className = `ts-count ${className}`;
        count.textContent = text;
        head.appendChild(count);
      }
      head.addEventListener('click', () => {
        if (this.openGroups.has(key)) this.openGroups.delete(key);
        else this.openGroups.add(key);
        this.renderRunColumn();
      });
      group.appendChild(head);
      if (open) {
        const listEl = document.createElement('div');
        listEl.className = 'ts-group-list';
        for (const row of list) listEl.appendChild(render(row));
        if (hint !== undefined) {
          const hintEl = document.createElement('div');
          hintEl.className = 'ts-hint';
          hintEl.textContent = hint;
          listEl.appendChild(hintEl);
        }
        group.appendChild(listEl);
      }
      results.appendChild(group);
    };

    for (const { subject, rows: list } of groups.subjects) {
      groupBlock(`subject:${subject}`, subject, 'ts-subject', [[`${list.length} ✓`, 'ts-count-pass']], list, row => {
        const line = document.createElement('div');
        line.className = 'ts-pass';
        line.textContent = `✓ ${restOf(row.label)}`;
        return line;
      });
    }

    if (groups.shapes.length > 0) {
      results.appendChild(this.sectionHeader(`skipped · ${groups.skipped} · by shape`, [], true));
      for (const { shape, rows: list } of groups.shapes) {
        // The shape's detail is the same for every row in it — one hint.
        const detail = list.find(row => row.detail !== undefined)?.detail;
        groupBlock(`shape:${shape}`, shape, 'ts-shape', [[`${list.length}`, 'ts-count-skip']], list, row => {
          const line = document.createElement('div');
          line.append(`◌ ${row.label}`);
          const link = this.spanLink(row.span);
          if (link) line.append(' · ', link);
          return line;
        }, detail);
      }
    }
  }

  scrollToLatest(): void {
    this.session.scrollTop = this.session.scrollHeight;
  }

  /**
   * Scroll the pane to the card with stable id `cardId` on the active path
   * (ADR-357 D9: the run-column click lands on the failing card). Returns
   * false when no card on the board carries the id — the caller falls back
   * to the line's top.
   */
  scrollToCard(cardId: string): boolean {
    const ordinal = this.model.ordinalOfCardId(cardId);
    const target = ordinal !== undefined ? this.cards.get(ordinal)?.row : undefined;
    if (!target) return false;
    // The landed card is marked so the eye finds it (and the real-path test
    // can tell a landing from the line-top fallback); one mark at a time.
    for (const marked of this.session.querySelectorAll('.ts-card-landed')) {
      marked.classList.remove('ts-card-landed');
      delete (marked as HTMLElement).dataset.landedCard;
    }
    target.classList.add('ts-card-landed');
    target.dataset.landedCard = cardId;
    target.scrollIntoView({ block: 'start' });
    return true;
  }

  /**
   * Scroll the pane to the top of line `lineId`: the main line's top is the
   * opening; a branch's top is its first own card. Where the line's first
   * card is not on the board, the pane goes to its top rather than nowhere.
   * (ADR-357 D8 step 2: where a run-column click lands when the wire named
   * no card.)
   */
  scrollToLineTop(lineId: string): void {
    if (lineId === this.model.mainLine) {
      this.session.scrollTop = 0;
      return;
    }
    const first = this.model.visibleOrdinals().find((ordinal) => {
      const at = this.model.turnIndexOf(ordinal);
      return at !== undefined && at.lineId === lineId && at.index === 0;
    });
    const target = first !== undefined ? this.cards.get(first)?.row : undefined;
    if (target) target.scrollIntoView({ block: 'start' });
    else this.session.scrollTop = 0;
  }
}
