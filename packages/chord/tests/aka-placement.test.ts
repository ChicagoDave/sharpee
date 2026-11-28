/**
 * aka-placement.test.ts — a block's aka words are part of its head line,
 * through the real parse → analyze pipeline.
 *
 * `create the jars aka crocks, pots` names the words after the name; the
 * `create` line holds nothing else, the kind leads the block's lines, and
 * the rest of the block is in any order (David, 2026-11-28). A `rooms`
 * group's line takes them the same way. An `aka` line in a block's body is
 * `parse.removed-aka-line`, and a comma on the head, a kind or `, aka`
 * after it, is `parse.removed-folded-kind`, each at its own span; what they
 * hold is still read, so nothing downstream reports it again. Each accepted
 * form asserts the words the IR gives the entity.
 */
import { describe, expect, it } from 'vitest';
import { compile } from '../src';

const HEADER = 'story\n  title: Aka\n  authors:\n    T\n  id: aka\n  story-version: 0.0.1\n\n';

const WORLD = `create the Hall
  a room

  A hall.

create Alex
  a person
  playable
  starts in the Hall

  You.

before the game starts
  change the player to Alex
end before

`;

const compileStory = (block: string) => compile(HEADER + WORLD + block);

/** The aka words the IR gives the entity whose name is `name`. */
function akaOf(block: string, name: string): string[] | undefined {
  return compileStory(block).ir?.entities.find((e) => e.name === name)?.aka;
}

function errors(block: string) {
  return compileStory(block).diagnostics.filter((d) => d.severity === 'error');
}

/** The 1-based line of `text` within the compiled source. */
function lineOf(block: string, text: string): number {
  return (HEADER + WORLD + block).split('\n').findIndex((l) => l.trim() === text) + 1;
}

const ON_HEAD = `create the jars aka crocks, pots
  a thing, plural
  in the Hall

  Glazed jars stopped with corks.
`;

const GROUP = `create the Cells
  a region

  rooms Cell 1 to 3 aka cell

    A bare cell.
`;

const AKA_LINE = `create the jars
  a thing, plural
  aka crocks
  in the Hall

  Glazed jars stopped with corks.
`;

const AKA_LINE_UNDER_HEAD_AKA = `create the jars aka crocks
  a thing, plural
  aka pots
  in the Hall

  Glazed jars stopped with corks.
`;

const COMMA_AKA = `create the jars, aka crocks
  a thing, plural
  in the Hall

  Glazed jars stopped with corks.
`;

const GROUP_AKA_LINE = `create the Cells
  a region

  rooms Cell 1 to 3
    aka cell

    A bare cell.
`;

describe('aka words on the head line', () => {
  it('`create the jars aka crocks, pots` names the aka words, and the kind leads the block', () => {
    expect(errors(ON_HEAD)).toEqual([]);
    expect(akaOf(ON_HEAD, 'jars')).toEqual(['crocks', 'pots']);
  });

  it('the name stops at `aka`', () => {
    const jars = compileStory(ON_HEAD).ir?.entities.find((e) => e.name === 'jars');
    expect(jars).toBeDefined();
  });

  it('`rooms Cell 1 to 3 aka cell` gives every room of the group the aka word', () => {
    expect(errors(GROUP)).toEqual([]);
    expect(['Cell 1', 'Cell 2', 'Cell 3'].map((n) => akaOf(GROUP, n))).toEqual([['cell'], ['cell'], ['cell']]);
  });

  it('`create the jars aka` with no word is parse.aka-words', () => {
    const codes = errors('create the jars aka\n  a thing, plural\n  in the Hall\n\n  Glazed jars.\n').map((d) => d.code);
    expect(codes).toContain('parse.aka-words');
  });
});

const FOLDED_KIND = `create the jars, a thing, plural
  in the Hall

  Glazed jars stopped with corks.
`;

describe('removed: the aka line and the folded kind', () => {
  it('an aka line in the body is refused at its own line, and its words are kept', () => {
    const found = errors(AKA_LINE);
    expect(found.map((d) => d.code)).toEqual(['parse.removed-aka-line']);
    expect(found[0].span.line).toBe(lineOf(AKA_LINE, 'aka crocks'));
    expect(found[0].message).toContain('`create the jars aka crocks, pots`');
    expect(akaOf(AKA_LINE, 'jars')).toEqual(['crocks']);
  });

  it('an aka line under a head that already has aka words is refused', () => {
    const found = errors(AKA_LINE_UNDER_HEAD_AKA);
    expect(found.map((d) => d.code)).toEqual(['parse.removed-aka-line']);
    expect(found[0].span.line).toBe(lineOf(AKA_LINE_UNDER_HEAD_AKA, 'aka pots'));
  });

  it('`create the jars, aka crocks` is refused on the head, and the words are kept', () => {
    const found = errors(COMMA_AKA);
    expect(found.map((d) => d.code)).toEqual(['parse.removed-folded-kind']);
    expect(found[0].span.line).toBe(lineOf(COMMA_AKA, 'create the jars, aka crocks'));
    expect(akaOf(COMMA_AKA, 'jars')).toEqual(['crocks']);
  });

  it("a room group's aka line is refused, naming the `rooms` line", () => {
    const found = errors(GROUP_AKA_LINE);
    expect(found.map((d) => d.code)).toEqual(['parse.removed-aka-line']);
    expect(found[0].span.line).toBe(lineOf(GROUP_AKA_LINE, 'aka cell'));
    expect(found[0].message).toContain('`rooms Cell 1 to 3 aka cell`');
  });

  it('`create the jars, a thing, plural` is refused on the head alone, and the kind is still read', () => {
    const found = errors(FOLDED_KIND);
    expect(found.map((d) => d.code)).toEqual(['parse.removed-folded-kind']);
    expect(found[0].span.line).toBe(lineOf(FOLDED_KIND, 'create the jars, a thing, plural'));
    expect(found[0].message).toContain('the kind goes on the next line');
  });
});
