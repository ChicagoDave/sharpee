/**
 * message-contract.test.ts: every message of the package has a contract, and
 * every text of the package keeps its own (ADR-422 D11, AC-25).
 */
import { describe, expect, it } from 'vitest';
import { messageVariables } from '@sharpee/if-domain';
import { EnglishLanguageProvider } from '../src/language-provider';
import { ENGLISH_MESSAGE_CONTRACT } from '../src/message-contract';

const provider = new EnglishLanguageProvider();
const texts = provider.getAllMessages();

/** Every message with no usable contract, with the reason. */
function faults(messages: ReadonlyMap<string, string>): string[] {
  const found: string[] = [];
  for (const [id, text] of messages) {
    try {
      messageVariables(id, text, ENGLISH_MESSAGE_CONTRACT[id]);
    } catch (e) {
      found.push((e as Error).message);
    }
  }
  return found;
}

describe('the English package keeps its own contract', () => {
  it('has a line for every message, marks every variable, and every text keeps its line', () => {
    expect(texts.size).toBeGreaterThan(1000);
    expect(faults(texts)).toEqual([]);
  });

  it('has no line for a message the package does not have', () => {
    expect(Object.keys(ENGLISH_MESSAGE_CONTRACT).filter((id) => !texts.has(id))).toEqual([]);
  });

  it('says of every variable whether it is required, in words that are read', () => {
    const odd = Object.entries(ENGLISH_MESSAGE_CONTRACT).flatMap(([id, entry]) =>
      Object.values(entry).filter((v) => !/^((noun|list|text|number|direction|slot) )?(required|optional)$/.test(v)).map((v) => `${id}: ${v}`));
    expect(odd).toEqual([]);
  });

  it('fails when a message is added with no line, or with a variable nobody marked', () => {
    expect(faults(new Map([['test.new', 'Hello.']]))).toEqual(['message contract: `test.new` has no entry']);
    expect(faults(new Map([['if.action.taking.taken', 'You take {the item} from {the box}.']]))[0]).toContain('uses {box} and does not mark it');
  });

  it('gives a message its variables, the ones its text leaves out included', () => {
    expect(provider.getMessageVariables('if.action.taking.taken')).toEqual([{ name: 'item', kind: 'noun', required: false }]);
    expect(provider.getMessageVariables('core.disambiguation_prompt')).toEqual([{ name: 'options', kind: 'list', required: true }]);
    expect(() => provider.getMessageVariables('no.such')).toThrow('no.such');
  });

  it('keeps its contract when a story replaces the text', () => {
    const story = new EnglishLanguageProvider();
    story.addMessage('if.action.taking.taken', 'Got {the zork}.');
    expect(story.getMessageVariables('if.action.taking.taken')).toEqual([{ name: 'item', kind: 'noun', required: false }]);
  });
});
