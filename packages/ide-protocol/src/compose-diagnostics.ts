/**
 * compose-diagnostics.ts — the `sharpee compose --json` wire contract (ADR-258 D5).
 *
 * Purpose: the versioned payload `compose --json` writes to stdout — the one
 *   diagnostics stream (ADR-276 D4: compile diagnostics with full spans, the
 *   story-config record with file+line and no end-span) plus, when the compile succeeded
 *   and the mode emits IR, the Story IR the IDE's project tree is built from
 *   (ADR-258 D6). Gates + IR, never the load-proof.
 * Public interface: COMPOSE_JSON_SCHEMA_VERSION, ComposeDiagnosticRecord, ComposeFix, ComposeFixEdit,
 *   ComposeJsonPayload, isComposeDiagnosticRecord, isComposeJsonPayload, isComposeFix.
 * Owner context: @sharpee/ide-protocol (ADR-258 D5) — the TS emitter (devkit
 *   `compose.ts`) imports these types directly (DEVARCH 8b); the Swift decoder
 *   checks `schemaVersion` and rejects unknown versions loudly (its side of
 *   the contract lives on the Mac, version-gated, not compiled together).
 */
import type { DiagnosticSeverity, Span, StoryIR } from '@sharpee/chord';
import { isComposeOverride, type ComposeOverride } from './message-overrides.js';

/**
 * Version of the `compose --json` payload shape. Distinct from the ADR-184
 * `ProjectManifest` `SCHEMA_VERSION` — separate contracts version separately.
 * Bump on any breaking shape change.
 *
 * 2 (ADR-298, 2026-08-03): `ir.meta` became `{ title, fields: IRStoryFields }`
 * (typed closed schema; `author` retired for `authors: string[]`). The shape
 * shipped without this bump, so the Swift D5 gate never fired and the IDE
 * failed with an opaque decode error — this is the backfill.
 */
export const COMPOSE_JSON_SCHEMA_VERSION = 2 as const;

/**
 * One record in the payload's unified diagnostics stream (ADR-276 D4).
 * `span` is present exactly for compile diagnostics — the story-config
 * record (`story-config.broken`, ADR-309 D5) carries a file+line site only,
 * no end-span.
 */
export interface ComposeDiagnosticRecord {
  severity: DiagnosticSeverity;
  /** Stable machine code — `parse.*`/`analysis.*`, or `story-config.broken`. */
  code: string;
  message: string;
  /** Site file: the `.story` file (or imported fragment) for compile diagnostics, the config sidecar for the story-config record. */
  file: string;
  /** 1-based line of the site. */
  line: number;
  /** Full source span — compile diagnostics only (the underline range, ADR-258 D5). */
  span?: Span;
  /**
   * Edits that clear the diagnostic, which the editor offers to apply
   * (ADR-409 D7.2). Compose fills every form from the story's language
   * before it writes the payload, so the text is final: the heads apply it
   * as written and work nothing out. Absent when there is no fix, or when
   * the story's language could not fill it.
   */
  fix?: ComposeFix;
}

/** One replacement in a compile diagnostic's file: `text` replaces what `span` covers. */
export interface ComposeFixEdit {
  span: Span;
  text: string;
}

/** A diagnostic's fix on the wire (ADR-409 D7.2): what it does, and its edits. */
export interface ComposeFix {
  /** What applying the fix does, e.g. "Write `plural of house`". */
  label: string;
  edits: ComposeFixEdit[];
}

/** The `compose --json` stdout payload (ADR-258 D5). */
export interface ComposeJsonPayload {
  /** Equals {@link COMPOSE_JSON_SCHEMA_VERSION} for payloads this package's emitters write. */
  schemaVersion: typeof COMPOSE_JSON_SCHEMA_VERSION;
  /** The one diagnostics stream: the story-config record first, then compile diagnostics. */
  diagnostics: ComposeDiagnosticRecord[];
  /**
   * Every message the story overrides, in source order (ADR-422 D4, D5).
   * Present on a failed compile too, so that an editor can mend an override
   * that breaks its contract. Absent from a `sharpee` older than this field.
   */
  overrides?: ComposeOverride[];
  /**
   * The Story IR the project tree is sourced from (ADR-258 D6). Present iff
   * the compile succeeded AND the mode emits IR (`--json` without `--check`);
   * absent under `--json --check` and whenever the compile failed — the
   * payload never carries a non-`ok` IR (atomic load, ADR-210).
   */
  ir?: StoryIR;
}

function isObject(v: unknown): v is Record<string, unknown> {
  return typeof v === 'object' && v !== null;
}

/** Narrow a value to a valid {@link Span} (four 1-based numbers). */
function isSpan(v: unknown): v is Span {
  if (!isObject(v)) return false;
  return (
    typeof v.line === 'number' &&
    typeof v.column === 'number' &&
    typeof v.endLine === 'number' &&
    typeof v.endColumn === 'number'
  );
}

/**
 * Narrow a value to a valid {@link ComposeFix}: a label and at least one edit.
 * The lens card's edit (`LensFindingEvent.fix`, ADR-409 D7.4) has the same shape, so the run-event decoder reads it with this.
 *
 * @param v the decoded value
 * @returns true when it is a fix
 */
export function isComposeFix(v: unknown): v is ComposeFix {
  if (!isObject(v)) return false;
  return (
    typeof v.label === 'string' &&
    Array.isArray(v.edits) &&
    v.edits.length > 0 &&
    v.edits.every((e) => isObject(e) && isSpan(e.span) && typeof e.text === 'string')
  );
}

/** Narrow a value to a valid {@link ComposeDiagnosticRecord}. */
export function isComposeDiagnosticRecord(value: unknown): value is ComposeDiagnosticRecord {
  if (!isObject(value)) return false;
  return (
    (value.severity === 'error' || value.severity === 'warning') &&
    typeof value.code === 'string' &&
    typeof value.message === 'string' &&
    typeof value.file === 'string' &&
    typeof value.line === 'number' &&
    (value.span === undefined || isSpan(value.span)) &&
    (value.fix === undefined || isComposeFix(value.fix))
  );
}

/**
 * Narrow untrusted JSON to a valid {@link ComposeJsonPayload} at the decode
 * boundary. Rejects unknown `schemaVersion`s — the decoder-side half of the
 * D5 contract on the TS side.
 */
export function isComposeJsonPayload(value: unknown): value is ComposeJsonPayload {
  if (!isObject(value)) return false;
  if (value.schemaVersion !== COMPOSE_JSON_SCHEMA_VERSION) return false;
  if (!Array.isArray(value.diagnostics)) return false;
  if (!value.diagnostics.every(isComposeDiagnosticRecord)) return false;
  if (value.overrides !== undefined && !(Array.isArray(value.overrides) && value.overrides.every(isComposeOverride))) return false;
  if ('ir' in value && !isObject(value.ir)) return false;
  return true;
}
