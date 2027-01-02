/**
 * derived.ts — the runtime's derived section.
 *
 * Derived properties: `dark while` rooms, hidden exits (an exit line's
 * `while`, ADR-378 D3) and blocked exits registered as live world
 * evaluators consulted at every read — nothing is stamped and nothing
 * recomputes — and the refusal phrase a blocked exit renders at refusal
 * time. A hidden two-way exit is hidden from both ends: the inferred
 * reverse registers the same condition.
 *
 * Public interface: DerivedSection.
 * Owner context: @sharpee/story-loader (one section of the Chord runtime).
 *
 * References:
 * - ADR-335 D1 — one module per runtime section over a shared core.
 * - ADR-378 D3 — `exit.hidden.<room>.<key>`, read before blocking by the home.
 */
import { type IREntity, type IRPhraseVariant } from '@sharpee/chord';
import { exitBlockedKey, exitHiddenKey, exitMessageKey } from '@sharpee/stdlib';
import { darkKey, exitLineKey, type ExitKey, WorldModel } from '@sharpee/world-model';
import { exitKeyOfWord as exitKeyOf } from '../direction-words.js';

import { CHORD_OCCURRENCE_PREFIX } from '../state-keys.js';
import { waysOf, type Way } from '../build/exit-lines.js';
import { filledText } from '../text-values.js';
import type { RuntimeCore } from './core.js';

export class DerivedSection {
  constructor(private readonly core: RuntimeCore) {}

  /**
   * ADR-240 D2/D3: register every derived property as a named world-evaluator.
   * `dark while` rooms register on `dark.<roomId>`; EVERY blocked exit —
   * conditional or not (a constant-true predicate) — registers on
   * `exit.blocked.<roomId>.<direction>`, with its refusal message on
   * `exit.message.*` resolved AT REFUSAL TIME (phrase strategies vary per
   * attempt). Registration is idempotent per world; re-binding re-registers.
   */
  registerDerivedEvaluators(world: WorldModel): void {
    for (const { entity, condition } of this.derivedDarkRooms()) {
      const worldId = entity.id;
      world.registerEvaluator(darkKey(worldId), (w) =>
        this.core.evaluator.evalCondition(condition, { world: w as WorldModel }),
      );
    }

    // ADR-378 D3: an exit that exists only while its condition holds. The
    // key answers "hidden now?", so it is the condition's negation; a
    // two-way exit's inferred reverse carries the same condition.
    // A direction may have several lines (ADR-423 change 20): it is hidden
    // while none of them holds, and a way back while none of the lines that
    // make it does. The first that holds is the way.
    for (const { room, key, ways } of waysOf(this.core.ir).values()) {
      if (ways.every(({ exit }) => !exit.condition)) continue;
      const holds = ({ exit, writer }: Way, w: WorldModel): boolean =>
        !exit.condition || this.core.evaluator.evalCondition(exit.condition, { world: w, it: writer });
      world.registerEvaluator(exitHiddenKey(room, key), (w) => !ways.some((way) => holds(way, w as WorldModel)));
      const lines = this.core.host.exitLinesOf?.(room, key);
      if (lines) world.registerEvaluator(exitLineKey(room, key), (w) => lines.find((line) => holds(line, w as WorldModel))?.info);
    }

    for (const irEntity of this.core.ir.entities) {
      if (irEntity.blockedExits.length === 0) continue;
      const worldId = irEntity.id;
      // GH #315: the evaluator registry is one-value-per-key (idempotent
      // last-wins, ADR-240 D6), so a direction's N blocked lines must compose
      // into ONE registration per key — registering per line silently kept
      // only the last. Group by direction, declaration order preserved.
      const byDirection = new Map<ExitKey, typeof irEntity.blockedExits>();
      for (const blocked of irEntity.blockedExits) {
        const direction = exitKeyOf(blocked.direction);
        if (!direction) continue;
        const group = byDirection.get(direction);
        if (group) group.push(blocked);
        else byDirection.set(direction, [blocked]);
      }
      for (const [direction, arms] of byDirection) {
        // One arm selection per (room, direction): first line in declaration
        // order whose condition holds; a condition-less line is the always-true
        // fallback (the mergeArms idiom). Both keys below are views of this one
        // selection, so the blocked boolean and the refusal phrase cannot drift.
        const selectArm = (w: WorldModel) =>
          arms.find(
            (arm) => !arm.condition || this.core.evaluator.evalCondition(arm.condition, { world: w, it: irEntity.id }),
          );
        world.registerEvaluator(
          exitBlockedKey(worldId, direction),
          (w) => selectArm(w as WorldModel) !== undefined,
        );
        world.registerEvaluator(exitMessageKey(worldId, direction), (w) => {
          const arm = selectArm(w as WorldModel) ?? arms[0];
          return this.blockedPhraseText(arm.phraseKey, w as WorldModel);
        });
      }
    }
  }

  private derivedDarkRooms(): Array<{ entity: IREntity; condition: NonNullable<IREntity['traits'][number]['condition']> }> {
    const out = [];
    for (const entity of this.core.ir.entities) {
      for (const trait of entity.traits) {
        if (trait.name === 'dark' && trait.condition) out.push({ entity, condition: trait.condition });
      }
    }
    return out;
  }

  /**
   * Blocked-exit refusal text, resolved AT REFUSAL TIME (ADR-240 D6): a
   * multi-variant phrase honors its strategy per attempt — `randomly`
   * through the seeded story RNG, `cycling`/`stopping`/`first-time`
   * through a world-state counter, `sticky` through a stored pick — so
   * refusal text varies exactly as ADR-211 phrase semantics intend.
   */
  blockedPhraseText(key: string, world: WorldModel): string {
    const phrase = this.core.ir.phrases.locales[this.core.ir.phrases.defaultLocale]?.[key];
    if (!phrase) return '';
    const variants = phrase.variants;
    const said = (variant: IRPhraseVariant): string => filledText(variant, this.core.evaluator, { world });
    if (variants.length <= 1) return variants[0] ? said(variants[0]) : '';

    const stateKey = `${CHORD_OCCURRENCE_PREFIX}blocked.${key}`;
    switch (phrase.strategy) {
      case 'randomly':
        return said(variants[this.core.evaluator.pickIndex(variants.length, world)]);
      case 'sticky': {
        const stored = world.getStateValue(stateKey);
        if (typeof stored === 'number') return said(variants[stored]);
        const pick = this.core.evaluator.pickIndex(variants.length, world);
        world.setStateValue(stateKey, pick);
        return said(variants[pick]);
      }
      case 'stopping': {
        const n = (world.getStateValue(stateKey) as number | undefined) ?? 0;
        world.setStateValue(stateKey, Math.min(n + 1, variants.length - 1));
        return said(variants[Math.min(n, variants.length - 1)]);
      }
      case 'first-time': {
        const n = (world.getStateValue(stateKey) as number | undefined) ?? 0;
        world.setStateValue(stateKey, n + 1);
        return said(variants[n === 0 ? 0 : Math.min(1, variants.length - 1)]);
      }
      case 'cycling':
      default: {
        const n = (world.getStateValue(stateKey) as number | undefined) ?? 0;
        world.setStateValue(stateKey, n + 1);
        return said(variants[n % variants.length]);
      }
    }
  }

  // `recomputeDerived` and its trigger wiring are gone: the registered
  // evaluators above are consulted live at every read; there is no cached
  // derivation left to refresh.
}
