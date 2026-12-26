/**
 * Tests for `handleGameStarted`.
 *
 * Post-refactor (session 2026-05-12): emits the structured banner via
 * `buildBannerBlocks`. One block per semantically-classed piece; no
 * single multi-line template resolution.
 *
 * The version line and the byline are the English package's, printed through
 * the function that applies a story's override (ADR-422 D7).
 *
 * @see ADR-097 IGameEvent Deprecation
 * @see ADR-174 §Engine-internal prose pipeline
 * @see packages/engine/src/prose-pipeline/handlers/banner.ts
 */

import { describe, it, expect } from 'vitest';
import { handleGameStarted } from '../../../src/prose-pipeline/handlers/game';
import { EnglishLanguageProvider } from '@sharpee/lang-en-us';
import { createRenderContextFactory, createRenderWorld, type WorldModelLike } from '../../../src/prose-pipeline/render-context';
import { phrasebookTemplateKey } from '../../../src/prose-pipeline/phrase-render';
import type { HandlerContext } from '../../../src/prose-pipeline/handlers/types';
import { makeEvent, makeProvider } from '../test-helpers';

/** The English package, and a world that answers for the overrides given. */
function makeContext(languageProvider: HandlerContext['languageProvider'] = new EnglishLanguageProvider(), overrides: Record<string, string> = {}): HandlerContext {
  const world = {
    getEntity: () => undefined,
    getContents: () => [],
    getContainingRoom: () => undefined,
    hasPlayerCharacter: false,
    evaluate: (key: string) => {
      const id = Object.keys(overrides).find((known) => key === phrasebookTemplateKey(known));
      return id === undefined ? undefined : { book: 'message-override', key: id, template: overrides[id] };
    },
  } as unknown as WorldModelLike;
  return { languageProvider, world, makeRenderContext: createRenderContextFactory(createRenderWorld(world), {}, { person: 'second' }) };
}

describe('handleGameStarted', () => {
  it('emits structured banner pieces with semantic classNames', () => {
    const event = makeEvent('game.started', {
      story: {
        title: 'Dungeon',
        author: 'Dave Lebling',
        version: '2.0',
        id: 'dungeo',
        description: 'A port of Mainframe Zork (1981)',
      },
      engineVersion: '0.9.113',
    });

    const blocks = handleGameStarted(event, makeContext());

    expect(blocks.map((b) => b.className)).toEqual([
      'game-title',
      'story-version',
      'sub-title',
      'author-list',
      'banner-spacer',
    ]);
    expect(blocks.every((b) => b.key === 'game.banner')).toBe(true);
    expect(blocks[0].content).toEqual(['Dungeon']);
    // No platform version: the banner is the story's first screen, not the
    // engine's. `version` is where a player asks for it.
    expect(blocks.some((b) => b.className === 'platform-version')).toBe(false);
    expect(JSON.stringify(blocks)).not.toContain('Sharpee v');
  });

  it('includes the build date in the story-version line when present', () => {
    const event = makeEvent('game.started', {
      story: {
        title: 'Dungeon',
        author: 'Unknown',
        version: '1.0',
        id: 'test',
        buildDate: '2026-04-11T12:00:00Z',
      },
      engineVersion: '0.9.107',
    });

    const blocks = handleGameStarted(event, makeContext());
    const versionBlock = blocks.find((b) => b.className === 'story-version');
    expect(versionBlock?.content[0]).toBe('Story v1.0 (built 2026-04-11)');
  });

  it('prints a story\'s own version line and byline, in their places', () => {
    const story = { title: 'Dungeon', author: 'Dave', version: '1.0', id: 'test', buildDate: '2026-04-11T12:00:00Z' };
    const overrides = {
      'game.banner.story_version': 'Edition {verbatim:version}',
      'game.banner.story_version_built': 'Edition {verbatim:version}, {verbatim:buildDate}',
      'game.banner.author': 'Written by {verbatim:author}',
    };
    const lines = (data: Record<string, unknown>) =>
      handleGameStarted(makeEvent('game.started', { story: data }), makeContext(undefined, overrides))
        .filter((b) => b.className === 'story-version' || b.className === 'author-list')
        .map((b) => [b.key, b.className, b.content.join('')]);

    expect(lines(story)).toEqual([
      ['game.banner', 'story-version', 'Edition 1.0, 2026-04-11'],
      ['game.banner', 'author-list', 'Written by Dave'],
    ]);
    expect(lines({ ...story, buildDate: undefined })[0]).toEqual(['game.banner', 'story-version', 'Edition 1.0']);
  });

  it('keeps every paragraph of an overridden line in its one block', () => {
    const blocks = handleGameStarted(
      makeEvent('game.started', { story: { title: 'Dungeon', version: '1.0', id: 'test' } }),
      makeContext(undefined, { 'game.banner.story_version': 'Edition {verbatim:version}.\n\nSecond printing.' }),
    ).filter((b) => b.className === 'story-version');

    expect(blocks.map((b) => b.content.join(''))).toEqual(['Edition 1.0. Second printing.']);
  });

  it('emits one author-list block per credits[] entry', () => {
    const event = makeEvent('game.started', {
      story: {
        title: 'Dungeon',
        author: 'Tim, Marc, Bruce, Dave',
        credits: ['By Tim, Marc, Bruce, Dave', 'Ported by David Cornelson'],
        version: '1.0',
        id: 'test',
      },
      engineVersion: '0.9.113',
    });

    const blocks = handleGameStarted(event, makeContext());
    const authors = blocks.filter((b) => b.className === 'author-list');
    expect(authors).toHaveLength(2);
    expect(authors[0].content).toEqual(['By Tim, Marc, Bruce, Dave']);
    expect(authors[1].content).toEqual(['Ported by David Cornelson']);
  });

  // A credit line is plain text (David, 2026-12-16): the byline and each
  // `credits[]` entry are printed as typed, while the title beside them is
  // prose and still reads its brackets.
  it('prints a bracket in a credit line as typed, and still reads the title\'s', () => {
    const byline = handleGameStarted(
      makeEvent('game.started', {
        story: { title: 'The [em:Mighty] Three', author: 'the [em:mighty] three, a [nope:odd] fourth', version: '1.0', id: 'test' },
      }),
      makeContext(),
    );
    expect(byline.find((b) => b.className === 'game-title')?.content).toEqual([
      'The ',
      { className: 'sharpee-em', content: ['Mighty'] },
      ' Three',
    ]);
    expect(byline.find((b) => b.className === 'author-list')?.content).toEqual([
      'By the [em:mighty] three, a [nope:odd] fourth',
    ]);

    const credits = handleGameStarted(
      makeEvent('game.started', {
        story: { title: 'T', author: 'x', credits: ['By the [em:mighty] three', 'Ported by [strong:one]'], version: '1.0', id: 'test' },
      }),
      makeContext(),
    );
    expect(credits.filter((b) => b.className === 'author-list').map((b) => b.content)).toEqual([
      ['By the [em:mighty] three'],
      ['Ported by [strong:one]'],
    ]);
  });

  it('appends `game.banner.story-tail` after the spacer when registered', () => {
    const provider = makeProvider({
      'game.banner.story-tail': 'Type HELP for instructions, ABOUT for credits.',
    });
    const event = makeEvent('game.started', {
      story: { title: 'Dungeon', version: '1.0', id: 'test' },
      engineVersion: '0.9.113',
    });

    const blocks = handleGameStarted(event, makeContext(provider));

    const last = blocks[blocks.length - 1];
    expect(last.content).toEqual([
      'Type HELP for instructions, ABOUT for credits.',
    ]);
    expect(last.className).toBeUndefined();

    const secondToLast = blocks[blocks.length - 2];
    expect(secondToLast.className).toBe('banner-spacer');
  });

  it('returns empty when no story data', () => {
    const event = makeEvent('game.started', {});
    expect(handleGameStarted(event, makeContext())).toEqual([]);
  });

  it('skips banner-spacer when no pieces emit (all fields missing)', () => {
    const event = makeEvent('game.started', { story: { id: 'test' } });
    const blocks = handleGameStarted(event, makeContext());
    expect(blocks).toEqual([]);
  });
});
