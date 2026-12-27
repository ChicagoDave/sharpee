/**
 * A small language package that is not English, for the tests of what lists and
 * previews one (ADR-422 AC-2, AC-6). It has a few messages and the members a
 * package needs before it can be shown, and no parser. Its words are made up,
 * so any English in a list made from it came from somewhere else.
 *
 * `catalog.json` and `previews.json` beside it are what the real builder and
 * the real previewer make of it. Chord Ava's tests read them, and
 * `messages.test.ts` fails when they are out of date.
 *
 * Public interface: testLanguage.
 * Owner context: @sharpee/devkit test fixtures.
 */
import type { MessagePlace, MessageVariable } from '@sharpee/if-domain';
import type { LanguageMessages } from '../../../src/commands/messages.js';

interface TestMessage extends MessagePlace {
  name?: string;
  text: string;
  variables: MessageVariable[];
}

/** Registered with a section's messages apart, so that the builder has to bring them together. */
const MESSAGES: Readonly<Record<string, TestMessage>> = {
  'faro.prendi.preso': { name: 'prendi-preso', group: 'Fari', section: 'Prendi', text: 'Preso: {verbatim:coso}.', variables: [{ name: 'coso', kind: 'text', required: false }] },
  'suoni.passo': { name: 'suoni-passo', group: 'Suoni', section: 'Passi', text: 'Tap, tap.', variables: [] },
  'faro.apri.aperto': { name: 'apri-aperto', group: 'Fari', section: 'Apri', text: 'Aperto.', variables: [{ name: 'coso', kind: 'text', required: false }] },
  'faro.prendi.lista': { name: 'prendi-lista', group: 'Fari', section: 'Prendi', text: 'Ecco: {cosi}.', variables: [{ name: 'cosi', kind: 'list', required: true }] },
  'suoni.muto': { group: 'Suoni', section: 'Passi', text: 'Sss.', variables: [], neverPrints: true },
};
const SAMPLES: Readonly<Record<string, string>> = { coso: 'lanterna', cosi: 'lanterna e zufolo' };

/** The package, and the names of its messages. */
export const testLanguage: LanguageMessages = {
  language: {
    languageCode: 'xx-TT',
    languageName: 'Provese',
    getAllMessages: () => new Map(Object.entries(MESSAGES).map(([id, message]) => [id, message.text])),
    describeMessage: (id) => {
      const { group, section, neverPrints } = MESSAGES[id];
      return { group, section, ...(neverPrints ? { neverPrints } : {}) };
    },
    getPreviewVoices: () => [{ id: 'tu', label: 'Tu' }, { id: 'loro', label: 'Loro' }],
    getMessageVariables: (id) => MESSAGES[id].variables,
    previewTemplate: (id, template, voiceId) => {
      const known = new Set(MESSAGES[id].variables.map((variable) => variable.name));
      const names = [...template.matchAll(/\{(?:verbatim:)?(\w+)\}/g)].map((match) => match[1]);
      const stranger = names.find((name) => !known.has(name));
      if (stranger) return { problem: `Nessun ${stranger}.` };
      return { text: (voiceId === 'loro' ? 'Loro: ' : '') + template.replace(/\{(?:verbatim:)?(\w+)\}/g, (_marker, name: string) => SAMPLES[name]) };
    },
  },
  names: Object.fromEntries(Object.entries(MESSAGES).flatMap(([id, { name }]) => (name ? [[name, id]] : []))),
};
