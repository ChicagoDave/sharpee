/**
 * description-marker-uses.test.ts — a `{name}` marker prints its phrase
 * because the compiler recorded it as a use, wherever the text is: a room's
 * description, a thing's that is not a room, a first-visit text, and one
 * shared by a group of rooms (ADR-415 D11).
 *
 * REAL path: `test-stories/stationer/` read from disk, the real compiler, the
 * real loader, a real engine and typed commands.
 *
 * Public interface: test suite only.
 * Owner context: @sharpee/story-loader tests.
 */
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { RoomTrait, TraitType, WorldModel } from '@sharpee/world-model';
import { describe, expect, it } from 'vitest';
import { createStory } from '../src';
import { compileSource } from './helpers/boot-engine';
import { bootTurns } from './helpers/boot-turns';

const DIR = resolve(__dirname, '../../../test-stories/stationer');
const read = (file: string): string => readFileSync(resolve(DIR, file), 'utf8');
const STORY = read('stationer.story');

describe('the stationer story’s markers', () => {
  it('prints the phrase in all four kinds of text', async () => {
    const booted = await bootTurns(STORY, 42, read);
    const printed: string[] = [];
    const say = async (command: string): Promise<string> => {
      const { text } = await booted.turnText(command);
      printed.push(text);
      return text;
    };

    // The first-visit text, printed with the opening.
    expect(await say('look')).toContain('You have not been in since spring. The clock strikes once.');

    // A room's description.
    const shop = await say('look');
    expect(shop).toContain('A card in the window says');
    // Two markers on one line; the separator before each fragment is the platform's (ADR-211).
    expect(shop).toMatch(/a paper chain|a wall calendar/);
    expect(shop).toContain('the smell of glue');

    // A thing that is not a room.
    expect(await say('x rubber stamp')).toContain('A rubber stamp with a wooden knob. The clock strikes once.');

    // The group's shared description, in both of its rooms.
    await say('north');
    expect(await say('north')).toContain('A narrow bay of shelves. the smell of glue');
    await say('south');
    expect(await say('east')).toContain('A narrow bay of shelves. the smell of glue');

    expect(printed.join('\n')).not.toMatch(/\{/);
  });

  it('refuses to load a marker use whose phrase the table does not hold', () => {
    const ir = compileSource(STORY, read);
    ir.phrases.uses.push({ ...ir.phrases.uses.find((use) => use.place === 'marker' && use.within === 'shop.description')!, name: 'gone' });
    expect(() => createStory(ir).initializeWorld(new WorldModel())).toThrow(/Phrase `gone` is missing/);
  });

  it('refuses to load a marker use that names a verbatim phrase', () => {
    const ir = compileSource(STORY, read);
    ir.phrases.locales[ir.phrases.defaultLocale]!['window-card']!.verbatim = true;
    expect(() => createStory(ir).initializeWorld(new WorldModel())).toThrow(/names a verbatim phrase/);
  });

  it('splices only the names the compiler recorded', () => {
    const ir = compileSource(STORY, read);
    ir.phrases.uses = ir.phrases.uses.filter((use) => !(use.name === 'window-card' && use.within === 'shop.description'));
    const story = createStory(ir);
    const world = new WorldModel();
    story.initializeWorld(world);
    const templates = new Map<string, string>();
    story.extendLanguage({ addMessage: (id: string, template: string) => void templates.set(id, template) } as never);

    const snippets = (world.getEntity('shop')!.get(TraitType.ROOM) as RoomTrait).snippets ?? {};
    expect(Object.keys(snippets).sort()).toEqual(['clock-strike', 'shelf-smell', 'street-noise']);
    expect(templates.get('shop.description')).toContain('{window-card}');
    expect(templates.get('shop.description')).toContain('{snippet:shelf-smell}');
  });
});
