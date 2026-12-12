/**
 * turn-pacer.ts — how the replay driver waits for the next turn to land.
 *
 * Purpose: the driver types one command and waits for its turn before typing
 *   the next, so the wait is normally registered before the turn can arrive.
 *   A fresh boot is the exception. The driver types `restart` and waits for
 *   the fence, and the new game's opening follows the fence with nothing
 *   typed for it. The host relays records in batches and a batch is delivered
 *   in one script run, so the opening can land in the same run as the fence,
 *   before the driver's code after its fence wait has had a turn to run. A
 *   wait registered after that would never be answered, and the boot would
 *   stall for its whole timeout with the engine already where it should be.
 *
 *   So a driver fence opens a hold: a turn that lands while the driver has
 *   not yet waited is kept, and the driver's next wait takes it at once.
 *
 * Invariants:
 *   - The hold ends at the driver's first wait after the fence, whether or
 *     not a turn was kept. A turn the author plays later is never kept, so no
 *     later wait is answered by a turn that landed before it was typed for.
 *   - At most one turn is kept: only the opening arrives unasked.
 *
 * Public interface: TurnPacer (holdForDriver, landed, next, release).
 * Owner context: tools/ide — the testing play surface's replay driver.
 */

export class TurnPacer {
  /** The driver's waits, each answered by the next turn to land. */
  private waiters: Array<() => void> = [];
  /** A driver fence has arrived and the driver has not waited since. */
  private holding = false;
  /** A turn landed during the hold and is kept for the driver's next wait. */
  private kept = false;

  /**
   * A driver fence arrived: a turn that lands from now until the driver's
   * next wait is kept for that wait.
   */
  holdForDriver(): void {
    this.holding = true;
    this.kept = false;
  }

  /**
   * A turn landed. It answers every wait registered; with none registered it
   * is kept only while a driver fence's hold is open, and otherwise forgotten.
   */
  landed(): void {
    if (this.waiters.length > 0) {
      const waiters = this.waiters;
      this.waiters = [];
      for (const answer of waiters) answer();
      return;
    }
    if (this.holding) this.kept = true;
  }

  /**
   * Waits for the next turn to land.
   *
   * @param timeoutMs how long to wait
   * @returns true when a turn landed, or had landed since the driver's fence;
   *   false when none did inside the timeout
   */
  next(timeoutMs: number): Promise<boolean> {
    const kept = this.kept;
    this.holding = false;
    this.kept = false;
    if (kept) return Promise.resolve(true);
    return new Promise((resolve) => {
      const answer = (): void => { clearTimeout(timer); resolve(true); };
      const timer = setTimeout(() => {
        this.waiters = this.waiters.filter((each) => each !== answer);
        resolve(false);
      }, timeoutMs);
      this.waiters.push(answer);
    });
  }

  /** The driver's operation is over: nothing is held and nothing is kept for a later one. */
  release(): void {
    this.holding = false;
    this.kept = false;
  }
}
