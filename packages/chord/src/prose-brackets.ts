/**
 * prose-brackets.ts — where a story's prose is, for the bracket check.
 *
 * Purpose: a bracket in Chord prose (`[em:word]`) must carry a platform name
 * or one the story registered in its `define browser classes` block; any
 * other is a compile error on its line. The parser cannot decide that — the
 * block may come later in the file, or in an imported fragment — so it
 * records each run of prose with the place of every line, and the analyzer
 * reads the runs once the story's list is known.
 *
 * A run is one paragraph of prose as the loader will see it: its lines
 * joined by single spaces. Brackets are read on the joined text, by the one
 * bracket reader the engine uses, so the compiler and a running game cannot
 * disagree about what a bracket is.
 *
 * Public interface: ProseLine, ProseRun, proseLine(), recordProseRuns(),
 * proseRunsOf(), unregisteredBrackets().
 * Owner context: @sharpee/chord (language frontend; browser-safe).
 */

import { readBrackets } from '@sharpee/text-blocks';
import type { Span } from './span.js';

/** One source line's share of a run of prose. */
export interface ProseLine {
  /** The line's prose, trimmed, exactly as it is joined into the paragraph. */
  text: string;
  /** Where that text sits in the source (one line). Stamped with a fragment's file at splice. */
  span: Span;
}

/** One paragraph of prose: the lines the loader joins with single spaces. */
export interface ProseRun {
  lines: ProseLine[];
}

/** A bracket in a run whose name is neither a platform name nor a registered one. */
export interface UnregisteredProseBracket {
  /** The name as written between `[` and `:`. */
  name: string;
  /** The whole bracket as written. */
  source: string;
  /** Where the bracket starts, on its own source line. */
  span: Span;
}

/**
 * The runs of each parsed file, kept BESIDE its AST and not in it: the AST
 * is the faithful tree of the source, and the runs are an index into it that
 * only the bracket check reads. Keyed by the file's root node, so the record
 * lives exactly as long as the AST it describes.
 */
const RUNS_BY_FILE = new WeakMap<object, ProseRun[]>();

/**
 * Record the prose runs of a parsed file. The parser calls this once, with
 * the root node it is about to return.
 *
 * @param file the file's root AST node
 * @param runs every paragraph of prose the parser met, in source order
 */
export function recordProseRuns(file: object, runs: ProseRun[]): void {
  RUNS_BY_FILE.set(file, runs);
}

/**
 * The prose runs recorded for a parsed file.
 *
 * @param file the file's root AST node
 * @returns its runs (the live list: the import splice adds a fragment's
 *   runs to the main file's); an empty, unrecorded list for a root the
 *   parser did not build
 */
export function proseRunsOf(file: object): ProseRun[] {
  return RUNS_BY_FILE.get(file) ?? [];
}

/**
 * The prose line for `text` found at the end of a source line.
 *
 * @param raw the untrimmed source line
 * @param lineNo its 1-based line number
 * @param text the prose taken from it (the whole trimmed line, or the part after a `key:`)
 * @returns the line with its place; the text's last occurrence in `raw` is taken, since prose ends the line
 */
export function proseLine(raw: string, lineNo: number, text: string): ProseLine {
  const at = Math.max(0, raw.lastIndexOf(text));
  return { text, span: { line: lineNo, column: at + 1, endLine: lineNo, endColumn: at + 1 + text.length } };
}

/**
 * Read one run's brackets with the story's registered names.
 *
 * @param run the paragraph of prose
 * @param registered the story's own class names (the platform's are always in force)
 * @returns each bracket whose name is in neither list, with the place it starts
 */
export function unregisteredBrackets(run: ProseRun, registered: ReadonlySet<string>): UnregisteredProseBracket[] {
  // The joined paragraph, and where each line starts in it.
  const starts: number[] = [];
  let text = '';
  run.lines.forEach((line, i) => {
    if (i > 0) text += ' ';
    starts.push(text.length);
    text += line.text;
  });

  const found: UnregisteredProseBracket[] = [];
  readBrackets(text, {
    registered,
    onUnregistered: (bracket) => {
      let i = starts.length - 1;
      while (i > 0 && starts[i] > bracket.index) i--;
      const line = run.lines[i];
      const offset = bracket.index - starts[i];
      // A bracket may run on to the next source line; the span stops at the
      // end of the line it starts on.
      const length = Math.max(1, Math.min(bracket.source.length, line.text.length - offset));
      found.push({
        name: bracket.name,
        source: bracket.source,
        span: {
          ...(line.span.file !== undefined ? { file: line.span.file } : {}),
          line: line.span.line,
          column: line.span.column + offset,
          endLine: line.span.line,
          endColumn: line.span.column + offset + length,
        },
      });
    },
  });
  return found;
}
