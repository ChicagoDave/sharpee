/**
 * brackets-real-path.test.ts — brackets in Chord prose on the REAL path: the
 * `signwriter` test story is compiled from its file, loaded through the
 * loader, installed on a real `GameEngine` and played. What is observed is
 * the engine's own packets: the decorations on the prose channels' entries,
 * the prologue channel and the banner.
 *
 * No doubles: the compiler, the loader, the parser, the language provider,
 * the perception service, the prose pipeline, the channel service and the
 * one bracket reader are the real ones.
 *
 * Carries `test-stories/signwriter/signwriter.test-set.md` OB-73 to OB-82
 * and OB-84 to OB-91 on the engine.
 *
 * Public interface: none (a test file).
 * Owner context: story-loader tests (rule 13a real-path gate for ADR-414 D1,
 * D6 and D7).
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll, beforeAll, describe, expect, it, vi } from 'vitest';
import { compile } from '@sharpee/chord';
import { composeProse, joinProseEntries, type TurnPacket } from '@sharpee/channel-service';
import { GameEngine } from '@sharpee/engine';
import { EnglishLanguageProvider } from '@sharpee/lang-en-us';
import { EnglishParser } from '@sharpee/parser-en-us';
import { PerceptionService } from '@sharpee/stdlib';
import { PLATFORM_VOCABULARY_NAMES, type TextContent } from '@sharpee/text-blocks';
import { WorldModel } from '@sharpee/world-model';
import { createStory } from '../src';

const testStories = process.env.SHARPEE_TEST_STORIES;

interface Entry {
  content: TextContent[];
  tight?: boolean;
}

interface Span {
  className: string;
  text: string;
  value?: string;
}

/** Every decorated span in a content tree, outermost first, as its class and words. */
function spansOf(content: ReadonlyArray<TextContent>): Span[] {
  const found: Span[] = [];
  for (const node of content) {
    if (typeof node === 'string') continue;
    if ('className' in node) {
      found.push({
        className: node.className,
        text: joinProseEntries([node.content]),
        ...(node.value !== undefined ? { value: node.value } : {}),
      });
    }
    found.push(...spansOf(node.content));
  }
  return found;
}

interface Played {
  /** The opening's packets: prologue, banner, first look. */
  opening: TurnPacket[];
  /** Run one command and return its prose entries in reading order. */
  say: (input: string) => Promise<Entry[]>;
  /** Every span every packet has carried so far, opening included. */
  everySpan: () => Span[];
}

/**
 * Compile the signwriter story and play its opening on a real engine.
 *
 * @returns the opening's packets and a way to run commands
 * @throws Error when the story does not compile clean
 */
async function play(): Promise<Played> {
  return playSource(readFileSync(join(testStories!, 'signwriter', 'signwriter.story'), 'utf8'), 'signwriter.story');
}

/**
 * Compile a story's source and play its opening on a real engine.
 *
 * @param source the Chord source
 * @param name what to call it in the error
 * @returns the opening's packets and a way to run commands
 * @throws Error when the source does not compile clean
 */
async function playSource(source: string, name: string): Promise<Played> {
  const compiled = compile(source);
  const errors = compiled.diagnostics.filter((d) => d.severity === 'error');
  if (!compiled.ok || errors.length > 0) {
    throw new Error(`${name} does not compile: ${errors.map((d) => `${d.span.line} ${d.code} ${d.message}`).join('; ')}`);
  }
  const story = createStory(compiled.ir, { seed: 42 });
  const world = new WorldModel();
  const language = new EnglishLanguageProvider();
  const parser = new EnglishParser(language);
  const engine = new GameEngine({ world, parser, language, perceptionService: new PerceptionService(), config: { seed: 42 } });
  // Bootstrap's order: parser and language extended before the install.
  story.extendParser(parser);
  story.extendLanguage(language);
  engine.installStory(story);
  const packets: TurnPacket[] = [];
  engine.on('channel:packet', (packet) => packets.push(packet));
  await engine.start();
  await engine.runOpening();
  const opening = packets.slice();
  const entriesOf = (some: TurnPacket[]): Entry[] => some.flatMap((packet) => composeProse(packet.payload)) as Entry[];
  return {
    opening,
    say: async (input) => {
      const from = packets.length;
      await engine.executeTurn(input);
      return entriesOf(packets.slice(from));
    },
    everySpan: () => [
      ...entriesOf(packets).flatMap((entry) => spansOf(entry.content)),
      ...packets.flatMap((packet) => ((packet.payload['prologue'] as Entry[] | undefined) ?? []).flatMap((entry) => spansOf(entry.content))),
    ],
  };
}

/** The spans of a command's entries. */
const spans = (entries: Entry[]): Span[] => entries.flatMap((entry) => spansOf(entry.content));
/** The classes of a command's spans. */
const classes = (entries: Entry[]): string[] => spans(entries).map((span) => span.className);

describe.skipIf(!testStories)('brackets in Chord prose reach the prose channels as decorations (ADR-414 D1)', () => {
  let game: Played;
  let warn: ReturnType<typeof vi.spyOn>;

  beforeAll(async () => {
    // Watched, not silenced for its own sake: the last-but-one case reads it
    // to show no bracket in the story was reported as unregistered.
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    game = await play();
  });

  afterAll(() => warn.mockRestore());

  describe('the opening (OB-79, OB-84, OB-86, OB-88)', () => {
    it('the prologue is styled: its line break, and its centred line holding a strong one', () => {
      const prologue = game.opening.flatMap((packet) => (packet.payload['prologue'] as Entry[] | undefined) ?? []);
      expect(prologue[0].content).toEqual([
        'The shop has been shut a week.',
        { className: 'sharpee-br', content: [] },
        'The paint has not dried.',
      ]);
      expect(prologue[1].content).toEqual([
        { className: 'sharpee-center', content: [{ className: 'sharpee-strong', content: ['OPEN TODAY'] }] },
      ]);
    });

    it('the header\'s description is styled as it was before: the banner reads its words', () => {
      const banner = game.opening.map((packet) => packet.payload['banner']).find((value) => value !== undefined) as { subtitle?: string };
      expect(banner.subtitle).toBe('A shop of painted words.');
    });

    it('the opening chapter\'s title and description cross as styled text (OB-85)', () => {
      const card = game.opening.map((packet) => packet.payload['story.chapter']).find((value) => value !== undefined);
      expect(card).toEqual({
        name: 'morning',
        title: ['Chapter I: ', { className: 'sharpee-em', content: ['Morning'] }],
        description: ['The brushes are ', { className: 'sharpee-u', content: ['stiff'] }, ' and the door is unlocked.'],
        ordinal: 0,
      });
    });

    it('the first-visit text and a `present` phrase are styled', () => {
      const look = game.opening.flatMap((packet) => composeProse(packet.payload)) as Entry[];
      const found = spans(look);
      expect(found).toContainEqual({ className: 'sharpee-strong', text: 'Tuesday' });
      expect(found).toContainEqual({ className: 'sharpee-npc', text: 'Mrs Aldous' });
      expect(found).toContainEqual({ className: 'sharpee-em', text: 'twice' });
      expect(joinProseEntries(look)).toContain('You have not opened the shutters since Tuesday.');
      expect(joinProseEntries(look)).toContain('Mrs Aldous is at the counter, reading the price list twice.');
    });
  });

  describe('a room (OB-86, OB-87)', () => {
    it('the description is styled, and a phrase set into it shows a different name on each look', async () => {
      const first = await game.say('look');
      expect(spans(first)).toContainEqual({ className: 'sharpee-em', text: 'linseed' });
      expect(spans(first)).toContainEqual({ className: 'sharpee-em', text: 'bright' });
      expect(joinProseEntries(first)).toContain('A narrow shop that smells of linseed. The counter runs along one wall. The window is bright.');

      const second = await game.say('look');
      expect(spans(second)).toContainEqual({ className: 'sharpee-strong', text: 'brighter' });
      expect(spans(second)).not.toContainEqual({ className: 'sharpee-em', text: 'bright' });
      expect(joinProseEntries(second)).toContain('The window is brighter.');
    });
  });

  describe('every name the platform has (OB-73 to OB-77)', () => {
    it('the emphasis names each style their words', async () => {
      const found = spans(await game.say('read sample board'));
      expect(found).toEqual([
        { className: 'sharpee-em', text: 'italic' },
        { className: 'sharpee-strong', text: 'bold' },
        { className: 'sharpee-u', text: 'underlined' },
        { className: 'sharpee-st', text: 'struck out' },
        { className: 'sharpee-code', text: 'fixed-width' },
        { className: 'sharpee-super', text: '2' },
        { className: 'sharpee-sub', text: '2' },
      ]);
    });

    it('the colour, ground, size and face names each style their words', async () => {
      const found = spans(await game.say('read colour card'));
      const colours = ['red', 'blue', 'green', 'yellow', 'magenta', 'cyan', 'white', 'grey', 'black'];
      expect(found).toEqual([
        ...colours.map((colour) => ({ className: `sharpee-color-${colour}`, text: colour })),
        ...colours.map((colour) => ({ className: `sharpee-bgcolor-${colour}`, text: colour })),
        { className: 'sharpee-size-small', text: 'small print' },
        { className: 'sharpee-size-large', text: 'writ large' },
        { className: 'sharpee-font-mono', text: 'typewriter' },
      ]);
    });

    it('the names that say what a word is each style their words', async () => {
      expect(spans(await game.say('read ledger'))).toEqual([
        { className: 'sharpee-item', text: 'a brass stencil' },
        { className: 'sharpee-npc', text: 'Mrs Aldous' },
        { className: 'sharpee-room', text: 'the Back Room' },
        { className: 'sharpee-direction', text: 'north' },
        { className: 'sharpee-command', text: 'READ SIGN' },
        { className: 'sharpee-quote', text: 'No credit.' },
      ]);
    });

    it('the layout names style their words, with and without a value, and the voids are empty spans', async () => {
      const sign = await game.say('read sign');
      expect(sign[0].content).toEqual([
        { className: 'sharpee-center', content: ['THE SIGNWRITER'] },
        { className: 'sharpee-right', content: ['est. 1887'] },
        { className: 'sharpee-indent', content: ['Lettering'] },
        { className: 'sharpee-indent', content: ['Gilding'], value: '2' },
        { className: 'sharpee-center', content: ['All work in oils'], value: '50' },
      ]);
      expect(sign[1].content).toEqual([
        'Signs made',
        { className: 'sharpee-br', content: [] },
        'and mended.',
        { className: 'sharpee-p', content: [] },
        'No job too small.',
      ]);
    });

    it('read as text, the sign is five lines, a blank line, two lines, a blank line and one line (OB-91)', async () => {
      expect(joinProseEntries(await game.say('read sign'))).toBe(
        'THE SIGNWRITER\nest. 1887\nLettering\nGilding\nAll work in oils\n\nSigns made\nand mended.\n\nNo job too small.',
      );
    });
  });

  describe('how brackets combine (OB-80, OB-81)', () => {
    it('a value marker inside a bracket is filled in and the result is styled', async () => {
      const jar = await game.say('examine jar');
      expect(spans(jar)).toContainEqual({ className: 'sharpee-strong', text: 'the gilt jar' });
      expect(joinProseEntries(jar)).toContain('You turn the gilt jar in your hand.');
    });

    it('a backslash prints the bracket, and a bracket with no colon is printed as typed', async () => {
      const note = await game.say('read note');
      expect(joinProseEntries(note)).toContain('The note reads [sic], and then [Aside: closed Mondays].');
      // Only the phrasebook's line carries a span; the note's own line has none.
      expect(spans(note)).toEqual([{ className: 'sharpee-strong', text: 'CLOSED' }]);
    });
  });

  describe('every place prose is written (OB-88, OB-89)', () => {
    it('a thing\'s description is styled', async () => {
      expect(spans(await game.say('examine sample board'))).toContainEqual({ className: 'sharpee-u', text: 'lettering samples' });
    });

    it('a `detail` phrase is styled while its condition holds', async () => {
      await game.say('switch on lamp');
      const lamp = await game.say('examine lamp');
      expect(spans(lamp)).toContainEqual({ className: 'sharpee-color-yellow', text: 'yellow' });
      expect(joinProseEntries(lamp)).toContain('A brass lamp. It burns with a yellow flame.');
    });

    it('a refusal is styled', async () => {
      const refusal = await game.say('take gilding book');
      expect(spans(refusal)).toEqual([{ className: 'sharpee-em', text: 'the brush' }]);
      expect(joinProseEntries(refusal)).toBe('You would need the brush for that.');
    });

    it('a sound\'s `heard:` line is styled', async () => {
      const bell = await game.say('push bell');
      expect(spans(bell)).toContainEqual({ className: 'sharpee-strong', text: 'twice' });
      expect(joinProseEntries(bell)).toContain('The shop bell rings, twice.');
    });

    it('a phrasebook entry is styled', async () => {
      const note = await game.say('read note');
      expect(joinProseEntries(note)).toContain('You turn the card to CLOSED.');
      expect(spans(note)).toContainEqual({ className: 'sharpee-strong', text: 'CLOSED' });
    });

    it('a changed standard message is styled', async () => {
      const waited = await game.say('wait');
      expect(spans(waited)).toEqual([{ className: 'sharpee-em', text: 'still' }]);
      expect(joinProseEntries(waited)).toBe('You wait. The paint still has not dried.');
    });

    it('a `room name:` heading is styled as it was before, inside the heading\'s own span', async () => {
      const arrived = await game.say('north');
      expect(arrived[0].content).toEqual([
        { className: 'sharpee-room', content: ['The ', { className: 'sharpee-em', content: ['Back'] }, ' Room'] },
      ]);
      await game.say('south');
    });
  });

  describe('where brackets are left alone (OB-90)', () => {
    it('a `verbatim` phrase prints its brackets as typed, with its spaces, under the one class every verbatim phrase carries', async () => {
      const card = await game.say('read stencil card');
      expect(card.map((entry) => entry.content)).toEqual([
        [{ className: 'sharpee-verbatim', content: ['[A]  [B]  [C]'] }],
        [{ className: 'sharpee-verbatim', content: ['  [em:cut, not painted]'] }],
      ]);
    });
  });

  describe('a story\'s own names (OB-82)', () => {
    it('a name listed in `define browser classes` styles its words with that bare name', async () => {
      const jar = await game.say('examine jar');
      expect(spans(jar)).toContainEqual({ className: 'gilt', text: 'GOLD LEAF' });
      expect(spans(jar)).toContainEqual({ className: 'chalk-hand', text: 'do not shake' });
      expect(joinProseEntries(jar)).toContain('The label says GOLD LEAF in gold, and under it do not shake in chalk.');
    });

    it('nothing in the whole play was reported as an unregistered bracket', () => {
      const reported = warn.mock.calls.map((call) => String(call[0])).filter((line) => line.startsWith('[brackets]'));
      expect(reported).toEqual([]);
    });
  });

  describe('a marker in a variant of a phrase with a strategy (OB-94)', () => {
    it('is filled in on each pick, inside a bracket and outside one', async () => {
      // The size pot is in the Back Room; the player comes back afterwards.
      await game.say('north');
      const first = await game.say('examine size pot');
      expect(joinProseEntries(first)).toContain('You turn the size pot over.');
      expect(spans(first)).toContainEqual({ className: 'sharpee-strong', text: 'the size pot' });
      const second = await game.say('examine size pot');
      expect(joinProseEntries(second)).toContain('You turn the size pot back.');
      expect(spans(second)).not.toContainEqual({ className: 'sharpee-strong', text: 'the size pot' });
      await game.say('south');
    });
  });

  describe('between them (OB-78)', () => {
    it('the story has used every name in the platform\'s list at least once', () => {
      const seen = new Set(game.everySpan().map((span) => span.className));
      const missing = PLATFORM_VOCABULARY_NAMES.filter((name) => !seen.has(`sharpee-${name}`));
      expect(missing).toEqual([]);
    });
  });
});

/** A one-room story whose title and both credit lists hold brackets. */
const CREDITS_STORY = `story
  title: The [em:Mighty] Three
  authors:
    The [em:mighty] three
    A [nope:odd] fourth
  testers:
    The [strong:patient] few
  id: credits
  story-version: 0.0.1

create the Parlour
  a room

  A parlour.

create Alex
  a person
  playable
  starts in the Parlour

  You.

before the game starts
  change the player to Alex
end before
`;

// A credit line is plain text (David, 2026-12-16; ADR-414 D1): the compiler
// checks no bracket in `authors:` or `testers:`, and the running game prints
// both as typed. The title beside them is prose and is still read.
describe('a credit line is plain text: its brackets are printed as typed (ADR-414 D1)', () => {
  let game: Played;
  let warn: ReturnType<typeof vi.spyOn>;

  beforeAll(async () => {
    warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    game = await playSource(CREDITS_STORY, 'the credits story');
  });

  afterAll(() => warn.mockRestore());

  const channel = <T>(id: string): T => game.opening.map((packet) => packet.payload[id]).find((value) => value !== undefined) as T;

  it('the banner\'s byline keeps its brackets, while the title\'s are read', () => {
    const banner = channel<{ title?: string; credits?: string[] }>('banner');
    expect(banner.title).toBe('The Mighty Three');
    expect(banner.credits).toEqual(['By The [em:mighty] three, A [nope:odd] fourth']);
  });

  it('the info channel carries both lists as typed', () => {
    const info = channel<{ authors?: string[]; testers?: string[] }>('info');
    expect(info.authors).toEqual(['The [em:mighty] three', 'A [nope:odd] fourth']);
    expect(info.testers).toEqual(['The [strong:patient] few']);
  });

  it('no bracket in a credit line is reported as unregistered', () => {
    const reported = warn.mock.calls.map((call) => String(call[0])).filter((line) => line.startsWith('[brackets]'));
    expect(reported).toEqual([]);
  });
});
