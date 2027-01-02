/**
 * FeelingBehavior: what does this person feel toward that, now? (ADR-423 D12)
 *
 * The one home for that question, a system under ADR-379. A feeling comes from
 * one of three places: a plain line or `make`, which the character model
 * keeps; a line with a `while`, which holds while its condition does; and an
 * influence, which gives it for as long as it is on the person. This puts the
 * three together, and where two give the same feeling the stronger counts. It
 * changes nothing: the model's own `feel` and `stopFeeling` change the first,
 * and nothing can end the other two but their cause.
 *
 * Public interface: FeelingBehavior, FeelingReader, HeldFeeling,
 * ConditionalFeeling.
 * Owner context: `@sharpee/world-model`, the character model.
 */

import type { IFEntity } from '../entities/if-entity.js';
import { TraitType } from '../traits/trait-types.js';
import {
  FEELING_STRENGTHS,
  type FeelingStrength,
  type FeelingWord,
} from '../traits/character-model/character-vocabulary.js';
import type { CharacterModelTrait } from '../traits/character-model/characterModelTrait.js';
import type { WorldModel } from './WorldModel.js';

/** One feeling a person has toward a target, and its strength. */
export interface HeldFeeling {
  readonly feeling: FeelingWord;
  readonly strength: FeelingStrength;
}

/** A feeling a person has only while its condition holds. */
export interface ConditionalFeeling extends HeldFeeling {
  /** An entity id, or `eventFeelingTarget(topic)` for an event. */
  readonly target: string;
  /** Whether the condition holds now. It is asked each time, and never kept. */
  readonly holds: () => boolean;
}

/** One person's feelings, for a reader that has no world. */
export interface FeelingReader {
  /** Whether they have a feeling toward a target, at any strength. */
  has(target: string, feeling: FeelingWord): boolean;
  /** Every feeling toward a target; empty when they are neutral. */
  toward(target: string): readonly HeldFeeling[];
  /** Everything they have a feeling about. */
  targets(): readonly string[];
}

export class FeelingBehavior {
  /**
   * Every feeling a person has toward a target now.
   *
   * @param person who feels it
   * @param target an entity id, or `eventFeelingTarget(topic)` for an event
   * @param world the world
   * @returns each feeling once, at its strongest; empty when they are neutral
   *   or have no character model
   */
  static toward(person: IFEntity, target: string, world: WorldModel): HeldFeeling[] {
    const strongest = new Map<FeelingWord, FeelingStrength>();
    for (const one of this.given(person, world)) {
      if (one.target !== target) continue;
      const known = strongest.get(one.feeling);
      const isWeaker = known !== undefined && FEELING_STRENGTHS.indexOf(one.strength) <= FEELING_STRENGTHS.indexOf(known);
      if (isWeaker || !one.holds()) continue;
      strongest.set(one.feeling, one.strength);
    }
    return [...strongest].map(([feeling, strength]) => ({ feeling, strength }));
  }

  /**
   * Whether a person has a feeling toward a target now, at any strength.
   *
   * @param person who is asked about
   * @param target as `toward` takes it
   * @param feeling the feeling asked about
   * @param world the world
   */
  static has(person: IFEntity, target: string, feeling: FeelingWord, world: WorldModel): boolean {
    return this.given(person, world).some((one) => one.target === target && one.feeling === feeling && one.holds());
  }

  /**
   * One person's feelings, for a reader that is handed no world.
   *
   * @param person who is asked about
   * @param world the world
   * @returns a reader that answers from the world as it is when asked
   */
  static of(person: IFEntity, world: WorldModel): FeelingReader {
    return {
      has: (target, feeling) => this.has(person, target, feeling, world),
      toward: (target) => this.toward(person, target, world),
      targets: () => [...new Set(this.given(person, world).filter((one) => one.holds()).map((one) => one.target))],
    };
  }

  /**
   * Only what a plain line or a `make` gave, for a model that stands in no
   * world: a builder's output, or a test's.
   *
   * @param trait the model
   */
  static own(trait: CharacterModelTrait): FeelingReader {
    return {
      has: (target, feeling) => trait.hasFeeling(target, feeling),
      toward: (target) => trait.feelingsToward(target),
      targets: () => Object.keys(trait.feelings),
    };
  }

  /** Everything that gives a person a feeling, whether or not it holds now. */
  private static given(person: IFEntity, world: WorldModel): ConditionalFeeling[] {
    const trait = person.get(TraitType.CHARACTER_MODEL) as CharacterModelTrait | undefined;
    if (!trait) return [];
    const always = (): boolean => true;
    const own = Object.entries(trait.feelings).flatMap(([target, held]) =>
      (Object.entries(held) as [FeelingWord, FeelingStrength][]).map(([feeling, strength]) => ({ target, feeling, strength, holds: always })));
    // A record with a `target` rides whoever exerts the influence, for somebody with no model.
    const influenced = trait.influencesInForce
      .filter((record) => record.target === undefined && record.status !== 'resisted')
      .flatMap((record) => (record.feelings ?? [])
        .filter((one) => one.target !== person.id)
        .map((one) => ({ ...one, holds: always })));
    return [...own, ...influenced, ...world.getConditionalFeelings(person.id)];
  }
}
