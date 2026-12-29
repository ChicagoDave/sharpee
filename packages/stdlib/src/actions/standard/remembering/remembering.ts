/**
 * Remembering action: what the one who acts remembers (ADR-418 D8, as
 * Amendment 1 A6 leaves it).
 *
 * `remember` alone asks what to remember, and names the lists that have
 * something in them. `remember places`, `things` or `people` lists what the
 * actor remembers of that kind. `remember <thing>` says that they remember
 * it, and a story's own text for it is an `on the player remembering` clause
 * on the thing. What is remembered is `RecallBehavior`'s to say.
 *
 * Uses four-phase pattern:
 * 1. validate: a thing that is named is one the actor remembers
 * 2. execute: no world mutations
 * 3. report: emits if.event.remembered with the list or the thing
 * 4. blocked: emits if.event.remember_blocked
 *
 * It takes a turn, as looking does.
 *
 * Public interface: rememberingAction, rememberingLifecycle.
 * Owner context: stdlib / standard actions / observation
 */

import { type ISemanticEvent } from '@sharpee/core';
import type { MemoryKind, Phrase, PhraseList } from '@sharpee/if-domain';
import { RecallBehavior, TraitType, type IFEntity } from '@sharpee/world-model';
import { ScopeLevel } from '../../../scope/types.js';
import { nounPhraseFor } from '../../../utils/index.js';
import { ActionMetadata } from '../../../validation/index.js';
import { IFActions } from '../../constants.js';
import { Action, ActionContext, ValidationResult } from '../../enhanced-types.js';
import { ActionLifecycleDescriptor, blockedMessageId } from '../../lifecycle/index.js';
import type { RememberedEventData } from './remembering-events.js';

const KINDS: readonly MemoryKind[] = ['places', 'things', 'people'];

/** Interceptor surface (ADR-228): the thing, person or place remembered. */
export const rememberingLifecycle: ActionLifecycleDescriptor = {
  actionId: IFActions.REMEMBERING,
  reportEventType: 'if.event.remembered',
  blockedEventType: 'if.event.remember_blocked',
  slots: [
    {
      id: 'target',
      actionIds: [IFActions.REMEMBERING],
      resolve: (ctx) => ctx.command.directObject?.entity
    }
  ]
};

/**
 * What the actor remembers of one kind. Scenery is left out of the things
 * until they have examined it, as a room's own listing leaves it out.
 */
function remembered(context: ActionContext, kind: MemoryKind): IFEntity[] {
  return RecallBehavior.heldBy(context.actor, context.world).flatMap(({ subject, marks }) => {
    const entity = context.world.getEntity(subject);
    if (!entity) return [];
    const its: MemoryKind = entity.has(TraitType.ROOM) ? 'places' : entity.has(TraitType.ACTOR) ? 'people' : 'things';
    const passedOver = its === 'things' && entity.has(TraitType.SCENERY) && !marks.has('examined');
    return its === kind && !passedOver ? [entity] : [];
  });
}

/** The list the command asks for, by the language's words for each. */
function kindAsked(context: ActionContext): MemoryKind | undefined {
  const last = context.command.parsed.tokens.at(-1)?.normalized;
  const { memoryKinds } = context.world.getLanguageWords();
  return last === undefined ? undefined : KINDS.find((kind) => memoryKinds[kind].includes(last));
}

/**
 * A list's item. Things and people have their own articles, as in a room's
 * listing, so that two alike are counted together. A place is one of a kind.
 */
function item(entity: IFEntity, kind: MemoryKind): Phrase {
  const noun = nounPhraseFor(entity);
  return kind === 'places' && noun.articleType !== 'none' ? { ...noun, articleType: 'definite' } : noun;
}

function list(conj: PhraseList['conj'], items: Phrase[]): PhraseList {
  return { kind: 'list', conj, items };
}

export const rememberingAction: Action & { metadata: ActionMetadata } = {
  id: IFActions.REMEMBERING,

  defaultScope: {
    target: ScopeLevel.REMEMBERED
  },

  requiredMessages: ['what', 'nothing', 'none_of_those', 'listed', 'remembered', 'no_memory'],

  group: 'observation',

  metadata: {
    requiresDirectObject: false,
    requiresIndirectObject: false,
    directObjectScope: ScopeLevel.REMEMBERED,
    notFoundMessage: 'no_memory'
  },

  validate(context: ActionContext): ValidationResult {
    const target = context.command.directObject?.entity;
    if (target && RecallBehavior.recall(context.actor, target.id, context.world) !== 'held') {
      return { valid: false, error: 'no_memory' };
    }
    return { valid: true };
  },

  execute(): void {
    // Calling something to mind changes nothing.
  },

  blocked(context: ActionContext, result: ValidationResult): ISemanticEvent[] {
    return [context.event('if.event.remember_blocked', {
      blocked: true,
      messageId: blockedMessageId(context, result),
      params: { ...result.params },
      reason: result.error,
      targetId: context.command.directObject?.entity?.id
    })];
  },

  report(context: ActionContext): ISemanticEvent[] {
    const say = (message: string, params: Record<string, Phrase>, data: Omit<RememberedEventData, 'actorId'>): ISemanticEvent[] =>
      [context.event('if.event.remembered', { messageId: `${context.action.id}.${message}`, params, actorId: context.actor.id, ...data })];

    const target = context.command.directObject?.entity;
    if (target) return say('remembered', { target: nounPhraseFor(target) }, { target: target.id });

    const kind = kindAsked(context);
    if (kind) {
      const items = remembered(context, kind);
      return items.length > 0 ? say('listed', { items: list('and', items.map((entity) => item(entity, kind))) }, { kind }) : say('none_of_those', {}, { kind });
    }

    const { memoryKinds } = context.world.getLanguageWords();
    const kinds = KINDS.filter((each) => remembered(context, each).length > 0);
    return kinds.length > 0
      ? say('what', { kinds: list('or', kinds.map((each) => ({ kind: 'literal', text: memoryKinds[each][0] }))) }, {})
      : say('nothing', {}, {});
  }
};
