/**
 * A story's registered bracket names, on a real engine (ADR-414 D1, D4, D5;
 * AC-4).
 *
 * Drives a real `GameEngine` (real stdlib actions, real English provider,
 * real `WorldModel`, real channel service) with a TypeScript story whose
 * config lists its own class names, and reads what the prose channels carry.
 * A TypeScript story is the only kind that can list a bad name or meet an
 * unregistered bracket in play: a Chord story's compiler refuses first, so
 * these cases live here and not in a test story.
 *
 * Behavior under test:
 *  - `installStory` refuses a list that breaks a rule, naming the name, and
 *    the engine stays empty;
 *  - a registered name reaches the prose as its bare class, a platform name
 *    as `sharpee-<name>`, in a room's description, a thing's description
 *    (carried as literal text) and a `detail` clause;
 *  - a bracket whose name is in neither list prints as typed and logs one
 *    warning.
 */

import { describe, it, expect, vi, afterEach } from 'vitest';
import type { TurnPacket } from '@sharpee/if-domain';
import { composeProse, joinProseEntries } from '@sharpee/channel-service';
import type { TextContent } from '@sharpee/text-blocks';
import { IdentityTrait, RoomTrait, SwitchableTrait, type WorldModel } from '@sharpee/world-model';
import { setupTestEngine } from '../test-helpers/setup-test-engine';
import { MinimalTestStory } from '../stories/minimal-test-story';
import { ProsePipeline } from '../../src/prose-pipeline/pipeline';
import { browserClassesStep } from '../../src/install/browser-classes';
import { EnglishLanguageProvider } from '@sharpee/lang-en-us';
import type { GameEngine } from '../../src/game-engine';
import { makeEvent } from '../prose-pipeline/test-helpers';

/** The minimal story with prose that holds brackets, and a lamp that can be on. */
class BracketStory extends MinimalTestStory {
  constructor(browserClasses?: string[]) {
    super();
    this.config = { ...this.config, id: 'bracket-test', ...(browserClasses ? { browserClasses } : {}) };
  }

  initializeWorld(world: WorldModel): void {
    super.initializeWorld(world);
    const room = this.getRoom()!;
    room.get(IdentityTrait)!.description = 'A [em:simple] room, [gilt:gilded] and [nope:odd].';
    const lamp = world.getContents(room.id).find((entity) => entity.name === 'lamp')!;
    lamp.get(IdentityTrait)!.description = 'A [strong:brass] lamp, [gilt:gilt-edged].';
    lamp.add(new SwitchableTrait({ isOn: true, detailWhenOn: 'It burns with a [color-yellow:yellow] flame, [gilt:brightly].' }));
  }
}

/**
 * The same story with a `detail` clause on its room and a phrase set into the
 * room's description, each holding a registered name; the description also
 * holds an unregistered one, to count how often it is reported.
 */
class SetInBracketStory extends BracketStory {
  initializeWorld(world: WorldModel): void {
    super.initializeWorld(world);
    const room = this.getRoom()!;
    room.get(IdentityTrait)!.description = 'A [nope:odd] room{snippet:light}.';
    room.get(RoomTrait)!.snippets = { light: 'in [gilt:golden] light' };
    room.add(new SwitchableTrait({ isOn: true, detailWhenOn: 'It hums, [gilt:warmly].' }));
  }
}

/** The `[brackets]` warnings a spy has seen. */
const bracketWarnings = (warn: { mock: { calls: unknown[][] } }): string[] =>
  warn.mock.calls.map((call) => String(call[0])).filter((line) => line.startsWith('[brackets]'));

/** Every decorated span in a content tree, as its class and words. */
function spans(content: ReadonlyArray<TextContent>): Array<{ className: string; text: string; value?: string }> {
  const found: Array<{ className: string; text: string; value?: string }> = [];
  for (const node of content) {
    if (typeof node === 'string') continue;
    if ('className' in node) {
      found.push({
        className: node.className,
        text: joinProseEntries([node.content]),
        ...(node.value !== undefined ? { value: node.value } : {}),
      });
    }
    found.push(...spans(node.content));
  }
  return found;
}

/** Run one command and return the turn's prose entries in reading order. */
async function proseOf(engine: GameEngine, command: string): Promise<Array<{ content: TextContent[] }>> {
  const packets: TurnPacket[] = [];
  const listener = (packet: TurnPacket): void => void packets.push(packet);
  engine.on('channel:packet', listener);
  await engine.executeTurn(command);
  engine.off('channel:packet', listener);
  return packets.flatMap((packet) => composeProse(packet.payload)) as Array<{ content: TextContent[] }>;
}

function startedEngine(browserClasses?: string[]): GameEngine {
  const { engine } = setupTestEngine();
  engine.installStory(new BracketStory(browserClasses));
  engine.start();
  return engine;
}

describe('a story\'s registered bracket names (ADR-414 D4)', () => {
  afterEach(() => vi.restoreAllMocks());

  describe('installStory refuses a list that breaks a rule (AC-4)', () => {
    it.each([
      ['a capital letter', ['gilt', 'ChalkHand'], /"ChalkHand" is not a class name/],
      ['a platform name', ['em'], /"em" is already a platform name/],
      ['a name listed twice', ['gilt', 'gilt'], /"gilt" is listed twice/],
      ['a name beginning sharpee-', ['sharpee-color-orange'], /"sharpee-color-orange" begins "sharpee-"/],
    ])('%s stops the story from installing, naming the name', (_what, list, message) => {
      const { engine } = setupTestEngine();
      expect(() => engine.installStory(new BracketStory(list))).toThrow(message);
      expect(() => engine.installStory(new BracketStory(list))).toThrow(/Story 'bracket-test' cannot be installed/);
      // Nothing adopted: the engine is still empty and takes a good story.
      expect(engine.getStory()).toBeUndefined();
      engine.installStory(new BracketStory(['gilt']));
      expect(engine.getStory()?.config.id).toBe('bracket-test');
    });

    it('names every bad name in one error', () => {
      const { engine } = setupTestEngine();
      expect(() => engine.installStory(new BracketStory(['Gilt', 'em']))).toThrow(/"Gilt".*"em"/);
    });

    it('an installation whose list never registered the names is refused, and adopts nothing', () => {
      // The step is the only writer of the draft's bracket options; were it
      // ever left out of the list, the runner refuses to finish.
      vi.spyOn(browserClassesStep, 'run').mockImplementation(() => {});
      const { engine } = setupTestEngine();
      expect(() => engine.installStory(new BracketStory(['gilt']))).toThrow('The story installed without its bracket options');
      expect(engine.getStory()).toBeUndefined();
    });
  });

  describe('in a running game', () => {
    it('a registered name reaches the prose as its bare class, and a platform name as sharpee-<name>', async () => {
      vi.spyOn(console, 'warn').mockImplementation(() => {});
      const entries = await proseOf(startedEngine(['gilt']), 'look');
      const found = entries.flatMap((entry) => spans(entry.content));
      expect(found).toContainEqual({ className: 'sharpee-em', text: 'simple' });
      expect(found).toContainEqual({ className: 'gilt', text: 'gilded' });
      // The words are read without their brackets.
      expect(joinProseEntries(entries)).toContain('A simple room, gilded and');
    });

    it('an unregistered bracket prints as typed and logs one warning naming it (AC-4)', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const entries = await proseOf(startedEngine(['gilt']), 'look');
      expect(joinProseEntries(entries)).toContain('and [nope:odd].');
      expect(entries.flatMap((entry) => spans(entry.content)).map((span) => span.className)).not.toContain('nope');
      const warnings = warn.mock.calls.map((call) => String(call[0])).filter((line) => line.startsWith('[brackets]'));
      expect(warnings).toHaveLength(1);
      expect(warnings[0]).toContain(`story 'bracket-test'`);
      expect(warnings[0]).toContain('"[nope:odd]" is printed as typed');
    });

    it('a story that lists nothing gets the platform names only, and is told about its own', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const entries = await proseOf(startedEngine(), 'look');
      expect(joinProseEntries(entries)).toContain('A simple room, [gilt:gilded] and [nope:odd].');
      const named = warn.mock.calls.map((call) => String(call[0])).filter((line) => line.startsWith('[brackets]'));
      expect(named).toHaveLength(2);
    });

    it('a thing\'s description carried as literal text is read with the story\'s names, and so is its detail clause', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const entries = await proseOf(startedEngine(['gilt']), 'examine lamp');
      const found = entries.flatMap((entry) => spans(entry.content));
      expect(found).toContainEqual({ className: 'sharpee-strong', text: 'brass' });
      expect(found).toContainEqual({ className: 'gilt', text: 'gilt-edged' });
      expect(found).toContainEqual({ className: 'sharpee-color-yellow', text: 'yellow' });
      expect(found).toContainEqual({ className: 'gilt', text: 'brightly' });
      expect(joinProseEntries(entries)).toContain('A brass lamp, gilt-edged. It burns with a yellow flame, brightly.');
      expect(bracketWarnings(warn)).toEqual([]);
    });

    it('without the story\'s list, the same description and detail clause keep the story\'s bracket as typed', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const entries = await proseOf(startedEngine(), 'examine lamp');
      expect(joinProseEntries(entries)).toContain('A brass lamp, [gilt:gilt-edged]. It burns with a yellow flame, [gilt:brightly].');
      expect(bracketWarnings(warn)).toHaveLength(2);
    });

    it('a phrase set into a description and a room\'s detail clause are read with the story\'s names, and an unregistered bracket is reported once', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const { engine } = setupTestEngine();
      engine.installStory(new SetInBracketStory(['gilt']));
      engine.start();
      const entries = await proseOf(engine, 'look');
      const found = entries.flatMap((entry) => spans(entry.content));
      expect(found).toContainEqual({ className: 'gilt', text: 'golden' });
      expect(found).toContainEqual({ className: 'gilt', text: 'warmly' });
      expect(joinProseEntries(entries)).toContain('A [nope:odd] room, in golden light. It hums, warmly.');
      // One read of the description, so one report: the handler does not read
      // the text itself when the snippet resolver is going to.
      expect(bracketWarnings(warn)).toHaveLength(1);
      expect(bracketWarnings(warn)[0]).toContain('"[nope:odd]"');
    });

    it('a template is read with the story\'s names: the prologue, through the provider\'s template path', async () => {
      const warn = vi.spyOn(console, 'warn').mockImplementation(() => {});
      const { engine, world } = setupTestEngine();
      const story = new BracketStory(['gilt']);
      story.config = { ...story.config, prologue: 'A [gilt:gilded] start, [em:slow] and [nah:odd].' };
      engine.installStory(story);
      engine.start();
      await engine.runOpening();
      const prologue = (world.getCapability('storyInfo') as { prologue: Array<{ content: TextContent[] }> }).prologue;
      expect(prologue.map((entry) => entry.content)).toEqual([
        ['A ', { className: 'gilt', content: ['gilded'] }, ' start, ', { className: 'sharpee-em', content: ['slow'] }, ' and [nah:odd].'],
      ]);
      // The opening's first look reports the room's own `[nope:…]`; the
      // prologue's bracket is reported once, by the template path.
      const aboutPrologue = bracketWarnings(warn).filter((line) => line.includes('"[nah:odd]"'));
      expect(aboutPrologue).toHaveLength(1);
      expect(aboutPrologue[0]).toContain('"[nah:odd]" is printed as typed');
    });

    it('a pipeline swapped in after install is given the story\'s names', async () => {
      vi.spyOn(console, 'warn').mockImplementation(() => {});
      const { engine, world, languageProvider } = setupTestEngine();
      engine.installStory(new BracketStory(['gilt']));
      engine.setTextService(new ProsePipeline(languageProvider, world));
      engine.start();
      const entries = await proseOf(engine, 'look');
      expect(entries.flatMap((entry) => spans(entry.content))).toContainEqual({ className: 'gilt', text: 'gilded' });
    });
  });

  describe('the inline path, through the pipeline', () => {
    it('reads event text with the names it was given, and with none before it is given any', () => {
      const pipeline = new ProsePipeline(new EnglishLanguageProvider());
      const message = (): ReturnType<typeof makeEvent> => makeEvent('game.message', { text: 'He whispers [thief-taunt:hello].' });

      expect(pipeline.processTurn([message()])[0].content).toEqual(['He whispers [thief-taunt:hello].']);

      const reported: string[] = [];
      pipeline.setBracketOptions({
        registered: new Set(['thief-taunt']),
        onUnregistered: (bracket) => reported.push(bracket.name),
      });
      expect(pipeline.processTurn([message()])[0].content).toEqual([
        'He whispers ',
        { className: 'thief-taunt', content: ['hello'] },
        '.',
      ]);
      expect(reported).toEqual([]);
    });
  });
});
