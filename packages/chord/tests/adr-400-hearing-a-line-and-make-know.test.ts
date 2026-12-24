/**
 * The two forms by which a character learns from a line: `after hearing
 * <phrase-key>` and `make <character> know <topic>`. Every assertion reads
 * the compiled IR or the diagnostic list.
 *
 * Public interface: none (test module).
 * Owner context: `@sharpee/chord` tests.
 *
 * References: ADR-400 D12.
 */
import { describe, expect, it } from 'vitest';
import { compile } from '../src';

const CLAUSE = `  after hearing vey-names-price
    make Orrin know the price, told
  end after
`;

/** A story whose Orrin carries `clause`, and whose Vey says `vey-names-price`. */
const story = (clause: string = CLAUSE) => `story
  title: Refectory
  authors:
    T
  id: refectory
  story-version: 0.0.1

define sound tolling

create the Refectory
  a room

  Benches.

create the bell
  a thing, singular
  in the Refectory

  A bell.

create Vey
  a person, proper
  in the Refectory

  The keeper.

create Orrin
  a person, proper
  in the Refectory
  mood calm

  A lay brother.

${clause}
create Alex
  a person
  playable
  starts in the Refectory

  You.

before the game starts
  change the player to Alex
end before

define phrase vey-names-price
  "Here is my price," says Vey.
end phrase
`;

const errorsOf = (source: string) => compile(source).diagnostics.filter((d) => d.severity === 'error').map((d) => d.code);
const clausesOf = (source: string) => compile(source).ir.entities.find((e) => e.id === 'orrin')!.onClauses;
/** The clause body around one statement. */
const saying = (statement: string) => story(CLAUSE.replace('make Orrin know the price, told', statement));

describe('after hearing <phrase-key>', () => {
  it('lowers to a clause that names the line, with no sound and no actor', () => {
    expect(errorsOf(story())).toEqual([]);
    const [clause] = clausesOf(story());
    expect(clause).toMatchObject({ clauseKind: 'after', action: 'hearing', binding: 'self', actor: null, line: 'vey-names-price' });
    expect(clause.sound).toBeUndefined();
    expect(clause.id).toContain('vey-names-price');
  });

  it('keeps the clause modifiers', () => {
    const [clause] = clausesOf(story(CLAUSE.replace('vey-names-price', 'vey-names-price, once')));
    expect(clause).toMatchObject({ line: 'vey-names-price', once: true });
  });

  it.each([
    ['a key that names no phrase', CLAUSE.replace('vey-names-price', 'vey-names-prize'), 'analysis.missing-phrase'],
    ['a sound without its article', CLAUSE.replace('vey-names-price', 'tolling'), 'analysis.hearing-needs-article'],
    ['a written actor', CLAUSE.replace('hearing', 'Orrin hearing'), 'analysis.hearing-actor'],
    ['`on` in place of `after`', CLAUSE.replace('after hearing', 'on hearing').replace('end after', 'end on'), 'analysis.hearing-after-only'],
  ])('refuses %s', (_name, clause, code) => {
    expect(errorsOf(story(clause))).toEqual([code]);
  });

  it('refuses a block that is not a person', () => {
    const onTheBell = story('').replace('  A bell.\n', `  A bell.\n\n${CLAUSE}`);
    expect(errorsOf(onTheBell)).toEqual(['analysis.hearing-line-not-person']);
  });
});

describe('make <character> know <topic>', () => {
  const statementOf = (source: string) => clausesOf(source)[0].body[0];

  it('lowers with the written source, and `believes` for an unwritten confidence', () => {
    expect(statementOf(story())).toMatchObject({
      kind: 'know', character: { kind: 'entity', id: 'orrin' }, topic: 'price', source: 'told', confidence: 'believes',
    });
  });

  it('takes the slots in either order, and `told` for an unwritten source', () => {
    expect(statementOf(saying('make Orrin know the price, certain, witnessed'))).toMatchObject({ source: 'witnessed', confidence: 'certain' });
    expect(statementOf(saying('make Orrin know the price'))).toMatchObject({ source: 'told', confidence: 'believes' });
  });

  it('takes a trailing `when`', () => {
    expect(statementOf(saying('make Orrin know the price, told when Orrin can see Vey'))).toMatchObject({
      topic: 'price', source: 'told', stmtWhen: expect.objectContaining({ kind: expect.any(String) }),
    });
  });

  it('refuses someone who is not a character', () => {
    expect(errorsOf(saying('make Vey know the price'))).toEqual(['analysis.know-not-character']);
    expect(errorsOf(saying('make the bell know the price'))).toEqual(['analysis.know-not-character']);
    expect(errorsOf(saying('make the player know the price'))).toEqual(['analysis.know-not-character']);
  });

  it('refuses someone who is not a character in a conversation\'s beat', () => {
    const talk = (who: string) => `${story()}
define conversation the-bargain for Orrin
  about "the page"
  beat:
    phrase vey-names-price
    make ${who} know the price
  conclusion:
    phrase vey-names-price
end conversation
`;
    expect(errorsOf(talk('Orrin'))).toEqual([]);
    expect(errorsOf(talk('Vey'))).toEqual(['analysis.know-not-character']);
  });

  it.each([
    ['make Orrin know', 'parse.make-topic'],
    ['make Orrin know the price, loudly', 'analysis.unknown-know-slot'],
    ['make Orrin know the price, confided', 'analysis.unknown-know-slot'],
    ['make Orrin know the price, told, witnessed', 'analysis.know-slot-duplicate'],
    ['make Orrin juggle the bell', 'parse.make-verb'],
  ])('refuses `%s`', (statement, code) => {
    expect(errorsOf(saying(statement))).toContain(code);
  });
});
