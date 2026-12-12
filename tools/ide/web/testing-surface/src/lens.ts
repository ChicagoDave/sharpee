/**
 * lens.ts — the run column's examinable-lens state (ADR-408 D8 on the wire).
 *
 * Purpose: shape the `lens-finding` and `lens-summary` events the run column
 *   folds into what the lens section renders from: one row per finding in
 *   arrival order, the run's soundness summary or its refusal, and — when a
 *   run ends with no `lens-summary` at all — why the section has nothing to
 *   show. A run whose stream closed normally (exit 0 or 1) yet carried no
 *   summary came from a `sharpee` that has no lens tier (ADR-408 AC-4, GH
 *   #653), and the section says so rather than showing an empty list. A run
 *   that stopped before its tiers (exit 2 or 3) never reached the lens, and
 *   the section says that instead. Findings never touch the tally: a lens
 *   never gates (D7).
 *
 *
 * It also holds what the section's cards are built from, so the DOM layer
 * only lays them out: the class strips (No text first; not-a-thing findings
 * counted, never listed, as the console does without `--all`), the
 * soundness lines, and each link's source request. A request carries the
 * phrase's range (`column` and `length`, ADR-408 D9) when devkit located
 * the phrase, and only a line otherwise, so a host that reads only the line
 * behaves as before (AC-6). Every word an author reads that the CLI also
 * prints — class titles, source words, the footer — comes from
 * branch-tester's `lens-words`, so the two cannot drift.
 *
 * Public interface: LensFindingRow, LensSummary, LensAbsence, LensStatus,
 *   lensFindingRowOf, lensSummaryOf, lensAbsenceAt, lensStatusOf,
 *   lensAbsenceText, SourceRange, SourceRequest, LensStrip,
 *   LENS_STRIP_ORDER, LENS_WRITE_KINDS, lensStripsOf, lensWriteRowsOf,
 *   lensFoldStripsOf, lensHeaderSummary, lensFoldText, LENS_NOTHING_TO_WRITE,
 *   LENS_NEVER_GATES, lensFixOffer, applyFixPost, lensSourceRequest,
 *   lensSourceLabel, lensCardRequest, lensDescriptionRequest,
 *   lensSoundnessLines, lensHeaderText, lensCardLines, openSourcePost.
 * Owner context: tools/ide — the testing play surface's web bundle.
 */

import type { ExaminableKind } from '@sharpee/ide-protocol';
import type { LensFindingEvent, LensFindingSource, LensSummaryEvent, RunEventEnvelope } from '@sharpee/ide-protocol/run-events';
import type { ComposeFix } from '@sharpee/ide-protocol';
import { examinableClassTitle, lensSourceWords, LENS_SOUNDNESS_FOOTER, singularPluralFixWords } from '@sharpee/branch-tester/lens-words';

/** One finding as the column keeps it: the event minus its envelope. */
export type LensFindingRow = Omit<LensFindingEvent, keyof RunEventEnvelope | 'type'>;

/** The lens's soundness line or refusal: the event minus its envelope. */
export type LensSummary = Omit<LensSummaryEvent, keyof RunEventEnvelope | 'type'>;

/** Why a finished run carried no `lens-summary`. */
export type LensAbsence = 'toolchain-without-lens' | 'run-stopped-early';

/** What the lens section shows, decided from the column's state. */
export type LensStatus =
  | { readonly kind: 'not-run' }
  | { readonly kind: 'running' }
  | { readonly kind: 'refused'; readonly message: string }
  | { readonly kind: 'reported'; readonly summary: LensSummary }
  | { readonly kind: 'absent'; readonly absence: LensAbsence };

/**
 * Keeps a `lens-finding` event's payload, envelope dropped.
 *
 * @param event the decoded event
 * @returns the row the column keeps
 */
export function lensFindingRowOf(event: LensFindingEvent): LensFindingRow {
  const { schemaVersion: _v, seq: _s, elapsedMs: _e, type: _t, ...row } = event;
  return row;
}

/**
 * Keeps a `lens-summary` event's payload, envelope dropped.
 *
 * @param event the decoded event
 * @returns the summary the column keeps
 */
export function lensSummaryOf(event: LensSummaryEvent): LensSummary {
  const { schemaVersion: _v, seq: _s, elapsedMs: _e, type: _t, ...summary } = event;
  return summary;
}

/**
 * Why a run that closed its stream carried no `lens-summary`, read off its
 * `run-end` exit code: 2 (the tree was refused or defective) and 3 (the story
 * would not load) stop the command before its tiers; 0 and 1 mean the tiers
 * ran, so a missing summary means this `sharpee` has no lens tier.
 *
 * @param exitCode the `run-end` event's exit code
 * @returns the absence to name
 */
export function lensAbsenceAt(exitCode: number): LensAbsence {
  return exitCode >= 2 ? 'run-stopped-early' : 'toolchain-without-lens';
}

/**
 * What the lens section shows.
 *
 * @param state the column's lens fields and whether a run is in flight
 * @returns the summary or refusal once it arrived; the absence once a run
 *   ended without one; running while the stream is open; not-run before
 *   any run
 */
export function lensStatusOf(state: {
  readonly inFlight: boolean;
  readonly lensSummary?: LensSummary;
  readonly lensAbsence?: LensAbsence;
}): LensStatus {
  if (state.lensSummary !== undefined) {
    return state.lensSummary.refusal !== undefined
      ? { kind: 'refused', message: state.lensSummary.refusal }
      : { kind: 'reported', summary: state.lensSummary };
  }
  if (state.lensAbsence !== undefined) return { kind: 'absent', absence: state.lensAbsence };
  return state.inFlight ? { kind: 'running' } : { kind: 'not-run' };
}

/**
 * The section's sentence for a run that carried no lens results.
 *
 * @param absence why there were none
 * @returns the sentence the section shows in place of findings
 */
export function lensAbsenceText(absence: LensAbsence): string {
  return absence === 'toolchain-without-lens'
    ? 'This project\'s Sharpee is too old to check the writing. Update it to see the things your story mentions that a player cannot examine.'
    : 'The run stopped before the writing check. The check runs once the tests themselves can run.';
}

/** The phrase's range on a source request (ADR-408 D9): a 1-based column and a length in UTF-16 code units. */
export interface SourceRange {
  readonly column: number;
  readonly length: number;
}

/**
 * A place in the author's source a link asks the host to open: the file
 * relative to the story file's directory (null for the story file), the
 * 1-based line, and the phrase's range when there is one.
 */
export interface SourceRequest {
  readonly file: string | null;
  readonly line: number;
  readonly range?: SourceRange;
}

/**
 * The `openSource` post's body (ADR-408 D9): `{file, line}`, plus `column`
 * and `length` when the request carries the phrase's range. A host that
 * reads only `file` and `line` opens the line, as before (AC-6).
 *
 * @param file the file relative to the story file's directory, null for the story file
 * @param line the 1-based line
 * @param range the phrase's range on that line, when there is one
 * @returns the body the page posts under `openSource`
 */
export function openSourcePost(file: string | null, line: number, range?: SourceRange): { file: string | null; line: number; column?: number; length?: number } {
  return range === undefined ? { file, line } : { file, line, column: range.column, length: range.length };
}

/** The finding classes, in the order the section shows their strips. */
export const LENS_STRIP_ORDER: readonly ExaminableKind[] = ['resolved-default', 'singular-plural', 'not-in-scope', 'ambiguous', 'unclassified'];

/**
 * The classes an author acts on by writing something (finding C-5): a thing
 * the prose names with no description of its own (No text, ADR-408 D10), and
 * a form of a name nothing gave (Singular/plural, ADR-409 D5). The section
 * leads with these; every other class folds behind one line.
 */
export const LENS_WRITE_KINDS: readonly ExaminableKind[] = ['resolved-default', 'singular-plural'];

/** One class's strip: its title, the findings it lists, and how many not-a-thing findings it only counts. */
export interface LensStrip {
  readonly kind: ExaminableKind;
  readonly title: string;
  readonly listed: readonly LensFindingRow[];
  readonly notAThing: number;
}

/**
 * The section's strips, in `LENS_STRIP_ORDER`, each in arrival order.
 *
 * @param rows the column's lens findings
 * @returns one strip per class with at least one finding; a not-a-thing
 *   finding is counted in its strip and never listed; a `resolved-described`
 *   row, which is not a finding, is in no strip
 */
export function lensStripsOf(rows: readonly LensFindingRow[]): LensStrip[] {
  const strips: LensStrip[] = [];
  for (const kind of LENS_STRIP_ORDER) {
    const inClass = rows.filter((row) => row.kind === kind);
    if (inClass.length === 0) continue;
    strips.push({
      kind,
      title: examinableClassTitle(kind),
      listed: inClass.filter((row) => row.thing),
      notAThing: inClass.filter((row) => !row.thing).length,
    });
  }
  return strips;
}

/**
 * The findings an author acts on, in strip order then arrival order: the
 * listed (thing) findings of the write classes.
 *
 * @param rows the column's lens findings
 * @returns the rows the section leads with; empty when there is nothing to write
 */
export function lensWriteRowsOf(rows: readonly LensFindingRow[]): LensFindingRow[] {
  return lensStripsOf(rows)
    .filter((strip) => LENS_WRITE_KINDS.includes(strip.kind))
    .flatMap((strip) => strip.listed);
}

/**
 * The strips that fold behind the section's one line: every class but the
 * write classes, plus a write class's not-a-thing count when it has one.
 *
 * @param rows the column's lens findings
 * @returns the folded strips, in strip order; a write class's strip carries
 *   no listed rows (they lead the section) and only its not-a-thing count
 */
export function lensFoldStripsOf(rows: readonly LensFindingRow[]): LensStrip[] {
  return lensStripsOf(rows)
    .map((strip) => (LENS_WRITE_KINDS.includes(strip.kind) ? { ...strip, listed: [] } : strip))
    .filter((strip) => strip.listed.length + strip.notAThing > 0);
}

/**
 * The section's one-line summary, beside its title.
 *
 * @param status what the section shows
 * @param rows the column's lens findings
 * @returns `2 to write`, `nothing to write`, `refused`, `not run` or `running…`
 */
export function lensHeaderSummary(status: LensStatus, rows: readonly LensFindingRow[]): string {
  switch (status.kind) {
    case 'refused': return 'refused';
    case 'absent': return 'not run';
    case 'running': return 'running…';
    case 'not-run': return 'not run yet';
    case 'reported': {
      const write = lensWriteRowsOf(rows).length;
      return write === 0 ? 'nothing to write' : `${write} to write`;
    }
  }
}

/**
 * The fold line's words: each folded class's count by its title, then what
 * else is behind it.
 *
 * @param rows the column's lens findings
 * @returns `134 not answered · what the lens didn't check`, or just
 *   `what the lens didn't check` when no finding folds
 */
export function lensFoldText(rows: readonly LensFindingRow[]): string {
  const counts = lensFoldStripsOf(rows).map((strip) => `${strip.listed.length + strip.notAThing} ${strip.title.toLowerCase()}`);
  return [...counts, "what the lens didn't check"].join(' · ');
}

/** The section's empty-state sentence: a reported lens with nothing to write. */
export const LENS_NOTHING_TO_WRITE = 'Nothing to write. Everything your story mentions has its own description, and every name has both its singular and its plural.';

/** The line under the section's title: a lens never gates (ADR-408 D7). */
export const LENS_NEVER_GATES = 'never fails a run';

/**
 * A Singular/plural card's offer (ADR-409 D7.4): the edit devkit placed, and
 * the words its button reads.
 *
 * @param row a lens finding
 * @returns the fix and its label for a `singular-plural` finding that carries
 *   a placed edit; null for any other, which offers nothing it could not apply
 */
export function lensFixOffer(row: LensFindingRow): { label: string; fix: ComposeFix } | null {
  if (row.kind !== 'singular-plural' || row.fix === undefined) return null;
  return { label: row.fix.label, fix: row.fix };
}

/**
 * The `applyFix` post's body: the card's edit, whole. A host applies it as it
 * applies a compose diagnostic's fix, resolving each edit's `span.file`
 * against the story file's directory (absent for the story file).
 *
 * @param fix the card's edit
 * @returns the body the page posts under `applyFix`
 */
export function applyFixPost(fix: ComposeFix): ComposeFix {
  return { label: fix.label, edits: fix.edits.map((edit) => ({ span: { ...edit.span }, text: edit.text })) };
}

/**
 * One source's request: the phrase's range when devkit located it, else its
 * passage's first line.
 *
 * @param source a finding's source
 * @returns the request; null when the source has no span at all
 */
export function lensSourceRequest(source: LensFindingSource): SourceRequest | null {
  if (source.at !== undefined && source.length !== undefined) {
    return { file: source.at.file ?? null, line: source.at.line, range: { column: source.at.column, length: source.length } };
  }
  if (source.span === null) return null;
  return { file: source.span.file ?? null, line: source.span.line };
}

/**
 * A source link's label: its owner and kind, then the line it opens.
 *
 * @param source a finding's source
 * @returns `Scullery description · line 19`, or the words alone with no span
 */
export function lensSourceLabel(source: LensFindingSource): string {
  const request = lensSourceRequest(source);
  return request === null ? lensSourceWords(source) : `${lensSourceWords(source)} · line ${request.line}`;
}

/**
 * What activating a card asks for: the first located source's range, else
 * the first source with a span, line only.
 *
 * @param row a lens finding
 * @returns the request; null when no source has a span
 */
export function lensCardRequest(row: LensFindingRow): SourceRequest | null {
  const located = row.sources.find((source) => source.at !== undefined && source.length !== undefined);
  if (located !== undefined) return lensSourceRequest(located);
  for (const source of row.sources) {
    const request = lensSourceRequest(source);
    if (request !== null) return request;
  }
  return null;
}

/**
 * A No-text card's "Write the description" offer (ADR-408 D10): the target's
 * declaration line, line only.
 *
 * @param row a lens finding
 * @returns the request for a `resolved-default` finding whose target's
 *   declaration span is known; null for any other
 */
export function lensDescriptionRequest(row: LensFindingRow): SourceRequest | null {
  if (row.kind !== 'resolved-default' || row.targetSpan === undefined || row.targetSpan === null) return null;
  return { file: row.targetSpan.file ?? null, line: row.targetSpan.line };
}

/**
 * The section's soundness lines (ADR-322 D7): the seed, the budget, why the
 * lens stopped, rooms reached of declared, each room not reached with its
 * reason, then the lens's own footer.
 *
 * @param summary a reported (not refused) lens summary
 * @returns the lines, in display order
 */
export function lensSoundnessLines(summary: LensSummary): string[] {
  const lines = [`seed ${summary.seed} · budget ${summary.maxSeconds} s`];
  const reach = summary.reach;
  if (reach !== undefined) {
    const stopped = reach.stoppedBy === 'budget' ? 'the time budget ran out' : 'every route typed';
    lines[0] += ` · ${stopped}`;
    lines.push(`rooms reached ${reach.roomsReached} of ${reach.roomsDeclared} declared`);
    for (const room of reach.unreached) lines.push(`not reached: ${room.room} — ${room.reason}`);
  }
  lines.push(LENS_SOUNDNESS_FOOTER.join(' '));
  return lines;
}

/**
 * The section header's title.
 *
 * @param rows the column's lens findings
 * @returns `examinable lens · <n> findings`, counting every finding
 */
export function lensHeaderText(rows: readonly LensFindingRow[]): string {
  const findings = rows.filter((row) => row.kind !== 'resolved-described').length;
  return `examinable lens · ${findings} finding${findings === 1 ? '' : 's'}`;
}

/**
 * A card's text: the phrase as the prose wrote it (with the form that did
 * resolve, for a singular-plural finding), the class title, the target, the
 * rooms, and — for a singular-plural finding with a suggestion — the fix its
 * wording names (ADR-409 D5), in the lens's own words.
 *
 * @param row a lens finding
 * @returns the phrase line, the badge, the rooms line, and the fix line when there is one
 */
export function lensCardLines(row: LensFindingRow): { phrase: string; badge: string; rooms: string; fix?: string } {
  const resolved = row.resolvedForm !== undefined ? `  (${JSON.stringify(row.resolvedForm)} resolves)` : '';
  const target = row.target !== undefined ? `  → ${row.target}` : '';
  const lines = {
    phrase: `${JSON.stringify(row.phrase)}${resolved}${target}`,
    badge: examinableClassTitle(row.kind),
    rooms: `in ${row.rooms.map((room) => room.room).join(', ')}`,
  };
  return row.suggestion !== undefined ? { ...lines, fix: singularPluralFixWords(row.phrase, row.suggestion) } : lines;
}
