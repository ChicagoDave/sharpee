/**
 * cards.ts — the testing play surface's DOM layer (ADR-307: the tree is the
 * model; the cards column is its human view).
 *
 * Purpose: builds the page's two tabs, Lines and Cards (ADR-411 D3), over
 *   the testing page and renders the cards from the TreeSessionModel — one
 *   outlined card per bound
 *   turn holding the client's OWN rendered elements (moved out of the prose
 *   staging pane by their `data-turn` anchors, so engine.css fidelity is
 *   kept), the card's assertion lines, the authoring action row, the Branch
 *   gesture with sibling chip rows, and the card's tail-cut ✕ (D4/Q-4,
 *   armed-then-confirmed like the chip ✕ — one destruction idiom). The v1
 *   checkbox rail, title strips, summary cards, and collapse controls are
 *   gone with the range model (D3). All state changes go through the model;
 *   this layer only renders and forwards gestures.
 *
 * Public interface: CardsView (ensureLayout, showTab, selectedTab, addOpeningCard,
 *   addTurnCard, clear, render, scrollToLatest, scrollToCard, scrollToLineTop,
 *   setNotice), CardsDelegate.
 * Owner context: tools/ide — the testing play surface's web bundle.
 */

import type { ExplainGroup } from './character';
import type { DeleteRef, SourceLine } from './compose';
import type { BranchPoint, TreeSessionModel } from './model';
import { DEFAULT_TESTS_TAB, testsTabsOf, type TestsTab } from './tabs';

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
  /** The tab the page shows: the lines outline or the cards (ADR-411 D3). */
  private tab: TestsTab = DEFAULT_TESTS_TAB;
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
   * keeps receiving turns as staging), builds the two tabs — Lines, the
   * outline, and Cards, the active line's cards (ADR-411 D3) — and reparents
   * the client's input bar under the cards so play continues to work
   * untouched. The run is not drawn here: it is the report group's Test run
   * log (ADR-411 D4, `run-log.ts`).
   */
  ensureLayout(): void {
    if (document.getElementById('ts-root')) return;
    document.body.classList.add('ts-active');

    const root = document.createElement('div');
    root.id = 'ts-root';
    root.innerHTML = `
      <div class="ts-tabs" id="ts-tabs" role="tablist"></div>
      <div class="ts-outline-col" id="ts-pane-lines" role="tabpanel">
        <div id="ts-outline"></div>
      </div>
      <div class="ts-left" id="ts-pane-cards" role="tabpanel">
        <div class="ts-busy" id="ts-busy" role="status" aria-live="polite" hidden>
          <span class="ts-spinner" aria-hidden="true"></span><span id="ts-busy-text"></span>
        </div>
        <div class="ts-position" id="ts-position" aria-label="where this line sits"></div>
        <div class="ts-session"><div id="ts-cards"></div></div>
        <div class="ts-input-row"></div>
      </div>`;
    document.body.appendChild(root);

    const inputBar = document.getElementById('input-area');
    if (inputBar) root.querySelector('.ts-input-row')!.appendChild(inputBar);

    this.host = document.getElementById('ts-cards')!;
    this.session = root.querySelector('.ts-session')!;
    this.renderTabs();
    this.installSelectionGesture();
    this.installFocusGuard();
  }

  /** The tab the page shows. */
  get selectedTab(): TestsTab {
    return this.tab;
  }

  /**
   * Shows one of the two tabs and hides the other's pane.
   *
   * @param tab the tab to show
   */
  showTab(tab: TestsTab): void {
    this.tab = tab;
    this.renderTabs();
  }

  /**
   * Draws the tab strip from the tab model (`tabs.ts`) and shows the selected
   * tab's pane. The Cards tab's title names the active line, so this runs on
   * every render: a line's derived label moves as the author plays.
   */
  private renderTabs(): void {
    const strip = document.getElementById('ts-tabs');
    if (!strip) return;
    strip.textContent = '';
    for (const tab of testsTabsOf(this.tab, this.model.labelOf(this.model.activeLine))) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `ts-tab${tab.selected ? ' ts-tab-selected' : ''}`;
      button.id = `ts-tab-${tab.id}`;
      button.dataset.tsTab = tab.id;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-selected', String(tab.selected));
      button.textContent = tab.title;
      button.addEventListener('click', () => this.showTab(tab.id));
      strip.appendChild(button);
      const pane = document.getElementById(`ts-pane-${tab.id}`);
      if (pane) pane.hidden = !tab.selected;
    }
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
    this.renderTabs();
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
