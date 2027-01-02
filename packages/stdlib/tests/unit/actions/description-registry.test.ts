/**
 * description-registry.test.ts — which description a thing has now, and the
 * values it names (ADR-423 changes 17 and 18).
 *
 * Behavior Statement: registerDescriptionChoice and registerDescriptionValue
 *   DOES: changes what `descriptionIdOf` answers and what the resolver prints
 *         at a marker, each asked at the moment of reading.
 *   REJECTS WHEN: nothing is registered: the identity's own id answers, and a
 *         marker with no value is a fragment as before.
 *
 * Public interface: none. Owner context: `@sharpee/stdlib` tests.
 */
import { afterEach, describe, expect, test } from 'vitest';
import { IdentityTrait, WorldModel } from '@sharpee/world-model';
import { clearDescriptionRegistry, descriptionIdOf, registerDescriptionChoice, registerDescriptionValue, resolveSnippetDescription } from '../../../src/actions/standard/looking';

afterEach(() => clearDescriptionRegistry());

const world = { getEntity: () => undefined, getContainingRoom: () => undefined };

describe('description registry', () => {
  test('the description is the one that holds when it is asked for, and none when none does', () => {
    const purse = new WorldModel().createEntity('purse', 'item');
    purse.add(new IdentityTrait({ name: 'purse', descriptionId: 'purse.plain' }));
    expect(descriptionIdOf(purse)).toBe('purse.plain');
    let now: string | undefined = 'purse.full';
    registerDescriptionChoice(purse.id, () => now);
    expect(descriptionIdOf(purse)).toBe('purse.full');
    now = undefined;
    expect(descriptionIdOf(purse)).toBeUndefined();
    clearDescriptionRegistry();
    expect(descriptionIdOf(purse)).toBe('purse.plain');
  });

  test('a value prints where it stands with nothing joined to it, in the text and in a fragment', () => {
    let pence = 12;
    registerDescriptionValue('hall', 'value-1', () => ({ kind: 'literal', text: String(pence) }));
    const snippets = { 'value-1': '', note: 'and {snippet:value-1} more' };
    const read = (text: string) => resolveSnippetDescription(text, 'hall', snippets, world).parts;
    expect(read('It holds {snippet:value-1} pence.')).toEqual([
      { kind: 'verbatim', text: 'It holds ' },
      { kind: 'literal', text: '12' },
      { kind: 'verbatim', text: ' pence.' },
    ]);
    pence = 11;
    expect(read('{snippet:value-1}.')[0]).toEqual({ kind: 'literal', text: '11' });
    expect(JSON.stringify(read('{snippet:note}'))).toContain('"text":"11"');
  });
});
