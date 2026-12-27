/**
 * messages.test.ts — `buildMessageCatalog` (ADR-422 D2, D10) against the REAL
 * English package and the REAL names (AC-1), and against the test language
 * package, which has nothing English in it (AC-2). It also holds the fixture
 * Chord Ava's tests read to what the real builder and previewer make.
 *
 * To write that fixture again: UPDATE_TEST_LANGUAGE=1 npx vitest run src/commands/messages.test.ts
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { describe, it, expect } from 'vitest';
import { isMessageCatalog, type PreviewRequest, type PreviewResponse } from '@sharpee/ide-protocol';
import { testLanguage } from '../../tests/fixtures/test-language-package/index.js';
import { buildMessageCatalog, englishMessages } from './messages.js';
import { createPreviewer } from './preview.js';

describe('the English package\'s catalog', () => {
  const { language, names } = englishMessages();
  const catalog = buildMessageCatalog({ language, names });

  it('is a MessageCatalog at the current schema version, in the package\'s name', () => {
    expect(isMessageCatalog(catalog)).toBe(true);
    expect(catalog).toMatchObject({ schemaVersion: 2, locale: language.languageCode, languageName: language.languageName });
    expect(catalog.voices).toEqual(language.getPreviewVoices());
  });

  it('lists every message the package registers, once, with its own text', () => {
    expect(new Map(catalog.messages.map((m) => [m.id, m.template]))).toEqual(language.getAllMessages());
    expect(catalog.messages.length).toBe(language.getAllMessages().size);
  });

  it('gives each message its name, its place and its contract', () => {
    const named = catalog.messages.flatMap((m) => (m.alias === undefined ? [] : [[m.alias, m.id]]));
    expect(Object.fromEntries(named)).toEqual(names);
    for (const m of catalog.messages) {
      expect([m.group, m.section]).toEqual([language.describeMessage(m.id).group, language.describeMessage(m.id).section]);
      expect(m.variables).toEqual(language.getMessageVariables(m.id));
    }
    expect(catalog.messages.find((m) => m.alias === 'taking-taken')).toEqual({
      id: 'if.action.taking.taken', alias: 'taking-taken', group: 'Actions', section: 'Taking', template: 'Taken.',
      variables: [{ name: 'item', kind: 'noun', required: false }],
    });
  });

  it('says of every message with no name that it never prints', () => {
    const nameless = catalog.messages.filter((m) => m.alias === undefined);
    expect(nameless.length).toBeGreaterThan(0);
    expect(nameless.filter((m) => !m.neverPrints)).toEqual([]);
  });
});

describe('another package\'s catalog', () => {
  const catalog = buildMessageCatalog(testLanguage);

  it('lists that package\'s messages and no others, each group and section together', () => {
    expect(isMessageCatalog(catalog)).toBe(true);
    expect(catalog).toMatchObject({ locale: 'xx-TT', languageName: 'Provese', voices: [{ id: 'tu', label: 'Tu' }, { id: 'loro', label: 'Loro' }] });
    expect(catalog.messages.map((m) => [m.group, m.section, m.id])).toEqual([
      ['Fari', 'Prendi', 'faro.prendi.preso'],
      ['Fari', 'Prendi', 'faro.prendi.lista'],
      ['Fari', 'Apri', 'faro.apri.aperto'],
      ['Suoni', 'Passi', 'suoni.passo'],
      ['Suoni', 'Passi', 'suoni.muto'],
    ]);
    expect(catalog.messages[4]).not.toHaveProperty('alias');
  });

  it('refuses a name for a message that is not there, and two names for one', () => {
    const { language, names } = testLanguage;
    expect(() => buildMessageCatalog({ language, names: { ...names, zork: 'faro.zork' } })).toThrow("alias 'zork' names 'faro.zork'");
    expect(() => buildMessageCatalog({ language, names: { ...names, zork: 'suoni.passo' } })).toThrow('has two names');
  });

  it('is what the fixture Chord Ava\'s tests read holds, with its previews', () => {
    const answer = createPreviewer(testLanguage);
    const previews: Array<{ request: PreviewRequest; response: PreviewResponse }> = [];
    const ask = (messageId: string, template: string, voice: string) => {
      const request: PreviewRequest = { id: previews.length + 1, op: 'preview', messageId, template, voice };
      previews.push({ request, response: answer(JSON.stringify(request)) });
    };
    for (const m of catalog.messages) for (const voice of catalog.voices) ask(m.id, m.template, voice.id);
    ask('faro.prendi.preso', 'Preso: {verbatim:zork}.', 'tu');

    const made = { 'catalog.json': catalog, 'previews.json': previews };
    for (const [name, content] of Object.entries(made)) {
      const file = fileURLToPath(new URL(`../../tests/fixtures/test-language-package/${name}`, import.meta.url));
      const text = JSON.stringify(content, null, 2) + '\n';
      if (process.env.UPDATE_TEST_LANGUAGE) writeFileSync(file, text);
      expect(readFileSync(file, 'utf8'), `${name} is out of date`).toBe(text);
    }
    expect(previews.at(-1)!.response).toMatchObject({ problem: 'Nessun zork.' });
  });
});
