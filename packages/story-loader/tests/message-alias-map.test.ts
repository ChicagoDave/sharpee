/**
 * message-alias-map.test.ts — ADR-255 D5 completeness pinning, widened by
 * ADR-422 D7 (AC-12). The override alias catalog must be a TOTAL BIJECTION with
 * the messages lang-en-us registers: every one has exactly one alias, and every
 * alias maps to a real id. Only a message the package says never prints may go
 * without one (R-3); any other new message without an alias fails the build.
 * Also pins the chord names-side set (MESSAGE_OVERRIDE_ALIASES) equal to the
 * loader map's keys (Interface Contract 3: the two sides never drift).
 */
import { describe, expect, it } from 'vitest';
import { MESSAGE_OVERRIDE_ALIASES } from '@sharpee/chord';
import { EnglishLanguageProvider } from '@sharpee/lang-en-us';
import { MESSAGE_ALIAS_TO_ACTION_ID, aliasToActionMessageId } from '../src/message-alias-map';

const language = new EnglishLanguageProvider();

/** What is wrong between a package's messages and the names: the ids that print and have no name, and the names with no message. */
function faults(registered: Iterable<string>, neverPrints = (id: string) => language.describeMessage(id).neverPrints === true): { unnamed: string[]; stale: string[] } {
  const live = new Set(registered);
  const named = new Set(Object.values(MESSAGE_ALIAS_TO_ACTION_ID));
  return {
    unnamed: [...live].filter((id) => !named.has(id) && !neverPrints(id)),
    stale: [...named].filter((id) => !live.has(id)),
  };
}

describe('every message lang-en-us registers has exactly one alias (ADR-255 D5, ADR-422 D7)', () => {
  const liveIds = [...language.getAllMessages().keys()];
  const mapIds = Object.values(MESSAGE_ALIAS_TO_ACTION_ID);

  it('names every message but the ones that never print, and no message that is not there', () => {
    expect(liveIds.length).toBeGreaterThan(750);
    expect(faults(liveIds)).toEqual({ unnamed: [], stale: [] });
  });

  it('is told of a message added without a name, and of one taken away', () => {
    expect(faults([...liveIds, 'npc.waves']).unnamed).toEqual(['npc.waves']);
    expect(faults(liveIds.filter((id) => id !== 'platform.save_completed')).stale).toEqual(['platform.save_completed']);
  });

  it('is told of a message with no name that starts to print', () => {
    const waves = [...liveIds, 'npc.waves'];
    expect(faults(waves, (id) => id === 'npc.waves').unnamed).toEqual([]);
    expect(faults(waves, () => false).unnamed).toEqual(['npc.waves']);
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
