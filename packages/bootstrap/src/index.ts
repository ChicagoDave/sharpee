/**
 * @sharpee/bootstrap — load and assemble a Sharpee story into a runnable game.
 *
 * The single story-loading implementation for the platform: transcript-tester,
 * the CLI bundle, and devkit all call this instead of hand-copying it (ADR-180).
 * Resolves a story module (entry-aware) and assembles GameEngine + world +
 * player + parser + language + perception, wired to the ADR-163 channel-packet
 * output path (the canonical CLI/test output capture).
 *
 * Owner context: build/test devkit layer (ADR-180).
 * Public interface: `resolveStoryModulePath`, `purgeStoryModuleCache`, `loadStory`, `assembleGame`, `moduleFreshStory`, `LoadedGame`, `OpeningPacket`, `openingPrologueText`, `resolveDeclaredChannelId` with `ChannelIdSource`, `flattenChannelValue`, `CLI_CAPABILITIES`.
 */

import { resolveStoryModulePath } from './resolve.js';
import { purgeStoryModuleCache } from './purge.js';
import { GameEngine, type Story, type TurnResult } from '@sharpee/engine';
import { type ISemanticEvent } from '@sharpee/core';
import { type ClientCapabilities, type IChannelRegistry, type TurnPacket } from '@sharpee/if-domain';
import { joinProseEntries, packetProseText } from '@sharpee/channel-service';
import { WorldModel } from '@sharpee/world-model';
import { Parser } from '@sharpee/parser-en-us';
import { PerceptionService, channelRegistry } from '@sharpee/stdlib';
// @ts-ignore — lang-en-us ships without bundled .d.ts in some build modes
import { LanguageProvider } from '@sharpee/lang-en-us';
import { TestingExtension } from '@sharpee/ext-testing';

/**
 * CLI / test capability profile (ADR-165 §8). Only the prose channels
 * produce visible output in test mode; status/prompt/info/etc. are
 * available to interactive mode but ignored here.
 */
export const CLI_CAPABILITIES = {
  text: true,
  images: false,
  animations: false,
  video: false,
  sound: false,
  music: false,
  speech: false,
  splitPane: false,
  statusBar: false,
  sidebar: false,
  clickableText: false,
  clickableImage: false,
  dragDrop: false,
  transitions: false,
  layers: false,
  customFonts: false,
  authorChannels: false,
} as const;

/**
 * What `resolveDeclaredChannelId` reads of a channel registry: the registered
 * ids. `IChannelRegistry` satisfies it; a test can hand it a list of ids.
 */
export interface ChannelIdSource {
  all(): ReadonlyArray<{ readonly id: string }>;
}

/**
 * `ClientCapabilities` with its flags writable. The assembler starts from
 * `CLI_CAPABILITIES` and switches on each `gatedBy` flag a declared capture
 * channel needs (ADR-294 D15); `gatedBy` is a `CapabilityFlag`, so every key
 * written here is one of the boolean flags by construction.
 */
type CapabilityProfile = { -readonly [K in keyof ClientCapabilities]: ClientCapabilities[K] };

/**
 * One packet of a game's opening, as the engine sent it (ADR-404): the
 * prologue, the banner, or the first look. A head prints the packets in the
 * order they arrived, which is the order the story's opening states.
 */
export interface OpeningPacket {
  /** The packet's composed prose; empty for a packet that carries none (the prologue, the banner). */
  output: string;
  /** Flattened lines of each captured channel the packet carried. */
  channels: Record<string, string[]>;
  /** The same channels as their structured values. */
  channelValues: Record<string, unknown[]>;
}

/**
 * The prologue an opening packet carried, as text: the one rule every text
 * head prints it by (ADR-413 D3). The `prologue` channel's value is a list of
 * prose entries, and they become text exactly as a turn's prose does
 * (`joinProseEntries`): a blank line between paragraphs, one newline before
 * a line that sits flush, spaces kept.
 *
 * @param packet one packet of the game's opening
 * @returns the prologue's text, or `''` when the packet carried no prologue
 *   or carried a value that is not a list of entries
 */
export function openingPrologueText(packet: OpeningPacket): string {
  // Replace mode: the last value the packet carried is the prologue.
  return joinProseEntries(packet.channelValues['prologue']?.at(-1));
}

/** A loaded, started, runnable game with text-output capture. */
export interface LoadedGame {
  engine: GameEngine;
  world: WorldModel;
  testingExtension: TestingExtension | null;
  lastOutput: string;
  lastEvents: ISemanticEvent[];
  lastTurnResult: TurnResult | null;
  /**
   * Per-command capture of declared channels (ADR-294 D15): flattened
   * lines per channel id, in emission order. Empty unless the game was
   * assembled with an explicit `channels` list. Separate from
   * `lastOutput`, which is the turn's composed prose (ADR-300 D9) — a
   * declared prose channel appears in both, answering two different
   * questions.
   */
  lastChannels: Record<string, string[]>;
  /**
   * The base channel ids this game captures per command: every declared id
   * resolved to its registered channel (see `resolveDeclaredChannelId`),
   * plus the policy and opening channels the assembler always captures. A
   * claim reader splits a dotted claim id against this set, so a
   * two-segment channel id (`story.chapter`) is a base, not a path.
   */
  capturedChannels: readonly string[];
  /**
   * Per-command capture of declared channels as their STRUCTURED values, in
   * emission order (ADR-300 D13).
   *
   * `lastChannels` flattens everything to lines, which is what a golden
   * recording wants — deterministic, diffable text. But an assertion that
   * addresses into a record (`banner.title`) or checks a number needs the
   * value, not a rendering of it, and a flattened line cannot be un-flattened.
   * So both are captured: the same emissions, kept two ways for two questions.
   *
   * Additive. `lastChannels` is unchanged, so a harness reading only it sees
   * exactly what it saw before (ADR-302 D15's freeze).
   */
  lastChannelValues: Record<string, unknown[]>;
  /**
   * Structured channel values captured during BOOT — everything the story
   * said before the first command (the banner and the prologue travel on
   * their own channels). `executeCommand` resets the per-command buffers,
   * which silently discarded the opening's captures; this snapshot is taken
   * once, just before the first reset, so a transcript's opening claims can
   * read what the player actually saw (David, 2026-08-09). Additive —
   * empty until the first command executes.
   */
  bootChannelValues: Record<string, unknown[]>;
  /**
   * The packets of the game's opening, in arrival order (ADR-404). Empty
   * until `runOpening()` is called; a RESTART's reboot replaces the array
   * with the new game's opening, so a head that prints the opening can tell
   * a reboot by the array's identity changing.
   */
  openingPackets: OpeningPacket[];
  /**
   * The events the game's opening emitted, in order (ADR-404). Empty until
   * `runOpening()` is called; a RESTART's reboot replaces them with the new
   * game's, as it replaces `openingPackets`. A command's `lastEvents` never
   * joins them, so a test tree's opening card can claim an event of the
   * opening after commands have run.
   */
  openingEvents: ISemanticEvent[];
  /**
   * Whether the opening can still be run: true from assembly until
   * `runOpening()` or the first `executeCommand`.
   */
  openingPending: boolean;
  /**
   * Run the story's opening on a new game (ADR-404): the engine's
   * `runOpening()`, with each packet recorded in `openingPackets` and the
   * opening's captures in `bootChannelValues`. A head calls this once, before
   * the first command, and does not call it on a restored session. Once
   * called, a RESTART's reboot runs the new engine's opening the same way.
   *
   * @returns the opening's composed prose (the first look's text; empty when
   *   the opening has no first look)
   * @throws when called twice or after a command, and whatever the engine's
   *   `runOpening()` throws
   */
  runOpening(): Promise<string>;
  /**
   * The message of the error the last command's turn threw, or `undefined`
   * when it completed. The canonical answer to "did this command execute at
   * all", set by the one layer that catches the throw.
   *
   * Consumers used to re-derive this by matching `lastOutput` against the
   * literal `'Error: Engine is not running'`, which the engine emitted from a
   * boolean running-guard. ADR-345 D1 replaced that guard with one that names
   * the phase it found, so the literal stopped being produced and every
   * matcher for it went quietly dead (#415, #425). A field the catch sets
   * cannot drift out from under its readers the same way.
   */
  lastError?: string;
  /**
   * The story's transcript auto-assertion policy (Phase 6e, #253), read off
   * `story.config.autoAssertion` at assembly. The test runner consults it at
   * the ADR-294 D2 tier boundary: under a policy, a bare (assertion-less)
   * command's first run auto-writes the policy's assertion instead of
   * failing. Absent = "let me decide" — the boundary failure stands.
   */
  autoAssertionPolicy?: 'all-emitted-text' | 'room-description' | 'room-name-and-description';
  /** Proxy for runner save/restore plugin state. */
  getPluginRegistry(): {
    getStates(): Record<string, unknown>;
    setStates(states: Record<string, unknown>): void;
  };
  /** Execute one command; returns the turn's composed prose as text. */
  executeCommand(input: string): Promise<string>;
}

export { resolveStoryModulePath } from './resolve.js';
export { purgeStoryModuleCache } from './purge.js';
export { buildManifest } from './introspect.js';

/**
 * Load a story by location (entry-aware) and assemble a runnable game.
 *
 * @param location  path to the story directory
 * @param opts.entry optional story sub-entry to pin (transcript `entry:` header)
 * @param opts.seed  master seed for the session (ADR-293 D1), forwarded to
 *   `assembleGame`; absent → the engine reads the clock once
 * @param opts.channels declared capture channels (ADR-294 D15), forwarded to
 *   `assembleGame`; absent → `[]` (prose still rides `lastOutput`)
 * @param opts.presence presence presentation (ADR-328 D3), forwarded to
 *   `assembleGame`; absent → the platform default (hide `absent`)
 * @throws if the module can't be resolved/required or exports no createStory()
 */
export async function loadStory(
  location: string,
  opts?: { entry?: string; seed?: number; channels?: string[]; presence?: 'default' | 'omniscient' },
): Promise<LoadedGame> {
  const modulePath = resolveStoryModulePath(location, opts?.entry);
  // ADR-248: the same provider serves the initial load and every
  // in-process restart reboot — purge, re-require, call the factory.
  const freshStory = moduleFreshStory(location, modulePath);
  return assembleGame(freshStory(), {
    freshStory,
    ...(opts?.seed !== undefined ? { seed: opts.seed } : {}),
    ...(opts?.channels !== undefined ? { channels: opts.channels } : {}),
    ...(opts?.presence !== undefined ? { presence: opts.presence } : {}),
  });
}

/**
 * What a story module exports under the ADR-248 factory-only contract:
 * `export function createStory(): Story`, and nothing else the loader reads.
 * Optional because the module is untyped until `moduleFreshStory` checks it.
 */
interface StoryModule {
  createStory?: () => Story;
}

/**
 * Build an ADR-248 `freshStory` provider for a module story: purge the
 * story's module cache, re-require the module, and call its `createStory()`
 * factory. The single implementation behind every module-story boot and
 * reboot path (loadStory here, and the CLI bundle's loader).
 *
 * @param location   story directory (cache-purge scope)
 * @param modulePath resolved module file to require
 * @throws (when invoked) if the module does not export `createStory()`
 */
export function moduleFreshStory(location: string, modulePath: string): () => Story {
  return () => {
    purgeStoryModuleCache(location);
    // `require` is untyped; the module's shape is named once, here, where it enters.
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const freshModule = require(modulePath) as StoryModule;
    // ADR-248 factory-only contract: no fallback to a `story`/default singleton.
    if (typeof freshModule.createStory !== 'function') {
      throw new Error(`Story module at ${modulePath} does not export createStory() (ADR-248 factory contract)`);
    }
    return freshModule.createStory();
  };
}

/**
 * Assemble a runnable game from an already-loaded story instance, wired to the
 * ADR-163 channel-packet output path.
 *
 * RESTART semantics (ADR-248): the harness auto-confirms restart (matching the
 * historical no-hook behavior) and, after the restart turn's output has been
 * captured, reboots in place — a fresh story from `opts.freshStory`, fresh
 * world/parser/engine — while keeping the same LoadedGame reference alive for
 * runners. Without a `freshStory` provider, a confirmed restart surfaces an
 * honest error in the command output instead of rebooting.
 */
/**
 * Resolve a declared capture id to the registered channel it names.
 *
 * A declared id may be a channel id (`info`, `story.chapter`) or a dotted
 * path into one (`info.title`, `story.chapter.title`). The registered
 * channel is the LONGEST registered id that equals the declared id or is a
 * dot-bounded prefix of it, so a channel whose own id carries a dot is
 * never mistaken for a path into a shorter one.
 *
 * @param id the declared id, as written in a `channels:` header or a claim
 * @param registry the channel registry after story registration — only its
 *   ids are read, so any `ChannelIdSource` serves
 * @returns the registered channel id, or undefined when no registered id
 *   prefixes the declared one
 */
export function resolveDeclaredChannelId(id: string, registry: ChannelIdSource): string | undefined {
  let best: string | undefined;
  for (const channel of registry.all()) {
    const candidate = channel.id;
    const prefixes = id === candidate || id.startsWith(candidate + '.');
    if (prefixes && (best === undefined || candidate.length > best.length)) best = candidate;
  }
  return best;
}

export function assembleGame(
  story: Story,
  opts?: {
    freshStory?: () => Story;
    /**
     * Master seed for the session (ADR-293 D1), forwarded to
     * `EngineConfig.seed`. A restart reboot reuses it, so a pinned run
     * is deterministic across in-transcript RESTART. Absent → the engine
     * reads the clock once.
     */
    seed?: number;
    /**
     * Declared capture channels (ADR-294 D15). The turn's composed prose
     * rides `lastOutput` regardless; each id named here is additionally
     * captured per command into `lastChannels`, and its `gatedBy`
     * capability (if any) is enabled on top of CLI_CAPABILITIES so the
     * story emits it in test mode. Absent → no per-channel capture.
     */
    channels?: string[];
    /**
     * How many undo snapshots the engine keeps, forwarded to
     * `EngineConfig.maxUndoSnapshots`. The engine serializes the whole world
     * before every undoable turn to have one; `0` takes none, and `undo` then
     * answers that there is nothing to undo. Absent → the engine's default,
     * which is what play uses. A test runner passes `0` for a game none of
     * whose commands can ask for undo.
     */
    undoSnapshots?: number;
    /**
     * How presence-tagged prose is presented in `lastOutput` (ADR-328 D3).
     * Absent = the platform default (an `absent` entry is hidden — what a
     * player sees, what goldens mean). `'omniscient'` shows every actor
     * emission labelled by location, for testing NPC behaviour off-stage.
     */
    presence?: 'default' | 'omniscient';
  }
): LoadedGame {
  let engine!: GameEngine;
  let world!: WorldModel;
  let outputBuffer: string[] = [];
  let eventBuffer: ISemanticEvent[] = [];
  let channelBuffers: Record<string, string[]> = {};
  let channelValueBuffers: Record<string, unknown[]> = {};
  /** True once the boot's channel captures were snapshotted (first command). */
  let bootCapturesSaved = false;
  let pendingReboot = false;
  /** The packets of the opening being run right now; null outside one. */
  let openingCapture: OpeningPacket[] | null = null;
  /** True once a head ran the opening through this handle, so a reboot runs it too. */
  let openingRequested = false;

  // ADR-294 D15: the story's channels must be registered BEFORE capability
  // derivation — a story-registered gated channel declared in `channels`
  // needs its `gatedBy` looked up now. Registration is last-wins, so the
  // engine's own registration during start() is a harmless re-register.
  story.registerChannels?.(channelRegistry);
  // ADR-300 D8: there is no `main` to exclude any more. A transcript that
  // declares a prose channel by name (`channels: room-name`) gets it
  // captured here as well as composed into `lastOutput` — the two are
  // different questions ("what did this channel say" vs "what did the turn
  // read like"), so neither shadows the other.
  // Phase 6e (#253): a room-scoped auto-assertion policy needs the turn's
  // room-name/room-description EMISSIONS (the honest source of "what it
  // said" — the world snapshot has no rendered description), so those two
  // standard channels join the capture set. Unioned, not replacing: a
  // transcript's own declared channels are untouched, and the extra capture
  // is invisible to golden recordings (they read only the ids they name).
  const policy = story.config.autoAssertion;
  const policyChannels =
    policy === 'room-description' || policy === 'room-name-and-description'
      ? ['room-name', 'room-description']
      : [];
  // The OPENING's channels are always captured (David, 2026-08-09): the
  // banner and the prologue flush at boot, and a transcript's opening
  // claims read them via the boot snapshot (`bootChannelValues`) — which
  // stays empty unless someone subscribes. Standard-registry channels, so
  // the lookup below always resolves; invisible to golden recordings, same
  // as the policy channels above.
  // `info` joins these because synthesizeOpeningAssertions reads its `title` and
  // `description` (ADR-300 D13 dotted-path claims) — it was reading a channel
  // nothing captured, so that whole branch was unreachable and every story's
  // opening card recorded empty (GH #280). `banner` stays: it is the RENDERED
  // banner (sparse, from game.started) and is claimable by hand in the IDE
  // picker, deliberately not auto-synthesized (David 2026-08-10).
  const openingChannels = ['banner', 'prologue', 'info'];
  // Each declared id resolves to the registered channel it names — the id
  // itself, or the longest registered dot-bounded prefix of a path into it
  // (`story.chapter.title` captures `story.chapter`, GH #369). The capture
  // set is the resolved BASE ids, each once.
  const capturedChannels: string[] = [];
  const capabilities: CapabilityProfile = { ...CLI_CAPABILITIES };
  for (const declared of [...(opts?.channels ?? []), ...policyChannels, ...openingChannels]) {
    const id = resolveDeclaredChannelId(declared, channelRegistry);
    if (id === undefined) {
      throw new Error(
        `unknown channel '${declared}' declared (channels:) — not in the channel registry after story registration (ADR-294 D15)`
      );
    }
    if (capturedChannels.includes(id)) continue;
    capturedChannels.push(id);
    const channel = channelRegistry.get(id)!;
    if (channel.gatedBy !== undefined) capabilities[channel.gatedBy] = true;
  }

  const testingExtension = TestingExtension ? new TestingExtension() : null;

  /** Build world/parser/engine for one boot and wire output capture. */
  function boot(s: Story): void {
    world = new WorldModel();

    const language = new LanguageProvider();
    const parser = new Parser(language);

    if (s.extendParser) s.extendParser(parser);
    if (s.extendLanguage) s.extendLanguage(language);

    const perceptionService = new PerceptionService();

    engine = new GameEngine({
      world,
      parser,
      language,
      perceptionService,
      ...(opts?.seed !== undefined || opts?.undoSnapshots !== undefined
        ? { config: {
            ...(opts?.seed !== undefined ? { seed: opts.seed } : {}),
            ...(opts?.undoSnapshots !== undefined ? { maxUndoSnapshots: opts.undoSnapshots } : {}),
          } }
        : {})
    });
    engine.installStory(s);

    // ADR-248: auto-confirm restart (the harness has no player to ask) and
    // defer the reboot until the restart turn's output has been captured.
    // Registration merges (#229), so this survives a runner registering its
    // own save/restore hooks later — which is exactly what used to destroy it.
    engine.registerSaveRestoreHooks({
      onRestartRequested: async (): Promise<boolean> => {
        pendingReboot = true;
        return true;
      },
    });

    // Start the channel-I/O pipeline (ADR-163). The engine builds its
    // ChannelService internally from these capabilities during start().
    // The profile is CLI_CAPABILITIES plus any gatedBy flags the declared
    // capture channels require (ADR-294 D15) — identical to
    // CLI_CAPABILITIES when no extra channels were declared.
    engine.start({ capabilities });

    // No placeholder to clean up: the engine takes no player at construction and
    // the story supplies the only one there is (ADR-344 D6). The removal that used
    // to stand here existed solely to stop the fabricated 'player' leaking into
    // world enumeration (ADR-184/185 introspection); deleting the fabrication
    // deletes the need for it.

    engine.on('channel:manifest', () => {
      // No-op in test mode.
    });

    // channel:packet fires per turn. Compose the turn's prose channels in
    // `preferred-layout` order (ADR-300 D8/D9) and flatten to plain text.
    // Composing before flattening is what makes `tight` mean the right
    // thing — it refers to the entry's predecessor in the turn's reading
    // order, which routinely sits on a different channel now.
    // ADR-328 D3: the presence presentation is fixed at assembly, and the
    // location label resolves against the live world (a restart reboot
    // rebinds `world`, and this closure reads the binding, not a copy).
    const presentation = {
      ...(opts?.presence !== undefined ? { presence: opts.presence } : {}),
      locationLabel: (id: string) => world.getEntity(id)?.name ?? id,
    };
    engine.on('channel:packet', (packet: TurnPacket) => {
      const out = packetProseText(packet.payload, presentation);
      if (out) outputBuffer.push(out);
      const openingPacket: OpeningPacket | null =
        openingCapture !== null ? { output: out, channels: {}, channelValues: {} } : null;
      // ADR-294 D15: capture each declared channel's payload as
      // deterministic lines. Absent payload = the channel emitted nothing
      // this turn (sparse) — meaningful, recorded as absence.
      for (const id of capturedChannels) {
        const value = packet.payload[id];
        if (value === undefined) continue;
        const lines = flattenChannelValue(value);
        (channelBuffers[id] ??= []).push(...lines);
        (channelValueBuffers[id] ??= []).push(value);
        if (openingPacket !== null) {
          openingPacket.channels[id] = lines;
          openingPacket.channelValues[id] = [value];
        }
      }
      if (openingPacket !== null) openingCapture!.push(openingPacket);
    });

    engine.on('event', (event: ISemanticEvent) => {
      eventBuffer.push(event);
    });
  }

  boot(story);

  /**
   * Run the current engine's opening, recording its packets in arrival
   * order on the game handle. The channel and output buffers fill as they do
   * for a command; the caller decides what they become.
   */
  async function captureOpening(): Promise<TurnResult> {
    const packets: OpeningPacket[] = [];
    openingCapture = packets;
    try {
      return await engine.runOpening();
    } finally {
      openingCapture = null;
      game.openingPackets = packets;
      // The buffer the opening filled: both callers start it fresh for the
      // opening or leave it holding only what the boot said before it.
      game.openingEvents = eventBuffer;
    }
  }

  const game: LoadedGame = {
    // Live accessors: a restart reboot replaces the engine/world, and
    // runners hold this LoadedGame reference across the swap.
    get engine() {
      return engine;
    },
    get world() {
      return world;
    },
    testingExtension,
    ...(policy !== undefined ? { autoAssertionPolicy: policy } : {}),
    lastOutput: '',
    lastEvents: [],
    lastTurnResult: null,
    lastChannels: {},
    capturedChannels,
    lastChannelValues: {},
    bootChannelValues: {},
    openingPackets: [],
    openingEvents: [],
    openingPending: true,

    getPluginRegistry() {
      return engine.getPluginRegistry();
    },

    async runOpening(): Promise<string> {
      if (openingRequested) {
        throw new Error('Cannot runOpening(): the opening has already run on this game.');
      }
      if (!game.openingPending) {
        throw new Error('Cannot runOpening(): a command has already been executed, and the opening can only come before the first one.');
      }
      game.openingPending = false;
      openingRequested = true;
      const result = await captureOpening();
      // The opening's captures are the boot captures an `(opening)` row
      // reads. The first command's reset must not replace them, and nothing
      // that arrives between the opening and that command (a restore's
      // packet) may join them, so the live buffers start fresh here.
      bootCapturesSaved = true;
      game.bootChannelValues = channelValueBuffers;
      game.lastOutput = outputBuffer.join('\n');
      game.lastEvents = eventBuffer;
      game.lastTurnResult = result;
      game.lastChannels = channelBuffers;
      game.lastChannelValues = channelValueBuffers;
      outputBuffer = [];
      eventBuffer = [];
      channelBuffers = {};
      channelValueBuffers = {};
      return game.lastOutput;
    },

    async executeCommand(input: string): Promise<string> {
      game.openingPending = false;
      // The boot's captures (banner, prologue — flushed by engine start,
      // before any command) are snapshotted once, just before the first
      // per-command reset would silently discard them. Flag-guarded: an
      // empty boot must not make a later command's buffers pass as boot's.
      if (!bootCapturesSaved) {
        bootCapturesSaved = true;
        game.bootChannelValues = channelValueBuffers;
      }
      outputBuffer = [];
      eventBuffer = [];
      channelBuffers = {};
      channelValueBuffers = {};
      let lastTurnResult: TurnResult | null = null;
      let lastError: string | undefined;

      try {
        const result = await engine.executeTurn(input);
        lastTurnResult = result ?? null;
      } catch (error) {
        const message = error instanceof Error ? error.message : String(error);
        lastError = message;
        outputBuffer.push(`Error: ${message}`);
      }

      // ADR-248: confirmed restart — reboot in place. When the head opened
      // this game with `runOpening()`, the rebooted engine's opening runs
      // here too (ADR-404 decision 11). It is a new opening, not part of the
      // restart command: its packets replace `openingPackets` and its
      // captures replace `bootChannelValues`, and the command's own output
      // stays the acknowledgement.
      if (pendingReboot) {
        pendingReboot = false;
        try {
          if (!opts?.freshStory) {
            throw new Error('restart is not supported here: no freshStory provider (ADR-248)');
          }
          boot(opts.freshStory());
          if (openingRequested) {
            const command = { outputBuffer, eventBuffer, channelBuffers, channelValueBuffers };
            outputBuffer = [];
            eventBuffer = [];
            channelBuffers = {};
            channelValueBuffers = {};
            try {
              await captureOpening();
            } finally {
              // Set whether or not the opening threw: `openingPackets` and
              // the boot captures always describe the same game, the new
              // one, as far as its opening got.
              game.bootChannelValues = channelValueBuffers;
              ({ outputBuffer, eventBuffer, channelBuffers, channelValueBuffers } = command);
            }
          }
        } catch (error) {
          const message = error instanceof Error ? error.message : String(error);
          outputBuffer.push(`Restart failed: ${message}`);
        }
      }

      game.lastOutput = outputBuffer.join('\n');
      game.lastEvents = eventBuffer;
      game.lastTurnResult = lastTurnResult;
      game.lastError = lastError;
      game.lastChannels = channelBuffers;
      game.lastChannelValues = channelValueBuffers;
      return game.lastOutput;
    },
  };

  return game;
}

/**
 * Flatten one channel payload value into deterministic golden lines
 * (ADR-294 D15): strings split on newline; arrays flatten entry-by-entry;
 * everything else (objects, numbers, booleans, null) serializes as
 * key-sorted single-line JSON so recordings are byte-stable regardless of
 * property insertion order.
 */
export function flattenChannelValue(value: unknown): string[] {
  if (Array.isArray(value)) {
    return value.flatMap((entry) => flattenChannelValue(entry));
  }
  if (typeof value === 'string') {
    return value.split('\n');
  }
  return [stableJson(value)];
}

/** JSON.stringify with recursively sorted object keys — one line, byte-stable. */
function stableJson(value: unknown): string {
  if (value === null || typeof value !== 'object') {
    return JSON.stringify(value);
  }
  if (Array.isArray(value)) {
    return `[${value.map((v) => stableJson(v)).join(',')}]`;
  }
  const keys = Object.keys(value as Record<string, unknown>).sort();
  const body = keys
    .map((k) => `${JSON.stringify(k)}:${stableJson((value as Record<string, unknown>)[k])}`)
    .join(',');
  return `{${body}}`;
}
