/**
 * tree-walker.test.ts — ADR-307 D4/D5/D6: the tree document runs as lines,
 * branches replay their prefix from a fresh boot, seams never block, and
 * execution errors do.
 *
 * The engine is a stub of the *engine*, not of the walk: `runTreeDocument`,
 * `flattenTreeLines`, transcript synthesis and `runTranscript` are the real
 * ones. The stub records every command with the state token it ran against,
 * so "which state did this branch start from?" is answerable, and counts
 * boots so replay is observable rather than inferred.
 *
 * Owner context: branch-tester test suite (tooling).
 */
import { describe, expect, it } from 'vitest';
import { CHORD_IR_ID_ATTRIBUTE } from '@sharpee/story-loader';
import {
  emptyTreeDocument,
  TreeCard,
  TreeDocument,
} from '../src/tree-document.js';

/** The stub room's IR id: its name lowercased and hyphenated (`Iron Gates` → `iron-gates`). */
const irIdOfRoom = (name: string): string => name.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-+|-+$/g, '');
import {
  flattenTreeLines,
  formatTreeDocumentRun,
  runTreeDocument,
  type TreeWalkerGame,
} from '../src/tree-walker.js';

// ---------------------------------------------------------------------------
// Document builders
// ---------------------------------------------------------------------------

const opening = (assertions?: TreeCard['assertions']): TreeCard => ({
  type: 'opening',
  ...(assertions !== undefined ? { assertions } : {}),
});
const turn = (command: string, extra?: Partial<TreeCard>): TreeCard => ({
  type: 'turn',
  command,
  ...extra,
});
/** A turn whose claim always holds against the stub's `did <command>` output. */
const okTurn = (command: string, extra?: Partial<TreeCard>): TreeCard =>
  turn(command, { assertions: { contains: [`did ${command}`] }, ...extra });

const doc = (cards: TreeCard[]): TreeDocument => ({
  ...emptyTreeDocument('teststory', 42, 'main'),
  cards,
});

// ---------------------------------------------------------------------------
// Stub harness
// ---------------------------------------------------------------------------

interface StubOptions {
  /** command → thrown error message, every execution. */
  throwOn?: Record<string, string>;
  /** command → thrown error message, but only from the SECOND boot on. */
  throwOnReplay?: Record<string, string>;
  /**
   * command → refusal message, only from the SECOND boot on, surfaced the way
   * bootstrap actually surfaces one: `executeCommand` RETURNS normally and the
   * message lands on `game.lastError`. Distinct from `throwOnReplay` on
   * purpose — bootstrap catches the engine's throw internally, so a refusal
   * the walker must notice never reaches it as an exception (#425).
   */
  refuseOnReplay?: Record<string, string>;
  /** command → room name the player is in after it executes. */
  movesTo?: Record<string, string>;
  /** The story's `auto-assertion:` policy, read off the game by the runner. */
  policy?: 'all-emitted-text';
  /** Per-command structured channel captures (`lastChannelValues`). */
  channelValues?: Record<string, unknown[]>;
  /**
   * command → the Ending the world carries after it (ADR-356 D4). Once set
   * the stub behaves like a stopped engine: every later non-meta command
   * lands a refusal on `game.lastError`, as bootstrap surfaces one.
   */
  endsOn?: Record<string, { kind: 'victory' | 'defeat'; messageId?: string; cause?: string }>;
  /** The base channel ids the game captures (`capturedChannels`). */
  capturedChannels?: string[];
  /** The message the game's `runOpening()` throws, on every boot. */
  openingThrows?: string;
}

/**
 * A stub harness: a loader plus the recorders every boot writes into. Each
 * boot is a fresh game whose state token starts at `fresh`; executing moves
 * the token on, so a replayed prefix is distinguishable from a continued one.
 * The world reports a room name so derived labels are real, not fallbacks.
 */
function stubHarness(options: StubOptions = {}) {
  const executed: Array<{ command: string; from: string; boot: number }> = [];
  const counters = { boots: 0 };
  /** One entry per `runOpening()` call: the boot it ran on, and how many commands that boot had already executed. */
  const openings: Array<{ boot: number; commandsBefore: number }> = [];

  const makeGame = (bootNumber: number) => {
    let token = 'fresh';
    let room = 'Iron Gates';
    let ending: { kind: string; messageId?: string; cause?: string } | undefined;
    const world = {
      hasPlayerCharacter: true,
      playerCharacter: { id: 'player' },
      getLocation: () => 'room-1',
      // The loader stamps every Chord entity with its IR id; the stub's room
      // carries its slug there so room tracking (ADR-356 D5) reads a real key.
      getEntity: () => ({ id: 'room-1', name: room, attributes: { [CHORD_IR_ID_ATTRIBUTE]: irIdOfRoom(room) } }),
      getContents: () => [],
      getEnding: () => ending,
    };
    const game: Record<string, unknown> = {
      executeCommand: async (command: string) => {
        executed.push({ command, from: token, boot: bootNumber });
        token = `${token}+${command}`;
        const thrown =
          options.throwOn?.[command] ??
          (bootNumber > 1 ? options.throwOnReplay?.[command] : undefined);
        if (thrown !== undefined) throw new Error(thrown);
        // A stopped engine (the story ended on an earlier command) refuses
        // everything but the meta commands — bootstrap catches the throw and
        // records it on `lastError`, exactly as the real seam does.
        if (ending !== undefined) {
          game.lastError = "the engine is in the 'stopped' phase";
          return 'Error: stopped';
        }
        // Bootstrap's shape: the refusal is recorded on the game and the call
        // returns, cleared per command so it never pins a previous failure.
        const refused = bootNumber > 1 ? options.refuseOnReplay?.[command] : undefined;
        game.lastError = refused;
        if (refused !== undefined) return `Error: ${refused}`;
        const ends = options.endsOn?.[command];
        if (ends !== undefined) ending = ends;
        const moved = options.movesTo?.[command];
        if (moved !== undefined) room = moved;
        return `did ${command}`;
      },
      world,
      // Bootstrap's opening surface: pending until run, run once, its
      // packets and captures kept on the game. The opening is no command, so
      // it leaves the state token alone and is recorded apart from `executed`.
      openingPending: true,
      runOpening: async () => {
        if (options.openingThrows !== undefined) throw new Error(options.openingThrows);
        openings.push({ boot: bootNumber, commandsBefore: executed.filter((e) => e.boot === bootNumber).length });
        game.openingPending = false;
        game.bootChannelValues = { banner: ['Fernhill Manor'] };
        game.openingPackets = [
          { output: '', channelValues: { banner: ['Fernhill Manor'] } },
          { output: `${room}\nThe opening look.`, channelValues: {} },
        ];
        return `${room}\nThe opening look.`;
      },
      bootChannelValues: {},
      openingPackets: [],
      ...(options.channelValues !== undefined ? { lastChannelValues: options.channelValues } : {}),
      ...(options.capturedChannels !== undefined ? { capturedChannels: options.capturedChannels } : {}),
      ...(options.policy !== undefined ? { autoAssertionPolicy: options.policy } : {}),
    };
    return game as unknown as TreeWalkerGame;
  };

  return {
    executed,
    counters,
    openings,
    load: async () => {
      counters.boots += 1;
      return makeGame(counters.boots);
    },
  };
}

const commandsOf = (harness: ReturnType<typeof stubHarness>) =>
  harness.executed.map((e) => e.command);

// ---------------------------------------------------------------------------
// flattenTreeLines
// ---------------------------------------------------------------------------

describe('flattenTreeLines — lines, prefixes, defects', () => {
  it('cuts a branched document into main-then-branches with verbatim prefixes', () => {
    const document = doc([
      opening(),
      okTurn('north'),
      okTurn('north', { branches: [{ id: 'b3', cards: [okTurn('east')] }] }),
      okTurn('north'),
    ]);

    const { lines, defects } = flattenTreeLines(document);
    expect(defects).toEqual([]);
    expect(lines.map((l) => l.id)).toEqual(['main', 'b3']);

    const branch = lines[1];
    // The prefix is the exact stream the main line executed through the fork
    // card: both norths — the third north is after the fork and is not in
    // it, and the opening is run by the game, never typed, so it is no part
    // of the stream.
    expect(branch.prefix).toEqual(['north', 'north']);
    expect(branch.prefixTurns).toBe(2);
    expect(branch.forkIndex).toBe(2);
    expect(branch.parentId).toBe('main');
    // The branch's display position among its fork's branches — not its id.
    expect(branch.ordinal).toBe(1);
    expect(branch.firstCommand).toBe('east');
  });

  it('orders nested branches depth-first in fork order', () => {
    const document = doc([
      opening(),
      okTurn('a', {
        branches: [
          {
            id: 'b1',
            cards: [okTurn('b', { branches: [{ id: 'b2', cards: [okTurn('c')] }] })],
          },
        ],
      }),
      okTurn('d', { branches: [{ id: 'b5', cards: [okTurn('e')] }] }),
    ]);

    const { lines } = flattenTreeLines(document);
    expect(lines.map((l) => l.id)).toEqual(['main', 'b1', 'b2', 'b5']);
    // The nested branch's prefix threads through its parent branch's cards.
    expect(lines[2].prefix).toEqual(['a', 'b']);
  });

  it('reports an opening card anywhere but the main line\'s first card as a defect', () => {
    const document = doc([
      opening(),
      okTurn('north', { branches: [{ id: 'b1', cards: [opening(), okTurn('east')] }] }),
      opening(),
    ]);

    const { defects } = flattenTreeLines(document);
    expect(defects.map((defect) => defect.path)).toEqual(['cards[1].branches[b1].cards[0]', 'cards[2]']);
    expect(defects.every((defect) => defect.message.includes(`'opening' card`))).toBe(true);
  });

  it('a fork on the opening card is a line with no prefix: an alternate first command', () => {
    const document = doc([
      { ...opening(), branches: [{ id: 'early', cards: [okTurn('east')] }] },
      okTurn('north'),
    ]);

    const { lines, defects } = flattenTreeLines(document);
    expect(defects).toEqual([]);
    expect(lines.map((l) => [l.id, l.prefix, l.prefixTurns, l.forkIndex])).toEqual([
      ['main', [], 0, undefined],
      ['early', [], 0, 0],
    ]);
  });
});

// ---------------------------------------------------------------------------
// runTreeDocument
// ---------------------------------------------------------------------------

describe('runTreeDocument — replay, labels, seams, blocking (ADR-307 D4/D5)', () => {
  it('runs a linear document once, with no replay share', async () => {
    const harness = stubHarness();
    const run = await runTreeDocument(
      doc([opening({ contains: ["Fernhill Manor", "Iron Gates"] }),okTurn("north"), okTurn("take lamp")]),
      harness.load,
    );

    expect(harness.counters.boots).toBe(1);
    // The game's opening was run once, before any command, and no `look`
    // was typed for it.
    expect(harness.openings).toEqual([{ boot: 1, commandsBefore: 0 }]);
    expect(commandsOf(harness)).toEqual(['north', 'take lamp']);
    expect(run.lines).toHaveLength(1);
    expect(run.lines[0].status).toBe('passed');
    expect(run.lines[0].label).toBe('main line');
    expect(run.lines[0].turnCount).toBe(2);
    // The opening's row is the first result, and its claims read what the
    // opening sent: the banner's packet, then the look's prose.
    const [openingRow] = run.lines[0].result!.commands;
    expect(openingRow.command.input).toBe('(opening)');
    expect(openingRow.passed).toBe(true);
    expect(openingRow.actualOutput).toBe('Fernhill Manor\nIron Gates\nThe opening look.');
    expect(run.executedCommands).toBe(2);
    expect(run.authoredCommands).toBe(2);
  });

  it('the opening row reads the opening alone: a claim only the first command satisfies fails on it', async () => {
    const harness = stubHarness();
    const run = await runTreeDocument(
      doc([opening({ contains: ['did north'] }), okTurn('north')]),
      harness.load,
    );

    const [openingRow, north] = run.lines[0].result!.commands;
    expect(openingRow.command.input).toBe('(opening)');
    expect(openingRow.passed).toBe(false);
    expect(north.passed).toBe(true);
    expect(run.lines[0].status).toBe('failed');
  });

  it('a tree of one opening card and no turn still checks the opening', async () => {
    const harness = stubHarness();
    const passing = await runTreeDocument(doc([opening({ contains: ['Iron Gates'] })]), harness.load);
    expect(passing.lines[0].status).toBe('passed');
    expect(passing.lines[0].result!.commands.map((r) => [r.command.input, r.passed])).toEqual([['(opening)', true]]);
    expect(commandsOf(harness)).toEqual([]);

    const failing = await runTreeDocument(doc([opening({ contains: ['a room the story never opens in'] })]), stubHarness().load);
    expect(failing.lines[0].status).toBe('failed');
  });

  it('hands the line observer the opening card as turn 0, after the opening ran and before the first command', async () => {
    const harness = stubHarness();
    const seen: Array<[string, number, boolean | undefined, number]> = [];
    await runTreeDocument(
      doc([opening(), okTurn('north', { branches: [{ id: 'b1', cards: [okTurn('east')] }] }), okTurn('take lamp')]),
      harness.load,
      {
        lineObserver: {
          onCard: ({ line, card, turn, game }) => {
            seen.push([`${line.id}:${card.type}`, turn, game.openingPending, harness.executed.length]);
          },
        },
      },
    );
    expect(seen).toEqual([
      // The opening: turn 0, the game already opened, nothing typed yet.
      ['main:opening', 0, false, 0],
      ['main:turn', 1, false, 1],
      ['main:turn', 2, false, 2],
      // A branch has no opening card: its first card is the next turn.
      ['b1:turn', 2, false, 4],
    ]);
  });

  it('a story whose opening throws is an error on the line, nothing is typed into it, and its branches are blocked', async () => {
    const harness = stubHarness({ openingThrows: 'the opening broke' });
    const run = await runTreeDocument(
      doc([opening(), okTurn('north', { branches: [{ id: 'b1', cards: [okTurn('east')] }] }), okTurn('north')]),
      harness.load,
    );

    expect(run.lines.map((l) => [l.id, l.status])).toEqual([['main', 'error'], ['b1', 'blocked']]);
    expect(run.lines[0].error).toBe("the story's opening failed: the opening broke");
    expect(commandsOf(harness)).toEqual([]);
  });

  it('every result names its card, the (opening) row included, so no index rule is needed (ADR-357 D9)', async () => {
    const harness = stubHarness();
    const run = await runTreeDocument(
      doc([
        { ...opening({ contains: ['Fernhill Manor'] }), id: 'c-open' },
        { ...okTurn('north'), id: 'c-north' },
        { ...okTurn('take lamp'), id: 'c-lamp' },
      ]),
      harness.load,
    );

    const rows = run.lines[0].result!.commands.map((r) => [r.command.input, r.command.cardId]);
    // The opening row is result 0 and names the opening card — the case that
    // put the exported index rule off by one on the main line.
    expect(rows).toEqual([
      ['(opening)', 'c-open'],
      ['north', 'c-north'],
      ['take lamp', 'c-lamp'],
    ]);
  });

  it('a card without an id yields a result without a cardId, and an opening without claims names no card', async () => {
    const harness = stubHarness();
    const run = await runTreeDocument(
      doc([opening(), okTurn('north')]),
      harness.load,
    );

    const rows = run.lines[0].result!.commands;
    expect(rows.map((r) => r.command.input)).toEqual(['north']);
    expect(rows.every((r) => r.command.cardId === undefined)).toBe(true);
  });

  it('boots a branch fresh, replays its prefix verbatim, and labels it by its derived name', async () => {
    const harness = stubHarness({ movesTo: { north: 'Gravel Drive' } });
    const run = await runTreeDocument(
      doc([
        opening(),
        okTurn('north', { branches: [{ id: 'b1', cards: [okTurn('east')] }] }),
        okTurn('north'),
      ]),
      harness.load,
    );

    expect(harness.counters.boots).toBe(2);
    // Main line continuous, then the branch's fresh boot runs its own
    // opening and replays north before its own east.
    expect(commandsOf(harness)).toEqual(['north', 'north', 'north', 'east']);
    expect(harness.openings).toEqual([{ boot: 1, commandsBefore: 0 }, { boot: 2, commandsBefore: 0 }]);
    // The branch's own first command ran against exactly the replayed state.
    const east = harness.executed.find((e) => e.command === 'east')!;
    expect(east.from).toBe('fresh+north');
    expect(east.boot).toBe(2);

    expect(run.lines.map((l) => [l.id, l.status, l.label])).toEqual([
      ['main', 'passed', 'main line'],
      ['b1', 'passed', 'east'],
    ]);
    // 4 executed = 3 authored turns + 1 replayed.
    expect(run.executedCommands).toBe(4);
    expect(run.authoredCommands).toBe(3);
  });

  it('D4 — a failed assertion is a seam: the line fails, descendants still run', async () => {
    const harness = stubHarness();
    const run = await runTreeDocument(
      doc([
        opening(),
        turn('north', {
          assertions: { contains: ['prose the story no longer says'] },
          branches: [{ id: 'b1', cards: [okTurn('east')] }],
        }),
        okTurn('north'),
      ]),
      harness.load,
    );

    const [main, branch] = run.lines;
    expect(main.status).toBe('failed');
    expect(branch.status).toBe('passed');
    // The branch really ran — its command reached the engine.
    expect(commandsOf(harness)).toContain('east');
  });

  it('D13 — an execution error blocks lines forking at or after it, names the origin, and never boots them', async () => {
    const harness = stubHarness({ throwOn: { explode: 'engine died' } });
    const run = await runTreeDocument(
      doc([
        opening(),
        okTurn('north', { branches: [{ id: 'b1', cards: [okTurn('east')] }] }),
        turn('explode', { skip: true, branches: [{ id: 'b2', cards: [okTurn('west')] }] }),
        okTurn('south', { branches: [{ id: 'b3', cards: [okTurn('up')] }] }),
      ]),
      harness.load,
    );

    const byId = new Map(run.lines.map((l) => [l.id, l]));
    expect(byId.get('main')!.status).toBe('failed');
    // Forked before the error: runs.
    expect(byId.get('b1')!.status).toBe('passed');
    // Forked on and after the error card: blocked, origin named, never booted.
    expect(byId.get('b2')!.status).toBe('blocked');
    expect(byId.get('b2')!.blockedBy).toBe('main');
    expect(byId.get('b3')!.status).toBe('blocked');
    expect(commandsOf(harness)).not.toContain('west');
    expect(commandsOf(harness)).not.toContain('up');
    // 2 boots: main + the one branch that could run.
    expect(harness.counters.boots).toBe(2);
  });

  it('a replay that diverges reports error, not a crash', async () => {
    const harness = stubHarness({ throwOnReplay: { north: 'nondeterminism!' } });
    const run = await runTreeDocument(
      doc([
        opening(),
        okTurn('north', { branches: [{ id: 'b1', cards: [okTurn('east')] }] }),
      ]),
      harness.load,
    );

    const branch = run.lines[1];
    expect(branch.status).toBe('error');
    expect(branch.error).toContain('not reproducible');
    // The branch's own cards never ran.
    expect(commandsOf(harness)).not.toContain('east');
  });

  it('a replay the engine REFUSES reports error too, though nothing throws', async () => {
    // #425: the walker read a refusal by matching output against the literal
    // 'Error: Engine is not running', which ADR-345 D1 retired — so this
    // whole path went dead while the throwing path above kept passing. The
    // refusal arrives the way bootstrap delivers it: a normal return with the
    // message on `lastError`.
    const harness = stubHarness({ refuseOnReplay: { north: "engine is in the 'stopped' phase" } });
    const run = await runTreeDocument(
      doc([
        opening(),
        okTurn('north', { branches: [{ id: 'b1', cards: [okTurn('east')] }] }),
      ]),
      harness.load,
    );

    const branch = run.lines[1];
    expect(branch.status).toBe('error');
    expect(branch.error).toContain('not reproducible');
    expect(branch.error).toContain("'stopped' phase");
    expect(commandsOf(harness)).not.toContain('east');
  });

  it('a clean replay is not mistaken for a refusal', async () => {
    // The other half of the branch: `lastError` is cleared per command, so a
    // prefix that runs cleanly must not inherit an earlier failure. Without
    // this, a field that was set once and never cleared would pass the test
    // above while failing every ordinary run.
    const harness = stubHarness({ refuseOnReplay: { west: 'unreached' } });
    const run = await runTreeDocument(
      doc([
        opening(),
        okTurn('north', { branches: [{ id: 'b1', cards: [okTurn('east')] }] }),
      ]),
      harness.load,
    );

    expect(run.lines[1].status).not.toBe('error');
    expect(run.lines[1].error).toBeUndefined();
    expect(commandsOf(harness)).toContain('east');
  });

  it('skip cards execute without asserting; the JSON is the whole truth', async () => {
    const harness = stubHarness();
    const run = await runTreeDocument(
      doc([opening(), turn('north', { skip: true }), okTurn('east')]),
      harness.load,
    );

    const rows = run.lines[0].result!.commands;
    expect(commandsOf(harness)).toEqual(['north', 'east']);
    expect(rows.find((r) => r.command.input === 'north')!.skipped).toBe(true);
    expect(rows.find((r) => r.command.input === 'east')!.passed).toBe(true);
    expect(run.lines[0].status).toBe('passed');
  });

  it('a bare card is the assertion-boundary failure and blocks later forks (JSON = source of truth, David 2026-08-10)', async () => {
    const harness = stubHarness();
    const run = await runTreeDocument(
      doc([
        opening(),
        turn('north'),
        okTurn('south', { branches: [{ id: 'b1', cards: [okTurn('west')] }] }),
      ]),
      harness.load,
    );

    expect(run.lines[0].status).toBe('failed');
    // The boundary stops the run BEFORE executing the bare command; the
    // fork on `south` sits on state the run never validly reached.
    expect(run.lines[1].status).toBe('blocked');
    expect(commandsOf(harness)).toEqual([]);
  });

  it('a DECLARED policy synthesizes nothing at run time — recording persisted, running reads (David 2026-08-10)', async () => {
    // The engine declares `all-emitted-text`, and the walker still clears it:
    // the bare card fails the boundary rather than inventing an assertion.
    const harness = stubHarness({ policy: 'all-emitted-text' });
    const run = await runTreeDocument(doc([opening(), turn('north')]), harness.load);

    expect(run.lines[0].status).toBe('failed');
    const north = run.lines[0].result!.commands.find((r) => r.command.input === 'north')!;
    expect(north.passed).toBe(false);
    expect(north.error).toContain('has no assertion');
  });

  it('card-position defects run nothing', async () => {
    const harness = stubHarness();
    const run = await runTreeDocument(
      doc([okTurn('north'), opening()]),
      harness.load,
    );

    expect(run.defects).toHaveLength(1);
    expect(run.defects[0].message).toContain(`'opening' card`);
    expect(run.lines).toEqual([]);
    expect(harness.counters.boots).toBe(0);
    expect(commandsOf(harness)).toEqual([]);
  });

  it('channel claims read the structured captures — pass and fail both grounded', async () => {
    const harness = stubHarness({ channelValues: { score: ['42 points'] } });
    const run = await runTreeDocument(
      doc([
        opening(),
        turn('north', {
          assertions: { channels: [{ id: 'score', contains: ['42 points'] }] },
        }),
        turn('east', {
          assertions: { channels: [{ id: 'score', is: 'something else' }] },
        }),
      ]),
      harness.load,
    );

    const rows = run.lines[0].result!.commands;
    expect(rows.find((r) => r.command.input === 'north')!.passed).toBe(true);
    // The `is` claim really compared against the capture — it failed, and the
    // failure names the channel.
    const east = rows.find((r) => r.command.input === 'east')!;
    expect(east.passed).toBe(false);
    expect(east.failure).toContain('score');
    expect(run.lines[0].status).toBe('failed');
  });

  it('a claim on a dotted channel id reads that channel, not a path into its first segment (GH #369)', async () => {
    // The chapters extension's channel is `story.chapter`; its value is a
    // record with a `title`. Splitting the claim on the first dot looked for
    // a `story` capture and a `chapter.title` path — neither exists.
    const harness = stubHarness({
      capturedChannels: ['story.chapter', 'info'],
      channelValues: { 'story.chapter': [{ name: 'six', title: 'Chapter VI', ordinal: 6 }] },
    });
    const run = await runTreeDocument(
      doc([
        opening(),
        turn('north', {
          assertions: { channels: [{ id: 'story.chapter.title', contains: ['Chapter VI'] }] },
        }),
        turn('east', {
          assertions: { channels: [{ id: 'story.chapter.title', is: 'Chapter VII' }] },
        }),
      ]),
      harness.load,
    );

    const rows = run.lines[0].result!.commands;
    expect(rows.find((r) => r.command.input === 'north')!.passed).toBe(true);
    const east = rows.find((r) => r.command.input === 'east')!;
    expect(east.passed).toBe(false);
    expect(east.failure).toContain('story.chapter.title');
  });

  it('exact supersedes the contains family', async () => {
    const harness = stubHarness();
    const run = await runTreeDocument(
      doc([
        opening(),
        turn('north', {
          assertions: { exact: ['did north'], contains: ['never evaluated, would fail'] },
        }),
      ]),
      harness.load,
    );
    expect(run.lines[0].status).toBe('passed');
  });
});

// ---------------------------------------------------------------------------
// formatTreeDocumentRun
// ---------------------------------------------------------------------------

describe('formatTreeDocumentRun — rows, tally, replay share', () => {
  it('renders one row per line, the tally, and the replay share', async () => {
    const harness = stubHarness({ movesTo: { north: 'Gravel Drive' } });
    const run = await runTreeDocument(
      doc([
        opening(),
        okTurn('north', {
          branches: [{ id: 'b1', cards: [turn('east', { assertions: { contains: ['nope'] } })] }],
        }),
      ]),
      harness.load,
    );

    const rows = formatTreeDocumentRun(run);
    // Count-free rows: turns have no meaning unless the author gives them
    // meaning (David 2026-08-10).
    expect(rows[0]).toBe('✓ main line');
    expect(rows[1]).toContain('✗ east — east:');
    // The story's words on the failed turn, indented under the cite
    // (GH #584, #585): what the failed claim was checked against.
    expect(rows[2]).toBe('    did east');
    // Every assertion counts (David 2026-08-10): main's north passes its one
    // claim (its opening card claims nothing, so it has no row); the
    // branch's east fails its one claim.
    expect(rows[3]).toBe('1 card passing, 1 assertion passing, 1 card failing, 1 assertion failing');
    // 3 executed (north, then the branch's replayed north and its east) — replay share shown.
    expect([run.executedCommands, run.authoredCommands]).toEqual([3, 2]);
    // The harness's game exposes no save surface, so the branch replayed its
    // prefix and nothing was restored (ADR-307 D5, amended 2026-11-12).
    expect(rows[4]).toBe(`${run.executedCommands} commands (${run.authoredCommands} authored + ${run.executedCommands - run.authoredCommands} replayed), 0 restored at a fork`);
    expect(run.forkRestores).toBe(0);
  });

  it('renders defects alone when nothing ran', () => {
    const rows = formatTreeDocumentRun({
      lines: [],
      defects: [{ path: 'cards[1]', message: 'x' }],
      executedCommands: 0,
      authoredCommands: 0,
      forkRestores: 0,
      roomsEntered: [],
      endingsReached: [],
    });
    expect(rows[0]).toContain('malformed');
    expect(rows[1]).toContain('cards[1]');
  });
});

// ---------------------------------------------------------------------------
// END STATE cards (ADR-356 D4)
// ---------------------------------------------------------------------------

describe('END STATE cards — a line ends where the story ends (ADR-356 D4)', () => {
  const endsOn = { 'open the box': { kind: 'victory' as const, messageId: 'box-opened' } };

  it('AC-6 — the END STATE card passes when the replay reaches its ending', async () => {
    const harness = stubHarness({ endsOn });
    const run = await runTreeDocument(
      doc([opening(), okTurn('north'), okTurn('open the box', { ending: 'box-opened' })]),
      harness.load,
    );
    expect(run.defects).toEqual([]);
    expect(run.lines.map((l) => l.status)).toEqual(['passed']);
    const last = run.lines[0].result!.commands.at(-1)!;
    expect(last.ending).toBeUndefined(); // the stub emits no game.ended event; the claim reads the world
    expect(last.assertionResults.map((a) => [a.assertion.type, a.passed])).toEqual([
      ['ending-assert', true],
      ['ok-contains', true],
    ]);
  });

  it('AC-6 — a declared ending the replay does not reach fails by name', async () => {
    const harness = stubHarness({ endsOn });
    // The winning command is gone from the line; the declaration stays.
    const run = await runTreeDocument(
      doc([opening(), okTurn('north', { ending: 'box-opened' })]),
      harness.load,
    );
    expect(run.lines[0].status).toBe('failed');
    expect(run.lines[0].result!.commands.at(-1)!.failure).toBe(
      'Ending "box-opened" not reached: the story did not end',
    );
    expect(formatTreeDocumentRun(run)[0]).toBe(
      '✗ main line — north: Ending "box-opened" not reached: the story did not end',
    );
  });

  it('a card that declares one ending while the story reached another fails naming both', async () => {
    const harness = stubHarness({ endsOn: { dig: { kind: 'defeat', cause: 'cave-in' } } });
    const run = await runTreeDocument(
      doc([opening(), okTurn('dig', { ending: 'box-opened' })]),
      harness.load,
    );
    expect(run.lines[0].status).toBe('failed');
    expect(run.lines[0].result!.commands.at(-1)!.failure).toBe(
      'Ending "box-opened" not reached: the story ended with defeat (cave-in)',
    );
  });

  it('a kill ending is declared by its cause and passes', async () => {
    const harness = stubHarness({ endsOn: { dig: { kind: 'defeat', cause: 'cave-in' } } });
    const run = await runTreeDocument(
      doc([opening(), okTurn('dig', { ending: 'cave-in' })]),
      harness.load,
    );
    expect(run.lines[0].status).toBe('passed');
  });

  it('skip does not suppress the ending claim — an END STATE card always asserts its ending', async () => {
    const harness = stubHarness({ endsOn });
    const run = await runTreeDocument(
      doc([opening(),turn('open the box', { skip: true, ending: 'box-opened' })]),
      harness.load,
    );
    expect(run.lines[0].status).toBe('passed');
    const last = run.lines[0].result!.commands.at(-1)!;
    expect(last.skipped).toBe(false);
    expect(last.assertionResults.map((a) => a.assertion.type)).toEqual(['ending-assert']);
  });

  it('cards after an END STATE card never run: the line stops on the ending card and reports the cut-off', async () => {
    const harness = stubHarness({ endsOn });
    const run = await runTreeDocument(
      doc([opening(), okTurn('open the box', { ending: 'box-opened' }), okTurn('look'), okTurn('wait')]),
      harness.load,
    );
    // Not a defect: the document runs (amended 2026-09-27 — the Testing tab
    // stamps the ending it observed, so this shape is a recorded finding).
    expect(run.defects).toEqual([]);
    expect(harness.counters.boots).toBe(1);
    // The engine saw the ending card, and nothing after.
    expect(commandsOf(harness)).toEqual(['open the box']);
    const [main] = run.lines;
    expect(main.status).toBe('error');
    expect(main.error).toBe(
      "the story ended on \"open the box\" (ending 'box-opened') — 2 cards after it never ran; a line ends where the story ends",
    );
    // The cards that did run keep their verdicts — the ending claim held.
    expect(main.result!.status).toBe('error');
    expect(main.result!.commands.map((c) => c.command.input)).toEqual(['open the box']);
    expect(main.result!.commands.at(-1)!.assertionResults[0]).toEqual({
      assertion: { type: 'ending-assert', endingId: 'box-opened' },
      passed: true,
    });
    expect(run.endingsReached).toEqual(['box-opened']);
    expect(formatTreeDocumentRun(run)[0]).toBe(
      "✗ main line — the story ended on \"open the box\" (ending 'box-opened') — 2 cards after it never ran; a line ends where the story ends",
    );
  });

  it('a branch from an END STATE card is blocked by its line — it would replay onto a stopped engine', async () => {
    const harness = stubHarness({ endsOn });
    const run = await runTreeDocument(
      doc([
        opening(),
        okTurn('open the box', {
          ending: 'box-opened',
          branches: [{ id: 'b1', cards: [okTurn('look')] }],
        }),
      ]),
      harness.load,
    );
    expect(run.defects).toEqual([]);
    expect(run.lines.map((l) => [l.id, l.status, l.blockedBy])).toEqual([
      ['main', 'passed', undefined],
      ['b1', 'blocked', 'main'],
    ]);
    // The main line ended cleanly on its last card; only the fork is refused.
    expect(harness.counters.boots).toBe(1);
  });

  it('a branch from a card AFTER the END STATE card is blocked too, and one from before it runs', async () => {
    const harness = stubHarness({ endsOn });
    const run = await runTreeDocument(
      doc([
        opening(),
        okTurn('north', { branches: [{ id: 'b1', cards: [okTurn('east')] }] }),
        okTurn('open the box', { ending: 'box-opened' }),
        okTurn('look', { branches: [{ id: 'b2', cards: [okTurn('wait')] }] }),
      ]),
      harness.load,
    );
    expect(run.lines.map((l) => [l.id, l.status, l.blockedBy])).toEqual([
      ['main', 'error', undefined],
      ['b1', 'passed', undefined],
      ['b2', 'blocked', 'main'],
    ]);
    expect(harness.counters.boots).toBe(2);
  });

  it('a fork from an EARLIER card of a line that ends stays legitimate and runs on a live engine', async () => {
    const harness = stubHarness({ endsOn });
    const run = await runTreeDocument(
      doc([
        opening(),
        okTurn('north', { branches: [{ id: 'b1', cards: [okTurn('east'), okTurn('wait')] }] }),
        okTurn('open the box', { ending: 'box-opened' }),
      ]),
      harness.load,
    );
    expect(run.defects).toEqual([]);
    expect(run.lines.map((l) => [l.id, l.status])).toEqual([
      ['main', 'passed'],
      ['b1', 'passed'],
    ]);
    // The branch replayed only through its fork card — never the ending.
    expect(harness.executed.filter((e) => e.boot === 2).map((e) => e.command)).toEqual([
      'north',
      'east',
      'wait',
    ]);
  });

  it('an ending no card declares is not revived: the cards after it meet a stopped engine and error', async () => {
    const harness = stubHarness({ endsOn });
    const run = await runTreeDocument(
      doc([opening(), okTurn('open the box'), okTurn('look'), okTurn('wait')]),
      harness.load,
    );
    const rows = run.lines[0].result!.commands;
    expect(rows.map((r) => [r.command.input, r.passed, r.error !== undefined])).toEqual([
      ['open the box', true, false],
      ['look', false, true],
      ['wait', false, true],
    ]);
    expect(run.lines[0].status).not.toBe('passed');
  });
});

describe('rooms entered and endings reached (ADR-356 D5) — what the tree run contributes', () => {
  it('records the boot room, every room a replay or a card walked through, each once, and the endings proved', async () => {
    const harness = stubHarness({
      movesTo: { north: 'Gravel Drive', east: 'Boiler Shed', south: 'Iron Gates' },
      endsOn: { 'open the box': { kind: 'victory', messageId: 'box-opened' } },
    });
    const run = await runTreeDocument(
      doc([
        opening(),
        okTurn('north', { branches: [{ id: 'b1', cards: [okTurn('east')] }] }),
        okTurn('south'),
        okTurn('open the box', { ending: 'box-opened' }),
      ]),
      harness.load,
    );
    expect(run.roomsEntered).toEqual(['iron-gates', 'gravel-drive', 'boiler-shed']);
    expect(run.endingsReached).toEqual(['box-opened']);
  });

  it('an END STATE card that fails its claim proves nothing', async () => {
    const harness = stubHarness({ endsOn: { dig: { kind: 'defeat', cause: 'cave-in' } } });
    const run = await runTreeDocument(doc([opening(), okTurn('dig', { ending: 'box-opened' })]), harness.load);
    expect(run.endingsReached).toEqual([]);
  });

  it('a defective document contributes nothing', async () => {
    const harness = stubHarness({ endsOn: { 'open the box': { kind: 'victory', messageId: 'box-opened' } } });
    // An opening card away from the main line's head is the card-position
    // defect that still runs nothing (cards after an END STATE card no
    // longer are — they are the line's own finding, 2026-09-27).
    const run = await runTreeDocument(
      doc([opening(), okTurn('open the box', { ending: 'box-opened' }), opening()]),
      harness.load,
    );
    expect(run.defects).toHaveLength(1);
    expect(run.defects[0].message).toContain(`'opening' card`);
    expect(run.roomsEntered).toEqual([]);
    expect(run.endingsReached).toEqual([]);
  });
});
