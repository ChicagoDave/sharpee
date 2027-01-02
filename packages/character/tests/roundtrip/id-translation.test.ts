/**
 * id-translation.test.ts — ADR-310/318 Phase 5: the loader's IR→world
 * entity-id mapping flows through applyCompiledCharacter into every
 * ref-bearing trait field (feelings, goal-step targets, principle
 * excepts, honor scope, propagation excludes), while the identity
 * default keeps direct seam callers untouched. Real compile, real seam.
 */
import { describe, expect, it } from 'vitest';
import { compile } from '@sharpee/chord';
import type { StoryIR } from '@sharpee/chord';
import { WorldModel } from '@sharpee/world-model';
import { applyCompiledCharacter, type AppliedCharacter } from '../../src/index.js';

const SOURCE =
  'story\n  title: T\n  authors:\n    N\n  id: t\n  story-version: 0.0.1\n\n' +
  'create Alex\n  a person\n  playable\n\nbefore the game starts\n  change the player to Alex\n\n' +
  'create the Kitchen\n  a room\n\n  A kitchen.\n\n' +
  'create a kitchen knife\n  a thing, singular of kitchen knives\n  in the Kitchen\n\n  A knife.\n\n' +
  'create the Duke\n  a person\n\n  Him.\n\n' +
  'create the Maid\n' +
  '  a person\n' +
  '  is wary of the Duke\n' +
  '  spreads gossip chatty to trusted, except the Duke\n' +
  '  never steals, except the Duke\n' +
  '  goal eliminate, critical\n' +
  '    seek the kitchen knife in the Kitchen\n' +
  '\n' +
  '  Her.\n';

/** IR id → pretend world id, the loader's mapping shape. */
const WORLD_IDS: Record<string, string> = {
  duke: 'w-duke',
  maid: 'w-maid',
  'kitchen-knife': 'w-knife',
  kitchen: 'w-kitchen',
};

function compiledIR(): StoryIR {
  const result = compile(SOURCE);
  const errors = result.diagnostics.filter((d) => d.severity === 'error');
  expect(errors).toEqual([]);
  return result.ir;
}

function applyMaid(resolve?: (irId: string) => string): AppliedCharacter {
  const ir = compiledIR();
  const world = new WorldModel();
  const npc = world.createEntity('Maid', 'actor');
  const maid = ir.entities.find((e) => e.id === 'maid')!;
  // Chord wrote `honor before the Duke` until ADR-423 change 36; the seam still takes it.
  maid.character!.honor = { scope: { kind: 'entity', value: 'duke' }, except: [], faceActs: ['pleads'], span: maid.span };
  return applyCompiledCharacter(npc, maid.character!, resolve ? { resolveEntityId: resolve } : undefined);
}

describe('Phase 5 — IR→world id translation through the one seam', () => {
  it('maps every ref-bearing field through the loader-supplied resolver', () => {
    const applied = applyMaid((irId) => {
      const worldId = WORLD_IDS[irId];
      if (!worldId) throw new Error(`unresolvable ref: ${irId}`);
      return worldId;
    });

    // a feeling is kept under its target's WORLD id
    expect(Object.keys(applied.trait.feelings)).toEqual(['w-duke']);
    // principle object carve-out → world id in the canonical string
    expect(applied.trait.principles).toEqual([{ category: 'steal', except: 'w-duke' }]);
    // honor scope → world id
    expect(applied.trait.honor?.scope).toBe('w-duke');
    // propagation excludes → world ids
    expect(applied.propagationProfile?.excludes).toEqual(['w-duke']);
    // goal-step entity and room refs → world ids
    expect(applied.goalDefs?.[0].steps[0]).toMatchObject({ type: 'seek', target: 'w-knife', from: 'w-kitchen' });
  });

  it('a `say` step is lowered as one phrase or as its list, and `to the player` stays a role (ADR-421 D4)', () => {
    const step = (say: string) => {
      const result = compile(SOURCE.replace('    seek the kitchen knife in the Kitchen\n', say) + '\ndefine phrase one\n  One.\n');
      expect(result.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
      const maid = result.ir.entities.find((e) => e.id === 'maid')!;
      const npc = new WorldModel().createEntity('Maid', 'actor');
      return applyCompiledCharacter(npc, maid.character!, { resolveEntityId: (id) => WORLD_IDS[id] }).goalDefs![0].steps![0];
    };
    expect(step('    say one to the Duke\n')).toEqual({ type: 'say', messageId: 'one', to: { kind: 'entity', id: 'w-duke' } });
    expect(step('    say one to the player\n')).toEqual({ type: 'say', messageId: 'one', to: { kind: 'player' } });
    const interrupted = expect.objectContaining({ kind: 'predicate', object: { kind: 'symbol', name: 'interrupted' } });
    expect(step('    say to the Duke:\n      hold their tongue when the Maid is interrupted\n      phrase one\n')).toEqual({
      type: 'say', to: { kind: 'entity', id: 'w-duke' }, list: [{ holdTongue: true, when: interrupted }, { messageId: 'one' }],
    });
    expect(step('    say:\n      phrase one when the Maid is interrupted\n')).toEqual({ type: 'say', list: [{ messageId: 'one', when: interrupted }] });
    expect(step('    say:\n      hold their tongue\n')).toEqual({ type: 'say', list: [{ holdTongue: true }] });
  });

  it('an `interrupts` line is lowered with its condition and its phrase (ADR-421 D3)', () => {
    const rules = (line: string) => {
      const result = compile(SOURCE.replace('  goal ', `${line}\n  goal `) + '\ndefine phrase one\n  One.\n');
      expect(result.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
      const maid = result.ir.entities.find((e) => e.id === 'maid')!;
      const npc = new WorldModel().createEntity('Maid', 'actor');
      return applyCompiledCharacter(npc, maid.character!, { resolveEntityId: (id) => WORLD_IDS[id] }).interrupts;
    };
    expect(rules('  interrupts the Duke')).toEqual([{ target: 'w-duke' }]);
    expect(rules('  interrupts the Duke while the Duke is here:\n    phrase one')).toEqual([
      { target: 'w-duke', while: expect.objectContaining({ kind: 'predicate' }), phrase: 'one' },
    ]);
  });

  it('identity default: without a resolver, IR ids pass through unchanged', () => {
    const applied = applyMaid();
    expect(Object.keys(applied.trait.feelings)).toEqual(['duke']);
    expect(applied.trait.honor?.scope).toBe('duke');
    expect(applied.goalDefs?.[0].steps[0]).toMatchObject({ type: 'seek', target: 'kitchen-knife', from: 'kitchen' });
  });

  it('an unresolvable ref surfaces the resolver throw (rogue-IR backstop)', () => {
    expect(() => applyMaid(() => { throw new Error('unresolvable ref'); })).toThrow('unresolvable ref');
  });
});
