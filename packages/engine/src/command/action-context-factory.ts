/**
 * Action Context Factory - Creates ActionContext for action execution
 */

import { type ActionContext, type Action, type ScopeResolver, type ValidatedCommand, ScopeLevel, type ScopeCheckResult, ScopeErrors, type ImplicitTakeResult, takingAction, nounPhraseFor } from '@sharpee/stdlib';
import { WorldModel, IFEntity, TraitType } from '@sharpee/world-model';
import { type ISemanticEvent, createEvent as coreCreateEvent, type RandomService } from '@sharpee/core';
import { type ISound } from '@sharpee/if-domain';
import { GameContext } from '../types.js';
import { SharedDataKeys, EngineSharedData } from './shared-data-keys.js';

/**
 * Helper to get entity from command slot
 */
function getEntityFromSlot(command: ValidatedCommand, slot: string): IFEntity | null {
  switch (slot) {
    case 'target':
    case 'directObject':
    case 'item':
      return command.directObject?.entity ?? null;
    case 'container':
    case 'recipient':
    case 'instrument':
    case 'indirectObject':
      return command.indirectObject?.entity ?? null;
    default:
      return command.directObject?.entity ?? null;
  }
}

/**
 * Generate appropriate scope error based on requirement and actual scope
 */
function getScopeError(
  required: ScopeLevel,
  actual: ScopeLevel,
  entity: IFEntity
): { valid: false; error: string; errorQualified: true; params?: Record<string, any> } {
  // The `scope.*` keys are the shared namespace lang-en-us registers once
  // (ADR-231 D1): fully-qualified, so `errorQualified` keeps blocked() from
  // prefixing them into the action's namespace (GH #245: the closed-box
  // deed rendered blank as `if.action.taking.scope.not_known`). The item
  // rides as a noun phrase (ADR-158), exactly as stdlib's own copy sends it.
  const params = { item: nounPhraseFor(entity) };

  // Not perceived at all. A remembered thing is told no differently (ADR-418 D3)
  if (actual < ScopeLevel.AWARE) {
    return { valid: false, error: ScopeErrors.NOT_KNOWN, errorQualified: true, params };
  }
  if (required >= ScopeLevel.VISIBLE && actual < ScopeLevel.VISIBLE) {
    return { valid: false, error: ScopeErrors.NOT_VISIBLE, errorQualified: true, params };
  }
  if (required >= ScopeLevel.REACHABLE && actual < ScopeLevel.REACHABLE) {
    return { valid: false, error: ScopeErrors.NOT_REACHABLE, errorQualified: true, params };
  }
  if (required >= ScopeLevel.CARRIED && actual < ScopeLevel.CARRIED) {
    return { valid: false, error: ScopeErrors.NOT_CARRIED, errorQualified: true, params };
  }
  return { valid: false, error: ScopeErrors.OUT_OF_SCOPE, errorQualified: true, params };
}

/**
 * Create an ActionContext for action execution.
 *
 * @param soundBuffer Optional per-turn sound buffer (ADR-172 Phase 6).
 *                    When provided, `context.emitSound(...)` appends to it;
 *                    when absent, `emitSound` is a silent no-op. The engine
 *                    passes its turn-scoped buffer here; recursive
 *                    sub-contexts (implicit take) inherit the same buffer
 *                    so a nested action's sounds also reach the dispatcher.
 * @param randomService The session's per-point stream owner (ADR-293),
 *                    exposed as `context.random`. Actions draw through
 *                    declared `ChoicePoint` handles; each drawn point's
 *                    stream state rides the save. Required — D6 gates
 *                    randomness construction, so there is no fallback.
 * @param actor       The entity performing the action (ADR-328 D1).
 *                    Defaults to the player, so parser-driven turns are
 *                    unchanged; the programmatic entry passes the named
 *                    actor. `currentLocation`, every scope helper,
 *                    `event()`'s `entities.actor`, and `emitSound`'s source
 *                    all derive from it. `player` stays the player.
 */
export function createActionContext(
  world: WorldModel,
  gameContext: GameContext,
  command: ValidatedCommand,
  action: Action,
  scopeResolver: ScopeResolver,
  soundBuffer?: ISound[],
  randomService?: RandomService,
  actor: IFEntity = gameContext.player
): ActionContext {
  const player = gameContext.player;
  if (!randomService) {
    throw new Error(
      'createActionContext: a RandomService is required — randomness construction is gated (ADR-293 D6)'
    );
  }
  const random = randomService;
  const currentLocation = world.getLocation(actor.id)
    ? world.getEntity(world.getLocation(actor.id)!)
    : actor;

  // A sound is made in a room. An actor in a wardrobe or a boat is heard from
  // the room around it, the one the action began in.
  const soundRoomId = currentLocation?.has(TraitType.ROOM)
    ? currentLocation.id
    : world.getContainingRoom(actor.id)?.id ?? currentLocation?.id ?? actor.id;

  // Create sharedData object separately so it can be referenced in closures
  const sharedData: EngineSharedData = {};

  // Create the event method
  const event = (type: string, data: Record<string, any>, at?: { location: string }): ISemanticEvent => {
    // Add standard entities. `at` places a fact somewhere other than where
    // the actor began the action (ADR-328 D3) — an arrival at its destination.
    const entities: Record<string, string> = {
      actor: actor.id,
      location: at?.location ?? (currentLocation?.id || actor.id)
    };

    // Add entities from command
    if (command.directObject?.entity) {
      entities.target = command.directObject.entity.id;
    }
    if (command.indirectObject?.entity) {
      entities.indirect = command.indirectObject.entity.id;
    }

    // Create the event
    return {
      id: `evt_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      type,
      timestamp: Date.now(),
      data: {
        ...data,
        // Include action context in data instead of metadata
        actionId: action.id,
        turn: gameContext.currentTurn
      },
      entities
    };
  };

  return {
    // World querying
    world,
    actor,
    player,
    currentLocation: currentLocation!,
    command,
    scopeResolver,
    action,

    // Shared data for passing information between phases
    sharedData,

    // Dedicated action RNG stream (ADR-231 D6) — actions must draw all
    // randomness here, never from Math.random()
    random,

    // Validation result - set by CommandExecutor after validate() phase
    validationResult: undefined,

    // Scope checking methods (delegate to scopeResolver)
    canSee: (entity: IFEntity) => {
      return scopeResolver.canSee(actor, entity);
    },
    
    canReach: (entity: IFEntity) => {
      return scopeResolver.canReach(actor, entity);
    },
    
    canTake: (entity: IFEntity) => {
      // Basic implementation - can be enhanced
      return !entity.has('if.trait.scenery') && 
             !entity.has('if.trait.fixed') &&
             entity.type !== 'room' &&
             entity.type !== 'location';
    },
    
    isInScope: (entity: IFEntity) => {
      const level = scopeResolver.getScope(actor, entity);
      return level >= ScopeLevel.AWARE;
    },

    getVisible: () => {
      return scopeResolver.getVisible(actor);
    },

    getInScope: () => {
      // Get all entities and filter by scope
      const allEntities = world.getAllEntities();
      return allEntities.filter(entity => {
        const level = scopeResolver.getScope(actor, entity);
        return level >= ScopeLevel.AWARE;
      });
    },

    // Scope validation methods (Phase 4 parser refactor)
    getEntityScope: (entity: IFEntity): ScopeLevel => {
      return scopeResolver.getScope(actor, entity);
    },

    getSlotScope: (slot: string): ScopeLevel => {
      const entity = getEntityFromSlot(command, slot);
      if (!entity) {
        return ScopeLevel.UNAWARE;
      }
      return scopeResolver.getScope(actor, entity);
    },

    requireScope: (entity: IFEntity, required: ScopeLevel): ScopeCheckResult => {
      const actualScope = scopeResolver.getScope(actor, entity);
      if (actualScope >= required) {
        return { ok: true, actualScope };
      }
      const error = getScopeError(required, actualScope, entity);
      return { ok: false, error, actualScope };
    },

    requireSlotScope: (slot: string, required: ScopeLevel): ScopeCheckResult => {
      const entity = getEntityFromSlot(command, slot);
      if (!entity) {
        return {
          ok: false,
          error: { valid: false, error: 'no_target', params: { slot } }
        };
      }
      const actualScope = scopeResolver.getScope(actor, entity);
      if (actualScope >= required) {
        return { ok: true, actualScope };
      }
      const error = getScopeError(required, actualScope, entity);
      return { ok: false, error, actualScope };
    },

    requireCarriedOrImplicitTake: (entity: IFEntity): ImplicitTakeResult => {
      const actualScope = scopeResolver.getScope(actor, entity);

      // Case 1: Already carried - success, no implicit take needed
      if (actualScope >= ScopeLevel.CARRIED) {
        return { ok: true };
      }

      // Case 2: Not reachable - can't take it, return scope error
      if (actualScope < ScopeLevel.REACHABLE) {
        const error = getScopeError(ScopeLevel.REACHABLE, actualScope, entity);
        return { ok: false, error };
      }

      // Case 3: Reachable but not carried - attempt implicit take

      // Check if implicit take is disabled at story level (ADR-104)
      if (gameContext.implicitActions?.implicitTake === false) {
        return {
          ok: false,
          error: { valid: false, error: ScopeErrors.NOT_CARRIED, params: { item: entity.name } }
        };
      }

      // Check if implicit take is disabled at action level (ADR-104)
      if (action.allowImplicitTake === false) {
        return {
          ok: false,
          error: { valid: false, error: ScopeErrors.NOT_CARRIED, params: { item: entity.name } }
        };
      }

      // Check if entity can be taken (not scenery, room, door)
      if (entity.has(TraitType.SCENERY) || entity.has(TraitType.ROOM) || entity.has(TraitType.DOOR)) {
        return {
          ok: false,
          error: { valid: false, error: 'fixed_in_place', params: { item: entity.name } }
        };
      }

      // Create a synthetic command for the taking action
      const takeCommand: ValidatedCommand = {
        parsed: {
          rawInput: `take ${entity.name}`,
          action: takingAction.id,
          tokens: [],
          structure: { verb: { tokens: [0], text: 'take', head: 'take' } },
          pattern: 'VERB_NOUN'
        },
        actionId: takingAction.id,
        directObject: {
          entity,
          parsed: { text: entity.name }
        }
      };

      // Create a sub-context for the taking action — inherit the same
      // sound buffer so any sounds emitted during an implicit take still
      // reach the per-turn dispatcher.
      const takeContext = createActionContext(
        world,
        gameContext,
        takeCommand,
        takingAction,
        scopeResolver,
        soundBuffer,
        random,
        actor
      );

      // Run the taking action's validate phase
      const validation = takingAction.validate(takeContext);
      if (!validation.valid) {
        // Take validation failed - return the error
        return {
          ok: false,
          error: {
            valid: false,
            error: validation.error || 'cannot_take',
            params: validation.params
          }
        };
      }

      // Execute the taking action
      takingAction.execute(takeContext);

      // Get the report events from the taking action
      const takeEvents = takingAction.report ? takingAction.report(takeContext) : [];

      const filteredTakeEvents = takeEvents;

      // Create the implicit take event (for "(first taking the X)" message)
      const implicitTakeEvent = coreCreateEvent('if.event.implicit_take', {
        item: entity.id,
        itemName: entity.name
      }, {
        actor: actor.id,
        target: entity.id,
        location: currentLocation?.id || actor.id
      });

      // Combine: implicit take notification + state change events (no success message)
      const implicitTakeEvents = [implicitTakeEvent, ...filteredTakeEvents];

      // Store in sharedData for the report phase to access
      const existingEvents = sharedData[SharedDataKeys.IMPLICIT_TAKE_EVENTS] ?? [];
      sharedData[SharedDataKeys.IMPLICIT_TAKE_EVENTS] = [...existingEvents, ...implicitTakeEvents];

      return {
        ok: true,
        implicitTakeEvents
      };
    },

    // Event creation
    event,

    // Sound emission (ADR-172 Phase 6) — fills sourceEntity from the
    // actor and sourceLocation from the actor's current room, unless the
    // sound names its own source (a line someone else said),
    // then appends to the engine's per-turn sound buffer. When no
    // buffer was wired (test mocks, recursive contexts without one),
    // this is a silent no-op per ADR-172's "emission dropped silently"
    // rejection rule for unrouted emissions.
    emitSound: (partial) => {
      if (!soundBuffer) return;
      soundBuffer.push({
        sourceEntity: actor.id,
        sourceLocation: soundRoomId,
        ...partial,
      });
    }
  };
}