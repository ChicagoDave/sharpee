/**
 * Telling action (ADR-230 Phase 6, sketch ruling 4) — minimal interceptable
 * TELL :recipient ABOUT :topic.
 *
 * TELL is a core IF verb players constantly try. This action validates the
 * social preconditions and reports a helpful default ("X doesn't seem
 * interested") that per-entity interceptors override — or, for
 * character-modeled NPCs, the world's dialogue selector answers (ADR-310
 * D15). The stdlib layer itself never mutates world state; the character
 * package's selector callback may mutate the NPC's trait (ledger, pressure)
 * in the report path by design (contracts.md §4).
 *
 * Four-phase pattern; interceptor consultation through the shared
 * lifecycle engine (ADR-228) via `tellingLifecycle`.
 */

import { Action, ActionContext, ValidationResult } from '../../enhanced-types.js';
import { type ISemanticEvent } from '@sharpee/core';
import { TraitType } from '@sharpee/world-model';
import { IFActions } from '../../constants.js';
import { ActionMetadata } from '../../../validation/index.js';
import { ScopeLevel } from '../../../scope/types.js';
import { nounPhraseFor } from '../../../utils/index.js';
import {
  consultDialogueSelector,
  exchangeGrips,
  isExchangeGripped,
  markExchangeGripped,
  markThreadGripped,
  threadGrips,
  runConversationScene,
  placeMannerBeats,
  placeGreeting,
  topicPhrase,
  resolveSceneIntrusion
} from '../../helpers/dialogue-selector.js';
import {
  ActionLifecycleDescriptor,
  getLifecycleState,
  runPostValidate,
  runPostExecute,
  runPostReport,
  blockedMessageId
} from '../../lifecycle/index.js';

/**
 * Interceptor surface (ADR-228): the person told is the only consultable
 * entity of a TELL command.
 */
export const tellingLifecycle: ActionLifecycleDescriptor = {
  actionId: IFActions.TELLING,
  reportEventType: 'if.event.told',
  blockedEventType: 'if.event.tell_blocked',
  speech: { statement: (ctx) => ctx.command.topic?.text },
  contracts: { runsOwnHooks: ['postValidate', 'postExecute', 'postReport'] },
  slots: [
    {
      id: 'target',
      actionIds: [IFActions.TELLING],
      resolve: (ctx) => ctx.command.directObject?.entity,
      // ADR-239 (approved by David 2026-07-18): the told topic reaches the
      // target's hooks through sharedData — the ADR-231 D4 first-class
      // topic, mirrored exactly as report() puts it on `if.event.told`.
      seedData: (ctx) => ({
        topic: ctx.command.topic?.text,
        topicEntityId: ctx.command.topic?.entity
      })
    }
  ]
};

/** The TELL intent for the selection surface (ADR-231 D4's first-class topic). */
function tellIntent(context: ActionContext) {
  return {
    type: 'tell' as const,
    text: context.command.topic?.text,
    topicEntityId: context.command.topic?.entity
  };
}

export const tellingAction: Action & { metadata: ActionMetadata } = {
  id: IFActions.TELLING,
  requiredMessages: ['no_target', 'not_visible', 'too_far', 'not_actor', 'not_interested'],
  group: 'social',
  metadata: {
    requiresDirectObject: true,
    requiresIndirectObject: false,
    directObjectScope: ScopeLevel.AWARE
  },

  validate(context: ActionContext): ValidationResult {
    const target = context.command.directObject?.entity;
    if (!target) {
      return { valid: false, error: 'no_target' };
    }

    if (!context.canSee(target)) {
      return { valid: false, error: 'not_visible' };
    }
    if (context.world.getLocation(target.id) !== context.world.getLocation(context.actor.id)) {
      return { valid: false, error: 'too_far' };
    }
    if (!target.has(TraitType.ACTOR)) {
      return { valid: false, error: 'not_actor', params: { target: nounPhraseFor(target) } };
    }

    // ADR-320 D16: an open exchange claiming this input grips the firing —
    // the innermost active context wins outright, so the interceptor
    // phases (the topic table's dispatch path) are skipped for it and no
    // table bookkeeping runs. The probe is pure; selection happens in report.
    if (exchangeGrips(context, target, tellIntent(context))) {
      markExchangeGripped(context);
    } else if (threadGrips(context, target, tellIntent(context))) {
      // ADR-320 D14: a conversation thread claiming the input grips the
      // firing the same way — the precedence extends innermost-wins:
      // open exchange > active thread > parked resume > topic table.
      markThreadGripped(context);
    }
    if (!isExchangeGripped(context)) {
      // Run here, and never for an answer to an open question (ADR-320 D16) —
      // declared in contracts.runsOwnHooks. A thread's turn runs them too: the
      // topic table stands aside for it, and a clause that comes after
      // whatever answered does not (ADR-423 change 29).
      const state = getLifecycleState(context);
      const postVeto = state ? runPostValidate(context, state) : null;
      if (postVeto) return postVeto;
    }

    return { valid: true };
  },

  execute(context: ActionContext): void {
    // No world mutation — telling is pure conversation surface.
    const state = getLifecycleState(context);
    if (state && !isExchangeGripped(context)) runPostExecute(context, state);
  },

  blocked(context: ActionContext, result: ValidationResult): ISemanticEvent[] {
    const target = context.command.directObject?.entity;
    const messageId = blockedMessageId(context, result);

    const events: ISemanticEvent[] = [
      context.event('if.event.tell_blocked', {
        blocked: true,
        messageId,
        params: { ...result.params, target: target ? nounPhraseFor(target) : undefined },
        reason: result.error,
        targetId: target?.id,
        targetName: target?.name
      })
    ];

    return events;
  },

  report(context: ActionContext): ISemanticEvent[] {
    const target = context.command.directObject!.entity!;
    // ADR-231 D4: the first-class validated topic — verbatim free text,
    // plus the EntityId when the topic named an in-scope entity (quiet
    // entity-first resolution; interceptors key on topicEntityId).
    const topic = context.command.topic?.text;

    // ADR-320 D10 (Phase 8): addressing an NPC seated in a foreign scene
    // challenges that scene first — `blocks` refuses the consult and the
    // default response stands; `yields`/`protests` close it and the
    // address proceeds.
    const intrusion = resolveSceneIntrusion(context, target);

    // ADR-310 D15: character-modeled NPCs answer through the world's
    // dialogue selector; no selection falls through to the default.
    const selection = intrusion.blocks
      ? undefined
      : consultDialogueSelector(context, target, tellIntent(context));

    // ADR-320 D4: the address drives scene lifecycle (open on first
    // contact, move stamp, the selection's directives) — mutations run
    // through the world's registered scene runtime, never here.
    const sceneEvents = intrusion.blocks ? [] : runConversationScene(context, target, selection);

    const events: ISemanticEvent[] = [
      ...intrusion.events,
      context.event('if.event.told', {
        messageId: selection?.messageId ?? `${context.action.id}.not_interested`,
        params: { target: nounPhraseFor(target), topic: topicPhrase(context), ...selection?.params },
        targetId: target.id,
        targetName: target.name,
        topic,
        topicEntityId: context.command.topic?.entity
      }),
      // Author-channel events from the selection (ADR-318 D11) — no
      // message ID, projected by the `character` channel, never prose.
      ...(selection?.authorEvents ?? []),
      ...sceneEvents
    ];

    const state = getLifecycleState(context);
    if (state && !isExchangeGripped(context)) runPostReport(context, state, events, 'if.event.told');
    placeGreeting(events, 'if.event.told');
    // A manner beat leads into the answer it colors (GH #710).
    placeMannerBeats(context, events, 'if.event.told');
    return events;
  }
};
