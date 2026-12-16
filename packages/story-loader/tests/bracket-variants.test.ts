/**
 * bracket-variants.test.ts — brackets in the variants the loader hands on
 * (ADR-414 D1): each variant of a phrase with a strategy (named by a
 * `phrase` statement, by the header's prologue, and written as a changed
 * standard message), which it binds as a template the language provider
 * reads (issue 943), and each variant of a `present` phrase, which it binds
 * as a value with its brackets read.
 *
 * The story is compiled by the real compiler, loaded by the real loader and
 * played on a real `GameEngine`; what is read is the decorations on the
 * prose the engine sends. The signwriter test story does not reach these
 * four loader sites with a bracket (its one cycling phrase is set into a
 * description, and its `present` phrase has one text), so this story does.
 *
 * Behavior Statement (the loader's bind sites):
 *   DOES   hand each variant on so that the one the strategy picks reaches
 *          the prose with its spans, and the next pick with its own.
 *   WHEN   a strategy phrase's params are staged (`phraseTemplateParams`),
 *          a changed message's template is derived (`derivePhraseTemplate`),
 *          or a `present` entry is registered (`registerPresentEntries`).
 *   REJECTS never — a bracket whose name is in neither list stays as typed,
 *          and a `[brackets]` warning is logged each time the line is
 *          rendered (every variant is read at each render).
 *
 * Public interface: none (a test file).
 * Owner context: story-loader tests.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import { compile, type StoryIR } from '@sharpee/chord';
import { composeProse, joinProseEntries, type TurnPacket } from '@sharpee/channel-service';
import { GameEngine } from '@sharpee/engine';
import { EnglishLanguageProvider } from '@sharpee/lang-en-us';
import { EnglishParser } from '@sharpee/parser-en-us';
import { PerceptionService } from '@sharpee/stdlib';
import type { TextContent } from '@sharpee/text-blocks';
import { WorldModel } from '@sharpee/world-model';
import { createStory } from '../src';

const SOURCE = `story
  title: Variants
  authors:
    T
  id: variants
  story-version: 0.0.1
  prologue: opening-lines

define phrase opening-lines, cycling
  The [em:first] morning.
or
  The [strong:second] morning.
end phrase

define phrase bell-swing, cycling
  The bell swings [em:left].
or
  The bell swings [strong:right].
end phrase

override message waiting-time-passes, cycling
  You wait, [em:patiently].
or
  You wait, [strong:less patiently].
end override

create the Parlour
  a room

  A parlour.

create the bell
  a thing, singular, scenery
  in the Parlour

  A hand bell.

  after the player pushing
    phrase bell-swing
  end after

create the parrot
  a thing, singular
  in the Parlour

  A parrot.

  phrase present, cycling:
    The parrot [em:preens].
  or
    The parrot [strong:stares].

create Alex
  a person
  playable
  starts in the Parlour

  You.

before the game starts
  change the player to Alex
end before
`;

interface Entry {
  content: TextContent[];
}

interface Span {
  className: string;
  text: string;
}

/** Every decorated span in a content tree, as its class and words. */
function spansOf(content: ReadonlyArray<TextContent>): Span[] {
  const found: Span[] = [];
  for (const node of content) {
    if (typeof node === 'string') continue;
    if ('className' in node) found.push({ className: node.className, text: joinProseEntries([node.content]) });
    found.push(...spansOf(node.content));
  }
  return found;
}

const spans = (entries: Entry[]): Span[] => entries.flatMap((entry) => spansOf(entry.content));

/**
 * Compile the story and play its opening on a real engine.
 *
 * @param alter changes made to the compiled story before it is loaded
 * @returns the opening's packets and a way to run one command
 * @throws Error when the story does not compile clean
 */
async function play(
  alter?: (ir: StoryIR) => void,
): Promise<{ opening: TurnPacket[]; say: (input: string) => Promise<Entry[]> }> {
  const compiled = compile(SOURCE);
  const errors = compiled.diagnostics.filter((d) => d.severity === 'error');
  if (!compiled.ok || errors.length > 0) {
    throw new Error(`the story does not compile: ${errors.map((d) => `${d.span.line} ${d.code} ${d.message}`).join('; ')}`);
  }
  // A test may alter the compiled story before it is loaded, to hand the
  // loader what the compiler would have refused.
  alter?.(compiled.ir);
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

/** The `[brackets]` warnings a spy has seen. */
const bracketWarnings = (warn: { mock: { calls: unknown[][] } }): string[] =>
  warn.mock.calls.map((call) => String(call[0])).filter((line) => line.startsWith('[brackets]'));

describe('brackets in the variants the loader binds (ADR-414 D1)', () => {
  afterEach(() => vi.restoreAllMocks());

  it('a prologue that names a strategy phrase is styled with the picked variant\'s bracket', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { opening } = await play();
    const prologue = opening.flatMap((packet) => (packet.payload['prologue'] as Entry[] | undefined) ?? []);
    expect(spans(prologue)).toEqual([{ className: 'sharpee-em', text: 'first' }]);
    expect(joinProseEntries(prologue)).toBe('The first morning.');
  });

  it('a `phrase` statement naming a strategy phrase shows each variant\'s own bracket in turn', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { say } = await play();
    const first = await say('push bell');
    expect(spans(first)).toContainEqual({ className: 'sharpee-em', text: 'left' });
    expect(joinProseEntries(first)).toContain('The bell swings left.');

    const second = await say('push bell');
    expect(spans(second)).toContainEqual({ className: 'sharpee-strong', text: 'right' });
    expect(spans(second)).not.toContainEqual({ className: 'sharpee-em', text: 'left' });
    expect(joinProseEntries(second)).toContain('The bell swings right.');
  });

  it('a compiled story holding an unregistered bracket (one the compiler would refuse) prints it as typed, and a warning is logged each time the line is rendered', async () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
    // The compiler refuses this bracket, so a compiled story can only hold
    // it if it was written by hand or by an older compiler.
    const { say } = await play((ir) => {
      ir.phrases.locales[ir.phrases.defaultLocale]['bell-swing'].variants[1].text = 'The bell swings [strong:right], [nope:oddly].';
    });
    expect(bracketWarnings(warn)).toEqual([]);
    await say('push bell');
    const second = await say('push bell');
    expect(joinProseEntries(second)).toContain('The bell swings right, [nope:oddly].');
    expect(spans(second).map((span) => span.className)).not.toContain('nope');
    // Every variant is read when the line is rendered, so the warning comes
    // with each render, whichever variant is then picked.
    expect(bracketWarnings(warn)).toHaveLength(2);
    expect(bracketWarnings(warn)[0]).toContain(`story 'variants'`);
    expect(bracketWarnings(warn)[0]).toContain('"[nope:oddly]" is printed as typed');
  });

  it('a changed standard message with a strategy shows each variant\'s own bracket in turn', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { say } = await play();
    const first = await say('wait');
    expect(spans(first)).toEqual([{ className: 'sharpee-em', text: 'patiently' }]);
    expect(joinProseEntries(first)).toBe('You wait, patiently.');
    const second = await say('wait');
    expect(spans(second)).toEqual([{ className: 'sharpee-strong', text: 'less patiently' }]);
    expect(joinProseEntries(second)).toBe('You wait, less patiently.');
  });

  it('a `present` phrase with a strategy shows each variant\'s own bracket in turn', async () => {
    vi.spyOn(console, 'warn').mockImplementation(() => {});
    const { opening, say } = await play();
    const firstLook = opening.flatMap((packet) => composeProse(packet.payload)) as Entry[];
    expect(spans(firstLook)).toContainEqual({ className: 'sharpee-em', text: 'preens' });
    expect(joinProseEntries(firstLook)).toContain('The parrot preens.');

    const secondLook = await say('look');
    expect(spans(secondLook)).toContainEqual({ className: 'sharpee-strong', text: 'stares' });
    expect(spans(secondLook)).not.toContainEqual({ className: 'sharpee-em', text: 'preens' });
    expect(joinProseEntries(secondLook)).toContain('The parrot stares.');
  });
});
