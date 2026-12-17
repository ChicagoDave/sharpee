/**
 * ac3-cloak-sweep.test.ts — ADR-210 AC-3 final sweep (Phase 6): all six
 * load-time-gate diagnostic classes fire with correct `.story` line numbers
 * against the REAL cloak.story text (one surgical mutation per class), not
 * just the Phase 3 synthetic negatives in fixtures/gates/.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { compile } from '../src';

const CLOAK = readFileSync(join(__dirname, 'fixtures', 'cloak.story'), 'utf8');

/** Compile a mutated cloak.story and return its error diagnostics. */
function errorsOf(source: string) {
  return compile(source).diagnostics.filter((d) => d.severity === 'error');
}

describe('AC-3 sweep: gates fire on cloak.story-shaped sources', () => {
  it('missing phrase key (blocked exit)', () => {
    // Line 13: `north is blocked: cant-leave` → an undeclared key.
    const errors = errorsOf(CLOAK.replace('north is blocked: cant-leave', 'north is blocked: cant-flee'));
    expect(errors).toHaveLength(1);
    expect(errors[0].code).toBe('analysis.missing-phrase');
    expect(errors[0].span.line).toBe(15);
  });

  it('unknown predicate value, with suggestion (named condition)', () => {
    // Line 6: `... location is dark` → a misspelled trait predicate in the
    // in-darkness condition. (A misspelled select-on branch classifies as
    // undeclared-state — that class is covered below.)
    const errors = errorsOf(CLOAK.replace("the player's location is dark", "the player's location is darkk"));
    expect(errors).toHaveLength(1);
    expect(errors[0].code).toBe('analysis.unknown-value');
    expect(errors[0].span.line).toBe(9);
    expect(errors[0].message).toContain('did you mean `dark`?');
  });

  it('undeclared state in change', () => {
    // Line 37: `change the message to trampled` (bar after-clause, first
    // time block) → a state not in `states:`.
    const errors = errorsOf(CLOAK.replace('change the message to trampled', 'change the message to smashed'));
    expect(errors).toHaveLength(1);
    expect(errors[0].code).toBe('analysis.undeclared-state');
    expect(errors[0].span.line).toBe(37);
    expect(errors[0].message).toContain('smashed');
  });

  it('ambiguous reference, with rename suggestion', () => {
    // Line 44: the player `wears the cloak` while a second entity also
    // carries the `cloak` alias — alias match is no longer unique.
    const mutated =
      CLOAK.replace('wears the velvet cloak', 'wears the cloak') +
      '\ncreate the opera cloak aka cloak\n  a thing, singular, wearable\n\n  A spare cloak.\n';
    const errors = errorsOf(mutated);
    expect(errors).toHaveLength(1);
    expect(errors[0].code).toBe('analysis.ambiguous-reference');
    expect(errors[0].span.line).toBe(46);
    expect(errors[0].message).toContain('velvet cloak');
    expect(errors[0].message).toContain('opera cloak');
  });

  it('refusal inside a select arm (phase-order rule, on-block)', () => {
    // The trampled arm mutates first (`change`), then refuses — the refuse
    // lands on line 76 of the mutated copy. ADR-289 D3 reclassified this:
    // the refusal is inside a `select` arm, so it is dead by position
    // regardless of what any arm mutated, and arm one's `change` is never
    // what gets blamed. The straight-line after-mutation shape keeps
    // `analysis.refusal-after-mutation` — see analyzer.test.ts's
    // `gates/refusal-after-mutation.story`.
    const mutated = CLOAK.replace(
      '        phrase message-trampled',
      '        change the message to obliterated\n        refuse message-trampled',
    );
    const errors = errorsOf(mutated);
    expect(errors).toHaveLength(1);
    expect(errors[0].code).toBe('analysis.refusal-misplaced');
    expect(errors[0].message).toContain('select');
    expect(errors[0].span.line).toBe(76); // +1 since the hook's `holds 1` line (ADR-369 D2); -6 for the aka lines ADR-410 moved onto their heads
  });

  it('unbound marker in a phrase', () => {
    // The trampled message's literal text becomes a marker naming no declared
    // phrase (Cloak's `{garbled}` hatch became that literal text, ADR-361 D5).
    const errors = errorsOf(CLOAK.replace('Y.u h..e w.n', '{garbeld}'));
    expect(errors).toHaveLength(1);
    expect(errors[0].code).toBe('analysis.unbound-marker');
    // 94: the define-verb → extend-action migration (ADR-270 D7) added two
    // lines above this site in the cloak-shaped source.
    // 95, not 94: a marker's error sits on the marker's own line (ADR-415 D2).
    expect(errors[0].span.line).toBe(95); // +1 since the hook's `holds 1` line (ADR-369 D2); -6 for the aka lines ADR-410 moved onto their heads
  });
});
