/**
 * message-contract.test.ts: a message's variables, worked out from its text
 * and its line in a package's table (ADR-422 D11).
 */
import { describe, expect, it } from 'vitest';
import { messageVariables } from '../src/message-contract';

describe('messageVariables', () => {
  it('takes a kind from the text where the text shows it, and from the line where it does not', () => {
    expect(messageVariables('m', '{You} {put} {the item} by {verbatim:reason}, {score}.', { item: 'optional', reason: 'text required', score: 'number optional', box: 'noun optional' })).toEqual([
      { name: 'item', kind: 'noun', required: false },
      { name: 'reason', kind: 'text', required: true },
      { name: 'score', kind: 'number', required: false },
      { name: 'box', kind: 'noun', required: false },
    ]);
  });

  it.each([
    ['no line', 'Hello.', undefined, 'has no entry'],
    ['a variable nobody marked', '{the item}', {}, 'uses {item} and does not mark it'],
    ['a kind nobody gave', '{verbatim:reason}', { reason: 'optional' }, 'does not say what kind {reason} is'],
    ['words written as a thing', '{reason}', { reason: 'text optional' }, 'in a form it does not take (word)'],
    ['a marker nothing reads', '{zork:item}', { item: 'noun optional' }, 'nothing can read'],
  ] as const)('refuses %s', (_what, text, entry, message) => {
    expect(() => messageVariables('m', text, entry)).toThrow(message);
  });
});
