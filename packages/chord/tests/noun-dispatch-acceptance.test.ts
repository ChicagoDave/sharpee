/**
 * noun-dispatch-acceptance.test.ts — the whole decision set, read as one
 * behaviour: a story that decides its responses in the action body by which
 * thing the player named is refused, form by form, and the same story with
 * each response on its owner compiles clean.
 *
 * `gates/noun-dispatch.story` carries each refused form once: an undeclared
 * sort after `is a`, `is a` before a trait adjective, a slot identity test as
 * a clause's `while` (in both polarities), as a statement's `when` and as a
 * `select on`, a refusal after a mutation, a
 * story action that repeats a standard pattern, a flag thing that only holds
 * a state. A thing's own `on` clause on a story action and a bare head on one
 * stand there too, and are answers now (ADR-423 changes 7 and 10).
 * `owner-dispatch.story` is the rewrite, using the two forms a story
 * action runs (a thing's `after` clause, a trait's `on` clause); its
 * run-time behaviour is pinned in story-loader's owner-dispatch-runtime.test.ts.
 *
 * References:
 * - ADR-394 — responses belong to their owners (D2, D3, D4, D5, D6, D7, D9).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { compile } from '../src';

const fixture = (...parts: string[]) => readFileSync(join(__dirname, 'fixtures', ...parts), 'utf8');

describe('a noun-dispatch story is refused form by form', () => {
  const result = compile(fixture('gates', 'noun-dispatch.story'));
  const reported = result.diagnostics
    .slice()
    .sort((a, b) => a.span.line - b.span.line)
    .map((d) => `${d.span.line} ${d.severity} ${d.code}`);

  it('reports exactly one diagnostic per refused form, in source order', () => {
    expect(result.ok).toBe(false);
    expect(reported).toEqual([
      '8 warning analysis.flag-entity',
      '80 error analysis.unknown-classifier',
      '83 error analysis.unknown-classifier',
      '86 error analysis.slot-identity-test',
      '93 error analysis.slot-identity-test',
      '94 error analysis.slot-identity-test',
      '112 error analysis.slot-identity-test',
      '115 error analysis.slot-identity-test',
      '118 error analysis.refusal-after-mutation',
      '120 error analysis.repeats-standard-grammar',
    ]);
  });

  it('the slot identity fix-it names the forms the rewrite uses, which load and run', () => {
    const identity = result.diagnostics.find((d) => d.code === 'analysis.slot-identity-test')!;
    expect(identity.message).toContain('in `create the glass eye`, write `after the player appraising` to react once the action succeeds, or give the glass eye a trait whose `on the player appraising` clause');
  });

  it('names the trait-adjective fix and the undeclared sort apart', () => {
    const classifiers = result.diagnostics.filter((d) => d.code === 'analysis.unknown-classifier').map((d) => d.message);
    expect(classifiers.some((m) => m.startsWith('`is a scenery`: `scenery` is something a thing is'))).toBe(true);
    expect(classifiers.some((m) => m.startsWith('`a treasure`: `treasure` is not a kind'))).toBe(true);
  });
});

describe('the owner-dispatch rewrite compiles clean', () => {
  it('has only the warning for the pawnbroker, created with `the`', () => {
    const result = compile(fixture('owner-dispatch.story'));
    expect(result.diagnostics.map((d) => `${d.span.line} ${d.code}`)).toEqual(['25 analysis.person-created-with-the']);
    expect(result.ok).toBe(true);
  });
});
