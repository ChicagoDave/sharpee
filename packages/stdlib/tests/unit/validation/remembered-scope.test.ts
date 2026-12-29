/**
 * remembered-scope.test.ts: a slot that asks only to be remembered, through
 * the real resolver and validator (ADR-418 D3, Acceptance 2).
 */
import { beforeEach, describe, expect, test } from 'vitest';
import type { LanguageProvider } from '@sharpee/if-domain';
import {
  ActorTrait, CharacterModelTrait, EntityType, IdentityTrait, MemoryBehavior, RoomTrait, WorldModel,
  type IFEntity, type IParsedCommand,
} from '@sharpee/world-model';
import { IFActions } from '../../../src/actions/constants';
import type { Action } from '../../../src/actions/enhanced-types';
import { takingAction } from '../../../src/actions/standard/taking';
import { createCommand, createRealTestContext } from '../../test-utils';
import { StandardActionRegistry } from '../../../src/actions/registry';
import { StandardScopeResolver } from '../../../src/scope/scope-resolver';
import { ScopeLevel } from '../../../src/scope/types';
import { CommandValidator } from '../../../src/validation/command-validator';

const FETCHING = 'test.action.fetching';
const language = {
  languageCode: 'en-US', getMessage: (id: string) => id, hasMessage: () => true,
  getActionPatterns: () => ['fetch'], getActionHelp: () => undefined, getSupportedActions: () => [FETCHING],
} as unknown as LanguageProvider;

let world: WorldModel;
let player: IFEntity;
let [yard, cellar, attic]: IFEntity[] = [];
let [key, rope]: IFEntity[] = [];

function make(name: string, type: string, place?: IFEntity): IFEntity {
  const entity = world.createEntity(name, type);
  entity.add(new IdentityTrait({ name }));
  if (place) world.moveEntity(entity.id, place.id);
  return entity;
}
const sees = (entity: IFEntity) => MemoryBehavior.perceive(player, { kind: 'entity', id: entity.id }, ['seen'], cellar.id, world);
const scopeOf = (entity: IFEntity) => new StandardScopeResolver(world).getScope(player, entity);

/** What `fetch <words>` finds, for a slot that asks for a level. */
function fetch(words: string, level: ScopeLevel): string {
  const registry = new StandardActionRegistry();
  registry.setLanguageProvider(language);
  registry.register({
    id: FETCHING, group: 'test', requiredMessages: [], metadata: { requiresDirectObject: true, requiresIndirectObject: false, directObjectScope: level },
    validate: () => ({ valid: true }), execute: () => undefined, report: () => [],
  } as unknown as Action);
  const parts = words.split(' ');
  const result = new CommandValidator(world, registry, new StandardScopeResolver(world)).validate({
    rawInput: `fetch ${words}`, tokens: [], pattern: 'VERB_NOUN', action: FETCHING,
    structure: {
      verb: { tokens: [0], text: 'fetch', head: 'fetch' },
      directObject: { tokens: parts.map((_, i) => i + 1), text: words, head: parts.at(-1)!, modifiers: parts.slice(0, -1), articles: [], determiners: [] },
    },
  } as unknown as IParsedCommand);
  return result.success ? result.value.directObject!.entity!.name : result.error.code;
}

beforeEach(() => {
  world = new WorldModel();
  world.setLanguageWords({ selfWords: ['me'], nameStopwords: ['the'] });
  [yard, cellar, attic] = ['yard', 'cellar', 'attic'].map((name) => {
    const room = make(name, EntityType.ROOM);
    room.add(new RoomTrait());
    return room;
  });
  player = make('Ann', EntityType.ACTOR, yard);
  player.add(new ActorTrait({ isPlayable: true }));
  world.setPlayer(player.id);
  [key, rope] = ['brass key', 'rope'].map((name) => make(name, EntityType.ITEM, cellar));
});

describe('how close a remembered thing is', () => {
  test('is one step above unknown while it is out of sight, and what it was when it is perceived', () => {
    sees(key);
    expect(scopeOf(key)).toBe(ScopeLevel.REMEMBERED);
    expect(scopeOf(rope)).toBe(ScopeLevel.UNAWARE);
    world.moveEntity(player.id, cellar.id);
    expect(scopeOf(key)).toBe(ScopeLevel.REACHABLE);
  });

  test('is unknown once the memory is blocked or erased, or the thing is hidden', () => {
    const subject = { kind: 'entity', id: key.id } as const;
    sees(key);
    MemoryBehavior.block(player, { subject }, world);
    expect(scopeOf(key)).toBe(ScopeLevel.UNAWARE);
    MemoryBehavior.unblock(player, { subject }, world);
    expect(scopeOf(key)).toBe(ScopeLevel.REMEMBERED);
    key.get(IdentityTrait)!.concealed = true;
    expect(scopeOf(key)).toBe(ScopeLevel.UNAWARE);
    key.get(IdentityTrait)!.concealed = false;
    MemoryBehavior.erase(player, { subject }, world);
    expect(scopeOf(key)).toBe(ScopeLevel.UNAWARE);
  });

  test('is unknown once the memory has faded, and known again when their memory improves', () => {
    player.add(new CharacterModelTrait());
    MemoryBehavior.setQuality(player, 'fading');
    MemoryBehavior.setLength(player, 'fading', 2);
    sees(key);
    MemoryBehavior.finishTurn(2, world);
    expect(scopeOf(key)).toBe(ScopeLevel.REMEMBERED);
    MemoryBehavior.finishTurn(3, world);
    expect(scopeOf(key)).toBe(ScopeLevel.UNAWARE);
    MemoryBehavior.setQuality(player, 'lasting');
    expect(scopeOf(key)).toBe(ScopeLevel.REMEMBERED);
  });

  test('is refused by an action in the words for a thing not known', () => {
    sees(key);
    const context = createRealTestContext(takingAction, world, createCommand(IFActions.TAKING, { entity: key }));
    for (const entity of [key, rope]) expect(context.requireScope(entity, ScopeLevel.VISIBLE)).toMatchObject({ ok: false, error: { error: 'scope.not_known' } });
  });

  test('orders the levels, with the new one under heard and smelled', () => {
    const { UNAWARE, REMEMBERED, AWARE, VISIBLE, REACHABLE, CARRIED } = ScopeLevel;
    const levels = [UNAWARE, REMEMBERED, AWARE, VISIBLE, REACHABLE, CARRIED];
    expect([...levels].sort((a, b) => a - b)).toEqual(levels);
    expect(new Set(levels).size).toBe(6);
  });
});

describe('a slot that asks only to be remembered', () => {
  test('finds a thing in another room, and one in this room, and none never perceived', () => {
    sees(key);
    make('lamp', EntityType.ITEM, yard);
    expect(fetch('brass key', ScopeLevel.REMEMBERED)).toBe('brass key');
    expect(fetch('lamp', ScopeLevel.REMEMBERED)).toBe('lamp');
    expect(fetch('rope', ScopeLevel.REMEMBERED)).toBe('ENTITY_NOT_FOUND');
  });

  test('finds a remembered place and the one the player is in, and no other place', () => {
    sees(cellar);
    expect(fetch('cellar', ScopeLevel.REMEMBERED)).toBe('cellar');
    expect(fetch('yard', ScopeLevel.REMEMBERED)).toBe('yard');
    expect(fetch('attic', ScopeLevel.REMEMBERED)).toBe('ENTITY_NOT_FOUND');
    expect(attic.name).toBe('attic');
  });

  test('is the only kind that does: any closer level refuses a remembered thing', () => {
    sees(key);
    sees(cellar);
    for (const level of [ScopeLevel.AWARE, ScopeLevel.VISIBLE, ScopeLevel.REACHABLE, ScopeLevel.CARRIED]) {
      expect(fetch('brass key', level), ScopeLevel[level]).toBe('ENTITY_NOT_FOUND');
      expect(fetch('cellar', level), ScopeLevel[level]).toBe('ENTITY_NOT_FOUND');
    }
  });
});
