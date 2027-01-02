/**
 * Conscience pressure bookkeeping (ADR-318 D8) — the deposit/drain half
 * the pure arbiter never touches.
 *
 * Guilt is the ledger of the arbiter's defeats: every live principle that
 * loses an arbitration deposits pressure. The curve and its rates are
 * runtime-owned (rule 4); the bands move monotonically upward under
 * deposits (D11: ordering, not scheduling, is the testable fact).
 *
 * Public interface: startingPressure, depositPressure, drainPressure, pressureBandFor,
 *   BandTransition.
 * Owner context: @sharpee/character / arbiter
 */

import { CharacterModelTrait, type PressureBand, type PressureState } from '@sharpee/world-model';
import type { ArbiterVerdict } from './arbiter-types.js';

/** Pressure added per defeated principle (runtime-owned curve). */
const DEPOSIT_PER_DEFEAT = 15;

/** Band thresholds on the 0..100 curve (runtime-owned). */
const BURDENED_AT = 30;
const BREAKING_AT = 70;

/** A band change produced by a deposit or drain — author-channel material (D11). */
export interface BandTransition {
  from: PressureBand;
  to: PressureBand;
}

/**
 * The band a curve value falls in. Monotonic in value — deposits can only
 * hold or climb the band, never lower it (D11's ordering contract).
 *
 * @param value - Curve value, 0..100
 * @returns The band word
 */
export function pressureBandFor(value: number): PressureBand {
  if (value >= BREAKING_AT) return 'breaking';
  if (value >= BURDENED_AT) return 'burdened';
  return 'clear';
}

/**
 * The pressure somebody begins the story with (ADR-318 D8, ADR-423 change
 * 37): the bottom of the burdened band when they are burdened by anything,
 * and none otherwise. Two burdens weigh the same as one.
 *
 * @param burdens - The topics they are `burdened by`
 */
export function startingPressure(burdens: readonly string[]): PressureState {
  return burdens.length > 0 ? { value: BURDENED_AT, band: pressureBandFor(BURDENED_AT) } : { value: 0, band: 'clear' };
}

/**
 * Deposit pressure for a verdict's defeats onto the trait (D8). No
 * defeats → no mutation. Sensitivity is personality: `remorseful` doubles
 * each deposit, `untroubled` quarters it (runtime-owned scaling of the
 * existing adjective machinery).
 *
 * @param trait - The character's trait (mutated: pressure value + band)
 * @param verdict - The arbitration whose defeats deposit
 * @returns The band transition if the deposit crossed one, else undefined
 */
export function depositPressure(
  trait: CharacterModelTrait,
  verdict: ArbiterVerdict,
): BandTransition | undefined {
  if (verdict.defeats.length === 0) return undefined;

  let perDefeat = DEPOSIT_PER_DEFEAT;
  if ((trait.personality['remorseful'] ?? 0) > 0) perDefeat *= 2;
  if ((trait.personality['untroubled'] ?? 0) > 0) perDefeat /= 4;

  const from = trait.pressure.band;
  const value = Math.min(100, trait.pressure.value + perDefeat * verdict.defeats.length);
  const to = pressureBandFor(value);
  trait.setPressure(value, to);

  return to !== from ? { from, to } : undefined;
}

/**
 * Drain the curve on a discharge — confession ends the losing collisions
 * (D8). Resets value and band ONLY. The ledger is deliberately untouched
 * (seam-3 per-audience ruling 2026-08-16): a pin releases when its own
 * audience gets the truth — told (recordClaimDelivery's release branch)
 * or caught (the caught-lying face-act, ruled-but-dormant) — or on an
 * authored break (`trait.unpinLedger`). A global unpin here would
 * silently evaporate maintained lies to absent audiences, which D9
 * forbids. Being broken is a state only an author writes.
 *
 * @param trait - The character's trait (mutated: pressure reset)
 * @returns The band transition if the drain crossed one, else undefined
 */
export function drainPressure(trait: CharacterModelTrait): BandTransition | undefined {
  const from = trait.pressure.band;
  trait.setPressure(0, 'clear');
  return from !== 'clear' ? { from, to: 'clear' } : undefined;
}
