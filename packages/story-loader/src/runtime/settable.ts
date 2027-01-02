/**
 * The `settable` adjective (ADR-371 D3): a thing whose reversible states are
 * a dial. The platform's setting action finds an implementation on the
 * target; this section supplies it — one ADR-090 capability behavior shared
 * by every settable thing, keyed on a marker trait this section adds to each.
 *
 * The behavior reads the thing's own `states` from the IR, accepts a typed
 * value that names one of them (spaces and hyphens equal), writes the same
 * world-state entry `change <thing> to <state>` writes, and reports
 * `if.event.set`. Refusals are fully-qualified message ids (stdlib CLAUDE.md
 * capability-effect rule) with the values as a list phrase for lang-en-us.
 *
 * Public interface: SettableSection, ChordSettableTrait.
 * Owner context: @sharpee/story-loader / runtime
 */

import type { Phrase } from '@sharpee/if-domain';
import {
  type CapabilityBehavior,
  type CapabilityEffect,
  type CapabilitySharedData,
  type CapabilityValidationResult,
  type IFEntity,
  type ITrait,
  WorldModel
} from '@sharpee/world-model';
import { nounPhraseFor } from '@sharpee/stdlib';
import { dialOf, type IRStateGroup } from '@sharpee/chord';
import { LoadError } from '../errors.js';
import { stateGroupKey } from '../state-keys.js';
import type { RuntimeCore } from './core.js';

/** The setting action's id, as the platform declares it. */
const SETTING_ACTION_ID = 'if.action.setting';

/** Marker trait carried by every `settable` thing; claims the setting capability. */
export class ChordSettableTrait implements ITrait {
  static readonly type = 'chord.settable';
  static readonly capabilities = [SETTING_ACTION_ID] as const;
  readonly type = ChordSettableTrait.type;
}

/** A typed value in the state register: lowercased, spaces as hyphens. */
function normalizeValue(value: unknown): string | undefined {
  if (typeof value !== 'string') return undefined;
  const text = value.trim().toLowerCase().replace(/\s+/g, '-');
  return text ? text : undefined;
}

/** A noun-phrase-free list of the state words, for the `{values}` param. */
function valuesPhrase(states: readonly string[]): Phrase {
  return {
    kind: 'list',
    conj: 'or',
    items: states.map((s) => ({ kind: 'literal', text: s } as Phrase)),
  } as Phrase;
}

export class SettableSection {
  constructor(private readonly core: RuntimeCore) {}

  /**
   * Mark every settable thing and register the shared behavior (once per
   * world — the registry is idempotent, last wins).
   * @param world the world the loader built
   */
  bindSettable(world: WorldModel): void {
    const settable = this.core.ir.entities.filter((e) => e.traits.some((t) => t.name === 'settable'));
    if (settable.length === 0) return;
    for (const irEntity of settable) {
      const entity = world.getEntity(irEntity.id);
      if (entity && !entity.has(ChordSettableTrait.type)) entity.add(new ChordSettableTrait());
    }
    world.registerCapabilityBehavior(ChordSettableTrait.type, SETTING_ACTION_ID, this.buildBehavior());
  }

  /** The thing's dial: its own reversible group, which the compiler makes sure is there. */
  private dialOf(entity: IFEntity): IRStateGroup {
    const dial = dialOf(this.core.ir.entities.find((e) => e.id === entity.id)?.stateGroups ?? []);
    if (!dial) throw new LoadError(`\`${entity.name}\` is settable and has no reversible \`states\` line of its own.`);
    return dial;
  }

  private buildBehavior(): CapabilityBehavior {
    const section = this;
    return {
      validate(entity: IFEntity, _world: WorldModel, _actorId: string, shared: CapabilitySharedData): CapabilityValidationResult {
        const { states } = section.dialOf(entity);
        // The setting action seeds the typed value (ADR-371 D3).
        const typed = shared.value;
        if (typed === undefined) {
          return { valid: false, error: `${SETTING_ACTION_ID}.no_value`, params: { target: section.nounPhrase(entity) } };
        }
        const value = normalizeValue(typed);
        if (!value || !states.includes(value)) {
          return {
            valid: false,
            error: `${SETTING_ACTION_ID}.not_a_setting`,
            params: { target: section.nounPhrase(entity), values: valuesPhrase(states) },
          };
        }
        shared.resolvedValue = value;
        return { valid: true };
      },

      execute(entity: IFEntity, world: WorldModel, _actorId: string, shared: CapabilitySharedData): void {
        if (typeof shared.resolvedValue === 'string') {
          // The same entry `change <thing> to <state>` writes; `settable`
          // requires a reversible set, so no forward-march check applies.
          world.setStateValue(stateGroupKey(entity.id, section.dialOf(entity).name), shared.resolvedValue);
        }
      },

      report(entity: IFEntity, _world: WorldModel, actorId: string, shared: CapabilitySharedData): CapabilityEffect[] {
        return [{
          type: 'if.event.set',
          payload: {
            messageId: `${SETTING_ACTION_ID}.set`,
            params: { target: section.nounPhrase(entity), value: shared.resolvedValue },
            targetId: entity.id,
            targetName: entity.name,
            actorId,
            value: shared.resolvedValue,
          },
        }];
      },

      blocked(entity: IFEntity, _world: WorldModel, _actorId: string, error: string, shared: CapabilitySharedData): CapabilityEffect[] {
        return [{
          type: 'if.event.set_blocked',
          payload: {
            messageId: error,
            params: { target: section.nounPhrase(entity), values: valuesPhrase(section.dialOf(entity).states), value: shared.value },
            targetId: entity.id,
            targetName: entity.name,
            reason: error,
          },
        }];
      },
    };
  }

  /** The target as an entity-valued param (ADR-158), through stdlib's bridge. */
  private nounPhrase(entity: IFEntity): unknown {
    return nounPhraseFor(entity);
  }
}
