/**
 * adr-423-failed-action.test.ts — a parse error names the action that came
 * closest, and says whether the input named nothing that action
 * asks for (ADR-423 change 9). The engine reads both to find an action's own
 * line for the failure.
 *
 * Public interface: none — a test module. Owner context: `@sharpee/parser-en-us`.
 */
import { describe, expect, it } from 'vitest';
import { ActorTrait, ContainerTrait, EntityType, WorldModel } from '@sharpee/world-model';
import { EnglishLanguageProvider } from '@sharpee/lang-en-us';
import { EnglishParser } from '../src/english-parser';

function failureOf(input: string) {
  const provider = new EnglishLanguageProvider();
  const parser = new EnglishParser(provider);
  const world = new WorldModel();
  world.setLanguageWords(provider.getLanguageWords());
  const room = world.createEntity('Hall', EntityType.ROOM);
  const player = world.createEntity('you', EntityType.ACTOR);
  player.add(new ActorTrait({ isPlayable: true }));
  player.add(new ContainerTrait());
  world.moveEntity(player.id, room.id);
  world.setPlayer(player.id);
  const coin = world.createEntity('coin', EntityType.ITEM);
  world.moveEntity(coin.id, player.id);
  parser.setWorldContext(world, player.id, room.id);
  const result = parser.parse(input);
  if (result.success) throw new Error(`\`${input}\` parsed`);
  const { code, action, nothingNamed } = result.error;
  return { code, action, nothingNamed };
}

describe('the action a parse failure names', () => {
  it('a verb with its first thing left out: the action, and nothing named', () => {
    expect(failureOf('drop')).toEqual({ code: 'MISSING_OBJECT', action: 'if.action.dropping', nothingNamed: true });
  });

  it('a second thing left out: the action, and no word of nothing named', () => {
    expect(failureOf('put coin in')).toEqual({ code: 'MISSING_INDIRECT', action: 'if.action.inserting', nothingNamed: undefined });
  });

  it('a word that is no verb: no action', () => {
    expect(failureOf('xyzzy')).toEqual({ code: 'UNKNOWN_VERB', action: undefined, nothingNamed: undefined });
  });
});
