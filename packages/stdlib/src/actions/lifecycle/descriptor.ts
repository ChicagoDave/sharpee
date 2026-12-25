/**
 * Interceptor lifecycle descriptors (ADR-228).
 *
 * A descriptor is an action's declarative statement of its interceptor
 * surface: which command entities carry interceptors under which action
 * ids, in what order they are consulted, and which rare special contracts
 * apply. The shared lifecycle engine (`lifecycle-engine.ts`) executes the
 * ADR-228 rulings (D1 veto-only, D2 structured onBlocked, D3 all-entities
 * fixed order, D4 per-item multi-object) against this declaration — the
 * action never hand-rolls hook plumbing.
 *
 * An action is "wired" for interceptors iff it has a descriptor; the
 * stdlib wired-action registry (ADR-228 D5) is derived mechanically from
 * the descriptor table, never hand-maintained.
 *
 * The descriptor is also what the command executor reads to run the
 * hooks around the action's phases (ADR-337 D1): the executor, not the
 * action, calls preValidate before `validate`, postValidate after it,
 * postExecute after `execute`, postReport after `report`, and onBlocked
 * after `blocked`. Every action whose descriptor is in the registry is
 * therefore consulted at all four phase boundaries on every path. The
 * few actions that must run a hook at a point the executor cannot know
 * declare it in `contracts.runsOwnHooks` and call that hook themselves.
 *
 * Public interface: `ActionLifecycleDescriptor`, `EntitySlotSpec`,
 * `LifecycleContracts`.
 *
 * References: ADR-228 (the lifecycle engine and its rulings), ADR-337 D1
 * (the executor as the one call site), ADR-320 D16 (answering's grip),
 * ADR-401 D3 (an act's sound side).
 * Owner: stdlib standard-action infrastructure (ADR-228).
 */

import { IFEntity } from '@sharpee/world-model';
import type { VolumeTier } from '@sharpee/if-domain';
import { ActionContext, ValidationResult } from '../enhanced-types.js';

/**
 * One consultable entity slot of a command.
 *
 * Slots are declared in the published consultation order (ADR-228 D3-B):
 * direct object → indirect object / instrument → action-specific implicit
 * entities (e.g. going's door, source room, destination room; exiting's
 * current container). Validate-phase vetoes stop the chain at the first
 * vetoing slot; postExecute/postReport run for every slot that survived.
 *
 * Both-ids rule (ADR-228 D6): a slot may consult more than one action id
 * (specific id first — e.g. removing consults `if.action.removing` then
 * `if.action.taking` on the item). One physical operation can therefore
 * fire hooks under two ids; a trait should register its interceptor under
 * exactly one of them to avoid double-mutation.
 */
export interface EntitySlotSpec {
  /**
   * Slot identity — stable, human-readable, unique within the descriptor
   * (e.g. 'directObject', 'container', 'item', 'weapon', 'door', 'source',
   * 'destination'). Used in docs, diagnostics, and tests.
   */
  id: string;

  /**
   * Action ids to consult on this slot's entity, in consultation order
   * (specific id before delegated id per D6).
   */
  actionIds: string[];

  /**
   * Resolve this slot's entity from the command. Return `undefined` when
   * the slot is not present in this particular command (e.g. no indirect
   * object) — the slot is then skipped, never an error.
   *
   * Implicit-entity slots resolve here too (going's source/destination
   * rooms, exiting's current container) — resolution is not limited to
   * parsed command objects.
   */
  resolve(context: ActionContext): IFEntity | undefined;

  /**
   * Optional seed for the slot's per-consultation sharedData, applied at
   * resolve time. Used for symmetric cross-entity context (ADR-228 D3
   * sub-ruling: the item-side hook in putting/inserting receives the
   * container id, mirroring how the container's hook receives the item id).
   *
   * @param context - The action context.
   * @param entity - This slot's resolved entity.
   * @param multiObjectItem - In a multi-object per-item resolution (D4),
   *   the item currently being processed — so a shared slot (e.g. the
   *   container in "put all in case") can seed per-item context like the
   *   item id. Undefined for single-object commands and for the item slot
   *   itself (where `entity` IS the item).
   */
  seedData?(
    context: ActionContext,
    entity: IFEntity,
    multiObjectItem?: IFEntity
  ): Record<string, unknown>;

  /**
   * The noun on the other side of a two-noun command, as seen from this
   * slot (the target for the thrown item, the item for the target). The
   * engine seeds its id into the consultation's sharedData as
   * `counterpartId`, so a hook can fire only for one counterpart — a Chord
   * head's counterpart tail (`on the player throwing at the gong`) is the
   * consumer. Declaring it on a descriptor's slots is what makes an action
   * a counterpart action (`counterpartActionIds` in the registry).
   *
   * @param context - The action context.
   * @param multiObjectItem - As for `seedData`: the item of a per-item
   *   resolution, when this slot is the shared one.
   * @returns The other noun, or `undefined` when the command has none.
   */
  counterpart?(context: ActionContext, multiObjectItem?: IFEntity): IFEntity | undefined;
}

/**
 * Rare, explicit special contracts (ADR-228 D7.3). A contract changes the
 * engine's standard hook semantics for the action and MUST be declared
 * here — never encoded as a comment or an ad-hoc branch in the action.
 */
export interface LifecycleContracts {
  /**
   * attacking only: when a combatant target's interceptor implements
   * postExecute, that hook REPLACES the action's standard combat
   * resolution instead of running after it. The action reads this flag to
   * decide whether to run its core execute logic; the engine still runs
   * the hook itself normally.
   */
  postExecuteReplacesCore?: boolean;

  /**
   * Hooks the action runs itself, at a point inside its phase the
   * executor cannot know — the executor skips each hook named here
   * (ADR-337 D1). attacking runs postExecute mid-execute because the
   * hook IS the combat resolution its later logic reads, and runs
   * postReport before it appends death and knockout events so the blow's
   * narration precedes its consequences; the four conversation actions
   * (asking, telling, talking, answering) run postValidate, postExecute,
   * and postReport only when no open exchange or active thread has
   * gripped the input (ADR-320 D16) — a gripped input never reaches the
   * topic table, whose occurrence bump lives in postValidate. An action
   * naming a hook here MUST call it on every path that reaches that
   * phase and is not gripped, or the interceptors silently miss the
   * boundary.
   */
  runsOwnHooks?: ReadonlyArray<'postValidate' | 'postExecute' | 'postReport'>;

  /**
   * The action runs one lifecycle per item for a multi-object command
   * ("take all", "drop x and y") through the D4 primitives from inside
   * its own item loop, so the executor runs none of the single-object
   * hooks for such a command (ADR-337 D1's declared remainder). The
   * executor still runs them for the action's single-object commands.
   */
  handlesMultiObject?: boolean;

  /**
   * The id has no grammar and is never executed: another action fires its
   * lifecycle as a consequence of its own outcome — breaking, fired by
   * attacking, dropping and throwing when the thing breaks (ADR-373 D3),
   * through `runBreakingLifecycle`, which runs postExecute and postReport
   * only. The executor never runs this descriptor's hooks.
   *
   * `causes` is the one declaration of which actions fire it, the most
   * direct first: the call-site test holds the code to it, and tooling that
   * must reach the id through play (the derived runner) reads it.
   */
  firedAsConsequence?: { readonly causes: readonly string[] };
}

/**
 * An action's declarative interceptor surface (ADR-228 D0-B).
 *
 * Supplied by the action to the lifecycle engine at each phase boundary.
 * Descriptors are static per action (module-level constants) — anything
 * command-dependent lives in slot `resolve`/`seedData` functions.
 */
export interface ActionLifecycleDescriptor {
  /**
   * The action's primary id (e.g. `IFActions.TAKING`). Used for
   * diagnostics and the D5 registry derivation.
   */
  actionId: string;

  /**
   * The event type an interceptor's postReport `override` targets in the
   * action's success events — the action's primary event (`if.event.taken`).
   * A function when the primary event depends on the command (putting's
   * `put_in` versus `put_on`); it is called after `report` with the same
   * context, so it may read sharedData.
   */
  reportEventType: string | ((context: ActionContext) => string);

  /**
   * The event type the action's `blocked` phase emits and an interceptor's
   * onBlocked `override` targets (`if.event.take_blocked`).
   */
  blockedEventType: string;

  /**
   * Entity slots in the published consultation order (D3-B): direct
   * object → indirect/instrument → implicit entities.
   */
  slots: EntitySlotSpec[];

  /**
   * How loud the act is to a hearer who cannot see it, in a story that turned
   * action sounds on (ADR-401 D3). Absent: the act is silent.
   */
  sound?: VolumeTier;

  /**
   * The events that tell a witness the act happened, when the primary event
   * does not on every path: a move is told by its departure and its arrival,
   * and never by `if.event.went`. Read only for the sound side of the act.
   */
  toldBy?: { act: readonly string[]; arrival?: string };

  /**
   * The act is someone speaking: it makes a `speech` sound at `normal` in
   * every story (ADR-401 D3, amended 2026-12-24). `statement` gives the topic
   * the words state as true, for an act that states one.
   */
  speech?: { statement?(context: ActionContext): string | undefined };

  /** Rare special contracts (D7.3). Omit unless the ADR names one. */
  contracts?: LifecycleContracts;

  /**
   * A refusal the interceptors must not be able to pre-empt (ADR-337 D1).
   * The executor calls it before preValidate; a `{ valid: false }` result
   * takes the action's `blocked` path with onBlocked still consulted, so
   * an interceptor may reword the block but cannot veto ahead of it.
   * Absent on every action until the D1 output diff names a refusal that
   * needs it — declared per action, never by default.
   */
  earlyRefusal?(context: ActionContext): ValidationResult | undefined;
}
