/**
 * contract-recording.test.ts: the English package's contract held to the
 * platform (ADR-422 D11, AC-29). A contract can promise a variable that no
 * action gives, and the author who uses it then prints nothing. So every test
 * story is played on the real engine, and a message printed without a variable
 * its contract states fails.
 *
 * REAL-PATH: the stories through the real compiler, loader, engine and English
 * package. Each line of a story's test tree is played from its opening. A
 * story with no tree is played with one command for each common kind of reply.
 *
 * The test stories print few of the package's messages. Dungeo's chain and the
 * stdlib and story-loader suites are recorded by
 * `scripts/__tests__/contract-recording.test.ts`, which needs the CLI bundle.
 * The lists are written to `logs/contract-recording-stories.txt`.
 */
import { existsSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import type { MessageVariable } from '@sharpee/if-domain';
import { EnglishLanguageProvider } from '@sharpee/lang-en-us';
import { WorldModel } from '@sharpee/world-model';
import { MESSAGE_ALIAS_TO_ACTION_ID } from '../src/message-alias-map';
import { bootTurns } from './helpers/boot-turns';
import { judge, notePrint, recordPrints, reportOf, type Recording } from './helpers/contract-recorder';

const TEST_STORIES = process.env.SHARPEE_TEST_STORIES;
const describeWithStories = TEST_STORIES ? describe : describe.skip;

const COMMANDS = ['look', 'inventory', 'examine me', 'take all', 'inventory', 'drop all', 'frobnicate', 'take', 'take xyzzy', 'open door',
  'north', 'south', 'east', 'west', 'wait', 'listen', 'smell', 'score', 'version', 'undo', 'take it'];

/** One file of a test tree: a run of cards, and the file it follows (ADR-355 D4). */
interface Segment {
  id: string;
  parent?: string;
  cards: { command?: string }[];
}

/** The commands of each line of a story's tree, from its opening to its last card. */
function linesOf(treeFolder: string): string[][] {
  const segments = readdirSync(treeFolder)
    .filter((file) => file.endsWith('.json') && file !== 'manifest.json')
    .map((file) => JSON.parse(readFileSync(join(treeFolder, file), 'utf8')) as Segment);
  const upTo = (segment: Segment): string[] => {
    const parent = segments.find((other) => other.id === segment.parent);
    const own = segment.cards.flatMap((card) => (card.command === undefined ? [] : [card.command]));
    return [...(parent ? upTo(parent) : []), ...own];
  };
  return segments.filter((segment) => !segments.some((other) => other.parent === segment.id)).map(upTo);
}

const provider = new EnglishLanguageProvider();
const registered = new Set(provider.getAllMessages().keys());
const contractOf = (id: string): readonly MessageVariable[] => provider.getMessageVariables(id);

describeWithStories('the contract, held to what the engine gives while the test stories play (AC-29)', () => {
  const recording: Recording = {};
  const prints = (): number => Object.values(recording).reduce((sum, { count }) => sum + count, 0);
  let restore: () => void;
  beforeAll(() => {
    restore = recordPrints(EnglishLanguageProvider.prototype, WorldModel.prototype, registered, recording);
  });
  afterAll(() => restore());

  const stories = readdirSync(TEST_STORIES!).filter((name) => existsSync(join(TEST_STORIES!, name, `${name}.story`)));

  it('has stories to play', () => expect(stories.length).toBeGreaterThanOrEqual(11));

  it.each(stories)('plays %s', async (name) => {
    const folder = join(TEST_STORIES!, name);
    const tree = join(folder, `${name}.tests`);
    const before = prints();
    for (const commands of existsSync(tree) ? linesOf(tree) : [COMMANDS]) {
      const { engine } = await bootTurns(readFileSync(join(folder, `${name}.story`), 'utf8'), 42, (path) => {
        const file = join(folder, path);
        return existsSync(file) ? readFileSync(file, 'utf8') : null;
      });
      await engine.runOpening();
      for (const command of commands) await engine.executeTurn(command);
    }
    expect(prints()).toBeGreaterThan(before);
  });

  it('no message is printed without a variable its contract states', () => {
    const verdict = judge(recording, registered, contractOf);
    const report = resolve(TEST_STORIES!, '../logs/contract-recording-stories.txt');
    mkdirSync(dirname(report), { recursive: true });
    writeFileSync(report, reportOf(verdict));
    expect(verdict.broken).toEqual([]);
    // Every message is on one list or the other: none is passed over.
    expect(verdict.printed.length + verdict.neverPrinted.length).toBe(registered.size);
    expect(verdict.printed).toContain('if.action.taking.taken');
  });

  it('a message that prints has a name', () => {
    const named = new Set(Object.values(MESSAGE_ALIAS_TO_ACTION_ID));
    expect(judge(recording, registered, contractOf).printed.filter((id) => !named.has(id))).toEqual([]);
  });

  it('fails when a contract states a variable the engine does not give, and names the message', () => {
    const promised = (id: string): readonly MessageVariable[] =>
      id === 'if.action.taking.taken' ? [...contractOf(id), { name: 'giver', kind: 'noun', required: false }] : contractOf(id);
    const { broken } = judge(recording, registered, promised);
    expect(broken).toEqual([expect.stringMatching(/^if\.action\.taking\.taken: \{giver\} was given in 0 of \d+ prints$/)]);
  });
});

describe('the recorder and its verdict', () => {
  const variable = (name: string, kind: MessageVariable['kind'] = 'noun'): MessageVariable => ({ name, kind, required: false });

  it('reports a variable missing from one print of many, a value the contract does not state, and a message never printed', () => {
    const recording: Recording = {};
    notePrint(recording, 'a', ['item', 'extra'], 2);
    notePrint(recording, 'a', []);
    expect(judge(recording, ['a', 'b'], () => [variable('item')])).toEqual({
      broken: ['a: {item} was given in 2 of 3 prints'],
      unstated: { a: ['extra'] },
      printed: ['a'],
      neverPrinted: ['b'],
    });
  });

  it('does not ask for a slot', () => {
    const recording: Recording = {};
    notePrint(recording, 'a', []);
    expect(judge(recording, ['a'], () => [variable('detail', 'slot')]).broken).toEqual([]);
  });

  it('a value that is there and holds nothing was not given, and an override is recorded under its message', () => {
    const recording: Recording = {};
    const lang = { renderMessage: () => [], renderTemplate: () => [] };
    const world = { evaluate: (key: string): unknown => (key.endsWith('.a') ? { template: '{text}', params: { text: 'mine' } } : undefined) };
    const restore = recordPrints(lang, world, new Set(['a', 'b']), recording);
    const [render, template] = [lang.renderMessage, lang.renderTemplate] as unknown as ((id: string, params: Record<string, unknown>) => void)[];

    world.evaluate('phrasebook.template.b');
    render('b', { item: undefined, target: null, count: 0, __actor__: {} });
    render('of-the-story', { item: 1 });
    world.evaluate('phrasebook.template.a');
    template('{text}', { item: 1, text: 'mine' });
    restore();
    (lang.renderMessage as unknown as typeof render)('b', { item: 1 });

    expect(recording).toEqual({ b: { count: 1, given: { count: 1 } }, a: { count: 1, given: { item: 1 } } });
  });
});
