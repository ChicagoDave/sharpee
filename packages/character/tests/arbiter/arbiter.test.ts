/**
 * Arbiter tests (ADR-318 D1–D3, D6; contracts.md §3)
 *
 * Derived from the ADR's acceptance scenarios: B1 (principle + temperament
 * refusal, and its two deletion counterfactuals), B2's audience
 * discriminator, and D6 paralysis. The arbiter is pure — these assert on
 * verdicts; pressure.test.ts asserts the bookkeeping mutations.
 */

import { describe, it, expect } from 'vitest';
import { CharacterModelTrait, type FeelingsTowardOne, type TemperamentDef } from '@sharpee/world-model';
import { arbitrate, type ActCandidate, type ArbiterContext } from '../../src/arbiter';
import { computeStancedReadings } from '../../src/arbiter/force-feeds';

const STEADFAST: TemperamentDef = {
  name: 'steadfast',
  pairs: [['duty', 'fear'], ['duty', 'desire']],
};

const demand: ActCandidate = {
  kind: 'dialogue',
  act: 'comply',
  topicId: 'the-secret',
  audiencePresent: [],
};

function witnessTrait(opts: {
  principle?: boolean;
  temperament?: boolean;
  threat: 'safe' | 'threatened' | 'cornered';
}): CharacterModelTrait {
  return new CharacterModelTrait({
    threat: opts.threat,
    principles: opts.principle ? [{ category: 'betray a confidence' }] : [],
    temperaments: opts.temperament ? [{ name: 'steadfast' }] : [],
  });
}

const witnessCtx: ArbiterContext = {
  temperamentDefs: { steadfast: STEADFAST },
  commits: ['betray a confidence'],
};

describe('arbitrate — B1: the threatened Witness', () => {
  it('principle + temperament: refuses even cornered (duty over fear)', () => {
    const trait = witnessTrait({ principle: true, temperament: true, threat: 'cornered' });
    const verdict = arbitrate(trait, demand, witnessCtx);

    expect(verdict.act).toBe('refuse');
    expect(verdict.winner).toBe('duty');
    expect(verdict.temperamentApplied).toEqual({ name: 'steadfast', pair: ['duty', 'fear'] });
    expect(verdict.defeats).toEqual([]);
  });

  it('delete the principle line: complies (nothing feeds duty)', () => {
    const trait = witnessTrait({ principle: false, temperament: true, threat: 'cornered' });
    const verdict = arbitrate(trait, demand, witnessCtx);

    expect(verdict.act).toBe('comply');
    expect(verdict.winner).toBe('fear');
  });

  it('delete only the temperament: complies under high fear (intensity default)', () => {
    const trait = witnessTrait({ principle: true, temperament: false, threat: 'cornered' });
    const verdict = arbitrate(trait, demand, witnessCtx);

    // cornered = 0.8 outburns the 0.7 principle baseline (D2)
    expect(verdict.act).toBe('comply');
    expect(verdict.winner).toBe('fear');
    expect(verdict.temperamentApplied).toBeUndefined();
    // The losing live principle is a defeat — D8's deposit source
    expect(verdict.defeats).toEqual([
      { force: 'duty', feed: 'principle:never-betray-a-confidence' },
    ]);
  });

  it('delete only the temperament: refuses under no fear', () => {
    const trait = witnessTrait({ principle: true, temperament: false, threat: 'safe' });
    const verdict = arbitrate(trait, demand, witnessCtx);

    expect(verdict.act).toBe('refuse');
    expect(verdict.winner).toBe('duty');
  });

  it('an object carve-out except matching the act object disarms the principle (Phase 6 scope contract)', () => {
    // The canonical except idiom (ADR-318 D4, apply-compiled): a bare
    // scope string — here an entity id — lifts the principle when the
    // act's object is in scope. The Phase 2 registered-predicate except
    // is retired.
    const trait = new CharacterModelTrait({
      threat: 'cornered',
      principles: [{ category: 'betray a confidence', except: 'the-confider' }],
    });
    const verdict = arbitrate(trait, demand, { ...witnessCtx, actObjectId: 'the-confider' });

    expect(verdict.act).toBe('comply');
    expect(verdict.readings.filter(r => r.force === 'duty')).toEqual([]);
  });

  it('the same except stays in force for a different act object', () => {
    const trait = new CharacterModelTrait({
      threat: 'safe',
      principles: [{ category: 'betray a confidence', except: 'the-confider' }],
    });
    const verdict = arbitrate(trait, demand, { ...witnessCtx, actObjectId: 'a-stranger' });

    expect(verdict.act).toBe('refuse');
    expect(verdict.winner).toBe('duty');
  });

  it('a classifier scope on the principle consults kind membership for the act object', () => {
    // `never harms a servant` — harming a servant is forbidden; harming
    // anyone else does not engage the principle.
    const trait = new CharacterModelTrait({
      threat: 'safe',
      principles: [{ category: 'harm', scope: 'a servant' }],
    });
    const isKindMember = (id: string, kind: string) => kind === 'servant' && id === 'maid-1';

    const against = arbitrate(trait, demand, { commits: ['harm'], actObjectId: 'maid-1', isKindMember });
    expect(against.act).toBe('refuse');
    expect(against.winner).toBe('duty');

    const clear = arbitrate(trait, demand, { commits: ['harm'], actObjectId: 'duke-1', isKindMember });
    expect(clear.readings.filter(r => r.force === 'duty')).toEqual([]);
  });
});

describe('arbitrate — B2: honor sees the room (D7)', () => {
  function colonelTrait(): CharacterModelTrait {
    return new CharacterModelTrait({
      threat: 'threatened',
      honor: { scope: 'the regiment', faceActs: ['backs down', 'shows fear', 'admits fault', 'pleads', 'accepts insult', 'caught lying'] },
    });
  }
  const backDownCtx: ArbiterContext = { complyFaceActs: ['backs down'] };

  it('empty room: no honor reading, fear wins, the Colonel backs down', () => {
    const verdict = arbitrate(colonelTrait(), { ...demand, audiencePresent: [] }, backDownCtx);

    expect(verdict.act).toBe('comply');
    expect(verdict.readings.some(r => r.force === 'honor')).toBe(false);
  });

  it('regiment present: honor outburns threatened fear, he refuses', () => {
    const verdict = arbitrate(
      colonelTrait(),
      { ...demand, audiencePresent: ['sergeant', 'corporal'] },
      backDownCtx,
    );

    // honor 0.7 vs threatened 0.6 (D2 intensity default)
    expect(verdict.act).toBe('refuse');
    expect(verdict.winner).toBe('honor');
    expect(verdict.readings.find(r => r.force === 'honor')?.feed).toBe('face:backs-down');
  });

  // 318-AC2's ordering discriminator: the same public demand to confess —
  // duty (answers honestly) argues for, honor (admits fault, audience
  // present) argues against, both at the 0.7 baseline — so the declared
  // temperament ordering alone flips the verdict.
  const PROUD: TemperamentDef = { name: 'proud', pairs: [['honor', 'duty']] };
  const CONTRITE: TemperamentDef = { name: 'contrite', pairs: [['duty', 'honor']] };

  function caughtLiarTrait(temperament: string): CharacterModelTrait {
    return new CharacterModelTrait({
      threat: 'safe',
      obligations: [{ kind: 'answers honestly' }],
      honor: { scope: 'the regiment', faceActs: ['admits fault'] },
      temperaments: [{ name: temperament }],
    });
  }
  const confession: ActCandidate = {
    kind: 'dialogue',
    act: 'comply',
    topicId: 'the-lie',
    audiencePresent: ['sergeant', 'corporal'],
  };
  const confessCtx: ArbiterContext = {
    satisfies: ['answers honestly'],
    complyFaceActs: ['admits fault'],
  };

  it('honor over duty: he brazens it out before the regiment', () => {
    const verdict = arbitrate(caughtLiarTrait('proud'), confession, {
      ...confessCtx, temperamentDefs: { proud: PROUD },
    });

    expect(verdict.act).toBe('refuse');
    expect(verdict.winner).toBe('honor');
    expect(verdict.temperamentApplied).toEqual({ name: 'proud', pair: ['honor', 'duty'] });
    // The defeated compelling obligation deposits (D8)
    expect(verdict.defeats).toEqual([
      { force: 'duty', feed: 'obligation:answers-honestly' },
    ]);
  });

  it('duty over honor: the same demand produces the public confession', () => {
    const verdict = arbitrate(caughtLiarTrait('contrite'), confession, {
      ...confessCtx, temperamentDefs: { contrite: CONTRITE },
    });

    expect(verdict.act).toBe('comply');
    expect(verdict.winner).toBe('duty');
    expect(verdict.temperamentApplied).toEqual({ name: 'contrite', pair: ['duty', 'honor'] });
    // Losing honor is a face feed, not a principle/obligation — no deposit
    expect(verdict.defeats).toEqual([]);
  });
});

describe('arbitrate — D6: paralysis', () => {
  it('two unexcepted duty feeds in live collision produce evasion naming both', () => {
    const trait = new CharacterModelTrait({
      principles: [{ category: 'betray a confidence' }],
      obligations: [{ kind: 'answers honestly' }],
    });
    const verdict = arbitrate(trait, demand, {
      commits: ['betray a confidence'],
      satisfies: ['answers honestly'],
    });

    expect(verdict.act).toBe('evade');
    expect(verdict.paralysis).toEqual({
      principles: ['principle:never-betray-a-confidence', 'obligation:answers-honestly'],
    });
    expect(verdict.defeats).toEqual([]);
  });
});

describe('arbitrate — D2 texture', () => {
  it('no live collision at all: the candidate act stands', () => {
    const trait = new CharacterModelTrait({ threat: 'safe' });
    const verdict = arbitrate(trait, demand, {});

    expect(verdict.act).toBe('comply');
  });

  it('love: disliking the asker argues against', () => {
    const trait = new CharacterModelTrait({
      threat: 'safe',
      feelings: { inspector: { dislikes: 'plain' } },
    });
    const verdict = arbitrate(trait, demand, { audienceId: 'inspector' });

    expect(verdict.act).toBe('refuse');
    expect(verdict.winner).toBe('love');
    expect(verdict.readings.find(r => r.force === 'love')?.feed).toBe('feeling:dislikes');
  });

  it('exact tie holds the line (deterministic refusal on equal heat)', () => {
    const trait = new CharacterModelTrait({
      principles: [{ category: 'lie' }],
      threatValue: 70,                // fear 0.7 for complying, in dialogue
    });
    const verdict = arbitrate(trait, {
      kind: 'dialogue', act: 'comply', audiencePresent: [],
    }, {
      commits: ['lie'],
      audienceId: 'friend',
    });
    // fear 0.7 for vs principle 0.7 against, no temperament: the tie goes
    // to the against side — the character does not move on equal heat
    expect(verdict.act).toBe('refuse');
    expect(verdict.winner).toBe('duty');
    expect(verdict.defeats).toEqual([]);
  });
});

describe('the love force reads feelings by name (ADR-423 change 31)', () => {
  /** The love reading for one person's feelings toward whoever asks. */
  const loveOf = (feelings: FeelingsTowardOne) =>
    computeStancedReadings(new CharacterModelTrait({ threat: 'safe', feelings: { asker: feelings } }), demand, { audienceId: 'asker' })
      .find((reading) => reading.force === 'love');

  it('a feeling with no strength pulls as the old number did, and a strength moves it', () => {
    expect(loveOf({ 'wary of': 'plain' })).toMatchObject({ intensity: 0.3, stance: 'against', live: true });
    expect(loveOf({ likes: 'plain' })).toMatchObject({ intensity: 0.4, stance: 'for' });
    expect(loveOf({ likes: 'very' })!.intensity).toBeCloseTo(0.5);
    expect(loveOf({ 'wary of': 'slightly' })).toMatchObject({ intensity: 0.15, live: false });
    expect(loveOf({ 'devoted to': 'extremely' })!.intensity).toBe(1);
  });

  it('the strongest feeling pulls, for or against', () => {
    expect(loveOf({ trusts: 'plain', 'wary of': 'plain' })).toMatchObject({ stance: 'for', feed: 'feeling:trusts' });
    expect(loveOf({ likes: 'slightly', 'wary of': 'plain' })).toMatchObject({ stance: 'against', feed: 'feeling:wary-of' });
  });

  it('an equal pull both ways is no pull, and neither is having no feeling', () => {
    expect(loveOf({ trusts: 'plain', dislikes: 'plain' })).toBeUndefined();
    expect(loveOf({ trusts: 'somewhat', dislikes: 'somewhat' })).toBeUndefined();
    expect(loveOf({})).toBeUndefined();
  });
});
