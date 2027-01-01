/**
 * default-responses.test.ts — ADR-423 change 9: the `default responses` block
 * of a story's own action, from source to IR, and what the compiler refuses in
 * one.
 *
 * Behavior Statement — compiling `default responses`
 *   DOES: writes one `defaultResponses` entry for each heading, with the phrase
 *         named under it, or a key under which the text written there is
 *         registered; records a use for each phrase named.
 *   WHEN: the block stands in a `define action`.
 *   BECAUSE: an action's stock lines are its own and none of them is a clause.
 *   REJECTS WHEN: a heading is unknown, repeated or empty; a phrase has a
 *                 condition or a value; two things stand under one heading;
 *                 the block stands where only grammar may; an action has
 *                 clauses and bare lines.
 *
 * Public interface: none — a test module. Owner context: `@sharpee/chord`.
 */
import { describe, expect, it } from 'vitest';
import { compile } from '../src';

const storyOf = (block: string): string => `story
  title: T
  authors:
    N
  id: t
  story-version: 0.0.1

create the Barn
  a room

  A barn.

create Alex
  a person
  playable
  starts in the Barn

  You.

before the game starts
  change the player to Alex

define phrases en-US
  no-mending:
    That needs no mending.
  mended:
    Mended.

define action mending
  grammar
    mend the target
${block}`;

const errorsOf = (block: string): string[] =>
  compile(storyOf(block)).diagnostics.filter((d) => d.severity === 'error').map((d) => d.code);

describe('a `default responses` block', () => {
  const BLOCK = `
  default responses
    nothing named:
      Mend what?
    out of reach:
      You can't quite reach {the target}.
      It is too high.
    no answer:
      phrase no-mending
`;

  it('becomes one entry for each heading, in the order written', () => {
    const { ok, ir } = compile(storyOf(BLOCK));
    expect(ok).toBe(true);
    expect(ir.actions[0].defaultResponses.map(({ case: one, phraseKey }) => [one, phraseKey])).toEqual([
      ['nothing-named', 'action.mending.nothing-named'],
      ['out-of-reach', 'action.mending.out-of-reach'],
      ['no-answer', 'no-mending'],
    ]);
  });

  it('registers text written under a heading, its markers included', () => {
    const table = compile(storyOf(BLOCK)).ir.phrases.locales['en-US'];
    expect(table['action.mending.nothing-named'].variants[0].text).toBe('Mend what?');
    expect(table['action.mending.out-of-reach'].variants[0]).toMatchObject({
      text: "You can't quite reach {the target}. It is too high.",
      markers: ['the target'],
    });
  });

  it('records a use of a phrase named under a heading, fired by the action (ADR-415)', () => {
    const uses = compile(storyOf(BLOCK)).ir.phrases.uses.filter((use) => use.name === 'no-mending');
    expect(uses).toMatchObject([{ phrase: 'no-mending', place: 'line', firedBy: { kind: 'action', name: 'mending' }, span: { line: 40 } }]);
  });

  it('leaves the list empty for an action with no block', () => {
    expect(compile(storyOf('  phrase mended\n')).ir.actions[0].defaultResponses).toEqual([]);
  });

  it('keeps the same text for two actions apart', () => {
    const two = `  default responses\n    nothing named:\n      Mend what?\n\ndefine action darning\n  grammar\n    darn the target\n  default responses\n    nothing named:\n      Darn what?\n`;
    const { ok, ir } = compile(storyOf(two));
    expect(ok).toBe(true);
    const table = ir.phrases.locales['en-US'];
    expect([table['action.mending.nothing-named'], table['action.darning.nothing-named']].map((one) => one.variants[0].text)).toEqual(['Mend what?', 'Darn what?']);
  });
});

describe('what a `default responses` block refuses', () => {
  const under = (lines: string) => `  default responses\n${lines}`;

  it.each([
    ['a heading that is none of the three', under('    nobody there:\n      phrase no-mending\n'), ['parse.default-response-heading']],
    ['words after a heading on its line', under('    no answer: no-mending\n'), ['parse.default-response-heading']],
    ['a heading with nothing under it', under('    nothing named:\n    no answer:\n      phrase no-mending\n'), ['parse.default-response-text']],
    ['one heading twice', under('    no answer:\n      phrase no-mending\n    no answer:\n      phrase mended\n'), ['parse.default-response-twice']],
    ['a phrase with a condition', under('    no answer:\n      phrase no-mending when Alex is in the Barn\n'), ['parse.default-response-text']],
    ['a phrase with a value', under('    no answer:\n      phrase no-mending with who = Alex\n'), ['parse.default-response-text']],
    ['a phrase with a `while`', under('    no answer:\n      phrase no-mending while Alex is in the Barn\n'), ['parse.default-response-text']],
    ['a phrase with a word after a comma', under('    no answer:\n      phrase no-mending, cycling\n'), ['parse.default-response-text']],
    ['a `phrase` line with no name', under('    nothing named:\n      Mend what?\n    no answer:\n      phrase 12\n'), ['parse.default-response-text']],
    ['words after `default responses`', '  default responses here\n    no answer:\n      phrase no-mending\n', ['parse.default-responses']],
    ['one heading in two blocks', under('    no answer:\n      phrase no-mending\n') + under('    no answer:\n      phrase mended\n'), ['parse.default-response-twice']],
    ['two phrases under one heading', under('    no answer:\n      phrase no-mending\n      phrase mended\n'), ['parse.default-response-text']],
    ['a phrase nobody wrote', under('    no answer:\n      phrase no-such-line\n'), ['analysis.missing-phrase']],
  ])('%s', (_what, block, codes) => {
    expect(errorsOf(block)).toEqual(codes);
  });

  it('a block with no heading', () => {
    expect(errorsOf('  default responses\n')).toEqual(['parse.default-responses']);
  });

  it('a bare line in an action with clauses, and not one in an action without', () => {
    const clause = '\n  on the player mending while Alex is in the Barn\n    phrase mended\n';
    expect(errorsOf(`  phrase mended\n${clause}`)).toEqual(['analysis.action-bare-lines']);
    expect(errorsOf('  phrase mended\n')).toEqual([]);
    expect(errorsOf(clause)).toEqual([]);
    expect(errorsOf(`  phrase mended\n${clause.replace('on the', 'after the')}`)).toEqual(['analysis.action-bare-lines']);
  });
});
