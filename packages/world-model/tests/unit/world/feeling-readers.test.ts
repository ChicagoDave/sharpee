/**
 * feeling-readers.test.ts: what a person feels now has one home (ADR-423 D12;
 * the rule is ADR-379 D2). A model holds only what a plain line or a `make`
 * gave, so a file that asks the model itself misses what a condition or an
 * influence gives. No source file under `packages/` does, except those listed.
 */
import * as fs from 'node:fs';
import * as path from 'node:path';
import { describe, expect, it } from 'vitest';
import { CharacterModelTrait, FeelingBehavior, WorldModel, type IFEntity } from '../../../src';

const PACKAGES = path.resolve(__dirname, '../../../..');

/** Paths under `packages/`, each with why it may ask the model. */
const ALLOWED: Readonly<Record<string, string>> = {
  'world-model/src/traits/character-model/characterModelTrait.ts': 'the record, its own changes, and `feelsNow` for the named conditions',
  'world-model/src/world/FeelingBehavior.ts': 'answers every question',
};
const RAW = /\.(?:hasFeeling|feelingsToward)\(|\b(?:trait\w*|model|t)\??\.feelings\b/;

const withoutComments = (text: string): string => text.replace(/\/\*[\s\S]*?\*\//g, '').replace(/\/\/.*$/gm, '');
const strangers = (files: ReadonlyMap<string, string>): string[] =>
  [...files].filter(([file, text]) => !(file in ALLOWED) && RAW.test(withoutComments(text))).map(([file]) => file);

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

describe('what a person feels has one home', () => {
  const files = sources();

  it('no other source asks the model', () => {
    expect(strangers(files), 'ask FeelingBehavior').toEqual([]);
  });

  it('every file on the list is there and still asks it', () => {
    for (const file of Object.keys(ALLOWED)) expect(RAW.test(withoutComments(files.get(file) ?? '')), file).toBe(true);
  });

  it('reports a second reader, and not one that asks the home', () => {
    const planted = new Map([
      ['stdlib/src/a.ts', "if (trait.hasFeeling(id, 'trusts')) {}"],
      ['engine/src/b.ts', 'Object.keys(traitA.feelings)'],
      ['engine/src/d.ts', 'model?.feelings[id]'],
      ['story-loader/src/c.ts', "// trait.hasFeeling\nFeelingBehavior.has(person, id, 'trusts', world)"],
    ]);
    expect(strangers(planted)).toEqual(['stdlib/src/a.ts', 'engine/src/b.ts', 'engine/src/d.ts']);
  });
});

describe('FeelingBehavior puts the three sources together', () => {
  const setup = (): { world: WorldModel; ann: IFEntity; trait: CharacterModelTrait } => {
    const world = new WorldModel();
    const ann = world.createEntity('Ann', 'actor');
    const trait = new CharacterModelTrait({});
    ann.add(trait);
    return { world, ann, trait };
  };

  it('the stronger of two like feelings counts, whichever gave it', () => {
    const { world, ann, trait } = setup();
    let isLoud = false;
    trait.feel('bea', 'likes', 'somewhat');
    world.registerConditionalFeelings(ann.id, [{ target: 'bea', feeling: 'likes', strength: 'very', holds: () => isLoud }]);
    expect(FeelingBehavior.toward(ann, 'bea', world)).toEqual([{ feeling: 'likes', strength: 'somewhat' }]);
    isLoud = true;
    expect(FeelingBehavior.toward(ann, 'bea', world)).toEqual([{ feeling: 'likes', strength: 'very' }]);
    trait.feel('bea', 'likes', 'extremely');
    expect(FeelingBehavior.toward(ann, 'bea', world)).toEqual([{ feeling: 'likes', strength: 'extremely' }]);
  });

  it('an influence gives its feelings unless it is resisted, rides another\'s record, or is about the person', () => {
    const { world, ann, trait } = setup();
    const record = { influencerId: 'hale', effect: {}, duration: 'while present' as const, appliedAtTurn: 1 };
    const feelings = (target: string) => [{ target, feeling: 'dislikes' as const, strength: 'plain' as const }];
    trait.addInfluenceInForce({ ...record, influenceName: 'menace', feelings: feelings('hale') });
    trait.addInfluenceInForce({ ...record, influenceName: 'charm', status: 'resisted', feelings: feelings('cal') });
    trait.addInfluenceInForce({ ...record, influenceName: 'gloom', target: 'dot', feelings: feelings('dan') });
    trait.addInfluenceInForce({ ...record, influenceName: 'shame', feelings: feelings(ann.id) });
    expect(FeelingBehavior.of(ann, world).targets()).toEqual(['hale']);
    expect(FeelingBehavior.has(ann, 'hale', 'dislikes', world)).toBe(true);
    expect(trait.hasFeeling('hale', 'dislikes')).toBe(false);
  });

  it('a named condition has all three sources, also after the world is loaded again', () => {
    const { world, ann, trait } = setup();
    let isLoud = false;
    trait.addInfluenceInForce({
      influenceName: 'menace', influencerId: 'hale', effect: {}, duration: 'while present', appliedAtTurn: 1,
      feelings: [{ target: 'player', feeling: 'dislikes', strength: 'plain' }],
    });
    expect([trait.evaluate('dislikes player'), trait.evaluate('trusts player')]).toEqual([true, false]);
    world.registerConditionalFeelings(ann.id, [{ target: 'player', feeling: 'trusts', strength: 'plain', holds: () => isLoud }]);
    expect(trait.evaluate('trusts player')).toBe(false);
    isLoud = true;
    expect([trait.evaluate('trusts player'), trait.evaluate('dislikes player')]).toEqual([true, true]);
    world.loadJSON(world.toJSON());
    const loaded = world.getEntity(ann.id)!.get(CharacterModelTrait)!;
    expect(loaded).not.toBe(trait);
    expect([loaded.evaluate('trusts player'), loaded.evaluate('dislikes player')]).toEqual([true, true]);
  });
});
