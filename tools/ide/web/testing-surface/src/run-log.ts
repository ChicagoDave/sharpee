/**
 * run-log.ts — the Test run log's DOM layer (ADR-411 D4).
 *
 * Purpose: draws one run in the report group's Test run tab: the failure
 *   header, the verdict, one row per line of the tree, and the claims,
 *   derived rules, coverage and lens sections. This is the run column the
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
import { claimBadgeText, claimLockText, claimLockVisit, claimNameText, claimWhyText, claimsCountsOf, claimsHeaderText, type ClaimRow } from './claims';
import type { ComposeFix } from '@sharpee/ide-protocol';
import {
  LENS_NEVER_GATES, LENS_NOTHING_TO_WRITE, lensAbsenceText, lensCardLines, lensCardRequest, lensDescriptionRequest,
  lensFixOffer, lensFoldStripsOf, lensFoldText, lensHeaderSummary, lensSoundnessLines, lensSourceLabel, lensSourceRequest,
  lensStatusOf, lensWriteRowsOf, type LensFindingRow, type LensStatus, type SourceRange, type SourceRequest,
} from './lens';
import {
  firstFailureOutput, firstFailureText, runRowVisitTarget, runRowsOf, type RunColumnRow, type RunColumnState, type RunVisitTarget,
} from './run';
import { emptyRunLogSnapshot, runStateOfSnapshot, type RunLogSnapshot } from './run-snapshot';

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
  /** Sections the author opened or closed — `claims`, `derived`,
   *  `coverage`, `lens` — overriding each one's default (open only while it
   *  holds a failure). View ephemera, never persisted. */
  private sectionChoice = new Map<string, boolean>();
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
   * replaces the first (ADR-411 D10). What the author opened and closed in
   * the sections is kept.
   *
   * @param snapshot the run as the Testing page posted it
   */
  show(snapshot: RunLogSnapshot): void {
    this.snapshot = snapshot;
    this.run = runStateOfSnapshot(snapshot);
    this.renderRunColumn();
    this.showDerivedStop();
  }

  /**
   * The run (finding C-4; the August design's §7): it answers "do my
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

    // The verdict is the Testing page's own (`runHeadlineOf`), carried in the
    // snapshot, so this headline and the report group's strip read alike.
    const verdict = snapshot.verdict;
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
    const nav = this.snapshot.failures;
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

  /** The derived stop last brought into view, so a snapshot that leaves the walk where it was does not scroll again. */
  private shownDerivedStop: number | undefined;

  /**
   * Brings the derived-tier row the failure walk stands on into view: a
   * derived failure has no card to show, so next and previous land on its row
   * here. The walk is the Testing page's; the snapshot says where it stands
   * (`failures.derivedStop`), and the row is marked where it is drawn. A row
   * is drawn only inside the derived section, so a section the author closed
   * is opened for it. Keyboard focus is not moved (the plan's R-4: no
   * keyboard design here).
   */
  private showDerivedStop(): void {
    const index = this.snapshot.failures.derivedStop;
    if (index === this.shownDerivedStop) return;
    this.shownDerivedStop = index;
    if (index === undefined) return;
    if (this.sectionChoice.get('derived') === false) {
      this.sectionChoice.set('derived', true);
      this.renderRunColumn();
    }
    document.querySelector<HTMLElement>(`.ts-derived-row[data-ts-derived-index="${index}"]`)
      ?.scrollIntoView({ block: 'nearest' });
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
