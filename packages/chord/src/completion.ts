/**
 * completion.ts — what may be written at a caret (ADR-415 D8; the first part
 * of the entry point ADR-358 D4 describes).
 *
 * Purpose: answer, for a caret in a story's text, whether a phrase name may
 * stand there, and if so with the story's phrase names. It is asked as the
 * author types, so the text need not compile: the line under the caret may
 * be unfinished and the rest of the story may have errors.
 *
 * How it decides. It keeps no list of the places a phrase name goes. It
 * writes a made-up name at the caret, over whatever part of a word is
 * already there, compiles the story, and looks in the compiler's own record
 * of phrase uses (ADR-415 D1) for that name at that place. The compiler
 * recorded it or it did not, so the answer is the grammar's by construction,
 * and a place the language gains later is found with no change here. Inside
 * an open `{` in a description the made-up name is closed with `}` first,
 * and it is declared as a phrase at the end of the story's text, because a
 * marker is a phrase's only when the name is one (ADR-415 D11).
 *
 * What follows from deciding this way. It says yes only where the compiler
 * gets as far as checking the name, so a line whose own subject does not
 * resolve yet (`kill the playr `), or a description of a thing declared
 * twice, is quiet until that is put right. And where the parser reads the
 * first word after `refuse` or a colon as a phrase name and drops the words
 * after it without an error, it says yes on that word; that is the parser's
 * leniency, recorded on issue 964, and it closes here when it closes there.
 *
 * Nothing is kept between calls. A story with imported files is given whole:
 * the story file's text, each imported file's text, and which of them the
 * caret is in (David, 2026-12-18: D-27).
 *
 * Not here yet: anything but a phrase name, and ADR-358's help keys and
 * balloon, which wait for its help catalog (David, 2026-12-18: D-25).
 *
 * Public interface: `complete`, `CompletionRequest`, `CompletionAnswer`,
 * `CompletionEntry`, `CompletionReplace`.
 * Owner context: @sharpee/chord. Browser-safe: no filesystem, no Node API.
 */

import { compile } from './index.js';
import type { IRPhrase, StoryIR } from './ir.js';

/** A caret in a story's text. Lines and columns count from 1, as the lexer's spans do. */
export interface CompletionRequest {
  /** The story file's whole text, as the editor holds it. */
  story: string;
  /**
   * Each imported file's whole text, as the editor holds it, under the name
   * the compiler asks for it by: the import's path with `.chord` on the end
   * (`"stockroom/ledger.chord"`), the same from every file.
   */
  imports?: Readonly<Record<string, string>>;
  /** The file the caret is in: absent for the story file, otherwise a key of `imports`. */
  file?: string;
  /** The caret's line. */
  line: number;
  /** The column of the character the caret stands before; one past the line's end when it is at the end. */
  column: number;
}

/** The characters on the caret's line that a picked entry replaces. */
export interface CompletionReplace {
  line: number;
  /** The first column replaced. */
  column: number;
  /** The column after the last one replaced; equal to `column` on an empty spot. */
  endColumn: number;
}

/** One thing that may be written at the caret. */
export interface CompletionEntry {
  /** The text a pick writes; never empty. After an open `{` it is the name and the `}` that closes it. */
  insert: string;
  /** How the entry reads in the list. */
  label: string;
  /** A second, quieter column beside the label: for a phrase, its first text. Absent when it has none. */
  detail?: string;
  /** What follows a pick. A phrase name is followed by nothing; ADR-358's build adds the other kinds. */
  then: { kind: 'none' };
}

/** What may be written at a caret. */
export interface CompletionAnswer {
  /**
   * True where nothing may be offered. Until more than phrase names is
   * offered, that is every caret where a phrase name may not stand:
   * description prose outside an open `{`, a comment, a string, and any
   * other place on a line.
   */
  quiet: boolean;
  /** Present exactly when something may stand at the caret, a story with no phrases yet included. */
  replace?: CompletionReplace;
  /** The story's phrase names, in alphabetical order; empty when quiet, and when the story has none. */
  entries: CompletionEntry[];
}

/**
 * The characters the lexer reads as part of one word (`WORD_RE`, lexer.ts).
 * A second copy cannot offer a wrong place: if this run is not the whole
 * word the compiler reads, the name it records is not the made-up one, and
 * the answer is quiet.
 */
const WORD_CHAR = /[A-Za-z0-9À-ɏ'_-]/;

const QUIET: CompletionAnswer = Object.freeze({ quiet: true, entries: [] }) as CompletionAnswer;

/**
 * Say what may be written at a caret.
 *
 * @param request the story's texts and the caret
 * @returns the phrase names when a phrase name may stand at the caret, with
 *   the characters a pick replaces; a quiet answer otherwise
 * @throws RangeError when `file` is not a key of `imports`, `line` is not a line of that file's text, or `column` is not a whole number
 */
export function complete(request: CompletionRequest): CompletionAnswer {
  const imports = request.imports ?? {};
  // Its own key, not one every object has: `"constructor"` is not an imported file.
  if (request.file !== undefined && !Object.prototype.hasOwnProperty.call(imports, request.file)) {
    throw new RangeError(`complete: the caret is in "${request.file}", which is not among the imports given`);
  }
  const text = request.file === undefined ? request.story : imports[request.file];
  const line = lineAt(text, request.line);
  if (line === null) {
    throw new RangeError(`complete: line ${request.line} is not in ${request.file ?? 'the story file'}`);
  }
  if (!Number.isInteger(request.column)) {
    throw new RangeError(`complete: column ${request.column} is not a whole number`);
  }

  // The part of a word the caret is in or beside is what a pick replaces.
  const caret = Math.min(Math.max(request.column, 1), line.raw.length + 1) - 1;
  let from = caret;
  while (from > 0 && WORD_CHAR.test(line.raw[from - 1])) from--;
  let to = caret;
  while (to < line.raw.length && WORD_CHAR.test(line.raw[to])) to++;

  const texts = [request.story, ...Object.values(request.imports ?? {})];
  const probe = madeUpName(texts);
  // An open `{` is closed, so the compiler reads a marker and not the rest of the line.
  const closes = from > 0 && line.raw[from - 1] === '{' && line.raw[to] !== '}';
  const probed = text.slice(0, line.start + from) + probe + (closes ? '}' : '') + text.slice(line.start + to);

  const story = request.file === undefined ? probed : request.story;
  const declared = `${story}${story.endsWith('\n') ? '' : '\n'}\ndefine phrase ${probe}\n  ${probe}\nend phrase\n`;
  const given = request.file === undefined ? imports : { ...imports, [request.file]: probed };
  const { ir } = compile(declared, {
    importResolver: (path) => (Object.prototype.hasOwnProperty.call(given, path) ? given[path] : null),
  });

  // The made-up name is written in one place in one file, so a use of it at
  // the caret's line and column is the caret's, in whichever file that is.
  const stands = ir.phrases.uses.some(
    (use) => use.name === probe && use.span.line === request.line && use.span.column === from + 1,
  );
  if (!stands) return QUIET;

  return {
    quiet: false,
    replace: { line: request.line, column: from + 1, endColumn: to + 1 },
    // After an open `{`, a pick writes the `}` the marker needs as well.
    entries: phraseEntries(ir, probe, closes ? '}' : ''),
  };
}

/** One line of a text: where it starts in the text, and its characters without the line end. */
function lineAt(text: string, lineNo: number): { start: number; raw: string } | null {
  if (!Number.isInteger(lineNo) || lineNo < 1) return null;
  // The lexer's rule for where a line ends (lexer.ts): `\r\n`, `\n`, or a `\r` alone.
  const ends = /\r\n|\n|\r/g;
  let start = 0;
  for (let n = 1; ; n++) {
    const end = ends.exec(text);
    if (n === lineNo) return { start, raw: text.slice(start, end ? end.index : text.length) };
    if (!end) return null;
    start = end.index + end[0].length;
  }
}

/** A phrase name that none of the texts holds, so every use the compiler records under it is the caret's. */
function madeUpName(texts: readonly string[]): string {
  for (let n = 0; ; n++) {
    const name = n === 0 ? 'caret-probe' : `caret-probe-${n}`;
    if (!texts.some((text) => text.includes(name))) return name;
  }
}

/**
 * The names an author may write where a phrase name stands: every phrase the
 * author named in the default locale's table, and every phrasebook entry,
 * each once, without the made-up one. `after` is written after the name by
 * a pick: the `}` of a marker the author has opened and not closed.
 */
function phraseEntries(ir: StoryIR, probe: string, after: string): CompletionEntry[] {
  const details = new Map<string, string | undefined>();
  const note = (name: string, phrase: IRPhrase, storyWide: boolean): void => {
    if (name === probe) return;
    const text = phrase.variants[0]?.text;
    // A story-wide phrase's text is shown over a thing's own text under the same name.
    if (!details.has(name) || (storyWide && text !== undefined)) details.set(name, text);
  };

  const table = ir.phrases.locales[ir.phrases.defaultLocale] ?? {};
  for (const [key, phrase] of Object.entries(table)) {
    if (phrase.name !== undefined) note(phrase.name, phrase, key === phrase.name);
  }
  for (const book of ir.phrasebooks ?? []) {
    for (const [key, phrase] of Object.entries(book.entries ?? {})) note(key, phrase, false);
  }

  return [...details.keys()]
    .sort((a, b) => (a < b ? -1 : a > b ? 1 : 0))
    .map((name) => {
      const detail = details.get(name);
      return { insert: name + after, label: name, ...(detail ? { detail } : {}), then: { kind: 'none' as const } };
    });
}
