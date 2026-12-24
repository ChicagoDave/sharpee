/**
 * Story configuration and interfaces
 */

import { WorldModel, IFEntity, type IGameEvent, type SimpleEventHandler } from '@sharpee/world-model';
import { type LanguageProvider, type IChannelRegistry, type ClientCapabilities, type Parser } from '@sharpee/if-domain';
import { type INpcService, type ActSlots, type ActResult, type Action } from '@sharpee/stdlib';
import type { IPerceptionService } from '@sharpee/if-services';
import { EventProcessor } from '@sharpee/event-processor';
import { PluginRegistry } from '@sharpee/plugins';
import { EventEmitter } from '../events/event-emitter.js';
import { type IRestoreIdentity, type IRestoreReconciliation, type ISemanticEvent, type RandomService } from '@sharpee/core';
import type { GameContext, InputModeHandler } from '../types.js';
import type { ParsedCommandTransformer } from '../command/command-executor.js';
import type { ProseSource, SlotContributor, SlotEntry } from '../prose-pipeline/types.js';
import { NarrativeConfig } from './narrative/index.js';

/**
 * The engine as a story sees it at ready time (ADR-343).
 *
 * `Story.onEngineReady` receives this, not the `GameEngine` class: the
 * fourteen members a story registers on or reads from an engine that has
 * finished installing. `GameEngine` implements it, so the compiler holds
 * the facade to the role. The lifecycle (`start`/`stop`/`resume`/
 * `installStory`), save and restore, player switching, the text service,
 * introspection, history, and platform events are the host's and are
 * deliberately absent — a story reaching for them would be reaching past
 * its role.
 */
export interface StoryEngine {
  // --- Registration ---

  /** The turn-plugin registry a story registers daemons and watchers on. */
  getPluginRegistry(): PluginRegistry;

  /** The NPC service a story registers per-entity behaviors on (ADR-328 D5). */
  getNpcService(): INpcService;

  /** Register a declarative slot entry (ADR-212 §1). */
  registerSlotEntry(entry: SlotEntry): void;

  /** Register a realize-time slot contributor (ADR-195 §3). */
  registerSlotContributor(contributor: SlotContributor): void;

  /** Register a transformer that rewrites a parsed command before execution. */
  registerParsedCommandTransformer(transformer: ParsedCommandTransformer): void;

  /** Register a named input mode the story drives (e.g. a debug console). */
  registerInputMode(id: string, handler: InputModeHandler): void;

  // --- Reads ---

  /** The world the story built, as the engine holds it. */
  getWorld(): WorldModel;

  /** The live game context — the turn counter, the player, the metadata. */
  getContext(): GameContext;

  /** The language provider, for stories that register their own text. */
  getLanguageProvider(): LanguageProvider;

  /** The event processor, for stories that register their own handlers. */
  getEventProcessor(): EventProcessor;

  /** The engine's perception service: what an actor perceives of an event (ADR-400 D1, D12). */
  getPerceptionService(): IPerceptionService;

  /** The session's seeded random source (ADR-293). */
  getRandomService(): RandomService;

  /** The capabilities the client negotiated at `start()` (ADR-216). */
  getClientCapabilities(): ClientCapabilities;

  /** Perform one action as an actor, through the engine's execution entry (ADR-329 D4). */
  executeAsActor(actorId: string, actionId: string, slots?: ActSlots): ActResult;
}

/**
 * Story configuration
 */
export interface StoryConfig {
  /**
   * Story ID
   */
  id: string;
  
  /**
   * Story title
   */
  title: string;
  
  /**
   * Story authors (ADR-298). Always an array — single-author stories
   * use a one-element array. Kept as data; consumers join for display.
   */
  authors: string[];

  /**
   * Story testers (ADR-298). Credited on the info channel beside
   * `authors`; never joined into the byline.
   */
  testers?: string[];

  /**
   * Credit lines for the opening banner's `author-list` section. Each
   * string becomes one `author-list`-classed paragraph. Use this when
   * the banner needs distinct credit lines (e.g., a primary author
   * line plus a "Ported by …" line, or multiple separate roles).
   *
   * When omitted, the engine falls back to a single `author-list`
   * entry built from `authors` (joined with ", ").
   */
  credits?: string[];

  /**
   * The story's prologue (ADR-298 D3, ADR-413 D1), shown by the opening's
   * `show-prologue` routine on the dedicated `prologue` channel. It is
   * rendered as a phrase is: a string is a template (a blank line starts a
   * paragraph, a single newline a flush line, a placeholder is read); the
   * object names a registered message and carries the params its template
   * needs, so a story that keeps its prologue as a phrase gets that phrase's
   * variants and shape.
   */
  prologue?: ProseSource;

  /**
   * The story's own bracket names (ADR-414 D4): each may be written in a
   * bracket (`[gilt:GOLD LEAF]`) and reaches the page as a span with that
   * class, which the story's stylesheet styles. The platform's own names
   * need no listing. A Chord story's `define browser classes` block arrives
   * here; a TypeScript story lists its names directly.
   *
   * Each name is lowercase letters, digits and hyphens, starting with a
   * letter; not a platform name; not listed twice; and not beginning
   * `sharpee-`. `installStory` refuses a story whose list breaks a rule. A
   * bracket whose name is in neither list is printed as typed, with a
   * warning in the log.
   */
  browserClasses?: string[];

  /**
   * Story version (semantic version, e.g., "1.0.0" or "1.0.0-beta")
   */
  version: string;

  /**
   * Build date (ISO 8601 format, e.g., "2026-01-25T02:58:10Z")
   * Auto-generated by build.sh, used in banner display.
   */
  buildDate?: string;

  /**
   * Story description
   */
  description?: string;
  
  /**
   * Website URL
   */
  website?: string;
  
  /**
   * Contact email
   */
  email?: string;
  
  /**
   * Story tags
   */
  tags?: string[];
  
  /**
   * IFID (Interactive Fiction ID)
   */
  ifid?: string;
  
  /**
   * License
   */
  license?: string;
  
  /**
   * Release date
   */
  releaseDate?: string;
  
  /**
   * Custom configuration
   */
  custom?: Record<string, any>;

  /**
   * Transcript auto-assertion policy (go-live Phase 6e, #253): what the
   * test runner writes for a NEW command's first run. Consumed by the test
   * harness only — inert at play time. Absent = "let me decide" (the runner
   * writes nothing; an unasserted command keeps its ADR-294 D2 failure).
   * Sourced from the `.story` header's `auto-assertion:` field so the CLI
   * and the IDE apply the identical policy.
   */
  autoAssertion?: 'all-emitted-text' | 'room-description' | 'room-name-and-description';

  /**
   * Narrative settings (perspective, tense)
   *
   * ADR-089: Controls how the story narrates player actions.
   * Defaults to 2nd person present tense ("You take the lamp").
   *
   * @example
   * // 1st person narrative (Anchorhead-style)
   * narrative: { perspective: '1st' }
   *
   * @example
   * // 3rd person with specific pronouns
   * narrative: { perspective: '3rd', playerPronouns: PRONOUNS.SHE_HER }
   */
  narrative?: NarrativeConfig;

  /**
   * Implicit action settings (ADR-104)
   *
   * Controls automatic inference and implicit actions like "first taking".
   * All default to true.
   *
   * @example
   * // Disable all implicit behavior (strict mode)
   * implicitActions: { inference: false, implicitTake: false }
   *
   * @example
   * // Allow inference but disable implicit take
   * implicitActions: { implicitTake: false }
   */
  implicitActions?: {
    /**
     * Whether to infer alternative targets when pronouns fail requirements.
     * Example: "read it" (it=mailbox) infers leaflet if only readable thing.
     * Default: true
     */
    inference?: boolean;

    /**
     * Whether to automatically take items when actions require holding them.
     * Example: "read leaflet" auto-takes if not held.
     * Default: true
     */
    implicitTake?: boolean;
  };
}

/**
 * Custom vocabulary that a story can provide
 */
export interface CustomVocabulary {
  /**
   * Custom verbs for this story
   */
  verbs?: Array<{
    actionId: string;
    verbs: string[];
    pattern?: string;
    prepositions?: string[];
  }>;
  
  /**
   * Custom nouns (future expansion)
   */
  nouns?: Array<{
    word: string;
    entityId?: string;
    priority?: number;
  }>;
  
  /**
   * Custom adjectives (future expansion)
   */
  adjectives?: Array<{
    word: string;
    entityId?: string;
  }>;
}

/**
 * Story interface — what a story module's `createStory()` factory returns.
 *
 * ADR-248 factory-only contract: a story module exports exactly
 * `export function createStory(): Story` (no `story`/`config`/default
 * singleton exports). Every boot — including an in-process restart reboot —
 * calls the factory for a fresh instance, so all mutable story state must
 * live on the instance (or in closures created during initializeWorld),
 * never at module level. `initializeWorld` runs at most once per instance.
 */
/**
 * One routine of a story's opening: the prologue text, the title banner,
 * or the first look at the starting room.
 */
export type OpeningRoutine = 'show-prologue' | 'show-banner' | 'do-first-look';

/** Every opening routine there is, in the default order. */
export const OPENING_ROUTINES: readonly OpeningRoutine[] = Object.freeze([
  'show-prologue',
  'show-banner',
  'do-first-look'
]);

/**
 * The opening a story gets when it states none: prologue, banner, look.
 * `show-prologue` prints nothing for a story whose config has no prologue.
 */
export const DEFAULT_OPENING: readonly OpeningRoutine[] = OPENING_ROUTINES;

export interface Story {
  /**
   * Story configuration
   */
  config: StoryConfig;

  /**
   * The story's opening, as the ordered list of routines the engine runs
   * once when a new game begins (`GameEngine.runOpening()`), outside the
   * turn cycle. The list is exactly what is printed: a routine left out is
   * not run, and an empty list prints nothing. A story that leaves the
   * field out gets `DEFAULT_OPENING`. The install refuses a list that
   * repeats a routine, names an unknown one, or names `show-prologue` when
   * the config has no prologue.
   */
  readonly opening?: readonly OpeningRoutine[];

  /**
   * The story's story-event vocabulary (ADR-405): the type of every event
   * the story raises as a signal of its own, for its channels and state
   * machines to hear. A story event is not prose. The engine hands this
   * list to the prose pipeline when the story is installed, and the
   * pipeline renders no event of these types, whatever its name or data;
   * channels and plugins still receive every one. A story that leaves the
   * field out declares none, and its events render as they always have.
   */
  readonly storyEvents?: readonly string[];

  /**
   * The story's identity stamp (ADR-388 D4): a content hash the story's
   * compiler computed over every identity it can persist a key under. The
   * engine records it in each save's metadata, so a restore can tell a save
   * written by this exact story from one written before an edit. Optional:
   * a story written in TypeScript declares none, and its saves carry none.
   */
  readonly identityStamp?: string;

  /**
   * Initialize the world for this story
   */
  initializeWorld(world: WorldModel): void;
  
  /**
   * Name the entity that holds the player role.
   *
   * A lookup, not a build: `initializeWorld` has already run, so the
   * character exists and is placed by the time this is called (ADR-327 D10).
   * Building an unplaced actor here leaves every scope-dependent assertion
   * running against an empty scope.
   *
   * The returned entity must satisfy three conditions, checked by the
   * `validate-role-holder` install step immediately after this call:
   *
   *  1. it is placed somewhere in the world — an unplaced player character
   *     is nowhere to play, and nothing places it for you;
   *  2. it carries an `ActorTrait`;
   *  3. that trait marks it playable (`isPlayable`).
   *
   * A holder that fails any of them fails the install, naming the entity
   * and the condition. Nothing is repaired on the story's behalf.
   *
   * @param world the world `initializeWorld` built
   * @returns the entity that holds the player role
   */
  createPlayer(world: WorldModel): IFEntity;
  
  /**
   * Get custom actions for this story (optional). Each is a four-phase
   * stdlib `Action`; the install step registers them on the action registry.
   */
  getCustomActions?(): Action[];
  
  /**
   * Get custom vocabulary for this story (optional)
   * Called after story initialization to register custom verbs, nouns, etc.
   */
  getCustomVocabulary?(): CustomVocabulary;
  
  /**
   * Story-specific initialization (optional)
   */
  initialize?(): void;
  
  /**
   * Extend the parser with story-specific vocabulary (optional)
   */
  extendParser?(parser: Parser): void;
  
  /**
   * Extend the language provider with story-specific messages (optional)
   */
  extendLanguage?(language: LanguageProvider): void;

  /**
   * Called after the engine is fully initialized (optional).
   * Use this to register parsed command transformers or other engine hooks.
   *
   * @param engine - The fully initialized game engine
   */
  onEngineReady?(engine: StoryEngine): void;

  /**
   * Register or override channels on the platform's channel registry
   * (ADR-163 §6, §7, §14). Invoked by `engine.start()` before the
   * `ChannelService` is constructed.
   *
   * Stories use this hook to:
   *  - Add story-specific channels (e.g., a `debug-stats` JSON channel
   *    for renderer overlays).
   *  - Override a standard channel by re-registering an `IOChannel`
   *    with the same id (last-write-wins per ADR-163 §6).
   *  - Register dynamic image / ambient channels via stdlib's
   *    `createImageChannel` / `createAmbientChannel` builders.
   *
   * The registry passed in is the same instance for the lifetime of
   * the engine. Re-registrations persist across the session.
   */
  registerChannels?(registry: IChannelRegistry): void;

  /**
   * Called after a save has been fully restored (optional, ADR-289 D2).
   *
   * The engine is the only layer that knows a restore happened; a story is
   * the only layer that knows what its own persisted keys mean. This hook
   * joins the two without either reaching into the other.
   *
   * **Contract: the engine is FULLY restored when this runs.** It fires as
   * the last act of the restore — after the world snapshot, plugin states,
   * the action-RNG reseed, and undo-snapshot clearing — never immediately
   * after `world.loadJSON`. A hook fired mid-sequence would let the story
   * observe a half-restored engine, which is the same class of defect
   * ADR-289 exists to close: an observer seeing state mid-mutation.
   *
   * **Not called on undo.** `undo()` also replaces the world via
   * `loadJSON`, but undo snapshots are taken from the current session's
   * world — already swept at load or restore — and `clearUndoSnapshots()`
   * runs after every restore, so no stale key can enter the undo buffer.
   * See the comment at the undo site.
   *
   * @param world - The fully restored world model
   * @param restoredTurn - The save's turn count: the number of turns it had
   *   played, which is the turn its last turn-end phase ran on
   * @param identity - The engine's comparison of the save's identity stamp
   *   with the story's (ADR-388 D5). A story whose keys are name-derived
   *   reconciles the save against its manifest when `matches` is false.
   * @returns the reconciliation report when the story reconciled, which the
   *   engine delivers after the restore's completion event; nothing otherwise
   */
  onWorldRestored?(world: WorldModel, restoredTurn: number, identity: IRestoreIdentity): IRestoreReconciliation | undefined | void;
}

/**
 * Extended story class with event handling capabilities
 */
export class StoryWithEvents implements Story {
  config: StoryConfig;
  private eventEmitter: EventEmitter;
  
  constructor(config: StoryConfig) {
    this.config = config;
    this.eventEmitter = new EventEmitter();
  }
  
  /**
   * Register a story-level event handler (daemon)
   */
  on(eventType: string, handler: SimpleEventHandler): void {
    this.eventEmitter.on(eventType, handler);
  }
  
  /**
   * Remove a story-level event handler
   */
  off(eventType: string, handler: SimpleEventHandler): void {
    this.eventEmitter.off(eventType, handler);
  }
  
  /**
   * Emit an event to story-level handlers
   * Returns any semantic events generated by handlers
   */
  emit(event: IGameEvent): ISemanticEvent[] {
    return this.eventEmitter.emit(event);
  }
  
  // Abstract methods that must be implemented by subclasses
  initializeWorld(world: WorldModel): void {
    throw new Error('initializeWorld must be implemented');
  }
  
  createPlayer(world: WorldModel): IFEntity {
    throw new Error('createPlayer must be implemented');
  }
}

/**
 * Validate story configuration
 */
export function validateStoryConfig(config: StoryConfig): void {
  if (!config.id || !config.title || !config.authors?.length || !config.version) {
    throw new Error('Missing required story configuration fields');
  }

  // Validate semantic version (allows prerelease tags like -beta, -alpha.1, etc.)
  const versionRegex = /^\d+\.\d+\.\d+(-[a-zA-Z0-9.-]+)?$/;
  if (!versionRegex.test(config.version)) {
    throw new Error('Invalid version format. Must be semantic version (e.g., 1.0.0 or 1.0.0-beta)');
  }
}

