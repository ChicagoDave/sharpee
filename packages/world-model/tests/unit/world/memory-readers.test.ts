/**
 * memory-readers.test.ts: memory has one home (ADR-418 D18, Acceptance 19;
 * the rule is ADR-379 D2). No source file under `packages/` handles the raw
 * record except the files listed here. Anything else asks `RecallBehavior`
 * and changes memory through `MemoryBehavior`.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe, expect, it } from 'vitest';

const PACKAGES = path.resolve(__dirname, '../../../..');

/** Paths under `packages/`, each with why it may name the trait. */
const ALLOWED: Readonly<Record<string, string>> = {
  'world-model/src/traits/memory/memoryTrait.ts': 'the record',
  'world-model/src/traits/memory/memoryBehavior.ts': 'makes every change',
  'world-model/src/world/RecallBehavior.ts': 'answers every question',
  'world-model/src/traits/trait-types.ts': 'registers the type',
  'world-model/src/traits/implementations.ts': 'registers the class a save is read into',
  'world-model/src/traits/all-traits.ts': 'lists the class',
  'branch-tester/src/claims/claim-identity.ts': 'names it, to leave it out of what makes two worlds one state',
};
const RAW = /\bMemoryTrait\b|\bTraitType\.MEMORY\b|['"]if\.trait\.memory['"]|\bMEMORY\s*:\s*'/;

const withoutComments = (text: string): string => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');

/** The files that handle the raw record and are not listed. */
function strangers(files: ReadonlyMap<string, string>): string[] {
  return [...files].filter(([file, text]) => !(file in ALLOWED) && RAW.test(withoutComments(text))).map(([file]) => file);
}

function sources(): Map<string, string> {
  const found = new Map<string, string>();
  const walk = (dir: string): void => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name);
      if (entry.isDirectory()) {
        if (!['node_modules', 'dist', 'dist-esm', '_archive', 'tests', 'docs'].includes(entry.name)) walk(full);
        continue;
      }
      const file = path.relative(PACKAGES, full).split(path.sep).join('/');
      if (file.includes('/src/') && /\.ts$/.test(file) && !/\.(d|test|spec)\.ts$/.test(file)) found.set(file, fs.readFileSync(full, 'utf8'));
    }
  };
  walk(PACKAGES);
  return found;
}

describe('memory has one home (ADR-418 D18)', () => {
  const files = sources();

  it('no other source handles the raw record', () => {
    const found = strangers(files);
    expect(found, `ask RecallBehavior, or change memory through MemoryBehavior:\n  ${found.join('\n  ')}`).toEqual([]);
  });

  it('every file on the list is there and still names it', () => {
    for (const file of Object.keys(ALLOWED)) expect(RAW.test(withoutComments(files.get(file) ?? '')), file).toBe(true);
  });

  it('reports a second reader, by any of the ways in, and not one that asks the home', () => {
    const planted = new Map([
      ['stdlib/src/a.ts', 'const m = actor.getTrait(MemoryTrait)?.memories;'],
      ['engine/src/b.ts', 'actor.get(TraitType.MEMORY)'],
      ['story-loader/src/c.ts', "actor.get('if.trait.memory')"],
      ['stdlib/src/d.ts', '// MemoryTrait is read by the home\nRecallBehavior.recall(actor, thing.id, world)'],
    ]);
    expect(strangers(planted)).toEqual(['stdlib/src/a.ts', 'engine/src/b.ts', 'story-loader/src/c.ts']);
  });
});
