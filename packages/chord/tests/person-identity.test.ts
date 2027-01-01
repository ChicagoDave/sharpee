/**
 * person-identity.test.ts — names, compile side. ADR-423 changes 1, 3 and 4:
 * the article on the `create` line, a name with or without its article, and a
 * list of rooms as a section. ADR-242 D5, D7: `pronouns <word>` is a person line
 * resolving against the standard four sets or a `define pronouns` set
 * (nearest-match suggestion on a miss, no injected default per ruled
 * Q-2); a `define pronouns <name>` block collects five named case
 * rows into `ir.pronounSets`. REAL-PATH: real parse → analyze pipeline
 * throughout; IR shape asserted, not just "compiled".
 */
import { describe, expect, it } from 'vitest';
import { compile } from '../src';

const story = (body: string) => `story
  title: Estate
  authors:
    T
  id: estate
  story-version: 0.0.1

create Alex
  a person
  playable

before the game starts
  change the player to Alex

create the Hall
  a room

  A hall.

${body}`;

const ZE_BLOCK = `define pronouns ze
  subject ze
  object zir
  possessive zir
  possessive-pronoun zirs
  reflexive zirself
`;

const compiled = (body: string) => {
  const result = compile(story(body));
  expect(result.diagnostics.filter((d) => d.code !== 'analysis.missing-ifid')).toEqual([]);
  return result.ir;
};

const codesOf = (body: string) => compile(story(body)).diagnostics.map((d) => d.code);

describe('the article on the `create` line (ADR-423 change 1)', () => {
  const errors = (body: string) => compile(story(body)).diagnostics.filter((d) => d.severity === 'error').map((d) => d.code);
  const warnings = (body: string) => compile(story(body)).diagnostics.filter((d) => d.code === 'analysis.person-created-with-the');

  it.each([
    ['create a coin', 'coin', 'a'],
    ['create an urn', 'urn', 'an'],
    ['create the crown', 'crown', 'the'],
    ['create some salt', 'salt', 'some'],
    ['create Excalibur', 'excalibur', null],
  ])('%s carries its own article, and the name has none of it', (line, id, article) => {
    const entity = compiled(`${line}\n  a thing, singular\n  in the Hall\n`).entities.find((e) => e.id === id)!;
    expect(entity.article).toBe(article);
  });

  it('`proper` is refused, with the line to write', () => {
    const found = compile(story('create the Slate\n  a person, proper\n  in the Hall\n')).diagnostics.filter((d) => d.code === 'analysis.removed-proper');
    expect(found).toHaveLength(1);
    expect(found[0].message).toContain('`create Slate`');
  });

  it('a person created with `the` gets one warning that says what is printed, and how to write it for `a`', () => {
    const found = warnings('create the zookeeper\n  a person\n  in the Hall\n');
    expect(found).toHaveLength(1);
    expect(found[0].severity).toBe('warning');
    expect(found[0].message).toContain('"the zookeeper"');
    expect(found[0].message).toContain('`create a zookeeper`');
  });

  it('a person created with `a` or with no article gets no warning, and nor does a thing created with `the`', () => {
    expect(warnings('create a zookeeper\n  a person\n  in the Hall\n')).toEqual([]);
    expect(warnings('create Slate\n  a person\n  in the Hall\n')).toEqual([]);
    expect(warnings('create the crown\n  a thing, singular\n  in the Hall\n')).toEqual([]);
  });

  it('a thing says singular or plural whatever its article, and plural after a is refused', () => {
    expect(errors('create a coin\n  a thing\n  in the Hall\n')).toContain('analysis.singular-plural-missing');
    expect(errors('create a coins\n  a thing, plural\n  in the Hall\n')).toContain('analysis.plural-after-a');
    expect(errors('create some coins\n  a thing, plural\n  in the Hall\n')).toEqual([]);
  });
});

describe('a name with or without its article (ADR-423 change 3)', () => {
  const placed = (line: string) => compiled(`create a coin\n  a thing, singular\n  ${line}\n`).entities.find((e) => e.id === 'coin')!.placement;
  const config = (body: string, id: string) => compiled(body).entities.find((e) => e.id === id)!.traits.flatMap((t) => t.config);

  it('a placement reads the same with no article', () => {
    const bare = { ...placed('in Hall')!, span: null };
    expect(bare).toEqual({ ...placed('in the Hall')!, span: null });
    expect(JSON.stringify(bare)).toContain('"hall"');
  });

  it('a trait field that holds a thing takes a name with no article (fault 65)', () => {
    const body = (name: string) => `define trait hungry
  data
    food: entity

create a goat
  a person, hungry with food ${name}
  in the Hall

create a bag of feed
  a thing, singular of bags of feed
  in the Hall
`;
    expect(config(body('bag of feed'), 'goat')).toEqual([{ key: 'food', value: 'bag of feed', valueKind: 'name' }]);
    expect(config(body('bag of feed'), 'goat')).toEqual(config(body('the bag of feed'), 'goat'));
  });

  it.each(['iron key', 'the iron key'])('`lockable with %s` names the key', (name) => {
    const body = `create a chest
  a container, singular, openable, lockable with ${name}
  in the Hall

create an iron key
  a thing, singular
  in the Hall
`;
    expect(config(body, 'chest')).toEqual([{ key: '', value: 'iron key', valueKind: 'name' }]);
  });

  it.each(['the bell', 'bell'])('a machine reads `when touching %s` as an act on a thing (fault 273)', (name) => {
    const ir = compiled(`create a bell
  a thing, singular
  in the Hall

define machine alarm
  starts quiet
  state quiet
    when touching ${name}: ringing
  state ringing, terminal
`);
    expect(JSON.stringify(ir)).toContain('"kind":"action"');
  });
});

describe('a list of rooms is a section (ADR-423 change 4)', () => {
  it('`route` gives the rooms to `patrol` in the order written, with or without articles', () => {
    const ir = compiled(`create Mill Road
  a room

  A road.

create a guard
  a person, patrol with wait-turns 2
  route
    the Hall
    Mill Road
  in the Hall
`);
    const patrol = ir.entities.find((e) => e.id === 'guard')!.traits.find((t) => t.name === 'patrol')!;
    expect(patrol.config.find((c) => c.key === 'route')).toEqual({ key: 'route', value: '', valueKind: 'list', values: ['hall', 'mill-road'] });
  });

  it('`allowed-rooms` gives its rooms to `wanderer`', () => {
    const ir = compiled('create a guard\n  a person, wanderer\n  allowed-rooms\n    the Hall\n  in the Hall\n');
    const wanderer = ir.entities.find((e) => e.id === 'guard')!.traits.find((t) => t.name === 'wanderer')!;
    expect(wanderer.config).toEqual([{ key: 'allowed-rooms', value: '', valueKind: 'list', values: ['hall'] }]);
  });

  it('a setting with no value after it is refused', () => {
    expect(codesOf('define trait hungry\n  data\n    food: entity\n\ncreate a goat\n  a person, hungry with food\n  in the Hall\n')).toContain('parse.config-value');
  });

  it('a section on a block whose words take none is refused, and so is the bracketed list', () => {
    expect(codesOf('create the guard\n  a person\n  route\n    the Hall\n  in the Hall\n')).toContain('analysis.room-list-host');
    expect(codesOf('create the guard\n  a person, patrol with route [the Hall]\n  in the Hall\n')).toContain('parse.removed-bracketed-list');
  });
});

describe('`pronouns <word>` person line (ADR-242 D5)', () => {
  it('a standard set round-trips onto the IR entity', () => {
    const ir = compiled(`create Mrs Kettle
  a person
  pronouns she
  in the Hall
`);
    expect(ir.entities.find((e) => e.id === 'mrs-kettle')!.pronouns).toBe('she');
  });

  it('an unknown word is rejected with a nearest-match suggestion (AC-6)', () => {
    const result = compile(story(`create Tobias
  a person
  pronouns shee
  in the Hall
`));
    const diag = result.diagnostics.find((d) => d.code === 'analysis.unknown-pronouns')!;
    expect(diag).toBeDefined();
    expect(diag.message).toContain('did you mean `she`?');
  });

  it('a duplicate `pronouns` line is rejected (AC-6)', () => {
    expect(codesOf(`create Tobias
  a person
  pronouns he
  pronouns they
  in the Hall
`)).toContain('analysis.pronouns-duplicate');
  });

  it('`pronouns` on a non-person is rejected', () => {
    expect(codesOf(`create a lantern
  a container, singular
  pronouns she
  in the Hall
`)).toContain('analysis.pronouns-person-only');
  });

  it('a malformed line (two words) is a parse error', () => {
    expect(codesOf(`create Tobias
  a person
  pronouns she her
  in the Hall
`)).toContain('parse.pronouns-word');
  });
});

describe('`define pronouns` named sets (ADR-242 D7, ruled Q-1)', () => {
  it('a five-row block collects into ir.pronounSets and a person `pronouns` line resolves against it', () => {
    const ir = compiled(`create Kit
  a person
  pronouns ze
  in the Hall

${ZE_BLOCK}`);
    expect(ir.pronounSets).toEqual([
      {
        name: 'ze',
        forms: { subject: 'ze', object: 'zir', possessive: 'zir', possessivePronoun: 'zirs', reflexive: 'zirself' },
        span: expect.anything(),
      },
    ]);
    expect(ir.entities.find((e) => e.id === 'kit')!.pronouns).toBe('ze');
  });

  it('a set declared after the person that uses it still resolves (pass-1 collection)', () => {
    const ir = compiled(`${ZE_BLOCK}
create Kit
  a person
  pronouns ze
  in the Hall
`);
    expect(ir.entities.find((e) => e.id === 'kit')!.pronouns).toBe('ze');
  });

  it('a missing case row is rejected, naming the row (AC-6)', () => {
    const result = compile(story(`define pronouns ze
  subject ze
  object zir
  possessive zir
  reflexive zirself
`));
    const diag = result.diagnostics.find((d) => d.code === 'analysis.pronoun-set-rows')!;
    expect(diag).toBeDefined();
    expect(diag.message).toContain('possessive-pronoun');
  });

  it('a duplicate case row is rejected (AC-6)', () => {
    expect(codesOf(`define pronouns ze
  subject ze
  subject zey
  object zir
  possessive zir
  possessive-pronoun zirs
  reflexive zirself
`)).toContain('analysis.pronoun-set-duplicate-row');
  });

  it('a set name shadowing a standard word is rejected (AC-6)', () => {
    expect(codesOf(`define pronouns she
  subject she
  object her
  possessive her
  possessive-pronoun hers
  reflexive herself
`)).toContain('analysis.pronoun-set-shadows');
  });

  it('a duplicate set name is rejected and emits one manifest entry', () => {
    const result = compile(story(`${ZE_BLOCK}
${ZE_BLOCK}`));
    expect(result.diagnostics.map((d) => d.code)).toContain('analysis.duplicate-pronoun-set');
    expect(result.ir.pronounSets).toHaveLength(1);
  });

  it('an unrecognized body line and an `end pronouns` are parse errors', () => {
    expect(codesOf(`define pronouns ze
  subjective ze
end pronouns
`)).toEqual(expect.arrayContaining(['parse.pronouns-body', 'parse.removed-end-line']));
  });
});
