/**
 * run-log.ts — the Test run log's DOM layer (ADR-411 D4).
 *
 * Purpose: draws one run in the report group's Test run tab: the failure
 *   header, the verdict, and the log's tabs (`log-tabs.ts`): one row per line
 *   of the tree, then claims, derived rules, coverage and the lens, a tab
 *   each. This is the run column the
 *   Testing page drew beside its cards until ADR-411 moved it; the drawing
 *   code is the same, and it now draws from a `RunLogSnapshot` the Testing
 *   page posts rather than from the page's own model. It folds nothing and
 *   judges nothing: the Testing page owns the run (`run-snapshot.ts`).
 *   Everything the author does here is forwarded as a gesture.
 *
 *   It has no Run button. The report group's strip carries it, so a run can
 *   be started with the group folded (ADR-411 D4).
 *
 * Public interface: RunLogView (ensureLayout, show), RunLogDelegate.
 * Owner context: tools/ide — the testing play surface's web bundle.
 */

import {
  endingSiteLabel,
  groupDerivedRows,
  restOf,
  siteLabel,
  type DerivedBranchRow,
  type DerivedSummary,
  type SourceSpan,
} from './derived';
import { claimBadgeText, claimLockText, claimLockVisit, claimNameText, claimWhyText, type ClaimRow } from './claims';
import type { ComposeFix } from '@sharpee/ide-protocol';
import {
  LENS_NEVER_GATES, LENS_NOTHING_TO_WRITE, lensAbsenceText, lensCardLines, lensCardRequest, lensDescriptionRequest,
  lensFixOffer, lensFoldStripsOf, lensFoldText, lensSoundnessLines, lensSourceLabel, lensSourceRequest,
  lensStatusOf, lensWriteRowsOf, type LensFindingRow, type LensStatus, type SourceRange, type SourceRequest,
} from './lens';
import { failureRowsOf, logTabsOf, selectedLogTab, walkTabAfter, type LogTab, type LogTabId } from './log-tabs';
import {
  firstFailureOutput, firstFailureText, runRowVisitTarget, runRowsOf, type RunColumnRow, type RunColumnState, type RunVisitTarget,
} from './run';
import { emptyRunLogSnapshot, runStateOfSnapshot, type RunLogSnapshot } from './run-snapshot';

/** What the Lines tab says when no line needs explaining. */
export const NO_FAILING_LINE = 'No line fails. The Lines tab in Tests lists every line with its mark.';

/** The same, while the run has not closed. */
export const NO_FAILING_LINE_SO_FAR = 'No line has failed so far.';

/** Gesture sink — the log's entry module posts each of these to the host. */
export interface RunLogDelegate {
  /** A row was clicked: show its line, on the failing card when the wire named it (ADR-357 D8 step 2, D9). */
  onVisitFailure(target: RunVisitTarget): void;
  /** Next (`1`) or previous (`-1`) failure (ADR-357 D6): the Testing page walks the list. */
  onStepFailure(delta: 1 | -1): void;
  /** The "failures only" switch moved. */
  onFailuresOnly(on: boolean): void;
  /** The text in the switch's filter field changed. */
  onFailureFilter(query: string): void;
  /** A span was clicked: open the editor there. `file` is relative to the
   *  story file's directory, null for the story file. `range`, when present,
   *  is the phrase to select on that line (ADR-408 D9). */
  onOpenSource(file: string | null, line: number, range?: SourceRange): void;
  /** A lens card's edit was chosen (ADR-409 D7.4): the host applies it to the source. */
  onApplyFix(fix: ComposeFix): void;
}

export class RunLogView {
  /** Groups the author opened — `subject:<s>`, `shape:<s>` (closed by
   *  default) — view ephemera, never persisted. */
  private openGroups = new Set<string>();
  /** Coverage rows the author closed — `branches`, `endings`, `rooms`
   *  (open by default while they have gaps) — view ephemera. */
  private closedCoverage = new Set<string>();
  /** The tab the author last picked, overriding the default (the first tab
   *  that holds a failure, else the first tab). View ephemera, never persisted. */
  private tabChoice: LogTabId | undefined;
  /** The tab the failure walk is asking for while it stands on a derived
   *  rule's failure; it wins over the author's pick until the walk moves on
   *  or the author picks a tab. View ephemera. */
  private walkTab: LogTabId | undefined;
  /** Whether the lens section's fold (the findings not to write, and what the
   *  lens did not check) is open. View ephemera. */
  private lensFoldOpen = false;
  /** The run being shown, as the Testing page last posted it. */
  private snapshot: RunLogSnapshot = emptyRunLogSnapshot();
  /** The run-column state rebuilt from `snapshot`: what the drawing code reads. */
  private run: RunColumnState = runStateOfSnapshot(this.snapshot);

  constructor(private readonly delegate: RunLogDelegate) {}

  /**
   * Takes the page over once: the failure header over the results. Idempotent.
   */
  ensureLayout(): void {
    if (document.getElementById('ts-log-root')) return;
    document.body.classList.add('ts-active', 'ts-log');

    const root = document.createElement('div');
    root.id = 'ts-log-root';
    root.innerHTML = `
      <div class="ts-fail-nav" id="ts-fail-nav">
        <button type="button" class="ts-fail-step" id="ts-fail-prev" title="Previous failure" disabled>‹</button>
        <button type="button" class="ts-fail-step" id="ts-fail-next" title="Next failure" disabled>›</button>
        <span class="ts-fail-count" id="ts-fail-count">no failures</span>
        <label class="ts-fail-only-label"><input type="checkbox" id="ts-fail-only"> failures only</label>
        <input type="search" class="ts-fail-filter" id="ts-fail-filter" placeholder="filter failures" aria-label="filter failures" hidden>
      </div>
      <div id="ts-run-results"><span class="ts-pending-note">not run yet</span></div>`;
    document.body.appendChild(root);
    // Failure navigation (ADR-357 D6): next and previous step the one list,
    // the switch narrows Lines, the field narrows by failure text. The
    // Testing page owns the list; each of these only asks.
    document.getElementById('ts-fail-prev')!.addEventListener('click', () => this.delegate.onStepFailure(-1));
    document.getElementById('ts-fail-next')!.addEventListener('click', () => this.delegate.onStepFailure(1));
    document.getElementById('ts-fail-only')!.addEventListener('change', (event) =>
      this.delegate.onFailuresOnly((event.target as HTMLInputElement).checked));
    document.getElementById('ts-fail-filter')!.addEventListener('input', (event) =>
      this.delegate.onFailureFilter((event.target as HTMLInputElement).value));
  }

  /**
   * Shows one run: the snapshot replaces whatever was shown, so a second run
   * replaces the first (ADR-411 D10). The tab the author picked is kept. When
   * the failure walk has just landed on a derived-rules failure, the Derived
   * rules tab comes forward and that row is brought into view; when the walk
   * moves on, the author's tab is back (`walkTabAfter`).
   *
   * @param snapshot the run as the Testing page posted it
   */
  show(snapshot: RunLogSnapshot): void {
    this.snapshot = snapshot;
    this.run = runStateOfSnapshot(snapshot);
    const stop = snapshot.failures.derivedStop;
    const moved = stop !== this.shownDerivedStop;
    this.walkTab = walkTabAfter(this.shownDerivedStop, stop, this.walkTab);
    this.shownDerivedStop = stop;
    this.renderRunColumn();
    // A derived failure has no card to show, so next and previous land on its
    // row here. Keyboard focus is not moved (the plan's R-4: no keyboard
    // design here).
    if (moved && stop !== undefined) {
      document.querySelector<HTMLElement>(`.ts-derived-row[data-ts-derived-index="${stop}"]`)
        ?.scrollIntoView({ block: 'nearest' });
    }
  }

  /**
   * The run (finding C-4; the August design's §7): it answers "do my
   * tests pass?" first. The verdict's words are the report group's strip's
   * to say; here one row of cells says each category's state (`log-tabs.ts`):
   * Lines always, then claims, story rules, coverage and writing, each when
   * it has something to show (AC-12 round 1, C-5). The log lists no line
   * that passed: the Tests tab's Lines tab marks every line with its verdict.
   * A line that failed, errored or could not be reached is a row in the
   * Lines tab here: its mark, its name and turn count, its first failure,
   * what the story printed there, the cause when the wire named one, and
   * `+n more`. The tab that shows is the one the author picked, else the
   * first that holds a failure, else Lines.
   */
  private renderRunColumn(): void {
    const results = document.getElementById('ts-run-results');
    if (!results) return;
    const run = this.run;
    const snapshot = this.snapshot;

    this.renderFailureNav();

    results.innerHTML = '';
    if (!snapshot.hasOpening && run.results.size === 0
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
    const entries = runRowsOf(run, snapshot.lines);

    // Before a run has reported anything there is nothing for a cell to say,
    // and after a reset the strip says nothing either: the page says where
    // the run stands in the verdict's own words ("not run yet", "running…").
    const verdict = snapshot.verdict;
    const nothingYet = entries.every((entry) => entry.kind !== 'result')
      && run.derived.length === 0 && run.derivedSummary === undefined
      && run.claims.length === 0 && run.claimsSummary === undefined
      && run.tally === undefined;
    if (nothingYet) {
      const pending = document.createElement('span');
      pending.className = 'ts-pending-note';
      pending.textContent = verdict.text;
      results.appendChild(pending);
      return;
    }

    // The tabs (`log-tabs.ts`): Lines always, then each category that has
    // something to show, each a cell that says its own state. Every tab's
    // pane is on the page and all but the selected one are hidden, so picking
    // a tab draws nothing new.
    const tabs = logTabsOf(run, entries);
    const selected = selectedLogTab(tabs, this.walkTab ?? this.tabChoice);
    results.appendChild(this.tabStrip(tabs, selected));

    // The verdict's words are said once, by the report group's strip, which
    // the snapshot's verdict also feeds; they are not repeated here. This
    // element carries the verdict's tone and whether the run closed cleanly
    // (`run-end` folded), which the real-path harnesses wait on, and shows
    // the verdict's detail when it has one.
    const verdictEl = document.createElement('div');
    verdictEl.className = 'ts-run-verdict';
    verdictEl.dataset.tsVerdict = verdict.tone;
    verdictEl.dataset.tsRunDone = String(run.tally !== undefined);
    if (verdict.detail.length > 0) {
      const detail = document.createElement('div');
      detail.className = 'ts-verdict-detail';
      detail.textContent = verdict.detail;
      verdictEl.appendChild(detail);
    }
    results.appendChild(verdictEl);

    const bodies: Record<LogTabId, (host: HTMLElement) => void> = {
      // Only the lines that need explaining are rows here; with none, one
      // sentence says where every line is listed.
      lines: (host) => {
        const failing = failureRowsOf(entries);
        for (const entry of failing) host.appendChild(this.lineRow(entry));
        if (failing.length === 0) {
          const none = document.createElement('div');
          none.className = 'ts-lines-none';
          // While the run is still going, "no line fails" is only so far.
          none.textContent = run.tally === undefined ? NO_FAILING_LINE_SO_FAR : NO_FAILING_LINE;
          host.appendChild(none);
        }
      },
      claims: (host) => this.renderClaimsRows(host, run.claims),
      // The derived tier's rule-path ratio lives in its own tab, not in
      // Coverage, so the number appears once (finding C-6).
      derived: (host) => this.renderDerivedRows(host, run.derived, run.derivedSummary, run.derivedStale === true),
      coverage: (host) => {
        if (run.derivedSummary !== undefined) this.renderCoverageStrip(host, run.derivedSummary, run.derivedStale === true);
      },
      lens: (host) => {
        const lens = lensStatusOf(run);
        if (lens.kind === 'refused' || lens.kind === 'reported' || lens.kind === 'absent') {
          this.renderLensSection(host, lens, run.lensFindings);
        }
      },
    };
    for (const tab of tabs) {
      const pane = document.createElement('div');
      pane.className = 'ts-log-pane';
      pane.id = `ts-log-pane-${tab.id}`;
      pane.dataset.tsSection = tab.id;
      pane.setAttribute('role', 'tabpanel');
      pane.setAttribute('aria-labelledby', `ts-log-tab-${tab.id}`);
      pane.hidden = tab.id !== selected;
      bodies[tab.id](pane);
      results.appendChild(pane);
    }
  }

  /**
   * The log's tab strip: one cell per tab, in one row of equal widths, the
   * selected one marked. A cell is the tab's title and, under it, its state,
   * so every category's state shows without a click; the fuller counts are
   * the cell's tooltip. Picking a tab is the author's choice and holds for
   * the session, as an opened section's did.
   */
  private tabStrip(tabs: readonly LogTab[], selected: LogTabId): HTMLElement {
    const strip = document.createElement('div');
    strip.className = 'ts-log-tabs';
    strip.id = 'ts-log-tabs';
    strip.setAttribute('role', 'tablist');
    for (const tab of tabs) {
      const button = document.createElement('button');
      button.type = 'button';
      button.className = `ts-tab ts-log-tab${tab.id === selected ? ' ts-tab-selected' : ''}`;
      button.id = `ts-log-tab-${tab.id}`;
      button.dataset.tsLogTab = tab.id;
      button.setAttribute('role', 'tab');
      button.setAttribute('aria-selected', String(tab.id === selected));
      button.setAttribute('aria-controls', `ts-log-pane-${tab.id}`);
      const title = document.createElement('span');
      title.className = 'ts-log-tab-title';
      title.textContent = tab.title;
      const state = document.createElement('span');
      state.className = `ts-log-tab-state ${tab.state.className}`;
      state.textContent = tab.state.text;
      button.append(title, state);
      if (tab.counts.length > 0) button.title = tab.counts.map((count) => count.text).join(' · ');
      button.addEventListener('click', () => {
        this.tabChoice = tab.id;
        this.walkTab = undefined;
        this.renderRunColumn();
      });
      strip.appendChild(button);
    }
    return strip;
  }

  /**
   * One line's row: its mark, its name and its own turn count; a failing
   * line adds its first failure, the story's output there (`got:`), the
   * cause when the wire named one, and `+n more`. A failing row visits its
   * failing card (ADR-357 D8, D9); every other row visits the line's top.
   */
  private lineRow(entry: RunColumnRow): HTMLElement {
    const line = document.createElement('div');
    // A line the run reported that the tree no longer holds has no count.
    const turns = this.snapshot.lines.find((each) => each.id === entry.lineId)?.turns ?? 0;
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

  /** A section header inside a tab: a title, right-aligned counts. */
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
    const nav = this.snapshot.failures;
    // The row is there only while it has something to do: a failure to step
    // to, or the switch left on, which the author must be able to turn off.
    const row = document.getElementById('ts-fail-nav');
    if (row) row.hidden = !nav.canStep && !nav.only;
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

  /** The derived row the failure walk stood on at the last snapshot (`failures.derivedStop`),
   *  so a snapshot that leaves the walk where it was neither changes tab nor scrolls again. */
  private shownDerivedStop: number | undefined;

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
      if (rows.indexOf(failure) === this.snapshot.failures.derivedStop) rowEl.classList.add('ts-derived-stop');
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
}
