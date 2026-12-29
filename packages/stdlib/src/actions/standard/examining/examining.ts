/**
 * Examining action - looks at objects in detail
 *
 * It validates visibility and changes nothing but the actor's own memory,
 * which keeps that they examined the thing (ADR-418 D8).
 *
 * Uses four-phase pattern:
 * 1. validate: Check target exists and is visible
 * 2. execute: The actor remembers having examined the target (only mutation)
 * 3. report: Generate success events with complete entity snapshot
 * 4. blocked: Generate error events when validation fails
 */

import { Action, ActionContext, ValidationResult } from '../../enhanced-types.js';
import { type ISemanticEvent } from '@sharpee/core';
import { IFActions } from '../../constants.js';
import { ActionMetadata } from '../../../validation/index.js';
import { ScopeLevel } from '../../../scope/types.js';
import { captureEntitySnapshot } from '../../base/snapshot-utils.js';
import { emitIllustrations } from '../../helpers/emit-illustrations.js';
import { buildEventData } from '../../data-builder-types.js';
import { MemoryBehavior, getStateClauses, seenFromAfar } from '@sharpee/world-model';
import {
  ActionLifecycleDescriptor,
  blockedMessageId
} from '../../lifecycle/index.js';

/**
 * Interceptor surface (ADR-228): the examined target is the only
 * consultable entity of an EXAMINE command.
 */
export const examiningLifecycle: ActionLifecycleDescriptor = {
  actionId: IFActions.EXAMINING,
  reportEventType: 'if.event.examined',
  blockedEventType: 'if.event.examined',
  slots: [
    {
      id: 'target',
      actionIds: [IFActions.EXAMINING],
      resolve: (ctx) => ctx.command.directObject?.entity
    }
  ]
};

// Import our data builder
import { examiningDataConfig, buildExaminingMessageParams } from './examining-data.js';
import { ExaminingMessages } from './examining-messages.js';
import { nounPhraseFor } from '../../../utils/index.js';

export const examiningAction: Action & { metadata: ActionMetadata } = {
  id: IFActions.EXAMINING,

  // Default scope requirements for this action's slots
  defaultScope: {
    target: ScopeLevel.VISIBLE
  },

  requiredMessages: [
    'no_target',
    'examined',
    'examined_self',
    'examined_container',
    'examined_supporter',
    'examined_readable',
    'examined_switchable',
    'examined_wearable',
    'examined_door',
    'examined_wall',
    'nothing_special',
    'seen_from_afar',
    'default_description',
    'default_description_self',
  ],
  
  validate(context: ActionContext): ValidationResult {
    const actor = context.actor;
    const noun = context.command.directObject?.entity;

    // Validate we have a target
    if (!noun) {
      return {
        valid: false,
        error: ExaminingMessages.NO_TARGET
      };
    }

    // Check scope - must be able to see the target (unless examining yourself)
    if (noun.id !== actor.id) {
      const scopeCheck = context.requireScope(noun, ScopeLevel.VISIBLE);
      if (!scopeCheck.ok) {
        return scopeCheck.error!;
      }
    }

    // Valid - all event data will be built in report()
    return { valid: true };
  },

  execute(context: ActionContext): void {
    const noun = context.command.directObject!.entity!;
    if (noun.id !== context.actor.id) MemoryBehavior.mark(context.actor, noun.id, 'examined', context.world);
  },
  
  report(context: ActionContext): ISemanticEvent[] {
    // report() is only called on success - validation passed
    const noun = context.command.directObject!.entity!;

    // Across an expanse (ADR-376 D6): a thing seen only from afar shows its
    // `seen from afar:` line, the author's distant prose — sight's answer.
    // A floating thing carries none and shows its description as ever.
    const afar = seenFromAfar(context.world, context.actor, noun);
    if (afar !== undefined) {
      return [
        context.event('if.event.examined', {
          messageId: `${context.action.id}.seen_from_afar`,
          params: { target: nounPhraseFor(noun), description: afar },
          targetId: noun.id,
          targetName: noun.name,
          seenFromAfar: true,
          actorId: context.actor.id
        })
      ];
    }

    // Use data builder to create event data
    const eventData = buildEventData(examiningDataConfig, context);

    // Get message parameters from the data
    const { messageId, params, contentsMessage } = buildExaminingMessageParams(eventData, noun);

    // ADR-195 S2: collect state-derived detail clauses from the examined object's
    // traits (the `state-clauses` registry) and stage them into this message's
    // `{slot:detail}` channel. The slot (clause mode) owns the connective grammar;
    // each clause is bare content. Each is staged as the plain string the trait
    // holds: a string under `__slots__` is author prose, and the engine reads
    // its brackets with the story's registered names when it renders the
    // message (ADR-414 D1). Plain data, so it survives save/replay.
    const detailClauses = getStateClauses(noun);
    if (detailClauses.length > 0) {
      (params as Record<string, unknown>).__slots__ = { detail: detailClauses };
    }

    // Build events array - emit domain event with messageId for text rendering
    const examinedEvent = context.event('if.event.examined', {
      messageId: `${context.action.id}.${messageId}`,
      params,
      ...eventData
    });
    const events: ISemanticEvent[] = [examinedEvent];

    // Emit illustration events for the examined entity (ADR-124)
    events.push(...emitIllustrations(noun, 'on-examine', examinedEvent.id, context));

    // Add contents message for containers/supporters with visible items
    if (contentsMessage) {
      events.push(context.event('if.event.examined', {
        messageId: `${context.action.id}.${contentsMessage.messageId}`,
        params: contentsMessage.params,
        isContentsMessage: true
      }));
    }

    return events;
  },

  blocked(context: ActionContext, result: ValidationResult): ISemanticEvent[] {
    // blocked() is called when validation fails
    const noun = context.command.directObject?.entity;

    const events: ISemanticEvent[] = [context.event('if.event.examined', {
      blocked: true,
      messageId: blockedMessageId(context, result),
      // params carry EntityInfo for the formatter chain (ADR-158);
      // top-level fields stay strings for handlers.
      params: { target: noun ? nounPhraseFor(noun) : undefined, ...result.params },
      reason: result.error,
      targetId: noun?.id,
      targetName: noun?.name
    })];

    return events;
  },

  group: "observation",
  
  metadata: {
    requiresDirectObject: true,
    requiresIndirectObject: false,
    directObjectScope: ScopeLevel.VISIBLE
  }
};
