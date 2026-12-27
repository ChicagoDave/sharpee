/**
 * message-preview.test.ts: every message of the English package has a place in
 * the list and can be previewed (ADR-422 D1, D3, D10), through the real
 * provider and its real renderer.
 */
import { describe, expect, it } from 'vitest';
import { EnglishLanguageProvider } from '../src';
import { NEVER_PRINTED } from '../src/message-never-printed';
import { placeOfMessage, sampleValues } from '../src/message-preview';

const provider = new EnglishLanguageProvider();
const messages = [...provider.getAllMessages()];
const shown = (id: string, template: string, voice = 'you') => provider.previewTemplate(id, template, voice);

describe('where each message belongs', () => {
  it('gives every message a group, in the order the tab lists them', () => {
    const groups = [...new Set(messages.map(([id]) => provider.describeMessage(id).group))];
    expect(groups).toEqual(['Actions', 'Characters', 'Sounds', 'Parser', 'System']);
  });

  it('names an action\'s section, and says which messages never print', () => {
    expect(provider.describeMessage('if.action.taking_off.no_target')).toMatchObject({ group: 'Actions', section: 'Taking off' });
    expect(provider.describeMessage('if.action.taking.taken')).toEqual({ group: 'Actions', section: 'Taking' });
    expect(provider.describeMessage('core.ambiguous_reference').neverPrints).toBe(true);
    const registered = new Set(messages.map(([id]) => id));
    expect([...NEVER_PRINTED].filter((id) => !registered.has(id))).toEqual([]);
  });

  it('refuses a message of a family it does not know', () => {
    expect(() => placeOfMessage('weather.rain')).toThrow('belongs to no group');
  });
});

describe('previews', () => {
  it('renders every message in every voice, with no marker left in it', () => {
    const wrong: string[] = [];
    for (const [id, text] of messages) {
      for (const { id: voice } of provider.getPreviewVoices()) {
        const preview = shown(id, text, voice);
        if ('problem' in preview) wrong.push(`${id} (${voice}): ${preview.problem}`);
        else if (text !== '' && preview.text === '') wrong.push(`${id} (${voice}): nothing`);
        else if (/[{}]|undefined|\[object Object/.test(preview.text)) wrong.push(`${id} (${voice}): ${preview.text}`);
      }
    }
    expect(wrong).toEqual([]);
  });

  it('speaks in each voice', () => {
    const template = '{You} {take} {the item}.';
    expect(shown('if.action.taking.taken', template)).toEqual({ text: 'You take the brass lamp.' });
    expect(shown('if.action.taking.taken', template, 'i')).toEqual({ text: 'I take the brass lamp.' });
    expect(shown('if.action.taking.taken', template, 'other')).toEqual({ text: 'The thief takes the brass lamp.' });
    expect(shown('if.action.taking.taken', template, 'zork')).toEqual({ problem: 'There is no voice called "zork".' });
  });

  it('gives a value to the variables of the contract only', () => {
    expect(shown('if.action.taking.taken', 'Got {the itme}.')).toHaveProperty('problem');
    // `tool` has a sample, and this message is not given one.
    expect(shown('if.action.taking.taken', 'Got {the tool}.')).toHaveProperty('problem');
    expect(shown('if.action.taking.taken', 'Got {the item}.')).toEqual({ text: 'Got the brass lamp.' });
  });

  it('fills a slot and a list, and keeps line breaks', () => {
    expect(shown('if.room.description_body', '{verbatim:description}{slot:detail}{slot:here}'))
      .toEqual({ text: 'A plain brass lamp, a little dented. It is switched on. A gardener is here.' });
    expect(shown('core.disambiguation_prompt', 'Which do you mean: {options}?')).toEqual({ text: 'Which do you mean: the brass lamp or the iron lamp?' });
    expect(shown('if.action.taking.taken', 'One.\nTwo.\n\nThree.')).toEqual({ text: 'One.\nTwo.\n\nThree.' });
  });

  it('changes nothing in the provider a story uses', () => {
    const own = new EnglishLanguageProvider();
    own.setNarrativeSettings({ perspective: '3rd' });
    own.previewTemplate('if.action.taking.taken', '{You} {take} {the item}.', 'i');
    expect(own.getNarrativePerson()).toBe('third');
  });

  it('refuses a variable it has no sample for', () => {
    expect(() => sampleValues([{ name: 'zork', kind: 'noun', required: false }])).toThrow('no sample for the noun {zork}');
  });
});
