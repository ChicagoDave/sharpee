/**
 * Attacking action - hostile action against NPCs or objects
 *
 * This action handles combat or destructive actions.
 * - For NPCs with CombatantTrait: Requires a registered combat interceptor (ADR-118)
 *   - Without interceptor, blocks with "Violence is not the answer."
 * - For objects: Uses AttackBehavior for destruction mechanics
 *
 * Uses four-phase pattern with interceptor support (ADR-118):
 * 1. validate: preValidate hook → standard checks → postValidate hook
 * 2. execute: interceptor handles combat resolution
 * 3. blocked: onBlocked hook (if validation failed)
 * 4. report: standard events → postReport hook (additional effects)
 */

import { Action, ActionContext, ValidationResult } from '../../enhanced-types.js';
import { type ISemanticEvent, definePoint } from '@sharpee/core';

// ADR-293 D2/D8: object attacks resolve through one declared point.
// `AttackBehavior.attack` is a multi-draw parameter taker (damage roll +
// crit check inside `WeaponBehavior.calculateDamage`), so the draw goes
// through `resolve()` — the one sanctioned route to a bare stream.
const ATTACK_OUTCOME_POINT = definePoint('stdlib.attacking.outcome', {
  classes: ['broke', 'damaged', 'destroyed', 'killed', 'hit', 'ineffective']
});
import {
  TraitType,
  AttackBehavior,
  type IAttackResult,
  HealthTrait,
  HealthBehavior,
  type InterceptorSharedData
} from '@sharpee/world-model';
import { IFActions } from '../../constants.js';
import { runBreakingLifecycle } from '../breaking/breaking.js';
import { killPlayer } from '../../../death/index.js';
import { AttackedEventData } from './attacking-events.js';
import { AttackingSharedData, AttackResult } from './attacking-types.js';
import { ActionMetadata } from '../../../validation/index.js';
import { ScopeLevel } from '../../../scope/types.js';
import { findWieldedWeapon } from '../../../combat/index.js';
import { nounPhraseFor } from '../../../utils/index.js';
import {
  ActionLifecycleDescriptor,
  LifecycleState,
  ResolvedConsultation,
  getLifecycleState,
  runPostExecute,
  runPostReport,
  blockedMessageId
} from '../../lifecycle/index.js';

/**
 * Interceptor surface (ADR-228): the attacked target AND the wielded
 * weapon/instrument are consulted (the weapon was the audit's dead
 * second-entity surface). Only an explicitly-commanded weapon resolves —
 * a weapon inferred from inventory during execute is not a command entity
 * and gets no consultation.
 *
 * Special contract (D7.3, declared — not a comment): for combatant
 * targets, the TARGET consultation's postExecute REPLACES the action's
 * standard combat resolution. The action seeds the consultation's
 * sharedData with weapon/verb context and reads attackResult back.
 */
export const attackingLifecycle: ActionLifecycleDescriptor = {
  actionId: IFActions.ATTACKING,
  reportEventType: 'if.event.attacked',
  blockedEventType: 'if.event.attacked',
  sound: 'normal',
  slots: [
    {
      id: 'target',
      actionIds: [IFActions.ATTACKING],
      resolve: (ctx) => ctx.command.directObject?.entity
    },
    {
      id: 'weapon',
      // ADR-080: Prefer instrument field (from .instrument() patterns), fall back to indirectObject
      actionIds: [IFActions.ATTACKING],
      resolve: (ctx) => ctx.command.instrument?.entity ?? ctx.command.indirectObject?.entity,
      seedData: (ctx, entity) => ({
        weaponId: entity.id,
        weaponName: entity.name,
        targetId: ctx.command.directObject?.entity?.id,
        targetName: ctx.command.directObject?.entity?.name
      })
    }
  ],
  contracts: { postExecuteReplacesCore: true, runsOwnHooks: ['postExecute', 'postReport'] }
};

function getAttackingSharedData(context: ActionContext): AttackingSharedData {
  return context.sharedData as AttackingSharedData;
}

/**
 * The target slot's consultations, one per interceptor binding the target
 * carries for attacking (ADR-118 Amendment 1). Together they own the combat
 * special contract: every one is seeded with the swing, and the one whose
 * postExecute leaves an `attackResult` is the combat resolution — a second
 * binding beside it (a thing's own `after` clause) reacts and resolves
 * nothing.
 */
function targetConsultations(state: LifecycleState | undefined): ResolvedConsultation[] {
  return state?.consultations.filter(c => c.slotId === 'target') ?? [];
}

export const attackingAction: Action & { metadata: ActionMetadata } = {
  id: IFActions.ATTACKING,
  group: "interaction",

  metadata: {
    requiresDirectObject: true,
    requiresIndirectObject: false,
    directObjectScope: ScopeLevel.REACHABLE
  },

  requiredMessages: [
    'no_target',
    'not_visible',
    'not_reachable',
    'self',
    'attacked',
    'hit_with',
    'broke',
    'destroyed',
    'attack_ineffective',
    'attack_requires_weapon',
    'attack_wrong_weapon_type',
    'attack_invulnerable'
  ],

  /**
   * Validate whether the attack action can be executed
   * Checks preconditions only - no state changes
   */
  validate(context: ActionContext): ValidationResult {
    const actor = context.actor;
    const target = context.command.directObject?.entity;
    // ADR-080: Prefer instrument field (from .instrument() patterns), fall back to indirectObject
    const weapon = context.command.instrument?.entity ?? context.command.indirectObject?.entity;

    // Must have a target
    if (!target) {
      return { valid: false, error: 'no_target' };
    }

    // Check if target is visible
    if (!context.canSee(target)) {
      return { valid: false, error: 'not_visible', params: { target: nounPhraseFor(target) } };
    }

    // Check if target is reachable
    if (!context.canReach(target)) {
      return { valid: false, error: 'not_reachable', params: { target: nounPhraseFor(target) } };
    }

    // Prevent attacking self
    if (target.id === actor.id) {
      return { valid: false, error: 'self' };
    }

    // Check if using a weapon — implicit take if on floor nearby
    if (weapon) {
      const carryCheck = context.requireCarriedOrImplicitTake(weapon);
      if (!carryCheck.ok) {
        return carryCheck.error!;
      }
    }

    // For combatants, check if target is already dead and if combat system is registered
    if (target.has(TraitType.COMBATANT)) {
      const health = target.get(TraitType.HEALTH) as HealthTrait | undefined;
      if (health && !HealthBehavior.isAlive(health)) {
        return { valid: false, error: 'already_dead', params: { target: nounPhraseFor(target) } };
      }
      // No combat interceptor registered on the target — block with standard IF
      // response. The executor resolved the lifecycle before this phase
      // (ADR-337 D1), so the consultations are readable here.
      const state = getLifecycleState(context);
      if (!state || targetConsultations(state).length === 0) {
        return { valid: false, error: 'violence_not_the_answer', params: { target: nounPhraseFor(target) } };
      }
    }

    return { valid: true };
  },

  /**
   * Execute the attack action
   * Assumes validation has already passed - no validation logic here
   * - For combatants: Interceptor handles combat (validate blocks if no interceptor)
   * - For objects: Uses AttackBehavior for destruction mechanics
   */
  execute(context: ActionContext): void {
    // Assume validation has passed - no checks needed
    const target = context.command.directObject!.entity!; // Safe because validate ensures it exists
    // ADR-080: Prefer instrument field (from .instrument() patterns), fall back to indirectObject
    let weapon = context.command.instrument?.entity ?? context.command.indirectObject?.entity;
    let weaponInferred = false;
    const sharedData = getAttackingSharedData(context);

    // If no weapon specified, try to infer one from inventory
    const verb = context.command.parsed.action || context.command.parsed.structure.verb?.text || 'attack';
    if (!weapon) {
      // For certain verbs, or when attacking combatants, try to find a weapon
      const shouldInferWeapon =
        verb === 'stab' || verb === 'slash' || verb === 'cut' ||
        target.has(TraitType.COMBATANT);

      if (shouldInferWeapon) {
        weapon = findWieldedWeapon(context.actor, context.world);
        if (!weapon) {
          // Fall back to AttackBehavior's inference
          const inventory = context.world.getContents(context.actor.id);
          weapon = AttackBehavior.inferWeapon(inventory);
        }
        weaponInferred = !!weapon;
      }
    }

    const state = getLifecycleState(context);
    const targetCs = targetConsultations(state);

    // Seed combat context onto every target consultation's sharedData so the
    // combat interceptor knows what's swinging, whichever binding it is
    // (weapon may be inferred here in execute, after the descriptor's
    // resolve-time seeding).
    for (const targetC of targetCs) {
      Object.assign(targetC.data, {
        weaponId: weapon?.id,
        weaponName: weapon?.name,
        weaponInferred,
        verb,
        targetId: target.id,
        targetName: target.name
      });
    }

    // Check if target is a combatant (NPC combat)
    if (target.has(TraitType.COMBATANT)) {
      if (targetCs.some(c => c.interceptor.postExecute)) {
        // === SPECIAL CONTRACT: postExecuteReplacesCore (ADR-228 D7.3) ===
        // The target consultation's postExecute IS the combat resolution
        // (declared on attackingLifecycle.contracts, not a comment). It
        // must populate its sharedData with:
        //   - attackResult: AttackResult
        //   - combatResult: CombatResult (optional, for compatibility)
        //   - usedCombatService: false
        //   - customMessage: string (optional)
        // The engine runs ALL consultations' hooks (weapon-slot hooks fire
        // too — the audit's dead second-entity surface).
        if (state) runPostExecute(context, state);

        // Copy the resolving interceptor's result data to sharedData: the
        // first target consultation that left an attackResult. With none,
        // no binding resolved combat and the swing reads as a miss.
        const resolved = targetCs.find(c => c.data.attackResult !== undefined);
        const resolvedData: InterceptorSharedData = resolved?.data ?? {};
        const attackResult = resolvedData.attackResult as AttackResult;
        Object.assign(context.sharedData, {
          attackResult: attackResult || {
            success: true,
            type: 'missed',
            damage: 0,
            remainingHitPoints: 0,
            targetDestroyed: false,
          },
          weaponUsed: weapon?.id,
          weaponInferred,
          customMessage: resolvedData.customMessage as string | undefined,
          combatResult: resolvedData.combatResult as unknown,
          usedCombatService: (resolvedData.usedCombatService as boolean | undefined) ?? false,
        } satisfies Partial<AttackingSharedData>);
      } else {
        // Should not reach here — validate blocks if no interceptor.
        // Defensive fallback: treat as missed.
        Object.assign(context.sharedData, {
          attackResult: {
            success: false,
            type: 'missed',
            damage: 0,
            remainingHitPoints: 0,
            targetDestroyed: false,
          } as AttackResult,
          weaponUsed: weapon?.id,
          weaponInferred,
          usedCombatService: false,
        } satisfies AttackingSharedData);
        if (state) runPostExecute(context, state);
      }
    } else {
      // Use AttackBehavior for object destruction. resolve() hands the
      // sample callback this point's own stream (ADR-293 D8). Forcing this
      // point needs a draw/apply split first: AttackBehavior.attack MUTATES
      // the world inside the sample, so a materialize here could fabricate
      // the value but not the consequence — it throws loudly instead of
      // lying (Phase C follow-up; the melee points show the split shape).
      const { value: result } = context.random.resolve<IAttackResult['type'], IAttackResult>(
        ATTACK_OUTCOME_POINT,
        (draw) => {
          const sampled = AttackBehavior.attack(target, weapon, context.world, draw);
          return { cls: sampled.type, value: sampled };
        },
        (forced) => {
          throw new Error(
            `stdlib.attacking.outcome: forcing '${forced}' requires the draw/apply split ` +
              `(AttackBehavior.attack mutates during sample) — not yet implemented`
          );
        }
      );

      // Convert to our AttackResult type for consistency
      const attackResult: AttackResult = {
        success: result.success,
        type: result.type,
        damage: result.damage,
        remainingHitPoints: result.remainingHitPoints,
        targetDestroyed: result.targetDestroyed,
        targetKilled: result.targetKilled,
        itemsDropped: result.itemsDropped,
        debrisCreated: result.debrisCreated,
        exitRevealed: result.exitRevealed,
        transformedTo: result.transformedTo,
        reason: result.reason
      };

      // Store result for report phase
      Object.assign(context.sharedData, {
        attackResult,
        weaponUsed: weapon?.id,
        weaponInferred,
        customMessage: result.message,
        usedCombatService: false
      } satisfies AttackingSharedData);

      // ADR-228 D7.3: hooks run unconditionally — the non-combatant branch
      // previously skipped postExecute entirely.
      if (state) runPostExecute(context, state);
    }
  },

  /**
   * Generate events when validation fails
   */
  blocked(context: ActionContext, result: ValidationResult): ISemanticEvent[] {
    const target = context.command.directObject?.entity;

    const events: ISemanticEvent[] = [context.event('if.event.attacked', {
      blocked: true,
      messageId: blockedMessageId(context, result),
      // params carry EntityInfo for the formatter chain (ADR-158)
      params: { target: target ? nounPhraseFor(target) : undefined, ...result.params },
      reason: result.error,
      targetId: target?.id,
      targetName: target?.name
    })];

    return events;
  },

  /**
   * Report events after attacking
   * Generates atomic events - one discrete fact per event
   */
  report(context: ActionContext): ISemanticEvent[] {
    const target = context.command.directObject!.entity!;
    const weaponId = context.sharedData.weaponUsed as string | undefined;
    const weapon = weaponId ? context.world.getEntity(weaponId) : undefined;
    const verb = context.command.parsed.action || 'attack';
    const result = context.sharedData.attackResult as AttackResult;
    const customMessage = context.sharedData.customMessage as string | undefined;
    const usedCombatService = context.sharedData.usedCombatService as boolean | undefined;
    const combatResult = context.sharedData.combatResult as { messageId: string; damage?: number; messageData?: Record<string, unknown> } | undefined;
    const state = getLifecycleState(context);

    const events: ISemanticEvent[] = [];

    // Prepend any implicit take events (from requireCarriedOrImplicitTake)
    if (context.sharedData.implicitTakeEvents) {
      events.push(...context.sharedData.implicitTakeEvents);
    }

    // Check if attack failed (for non-combat attacks). World-model emits a
    // reason CODE on failure (never prose — Phase 3c); each maps to its
    // lang-en-us template. An interceptor-supplied customMessage is honored
    // only when it is a plausible message id/key (no whitespace — a real
    // message ID never contains it).
    if (!result.success && !usedCombatService) {
      const reasonMessageIds: Record<string, string> = {
        requires_weapon: 'attack_requires_weapon',
        wrong_weapon_type: 'attack_wrong_weapon_type',
        invulnerable: 'attack_invulnerable',
        no_effect: 'attack_ineffective'
      };
      const failMessageId = (customMessage && !/\s/.test(customMessage))
        ? customMessage
        : reasonMessageIds[result.reason ?? 'no_effect'] ?? 'attack_ineffective';
      const fullFailMessageId = failMessageId.includes('.')
        ? failMessageId
        : `${context.action.id}.${failMessageId}`;
      events.push(
        context.event('if.event.attacked', {
          messageId: fullFailMessageId,
          // params carry EntityInfo for the formatter chain (ADR-158)
          params: { target: nounPhraseFor(target) },
          target: target.id,
          targetName: target.name,
          failed: true
        })
      );
      // ADR-228 D7.3: postReport is unconditional — failed non-combat
      // attacks previously returned before the hooks (and dropped the
      // implicit-take events above).
      if (state) runPostReport(context, state, events, 'if.event.attacked');
      return events;
    }

    // Build event data
    const eventData: AttackedEventData = {
      target: target.id,
      targetName: target.name,
      weapon: weapon?.id,
      weaponName: weapon?.name,
      unarmed: !weapon
    };

    // params carry EntityInfo for the formatter chain (ADR-158)
    const params: Record<string, any> = {
      target: nounPhraseFor(target),
      weapon: weapon ? nounPhraseFor(weapon) : undefined
    };

    // Create ATTACKED event for world model
    events.push(context.event('if.event.attacked', eventData));

    // Determine message based on result type
    let messageId: string;

    // Use CombatService message IDs for combatant attacks.
    // ADR-158: provide both `target` (EntityInfo for templates) and
    // `targetName` (string for handler / event-sourcing compat). The
    // combatResult.messageData also carries both shapes.
    if (usedCombatService && combatResult) {
      messageId = combatResult.messageId;
      params.damage = combatResult.damage;
      params.attackerName = context.actor.name;
      params.targetName = target.name; // string for combat service compat
      params.target = nounPhraseFor(target);

      // Add any extra data from combat result
      if (combatResult.messageData) {
        Object.assign(params, combatResult.messageData);
      }
    } else {
      // Standard attack behavior messages (or interceptor-provided customMessage)
      switch (result.type) {
        case 'broke':
          messageId = 'target_broke';
          if (result.debrisCreated?.length) {
            params.debris = result.debrisCreated.length;
          }
          break;
        case 'damaged':
          messageId = 'target_damaged';
          params.damage = result.damage;
          params.remaining = result.remainingHitPoints;
          break;
        case 'destroyed':
          messageId = 'target_destroyed';
          if (result.transformedTo) {
            const transformed = context.world.getEntity(result.transformedTo);
            params.transformedTo = transformed?.name;
          }
          if (result.exitRevealed) {
            params.exitRevealed = result.exitRevealed;
          }
          break;
        case 'killed':
          messageId = 'killed_target';
          if (result.itemsDropped?.length) {
            params.itemsDropped = result.itemsDropped.length;
          }
          break;
        case 'knocked_out':
          messageId = 'combat.attack.knocked_out';
          params.damage = result.damage;
          break;
        case 'missed':
          messageId = 'combat.attack.missed';
          break;
        case 'hit':
          messageId = weapon ? 'hit_with' : 'hit_target';
          params.damage = result.damage;
          break;
        default:
          messageId = 'attacked';
      }
    }

    // Update the main attacked event with messageId for text rendering.
    // customMessage semantics under the tightened heuristic (Phase 3c):
    //  - whitespace-free with a dot → fully-qualified message ID from a story
    //    interceptor (e.g. dungeo.melee.hero_attack), pass through unprefixed
    //  - whitespace-free, no dot → action-scoped key, prefix as usual
    //  - contains whitespace → AUTHOR trait prose (breakable/destructible/
    //    combatant message fields, passed through by AttackBehavior): not an
    //    ID at all. Emit it as inline `message` WITHOUT a messageId so the
    //    pipeline's generic handler renders the prose verbatim — the old
    //    includes('.') heuristic let the sentence's own period satisfy the
    //    "fully-qualified" check and emitted raw English as a message ID the
    //    text service could not resolve (rendered blank).
    const proseMessage = customMessage && /\s/.test(customMessage) ? customMessage : undefined;
    const resolvedMessageId = (customMessage && !proseMessage) ? customMessage : messageId;
    const fullMessageId = customMessage && !proseMessage && customMessage.includes('.')
      ? customMessage
      : `${context.action.id}.${resolvedMessageId}`;
    events[0] = context.event('if.event.attacked', proseMessage
      ? { message: proseMessage, params, ...eventData }
      : { messageId: fullMessageId, params, ...eventData });

    // Additional events based on result
    if (result.itemsDropped?.length) {
      for (const itemId of result.itemsDropped) {
        const item = context.world.getEntity(itemId);
        if (item) {
          events.push(context.event('if.event.dropped', {
            item: itemId,
            itemName: item.name,
            dropper: target.id,
            dropperName: target.name
          }));
        }
      }
    }

    if (result.exitRevealed) {
      events.push(context.event('if.event.exit_revealed', {
        direction: result.exitRevealed,
        room: context.world.getLocation(context.actor.id)
      }));
    }

    // Post-report hooks run before death/knockout events so attack blow
    // text renders before consequence messages (e.g., troll disappearance
    // smoke). postReport may override the if.event.attacked messageId or
    // emit additional narration events (ISSUE-074 / ADR-228).
    if (state) runPostReport(context, state, events, 'if.event.attacked');

    // What a killed person carried is on the ground, and the player is told
    // after the blow's own lines. The line names someone else, so it is not
    // for the player's own death.
    if (result.targetKilled && result.itemsDropped?.length && target.id !== context.player.id) {
      events.push(context.event('if.event.items_spilled', {
        messageId: `${context.action.id}.items_spilled`,
        params: { target: nounPhraseFor(target) },
        target: target.id,
        targetName: target.name,
        items: result.itemsDropped
      }));
    }

    // The blow broke a breakable thing: fire the breaking id after the
    // attack's own line (ADR-373 D3)
    if (result.type === 'broke') {
      events.push(...runBreakingLifecycle(context, target));
    }

    // For killed targets, emit a death event.
    if (result.targetKilled) {
      // Deliberately `player`, not `actor`: the question is whether the
      // *victim* is the player (game-over routing), whoever struck the blow.
      // Chord's only death statement is `kill the player`; NPC death has no
      // word yet on either side (ADR-328 D7's child ADR).
      if (target.id === context.player.id) {
        // ADR-224: player death routes through the canonical primitive, not the
        // generic if.event.death — combat becomes one `cause` among many. (Forward-
        // looking: the attack grammar blocks self-attack, so this branch is not a
        // live path today; Dungeo's real combat-death path is its own melee engine,
        // migrated in Phase 4.)
        const deathEvent = killPlayer(context.world, context.player, {
          cause: 'combat',
          messageId: 'combat.player_died',
          terminal: true,
        });
        if (deathEvent) events.push(deathEvent);
      } else {
        events.push(context.event('if.event.death', {
          target: target.id,
          targetName: target.name,
          killedBy: context.actor.id
        }));
      }
    }

    // For knocked out targets, emit a knockout event
    if (result.targetKnockedOut) {
      events.push(context.event('if.event.knocked_out', {
        target: target.id,
        targetName: target.name,
        knockedOutBy: context.actor.id
      }));
    }

    return events;
  }
};
