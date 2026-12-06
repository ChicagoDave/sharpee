/**
 * turn-pacer.test.ts — how the replay driver waits for the next turn.
 *
 * Derived from the Behavior Statement: a wait is answered by the next turn;
 * after a driver fence, a turn that lands before the driver waits is kept
 * for that wait (the stalled visit: the opening delivered in the fence's own
 * batch); the hold ends at the driver's first wait; a turn landing with no
 * hold and no wait is forgotten; a wait that timed out is never answered.
 *
 * Owner context: tools/ide — the testing play surface's replay driver.
 */
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TurnPacer } from '../src/turn-pacer';

/** Whether a promise has settled, and to what, without waiting on a timer. */
async function settledValue(promise: Promise<boolean>): Promise<boolean | 'pending'> {
  const pending = Symbol('pending');
  const first = await Promise.race([promise, Promise.resolve(pending)]);
  return first === pending ? 'pending' : (first as boolean);
}

beforeEach(() => { vi.useFakeTimers(); });
afterEach(() => { vi.useRealTimers(); });

describe('a wait registered before its turn', () => {
  it('is answered when the turn lands', async () => {
    const turns = new TurnPacer();
    const wait = turns.next(15_000);
    expect(await settledValue(wait)).toBe('pending');

    turns.landed();

    expect(await settledValue(wait)).toBe(true);
  });

  it('answers false when no turn lands inside the timeout', async () => {
    const turns = new TurnPacer();
    const wait = turns.next(15_000);

    vi.advanceTimersByTime(14_999);
    expect(await settledValue(wait)).toBe('pending');
    vi.advanceTimersByTime(1);

    expect(await settledValue(wait)).toBe(false);
  });

  it('a wait that timed out is not answered by a later turn, and the next wait needs its own', async () => {
    const turns = new TurnPacer();
    const first = turns.next(1_000);
    vi.advanceTimersByTime(1_000);
    expect(await settledValue(first)).toBe(false);

    turns.landed();   // nobody is waiting, and no hold is open: forgotten
    const second = turns.next(1_000);

    expect(await settledValue(second)).toBe('pending');
    turns.landed();
    expect(await settledValue(second)).toBe(true);
  });
});

describe('after a driver fence — the opening can land before the driver waits', () => {
  it('a turn that lands before the wait is kept, and the wait is answered at once', async () => {
    const turns = new TurnPacer();

    // One batch from the host: the fence, then the opening, in one script run.
    turns.holdForDriver();
    turns.landed();
    // Only now does the driver's code after its fence wait run.
    const wait = turns.next(15_000);

    expect(await settledValue(wait)).toBe(true);
    // Not by the clock: no timer was advanced.
    expect(vi.getTimerCount()).toBe(0);
  });

  it('a turn that lands after the wait is answered the ordinary way', async () => {
    const turns = new TurnPacer();
    turns.holdForDriver();
    const wait = turns.next(15_000);
    expect(await settledValue(wait)).toBe('pending');

    turns.landed();

    expect(await settledValue(wait)).toBe(true);
  });

  it('the hold ends at the first wait: a later turn with nobody waiting is not kept', async () => {
    const turns = new TurnPacer();
    turns.holdForDriver();
    turns.landed();
    expect(await settledValue(turns.next(15_000))).toBe(true);

    turns.landed();   // a turn after the hold closed, with no wait registered
    const next = turns.next(15_000);

    expect(await settledValue(next)).toBe('pending');
  });

  it('keeps one turn, not a count: the wait after the kept one needs its own turn', async () => {
    const turns = new TurnPacer();
    turns.holdForDriver();
    turns.landed();
    turns.landed();

    expect(await settledValue(turns.next(15_000))).toBe(true);
    expect(await settledValue(turns.next(15_000))).toBe('pending');
  });

  it('release drops a kept turn, so the next operation does not start with one', async () => {
    const turns = new TurnPacer();
    turns.holdForDriver();
    turns.landed();

    turns.release();
    const wait = turns.next(15_000);

    expect(await settledValue(wait)).toBe('pending');
  });

  it('a new fence forgets what an earlier hold kept', async () => {
    const turns = new TurnPacer();
    turns.holdForDriver();
    turns.landed();

    turns.holdForDriver();
    const wait = turns.next(15_000);

    expect(await settledValue(wait)).toBe('pending');
  });
});

describe('with no fence', () => {
  it('a turn the author played before any wait is forgotten', async () => {
    const turns = new TurnPacer();
    turns.landed();
    turns.landed();

    const wait = turns.next(15_000);

    expect(await settledValue(wait)).toBe('pending');
    vi.advanceTimersByTime(15_000);
    expect(await settledValue(wait)).toBe(false);
  });
});
