/**
 * Guard tests for the message wire contracts (ADR-422 D10, D11): the catalog's
 * schema gate and entry shape, the preview request, the override list, and the
 * overrides compose carries.
 */
import { describe, expect, it } from 'vitest';
import {
  COMPOSE_JSON_SCHEMA_VERSION, isComposeJsonPayload, isMessageCatalog, isOverrideList, isPreviewRequest,
  type ComposeOverride, type MessageCatalog, type OverrideList,
} from '../src/index.js';

const catalog: MessageCatalog = {
  schemaVersion: 2, locale: 'en-US', languageName: 'English', voices: [{ id: 'you', label: 'You' }],
  messages: [{ id: 'if.action.taking.taken', alias: 'taking-taken', group: 'Actions', section: 'Taking', template: 'Taken.', variables: [{ name: 'item', kind: 'noun', required: false }] }],
};
const problem = { code: 'unknown-variable', start: { line: 4, column: 14 }, end: { line: 4, column: 24 }, message: 'no' };
const report = { name: 'taking-taken', locale: 'en-US', file: 'a.story', line: 3, contract: 'broken' as const, breaks: [problem], warnings: [] };
const span = { line: 3, column: 1, endLine: 5, endColumn: 13 };
const override: ComposeOverride = { ...report, written: 'block', strategy: null, verbatim: false, conditional: false, texts: [{ text: 'x', span }], span };

describe('isMessageCatalog', () => {
  it('accepts version 2, with and without an entry\'s name', () => {
    expect(isMessageCatalog(catalog)).toBe(true);
    const { alias: _alias, ...nameless } = catalog.messages[0];
    expect(isMessageCatalog({ ...catalog, messages: [{ ...nameless, neverPrints: true }] })).toBe(true);
  });

  it('refuses version 1, and an entry with no contract', () => {
    expect(isMessageCatalog({ schemaVersion: 1, locale: 'en-us', messages: [{ id: 'a', alias: 'b', template: 'c' }] })).toBe(false);
    expect(isMessageCatalog({ ...catalog, schemaVersion: 1 })).toBe(false);
    expect(isMessageCatalog({ ...catalog, languageName: undefined })).toBe(false);
    expect(isMessageCatalog({ ...catalog, voices: ['you'] })).toBe(false);
    expect(isMessageCatalog({ ...catalog, messages: [{ ...catalog.messages[0], variables: undefined }] })).toBe(false);
  });
});

describe('isPreviewRequest', () => {
  const request = { id: 1, op: 'preview', messageId: 'a', template: '', voice: 'you' };
  it('accepts a whole request and refuses one that is not', () => {
    expect(isPreviewRequest(request)).toBe(true);
    expect(isPreviewRequest({ ...request, op: 'complete' })).toBe(false);
    expect(isPreviewRequest({ ...request, voice: undefined })).toBe(false);
    expect(isPreviewRequest(null)).toBe(false);
  });
});

describe('isOverrideList', () => {
  const list: OverrideList = { schemaVersion: 1, contract: 'broken', overrides: [report] };
  it('accepts a list, and refuses another version or a break with no place', () => {
    expect(isOverrideList(list)).toBe(true);
    expect(isOverrideList({ ...list, schemaVersion: 2 })).toBe(false);
    expect(isOverrideList({ ...list, contract: 'bent' })).toBe(false);
    expect(isOverrideList({ ...list, overrides: [{ ...report, warnings: undefined }] })).toBe(false);
    expect(isOverrideList({ ...list, overrides: [{ ...report, breaks: [{ ...problem, start: undefined }] }] })).toBe(false);
  });
});

describe('the overrides in compose\'s payload', () => {
  const payload = { schemaVersion: COMPOSE_JSON_SCHEMA_VERSION, diagnostics: [] };
  it('may be absent, as from an older tool, and are checked when they are there', () => {
    expect(isComposeJsonPayload(payload)).toBe(true);
    expect(isComposeJsonPayload({ ...payload, overrides: [override] })).toBe(true);
    for (const field of ['written', 'strategy', 'verbatim', 'conditional', 'texts', 'span']) {
      expect(isComposeJsonPayload({ ...payload, overrides: [{ ...override, [field]: undefined }] }), field).toBe(false);
    }
  });
});
