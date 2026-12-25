// packages/world-model/src/traits/acute-hearing/acuteHearingTrait.ts

import { ITrait } from '../trait.js';
import { TraitType } from '../trait-types.js';

/**
 * Acute hearing marks an actor that hears through every exit and wall,
 * whether or not the story marked the way as audible (ADR-401 D1).
 *
 * It is the hearing counterpart of `NightVisionTrait`: a fact about the
 * hearer, with no data. Its carrier hears sounds without also carrying
 * `ListenerTrait`. Loudness, doors and walls still limit how far it hears.
 *
 * Read by `HearingBehavior`.
 *
 * Public interface: AcuteHearingTrait.
 * Owner context: `@sharpee/world-model` — sensory traits.
 */
export class AcuteHearingTrait implements ITrait {
  static readonly type = TraitType.ACUTE_HEARING;
  readonly type = TraitType.ACUTE_HEARING;
}
