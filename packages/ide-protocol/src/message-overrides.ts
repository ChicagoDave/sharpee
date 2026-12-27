/**
 * message-overrides.ts — the messages a story overrides, on the wire (ADR-422
 * D5, D11): the list `sharpee overrides --json` prints, and the fuller record
 * `sharpee compose --json` carries beside its diagnostics.
 *
 * Both are what the compiler found. Nothing else decides whether an override
 * keeps its message's contract.
 *
 * Public interface: OVERRIDE_LIST_SCHEMA_VERSION, OverrideList,
 *   OverrideReport, OverrideProblem, SourcePlace, ContractVerdict,
 *   ComposeOverride, ComposeOverrideText, OverrideWritten, isOverrideList,
 *   isComposeOverride.
 * Owner context: @sharpee/ide-protocol — devkit's `overrides.ts` and
 *   `compose.ts` import these types directly (DEVARCH 8b).
 */
import type { Span } from '@sharpee/chord';

/** Version of the `sharpee overrides --json` payload shape. Bump on any breaking change. */
export const OVERRIDE_LIST_SCHEMA_VERSION = 1 as const;

/** Whether an override keeps its message's contract. */
export type ContractVerdict = 'kept' | 'broken';

/** A place in a source file; lines and columns count from 1. */
export interface SourcePlace {
  line: number;
  column: number;
}

/** One thing wrong with an override, and where. */
export interface OverrideProblem {
  /** What is wrong, as a word a program can act on (`unknown-variable`). */
  code: string;
  /** The variable it is about, when it is about one. */
  variable?: string;
  start: SourcePlace;
  /** The place just past the last character. */
  end: SourcePlace;
  /** What could be written instead. */
  offer?: string;
  /** The compiler's own words. */
  message: string;
}

/** One override of a message, and whether it keeps the message's contract. */
export interface OverrideReport {
  /** The message's name, as the story writes it. */
  name: string;
  locale: string;
  /** The file it is written in, as a path from where the command was run. */
  file: string;
  line: number;
  contract: ContractVerdict;
  /** What stops the story compiling. */
  breaks: OverrideProblem[];
  /** What does not. */
  warnings: OverrideProblem[];
}

/** The `sharpee overrides --json` payload. */
export interface OverrideList {
  schemaVersion: typeof OVERRIDE_LIST_SCHEMA_VERSION;
  /** `broken` when any override is. */
  contract: ContractVerdict;
  /** In source order. */
  overrides: OverrideReport[];
}

/** One text of an override, and where it is written. */
export interface ComposeOverrideText {
  text: string;
  span: Span;
}

/** How an override is written: its own `override message` block, or a line of an `override messages` block. */
export type OverrideWritten = 'block' | 'entry';

/** One override as compose reports it: the report, and what an editor needs to change it. */
export interface ComposeOverride extends OverrideReport {
  written: OverrideWritten;
  /** The strategy word of an override with several texts, or null. */
  strategy: string | null;
  /** True when its braces print as typed. */
  verbatim: boolean;
  /** True when a `while` says when it applies. */
  conditional: boolean;
  /** Its texts, in the order written. */
  texts: ComposeOverrideText[];
  /** The whole block, or the whole line. */
  span: Span;
}

function isObject(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null;
}

const isPlace = (value: unknown): boolean => isObject(value) && typeof value.line === 'number' && typeof value.column === 'number';
const isVerdict = (value: unknown): boolean => value === 'kept' || value === 'broken';

function isProblem(value: unknown): boolean {
  return (
    isObject(value) && typeof value.code === 'string' && typeof value.message === 'string' && isPlace(value.start) && isPlace(value.end) &&
    (value.variable === undefined || typeof value.variable === 'string') &&
    (value.offer === undefined || typeof value.offer === 'string')
  );
}

function isReport(value: unknown): value is OverrideReport {
  return (
    isObject(value) &&
    [value.name, value.locale, value.file].every((field) => typeof field === 'string') &&
    typeof value.line === 'number' &&
    isVerdict(value.contract) &&
    Array.isArray(value.breaks) && value.breaks.every(isProblem) &&
    Array.isArray(value.warnings) && value.warnings.every(isProblem)
  );
}

/**
 * Structural guard for a decoded override list.
 *
 * @param value any parsed JSON
 * @returns true when `value` is an `OverrideList` at the current schema version
 */
export function isOverrideList(value: unknown): value is OverrideList {
  return (
    isObject(value) && value.schemaVersion === OVERRIDE_LIST_SCHEMA_VERSION && isVerdict(value.contract) &&
    Array.isArray(value.overrides) && value.overrides.every(isReport)
  );
}

/**
 * Structural guard for one of compose's overrides.
 *
 * @param value any parsed JSON
 * @returns true when `value` is a `ComposeOverride`
 */
export function isComposeOverride(value: unknown): value is ComposeOverride {
  if (!isReport(value)) return false;
  const { written, strategy, verbatim, conditional, texts, span } = value as Partial<ComposeOverride>;
  return (
    (written === 'block' || written === 'entry') &&
    (strategy === null || typeof strategy === 'string') &&
    typeof verbatim === 'boolean' && typeof conditional === 'boolean' &&
    isPlace(span) &&
    Array.isArray(texts) && texts.every((text) => isObject(text) && typeof text.text === 'string' && isPlace(text.span))
  );
}
