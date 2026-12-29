/**
 * override-reach.test.ts — a story's override is what the player reads,
 * wherever the platform prints one of the package's messages (ADR-422 D7,
 * AC-13). REAL-PATH: the typesetter test story through the real compiler,
 * loader and engine, played once as it is and once with its overrides, so each
 * line is seen in the package's own words too.
 *
 * The second part reads the source: it lists the files that may ask the
 * language package for a text without going through the function that applies
 * an override, each with its reason, and fails when another starts to.
 */
import { readdirSync, readFileSync } from 'node:fs';
import { join, relative, resolve, sep } from 'node:path';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { ISemanticEvent } from '@sharpee/core';
import type { ITextBlock } from '@sharpee/text-blocks';
import { bootTurns, type BootedTurns } from './helpers/boot-turns';

const TEST_STORIES = process.env.SHARPEE_TEST_STORIES;
const describeWithStories = TEST_STORIES ? describe : describe.skip;

const lineOf = (block: ITextBlock): string => block.content.map((part) => (typeof part === 'string' ? part : '')).join('');

describeWithStories('what the player reads is the story\'s text (AC-13)', () => {
  afterEach(() => vi.restoreAllMocks());

  const SOURCE = readFileSync(join(TEST_STORIES!, 'typesetter/typesetter.story'), 'utf8');

  /** The story, with an override of each message named. */
  const boot = (overrides: Record<string, string> = {}, buildDate?: string): Promise<BootedTurns> =>
    bootTurns([SOURCE, ...Object.entries(overrides).map(([alias, text]) => `override message ${alias}\n  ${text}\nend override\n`)].join('\n'), 7, undefined, (story) => {
      if (buildDate) story.config.buildDate = buildDate;
    });

  /** Play the commands and give the last one's text. */
  const play = async (booted: BootedTurns, commands: string[]): Promise<string> => {
    let text = '';
    for (const command of commands) ({ text } = await booted.turnText(command));
    return text;
  };

  it.each<[what: string, alias: string, override: string, commands: string[], own: string, replaced: string]>([
    ['an unknown verb', 'parser-unknown-verb', 'What is {verbatim:verb}?', ['frotz'], 'I don\'t know the verb "frotz".', 'What is frotz?'],
    ['a line that is not understood', 'parser-command-failed', 'Pardon?', ['go frotz'], "I don't understand that.", 'Pardon?'],
    ['a missing noun', 'parser-missing-object', '{capitalize bare verb} what?', ['take'], 'What do you want to take?', 'Take what?'],
    ['an unknown noun', 'parser-entity-not-found', 'Nothing like that.', ['take widget'], "You can't see any such thing.", 'Nothing like that.'],
    ['a choice between two things', 'parser-disambiguation-prompt', '{options}, then?', ['examine case'], 'Which do you mean: the red case or the blue case?', 'the red case or the blue case, then?'],
    ['a failed story rule', 'story-rule-failed', 'A rule broke:', ['touch lever'], "One of the story's rules failed here: `change` to `wet`", 'A rule broke: `change` to `wet`'],
    ['a character\'s line', 'propagation-witnessed-neutral', '{verbatim:speakerName} whispers to {verbatim:listenerName}.', ['wait'], 'Cara mentions something to Dora.', 'Cara whispers to Dora.'],
    ['a line heard from another room', 'sound-speech-full', 'Next door: {verbatim:content}', ['wait'], 'You hear: ""Forty a ream," says Vey."', 'Next door: "Forty a ream," says Vey.'],
    ['what a container holds when it is opened', 'looking-container-contents', 'Inside: {items}.', ['open drawer'], 'In the drawer you see a letter.', 'Inside: a letter.'],
    ['a thing picked up first', 'implicit-take', '(getting {the item})', ['wear cap'], '(first taking the cap)', '(getting the cap)'],
    ['an undo', 'undo-completed', 'Unsaid.', ['wait', 'undo'], 'Previous turn undone.', 'Unsaid.'],
    ['an undo with nothing to undo', 'undo-failed', 'There is no going back.', ['undo'], 'Nothing to undo.', 'There is no going back.'],
  ])('%s', async (_what, alias, override, commands, own, replaced) => {
    const before = await play(await boot(), commands);
    expect(before).toContain(own);
    expect(before).not.toContain(replaced);
    const after = await play(await boot({ [alias]: override }), commands);
    expect(after).toContain(replaced);
    expect(after).not.toContain(own);
  });

  it('a save', async () => {
    const saved = async (overrides?: Record<string, string>) => {
      const booted = await boot(overrides);
      const saves: unknown[] = [];
      booted.engine.registerSaveRestoreHooks({ onSaveRequested: async (data) => { saves.push(data); } });
      const text = await play(booted, ['save']);
      expect(saves).toHaveLength(1);
      return text;
    };
    expect(await saved()).toContain('Saved.');
    const kept = await saved({ 'save-completed': 'Kept.' });
    expect(kept).toContain('Kept.');
    expect(kept).not.toContain('Saved.');
  });

  it('a save that fails', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => undefined);
    const failed = async (overrides?: Record<string, string>) => {
      const booted = await boot(overrides);
      booted.engine.registerSaveRestoreHooks({ onSaveRequested: async () => { throw new Error('disk full'); } });
      return play(booted, ['save']);
    };
    expect(await failed()).toContain('Save failed.');
    const replaced = await failed({ 'save-failed': 'Nothing was kept.' });
    expect(replaced).toContain('Nothing was kept.');
    expect(replaced).not.toContain('Save failed.');
  });

  it('the two replies to a restore', async () => {
    // RESTORE is refused until the host lists a save, so the engine's two
    // outcomes go to the story's own pipeline.
    const read = async (overrides?: Record<string, string>) =>
      (await boot(overrides)).engine.getTextService()!.processTurn(
        ['platform.restore_completed', 'platform.restore_failed'].map((type) => ({ id: type, type, timestamp: 1, entities: {}, data: undefined, payload: {} })),
      ).map(lineOf);
    expect(await read()).toEqual(['Restored.', 'Restore failed.']);
    expect(await read({ 'restore-completed': 'Back again.', 'restore-failed': 'Still here.' })).toEqual(['Back again.', 'Still here.']);
  });

  it('both prompts, with the space the player types after', async () => {
    const prompts = async (overrides?: Record<string, string>) => {
      const booted = await boot(overrides);
      const seen: string[] = [];
      booted.engine.on('text:output', (blocks) => seen.push(...blocks.filter((b) => b.key === 'prompt').map(lineOf)));
      await play(booted, ['wait', 'touch bell']);
      return seen;
    };
    expect(await prompts()).toEqual(['> ', '[The story has ended. RESTART, RESTORE or UNDO] ']);
    expect(await prompts({ prompt: 'What now?', 'prompt-ended': 'It is over.' })).toEqual(['What now? ', 'It is over. ']);
  });

  it('the banner\'s version line and byline', async () => {
    const banner = async (overrides?: Record<string, string>, buildDate?: string) => {
      const booted = await boot(overrides, buildDate);
      const seen: ITextBlock[] = [];
      booted.engine.on('text:output', (blocks) => seen.push(...blocks));
      await booted.engine.runOpening();
      return ['story-version', 'author-list'].map((name) => seen.filter((b) => b.className === name).map(lineOf));
    };
    expect(await banner()).toEqual([['Story v0.0.1'], ['By Test Story']]);
    expect(await banner({ 'banner-story-version': 'Edition {verbatim:version}', 'banner-author': 'Set by {verbatim:author}' }))
      .toEqual([['Edition 0.0.1'], ['Set by Test Story']]);

    const built = '2026-04-11T12:00:00Z';
    expect((await banner({}, built))[0]).toEqual(['Story v0.0.1 (built 2026-04-11)']);
    expect((await banner({ 'banner-story-version-built': 'Edition {verbatim:version}, made {verbatim:buildDate}' }, built))[0])
      .toEqual(['Edition 0.0.1, made 2026-04-11']);
  });

  it('a message of the package that a character says, where it is said and heard from another room', async () => {
    // No Chord statement has a character speak a line of the package, so the
    // two events a TypeScript story would raise go to the story's own pipeline.
    const speaker = { kind: 'noun', name: 'guard', number: 'singular', articleType: 'definite' };
    const said = { id: 'said', type: 'character.line.spoken', timestamp: 1, entities: {}, data: { messageId: 'npc.guard.blocks', params: { speaker } } };
    const heard = {
      id: 'heard', type: 'sound.audibility.heard', timestamp: 1, entities: {},
      data: {
        sourceRoomId: 'paper-store', targetRoomId: 'press-room', sourceEntityId: 'vey', kind: 'speech', volumeTier: 'normal',
        audibilityTier: 'full', content: { messageId: 'npc.guard.blocks', params: { speaker } }, timestamp: 1,
      },
    };
    const read = async (overrides?: Record<string, string>) =>
      (await boot(overrides)).engine.getTextService()!.processTurn([said, heard] as ISemanticEvent[]).map(lineOf);

    expect(await read()).toEqual(['The guard blocks your way!', 'You hear: "The guard blocks your way!"']);
    expect(await read({ 'npc-guard-blocks': '{capitalize the speaker} will not move.' }))
      .toEqual(['The guard will not move.', 'You hear: "The guard will not move."']);
  });
});

/** Each file that asks for a player's text without the override, how often, and why it may. */
const MAY_ASK: Readonly<Record<string, readonly [count: number, reason: string]>> = {
  'engine/src/prose-pipeline/phrase-render.ts': [2, 'the function that applies an override, and its own fallback when there is no world'],
  'engine/src/prose-pipeline/handlers/audibility.ts': [2, 'no world, in unit tests'],
  'engine/src/prose-pipeline/handlers/domain-message.ts': [1, 'no world, in unit tests'],
  'engine/src/prose-pipeline/handlers/generic.ts': [3, 'no world, in unit tests'],
  'engine/src/prose-pipeline/handlers/platform.ts': [1, 'no world, in unit tests'],
  'engine/src/prose-pipeline/handlers/banner.ts': [1, 'the story\'s closing lines, by an id the package does not register'],
  'engine/src/prose-pipeline/handlers/description-id.ts': [1, 'a thing\'s own description, by the story\'s id'],
  'engine/src/prose-pipeline/handlers/examined.ts': [1, 'a thing\'s own description, by the story\'s id'],
  'engine/src/prose-pipeline/handlers/room.ts': [2, 'a room\'s own name and description, by the story\'s id'],
};

/** How often a source file asks the language package for a text by its id. */
const asks = (source: string): number =>
  (source.replace(/\/\*[\s\S]*?\*\//g, '').replace(/(^|\s)\/\/.*$/gm, '$1').match(/\.(?:getMessage|renderMessage)\b!?(?:\?\.)?\(/g) ?? []).length;

describeWithStories('no other place prints a message without looking for the override', () => {
  const PACKAGES = resolve(TEST_STORIES!, '../packages');
  const filesUnder = (dir: string): string[] =>
    readdirSync(dir, { withFileTypes: true }).flatMap((entry) =>
      entry.isDirectory() ? filesUnder(join(dir, entry.name)) : /(?<!\.test|\.d)\.ts$/.test(entry.name) ? [join(dir, entry.name)] : []);

  it('is so in the engine and the sharpee tool', () => {
    const found = ['engine/src', 'devkit/src']
      .flatMap((dir) => filesUnder(join(PACKAGES, dir)))
      .map((file) => [relative(PACKAGES, file).split(sep).join('/'), asks(readFileSync(file, 'utf8'))] as const)
      .filter(([, count]) => count > 0);
    expect(Object.fromEntries(found)).toEqual(Object.fromEntries(Object.entries(MAY_ASK).map(([file, [count]]) => [file, count])));
  });

  it('counts every way of asking, and no mention in a comment', () => {
    expect(asks('const a = provider.getMessage(id, {});\nlp.renderMessage!(id, p, ctx);\nlp?.getMessage?.(id);')).toBe(3);
    expect(asks('/** calls provider.getMessage(id) */\n// lp.renderMessage(id)\nlp.getTemplate(id);')).toBe(0);
  });
});
