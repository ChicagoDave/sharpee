/**
 * phrase-uses.test.ts — the phrase table says where each phrase is written
 * and every place its name is used, and the errors about a name sit on the
 * name (ADR-415 D1, D2, D9, D10, and the compiler's half of D11).
 *
 * The story under test is `test-stories/stationer/`, compiled from disk
 * through the real compiler with its three imported files. Every row below
 * was written from the story's source, not from the compiler's output.
 *
 * Public interface: test suite only.
 * Owner context: @sharpee/chord compile pipeline.
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { compile } from '../src';
import type { IRPhrase, IRPhraseUse, Span } from '../src';

const DIR = resolve(__dirname, '../../../test-stories/stationer');
const MAIN = 'stationer.story';

const read = (file: string): string => readFileSync(resolve(DIR, file), 'utf8');
const result = compile(read(MAIN), { importResolver: (path) => read(path) });
const phrases = result.ir.phrases;
const table = phrases.locales['en-US'];

/** The source a single-line span covers, read from the file the span names. */
function covered(span: Span): string {
  expect(span.endLine).toBe(span.line);
  const line = read(span.file ?? MAIN).split('\n')[span.line - 1];
  return line.slice(span.column - 1, span.endColumn - 1);
}

/** One use as a readable row: file, line, name, the text it prints, the thing, what fires it, the text a marker stands in. */
function row(use: IRPhraseUse): string {
  const fired = use.firedBy
    ? use.firedBy.kind === 'topic'
      ? 'topic'
      : use.firedBy.kind === 'action'
        ? `action ${use.firedBy.name}`
        : `${use.firedBy.kind} ${use.firedBy.action}`
    : '-';
  const name = use.phrase === use.name ? use.name : `${use.name} => ${use.phrase}`;
  const where = `${use.span.file ?? MAIN}:${use.span.line}`;
  return `${where} ${name} | ${use.owner ?? '-'} | ${fired}${use.place === 'marker' ? ` | in ${use.within}` : ''}`;
}

const s = (line: number, rest: string): string => `${MAIN}:${line} ${rest}`;

const EXPECTED_USES = [
  s(12, 'shop-blurb | - | -'),
  s(13, 'shop-prologue | - | -'),
  s(15, 'rank-clerk | - | -'),
  s(18, 'getting-hungry | - | -'),
  s(21, 'till-bell | - | on every-turn'),
  s(141, 'stamp-what | - | action stamping'),
  s(142, 'too-dark | - | action stamping'),
  s(143, 'need-stamp | - | action stamping'),
  s(144, 'only-paper | - | action stamping'),
  s(145, 'stamped-line | - | action stamping'),
  // A trait's clause belongs to no thing, so the bare name is reported.
  s(149, 'price-note | - | on touching'),
  s(155, 'till-bell | - | -'),
  s(160, 'opening-hours | - | -'),
  s(166, 'till-note | - | -'),
  s(174, 'door-shut | shop | -'),
  s(175, 'cellar-drop | shop | -'),
  s(178, 'window-card | shop | - | in shop.description'),
  s(179, 'street-noise | shop | - | in shop.description'),
  s(179, 'shelf-smell | shop | - | in shop.description'),
  s(182, 'clock-strike | shop | - | in shop.initial-description'),
  s(195, 'yard-fall | yard | -'),
  s(197, 'cat-glance | yard | - | in yard.description'),
  s(207, 'shelf-smell | bay-1 | - | in bays.bay-1-to-2.description'),
  s(219, 'till-bell | lamp | after switching_on'),
  s(221, 'late-hours | lamp | after switching_on'),
  s(228, 'clock-strike | rubber-stamp | - | in rubber-stamp.description'),
  s(240, 'price-note => price-list.price-note | price-list | on reading'),
  s(241, 'price-card | price-list | on reading'),
  s(251, 'price-note => till.price-note | till | after examining'),
  s(253, 'till-bell | till | after examining'),
  s(257, 'price-note => till.price-note | till | after opening'),
  s(258, 'till-bell | till | after opening'),
  s(269, 'drawer-contents | drawer | after opening'),
  s(270, 'till-bell | drawer | after opening'),
  s(280, 'need-stamp | ink-bottle | on taking'),
  s(284, 'need-stamp | ink-bottle | on dropping'),
  s(288, 'too-dark | ink-bottle | on pushing'),
  s(292, 'ink-everywhere | ink-bottle | after examining'),
  s(293, 'well-kept | ink-bottle | after examining'),
  s(303, 'guillotine-fall | guillotine | after pushing'),
  s(313, 'pell-patter | mr-pell | -'),
  s(314, 'pell-shrugged-off | mr-pell | -'),
  s(315, 'pell-quiet | mr-pell | -'),
  s(320, 'pell-hum | mr-pell | -'),
  s(321, 'pell-sorts | mr-pell | -'),
  s(325, 'pell-greeting | mr-pell | after examining'),
  s(330, 'nib-talk | mr-pell | topic'),
  '../stationer-outside.chord:14 post-slip | post-slip | on reading',
  'back-shelf.chord:15 dusty-label | dusty-box | after examining',
  'stockroom/ledger.chord:14 day-book-entry | day-book | on reading',
];

describe('the stationer story', () => {
  it('compiles with no error and no warning', () => {
    expect(result.diagnostics).toEqual([]);
  });

  it('records every place a name is used, once each, in source order', () => {
    expect(phrases.uses.map(row)).toEqual(EXPECTED_USES);
  });

  it('sites every use on exactly the name, without braces', () => {
    expect(phrases.uses.map((use) => covered(use.span))).toEqual(phrases.uses.map((use) => use.name));
  });

  it('sites markers on the second and third lines of a description at their own columns', () => {
    const inShop = phrases.uses.filter((use) => use.within === 'shop.description');
    expect(inShop.map((use) => [use.name, use.span.line, use.span.column, use.span.endColumn])).toEqual([
      ['window-card', 178, 4, 15],
      ['street-noise', 179, 17, 29],
      ['shelf-smell', 179, 36, 47],
    ]);
  });

  it('gives a use the same action its thing carries on the clause', () => {
    for (const entity of result.ir.entities) {
      const clauses = entity.onClauses.map((clause) => `${clause.clauseKind} ${clause.action}`);
      for (const use of phrases.uses) {
        if (use.owner !== entity.id || (use.firedBy?.kind !== 'on' && use.firedBy?.kind !== 'after')) continue;
        expect(clauses).toContain(`${use.firedBy.kind} ${use.firedBy.action}`);
      }
    }
  });
});

describe('where each phrase is written', () => {
  const named = Object.entries(table).filter(([, phrase]) => phrase.written !== undefined);
  const written = (key: string): string => {
    const phrase = table[key];
    return phrase.thing === undefined ? `${phrase.written}` : `${phrase.written} of ${phrase.thing}`;
  };

  it('says which of the four ways each phrase was written, and whose it is', () => {
    expect(written('price-note')).toBe('entry');
    expect(written('window-card')).toBe('block');
    expect(written('shelf-smell')).toBe('block');
    expect(written('price-list.price-note')).toBe('thing-block of price-list');
    expect(written('till.price-note')).toBe('inline of till');
  });

  it('names each author phrase at exactly its name, in the file that writes it', () => {
    for (const [key, phrase] of named) {
      expect(covered(phrase.nameSpan!)).toBe(phrase.name);
      expect(key).toBe(phrase.thing === undefined ? phrase.name : `${phrase.thing}.${phrase.name}`);
    }
    expect(table['shelf-smell'].nameSpan).toMatchObject({ file: 'back-shelf.chord', line: 4, column: 15 });
    expect(table['dusty-label'].nameSpan!.file).toBeUndefined();
    expect(table['post-slip'].nameSpan!.file).toBe('../stationer-outside.chord');
    expect(table['day-book-entry'].nameSpan!.file).toBe('stockroom/ledger.chord');
  });

  it('gives each text of an author phrase the span where it is written', () => {
    const lines = (key: string): number[] => table[key].variants.map((variant) => variant.span!.line);
    expect(lines('window-card')).toEqual([89, 91]);
    expect(lines('price-note')).toEqual([38]);
    expect(lines('price-list.price-note')).toEqual([237]);
    expect(lines('till.price-note')).toEqual([252]);
    for (const [, phrase] of named) {
      for (const variant of phrase.variants) expect(variant.span).toBeDefined();
    }
  });

  it('marks nothing the author did not name', () => {
    const unnamed = ['shop.description', 'shop.initial-description', 'lamp.detail', 'yard.entered', 'bays.bay-1-to-2.description'];
    for (const key of unnamed) {
      const phrase: IRPhrase = table[key];
      expect([key, phrase.name, phrase.nameSpan, phrase.thing, phrase.written]).toEqual([key, undefined, undefined, undefined, undefined]);
      expect(phrase.variants[0].span).toBeUndefined();
    }
  });

  it('carries the same fields on another locale and on a phrasebook entry', () => {
    const french = phrases.locales['fr-FR']['need-stamp'];
    expect([french.written, french.name, french.nameSpan!.line, french.variants[0].span!.line]).toEqual(['entry', 'need-stamp', 85, 86]);
    const voiced = result.ir.phrasebooks!.find((book) => book.name === 'counter-voice')!.entries!['price-note'];
    expect([voiced.written, voiced.name, voiced.nameSpan!.line, voiced.variants[0].span!.line]).toEqual(['entry', 'price-note', 134, 135]);
  });

  it('leaves no name span anywhere but the phrase tables', () => {
    const stray: string[] = [];
    const walk = (node: unknown, path: string): void => {
      if (node === null || typeof node !== 'object') return;
      for (const [key, value] of Object.entries(node)) {
        if (key === 'nameSpan') stray.push(path);
        walk(value, `${path}.${key}`);
      }
    };
    const { phrases: _phrases, phrasebooks: _phrasebooks, ...rest } = result.ir;
    walk(rest, 'ir');
    expect(stray).toEqual([]);
  });
});

/** Compile a one-off story and return each diagnostic as code, line and the text its span covers. */
function problems(source: string): string[] {
  return compile(source).diagnostics.map((d) => {
    const line = source.split('\n')[d.span.line - 1];
    return `${d.code} ${d.span.line} [${line.slice(d.span.column - 1, d.span.endColumn - 1)}]`;
  });
}

/** A rank, a hunger band, a channel returning a phrase and a channel record with two phrase members. */
function checkedPlaces(rank: string, band: string, whole: string, member: string, listed: string): string {
  return `story
  title: Checked
  authors:
    Test Story
  id: checked
  story-version: 0.0.1
  use scoring
    rank "Clerk" at 1 says ${rank}
  use hunger
    grows 1 each turn
    peckish at 50 says ${band}

define phrases en-US
  a-rank:
    Rank.
  a-band:
    Band.
  a-whole:
    Whole.
  a-member:
    Member.
  a-listed:
    Listed.

define channel hours
  mode replace
  return phrase ${whole} from bell-rung
end channel

define channel till
  mode event
  return record from till-rung
    note phrase ${member}
    notes list of phrase ${listed}
  end record
end channel

create the Shop
  a room

  A shop.

  after the player examining
    emit bell-rung
    emit till-rung
  end after

create Alex
  a person
  playable
  starts in the Shop

  You.

before the game starts
  change the player to Alex
end before
`;
}

describe('a name that no phrase has', () => {
  it('is checked at a rank, a hunger band and a channel return, and underlined at the name', () => {
    expect(problems(checkedPlaces('no-rank', 'no-band', 'no-whole', 'no-member', 'no-listed'))).toEqual([
      'analysis.missing-phrase 11 [no-band]',
      'analysis.missing-phrase 8 [no-rank]',
      'analysis.missing-phrase 27 [no-whole]',
      'analysis.missing-phrase 33 [no-member]',
      'analysis.missing-phrase 34 [no-listed]',
    ]);
  });

  it('records each of those places as a use when the name is defined', () => {
    const compiled = compile(checkedPlaces('a-rank', 'a-band', 'a-whole', 'a-member', 'a-listed'));
    expect(compiled.diagnostics).toEqual([]);
    expect(compiled.ir.phrases.uses.map((use) => [use.span.line, use.name])).toEqual([
      [8, 'a-rank'],
      [11, 'a-band'],
      [27, 'a-whole'],
      [33, 'a-member'],
      [34, 'a-listed'],
    ]);
  });
});

/** A story whose header names a phrase on the field's own line and on the line below it. */
function headed(description: string, prologue: string): string {
  return `story
  title: Headed
  authors:
    Test Story
  id: headed
  story-version: 0.0.1
  description: ${description}
  prologue:
    ${prologue}

define phrases en-US
  a-blurb:
    Blurb.
  an-opening:
    Opening.

create the Shop
  a room

  A shop.

create Alex
  a person
  playable
  starts in the Shop

  You.

before the game starts
  change the player to Alex
end before
`;
}

describe('a phrase named in the story header', () => {
  it('is underlined at the name when no phrase has it, on the field line or below it', () => {
    expect(problems(headed('no-blurb', 'no-opening'))).toEqual([
      'analysis.missing-phrase 9 [no-opening]',
      'analysis.missing-phrase 7 [no-blurb]',
    ]);
  });

  it('is recorded at the name when a phrase has it', () => {
    const compiled = compile(headed('a-blurb', 'an-opening'));
    expect(compiled.diagnostics).toEqual([]);
    expect(compiled.ir.phrases.uses.map((use) => [use.name, use.span.line, use.span.column, use.span.endColumn])).toEqual([
      ['a-blurb', 7, 16, 23],
      ['an-opening', 9, 5, 15],
    ]);
  });
});

/** A room whose third description line is `third`, with `extra` declared before it. */
function described(third: string, extra = ''): string {
  return `story
  title: Marked
  authors:
    Test Story
  id: marked
  story-version: 0.0.1
${extra}
create the Shop
  a room

  A shop with a counter.
  The wall is bare.
  ${third}

create Alex
  a person
  playable
  starts in the Shop

  You.

before the game starts
  change the player to Alex
end before
`;
}

describe('a marker that is wrong', () => {
  it('underlines an unbound marker at the name inside the braces, on its own line', () => {
    expect(problems(described('Over it {no-such} hangs.'))).toEqual(['analysis.unbound-marker 13 [no-such]']);
  });

  it('underlines a phrase named inside another phrase at the name', () => {
    const source = described(
      'A clock hangs there.',
      `
define phrase inner
  inner words
end phrase

define phrase outer
  Some words,
  more words,
  and {inner} at last.
end phrase
`,
    );
    expect(problems(source)).toEqual(['analysis.phrase-in-phrase 15 [inner]']);
  });

  it('underlines a verbatim phrase set into a description at the name', () => {
    const source = described(
      'A card reads {price-card} there.',
      `
define phrase price-card, verbatim
  Nibs 2d
end phrase
`,
    );
    expect(problems(source)).toEqual(['analysis.verbatim-marker 17 [price-card]']);
  });
});

/** A room with its own text under a story-wide name, a `room name`, and a name only a phrasebook supplies. */
const OWN_TEXT = `story
  title: Own Text
  authors:
    Test Story
  id: own-text
  story-version: 0.0.1

define phrases en-US
  way-shut:
    The way is shut.

define phrasebook side-voice
  only-booked:
    Booked.
end phrasebook

create the Shop
  a room
  east to the Yard
  east is blocked: way-shut

  A shop.

  room name:
    Front Shop

  phrase way-shut:
    The shop's own words.

  after the player examining
    phrase way-shut
    phrase only-booked
  end after

create the Yard
  a room
  west to the Shop

  A yard.

create Alex
  a person
  playable
  starts in the Shop

  You.

before the game starts
  change the player to Alex
end before
`;

describe('which text a use prints', () => {
  const compiled = compile(OWN_TEXT);

  it('is the thing’s own only on a clause line, and none when only a phrasebook has the name', () => {
    expect(compiled.diagnostics).toEqual([]);
    expect(compiled.ir.phrases.uses.map((use) => [use.span.line, use.name, use.phrase, use.owner])).toEqual([
      [20, 'way-shut', 'way-shut', 'shop'],
      [31, 'way-shut', 'shop.way-shut', 'shop'],
      [32, 'only-booked', undefined, 'shop'],
    ]);
  });

  it('marks a `room name` block as no phrase of the author’s', () => {
    const table = compiled.ir.phrases.locales['en-US'];
    expect(table['shop.way-shut'].written).toBe('thing-block');
    const roomName = table['shop.room-name'];
    expect([roomName.name, roomName.nameSpan, roomName.thing, roomName.written]).toEqual([undefined, undefined, undefined, undefined]);
    expect(roomName.variants[0].span).toBeUndefined();
  });
});

describe('a verbatim marker written twice', () => {
  it('underlines each of the two names', () => {
    const source = described(
      'A card reads {price-card} there, and {price-card} again.',
      `
define phrase price-card, verbatim
  Nibs 2d
end phrase
`,
    );
    const columns = compile(source).diagnostics.map((d) => [d.code, d.span.line, d.span.column, d.span.endColumn]);
    expect(columns).toEqual([
      ['analysis.verbatim-marker', 17, 17, 27],
      ['analysis.verbatim-marker', 17, 41, 51],
    ]);
  });
});
