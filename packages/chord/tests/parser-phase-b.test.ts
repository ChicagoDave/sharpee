/**
 * parser-phase-b.test.ts — Phase B grammar under the ownership package:
 * define trait/action, trait states, role binding, sequences (wall-clock and
 * becomes-anchored steps), owner-attached scores, must/refuse-when, the
 * statement `when` suffix, conditional blocked exits, dotted phrase
 * keys, inline-prose phrase sugar.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { parse } from '../src';
import type {
  CreateDecl,
  DefineAction,
  DefineSequence,
  DefineTrait,
  PhraseStmt,
} from '../src';

const fixture = (name: string) => readFileSync(join(__dirname, 'fixtures', name), 'utf8');

function parsedClean(name: string) {
  const result = parse(fixture(name));
  const errors = result.diagnostics.filter((d) => d.severity === 'error');
  expect(errors, `${name} errors: ${errors.map((e) => `${e.span.line} ${e.code} ${e.message}`).join(' | ')}`).toEqual([]);
  return result.ast;
}

describe('zoo-actions.story (design.md §3.4 + ownership package)', () => {
  const ast = parsedClean('zoo-actions.story');
  const decls = ast.declarations;

  it('parses define action with grammar, constraint, default responses, phrases', () => {
    const petting = decls.find((d): d is DefineAction => d.kind === 'define-action' && d.name === 'petting')!;
    expect(petting.patterns).toHaveLength(2);
    expect(petting.patterns[0].parts).toMatchObject([
      { kind: 'word', word: 'pet' },
      { kind: 'slot', word: 'animal' },
    ]);
    expect(petting.constraints).toMatchObject([{ slot: 'animal', requirement: 'reachable' }]);
    expect(petting.defaultResponses).toMatchObject([
      { case: 'nothing-named', phrase: { key: 'pet-what' }, inlineText: null },
      { case: 'no-answer', phrase: { key: 'cant-pet' }, inlineText: null },
    ]);
    expect(petting.phrases?.entries.map((e) => e.key)).toEqual(['pet-what', 'cant-pet']);
  });

  it('parses define trait with one-of data, phrases, and an actor-headed clause', () => {
    const pettable = decls.find((d): d is DefineTrait => d.kind === 'define-trait' && d.name === 'pettable')!;
    expect(pettable.data).toMatchObject([
      { name: ['kind'], type: 'one-of', oneOf: ['goats', 'rabbits', 'parrot', 'snake'], optional: false },
    ]);
    expect(pettable.phrases?.entries).toHaveLength(4);
    const petting = { clauseKind: 'on', action: 'petting', binding: 'object' };
    expect(pettable.onClauses).toMatchObject([petting, petting]);
  });

  it('parses entity data fields and trait states with reversible', () => {
    const feedable = decls.find((d): d is DefineTrait => d.kind === 'define-trait' && d.name === 'feedable')!;
    expect(feedable.data).toMatchObject([{ name: ['food'], type: 'entity', initial: null }]);
    expect(feedable.stateGroups).toMatchObject([{ name: { name: 'feedable' }, states: [{ name: 'hungry' }, { name: 'content' }], reversible: true }]);
  });

  it('parses each reason an act fails as a clause of its own, in source order', () => {
    const feedable = decls.find((d): d is DefineTrait => d.kind === 'define-trait' && d.name === 'feedable')!;
    expect(feedable.onClauses.map((c) => c.body.map((s) => s.kind))).toEqual([['refuse'], ['refuse'], ['change', 'emit', 'phrase']]);
    expect(feedable.onClauses[0]).toMatchObject({ body: [{ phraseKey: 'no-food' }], condition: { kind: 'not', operand: { predicate: { kind: 'has' } } } });
    expect(feedable.onClauses[1]).toMatchObject({ body: [{ phraseKey: 'already-fed' }], condition: { predicate: { kind: 'is', negated: true } } });
    expect(feedable.onClauses[2].condition).toMatchObject({ predicate: { kind: 'is', negated: false } });
    const pettable = decls.find((d): d is DefineTrait => d.kind === 'define-trait' && d.name === 'pettable')!;
    expect(pettable.onClauses[0].body[0]).toMatchObject({ kind: 'refuse', phraseKey: 'glass-way' });
  });

  it('parses entity-name config values and prose-block overrides in create', () => {
    const goats = decls.find((d): d is CreateDecl => d.kind === 'create' && d.name.words.join(' ') === 'pygmy goats')!;
    const feedable = goats.compositions.find((comp) => comp.words[0] === 'feedable')!;
    expect(feedable.config).toMatchObject([{ key: ['food'], value: 'handful of feed', valueKind: 'name' }]);
    expect(goats.phraseOverrides).toMatchObject([{ key: 'fed' }]);
    expect(goats.phraseOverrides[0].variants[0].text).toContain('Happy chaos');
  });

  it('parses owner-attached score lines and the after-feeding reaction', () => {
    const pettable = decls.find((d): d is DefineTrait => d.kind === 'define-trait' && d.name === 'pettable')!;
    expect(pettable.scores).toMatchObject([{ name: 'petted', worth: 5 }]);
    const goats = decls.find((d): d is CreateDecl => d.kind === 'create' && d.name.words.join(' ') === 'pygmy goats')!;
    expect(goats.scores).toMatchObject([{ name: 'fed', worth: 10 }]);
    expect(goats.onClauses).toMatchObject([{ clauseKind: 'after', action: 'feeding', binding: 'object' }]);
    expect(goats.onClauses[0].body).toMatchObject([{ kind: 'award', expression: ['fed'] }]);
  });

  it('matches the golden AST snapshot', () => {
    expect(ast).toMatchSnapshot();
  });
});

describe('zoo-timeline.story (design.md §3.3 + ownership package)', () => {
  const ast = parsedClean('zoo-timeline.story');
  const decls = ast.declarations;
  const sequences = decls.filter((d): d is DefineSequence => d.kind === 'define-sequence');

  it('parses the story header states line', () => {
    expect(ast.header?.stateGroups).toMatchObject([{ name: null, states: [{ name: 'open' }, { name: 'after-hours' }], reversible: false }]);
  });

  it('parses every-turn trait clauses with can-see + chance conditions', () => {
    const chatty = decls.find((d): d is DefineTrait => d.kind === 'define-trait' && d.name === 'chatty')!;
    expect(chatty.onClauses[0]).toMatchObject({ binding: 'every-turn', action: 'every-turn' });
    expect(chatty.onClauses[0].condition).not.toBeNull();
  });

  it('parses the closing-time sequence: 4 steps ending in a story transition', () => {
    const seq = sequences[0];
    expect(seq.name).toEqual(['closing', 'time']);
    expect(seq.steps.map((s) => [s.timing, s.turns])).toEqual([
      ['at-turn', 5],
      ['later', 5],
      ['later', 5],
      ['later', 5],
    ]);
    const firstPhrase = seq.steps[0].body[0] as PhraseStmt;
    expect(firstPhrase).toMatchObject({ kind: 'phrase', phraseKey: 'zoo-pa-closing-3' });
    expect(firstPhrase.inlineText?.text).toContain('closing in three hours');
    // The last step flips the story phase after its phrase (ratchet D2).
    expect(seq.steps[3].body.map((s) => s.kind)).toEqual(['phrase', 'change']);
    expect(seq.steps[3].body[1]).toMatchObject({ kind: 'change', entity: { words: ['story'] }, state: 'after-hours' });
  });

  it('parses the lockup sequence with a becomes-anchored step (ratchet D10)', () => {
    expect(sequences.map((s) => s.name.join(' '))).toEqual(['closing time', 'lockup', 'goat bleats']);
    const lockup = sequences[1];
    expect(lockup.steps).toHaveLength(1);
    expect(lockup.steps[0]).toMatchObject({ timing: 'becomes', turns: 0, state: 'after-hours' });
    expect(lockup.steps[0].owner).toMatchObject({ words: ['story'] });
    const bleats = sequences[2];
    expect(bleats.steps.map((s) => [s.timing, s.turns])).toEqual([
      ['at-turn', 3],
      ['later', 3],
      ['later', 3],
      ['later', 3],
    ]);
  });

  it("parses Sam's once-gated every-turn clause with a statement when suffix", () => {
    const sam = decls.find((d): d is CreateDecl => d.kind === 'create' && d.name.words[0] === 'Sam')!;
    expect(sam.onClauses).toHaveLength(1);
    const clause = sam.onClauses[0];
    expect(clause).toMatchObject({ clauseKind: 'on', action: 'every-turn', binding: 'every-turn', once: true });
    expect(clause.condition).toMatchObject({ kind: 'condition-ref', name: 'after-hours' });
    expect(clause.body.map((s) => s.kind)).toEqual(['move', 'phrase', 'phrase']);
    const leaves = clause.body[1] as PhraseStmt;
    expect(leaves.phraseKey).toBe('zoo-after-hours-keeper-leaves');
    expect(leaves.inlineText?.text).toContain('waves goodnight');
    const wave = clause.body[2] as PhraseStmt;
    expect(wave.phraseKey).toBe('keeper-wave');
    expect(wave.stmtWhen).toMatchObject({ kind: 'predicate' });
  });

  it('parses conditional trait composition on the parrot', () => {
    const parrot = decls.find((d): d is CreateDecl => d.kind === 'create' && d.name.words.join(' ') === 'parrot')!;
    const conditions = parrot.compositions.filter((comp) => comp.condition !== null).map((comp) => comp.words[0]);
    expect(conditions).toEqual(['chatty', 'candid']);
  });

  it('matches the golden AST snapshot', () => {
    expect(ast).toMatchSnapshot();
  });
});

describe('traits-basic.story (design.md §2.2/§3.2 + ownership package)', () => {
  const ast = parsedClean('traits-basic.story');
  const decls = ast.declarations;

  it('parses before-ordering, and a head that names nobody', () => {
    const barrable = decls.find((d): d is DefineTrait => d.kind === 'define-trait' && d.name === 'barrable')!;
    expect(barrable.onClauses[0].ordering).toEqual({ relation: 'before', trait: 'sealable' });
    expect(barrable.onClauses[0].body[0]).toMatchObject({ kind: 'refuse', phraseKey: 'barred' });

    const limit = decls.find((d): d is DefineTrait => d.kind === 'define-trait' && d.name === 'carrying-limit')!;
    expect(limit.onClauses[0]).toMatchObject({ action: 'taking', binding: 'self', actor: null });
    expect(limit.data).toMatchObject([
      { name: ['max', 'items'], type: 'number', optional: true },
      { name: ['body', 'part'], type: 'name', optional: true },
    ]);
  });

  it('parses trait states with reversible, a refusing clause, and change/when-suffix statements', () => {
    const sealable = decls.find((d): d is DefineTrait => d.kind === 'define-trait' && d.name === 'sealable')!;
    expect(sealable.stateGroups).toMatchObject([{ name: { name: 'sealable' }, states: [{ name: 'sealed' }, { name: 'ajar' }], reversible: true }]);
    expect(sealable.onClauses[0]).toMatchObject({ body: [{ kind: 'refuse', phraseKey: 'already-ajar' }], condition: { predicate: { kind: 'is', negated: true } } });
    const body = sealable.onClauses[1].body;
    expect(body.map((s) => s.kind)).toEqual(['change', 'emit', 'phrase']);
    expect(body[0]).toMatchObject({ kind: 'change', state: 'ajar' });
    expect((body[2] as PhraseStmt).stmtWhen).toMatchObject({ kind: 'and' });
  });

  it('parses the action-owned score line', () => {
    const snoozing = decls.find((d): d is DefineAction => d.kind === 'define-action' && d.name === 'snoozing')!;
    expect(snoozing.patterns[1].cardinality).toBeNull();
    expect(snoozing.scores).toMatchObject([{ name: 'napped', worth: 1 }]);
  });

  it('parses a cardinality arrow (the analyzer refuses it until the expansion exists)', () => {
    const result = parse('define action snoozing\n  grammar\n    nap → each quiet corner\n');
    const snoozing = result.ast.declarations.find((d): d is DefineAction => d.kind === 'define-action' && d.name === 'snoozing')!;
    expect(snoozing.patterns[0].cardinality).toEqual(['each', 'quiet', 'corner']);
  });

  it('parses conditional blocked exits', () => {
    const room = decls.find((d): d is CreateDecl => d.kind === 'create' && d.name.words.join(' ') === 'Break Room')!;
    expect(room.blockedExits[0]).toMatchObject({ direction: 'north', phraseKey: 'closed-up' });
    expect(room.blockedExits[0].condition).toMatchObject({ kind: 'condition-ref', name: 'after-hours' });
  });

  it('matches the golden AST snapshot', () => {
    expect(ast).toMatchSnapshot();
  });
});

describe('malformed Phase B fixtures — one mistake, one diagnostic', () => {
  it('a removed field in a trait, which ends where its indent does', () => {
    const result = parse(fixture('malformed/trait-unterminated.story'));
    const errors = result.diagnostics.filter((d) => d.severity === 'error');
    expect(errors.map((e) => e.code)).toEqual(['parse.removed-flag-field']);
    expect(result.ast.declarations.some((d) => d.kind === 'create')).toBe(true);
  });

  it('sequence with a bad step header', () => {
    const result = parse(fixture('malformed/sequence-bad-step.story'));
    const errors = result.diagnostics.filter((d) => d.severity === 'error');
    expect(errors.some((e) => e.code === 'parse.sequence-step' && e.span.line === 12)).toBe(true);
  });

  it('top-level every rule: removal diagnostic (ownership package)', () => {
    const result = parse(fixture('malformed/every-bad-header.story'));
    const errors = result.diagnostics.filter((d) => d.severity === 'error');
    expect(errors.some((e) => e.code === 'parse.removed-every' && e.span.line === 8)).toBe(true);
    expect(errors.some((e) => e.message.includes('define sequence'))).toBe(true);
  });

  it('a heading of `default responses` that is none of the three', () => {
    const result = parse(fixture('malformed/action-bad-default-response.story'));
    const errors = result.diagnostics.filter((d) => d.severity === 'error');
    expect(errors.some((e) => e.code === 'parse.default-response-heading' && e.span.line === 12)).toBe(true);
  });
});

describe('trait data-field trailing tokens (zoo-chain finding, 2026-07-12)', () => {
  it('an uncomma\'d `starts` tail is a parse error, not a silently dropped initial', () => {
    const src = 'story\n  title: T\n  authors:\n    N\n  id: t\n  story-version: 0.0.1\n\ndefine trait shiny\n  data\n    shine: number starts 1\n';
    const result = parse(src);
    const errors = result.diagnostics.filter((d) => d.severity === 'error');
    expect(errors.some((d) => d.code === 'parse.trait-field-trailing')).toBe(true);
  });

  it('the comma form still parses with the initial captured', () => {
    const src = 'story\n  title: T\n  authors:\n    N\n  id: t\n  story-version: 0.0.1\n\ndefine trait shiny\n  data\n    shine: number, starts 1\n';
    const result = parse(src);
    expect(result.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
    const trait = result.ast.declarations.find((d) => d.kind === 'define-trait') as { data: Array<{ initial: string | null }> };
    expect(trait.data[0].initial).toBe('1');
  });
});
