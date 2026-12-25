/**
 * Switching off action - turns off devices and lights
 *
 * This action validates conditions for switching something off and returns
 * appropriate events. It delegates state changes to SwitchableBehavior.
 *
 * Uses four-phase pattern:
 * 1. validate: Check if target is switchable and can be turned off
 * 2. execute: Call SwitchableBehavior.switchOff(), store result in sharedData
 * 3. report: Generate events from sharedData
 * 4. blocked: Generate error events when validation fails
 *
 * Interceptor consultation (ADR-118) runs through the shared lifecycle
 * engine (ADR-228) via `switchingOffLifecycle` — no hand-rolled hook plumbing.
 */

import { Action, ActionContext, ValidationResult } from '../../enhanced-types.js';
import { ActionMetadata } from '../../../validation/index.js';
import { type ISemanticEvent } from '@sharpee/core';
import { TraitType, SwitchableTrait, OpenableTrait, OpenableBehavior, SwitchableBehavior, LightSourceBehavior } from '@sharpee/world-model';
import { IFActions } from '../../constants.js';
import { ScopeLevel } from '../../../scope/index.js';
import { SwitchedOffEventData } from './switching_off-events.js';
import { analyzeSwitchingContext, determineSwitchingMessage } from '../switching-shared.js';
import { MESSAGES } from './switching_off-messages.js';
import { nounPhraseFor } from '../../../utils/index.js';
import { darkForActor } from '../illumination-shared.js';
import {
  ActionLifecycleDescriptor,
  blockedMessageId
} from '../../lifecycle/index.js';

/**
 * Interceptor surface (ADR-228): the switched-off target is the only
 * consultable entity of a SWITCH OFF command.
 */
export const switchingOffLifecycle: ActionLifecycleDescriptor = {
  actionId: IFActions.SWITCHING_OFF,
  reportEventType: 'if.event.switched_off',
  blockedEventType: 'if.event.switch_off_blocked',
  sound: 'whisper',
  slots: [
    {
      id: 'target',
      actionIds: [IFActions.SWITCHING_OFF],
      resolve: (ctx) => ctx.command.directObject?.entity
    }
  ]
};

/**
 * Shared data passed between execute and report phases
 */
interface SwitchingOffSharedData {
  targetId: string;
  targetName: string;
  // Light source data
  isLightSource?: boolean;
  willDarkenLocation?: boolean;
  // Temporary/power data
  wasTemporary?: boolean;
  remainingTime?: number;
  powerFreed?: number;
  // Sound data
  sound?: string;
  stoppedSound?: string;
  // Side effects
  willClose?: boolean;
  // Message info
  messageId: string;
  params: Record<string, any>;
  // In case of behavior failure
  failed?: boolean;
  errorMessageId?: string;
}

function getSwitchingOffSharedData(context: ActionContext): SwitchingOffSharedData {
  return context.sharedData as SwitchingOffSharedData;
}

export const switchingOffAction: Action & { metadata: ActionMetadata } = {
  id: IFActions.SWITCHING_OFF,

  // Default scope requirements for this action's slots
  defaultScope: {
    target: ScopeLevel.REACHABLE
  },

  requiredMessages: [
    'no_target',
    'not_visible',
    'not_reachable',
    'not_switchable',
    'already_off',
    'switched_off',
    'light_off',
    'light_off_still_lit',
    'device_stops',
    'silence_falls',
    'with_sound',
    'door_closes',
    'was_temporary'
  ],

  validate(context: ActionContext): ValidationResult {
    const noun = context.command.directObject?.entity;

    if (!noun) {
      return { valid: false, error: MESSAGES.NO_TARGET };
    }

    // Check scope - must be able to reach the target
    const scopeCheck = context.requireScope(noun, ScopeLevel.REACHABLE);
    if (!scopeCheck.ok) {
      return scopeCheck.error!;
    }

    if (!noun.has(TraitType.SWITCHABLE)) {
      return { valid: false, error: MESSAGES.NOT_SWITCHABLE, params: { target: nounPhraseFor(noun) } };
    }

    if (!SwitchableBehavior.canSwitchOff(noun)) {
      return { valid: false, error: MESSAGES.ALREADY_OFF, params: { target: nounPhraseFor(noun) } };
    }

    return { valid: true };
  },

  execute(context: ActionContext): void {
    const noun = context.command.directObject!.entity!;
    const sharedData = getSwitchingOffSharedData(context);

    // Store basic info
    sharedData.targetId = noun.id;
    sharedData.targetName = noun.name;

    // Get the switchable data before turning off for checking state
    const switchableData = noun.getTrait(SwitchableTrait);
    const hadAutoOff = (switchableData?.autoOffCounter ?? 0) > 0;
    const remainingTime = switchableData?.autoOffCounter ?? 0;
    const hadRunningSound = switchableData?.runningSound;
    const powerConsumption = switchableData?.powerConsumption;

    // Was the room dark to the actor BEFORE the light went off? Decides the
    // light_off line (illumination-shared.ts; ADR-374 D5 asks the actor).
    const wasDarkBefore = darkForActor(context);

    // Delegate state change to behavior
    const result = SwitchableBehavior.switchOff(noun);

    // Coordinate with LightSourceBehavior if applicable
    if (noun.has(TraitType.LIGHT_SOURCE)) {
      LightSourceBehavior.extinguish(noun);
    }

    // Handle failure cases (defensive checks)
    if (!result.success) {
      sharedData.failed = true;
      if (result.wasOff) {
        sharedData.errorMessageId = 'already_off';
      } else {
        sharedData.errorMessageId = 'not_switchable';
      }
      return;
    }

    sharedData.failed = false;

    // Analyze the switching context: did the actor's room go from lit to dark?
    const analysis = analyzeSwitchingContext(context, noun, wasDarkBefore);

    // Initialize params — EntityInfo for formatter chain (ADR-158)
    sharedData.params = {
      target: nounPhraseFor(noun)
    };

    // Add light source data if applicable
    if (analysis.isLightSource) {
      sharedData.isLightSource = true;
      if (analysis.willAffectDarkness) {
        sharedData.willDarkenLocation = true;
      }
    }

    // Add temporary and power data
    if (hadAutoOff) {
      sharedData.wasTemporary = true;
      sharedData.remainingTime = remainingTime;
      sharedData.params.remainingTime = remainingTime;
    }

    if (powerConsumption) {
      sharedData.powerFreed = powerConsumption;
    }

    if (result.offSound) {
      sharedData.sound = result.offSound;
      sharedData.params.sound = result.offSound;
    } else if (hadRunningSound) {
      sharedData.stoppedSound = hadRunningSound;
    }

    // Auto-close (ADR-392 D3): the switch-off itself closes a thing that
    // closes when switched off. The platform's own act — OpenableBehavior
    // directly, no closing interceptor; a story refuses on switching off.
    // Already closed: nothing.
    let willClose = false;
    const openableTrait = noun.getTrait(OpenableTrait);
    if (openableTrait?.autoCloseOnOff && openableTrait.isOpen) {
      const closed = OpenableBehavior.close(noun);
      if (closed.success) {
        sharedData.willClose = true;
        willClose = true;
      }
    }

    // Determine appropriate message
    sharedData.messageId = determineSwitchingMessage(
      false, // isOn = false
      analysis,
      result.offSound,
      hadAutoOff,
      hadRunningSound,
      willClose
    );

  },

  /**
   * Report phase - generates events after successful execution
   *
   * Uses simplified event pattern (ADR-097): domain event carries messageId directly.
   */
  report(context: ActionContext): ISemanticEvent[] {
    const sharedData = getSwitchingOffSharedData(context);

    // Check if behavior failed (safety net for edge cases)
    if (sharedData.failed) {
      const noun = context.command.directObject?.entity;
      return [context.event('if.event.switch_off_blocked', {
        messageId: `${context.action.id}.${sharedData.errorMessageId}`,
        // params carry EntityInfo for the formatter chain (ADR-158)
        params: { target: noun ? nounPhraseFor(noun) : { name: sharedData.targetName } },
        targetId: sharedData.targetId,
        targetName: sharedData.targetName,
        reason: sharedData.errorMessageId
      })];
    }

    // Emit domain event with messageId (simplified pattern - ADR-097)
    const events: ISemanticEvent[] = [
      context.event('if.event.switched_off', {
        // Rendering data (messageId + params for text-service)
        messageId: `${context.action.id}.${sharedData.messageId}`,
        params: sharedData.params,
        // Domain data (for event sourcing / handlers)
        target: sharedData.targetId,
        targetName: sharedData.targetName,
        actorId: context.actor.id,
        isLightSource: sharedData.isLightSource,
        willDarkenLocation: sharedData.willDarkenLocation,
        wasTemporary: sharedData.wasTemporary,
        remainingTime: sharedData.remainingTime,
        powerFreed: sharedData.powerFreed,
        sound: sharedData.sound,
        stoppedSound: sharedData.stoppedSound,
        willClose: sharedData.willClose
      })
    ];

    // The close that the switch-off performed is its own fact (ADR-392 D3),
    // so `after the player closing` on the thing still reacts to it.
    if (sharedData.willClose) {
      events.push(context.event('if.event.closed', {
        targetId: sharedData.targetId,
        targetName: sharedData.targetName,
        actorId: context.actor.id
      }));
    }

    return events;
  },

  /**
   * Generate events when validation fails
   *
   * Uses simplified event pattern (ADR-097): domain event carries messageId directly.
   */
  blocked(context: ActionContext, result: ValidationResult): ISemanticEvent[] {
    const noun = context.command.directObject?.entity;

    const events: ISemanticEvent[] = [context.event('if.event.switch_off_blocked', {
      // Rendering data
      messageId: blockedMessageId(context, result),
      params: result.params || {},
      // Domain data
      targetId: noun?.id,
      targetName: noun?.name,
      reason: result.error
    })];

    return events;
  },

  group: "device_manipulation",

  metadata: {
    requiresDirectObject: true,
    requiresIndirectObject: false,
    directObjectScope: ScopeLevel.REACHABLE
  }
};
