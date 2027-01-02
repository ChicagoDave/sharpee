/**
 * adr-423-feelings.test.ts — ADR-423 changes 30 and 31 as the compiler reads
 * them: whose mood it is, a feeling's strength, several toward one target,
 * what a feeling may be about, and the forms that went. Real parser and
 * analyzer.
 *
 * Public interface: none — a test module. Owner context: `@sharpee/chord`.
 */
import { describe, expect, it } from 'vitest';
import { compile } from '../src/index';
import { CHARACTER_MANIFEST } from '../src/character-manifest';
import { ATTITUDES, feelingVerbs, NEUTRAL, STRENGTH_WORDS } from '../src/feelings';

interface Parts { bram?: string; does?: string; top?: string }

const story = ({ bram = '', does = '', top = '' }: Parts = {}) => `story
  title: T
  authors:
    N
  id: t
  story-version: 0.0.1
${top}
create the Kitchen
  a room

  A kitchen.

create Bram
  a person
  in the Kitchen
  knows the-fire, witnessed, certain
${bram}

create Tansy aka cook
  a person
  in the Kitchen
  mood calm

create Hale
  a person
  in the Kitchen

create a cold soup
  a thing, singular
  in the Kitchen

create a bell
  a thing, singular
  in the Kitchen

  on the player touching
    ${does || 'phrase done'}

create Alex
  a person
  playable
  starts in the Kitchen

before the game starts
  change the player to Alex

define phrase done
  Done.
`;

const built = (parts: Parts) => {
  const result = compile(story(parts));
  expect(result.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
  return result.ir!;
};
const errors = (parts: Parts) =>
  compile(story(parts)).diagnostics.filter((d) => d.severity === 'error').map((d) => `[${d.code}] ${d.message}`);
const feelings = (bram: string) =>
  built({ bram }).entities.find((e) => e.id === 'bram')!.character!.feels.map(({ span: _, ...feeling }) => feeling);
const statement = (does: string) => {
  const { span: _, stmtWhen, ...rest } = built({ does }).entities.find((e) => e.id === 'bell')!.onClauses[0].body[0] as never as Record<string, unknown>;
  return stmtWhen ? { ...rest, when: true } : rest;
};
const entity = (id: string) => ({ kind: 'entity', id });
const thing = (id: string) => ({ kind: 'thing', value: { kind: 'entity', id } });

describe('the words', () => {
  it('each feeling and strength of the manifest has one form here', () => {
    const attitudes = ATTITUDES.map((one) => one.feeling).filter((one) => one !== NEUTRAL);
    expect([...feelingVerbs('says'), ...attitudes].sort()).toEqual([...CHARACTER_MANIFEST.feelings].sort());
    expect([...STRENGTH_WORDS].filter((word) => word !== 'strongly')).toEqual(CHARACTER_MANIFEST.feelingStrengths.filter((word) => word !== 'plain'));
  });
});

describe('a feeling line (change 31)', () => {
  it('reads every feeling, several toward one target, with a strength or none', () => {
    expect(feelings('  is very wary of Tansy\n  somewhat likes Tansy\n  strongly trusts Tansy\n  despises Hale\n  extremely hates Hale\n  dislikes the cold soup\n  is devoted to the bell')).toEqual([
      { feeling: 'wary of', strength: 'very', target: entity('tansy') },
      { feeling: 'likes', strength: 'somewhat', target: entity('tansy') },
      { feeling: 'trusts', strength: 'very', target: entity('tansy') },
      { feeling: 'despises', target: entity('hale') },
      { feeling: 'hates', strength: 'extremely', target: entity('hale') },
      { feeling: 'dislikes', target: entity('cold-soup') },
      { feeling: 'devoted to', target: entity('bell') },
    ]);
  });

  it('may be about an event somebody knows of, and a thing of the same name comes first', () => {
    expect(feelings('  hates the-fire')).toEqual([{ feeling: 'hates', target: { kind: 'event', topic: 'the-fire' } }]);
    expect(feelings('  knows the cook, told\n  likes the cook')).toEqual([{ feeling: 'likes', target: entity('tansy') }]);
  });

  it('a topic never takes the name of the player, the match or a thing by its short name', () => {
    const knows = (topic: string) => `  knows ${topic}, told\n`;
    expect(feelings(`${knows('the player')}  trusts the player`)).toEqual([{ feeling: 'trusts', target: entity('player') }]);
    expect(feelings(`${knows('the soup')}  hates the soup`)).toEqual([{ feeling: 'hates', target: entity('cold-soup') }]);
    const each = built({ bram: knows('the match'), top: '\ndefine condition fellow: it is a person\n', does: 'each fellow\n      make Bram like the match' });
    expect(JSON.stringify(each.entities.find((e) => e.id === 'bell')!.onClauses[0].body)).toContain('"target":{"kind":"thing","value":{"kind":"match"}}');
  });

  it('the player, by name and by role, is one target when nobody else can be the player', () => {
    expect(errors({ bram: '  trusts the player\n  slightly trusts Alex' })).toEqual([expect.stringContaining('[analysis.feeling-duplicate]')]);
    expect(errors({ bram: '  is neutral toward the player\n  trusts Alex' })).toEqual([expect.stringContaining('[analysis.neutral-beside-feeling]')]);
  });

  it('refuses a target nobody knows of, and a line about nothing', () => {
    expect(errors({ bram: '  hates the-flood' })).toEqual([expect.stringContaining('[analysis.unknown-entity]')]);
    expect(errors({ bram: '  hates' })).toEqual([expect.stringContaining('[parse.feeling-target]')]);
  });

  it('refuses the same feeling twice, and neutral beside a feeling or with a strength', () => {
    expect(errors({ bram: '  likes Tansy\n  strongly likes Tansy' })).toEqual(['[analysis.feeling-duplicate] This block already says `likes Tansy`.']);
    expect(errors({ bram: '  likes Tansy\n  is neutral toward Tansy' })).toEqual([expect.stringContaining('[analysis.neutral-beside-feeling]')]);
    expect(errors({ bram: '  is very neutral toward Tansy' })).toEqual([expect.stringContaining('[parse.feeling-strength]')]);
  });

  it('says which of `very` and `strongly` a feeling takes', () => {
    expect(errors({ bram: '  very trusts Tansy' })).toEqual([expect.stringContaining('Write `strongly trusts`.')]);
    expect(errors({ bram: '  is strongly wary of Tansy' })).toEqual([expect.stringContaining('Write `very wary of`.')]);
  });

  it('leaves a sentence of prose that begins with such a word alone', () => {
    const bram = built({ bram: '\n  Likes his tea black, and trusts nobody.' }).entities.find((e) => e.id === 'bram')!;
    expect(bram.character!.feels).toEqual([]);
  });
});

describe('`make` and `stop` (change 31)', () => {
  it('begins one, with a strength or none, from any block', () => {
    expect(statement('make Bram trust Tansy')).toEqual({ kind: 'make-feeling', person: entity('bram'), act: 'begin', feeling: 'trusts', target: thing('tansy') });
    expect(statement('make Bram strongly dislike the cold soup')).toMatchObject({ act: 'begin', feeling: 'dislikes', strength: 'very', target: thing('cold-soup') });
    expect(statement('make Bram somewhat wary of Hale when Hale is here')).toMatchObject({ act: 'begin', feeling: 'wary of', strength: 'somewhat', when: true });
    expect(statement('make Bram hate the-fire')).toMatchObject({ feeling: 'hates', target: { kind: 'event', topic: 'the-fire' } });
  });

  it('ends one, and neutral ends them all', () => {
    expect(statement('make Bram stop trusting Tansy')).toMatchObject({ act: 'end', feeling: 'trusts', target: thing('tansy') });
    expect(statement('make Bram stop being wary of Hale')).toMatchObject({ act: 'end', feeling: 'wary of' });
    expect(statement('make Bram neutral toward Hale')).toMatchObject({ act: 'end', feeling: 'neutral', target: thing('hale') });
    expect(errors({ does: 'make Bram stop being neutral toward Hale' })).toEqual([expect.stringContaining('[parse.stop-neutral]')]);
  });

  it('still reads the other `make` statements', () => {
    expect(statement('make Bram stop remembering')).toMatchObject({ kind: 'set-remembering' });
    expect(statement('make Bram know the-plan')).toMatchObject({ kind: 'know' });
  });

  it('refuses a thing, and a person with no inner life', () => {
    expect(errors({ does: 'make the bell trust Tansy' })).toEqual([expect.stringContaining('[analysis.feeling-not-person]')]);
    expect(errors({ does: 'make Hale trust Tansy' })).toEqual([expect.stringContaining('[analysis.feeler-not-character] `Hale`')]);
  });
});

describe('a trait that changes what its carrier feels', () => {
  const touchy = '\ndefine trait touchy\n  on the player touching\n    make it dislike the player\n';
  const carried = (kind: string) => `${touchy}\ncreate Cy\n  a ${kind}, touchy\n  in the Kitchen\n`;

  it('is refused on a carrier with no inner life', () => {
    expect(errors({ top: carried('person') })).toEqual([expect.stringMatching(/feeler-not-character.*`Cy`.*mood calm/)]);
    expect(errors({ top: carried('thing, singular') })).toEqual([expect.stringMatching(/feeler-not-character.*`Cy`.*Only a person/)]);
    expect(errors({ top: `${carried('person')}  mood calm\n` })).toEqual([]);
  });
});

describe('a feeling in a condition (change 31)', () => {
  const condition = (text: string) => built({ top: `\ndefine condition asked: ${text}\n` }).conditions.find((c) => c.name === 'asked')!.condition;
  const trusts = { kind: 'feels', subject: entity('bram'), feeling: 'trusts', target: thing('tansy') };

  it('holds at any strength, and takes `not` where English puts it', () => {
    expect(condition('Bram trusts Tansy')).toEqual(trusts);
    expect(condition('Bram does not trust Tansy')).toEqual({ kind: 'not', operand: trusts });
    expect(condition('Bram is not wary of Tansy')).toEqual({ kind: 'not', operand: { ...trusts, feeling: 'wary of' } });
    expect(condition('Bram is neutral toward Tansy and Bram hates the-fire')).toMatchObject({
      kind: 'and', operands: [{ feeling: 'neutral' }, { feeling: 'hates', target: { kind: 'event', topic: 'the-fire' } }],
    });
  });

  it('refuses a strength', () => {
    for (const text of ['Bram strongly trusts Tansy', 'Bram is very wary of Tansy']) {
      expect(errors({ top: `\ndefine condition asked: ${text}\n` }), text).toEqual([expect.stringContaining('[parse.feeling-condition-strength]')]);
    }
  });

  it('two feelings toward one target can both hold, so two lines on them overlap; neutral excludes each', () => {
    const topics = (one: string, two: string) => `\ndefine topics for Bram\n  about "the weather":\n    phrase done when Bram ${one} Tansy\n    phrase done when Bram ${two} Tansy\n`;
    expect(errors({ top: topics('likes', 'is wary of') })).toEqual([expect.stringContaining('[analysis.phrase-overlap]')]);
    expect(errors({ top: topics('likes', 'does not like') })).toEqual([]);
    expect(errors({ top: topics('likes', 'is neutral toward') })).toEqual([]);
  });
});

describe('whose mood it is (change 30)', () => {
  it('names the person, in any block', () => {
    expect(statement("change Tansy's mood to angry")).toEqual({ kind: 'change-mood', person: entity('tansy'), mood: 'angry' });
  });

  it('refuses a word that is no mood, a thing, and a person with no inner life', () => {
    expect(errors({ does: "change Tansy's mood to jubilant" })).toEqual([expect.stringContaining('[analysis.unknown-mood-word]')]);
    expect(errors({ does: "change the bell's mood to angry" })).toEqual([expect.stringContaining('[analysis.feeling-not-person]')]);
    expect(errors({ does: "change Hale's mood to angry" })).toEqual([expect.stringContaining('[analysis.feeler-not-character] `Hale`')]);
  });
});

describe('the forms that went', () => {
  it('`feels` is refused with the line to write', () => {
    expect(errors({ bram: '  feels wary of Tansy' })).toEqual(['[parse.removed-feels] Write the feeling without `feels`: `is wary of Tansy`.']);
    expect(errors({ bram: '  feels dislikes toward the cold soup' })).toEqual(['[parse.removed-feels] Write the feeling without `feels`: `dislikes the cold soup`.']);
    expect(errors({ top: '\ndefine condition asked: Bram feels trusts toward Tansy\n' })).toEqual(['[parse.removed-feels] Write the feeling without `feels`: `trusts Tansy`.']);
  });

  it('a mood and a feeling with nobody named are refused, with the name of whoever the block is for', () => {
    const inBram = (line: string) => ({ bram: `\n  on the player touching\n    ${line}` });
    expect(errors(inBram('change mood to angry'))).toEqual(["[analysis.removed-change-mood] Name whose mood it is: `change Bram's mood to angry`."]);
    expect(errors(inBram('change feeling toward Tansy to wary of'))).toEqual([expect.stringContaining('`make Bram wary of Tansy`')]);
  });

  it('in a trait the mood is `its`', () => {
    const top = '\ndefine trait touchy\n  on the player touching\n    change mood to angry\n';
    expect(errors({ top })).toEqual(['[analysis.removed-change-mood] Name whose mood it is: `change its mood to angry`.']);
    expect(errors({ top: top.replace('change mood', 'change its mood') })).toEqual([]);
  });
});
