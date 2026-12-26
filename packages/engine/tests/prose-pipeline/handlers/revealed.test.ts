/**
 * Tests for `handleRevealed` — ported from text-service.
 *
 * @see ADR-094 Event Chaining
 * @see ADR-174 §Engine-internal prose pipeline
 */

import { describe, it, expect } from 'vitest';
import { handleRevealed } from '../../../src/prose-pipeline/handlers/revealed';
import { makeEvent, makeProvider, makeContext } from '../test-helpers';

describe('handleRevealed', () => {
  it('should use direct message field when present', () => {
    const event = makeEvent('if.event.revealed', {
      message: 'Inside the chest you see a gleaming sword.',
    });

    const blocks = handleRevealed(event, makeContext());

    expect(blocks).toHaveLength(1);
    expect(blocks[0].key).toBe('action.result');
    expect(blocks[0].content).toEqual([
      'Inside the chest you see a gleaming sword.',
    ]);
  });

  it('should use direct text field when message is absent', () => {
    const event = makeEvent('if.event.revealed', { text: 'You find a key.' });

    const blocks = handleRevealed(event, makeContext());

    expect(blocks).toHaveLength(1);
    expect(blocks[0].content).toEqual(['You find a key.']);
  });

  it('should prefer message over text', () => {
    const event = makeEvent('if.event.revealed', {
      message: 'Message wins.',
      text: 'Text loses.',
    });

    const blocks = handleRevealed(event, makeContext());

    expect(blocks[0].content).toEqual(['Message wins.']);
  });

  it('should resolve via language provider when no direct message', () => {
    const provider = makeProvider({
      'if.event.revealed': 'Inside {container} you see treasures!',
    });
    const event = makeEvent('if.event.revealed', {
      containerName: 'the wooden chest',
      items: [{ entityId: 'sword', name: 'a sword' }],
    });

    const blocks = handleRevealed(event, makeContext(provider));

    expect(blocks).toHaveLength(1);
    expect(blocks[0].content[0]).toContain('the wooden chest');
  });

  it('prints nothing when no text is given for it, and never a sentence of its own', () => {
    const event = makeEvent('if.event.revealed', {
      containerName: 'wooden chest',
      items: [{ entityId: 'sword', name: 'a gleaming sword' }],
    });

    expect(handleRevealed(event, makeContext(makeProvider({})))).toEqual([]);
    expect(handleRevealed(event, makeContext())).toEqual([]);
  });

  it('should return empty when no message, no provider match, and no items', () => {
    const event = makeEvent('if.event.revealed', { containerName: 'empty box' });

    const blocks = handleRevealed(event, makeContext());

    expect(blocks).toHaveLength(0);
  });
});
