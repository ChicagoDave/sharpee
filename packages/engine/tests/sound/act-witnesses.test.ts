/**
 * The record of who perceived an act with a sound side (ADR-401 D4): it
 * answers for the event and the hearer it was given, and for nothing once
 * the turn's record is emptied.
 *
 * Public interface: none (tests).
 * Owner context: engine — the turn cycle.
 */
import { describe, expect, it } from 'vitest';
import { ActWitnesses } from '../../src/events/act-witnesses';

describe('ActWitnesses', () => {
  it('answers for who perceived which act, until it is emptied', () => {
    const witnesses = new ActWitnesses();
    witnesses.add('act-1', 'alice');
    witnesses.add('act-1', 'bruno');
    const answers = () => [
      witnesses.perceived('act-1', 'alice'), witnesses.perceived('act-1', 'bruno'),
      witnesses.perceived('act-1', 'cook'), witnesses.perceived('act-2', 'alice'),
    ];
    expect(answers()).toEqual([true, true, false, false]);
    witnesses.clear();
    expect(answers()).toEqual([false, false, false, false]);
  });
});
