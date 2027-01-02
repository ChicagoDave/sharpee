/**
 * ADR-372 D1 compile-time gates: a clause head names the other noun of a
 * two-noun action, read from the end of the head, and lowers it to the IR
 * clause's `counterpart` id.
 */

import { describe, expect, it } from 'vitest';
import { compile } from '../src';
import type { StoryIR } from '../src/ir';

const HEADER = `story
  title: Market
  authors:
    T
  id: market
  story-version: 0.0.1
`;

const story = (body: string) => `${HEADER}
before the game starts
  change the player to Courier

create the Market Row
  a room

  Stalls.

create Courier
  a person
  playable
  starts in the Market Row

  You.

create Tobias
  a person
  in the Market Row

  A grocer.

create a brass gong
  a thing, singular, scenery
  in the Market Row

  A gong.

create a dust ball
  a thing, singular
  in the Market Row

  A ball.

create an old boot
  a thing, singular
  in the Market Row

  A boot.

${body}
define phrase rung
  Bong.
`;

function codes(source: string): string[] {
  const result = compile(source);
  return result.ok ? [] : result.diagnostics.map((d) => d.code);
}

function ir(source: string): StoryIR {
  const result = compile(source);
  if (!result.ok) throw new Error(result.diagnostics.map((d) => `${d.code}: ${d.message}`).join('; '));
  return result.ir;
}

/** The on-clauses of the entity whose IR id is `id`. */
function clausesOf(compiled: StoryIR, id: string) {
  return compiled.entities.find((e) => e.id === id)!.onClauses;
}

/** A block of clauses appended to one existing entity via a trailing `create`-free story. */
function onGong(clauses: string): string {
  return story('').replace(`create a brass gong
  a thing, singular, scenery
  in the Market Row

  A gong.
`, `create a brass gong
  a thing, singular, scenery
  in the Market Row

  A gong.

${clauses}`);
}

function onBall(clauses: string): string {
  return story('').replace(`create a dust ball
  a thing, singular
  in the Market Row

  A ball.
`, `create a dust ball
  a thing, singular
  in the Market Row

  A ball.

${clauses}`);
}

describe('the counterpart tail (ADR-372 D1)', () => {
  it('names the item from the target side: `throwing the dust ball`', () => {
    const compiled = ir(onGong(`  on the player throwing the dust ball
    phrase rung
`));
    const clauses = clausesOf(compiled, 'brass-gong');
    expect(clauses).toHaveLength(1);
    expect(clauses[0]).toMatchObject({ action: 'throwing', counterpart: 'dust-ball' });
  });

  it('names both, the owner in its place: `throwing the dust ball at the brass gong`', () => {
    const clauses = clausesOf(ir(onBall(`  on the player throwing the dust ball at the brass gong
    phrase rung
`)), 'dust-ball');
    expect(clauses[0]).toMatchObject({ action: 'throwing', counterpart: 'brass-gong' });
  });

  it('takes names with and without an article: `throwing dust ball at Tobias`', () => {
    const clauses = clausesOf(ir(onBall(`  on the player throwing dust ball at Tobias
    phrase rung
`)), 'dust-ball');
    expect(clauses[0]).toMatchObject({ action: 'throwing', counterpart: 'tobias' });
  });

  it('reads one word after `to` as a thing, not a value', () => {
    const clauses = clausesOf(ir(onBall(`  on the player giving the dust ball to Tobias
    phrase rung
`)), 'dust-ball');
    expect(clauses[0]).toMatchObject({ action: 'giving', counterpart: 'tobias' });
    expect(clauses[0].valueTail).toBeUndefined();
  });

  it('reads `putting … in …` as the act of inserting, and `on` as putting', () => {
    const acts = ['in', 'on'].map((word) => clausesOf(ir(onBall(`  on the player putting the dust ball ${word} the old boot
    phrase rung
`)), 'dust-ball')[0]);
    expect(acts).toMatchObject([{ action: 'inserting', counterpart: 'old-boot' }, { action: 'putting', counterpart: 'old-boot' }]);
  });

  it('`anything` is any other thing, and a thing has to be named', () => {
    const [clause] = clausesOf(ir(onGong(`  on the player throwing anything at the brass gong
    phrase rung
`)), 'brass-gong');
    expect(clause).toMatchObject({ action: 'throwing', anyCounterpart: true });
    expect(clause.counterpart).toBeUndefined();
  });

  it('a list of acts shares the things after it', () => {
    const clauses = clausesOf(ir(onBall(`  on the player showing or giving the dust ball to Tobias
    phrase rung
`)), 'dust-ball');
    expect(clauses).toMatchObject([{ action: 'showing', counterpart: 'tobias' }, { action: 'giving', counterpart: 'tobias' }]);
  });

  it('the joining word of `asking … for …` is part of the act', () => {
    const clauses = clausesOf(ir(onBall(`  on the player asking Tobias for the dust ball
    phrase rung
`)), 'dust-ball');
    expect(clauses[0]).toMatchObject({ action: 'asking_for', counterpart: 'tobias' });
  });

  it('refuses a head that names only the second thing, and writes it out whole', () => {
    const result = compile(onBall(`  on the player throwing at the brass gong
    phrase rung
`));
    const found = result.diagnostics.find((d) => d.code === 'analysis.removed-joining-head');
    expect(found?.message).toContain('`on the player throwing the dust ball at the brass gong`');
  });

  it('refuses two things of which neither is the block owner', () => {
    expect(codes(onGong(`  on the player throwing the dust ball at Tobias
    phrase rung
`))).toContain('analysis.head-without-owner');
  });

  it('leaves an untailed head without a counterpart', () => {
    const clauses = clausesOf(ir(onGong(`  on the player throwing
    phrase rung
`)), 'brass-gong');
    expect(clauses[0].counterpart).toBeUndefined();
  });

  it('refuses a tail on a one-noun gerund', () => {
    expect(codes(onGong(`  on the player taking the dust ball
    phrase rung
`))).toContain('analysis.head-counterpart-one-noun');
  });

  it('refuses a counterpart that is not a thing', () => {
    expect(codes(onGong(`  on the player throwing the silver spoon
    phrase rung
`))).toContain('analysis.head-counterpart-unknown');
  });
});
