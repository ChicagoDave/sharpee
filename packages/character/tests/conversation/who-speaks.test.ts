/**
 * Who speaks on a turn, and who is interrupted (ADR-421 D2, D3).
 *
 * Acceptance criterion 6's three cases, the rules around them, and a run of
 * settleWhoSpeaks over every pattern of interruption among two to four
 * people with every order of priority.
 */

import { describe, it, expect } from 'vitest';
import type { PendingLine } from '@sharpee/world-model';
import {
  settleWhoSpeaks,
  chooseOwnLine,
  chooseCutIns,
  type Interruption,
  type SpeakerOnTurn,
} from '../../src/conversation/who-speaks';

type Priority = SpeakerOnTurn['priority'];

const person = (
  id: string,
  creationIndex: number,
  priority: Priority = 'medium',
  overrides: Partial<SpeakerOnTurn> = {},
): SpeakerOnTurn => ({ id, creationIndex, priority, roomId: 'parlor', answeredPlayer: false, ...overrides });

const interrupts = (interrupterId: string, interruptedId: string): Interruption => ({ interrupterId, interruptedId });

const line = (source: PendingLine['source'], priority: Priority): PendingLine => ({
  source, priority, addressee: { kind: 'player' }, say: { kind: 'phrase', messageId: 'x' },
});

describe('settleWhoSpeaks', () => {
  describe('criterion 6', () => {
    it('two people who interrupt each other: the higher priority speaks and the other is held', () => {
      const settled = settleWhoSpeaks(
        [person('a', 0, 'low'), person('b', 1, 'high')],
        [interrupts('a', 'b'), interrupts('b', 'a')],
      );
      expect(settled.speak).toEqual(['b']);
      expect([...settled.held]).toEqual([['a', ['b']]]);
    });

    it('a chain: the first and the last speak, in priority order, and the middle is held', () => {
      const chain = [interrupts('a', 'b'), interrupts('b', 'c')];
      const equal = settleWhoSpeaks([person('a', 0), person('b', 1), person('c', 2)], chain);
      expect(equal.speak).toEqual(['a', 'c']);
      expect([...equal.held]).toEqual([['b', ['a']]]);

      const ranked = settleWhoSpeaks(
        [person('a', 0, 'low'), person('b', 1, 'critical'), person('c', 2, 'high')], chain);
      expect(ranked.speak).toEqual(['c', 'a']);
      expect([...ranked.held]).toEqual([['b', ['a']]]);
    });

    it('two who interrupt each other, one of whom also interrupts a critical third: he speaks, both are held', () => {
      const settled = settleWhoSpeaks(
        [person('william', 0, 'low'), person('alice', 1, 'low'), person('cara', 2, 'critical')],
        [interrupts('william', 'alice'), interrupts('alice', 'william'), interrupts('william', 'cara')],
      );
      expect(settled.speak).toEqual(['william']);
      expect([...settled.held].sort()).toEqual([['alice', ['william']], ['cara', ['william']]]);
    });
  });

  it('puts everyone in priority order, then file order, whatever order they are given in', () => {
    const people = [person('d', 3), person('c', 2, 'low'), person('b', 1), person('a', 0, 'critical')];
    expect(settleWhoSpeaks(people, []).speak).toEqual(['a', 'b', 'd', 'c']);
    expect(settleWhoSpeaks([...people].reverse(), []).speak).toEqual(['a', 'b', 'd', 'c']);
  });

  it('a low line interrupts a critical one', () => {
    const settled = settleWhoSpeaks(
      [person('a', 0, 'critical'), person('b', 1, 'low')], [interrupts('b', 'a')]);
    expect(settled.speak).toEqual(['b']);
    expect([...settled.held.keys()]).toEqual(['a']);
  });

  it('names everyone who speaks and interrupts a held person, the one who held them back first', () => {
    const settled = settleWhoSpeaks(
      [person('a', 0), person('b', 1, 'high'), person('c', 2)], [interrupts('a', 'c'), interrupts('b', 'c')]);
    expect([...settled.held]).toEqual([['c', ['b', 'a']]]);
  });

  it('someone who answered the player holds others, is never held, and is not among the speakers', () => {
    const settled = settleWhoSpeaks(
      [person('william', 0, 'low', { answeredPlayer: true }), person('alice', 1, 'critical')],
      [interrupts('william', 'alice'), interrupts('alice', 'william')],
    );
    expect(settled.speak).toEqual([]);
    expect([...settled.held]).toEqual([['alice', ['william']]]);
  });

  it('ignores an interruption across rooms, of oneself, or by someone who is not ready', () => {
    const settled = settleWhoSpeaks(
      [person('a', 0), person('b', 1, 'medium', { roomId: 'hall' })],
      [interrupts('a', 'b'), interrupts('a', 'a'), interrupts('absent', 'a')],
    );
    expect(settled.speak).toEqual(['a', 'b']);
    expect(settled.held.size).toBe(0);
  });

  it('refuses a list that names one person twice', () => {
    expect(() => settleWhoSpeaks([person('a', 0), person('a', 1)], [])).toThrow(/listed twice/);
  });

  it('every pattern of interruption among two to four people, with every order of priority', () => {
    const words: Priority[] = ['critical', 'high', 'medium', 'low'];
    const problems: string[] = [];
    let patterns = 0;
    let runs = 0;

    for (const count of [2, 3, 4]) {
      const ids = ['a', 'b', 'c', 'd'].slice(0, count);
      const pairs = ids.flatMap((from) => ids.filter((to) => to !== from).map((to) => interrupts(from, to)));

      // Every order with ties: each choice of words that uses an unbroken run from the first word.
      const orders: Priority[][] = [];
      for (let n = 0; n < count ** count; n++) {
        const ranks = ids.map((_, i) => Math.floor(n / count ** i) % count);
        if (ranks.every((rank) => rank === 0 || ranks.includes(rank - 1))) orders.push(ranks.map((r) => words[r]));
      }

      for (let bits = 0; bits < 2 ** pairs.length; bits++) {
        patterns++;
        const pattern = pairs.filter((_, i) => bits & (1 << i));
        const direct = (from: string, to: string): boolean =>
          pattern.some((p) => p.interrupterId === from && p.interruptedId === to);
        // Who interrupts whom directly or through others, worked out apart from the rule under test.
        const reaches = new Set(pattern.map((p) => p.interrupterId + p.interruptedId));
        for (const via of ids) for (const from of ids) for (const to of ids) {
          if (reaches.has(from + via) && reaches.has(via + to)) reaches.add(from + to);
        }

        for (const order of orders) {
          runs++;
          const { speak, held } = settleWhoSpeaks(ids.map((id, i) => person(id, i, order[i])), pattern);
          const report = (what: string): void => {
            problems.push(`${what}: ${pattern.map((p) => p.interrupterId + '>' + p.interruptedId).join(' ')} [${order.join(' ')}]`);
          };
          if (speak.length + held.size !== count || speak.some((id) => held.has(id))) {
            report('someone is neither speaking nor held, or both');
          }
          for (const [id, by] of held) {
            if (by.length === 0 || by.some((holder) => !speak.includes(holder) || !direct(holder, id))) {
              report(`${id} is held by someone who does not speak or does not interrupt them`);
            }
          }
          // Two speakers may stand in an interruption only inside a circle.
          for (const from of speak) for (const to of speak) {
            if (direct(from, to) && !reaches.has(to + from)) report(`${to} speaks over ${from}`);
          }
        }
      }
    }

    expect(problems.slice(0, 5)).toEqual([]);
    expect({ patterns, runs }).toEqual({ patterns: 4 + 64 + 4096, runs: 4 * 3 + 64 * 13 + 4096 * 75 });
  });
});

describe('chooseOwnLine', () => {
  const goal = (goalId: string, priority: Priority) => line({ kind: 'goal', goalId }, priority);
  const reaction = (rowId: string, priority: Priority) => line({ kind: 'reaction', rowId }, priority);
  const thread = (priority: Priority) => line({ kind: 'thread', threadKey: 't', partnerId: 'player' }, priority);

  it('takes the highest priority, whatever its source', () => {
    const high = goal('g', 'high');
    expect(chooseOwnLine([reaction('r', 'medium'), thread('low'), high])).toBe(high);
  });

  it('between equal words takes a reaction, then a thread, then a goal', () => {
    const r = reaction('r', 'medium');
    const t = thread('medium');
    const g = goal('g', 'medium');
    expect(chooseOwnLine([g, t, r])).toBe(r);
    expect(chooseOwnLine([g, t])).toBe(t);
  });

  it('between equal lines of one kind takes the first in file order', () => {
    const first = goal('first', 'medium');
    expect(chooseOwnLine([first, goal('second', 'medium')])).toBe(first);
  });

  it('gives nothing when there are no lines', () => {
    expect(chooseOwnLine([])).toBeUndefined();
  });
});

describe('chooseCutIns', () => {
  const choose = (people: SpeakerOnTurn[], pattern: Interruption[], firstHeld: string[]): Interruption[] =>
    chooseCutIns(settleWhoSpeaks(people, pattern), people, new Set(firstHeld));

  it('cuts in on a person on the turn they are first held, and not after', () => {
    const people = [person('william', 0), person('alice', 1)];
    const pattern = [interrupts('william', 'alice')];
    expect(choose(people, pattern, ['alice'])).toEqual(pattern);
    expect(choose(people, pattern, [])).toEqual([]);
  });

  it('one interrupter cuts in once, on the highest-priority person first held', () => {
    const people = [person('william', 0), person('alice', 1), person('cara', 2, 'high'), person('dan', 3, 'critical')];
    const pattern = [interrupts('william', 'alice'), interrupts('william', 'cara'), interrupts('william', 'dan')];
    // Dan was held before this turn, so Cara is the highest of those first held.
    expect(choose(people, pattern, ['alice', 'cara'])).toEqual([interrupts('william', 'cara')]);
  });

  it('two interrupters each cut in on the person they held back, in speaking order', () => {
    const people = [person('a', 0), person('b', 1), person('c', 2, 'high'), person('d', 3)];
    expect(choose(people, [interrupts('a', 'b'), interrupts('c', 'd')], ['b', 'd']))
      .toEqual([interrupts('c', 'd'), interrupts('a', 'b')]);
  });

  it('two interrupters of one person: only the one who held them back cuts in', () => {
    const people = [person('a', 0), person('b', 1, 'high'), person('c', 2)];
    expect(choose(people, [interrupts('a', 'c'), interrupts('b', 'c')], ['c'])).toEqual([interrupts('b', 'c')]);
  });

  it('someone who only answered the player does not cut in', () => {
    const people = [person('william', 0, 'medium', { answeredPlayer: true }), person('alice', 1)];
    expect(choose(people, [interrupts('william', 'alice')], ['alice'])).toEqual([]);
  });
});
