/**
 * Wired-action registry (ADR-228 D5).
 *
 * The descriptor table: every standard action's `ActionLifecycleDescriptor`,
 * collected in one place, plus the set of interceptor-consulting action ids
 * derived mechanically from it. The table IS the source of truth — an action
 * is "wired" iff its descriptor appears here, and the id set is never
 * hand-maintained. Consumers (the Chord story-loader's load-time fail-fast,
 * tooling, tests) read the derived set to decide whether an interceptor
 * registered under a given action id will ever be consulted.
 *
 * Public interface: `actionLifecycleDescriptors`,
 * `interceptorConsultingActionIds`, `counterpartActionIds`, `lifecycleDescriptorFor`.
 * Owner: stdlib standard-action infrastructure (ADR-228).
 *
 * NOTE: this module is deliberately NOT exported from `./index.ts` (the
 * lifecycle barrel) — actions import that barrel, and this module imports
 * the actions, so routing it through the barrel would create an import
 * cycle. It is exported from the actions barrel (`../index.ts`) instead.
 */

import { ActionLifecycleDescriptor } from './descriptor.js';

import { answeringLifecycle } from '../standard/answering/answering.js';
import { askingLifecycle } from '../standard/asking/asking.js';
import { attackingLifecycle } from '../standard/attacking/attacking.js';
import { climbingLifecycle } from '../standard/climbing/climbing.js';
import { closingLifecycle } from '../standard/closing/closing.js';
import { diggingLifecycle } from '../standard/digging/digging.js';
import { cuttingLifecycle } from '../standard/cutting/cutting.js';
import { drinkingLifecycle } from '../standard/drinking/drinking.js';
import { droppingLifecycle } from '../standard/dropping/dropping.js';
import { eatingLifecycle } from '../standard/eating/eating.js';
import { enteringLifecycle } from '../standard/entering/entering.js';
import { examiningLifecycle } from '../standard/examining/examining.js';
import { exitingLifecycle } from '../standard/exiting/exiting.js';
import { givingLifecycle } from '../standard/giving/giving.js';
import { goingLifecycle } from '../standard/going/going.js';
import { hidingLifecycle } from '../standard/hiding/hiding.js';
import { insertingLifecycle } from '../standard/inserting/inserting.js';
import { listeningLifecycle } from '../standard/listening/listening.js';
import { lockingLifecycle } from '../standard/locking/locking.js';
import { openingLifecycle } from '../standard/opening/opening.js';
import { pullingLifecycle } from '../standard/pulling/pulling.js';
import { pushingLifecycle } from '../standard/pushing/pushing.js';
import { puttingLifecycle } from '../standard/putting/putting.js';
import { sayingGoodbyeLifecycle } from '../standard/saying-goodbye/saying-goodbye.js';
import { readingLifecycle } from '../standard/reading/reading.js';
import { removingLifecycle } from '../standard/removing/removing.js';
import { searchingLifecycle } from '../standard/searching/searching.js';
import { showingLifecycle } from '../standard/showing/showing.js';
import { smellingLifecycle } from '../standard/smelling/smelling.js';
import { switchingOffLifecycle } from '../standard/switching_off/switching_off.js';
import { switchingOnLifecycle } from '../standard/switching_on/switching_on.js';
import { takingLifecycle } from '../standard/taking/taking.js';
import { takingOffLifecycle } from '../standard/taking_off/taking-off.js';
import { talkingLifecycle } from '../standard/talking/talking.js';
import { tellingLifecycle } from '../standard/telling/telling.js';
import { throwingLifecycle } from '../standard/throwing/throwing.js';
import { touchingLifecycle } from '../standard/touching/touching.js';
import { sleepingLifecycle } from '../standard/sleeping/sleeping.js';
import { wakingLifecycle } from '../standard/waking/waking.js';
import { turningLifecycle } from '../standard/turning/turning.js';
import { unlockingLifecycle } from '../standard/unlocking/unlocking.js';
import { wearingLifecycle } from '../standard/wearing/wearing.js';
// ADR-370: stock verbs without an object side
import { jumpingLifecycle } from '../standard/jumping/jumping.js';
import { kissingLifecycle } from '../standard/kissing/kissing.js';
import { rememberingLifecycle } from '../standard/remembering/remembering.js';
import { wavingLifecycle } from '../standard/waving/waving.js';
import { sayingYesLifecycle } from '../standard/saying_yes/saying-yes.js';
import { sayingNoLifecycle } from '../standard/saying_no/saying-no.js';
import { sayingSorryLifecycle } from '../standard/saying_sorry/saying-sorry.js';
import { lookingUnderLifecycle } from '../standard/looking_under/looking-under.js';
import { emptyingLifecycle } from '../standard/emptying/emptying.js';
// ADR-371: object-side adjectives
import { loweringLifecycle } from '../standard/lowering/lowering.js';
import { raisingLifecycle } from '../standard/raising/raising.js';
import { burningLifecycle } from '../standard/burning/burning.js';
import { settingLifecycle } from '../standard/setting/setting.js';
// ADR-372: two-noun and conversation-shaped clauses
import { askingForLifecycle } from '../standard/asking_for/asking-for.js';
import { consultingLifecycle } from '../standard/consulting/consulting.js';
import { buyingLifecycle } from '../standard/buying/buying.js';
// ADR-373: physical state the platform enforces
import { breakingLifecycle } from '../standard/breaking/breaking.js';
import { tyingLifecycle } from '../standard/tying/tying.js';
import { untyingLifecycle } from '../standard/untying/untying.js';
import { lightingLifecycle } from '../standard/lighting/lighting.js';
import { extinguishingLifecycle } from '../standard/extinguishing/extinguishing.js';
// ADR-366: the vehicle command sets
import { steeringLifecycle } from '../standard/steering/steering.js';
import { settingCourseLifecycle } from '../standard/setting_course/setting_course.js';

/**
 * The descriptor table: all 62 entity-keyed standard actions (33 per
 * ADR-228 Consequences + cutting per ADR-230 D3c + digging + asking/telling per
 * ADR-230 Phase 6 + turning per the chord go-live G1 shortlist, 2026-07-17,
 * + the eight ADR-370 stock verbs, 2026-10-13, + lowering, raising, burning
 * and setting per ADR-371, 2026-10-14, + asking_for, consulting and buying
 * per ADR-372, 2026-10-14, + breaking (a consequence id, fired by the action
 * that broke the thing), tying and untying per ADR-373, 2026-10-14, + lighting
 * and extinguishing per ADR-374 D9, 2026-10-15). Structural exemptions
 * (no entity to key on: about, waiting, looking, …) are absent by design — see
 * ADR-228 Context; lowering and raising joined with ADR-371 D1.
 */
export const actionLifecycleDescriptors: readonly ActionLifecycleDescriptor[] = Object.freeze([
  answeringLifecycle,
  askingLifecycle,
  attackingLifecycle,
  climbingLifecycle,
  closingLifecycle,
  cuttingLifecycle,
  diggingLifecycle,
  drinkingLifecycle,
  droppingLifecycle,
  eatingLifecycle,
  enteringLifecycle,
  examiningLifecycle,
  exitingLifecycle,
  givingLifecycle,
  goingLifecycle,
  hidingLifecycle,
  insertingLifecycle,
  listeningLifecycle,
  lockingLifecycle,
  openingLifecycle,
  pullingLifecycle,
  pushingLifecycle,
  puttingLifecycle,
  readingLifecycle,
  removingLifecycle,
  sayingGoodbyeLifecycle,
  searchingLifecycle,
  showingLifecycle,
  smellingLifecycle,
  switchingOffLifecycle,
  switchingOnLifecycle,
  takingLifecycle,
  takingOffLifecycle,
  talkingLifecycle,
  tellingLifecycle,
  throwingLifecycle,
  touchingLifecycle,
  sleepingLifecycle,
  wakingLifecycle,
  turningLifecycle,
  unlockingLifecycle,
  wearingLifecycle,
  // ADR-370: stock verbs without an object side
  jumpingLifecycle,
  kissingLifecycle,
  rememberingLifecycle,
  wavingLifecycle,
  sayingYesLifecycle,
  sayingNoLifecycle,
  sayingSorryLifecycle,
  lookingUnderLifecycle,
  emptyingLifecycle,
  // ADR-371: object-side adjectives
  loweringLifecycle,
  raisingLifecycle,
  burningLifecycle,
  settingLifecycle,
  // ADR-372
  askingForLifecycle,
  consultingLifecycle,
  buyingLifecycle,
  // ADR-373
  breakingLifecycle,
  tyingLifecycle,
  untyingLifecycle,
  lightingLifecycle,
  extinguishingLifecycle,
  // ADR-366
  steeringLifecycle,
  settingCourseLifecycle
]);

// Invariant: one descriptor per action — a duplicate primary id means two
// actions claim the same lifecycle surface (a copy-paste bug), so fail at
// module load rather than letting the registry lie.
{
  const seen = new Set<string>();
  for (const descriptor of actionLifecycleDescriptors) {
    if (seen.has(descriptor.actionId)) {
      throw new Error(
        `Duplicate lifecycle descriptor for ${descriptor.actionId} in the wired-action registry (ADR-228 D5)`
      );
    }
    seen.add(descriptor.actionId);
  }
}

/**
 * Every action id under which some wired action consults interceptors —
 * the union of all descriptors' slot actionIds (mechanically derived; the
 * both-ids delegation seams of ADR-228 D6 and implicit-entity ids like
 * `if.action.entering_room` fall out of the slots, not a hand-kept list).
 * An interceptor registered under an id NOT in this set will never fire.
 */
const descriptorsByActionId: ReadonlyMap<string, ActionLifecycleDescriptor> = new Map(
  actionLifecycleDescriptors.map((descriptor) => [descriptor.actionId, descriptor])
);

/**
 * The descriptor for an action id, or `undefined` when the action is not
 * wired (a structural exemption such as `about` or `looking`). The command
 * executor reads this to run the interceptor hooks around the action's
 * phases (ADR-337 D1); an action is consulted iff this returns a descriptor.
 * @param actionId - the action's primary id (`if.action.taking`)
 * @returns the descriptor, or `undefined` for an unwired action
 */
export function lifecycleDescriptorFor(actionId: string): ActionLifecycleDescriptor | undefined {
  return descriptorsByActionId.get(actionId);
}

export const interceptorConsultingActionIds: ReadonlySet<string> = new Set(
  actionLifecycleDescriptors.flatMap((descriptor) =>
    descriptor.slots.flatMap((slot) => slot.actionIds)
  )
);

/**
 * Action ids whose descriptor declares a `counterpart` on a slot (ADR-372
 * D1): the two-noun actions a Chord head may narrow by naming the other
 * noun. The Chord manifest's `counterpartActions` is generated from this.
 */
export const counterpartActionIds: ReadonlySet<string> = new Set(
  actionLifecycleDescriptors
    .filter((descriptor) => descriptor.slots.some((slot) => slot.counterpart !== undefined))
    .map((descriptor) => descriptor.actionId)
);
