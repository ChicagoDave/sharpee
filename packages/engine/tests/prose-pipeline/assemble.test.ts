/**
 * Tests for `createBlock` and `extractValue` in the engine prose
 * pipeline's assemble stage.
 *
 * @see ADR-174 §Wire shape
 * @see plan-20260509-phase1.md §Sub-phase 1.3 (port from text-service,
 *   adapted to the new bracket-only decoration model)
 */

import { describe, it, expect } from 'vitest';
import {
  createBlock,
  extractValue,
} from '../../src/prose-pipeline/assemble';
import { withBracketOptions } from '../../src/prose-pipeline/bracket-scope';
import type { IDecoration, TextContent } from '@sharpee/text-blocks';

function isDecoration(item: TextContent): item is IDecoration {
  return typeof item === 'object' && item !== null && 'className' in item;
}

describe('createBlock', () => {
  it('should create a block with plain text content', () => {
    const block = createBlock('action.result', 'You open the chest.');

    expect(block.key).toBe('action.result');
    expect(block.content).toEqual(['You open the chest.']);
  });

  it('should parse bracket decorations into structured IDecoration nodes', () => {
    const block = createBlock('action.result', 'You take [item:the sword].');

    expect(block.key).toBe('action.result');
    expect(block.content).toHaveLength(3);
    expect(block.content[0]).toBe('You take ');
    const dec = block.content[1];
    expect(isDecoration(dec)).toBe(true);
    if (!isDecoration(dec)) return;
    expect(dec.className).toBe('sharpee-item');
    expect(dec.content).toEqual(['the sword']);
    expect(block.content[2]).toBe('.');
  });

  // ADR-414 D2, D4: a name outside the platform's list is a class only when
  // the installed story registered it. The pipeline opens a scope around a
  // render pass, and the block builder reads the story's names from it.
  it('emits a registered class verbatim (no sharpee- prefix) inside a render pass', () => {
    const block = withBracketOptions({ registered: new Set(['thief-taunt']) }, () =>
      createBlock('action.result', 'He whispers [thief-taunt:hello].'),
    );

    const dec = block.content[1];
    expect(isDecoration(dec)).toBe(true);
    if (!isDecoration(dec)) return;
    expect(dec.className).toBe('thief-taunt');
    expect(dec.content).toEqual(['hello']);
  });

  it('keeps an unregistered bracket as typed and reports it to the pass', () => {
    const reported: string[] = [];
    const block = withBracketOptions({ onUnregistered: (bracket) => reported.push(bracket.name) }, () =>
      createBlock('action.result', 'He whispers [thief-taunt:hello].'),
    );
    expect(block.content).toEqual(['He whispers [thief-taunt:hello].']);
    expect(reported).toEqual(['thief-taunt']);
  });

  it('outside any render pass only platform names are decorations', () => {
    const block = createBlock('action.result', 'He [em:whispers] [thief-taunt:hello].');
    expect(block.content).toEqual(['He ', { className: 'sharpee-em', content: ['whispers'] }, ' [thief-taunt:hello].']);
  });

  it('a scope ends with its pass, and the scope before it is back even when the pass throws', () => {
    const outer = { registered: new Set(['outer']) };
    withBracketOptions(outer, () => {
      expect(() =>
        withBracketOptions({ registered: new Set(['inner']) }, () => {
          throw new Error('pass failed');
        }),
      ).toThrow('pass failed');
      expect(createBlock('k', '[outer:x][inner:y]').content).toEqual([{ className: 'outer', content: ['x'] }, '[inner:y]']);
    });
    expect(createBlock('k', '[outer:x]').content).toEqual(['[outer:x]']);
  });

  // A line that is plain text by decision (a credit line) is one string:
  // no platform name styled, no registered name styled, nothing reported.
  it('`asTyped` reads no bracket, registered or not, and reports none', () => {
    const reported: string[] = [];
    const text = 'By the [em:mighty] [gilt:three], \\[and [nope:one]\\]';
    const block = withBracketOptions(
      { registered: new Set(['gilt']), onUnregistered: (bracket) => reported.push(bracket.name) },
      () => createBlock('game.banner', text, { className: 'author-list', asTyped: true }),
    );
    expect(block.content).toEqual([text]);
    expect(block.className).toBe('author-list');
    expect(reported).toEqual([]);
  });

  it('should NOT treat asterisks as markup (post-ADR-174)', () => {
    const block = createBlock('action.result', 'This is *important*.');
    expect(block.content).toEqual(['This is *important*.']);
  });

  it('should handle empty string with a single empty-string content entry', () => {
    const block = createBlock('action.result', '');

    expect(block.key).toBe('action.result');
    expect(block.content).toEqual(['']);
  });

  it('should preserve the key exactly as given', () => {
    const block = createBlock('room.description', 'A dark room.');

    expect(block.key).toBe('room.description');
  });
});

describe('extractValue', () => {
  it('should return a string value directly', () => {
    expect(extractValue('hello')).toBe('hello');
  });

  it('should convert a number to string', () => {
    expect(extractValue(42)).toBe('42');
  });

  it('should call a function and return its string result', () => {
    expect(extractValue(() => 'world')).toBe('world');
  });

  it('should return null when function returns falsy', () => {
    expect(extractValue(() => '')).toBeNull();
    expect(extractValue(() => null)).toBeNull();
    expect(extractValue(() => undefined)).toBeNull();
  });

  it('should return null when function throws', () => {
    expect(extractValue(() => { throw new Error('boom'); })).toBeNull();
  });

  it('should return null for null input', () => {
    expect(extractValue(null)).toBeNull();
  });

  it('should return null for undefined input', () => {
    expect(extractValue(undefined)).toBeNull();
  });

  it('should return null for empty string', () => {
    expect(extractValue('')).toBeNull();
  });

  it('should return null for zero', () => {
    expect(extractValue(0)).toBeNull();
  });

  it('should convert a boolean true to string', () => {
    expect(extractValue(true)).toBe('true');
  });
});
