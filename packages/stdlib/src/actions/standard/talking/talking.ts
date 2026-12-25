/**
 * Talking action - initiate conversation with NPCs
 *
 * This action handles general talking/greeting NPCs.
 * More specific conversation topics use ASK/TELL.
 *
 * Uses four-phase pattern:
 * 1. validate: Check target exists, is visible, is an actor
 * 2. execute: Analyze conversation state (no world mutations)
 * 3. blocked: Handle validation failures
 * 4. report: Emit talked event and success message
 *
 * Interceptor consultation (ADR-118) runs through the shared lifecycle
 * engine (ADR-228) via `talkingLifecycle` — no hand-rolled hook plumbing.
 */

import { Action, ActionContext, ValidationResult } from '../../enhanced-types.js';
import { type ISemanticEvent } from '@sharpee/core';
import { type IFEntity, TraitType, ActorTrait } from '@sharpee/world-model';
import { IFActions } from '../../constants.js';
import { TalkedEventData } from './talking-events.js';
import { ActionMetadata } from '../../../validation/index.js';
import { ScopeLevel } from '../../../scope/types.js';
import { nounPhraseFor } from '../../../utils/index.js';
import {
  consultDialogueSelector,
  giveHeldLine,
  heldLineReady,
  isHeldLineGripped,
  markHeldLineGripped,
  roomOf,
  exchangeGrips,
  isExchangeGripped,
  isThreadGripped,
  markExchangeGripped,
  markThreadGripped,
  resolveImplicitPartner,
  threadGrips,
  runConversationScene,
  placeMannerBeats,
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
 * Interceptor surface (ADR-228): the person talked to is the only
 * consultable entity of a TALK command.
 *
 * Wiring this closed a live Dungeo dead-registration bug (ADR-118 hook
 * audit): `TrollTalkingInterceptor` — a preValidate veto implementing the
 * MDL-canon "Unfortunately, the troll can't hear you" when the troll is
 * incapacitated — was registered under `if.action.talking` but never
 * consulted, because talking was unwired.
 */
export const talkingLifecycle: ActionLifecycleDescriptor = {
  actionId: IFActions.TALKING,
  reportEventType: 'if.event.talked',
  blockedEventType: 'if.event.talk_blocked',
  speech: {},
  contracts: { runsOwnHooks: ['postValidate', 'postExecute', 'postReport'] },
  slots: [
    {
      id: 'target',
      actionIds: [IFActions.TALKING],
      resolve: (ctx) => talkTarget(ctx)
    }
  ]
};

/**
 * Shared data passed between execute and report phases
 */
interface TalkingSharedData {
  targetName?: string;
  messageId?: string;
  eventData?: TalkedEventData;
  /** The partner a targetless continuation prompt resolved to (ADR-320 D14). */
  implicitTarget?: IFEntity;
}

function getTalkingSharedData(context: ActionContext): TalkingSharedData {
  return context.sharedData as TalkingSharedData;
}

/**
 * The person this firing talks to: the parsed direct object, or — for a
 * targetless continuation prompt ("tell me more" / "continue" / "go on" /
 * "and?", ADR-320 D14) — the partner validation resolved implicitly.
 */
function talkTarget(context: ActionContext): IFEntity | undefined {
  return context.command.directObject?.entity ?? getTalkingSharedData(context).implicitTarget;
}

/**
 * Why this person cannot be talked to now, or undefined when they can.
 */
function refusalToTalk(context: ActionContext, target: IFEntity): ValidationResult | undefined {
  const { actor, world } = context;

  if (!context.canSee(target)) {
    return { valid: false, error: 'not_visible' };
  }

  // Anyone in the same room is near enough, also on a sofa (ADR-421 D5).
  if (roomOf(world, target.id) !== roomOf(world, actor.id)) {
    return { valid: false, error: 'too_far' };
  }

  if (!target.has(TraitType.ACTOR)) {
    return { valid: false, error: 'not_actor', params: { target: nounPhraseFor(target) } };
  }

  // Prevent talking to self
  if (target.id === actor.id) {
    return { valid: false, error: 'self' };
  }

  // Check if NPC is available to talk
  // Handle both direct trait property and customProperties
  const conversation = target.getTrait(ActorTrait)?.customProperties?.['conversation'];
  if (conversation && conversation.isAvailable !== undefined && !conversation.isAvailable) {
    return { valid: false, error: 'not_available', params: { target: nounPhraseFor(target) } };
  }
  return undefined;
}

/** Whether an open question, a held line or a thread answers this firing in place of the usual reply. */
function isGripped(context: ActionContext): boolean {
  return isExchangeGripped(context) || isHeldLineGripped(context) || isThreadGripped(context);
}

export const talkingAction: Action & { metadata: ActionMetadata } = {
  id: IFActions.TALKING,
  requiredMessages: [
    'no_target',
    'not_visible',
    'too_far',
    'not_actor',
    'self',
    'not_available',
    'talked',
    'no_response',
    'acknowledges',
    'first_meeting',
    'greets_back',
    'formal_greeting',
    'casual_greeting',
    'greets_again',
    'remembers_you',
    'friendly_greeting',
    'has_topics',
    'nothing_to_say'
  ],
  
  validate(context: ActionContext): ValidationResult {
    let target = context.command.directObject?.entity;

    // A targetless firing is a continuation prompt (ADR-320 D14): it goes to
    // whoever has more to say, a running thread before a held line (ADR-421
    // D5). With nobody, the default no-target path stands.
    const isContinuation = !target;
    if (!target) {
      target = resolveImplicitPartner(context, (person) => !refusalToTalk(context, person));
      if (target) getTalkingSharedData(context).implicitTarget = target;
    }

    // Must have someone to talk to
    if (!target) {
      return {
        valid: false,
        error: 'no_target'
      };
    }

    const refusal = refusalToTalk(context, target);
    if (refusal) return refusal;

    // ADR-320 D16: an open exchange claiming this input grips the firing —
    // the innermost active context wins outright, so the interceptor
    // phases (the topic table's dispatch path) are skipped for it and no
    // table bookkeeping runs. The probe is pure; selection happens in report.
    if (exchangeGrips(context, target, { type: 'talk-to' })) {
      markExchangeGripped(context);
    } else if (isContinuation && threadGrips(context, target, { type: 'talk-to' })) {
      markThreadGripped(context); // `go on` goes on with a running thread first
    } else if (heldLineReady(context, target)) {
      // ADR-421 D5: a held line comes before a thread's next beat, and that
      // before the usual reply.
      markHeldLineGripped(context);
    } else if (threadGrips(context, target, { type: 'talk-to' })) {
      // ADR-320 D14: a conversation thread claiming the input grips the
      // firing the same way — the precedence extends innermost-wins:
      // open exchange > active thread > parked resume > topic table.
      markThreadGripped(context);
    } else {
      // Not gripped: the topic table's postValidate runs here, never for a
      // gripped input (ADR-320 D16) — declared in contracts.runsOwnHooks.
      const state = getLifecycleState(context);
      const postVeto = state ? runPostValidate(context, state) : null;
      if (postVeto) return postVeto;
    }

    return { valid: true };
  },
  
  execute(context: ActionContext): void {
    // Talking has NO world mutations - it's a social interaction
    // Analyze conversation state and store in sharedData for report phase
    const target = talkTarget(context)!;
    const sharedData = getTalkingSharedData(context);

    // Build event data
    const eventData: TalkedEventData = {
      target: target.id,
      targetName: target.name
    };

    // Check NPC conversation state
    // Handle both direct trait property and customProperties
    const targetActor = target.getTrait(ActorTrait);
    const conversation = targetActor?.customProperties?.['conversation'];
    let messageId = 'talked';

    if (conversation) {
      // Add conversation state
      eventData.conversationState = conversation.state || 'initial';
      eventData.hasTopics = !!(conversation.topics && Object.keys(conversation.topics).length > 0);

      // Check if this is first conversation
      if (!conversation.hasGreeted) {
        eventData.firstMeeting = true;

        // Determine greeting type
        if (conversation.personality === 'formal') {
          messageId = 'formal_greeting';
        } else if (conversation.personality === 'casual') {
          messageId = 'casual_greeting';
        } else {
          messageId = 'first_meeting';
        }
      } else {
        // Subsequent meetings
        if (conversation.relationship === 'friendly') {
          messageId = 'friendly_greeting';
        } else if (conversation.remembersPlayer) {
          messageId = 'remembers_you';
        } else {
          messageId = 'greets_again';
        }
      }

      // Don't override special greetings with topic messages
      const isSpecialGreeting = ['formal_greeting', 'casual_greeting', 'first_meeting',
                                'friendly_greeting', 'remembers_you'].includes(messageId);

      // Only check topics if not a special greeting
      if (!isSpecialGreeting) {
        if (eventData.hasTopics) {
          messageId = 'has_topics';
        } else if (messageId === 'greets_again' && !eventData.hasTopics &&
                   conversation.topics !== undefined) {
          // Only say "nothing to say" if topics were explicitly defined as empty
          messageId = 'nothing_to_say';
        }
      }
    } else {
      // NPC without conversation system
      messageId = 'no_response';
    }

    // Store in sharedData for report phase
    sharedData.targetName = target.name;
    sharedData.messageId = messageId;
    sharedData.eventData = eventData;

    const state = getLifecycleState(context);
    if (state && !isGripped(context)) runPostExecute(context, state);
  },

  blocked(context: ActionContext, result: ValidationResult): ISemanticEvent[] {
    const target = talkTarget(context);

    const messageId = blockedMessageId(context, result);

    const events: ISemanticEvent[] = [context.event('if.event.talk_blocked', {
      blocked: true,
      messageId,
      // params carry EntityInfo for the formatter chain (ADR-158)
      params: {
        ...result.params,
        target: target ? nounPhraseFor(target) : undefined
      },
      reason: result.error,
      targetId: target?.id,
      targetName: target?.name
    })];

    return events;
  },

  report(context: ActionContext): ISemanticEvent[] {
    const events: ISemanticEvent[] = [];
    const sharedData = getTalkingSharedData(context);

    // Emit talked event with messageId for text rendering
    // params carry EntityInfo for the formatter chain (ADR-158)
    const target = talkTarget(context);

    // ADR-320 D10 (Phase 8): addressing an NPC seated in a foreign scene
    // challenges that scene first — `blocks` refuses the consult and the
    // default response stands; `yields`/`protests` close it and the
    // address proceeds.
    const intrusion = target
      ? resolveSceneIntrusion(context, target)
      : { blocks: false, events: [] };

    // ADR-310 D15: character-modeled NPCs greet through the world's
    // dialogue selector; no selection falls through to the default.
    // Selector messageIds are fully-qualified — no action-id prefix.
    // A held line comes first (ADR-421 D5), unless this firing was already
    // settled for a question, or `go on` for a running thread. One let go
    // here, because its list came to saying nothing, leaves the usual reply.
    const goesOnWithThread = isThreadGripped(context) && !context.command.directObject;
    const given = target && !intrusion.blocks && !isExchangeGripped(context) && !goesOnWithThread
      ? giveHeldLine(context, target)
      : undefined;
    if (given?.handled) markHeldLineGripped(context);
    const selection = given?.handled
      ? given
      : target && !intrusion.blocks
        ? consultDialogueSelector(context, target, { type: 'talk-to' })
        : undefined;

    // ADR-320 D4: the address drives scene lifecycle (open on first
    // contact, move stamp, the selection's directives) — mutations run
    // through the world's registered scene runtime, never here.
    const sceneEvents = target && !intrusion.blocks
      ? runConversationScene(context, target, selection)
      : [];

    // Asking for a line can close the player's other conversation first, and
    // its parting words come before the line.
    const lineAt = given?.handled ? sceneEvents.findIndex((event) => event.type === 'character.scene.utterance') : 0;
    const before = sceneEvents.slice(0, Math.max(0, lineAt));

    events.push(...intrusion.events, ...before);
    if (given && !given.handled) events.push(...(given.authorEvents ?? []));
    events.push(context.event('if.event.talked', {
      messageId: selection?.messageId ?? `${context.action.id}.${sharedData.messageId || 'talked'}`,
      params: {
        target: target ? nounPhraseFor(target) : { name: sharedData.targetName },
        ...selection?.params
      },
      ...sharedData.eventData
    }));
    // Author-channel events from the selection (ADR-318 D11)
    events.push(...(selection?.authorEvents ?? []));
    events.push(...sceneEvents.slice(before.length));

    const state = getLifecycleState(context);
    if (state && !isGripped(context)) runPostReport(context, state, events, 'if.event.talked');
    // A manner beat leads into the greeting it colors (GH #710).
    placeMannerBeats(context, events, 'if.event.talked');

    return events;
  },

  group: "social",

  metadata: {
    requiresDirectObject: true,
    requiresIndirectObject: false,
    directObjectScope: ScopeLevel.AWARE
  }
};
