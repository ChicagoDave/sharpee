/**
 * message-alias-map.test.ts — ADR-255 D5 completeness pinning, widened by
 * ADR-422 D7 (AC-12). The override alias catalog must be a TOTAL BIJECTION with
 * the messages lang-en-us registers: every one has exactly one alias, and every
 * alias maps to a real id. The messages that never print have no alias, and are
 * listed here by id (R-3); a new message without an alias fails the build.
 * Also pins the chord names-side set (MESSAGE_OVERRIDE_ALIASES) equal to the
 * loader map's keys (Interface Contract 3: the two sides never drift).
 */
import { describe, expect, it } from 'vitest';
import { MESSAGE_OVERRIDE_ALIASES } from '@sharpee/chord';
import { EnglishLanguageProvider } from '@sharpee/lang-en-us';
import { MESSAGE_ALIAS_TO_ACTION_ID, aliasToActionMessageId } from '../src/message-alias-map';

/**
 * The messages no code was found to print (ADR-422 D7, David's ruling of
 * 2026-12-26 on R-3). One that starts to print leaves this list and gets a name.
 */
const NEVER_PRINTED: readonly string[] = [
  'parser.error.noInput',
  'parser.error.unknownVerb',
  'parser.error.unknownVerb.noVerb',
  'parser.error.entityNotFound',
  'parser.error.entityNotFound.noNoun',
  'parser.error.notUnderstood',
  'core.ambiguous_reference',
  'game.started.banner',
  'character.conversation.response.deflect',
  'character.conversation.response.refuse',
  'character.conversation.response.confabulate',
  'character.conversation.response.omit',
  'character.conversation.cognitive.fragmented',
  'character.conversation.cognitive.drifting',
  'character.conversation.cognitive.detached',
  'character.conversation.between.eager.1',
  'character.conversation.between.eager.3',
  'character.conversation.between.reluctant.1',
  'character.conversation.between.hostile.1',
  'character.conversation.between.confessing.1',
  'character.conversation.between.confessing.3',
  'character.conversation.between.neutral.3',
  'character.conversation.attention.yields',
  'character.conversation.attention.protests',
  'character.conversation.attention.blocks',
  'character.conversation.ends',
  'character.conversation.initiates',
  'character.propagation.eavesdropped',
  'character.influence.witnessed.default',
  'character.influence.resisted.default',
  'character.influence.pc.focus_clouded',
  'character.influence.pc.action_intercepted',
  'character.influence.effect.expired',
  'character.influence.effect.departed',
];

/** What is wrong between a package's messages and the names: the ids with no name, and the names with no message. */
function faults(registered: Iterable<string>): { unnamed: string[]; stale: string[] } {
  const live = new Set(registered);
  const named = new Set(Object.values(MESSAGE_ALIAS_TO_ACTION_ID));
  return {
    unnamed: [...live].filter((id) => !named.has(id) && !NEVER_PRINTED.includes(id)),
    stale: [...named].filter((id) => !live.has(id)),
  };
}

describe('every message lang-en-us registers has exactly one alias (ADR-255 D5, ADR-422 D7)', () => {
  const liveIds = [...new EnglishLanguageProvider().getAllMessages().keys()];
  const mapIds = Object.values(MESSAGE_ALIAS_TO_ACTION_ID);

  it('names every message but the ones that never print, and no message that is not there', () => {
    expect(liveIds.length).toBeGreaterThan(1000);
    expect(faults(liveIds)).toEqual({ unnamed: [], stale: [] });
  });

  it('is told of a message added without a name, and of one taken away', () => {
    expect(faults([...liveIds, 'npc.waves']).unnamed).toEqual(['npc.waves']);
    expect(faults(liveIds.filter((id) => id !== 'platform.save_completed')).stale).toEqual(['platform.save_completed']);
  });

  it('gives no name to a message that never prints, and lists none that is gone', () => {
    expect(NEVER_PRINTED.filter((id) => mapIds.includes(id))).toEqual([]);
    expect(NEVER_PRINTED.filter((id) => !liveIds.includes(id))).toEqual([]);
  });

  it('the mapping is injective — no two aliases share a platform id', () => {
    expect(new Set(mapIds).size).toBe(mapIds.length);
  });
});

describe('ADR-255 Interface Contract 3 — the chord names side equals the loader map keys', () => {
  it('MESSAGE_OVERRIDE_ALIASES (chord) === keys of MESSAGE_ALIAS_TO_ACTION_ID (loader)', () => {
    expect([...MESSAGE_OVERRIDE_ALIASES].sort()).toEqual(Object.keys(MESSAGE_ALIAS_TO_ACTION_ID).sort());
  });

  it('no alias contains a dot (ADR-254 — single kebab token)', () => {
    expect(Object.keys(MESSAGE_ALIAS_TO_ACTION_ID).filter((a) => a.includes('.'))).toEqual([]);
  });
});

describe('aliasToActionMessageId', () => {
  it('resolves a known alias to its dotted platform id', () => {
    expect(aliasToActionMessageId('taking-fixed-in-place')).toBe('if.action.taking.fixed_in_place');
    expect(aliasToActionMessageId('sound-taking-presence-only')).toBe('sound.heard.if.action.taking.presence-only');
  });
  it('returns undefined for an unknown alias', () => {
    expect(aliasToActionMessageId('not-a-real-alias')).toBeUndefined();
  });
});
