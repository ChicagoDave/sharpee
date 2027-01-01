/**
 * analyzer-phase-b.test.ts — Phase B analysis under the ownership package:
 * four-phase routing (both halves), role validation,
 * owner-qualified scores and award resolution, story states,
 * trait states, must/refuse-when compilation, sequence anchors,
 * open/closed condition classification, and the gate classes.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { compile } from '../src';

const fixture = (name: string) => readFileSync(join(__dirname, 'fixtures', name), 'utf8');

function compiledClean(name: string) {
  const result = compile(fixture(name));
  const errors = result.diagnostics.filter((d) => d.severity === 'error');
  expect(errors, `${name}: ${errors.map((e) => `${e.span.line} ${e.code} ${e.message}`).join(' | ')}`).toEqual([]);
  return result.ir;
}

const HEADER = 'story\n  title: T\n  authors:\n    N\n  id: t\n  story-version: 0.0.1\n\n';

function errorsOf(source: string) {
  return compile(source).diagnostics.filter((d) => d.severity === 'error');
}

describe('zoo-actions IR (§3.4 + ownership package)', () => {
  const ir = compiledClean('zoo-actions.story');

  it('routes dispatch-verb trait clauses to CapabilityBehaviors', () => {
    const pettable = ir.traits.find((t) => t.name === 'pettable')!;
    expect(pettable.onClauses[0]).toMatchObject({ clauseKind: 'on', action: 'petting', binding: 'object', actor: { kind: 'player' }, routing: 'capability' });
    const feedable = ir.traits.find((t) => t.name === 'feedable')!;
    expect(feedable.onClauses[0].routing).toBe('capability');
  });

  it('builds action defs with patterns, constraints and default responses', () => {
    const petting = ir.actions.find((a) => a.name === 'petting')!;
    expect(petting.patterns).toHaveLength(2);
    expect(petting.constraints).toEqual([{ slot: 'animal', requirement: 'reachable' }]);
    expect(petting.defaultResponses).toMatchObject([{ case: 'nothing-named', phraseKey: 'pet-what' }, { case: 'no-answer', phraseKey: 'cant-pet' }]);
  });

  it('registers owner-qualified scores and resolves awards to the owner (D12)', () => {
    expect(ir.scores).toMatchObject([
      { name: 'trait.pettable.petted', worth: 5 },
      { name: 'pygmy-goats.fed', worth: 10 },
    ]);
    const pettable = ir.traits.find((t) => t.name === 'pettable')!;
    const award = pettable.onClauses[1].body.find((s) => s.kind === 'award');
    expect(award).toMatchObject({ kind: 'award', expression: ['trait.pettable.petted'] });
    const goats = ir.entities.find((e) => e.id === 'pygmy-goats')!;
    expect(goats.onClauses[0].body[0]).toMatchObject({ kind: 'award', expression: ['pygmy-goats.fed'] });
  });

  it('compiles reactions as after-clauses on the owner (no floating rules)', () => {
    expect('rules' in ir).toBe(false); // legacy array removed (Phase C P4)
    expect('flags' in ir).toBe(false);
    expect('onceRules' in ir).toBe(false);
    expect('everyRules' in ir).toBe(false);
    const goats = ir.entities.find((e) => e.id === 'pygmy-goats')!;
    expect(goats.onClauses).toMatchObject([
      { clauseKind: 'after', action: 'feeding', binding: 'object', actor: { kind: 'player' }, routing: 'capability' },
    ]);
  });

  it('compiles a refusing clause against trait fields and validates one-of members', () => {
    const pettable = ir.traits.find((t) => t.name === 'pettable')!;
    // `while kind is snake` — field subject, member object.
    expect(pettable.onClauses[0]).toMatchObject({
      body: [{ kind: 'refuse', phraseKey: 'glass-way' }],
      condition: {
        kind: 'predicate',
        pred: 'is',
        subject: { kind: 'field', base: { kind: 'it' }, field: 'kind' },
        object: { kind: 'symbol', name: 'snake' },
      },
    });
  });

  it('compiles trait states and each reason feeding fails on feedable (D8)', () => {
    const feedable = ir.traits.find((t) => t.name === 'feedable')!;
    expect(feedable.states).toEqual(['hungry', 'content']);
    expect(feedable.statesReversible).toBe(true);
    const [noFood, alreadyFed, feeds] = feedable.onClauses;
    expect(noFood).toMatchObject({
      body: [{ kind: 'refuse', phraseKey: 'no-food' }],
      condition: {
        kind: 'not',
        operand: {
          kind: 'predicate',
          pred: 'has',
          subject: { kind: 'slot', name: 'actor' },
          object: { kind: 'field', base: { kind: 'it' }, field: 'food' },
        },
      },
    });
    const hungry = { kind: 'predicate', pred: 'is', subject: { kind: 'it' }, object: { kind: 'symbol', name: 'hungry' } };
    expect(alreadyFed).toMatchObject({ body: [{ kind: 'refuse', phraseKey: 'already-fed' }], condition: { ...hungry, negated: true } });
    expect(feeds.condition).toMatchObject({ ...hungry, negated: false });
    expect(feeds.body[0]).toMatchObject({ kind: 'change', entity: { kind: 'it' }, state: 'content' });
  });

  it('matches the golden IR snapshot', () => {
    expect(ir).toMatchSnapshot();
  });
});

describe('zoo-timeline IR (§3.3 + ownership package)', () => {
  const ir = compiledClean('zoo-timeline.story');

  it('builds the sequences: wall-clock steps, becomes anchor, story transition', () => {
    expect(ir.sequences.map((s) => s.name)).toEqual(['closing time', 'lockup', 'goat bleats']);
    expect(ir.sequences[0].steps.map((s) => [s.timing, s.turns])).toEqual([
      ['at-turn', 5], ['later', 5], ['later', 5], ['later', 5],
    ]);
    const lastStep = ir.sequences[0].steps[3];
    expect(lastStep.body[1]).toMatchObject({ kind: 'change', entity: { kind: 'story' }, state: 'after-hours' });
    expect(ir.sequences[1].steps).toHaveLength(1);
    expect(ir.sequences[1].steps[0]).toMatchObject({
      timing: 'becomes',
      turns: 0,
      anchor: { owner: 'story', state: 'after-hours' },
    });
    expect(ir.sequences[2].steps.map((s) => [s.timing, s.turns])).toEqual([
      ['at-turn', 3], ['later', 3], ['later', 3], ['later', 3],
    ]);
    expect('onceRules' in ir).toBe(false);
    expect('everyRules' in ir).toBe(false);
  });

  it('registers declare-and-emit inline phrases so coverage passes', () => {
    const table = ir.phrases.locales['en-US'];
    expect(table['zoo-pa-closing-3'].variants[0].text).toContain('closing in three hours');
    expect(table['goat-bleat']).toBeDefined();
  });

  it('carries story states and resolves them in composition conditions (D2)', () => {
    expect(ir.story).toEqual({ states: ['open', 'after-hours'], reversible: false, onClauses: [] });
    const parrot = ir.entities.find((e) => e.id === 'parrot')!;
    expect(parrot.traits.map((t) => t.name)).toEqual(['chatty', 'candid']);
    expect(parrot.traits[0].condition).toEqual({ kind: 'not', operand: { kind: 'story-state', state: 'after-hours' } });
    expect(parrot.traits[1].condition).toEqual({ kind: 'story-state', state: 'after-hours' });
  });

  it("compiles Sam's once-gated every-turn clause with a statement-when phrase (D5/D7)", () => {
    const sam = ir.entities.find((e) => e.id === 'sam-the-zookeeper')!;
    expect(sam.onClauses).toHaveLength(1);
    const clause = sam.onClauses[0];
    expect(clause).toMatchObject({ clauseKind: 'on', action: 'every-turn', binding: 'every-turn', once: true, routing: null });
    expect(clause.condition).toEqual({ kind: 'story-state', state: 'after-hours' });
    expect(clause.body[0]).toMatchObject({ kind: 'move', entity: { kind: 'entity', id: 'sam-the-zookeeper' }, place: { kind: 'entity', id: 'staff-gate' } });
    expect(clause.body[2]).toMatchObject({
      kind: 'phrase',
      phraseKey: 'keeper-wave',
      stmtWhen: {
        kind: 'predicate',
        pred: 'is-in',
        subject: { kind: 'player' },
        object: { kind: 'entity', id: 'aviary' },
      },
    });
  });

  it('classifies every-turn clauses with can-see conditions', () => {
    const chatty = ir.traits.find((t) => t.name === 'chatty')!;
    expect(chatty.onClauses[0]).toMatchObject({ binding: 'every-turn', routing: null });
    expect(chatty.onClauses[0].condition).toMatchObject({
      kind: 'and',
      operands: [{ kind: 'predicate', pred: 'can-see' }, { kind: 'chance', n: 2 }],
    });
  });
});

describe('traits-basic IR (§2.2/§3.2 + ownership package)', () => {
  const ir = compiledClean('traits-basic.story');

  it('routes standard-semantics trait clauses to ActionInterceptors', () => {
    const sealable = ir.traits.find((t) => t.name === 'sealable')!;
    expect(sealable.onClauses[0].routing).toBe('interceptor');
    expect(sealable.states).toEqual(['sealed', 'ajar']);
    expect(sealable.statesReversible).toBe(true);
    expect(sealable.onClauses.map((c) => c.body.map((s) => s.kind))).toEqual([['refuse'], ['change', 'emit', 'phrase']]);
  });

  it('validates role bindings against curated standard-action roles', () => {
    const limit = ir.traits.find((t) => t.name === 'carrying-limit')!;
    expect(limit.onClauses[0]).toMatchObject({ binding: 'role', role: 'taker', routing: 'interceptor' });
  });

  it('registers the action-owned score under its qualified name (D12)', () => {
    expect(ir.scores).toMatchObject([{ name: 'action.snoozing.napped', worth: 1 }]);
    const snoozing = ir.actions.find((a) => a.name === 'snoozing')!;
    expect(snoozing.scores).toMatchObject([{ name: 'action.snoozing.napped', worth: 1 }]);
  });

  it('resolves conditional blocked exits against story states (D2)', () => {
    const room = ir.entities.find((e) => e.id === 'break-room')!;
    expect(room.blockedExits[0]).toMatchObject({
      direction: 'north',
      phraseKey: 'closed-up',
      condition: { kind: 'story-state', state: 'after-hours' },
    });
  });
});

describe('ownership-package additions — inline sources', () => {
  it('compiles an action\'s own clause, with `holding` read of whoever acts', () => {
    const result = compile(
      `${HEADER}define action bowing\n  grammar\n    bow the noble\n  the noble must be reachable\n  default responses\n    no answer:\n      phrase cant-bow\n\n  on the player bowing while not holding the hat\n    refuse no-hat\n\n  phrases en-US\n    no-hat:\n      You need your hat.\n    cant-bow:\n      No.\n\ncreate the Hall\n  a room\n\n  A hall.\n\ncreate a hat
  a thing, singular\n  in the Hall\n\n  A hat.\n\ncreate Alex\n  a person\n  playable\n  starts in the Hall\n\n  You.\n\nbefore the game starts\n  change the player to Alex\n`,
    );
    expect(result.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
    const bowing = result.ir.actions.find((a) => a.name === 'bowing')!;
    expect(bowing.onClauses).toMatchObject([
      {
        id: 'action.bowing.on-bowing-by-player',
        body: [{ kind: 'refuse', phraseKey: 'no-hat' }],
        condition: { kind: 'not', operand: { kind: 'predicate', pred: 'holds', subject: { kind: 'player' }, object: { kind: 'entity', id: 'hat' } } },
      },
    ]);
  });

  it('merges trait-declared states into composer entities for state checks (D8)', () => {
    const errors = errorsOf(
      `${HEADER}define trait sleepy\n  states: dozing, awake\n\ncreate the Hall\n  a room\n\n  A hall.\n\n  after the player entering\n    change the cat to awake\n\ncreate a cat\n  a thing, singular, sleepy\n  in the Hall\n\n  A cat.\n\ncreate Alex\n  a person\n  playable\n  starts in the Hall\n\n  You.\n\nbefore the game starts\n  change the player to Alex\n`,
    );
    expect(errors).toEqual([]);
  });
});

describe('Phase B gate classes', () => {
  it('unknown role, with suggestion', () => {
    const errors = errorsOf(
      `${HEADER}define trait grabby\n  on the player taking anything as the muncher\n    refuse nope\n\ndefine phrases en-US\n  nope:\n    No.\n`,
    );
    expect(errors.some((e) => e.code === 'analysis.unknown-role' && e.message.includes('taker'))).toBe(true);
  });

  it('unknown slot in a constraint', () => {
    const errors = errorsOf(
      `${HEADER}define action waving\n  grammar\n    wave the thing\n  the target must be reachable\n  default responses\n    no answer:\n      phrase no-wave\n\n  phrases en-US\n    no-wave:\n      Nope.\n`,
    );
    expect(errors.some((e) => e.code === 'analysis.unknown-slot' && e.message.includes('thing'))).toBe(true);
  });

  it('duplicate score on one owner', () => {
    const errors = errorsOf(`${HEADER}create the Vault\n  a room\n  score gold worth 5\n  score gold worth 10\n\n  Shiny.\n`);
    expect(errors.some((e) => e.code === 'analysis.duplicate-score' && e.message.includes('declared twice on this owner'))).toBe(true);
  });

  it('unknown score in award, with suggestion', () => {
    const errors = errorsOf(
      `${HEADER}create the Vault\n  a room\n  score gold worth 5\n\n  Shiny.\n\n  after the player entering\n    award golds\n\ncreate Alex\n  a person\n  playable\n  starts in the Vault\n\n  You.\n\nbefore the game starts\n  change the player to Alex\n`,
    );
    expect(
      errors.some(
        (e) =>
          e.code === 'analysis.unknown-score' &&
          e.message.includes('not a declared score of this owner or the story') &&
          e.message.includes('gold'),
      ),
    ).toBe(true);
  });

  it('open condition as a bare truth test without `it` in scope', () => {
    const errors = errorsOf(
      `${HEADER}define condition shiny-thing: it is a room\n\ndefine action waving\n  grammar\n    wave\n  default responses\n    no answer:\n      phrase no-wave\n\n  on the player waving while shiny-thing\n    refuse no-wave\n\n  phrases en-US\n    no-wave:\n      Nope.\n`,
    );
    expect(errors.some((e) => e.code === 'analysis.open-condition-truth')).toBe(true);
  });

  it('open condition accepted as a truth test where `it` is in scope', () => {
    const result = compile(
      `${HEADER}define condition roomish: it is a room\n\ncreate the Hall\n  a room\n\n  A hall.\n\n  after the player entering while roomish\n    win\n\ncreate Alex\n  a person\n  playable\n  starts in the Hall\n\n  You.\n\nbefore the game starts\n  change the player to Alex\n`,
    );
    expect(result.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
    expect(result.ir.conditions).toMatchObject([{ name: 'roomish', open: true }]);
  });

  it('unknown bare reference names conditions and story states', () => {
    const errors = errorsOf(
      `${HEADER}create the Hall\n  a room\n  north is blocked while afterhours: nope\n\n  A hall.\n\ndefine phrases en-US\n  nope:\n    No.\n`,
    );
    expect(
      errors.some(
        (e) => e.code === 'analysis.unknown-condition' && e.message.includes('not a declared condition or story state'),
      ),
    ).toBe(true);
  });
});
