/**
 * Inserting action - insert objects specifically into containers
 *
 * This action is container-specific, unlike putting which handles both
 * containers and supporters. It's more explicit about the container relationship.
 * In many cases, this delegates to the putting action with 'in' preposition.
 *
 * Uses four-phase pattern:
 * 1. validate: Check item and container exist and are compatible
 * 2. execute: Delegate to putting action with 'in' preposition
 * 3. blocked: Generate error events when validation fails
 * 4. report: Generate success events (delegates to putting)
 *
 * Supports multi-object commands:
 * - "insert all in box" - inserts all carried items in box
 * - "insert all but X in box" - inserts all except specified items
 * - "insert X and Y in box" - inserts multiple specified items
 */

import { Action, ActionContext, ValidationResult } from '../../enhanced-types.js';
import { ActionMetadata } from '../../../validation/index.js';
import { ScopeLevel } from '../../../scope/types.js';
import { type ISemanticEvent } from '@sharpee/core';
import { IFActions } from '../../constants.js';
import { puttingAction, puttingLifecycle } from '../putting/index.js';
import { PuttingMessages } from '../putting/putting-messages.js';
import { Delegation, delegateValidate, delegateExecute, delegateReport } from '../delegation-shared.js';
import { InsertingMessages } from './inserting-messages.js';
import { nounPhraseFor } from '../../../utils/index.js';
import {
  ActionLifecycleDescriptor,
  blockedMessageId
} from '../../lifecycle/index.js';

/**
 * Interceptor surface (ADR-228). D6-B delegation-seam ruling: inserting
 * consults `if.action.inserting` on its own entities FIRST, then
 * delegates into putting — whose engine wiring runs the
 * `if.action.putting` hooks inside the delegated context. So `on
 * inserting it` (previously dead) AND `on putting it` both fire for an
 * INSERT command. Authors: one physical operation fires hooks under two
 * ids — register a trait's interceptor under exactly ONE of them to
 * avoid double-mutation.
 */
export const insertingLifecycle: ActionLifecycleDescriptor = {
  actionId: IFActions.INSERTING,
  reportEventType: 'if.event.put_in',
  blockedEventType: 'if.event.insert_blocked',
  sound: 'whisper',
  slots: [
    {
      id: 'item',
      actionIds: [IFActions.INSERTING],
      resolve: (ctx) => ctx.command.directObject?.entity,
      counterpart: (ctx) => ctx.command.indirectObject?.entity,
      seedData: (ctx, entity) => ({
        itemId: entity.id,
        itemName: entity.name,
        targetId: ctx.command.indirectObject?.entity?.id,
        targetName: ctx.command.indirectObject?.entity?.name
      })
    },
    {
      id: 'container',
      actionIds: [IFActions.INSERTING],
      resolve: (ctx) => ctx.command.indirectObject?.entity,
      counterpart: (ctx, multiObjectItem) => multiObjectItem ?? ctx.command.directObject?.entity,
      seedData: (ctx, entity) => ({
        itemId: ctx.command.directObject?.entity?.id,
        itemName: ctx.command.directObject?.entity?.name,
        targetId: entity.id,
        targetName: entity.name
      })
    }
  ]
};

/**
 * Shared data passed between execute and report phases
 */
interface InsertingSharedData {
  /** Putting `in`, carried from validate (it holds any implicit take). */
  delegation?: Delegation;
}

function getInsertingSharedData(context: ActionContext): InsertingSharedData {
  return context.sharedData as InsertingSharedData;
}

/**
 * Create a modified command with 'in' preposition for delegation to putting
 */
function createModifiedCommand(context: ActionContext) {
  return {
    ...context.command,
    parsed: {
      ...context.command.parsed,
      structure: {
        ...context.command.parsed.structure,
        preposition: {
          tokens: [],
          text: 'in'
        }
      },
      preposition: 'in'
    }
  };
}

/** The line putting prints for a thing put in a container. */
const PUT_IN_LINE = `${IFActions.PUTTING}.${PuttingMessages.PUT_IN}`;

/**
 * Putting's events in the words of the command. PUT X IN Y runs this action
 * too, so only a typed INSERT gets inserting's own line; a line a hook put in
 * place of putting's is kept.
 */
function inTypedWords(context: ActionContext, events: ISemanticEvent[]): ISemanticEvent[] {
  if (context.command.parsed.structure.verb?.head !== 'insert') return events;
  return events.map((event) => {
    const data = event.data as { messageId?: string } | undefined;
    if (event.type !== 'if.event.put_in' || data?.messageId !== PUT_IN_LINE) return event;
    return { ...event, data: { ...data, messageId: `${context.action.id}.${InsertingMessages.INSERTED}` } };
  });
}

export const insertingAction: Action & { metadata: ActionMetadata } = {
  id: IFActions.INSERTING,

  // Default scope requirements for this action's slots
  defaultScope: {
    item: ScopeLevel.REACHABLE,  // REACHABLE allows implicit take
    container: ScopeLevel.REACHABLE
  },

  requiredMessages: [
    'no_target',
    'no_destination',
    'not_container',
    'already_there',
    'inserted',
    'container_closed',
    'no_room'
  ],
  group: 'object_manipulation',

  metadata: {
    requiresDirectObject: true,
    requiresIndirectObject: true,
    directObjectScope: ScopeLevel.REACHABLE,  // REACHABLE allows implicit take
    indirectObjectScope: ScopeLevel.REACHABLE
  },

  validate(context: ActionContext): ValidationResult {
    const item = context.command.directObject?.entity;
    const container = context.command.indirectObject?.entity;

    // For single-object commands, validate we have an item
    // (Multi-object commands may not have a resolved entity yet)
    const isMultiObject = context.command.parsed.structure.directObject?.isAll ||
                          context.command.parsed.structure.directObject?.isList;

    if (!isMultiObject && !item) {
      return {
        valid: false,
        error: InsertingMessages.NO_TARGET
      };
    }

    // Validate we have a destination
    if (!container) {
      return {
        valid: false,
        error: InsertingMessages.NO_DESTINATION,
        params: { item: item ? nounPhraseFor(item) : undefined }
      };
    }

    // D6-B delegation seam (delegation-shared.ts): putting `in`, with the
    // PUTTING-id hooks run on its own context; the executor runs inserting's.
    // Putting's validate includes the implicit take, kept on that context.
    const { delegation, result } = delegateValidate(context, puttingAction, puttingLifecycle, createModifiedCommand(context));
    getInsertingSharedData(context).delegation = delegation;
    return result;
  },

  execute(context: ActionContext): void {
    // Validate always set the delegation before a valid verdict.
    delegateExecute(getInsertingSharedData(context).delegation!);
  },

  /**
   * Report events after successful inserting
   *
   * Delegates to putting action which uses simplified event pattern (ADR-097).
   */
  report(context: ActionContext): ISemanticEvent[] {
    const delegation = getInsertingSharedData(context).delegation;

    if (!delegation) {
      // Shouldn't happen, but handle gracefully with domain event
      const item = context.command.directObject?.entity;
      const container = context.command.indirectObject?.entity;
      return [context.event('if.event.insert_blocked', {
        messageId: `${context.action.id}.${InsertingMessages.CANT_INSERT}`,
        // params carry EntityInfo for the formatter chain (ADR-158)
        params: {
          item: item ? nounPhraseFor(item) : undefined,
          container: container ? nounPhraseFor(container) : undefined
        },
        itemId: item?.id,
        itemName: item?.name,
        containerId: container?.id,
        containerName: container?.name,
        reason: 'cant_insert'
      })];
    }

    // Putting's report and its postReport hooks; inserting is always `in`,
    // so putting's primary event is put_in. The executor runs inserting's.
    return inTypedWords(context, delegateReport(delegation));
  },

  /**
   * Generate events when validation fails
   *
   * Uses simplified event pattern (ADR-097): domain event carries messageId directly.
   */
  blocked(context: ActionContext, result: ValidationResult): ISemanticEvent[] {
    const item = context.command.directObject?.entity;
    const container = context.command.indirectObject?.entity;

    const events: ISemanticEvent[] = [context.event('if.event.insert_blocked', {
      // Rendering data — EntityInfo for the formatter chain (ADR-158)
      messageId: blockedMessageId(context, result),
      params: {
        ...result.params,
        item: item ? nounPhraseFor(item) : undefined,
        container: container ? nounPhraseFor(container) : undefined
      },
      // Domain data — strings for handlers
      itemId: item?.id,
      itemName: item?.name,
      containerId: container?.id,
      containerName: container?.name,
      reason: result.error
    })];

    return events;
  }
};
