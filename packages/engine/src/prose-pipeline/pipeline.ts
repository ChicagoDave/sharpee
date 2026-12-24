/**
 * Prose pipeline — orchestrates the per-turn event → block translation.
 *
 * Pipeline stages (from `processTurn`):
 *  1. Filter — drop `system.*` and `platform.*` events.
 *  2. Sort   — apply ADR-094 chain-metadata ordering.
 *  3. Route  — try the messageId path first (ADR-097), then dispatch
 *              by event type to a handler family.
 *  4. Assemble — handlers themselves call `createBlock`, so by the
 *                time blocks return here they already carry parsed
 *                bracket decorations and final `className`s.
 *
 * Public interface: `class ProsePipeline implements IProsePipeline`.
 * Engine constructs one instance during `installStory()` and calls
 * `processTurn` per turn (same three call sites as the retiring
 * `TextService`).
 *
 * Owner context: `@sharpee/engine` — internal prose pipeline.
 *
 * @see ADR-174 §Internal interfaces
 * @see ADR-094 Event Chaining (sort stage)
 * @see ADR-097 Domain Events with messageId (domain-message handler)
 */

import type { ITextBlock } from '@sharpee/text-blocks';
import type { LanguageProvider, RenderContext } from '@sharpee/if-domain';
import type { ISemanticEvent } from '@sharpee/core';
import type { WorldModel } from '@sharpee/world-model';

import { filterEvents } from './stages/filter.js';
import { sortEventsForProse } from './stages/sort.js';
import {
  createRenderWorld,
  createRenderContextFactory,
  WorldTextStateStore,
  type WorldModelLike,
} from './render-context.js';

import type { BracketReadOptions } from '@sharpee/text-blocks';
import type { HandlerContext } from './handlers/types.js';
import { withBracketOptions } from './bracket-scope.js';
import { phraseAvailable, renderViaPhrase } from './phrase-render.js';
import { createBlocks } from './assemble.js';
import { handleRoomDescription } from './handlers/room.js';
import { handleRevealed } from './handlers/revealed.js';
import {
  handleGameMessage,
  handleGenericEvent,
} from './handlers/generic.js';
import { handleGameStarted } from './handlers/game.js';
import { handlePlatformEvent } from './handlers/platform.js';
import { handleAudibilityHeard } from './handlers/audibility.js';
import { tryProcessDomainEventMessage } from './handlers/domain-message.js';
import { tryProcessExamined } from './handlers/examined.js';
import { handleImplicitTake } from './handlers/implicit-take.js';
import { handleCommandFailed } from './handlers/command-failed.js';
import { handleClientQuery } from './handlers/client-query.js';

import type { IProsePipeline, ProseSource, SlotContributor, SlotEntry } from './types.js';

/**
 * ADR-328 D3, the client-facing half: copy an event's `presence` tag (and
 * the `entities.location` it was computed from, and the mark of an act the
 * player did not perceive, ADR-400 D9) onto every block the event
 * rendered to. The one chokepoint between events and blocks — nothing is
 * dropped here; an absent event renders like any other and the client
 * decides. Events without a tag (the player's own actions, system
 * messages) leave their blocks untouched.
 *
 * @param event the source event
 * @param blocks the blocks its handler produced
 * @returns the same blocks, tagged when the event was
 */
function tagPresence(event: ISemanticEvent, blocks: ITextBlock[]): ITextBlock[] {
  if (event.presence === undefined || blocks.length === 0) return blocks;
  const location = event.entities?.location;
  return blocks.map((block) => ({
    ...block,
    presence: event.presence,
    ...(location !== undefined ? { location } : {}),
    ...(event.perceived === false ? { perceived: false } : {}),
  }));
}

/**
 * Engine-internal prose pipeline.
 *
 * Stateless transformer: events in, blocks out. Constructed once per
 * `installStory()` call with the active language provider; called per
 * turn by `GameEngine.executeTurn` and the meta-command path (the
 * same sites the retired `TextService.processTurn` had).
 */
export class ProsePipeline implements IProsePipeline {
  private readonly languageProvider: LanguageProvider;
  private readonly world?: WorldModelLike;
  /** Realize-time slot contributors, run in registration order each turn (ADR-195 §3). */
  private readonly slotContributors: SlotContributor[] = [];
  /**
   * Declarative slot entries (ADR-212 §1), keyed `(slotKey, owner)` — the
   * `\0`-joined memo-key shape. Last-wins on re-registration (AC-7); never
   * serialized, dropped with the pipeline on reload.
   */
  private readonly slotEntries = new Map<string, SlotEntry>();
  /**
   * The installed story's story-event types, in lower case (ADR-405). The
   * filter stage drops every event of these types; empty until a story
   * that declares some is installed.
   */
  private storyEvents: ReadonlySet<string> = new Set();
  /**
   * The installed story's bracket options (ADR-414 D4): its registered
   * class names and its warning for a bracket outside them. Undefined until
   * a story is installed; only platform names are decorations until then.
   */
  private brackets: BracketReadOptions | undefined;

  /**
   * @param languageProvider the active language provider (template → text)
   * @param world the read-only world model; when supplied, each turn builds a
   *   phrase-pipeline render-context factory (ADR-192, W2). Optional so legacy
   *   and test construction (string path only) keeps working without a world.
   */
  constructor(languageProvider: LanguageProvider, world?: WorldModelLike) {
    if (!languageProvider) {
      throw new Error(
        'ProsePipeline requires a LanguageProvider; got null/undefined.',
      );
    }
    this.languageProvider = languageProvider;
    this.world = world;
  }

  /**
   * Register a realize-time slot contributor (ADR-195 §3). Contributors run once
   * per turn at the top of `processTurn`, in registration order; that order feeds
   * the `(order, insertion)` tie-break of the slot store.
   *
   * @param contributor the slot contributor to run each turn.
   */
  registerSlotContributor(contributor: SlotContributor): void {
    this.slotContributors.push(contributor);
  }

  /**
   * Register a declarative slot entry (ADR-212 §1). Keyed `(slotKey, owner)`,
   * last-wins: `Map.set` replaces any prior entry under the same key, so a
   * loader re-registering on story load never double-contributes (AC-7).
   *
   * `Choice` content carries its own counter keys; the caller contract
   * (ADR-212 §4) is `entityId === owner` and `messageKey === counterKey ??
   * slotKey`. A mismatch is a silent double-counter bug, so it is warned on
   * here — never rewritten, never thrown (render-graceful posture).
   *
   * @param entry the slot entry to register (or replace).
   */
  registerSlotEntry(entry: SlotEntry): void {
    if (entry.content.kind === 'choice') {
      const expectedKey = entry.counterKey ?? entry.slotKey;
      if (
        entry.content.entityId !== entry.owner ||
        entry.content.messageKey !== expectedKey
      ) {
        // eslint-disable-next-line no-console
        console.warn(
          `[slot-entry] Choice content for ("${entry.slotKey}", "${entry.owner}") is counter-keyed ` +
            `("${entry.content.entityId}", "${entry.content.messageKey}"); expected ` +
            `("${entry.owner}", "${expectedKey}"). The counter will not track this entry's owner/counterKey.`,
        );
      }
    }
    this.slotEntries.set(`${entry.slotKey}\0${entry.owner}`, entry);
  }

  /**
   * Evaluate every registered slot entry against this turn's staging context
   * (ADR-212 §3) and contribute the content of each whose gate holds. Runs
   * BEFORE story-registered contributors — platform entries first, then
   * closures in registration order (deterministic `(order, insertion)` seq).
   *
   * Gate semantics: `owner-present` holds iff the owner shares the player's
   * containing room at staging time; an owner missing from the world resolves
   * to no room and simply never holds (AC-3 — a removed owner is inert, not an
   * error). A `predicate` gate is story/runtime code: a throw is warned and
   * treated as not-holding (render-graceful), never allowed to abort the turn.
   *
   * @param staging this turn's shared staging render context.
   */
  private stageSlotEntries(staging: RenderContext): void {
    if (this.slotEntries.size === 0) return;
    const playerId = staging.narrative?.playerId;
    const playerRoomId =
      playerId !== undefined
        ? staging.world.getContainingRoom(playerId)?.id
        : undefined;

    for (const entry of this.slotEntries.values()) {
      const gate = entry.gate ?? { kind: 'owner-present' as const };
      let holds = false;
      if (gate.kind === 'owner-present') {
        // Both rooms must EXIST and match — a roomless player never gates an
        // entry in, even against an equally roomless owner.
        holds =
          playerRoomId !== undefined &&
          staging.world.getContainingRoom(entry.owner)?.id === playerRoomId;
      } else {
        try {
          // The pipeline holds the minimal `WorldModelLike` surface; in
          // production it IS the live `WorldModel` the predicate contract
          // (ADR-212 §2) promises story code.
          // The pipeline holds the minimal `WorldModelLike` surface; a live
          // WorldModel satisfies it, so the narrowing cast is the real type
          // in production (ADR-212 §2) and a test's partial world in a unit test.
          const world = this.world;
          holds = world !== undefined && gate.holds(world as WorldModel);
        } catch (e) {
          // eslint-disable-next-line no-console
          console.warn(
            `[slot-entry] predicate gate for ("${entry.slotKey}", "${entry.owner}") threw: ` +
              `${(e as Error).message}. Entry contributes nothing this turn.`,
          );
        }
      }
      if (holds) {
        staging.contribute(entry.slotKey, entry.content, { order: entry.order });
      }
    }
  }

  /**
   * Build the handler context a render pass needs: the language provider,
   * the world, and (when a world exists) the phrase-pipeline render-context
   * factory backed by the world's persistent text state (ADR-192 W2,
   * ADR-196). Shared by `processTurn` and `renderStandalone`.
   */
  private buildHandlerContext(): HandlerContext {
    const makeRenderContext = this.world
      ? createRenderContextFactory(
          createRenderWorld(this.world),
          this.languageProvider.getLocaleSettings?.() ?? {},
          {
            person: this.languageProvider.getNarrativePerson?.() ?? 'third',
            playerId: this.world.hasPlayerCharacter ? this.world.playerCharacter.id : undefined,
          },
          // ADR-196: persistent text-state store backed by the world's `textState`
          // capability — survives save/restore, unlike the turn-scoped seams.
          new WorldTextStateStore(this.world),
          // ADR-414 D4: the template parser reads brackets with these.
          this.brackets,
        )
      : undefined;

    return {
      languageProvider: this.languageProvider,
      world: this.world,
      makeRenderContext,
      brackets: this.brackets,
    };
  }

  /**
   * Render one piece of prose to blocks outside the per-turn event flow:
   * the prologue's read point (ADR-298 D3, ADR-413 D1).
   *
   * A registered message goes through `renderViaPhrase`, the path a `phrase`
   * statement's event takes, with the params its template needs; a template
   * string goes through the language provider's template path. Where the
   * phrase machinery is not wired (a pipeline built with no world, or a
   * provider with no template path), a template string is cut into blocks as
   * inline text is, and a registered message cannot be rendered.
   *
   * @param source the prose: a template, or a registered message with its params
   * @param blockKey the key stamped on the blocks
   * @returns the realized blocks, or null when nothing can be rendered: the
   *   id is covered by no template or phrasebook, the template fails to
   *   parse (warned), or the result is empty
   */
  renderStandalone(source: ProseSource, blockKey: string): ITextBlock[] | null {
    return withBracketOptions(this.brackets, () => {
      const context = this.buildHandlerContext();
      const blocks =
        typeof source === 'string'
          ? this.renderTemplateBlocks(context, source, blockKey)
          : phraseAvailable(context)
            ? renderViaPhrase(context, source.messageId, source.params ?? {}, blockKey)
            : null;
      return blocks && blocks.length > 0 ? blocks : null;
    });
  }

  /**
   * Realize a template string to blocks keyed `blockKey`.
   *
   * @param context the render pass's handler context
   * @param template the template text
   * @param blockKey the key stamped on the blocks
   * @returns the blocks, or null when the template fails to parse (warned)
   */
  private renderTemplateBlocks(context: HandlerContext, template: string, blockKey: string): ITextBlock[] | null {
    const provider = context.languageProvider;
    if (!phraseAvailable(context) || typeof provider?.renderTemplate !== 'function') {
      return createBlocks(blockKey, template);
    }
    try {
      const blocks = provider.renderTemplate(template, {}, context.makeRenderContext!({}));
      return blocks.map((block) => ({ ...block, key: blockKey }));
    } catch (e) {
      // An authoring error (an unbound placeholder, bad syntax): warn and
      // render nothing, as `renderViaPhrase` does for a registered message.
      // eslint-disable-next-line no-console
      console.warn(`[phrase] renderTemplate(${JSON.stringify(blockKey)}) failed: ${(e as Error).message}`);
      return null;
    }
  }

  /**
   * Replace the story-event vocabulary the filter stage drops (ADR-405).
   *
   * @param types the installed story's story-event types; stored in lower
   *   case, the form the turn's event processor gives every event type
   */
  setStoryEvents(types: readonly string[]): void {
    this.storyEvents = new Set(types.map((type) => type.toLowerCase()));
  }

  /**
   * Replace the bracket options every render pass reads with (ADR-414 D4).
   *
   * @param options the installed story's registered names and its warning
   *   for a bracket outside them
   */
  setBracketOptions(options: BracketReadOptions): void {
    this.brackets = options;
  }

  processTurn(events: ISemanticEvent[]): ITextBlock[] {
    return withBracketOptions(this.brackets, () => this.processTurnPass(events));
  }

  /** The turn's render pass, run inside the story's bracket scope. */
  private processTurnPass(events: ISemanticEvent[]): ITextBlock[] {
    const filtered = filterEvents(events, this.storyEvents);
    const sorted = sortEventsForProse(filtered);

    const context: HandlerContext = this.buildHandlerContext();
    const makeRenderContext = context.makeRenderContext;

    // ADR-195 §3: stage realize-time slot contributions BEFORE any message
    // realizes. Declarative slot entries (ADR-212) stage first — platform
    // entries before story closures — then each contributor runs once, in
    // registration order, against a turn RenderContext whose `contribute`
    // writes the per-turn store every later message context peeks via
    // `slotContributions`. World-less pipelines have no factory, so there is
    // nothing to stage into — neither entries nor contributors run.
    if (
      makeRenderContext &&
      (this.slotEntries.size > 0 || this.slotContributors.length > 0)
    ) {
      const staging = makeRenderContext({});
      this.stageSlotEntries(staging);
      for (const contributor of this.slotContributors) {
        contributor(staging);
      }
    }

    const blocks: ITextBlock[] = [];
    for (const event of sorted) {
      blocks.push(...tagPresence(event, this.routeToHandler(event, context)));
    }

    return blocks;
  }

  /**
   * Route an event to its handler family.
   *
   * Order: try the ADR-097 messageId path first (catches every stdlib
   * domain event); then fall through to type-keyed handlers; finally
   * the catch-all generic handler.
   */
  private routeToHandler(
    event: ISemanticEvent,
    context: HandlerContext,
  ): ITextBlock[] {
    // Scene/exchange wire events (ADR-320 D12; AC11 isolation): their
    // `messageId` is structured wire DATA for the channel layer, never a
    // prose instruction — the player-facing render of a scene move is
    // the sound path (Phase 8) or the consulting action's own report.
    // Gated here so neither the domain-message path nor the generic
    // fallback can render them. Other `character.*` events (propagation
    // witnessed, goal steps, influence) keep rendering as before.
    if (
      event.type.startsWith('character.scene.') ||
      event.type.startsWith('character.exchange.')
    ) {
      return [];
    }

    // ADR-333 D1a: an examined entity in id mode resolves its description
    // through the language provider before the messageId path binds params.
    if (event.type === 'if.event.examined') {
      const examined = tryProcessExamined(event, context);
      if (examined) {
        return examined;
      }
    }

    const messageIdResult = tryProcessDomainEventMessage(event, context);
    if (messageIdResult) {
      return messageIdResult;
    }

    switch (event.type) {
      case 'game.started':
        return handleGameStarted(event, context);

      case 'if.event.room_description':
      case 'if.event.room.description':
        return handleRoomDescription(event, context);

      case 'game.message':
        return handleGameMessage(event, context);

      case 'if.event.revealed':
        return handleRevealed(event, context);

      // if.event.help_displayed / if.event.about_displayed carry messageIds
      // with lang-en-us templates (if.action.help.*, if.action.about.success)
      // and render via tryProcessDomainEventMessage above; their dedicated
      // handlers (help.text/about.text blocks no prose channel routes) were
      // removed 2026-07-02 (dungeo regression findings P3).

      case 'sound.audibility.heard':
        return handleAudibilityHeard(event, context);

      case 'if.event.implicit_take':
        return handleImplicitTake(event, context);

      case 'command.failed':
        return handleCommandFailed(event, context);

      case 'client.query':
        return handleClientQuery(event, context);

      default:
        // Platform lifecycle events carry `payload` (not `data`) and render
        // via the message registered under the event type itself.
        if (event.type.startsWith('platform.')) {
          return handlePlatformEvent(event, context);
        }
        return handleGenericEvent(event, context);
    }
  }
}

/**
 * Construct a `ProsePipeline` for the given language provider.
 *
 * Mirrors the `createTextService` factory the retired text-service
 * package exposed; callers can swap one for the other without
 * changing call shapes.
 */
export function createProsePipeline(
  languageProvider: LanguageProvider,
  world?: WorldModelLike,
): IProsePipeline {
  return new ProsePipeline(languageProvider, world);
}
