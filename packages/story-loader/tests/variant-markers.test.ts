/**
 * variant-markers.test.ts — a marker in a variant of a phrase with more than
 * one text is filled in, on the REAL path (issue 943): one story compiled by
 * the real compiler, loaded by the real loader, installed on a real
 * `GameEngine` and played. What is read is the prose the engine sends.
 *
 * No doubles: the compiler, the loader, the parser, the language provider,
 * the perception service, the prose pipeline and the channel service are the
 * real ones.
 *
 * Behavior Statement (the loader's one derivation, `templateChoiceOf`, with
 * the language provider that reads what it binds):
 *   DOES   bind a phrase's variants as templates under `{variants}`, so the
 *          variant the strategy picks prints with its markers filled in from
 *          the statement's `with` bindings, an action's slots or the changed
 *          message's own params, its `{You}` family and bare verbs read, its
 *          brackets styled and its `{br}` a line break; a `nothing` variant
 *          prints nothing; a phrase with `or` and no strategy cycles.
 *   WHEN   a `phrase` statement, a refusal, a prologue, a phrasebook entry or
 *          a changed standard message names a phrase with a strategy or more
 *          than one text.
 *   REJECTS a marker nobody bound, in any variant: that line is not printed,
 *          one `[phrase]` warning is logged, and the choice does not advance.
 *
 * Public interface: none (a test file).
 * Owner context: story-loader tests (rule 13a real-path gate for issue 943).
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { compile } from '@sharpee/chord';
import { composeProse, joinProseEntries, type TurnPacket } from '@sharpee/channel-service';
import { GameEngine } from '@sharpee/engine';
import { EnglishLanguageProvider } from '@sharpee/lang-en-us';
import { EnglishParser } from '@sharpee/parser-en-us';
import { PerceptionService } from '@sharpee/stdlib';
import type { TextContent } from '@sharpee/text-blocks';
import { WorldModel } from '@sharpee/world-model';
import { createStory } from '../src';

/** The story header and its one room; `prologue` is an optional header line. */
const head = (prologue = ''): string => `story
  title: Variants
  authors:
    T
  id: variant-markers
  story-version: 0.0.1
${prologue}
define phrase turned, cycling
  You turn [strong:{the thing}] over.
or
  You turn {the thing} back.
end phrase

define phrase voiced, cycling
  {You} {tap} the lid.
or
  {You} {shake} it.
end phrase

define phrase loose
  The tap drips.
or
  The tap is quiet.
end phrase

define phrase sparing, cycling
  You wind {the thing}.
or
  nothing
end phrase

define phrase broken-lines, cycling
  One line,{br}then {the thing}.
or
  One line only.
end phrase

define phrase half-bound, cycling
  The latch holds.
or
  The latch lifts {the missing}.
end phrase

define phrase opening-lines, cycling
  A morning for {the missing}.
or
  A plain morning.
end phrase

define phrase rattled, cycling
  {capitalize the target} rattles.
or
  {capitalize the target} is still.
end phrase

define trait shakeable
  on the player shaking
    phrase rattled
  end on
end trait

define action shaking
  grammar
    shake the target
  the target must be reachable
  otherwise refuse cannot-shake

  phrases en-US
    cannot-shake:
      Shaking that gets you nowhere.

define phrasebook plain-voice
  hummed, cycling:
    You hum to {the thing}.
  or
    You hum {the thing} a second verse.
end phrasebook

override message taking-fixed-in-place, cycling
  {capitalize the item} will not move.
or
  nothing
end override

create the Hall
  a room

  A hall.

create the jar
  a thing, singular
  in the Hall

  A jar.

  after the player examining
    phrase turned with thing = the jar
  end after

create the box
  a thing, singular
  in the Hall

  A box.

  after the player examining
    phrase voiced
  end after

create the tap
  a thing, singular, scenery
  in the Hall

  A tap.

  after the player examining
    phrase loose
  end after

create the clock
  a thing, singular
  in the Hall

  A clock.

  after the player examining
    phrase sparing with thing = the clock
  end after

create the lamp
  a thing, singular
  in the Hall

  A lamp.

  after the player examining
    phrase broken-lines with thing = the lamp
  end after

create the latch
  a thing, singular, scenery
  in the Hall

  A latch.

  after the player examining
    phrase half-bound
  end after

create the drum
  a thing, singular, shakeable
  in the Hall

  A drum.


create the kettle
  a thing, singular
  in the Hall

  A kettle.

  after the player examining
    phrase hummed with thing = the kettle
  end after

create the hero
  a person
  playable
  starts in the Hall

  You.

before the game starts
  change the player to the hero
end before
`;

interface Entry {
  content: TextContent[];
  tight?: boolean;
}

/** The class of every decoration in a content tree, with its words. */
function spansOf(content: ReadonlyArray<TextContent>): Array<{ className: string; text: string }> {
  return content.flatMap((node) => {
    if (typeof node === 'string') return [];
    const inner = spansOf(node.content);
    return 'className' in node ? [{ className: node.className, text: joinProseEntries([node.content]) }, ...inner] : inner;
  });
}

/**
 * Compile the story and play its opening on a real engine.
 *
 * @param prologue a header line to add (the prologue case), or none
 * @returns the opening's packets and a way to run one command
 * @throws Error when the story does not compile clean
 */
async function play(prologue = ''): Promise<{ opening: TurnPacket[]; say: (input: string) => Promise<Entry[]> }> {
  const compiled = compile(head(prologue));
  const errors = compiled.diagnostics.filter((d) => d.severity === 'error');
  if (!compiled.ok || errors.length > 0) {
    throw new Error(`the story does not compile: ${errors.map((d) => `${d.span.line} ${d.code} ${d.message}`).join('; ')}`);
  }
  const story = createStory(compiled.ir, { seed: 42 });
  const world = new WorldModel();
  const language = new EnglishLanguageProvider();
  const parser = new EnglishParser(language);
  const engine = new GameEngine({ world, parser, language, perceptionService: new PerceptionService(), config: { seed: 42 } });
  story.extendParser(parser);
  story.extendLanguage(language);
  engine.installStory(story);
  const packets: TurnPacket[] = [];
  engine.on('channel:packet', (packet) => packets.push(packet));
  await engine.start();
  await engine.runOpening();
  const opening = packets.slice();
  return {
    opening,
    say: async (input) => {
      const from = packets.length;
      await engine.executeTurn(input);
      return packets.slice(from).flatMap((packet) => composeProse(packet.payload)) as Entry[];
    },
  };
}

/** The `[phrase]` warnings a spy has seen. */
const phraseWarnings = (warn: { mock: { calls: unknown[][] } }): string[] =>
  warn.mock.calls.map((call) => String(call[0])).filter((line) => line.startsWith('[phrase]'));

describe('a marker in a variant is filled in (issue 943)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('a `phrase` statement\'s `with` binding fills each variant in turn, inside a bracket and outside one', async () => {
    const { say } = await play();
    const first = await say('examine jar');
    expect(joinProseEntries(first)).toContain('You turn the jar over.');
    expect(first.flatMap((entry) => spansOf(entry.content))).toContainEqual({ className: 'sharpee-strong', text: 'the jar' });
    const second = await say('examine jar');
    expect(joinProseEntries(second)).toContain('You turn the jar back.');
    expect(joinProseEntries(first) + joinProseEntries(second)).not.toContain('{');
  });

  it('`{You}` and a bare verb are read in a variant', async () => {
    const { say } = await play();
    expect(joinProseEntries(await say('examine box'))).toContain('You tap the lid.');
    expect(joinProseEntries(await say('examine box'))).toContain('You shake it.');
  });

  it('a story action\'s slot fills a variant of the phrase a clause speaks', async () => {
    const { say } = await play();
    expect(joinProseEntries(await say('shake drum'))).toContain('The drum rattles.');
    expect(joinProseEntries(await say('shake drum'))).toContain('The drum is still.');
  });

  it('a phrasebook entry with a strategy is filled from the statement\'s binding', async () => {
    const { say } = await play();
    expect(joinProseEntries(await say('examine kettle'))).toContain('You hum to the kettle.');
    expect(joinProseEntries(await say('examine kettle'))).toContain('You hum the kettle a second verse.');
  });

  it('a changed standard message with a strategy is filled from the message\'s own params, and its `nothing` variant prints nothing', async () => {
    const { say } = await play();
    const first = joinProseEntries(await say('take tap'));
    expect(first).toContain('The tap will not move.');
    const second = joinProseEntries(await say('take tap'));
    expect(second).not.toContain('will not move');
    expect(second).not.toContain('nothing');
  });

  it('a `nothing` variant beside one with a marker prints nothing on its turn', async () => {
    const { say } = await play();
    expect(joinProseEntries(await say('examine clock'))).toContain('You wind the clock.');
    const second = joinProseEntries(await say('examine clock'));
    expect(second).toContain('A clock.');
    expect(second).not.toContain('wind');
    expect(second).not.toContain('nothing');
  });

  it('`{br}` in a variant is a line break, beside a marker', async () => {
    const { say } = await play();
    const first = await say('examine lamp');
    const at = first.findIndex((entry) => joinProseEntries([entry]) === 'One line,');
    expect(at).toBeGreaterThanOrEqual(0);
    expect(joinProseEntries([first[at + 1]])).toBe('then the lamp.');
    expect(first[at + 1].tight).toBe(true);
  });

  it('a phrase with `or` and no strategy cycles when a statement names it', async () => {
    const { say } = await play();
    expect(joinProseEntries(await say('examine tap'))).toContain('The tap drips.');
    expect(joinProseEntries(await say('examine tap'))).toContain('The tap is quiet.');
    expect(joinProseEntries(await say('examine tap'))).toContain('The tap drips.');
  });

  it('a marker nobody bound, in the variant NOT picked, drops the line, warns, and leaves the choice where it was', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { say } = await play();
    const first = joinProseEntries(await say('examine latch'));
    // The first variant ("The latch holds.") would have been picked; the
    // second names `{the missing}`, so no variant prints.
    expect(first).toContain('A latch.');
    expect(first).not.toContain('The latch holds.');
    expect(first).not.toContain('{');
    expect(phraseWarnings(warn).some((line) => line.includes('half-bound') && line.includes("'missing' is not bound"))).toBe(true);
    // Still the first variant's turn: nothing advanced.
    const second = joinProseEntries(await say('examine latch'));
    expect(second).not.toContain('The latch holds.');
    expect(second).not.toContain('The latch lifts');
  });

  it('a prologue naming a phrase whose variant holds an unbound marker prints no prologue and warns', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { opening } = await play('  prologue: opening-lines\n');
    const prologue = opening.flatMap((packet) => (packet.payload['prologue'] as Entry[] | undefined) ?? []);
    expect(prologue).toEqual([]);
    expect(phraseWarnings(warn).some((line) => line.includes("'missing' is not bound"))).toBe(true);
  });
});
