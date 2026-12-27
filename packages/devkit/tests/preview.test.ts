/**
 * preview.test.ts — `sharpee preview` (ADR-422 D3, D10), on the real English
 * package, the real compiler and the real engine.
 *
 * AC-4: a preview is what the engine prints for the message, given the same
 * values. AC-32: a broken or doubtful text gets the compiler's own reason.
 * The command itself is run as a process, through dist/cli.js.
 */
import { spawn } from 'node:child_process';
import { once } from 'node:events';
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { createInterface } from 'node:readline';
import { fileURLToPath } from 'node:url';
import { describe, expect, it } from 'vitest';
import type { PreviewResponse } from '@sharpee/ide-protocol';
import type * as Pipeline from '../../engine/dist/prose-pipeline/index.js';
import type * as Preview from '../../lang-en-us/dist/message-preview.js';
import { englishMessages } from '../src/commands/messages.js';
import { createPreviewer } from '../src/commands/preview.js';

const require = createRequire(import.meta.url);
const inside = (name: string, file: string) => join(dirname(require.resolve(name)), file);
const { createProsePipeline } = require(inside('@sharpee/engine', 'prose-pipeline/index.js')) as typeof Pipeline;
const { plainLines, sampleValues } = require(inside('@sharpee/lang-en-us', 'message-preview.js')) as typeof Preview;
const { ActorTrait, WorldModel } = require('@sharpee/world-model') as typeof import('@sharpee/world-model');
const { EnglishLanguageProvider } = require('@sharpee/lang-en-us') as typeof import('@sharpee/lang-en-us');
const { compile } = require('@sharpee/chord') as typeof import('@sharpee/chord');

const english = englishMessages();
const answer = createPreviewer(english);
const ask = (messageId: string, template: string, voice = 'you') => answer(JSON.stringify({ id: 1, op: 'preview', messageId, template, voice }));

describe('a preview is what the engine prints (AC-4)', () => {
  const provider = new EnglishLanguageProvider();
  const world = new WorldModel();
  const room = world.createEntity('Hall', 'room');
  const player = world.createEntity('yourself', 'actor');
  const thief = world.createEntity('thief', 'actor');
  for (const actor of [player, thief]) {
    actor.add(new ActorTrait({ isPlayable: true }));
    world.moveEntity(actor.id, room.id);
  }
  world.setPlayer(player.id);
  const pipeline = createProsePipeline(provider, world);

  /** What the engine prints for a message of this package, given the samples. */
  function printed(id: string, voice: string): string {
    provider.setNarrativeSettings({ perspective: voice === 'i' ? '1st' : '2nd' });
    const { params, slots } = sampleValues(english.language.getMessageVariables(id));
    return plainLines(pipeline.processTurn([{
      id: 'e1', type: 'test.printed', timestamp: 0,
      entities: { actor: voice === 'other' ? thief.id : player.id },
      data: { messageId: id, params: { ...params, __slots__: Object.fromEntries([...slots].map(([slot, text]) => [slot, [text]])) } },
    }]));
  }

  it.each(['you', 'i', 'other'])('for every message that can print, in the voice "%s"', (voice) => {
    const different: string[] = [];
    let compared = 0;
    for (const [id, template] of english.language.getAllMessages()) {
      if (english.language.describeMessage(id).neverPrints) continue;
      compared += 1;
      const preview = ask(id, template, voice);
      const engine = printed(id, voice);
      if (!('text' in preview) || preview.text !== engine) different.push(`${id}: ${JSON.stringify(preview)} and not ${JSON.stringify(engine)}`);
    }
    expect(compared).toBeGreaterThan(700);
    expect(different).toEqual([]);
  });
});

describe('a text gets the compiler\'s own reason (AC-32)', () => {
  const HEADER = 'story\n  title: T\n  authors:\n    N\n  id: t\n  story-version: 0.0.1\n\ncreate Alex\n  a person\n  playable\n\nbefore the game starts\n  change the player to Alex\nend before\n\ncreate the Hall\n  a room\n\n  A hall.\n\n';
  /** The compiler's errors and warnings for the text written as an override. */
  const compiled = (alias: string, text: string) => {
    const { diagnostics } = compile(`${HEADER}override message ${alias}\n  ${text}\nend override\n`);
    const of = (severity: string) => diagnostics.filter((d) => d.severity === severity).map((d) => d.message);
    return { errors: of('error'), warnings: of('warning') };
  };

  it.each([
    ['an unknown variable with an article', 'taking-taken', 'Got {the itme}.'],
    ['an unknown variable after a verb', 'taking-taken', 'It {verb:is itme} yours.'],
    ['an unknown variable as typed', 'taking-taken', 'Got {verbatim:itme}.'],
    ['an unknown slot', 'taking-taken', 'Got it.{slot:detial}'],
    ['a word that is never a verb', 'taking-taken', 'The {door}.'],
    ['a wrong case', 'taking-taken', '{Item} is yours.'],
    ['a wrong kind', 'taking-taken', 'Got {number:item}.'],
    ['words written as a thing', 'scoring-promotion', 'You are now a {rank}.'],
    ['a form nothing reads', 'taking-taken', 'Got {zork:item}.'],
    ['a required variable left out', 'scoring-promotion', 'You have risen.'],
    ['two breaks at once', 'scoring-promotion', 'You have {the itme}.'],
  ])('%s', (_what, alias, text) => {
    const { errors } = compiled(alias, text);
    expect(errors.length).toBeGreaterThan(0);
    expect(ask(english.names[alias], text)).toEqual({ id: 1, op: 'preview', problem: errors.join('\n') });
  });

  it.each([
    ['a word that is no variable and no verb of the package', 'Got {itme}.'],
    ['an unclosed brace', 'Got it {the.'],
  ])('%s is shown, with the warning', (_what, text) => {
    const { errors, warnings } = compiled('taking-taken', text);
    expect(errors).toEqual([]);
    expect(warnings.length).toBe(1);
    expect(ask('if.action.taking.taken', text)).toMatchObject({ warnings });
    expect(ask('if.action.taking.taken', text)).toHaveProperty('text');
  });
});

describe('the lines it answers', () => {
  it('shows a `{br}` as a line break', () => {
    expect(ask('if.action.taking.taken', 'Got it. {br} Good.')).toEqual({ id: 1, op: 'preview', text: 'Got it.\nGood.', warnings: [] });
  });

  it('answers a line it cannot read with an error, and the line\'s id when it has one', () => {
    expect(answer('not json')).toMatchObject({ id: -1, error: expect.any(String) });
    expect(answer('null')).toMatchObject({ id: -1, error: expect.any(String) });
    expect(answer('{"id":9,"op":"zork"}')).toMatchObject({ id: 9, error: expect.any(String) });
    expect(ask('if.action.taking.zork', 'x')).toEqual({ id: 1, error: 'the en-US pack has no message "if.action.taking.zork"' });
  });

  it('stays running between lines, and ends when its input does', async () => {
    const child = spawn(process.execPath, [fileURLToPath(new URL('../dist/cli.js', import.meta.url)), 'preview'], { stdio: ['pipe', 'pipe', 'inherit'] });
    const closed = once(child, 'close');
    const lines = createInterface({ input: child.stdout })[Symbol.asyncIterator]();
    const say = async (line: string): Promise<PreviewResponse> => {
      child.stdin.write(line + '\n');
      return JSON.parse((await lines.next()).value as string) as PreviewResponse;
    };
    const request = (id: number, template: string) => JSON.stringify({ id, op: 'preview', messageId: 'if.action.taking.taken', template, voice: 'i' });
    expect(await say(request(1, '{You} {take} {the item}.'))).toEqual({ id: 1, op: 'preview', text: 'I take the brass lamp.', warnings: [] });
    expect(await say('{')).toMatchObject({ id: -1 });
    expect(await say(request(3, 'Mine.'))).toEqual({ id: 3, op: 'preview', text: 'Mine.', warnings: [] });
    child.stdin.end();
    expect(await closed).toEqual([0, null]);
  });
});
