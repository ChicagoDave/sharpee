/**
 * lens-fix.test.ts — lensFindingFixOf (ADR-409 D7.4): a singular-plural
 * finding's suggestion placed in the story's source as the card's edit, read
 * from chord's own parse, so the edit lands on the declaration, after the aka
 * words on the block's `create` line, or after the name of a head with none
 * (ADR-410 D8), and a finding whose place is not found carries no edit.
 * Each applied edit is recompiled, and the compiler reads what it wrote.
 *
 * Owner context: @sharpee/devkit test suite.
 */
import { describe, expect, it } from 'vitest';
import type { ExaminableFinding } from '@sharpee/ide-protocol';
import { compile } from '@sharpee/chord';
import { lensFindingFixOf } from './lens-fix.js';

const SOURCE = [
  'story',
  '  title: Fix',
  '  authors:',
  '    Test Story',
  '  id: fix',
  '  story-version: 0.0.1',
  '',
  'create the Pantry',
  '  a room',
  '',
  '  Shelves.',
  '',
  'create the mouse',
  '  a thing, singular',
  '  in the Pantry',
  '',
  '  A mouse.',
  '',
  'create the onions aka bulbs, bunches',
  '  a thing, scenery, plural',
  '  in the Pantry',
  '',
  '  Strung onions.',
  '',
  'create the staffs',
  '  a thing, plural',
  '  in the Pantry',
  '',
  'create Wren',
  '  a person',
  '  playable',
  '  starts in the Pantry',
  '',
  'before the game starts',
  '  change the player to Wren',
  'end before',
  '',
].join('\n');

const compiled = compile(SOURCE);
const ir = compiled.ir!;
const read = (file: string | undefined) => (file === undefined ? SOURCE : null);
const finding = (extra: Partial<ExaminableFinding>): ExaminableFinding => ({
  phrase: 'x', kind: 'singular-plural', detail: 'Validation failed: ENTITY_NOT_FOUND', thing: true, sources: [], rooms: [], ...extra,
});

/** The source with the fix's one edit applied. */
function applied(edit: { span: { line: number; column: number; endLine: number; endColumn: number }; text: string }): string {
  const lines = SOURCE.split('\n');
  const offset = (line: number, column: number) => lines.slice(0, line - 1).reduce((sum, text) => sum + text.length + 1, 0) + column - 1;
  return SOURCE.slice(0, offset(edit.span.line, edit.span.column)) + edit.text + SOURCE.slice(offset(edit.span.endLine, edit.span.endColumn));
}

describe('lensFindingFixOf', () => {
  it('compiles the fixture', () => {
    expect(compiled.diagnostics.filter((diagnostic) => diagnostic.severity === 'error')).toEqual([]);
  });

  it('replaces the bare declaration with the suggestion, labelled in the lens\'s words', () => {
    const fix = lensFindingFixOf(finding({ phrase: 'mice', targetId: 'mouse', suggestion: { where: 'declaration', text: 'singular of mice' } }), ir, read);
    expect(fix).toEqual({ label: 'Write `singular of mice`', edits: [{ span: { line: 14, column: 12, endLine: 14, endColumn: 20 }, text: 'singular of mice' }] });
    expect(applied(fix!.edits[0]).split('\n')[13]).toBe('  a thing, singular of mice');
    expect(compile(applied(fix!.edits[0])).diagnostics.filter((diagnostic) => diagnostic.severity === 'error')).toEqual([]);
  });

  it('appends the word to the aka words on the block\'s create line', () => {
    const fix = lensFindingFixOf(finding({ phrase: 'bunch', targetId: 'onions', suggestion: { where: 'aka', text: 'bunch' } }), ir, read);
    expect(fix).toEqual({ label: 'Add `bunch` to aka', edits: [{ span: { line: 19, column: 37, endLine: 19, endColumn: 37 }, text: ', bunch' }] });
    const fixed = applied(fix!.edits[0]);
    expect(fixed.split('\n')[18]).toBe('create the onions aka bulbs, bunches, bunch');
    expect(compile(fixed).diagnostics.filter((diagnostic) => diagnostic.severity === 'error')).toEqual([]);
    expect(compile(fixed).ir!.entities.find((entity) => entity.id === 'onions')!.aka).toEqual(['bulbs', 'bunches', 'bunch']);
  });

  it('writes `aka <word>` after the name on a create line with no aka words', () => {
    const fix = lensFindingFixOf(finding({ phrase: 'staves', targetId: 'staffs', suggestion: { where: 'aka', text: 'staves' } }), ir, read);
    expect(fix?.edits).toEqual([{ span: { line: 25, column: 18, endLine: 25, endColumn: 18 }, text: ' aka staves' }]);
    const fixed = applied(fix!.edits[0]);
    expect(fixed.split('\n').slice(24, 26)).toEqual(['create the staffs aka staves', '  a thing, plural']);
    expect(compile(fixed).diagnostics.filter((diagnostic) => diagnostic.severity === 'error')).toEqual([]);
    expect(compile(fixed).ir!.entities.find((entity) => entity.id === 'staffs')!.aka).toEqual(['staves']);
  });

  it('has no edit for a finding with no suggestion, a target the IR does not declare, or a file it cannot read', () => {
    expect(lensFindingFixOf(finding({ targetId: 'mouse' }), ir, read)).toBeUndefined();
    expect(lensFindingFixOf(finding({ targetId: 'ghost', suggestion: { where: 'aka', text: 'ghosts' } }), ir, read)).toBeUndefined();
    expect(lensFindingFixOf(finding({ targetId: 'mouse', suggestion: { where: 'aka', text: 'mice' } }), ir, () => null)).toBeUndefined();
  });

  it('replaces a declaration that carries a written of form whole, of form included', () => {
    const written = SOURCE.replace('  a thing, singular\n', '  a thing, singular of mouses\n');
    const writtenIr = compile(written).ir!;
    const fix = lensFindingFixOf(finding({ targetId: 'mouse', suggestion: { where: 'declaration', text: 'singular of mice' } }), writtenIr, () => written);
    expect(fix?.edits).toEqual([{ span: { line: 14, column: 12, endLine: 14, endColumn: 30 }, text: 'singular of mice' }]);
  });
});
