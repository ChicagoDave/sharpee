/**
 * lens-fix.ts — place a singular-plural finding's suggestion in the story's
 * source as the Testing tab card's edit (ADR-409 D7.4).
 *
 * The lens names what to write (`singular of mice`, or `pricket` added to
 * aka) and carries no span (ADR-408 D4). The test command is the consumer
 * that resolves spans (ADR-333 D2), so it places the suggestion here, in the
 * shape of a compose fix (`ComposeFix`, ADR-409 D7.2): a host applies the
 * card's edit exactly as it applies a diagnostic's fix, and works nothing out.
 *
 * Where each edit goes is read from chord's own parse of the answering
 * thing's file, never by matching text:
 *   - `declaration`: the `singular` or `plural` composition, with any
 *     `of <form>` it carries, is replaced by the suggestion;
 *   - `aka`: the suggestion is appended to the aka words on the block's
 *     `create` line, or, on a head with none, written there as `aka <word>`
 *     (ADR-410 D1, D8).
 * A finding whose thing, file or place is not found has no edit: the card
 * shows the words and offers nothing it could not apply.
 *
 * Public interface: lensFindingFixOf(finding, ir, read) → ComposeFix | undefined.
 * Owner context: @sharpee/devkit — the lens tier of `sharpee test`.
 */
import type { CompositionItem, CreateDecl, Span, StoryIR } from '@sharpee/chord';
import type { ComposeFix, ExaminableFinding } from '@sharpee/ide-protocol';
import type { SourceReader } from '@sharpee/world-index';

/** The edit for a suggestion, before the label: a span in the thing's file and the text it becomes. */
type PlacedEdit = { span: Span; text: string };

/**
 * A singular-plural finding's card edit.
 *
 * @param finding the lens document's finding
 * @param ir the IR the lens ran on, which names the answering thing's declaration span
 * @param read the story's source reader
 * @returns the edit, labelled with the lens's own words; undefined for a
 *   finding with no suggestion, or one whose place in the source is not found
 */
export function lensFindingFixOf(finding: ExaminableFinding, ir: StoryIR, read: SourceReader): ComposeFix | undefined {
  const suggestion = finding.suggestion;
  if (suggestion === undefined || finding.targetId === undefined) return undefined;
  const entity = ir.entities.find((candidate) => candidate.id === finding.targetId);
  if (entity === undefined) return undefined;
  const file = entity.span.file;
  const text = read(file);
  if (text === null) return undefined;

  const chord = require('@sharpee/chord') as typeof import('@sharpee/chord');
  const decl = chord
    .parse(text)
    .ast.declarations.find((candidate): candidate is CreateDecl => candidate.kind === 'create' && candidate.span.line === entity.span.line);
  if (decl === undefined) return undefined;

  const placed = suggestion.where === 'declaration' ? declarationEdit(decl, suggestion.text) : akaEdit(decl, text, suggestion.text, chord);
  if (placed === undefined) return undefined;
  const { singularPluralFixLabel } = require('@sharpee/branch-tester') as typeof import('@sharpee/branch-tester');
  const span = file === undefined ? placed.span : { ...placed.span, file };
  return { label: singularPluralFixLabel(suggestion), edits: [{ span, text: placed.text }] };
}

/** The block's `singular` or `plural` composition (its span covers any `of <form>`), rewritten as the suggestion. */
function declarationEdit(decl: CreateDecl, text: string): PlacedEdit | undefined {
  const declaration = decl.compositions.find(isNumberDeclaration);
  return declaration === undefined ? undefined : { span: declaration.span, text };
}

function isNumberDeclaration(composition: CompositionItem): boolean {
  if (composition.article || composition.words.length !== 1) return false;
  const word = composition.words[0].toLowerCase();
  return word === 'singular' || word === 'plural';
}

/**
 * The suggestion added to the block's aka words, which are part of its
 * `create` line (ADR-410 D1): appended after the last one as `, <word>`, or,
 * on a head with none, written after the name as ` aka <word>`.
 */
function akaEdit(decl: CreateDecl, text: string, word: string, chord: typeof import('@sharpee/chord')): PlacedEdit | undefined {
  const lines = chord.lex(text, new chord.DiagnosticBag());
  const head = lines.find((line) => line.lineNo === decl.span.line);
  const headEnd = head?.tokens[head.tokens.length - 1]?.span;
  if (head === undefined || headEnd === undefined) return undefined;
  const hasAka = head.tokens.some((token) => token.kind === 'word' && token.text === 'aka');
  return { span: atEndOf(headEnd), text: hasAka ? `, ${word}` : ` aka ${word}` };
}

/** A zero-width span just past `span`'s last character: an insertion point. */
function atEndOf(span: Span): Span {
  return { line: span.endLine, column: span.endColumn, endLine: span.endLine, endColumn: span.endColumn };
}
