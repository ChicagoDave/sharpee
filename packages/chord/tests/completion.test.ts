/**
 * completion.test.ts — the compiler says whether a phrase name may stand at
 * a caret, and with which names (ADR-415 D8, criterion 8; David's rulings
 * D-25 to D-27 of 2026-12-18).
 *
 * The story under test is `test-stories/stationer/`, read from disk with
 * its three imported files. Each caret is written as `|` in a copy of the
 * story's text, at a place named by the source line it is on. The expected
 * names were listed from the story's source, not from the compiler's output.
 *
 * Public interface: test suite only.
 * Owner context: @sharpee/chord completion entry point.
 */

import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, expect, it } from 'vitest';
import { complete } from '../src';
import type { CompletionAnswer } from '../src';

const DIR = resolve(__dirname, '../../../test-stories/stationer');
const read = (file: string): string => readFileSync(resolve(DIR, file), 'utf8');

const STORY = read('stationer.story');
const IMPORTS: Readonly<Record<string, string>> = Object.freeze({
  'back-shelf.chord': read('back-shelf.chord'),
  'stockroom/ledger.chord': read('stockroom/ledger.chord'),
  '../stationer-outside.chord': read('../stationer-outside.chord'),
});

/** Every name the author gave a phrase, in the story file and the three files it imports. */
const NAMES = [
  // `define phrases en-US`
  'shop-blurb', 'shop-prologue', 'rank-clerk', 'getting-hungry', 'price-note', 'till-bell', 'need-stamp',
  'stamp-what', 'too-dark', 'only-paper', 'stamped-line', 'door-shut', 'cellar-drop', 'well-kept',
  'ink-everywhere', 'guillotine-fall', 'pell-patter', 'pell-shrugged-off', 'pell-quiet', 'pell-hum',
  'pell-sorts', 'dusty-label', 'opening-hours', 'till-note', 'yard-fall', 'nib-talk', 'unused-note',
  // `define phrase` blocks
  'window-card', 'street-noise', 'clock-strike', 'cat-glance', 'pell-greeting', 'drawer-contents',
  'price-card', 'late-hours',
  // the imported files
  'shelf-smell', 'day-book-entry', 'post-slip',
].sort();

interface Caret {
  text: string;
  line: number;
  column: number;
}

/** A text with its one `|` taken out, and the line and column the `|` stood at. */
function caretIn(marked: string): Caret {
  const at = marked.indexOf('|');
  expect(at, 'the text marks no caret').toBeGreaterThanOrEqual(0);
  expect(marked.indexOf('|', at + 1), 'the text marks two carets').toBe(-1);
  const before = marked.slice(0, at);
  return {
    text: before + marked.slice(at + 1),
    line: before.split('\n').length,
    column: at - before.lastIndexOf('\n'),
  };
}

/** A text with one piece of it rewritten; the new piece marks the caret. */
function rewritten(text: string, find: string, replacement: string): Caret {
  expect(text.split(find).length, `"${find}" is not in the text exactly once`).toBe(2);
  return caretIn(text.replace(find, replacement));
}

const inStory = (find: string, replacement: string): Caret => rewritten(STORY, find, replacement);

const ask = (caret: Caret): CompletionAnswer =>
  complete({ story: caret.text, imports: IMPORTS, line: caret.line, column: caret.column });

const names = (answer: CompletionAnswer): string[] => answer.entries.map((entry) => entry.label);

/** The characters of the caret's line that the answer says a pick replaces. */
function replaced(caret: Caret, answer: CompletionAnswer): string | undefined {
  if (!answer.replace) return undefined;
  expect(answer.replace.line).toBe(caret.line);
  return caret.text.split('\n')[caret.line - 1].slice(answer.replace.column - 1, answer.replace.endColumn - 1);
}

const QUIET: CompletionAnswer = { quiet: true, entries: [] };

describe('where a phrase name may stand', () => {
  it('answers an empty spot after `phrase` with every phrase name of the story', () => {
    const caret = inStory('    emit shop-bell-rung\n', '    emit shop-bell-rung\n    phrase |\n');
    const answer = ask(caret);

    expect(answer.quiet).toBe(false);
    expect(answer.replace).toEqual({ line: caret.line, column: 12, endColumn: 12 });
    expect(names(answer)).toEqual(NAMES);
  });

  it('gives each name as what a pick writes and how it reads, its first text beside it, and nothing to follow', () => {
    const answer = ask(inStory('    emit shop-bell-rung\n', '    emit shop-bell-rung\n    phrase |\n'));
    const entry = (name: string) => answer.entries.find((e) => e.insert === name);

    expect(entry('till-bell')).toEqual({
      insert: 'till-bell', label: 'till-bell', detail: 'The till bell rings.', then: { kind: 'none' },
    });
    // The first of several texts.
    expect(entry('window-card')?.detail).toBe('A card in the window says Ink.');
    // Written in an imported file.
    expect(entry('shelf-smell')?.detail).toBe('the smell of glue');
    // The story-wide text, not the till's or the price list's own, nor the phrasebook's.
    expect(entry('price-note')?.detail).toBe('Prices are chalked by the door.');
    expect(names(answer).filter((name) => name === 'price-note')).toHaveLength(1);
  });

  it('answers a half-typed name, and says the typed part is what a pick replaces', () => {
    const caret = inStory('    emit shop-bell-rung\n', '    emit shop-bell-rung\n    phrase ti|\n');
    const answer = ask(caret);

    expect(answer.quiet).toBe(false);
    expect(answer.replace).toEqual({ line: caret.line, column: 12, endColumn: 14 });
    expect(replaced(caret, answer)).toBe('ti');
    expect(names(answer)).toEqual(NAMES);
  });

  it('replaces the whole name when the caret is inside one already written', () => {
    const caret = inStory('    phrase till-bell when the drawer is open', '    phrase till-|bell when the drawer is open');
    const answer = ask(caret);

    expect(answer.quiet).toBe(false);
    expect(replaced(caret, answer)).toBe('till-bell');
  });

  it('replaces a word typed with a capital whole, though no name has one', () => {
    const caret = inStory('    emit shop-bell-rung\n', '    emit shop-bell-rung\n    phrase Till|\n');
    const answer = ask(caret);

    expect(answer.quiet).toBe(false);
    expect(replaced(caret, answer)).toBe('Till');
  });

  // Every kind of line in the story that names a phrase, by the line and the name on it.
  const LINES: ReadonlyArray<[line: string, name: string]> = [
    ['  description: shop-blurb', 'shop-blurb'],
    ['  prologue: shop-prologue', 'shop-prologue'],
    ['    rank "Clerk" at 1 says rank-clerk', 'rank-clerk'],
    ['    peckish at 50 says getting-hungry', 'getting-hungry'],
    ['  refuse without item: stamp-what', 'stamp-what'],
    ['  otherwise refuse only-paper', 'only-paper'],
    ['  phrase stamped-line', 'stamped-line'],
    ['  return phrase opening-hours from shop-bell-rung', 'opening-hours'],
    ['    note phrase till-note', 'till-note'],
    ['  east is blocked while the lamp is off: door-shut', 'door-shut'],
    ['  down is deadly: cellar-drop', 'cellar-drop'],
    ['  deadly: yard-fall', 'yard-fall'],
    ['    lose ink-everywhere when the lamp is off', 'ink-everywhere'],
    ['    win well-kept when the lamp is on', 'well-kept'],
    ['    kill the player guillotine-fall', 'guillotine-fall'],
    ['    phrase pell-patter on witnessed', 'pell-patter'],
    ['    say pell-hum', 'pell-hum'],
    ['    act pell-sorts', 'pell-sorts'],
    ['    phrase nib-talk', 'nib-talk'],
  ];

  it('answers on a `refuse` line in a clause, at the name', () => {
    const clause = '  on the player dropping\n    refuse need-stamp';
    const caret = inStory(clause, clause.replace('need-stamp', '|need-stamp'));
    const answer = ask(caret);
    expect(answer.quiet).toBe(false);
    expect(replaced(caret, answer)).toBe('need-stamp');
    expect(names(answer)).toEqual(NAMES);
  });

  it.each(LINES)('answers on `%s`, at the name and on the empty spot it leaves', (line, name) => {
    const atName = inStory(line, line.replace(name, `|${name}`));
    const onName = ask(atName);
    expect(onName.quiet).toBe(false);
    expect(replaced(atName, onName)).toBe(name);
    expect(names(onName)).toEqual(NAMES);

    const emptied = inStory(line, line.replace(name, '|'));
    const onSpot = ask(emptied);
    expect(onSpot.quiet).toBe(false);
    expect(replaced(emptied, onSpot)).toBe('');
    // The name is still written where it is defined, so it is still offered.
    expect(names(onSpot)).toEqual(NAMES);
  });

  it('answers where the rest of the story has errors and the line before is unfinished', () => {
    const broken = STORY + '\ncreate the jug\n  a thing\n  in the Nowhere\n\ncreate the\n';
    const caret = rewritten(broken, '    emit shop-bell-rung\n', '    emit shop-bell-rung\n    refuse when\n    phrase |\n');
    const answer = ask(caret);

    expect(answer.quiet).toBe(false);
    expect(replaced(caret, answer)).toBe('');
    expect(names(answer)).toEqual(NAMES);
  });

  it('answers the same for a text with Windows line ends', () => {
    const caret = inStory('    emit shop-bell-rung\n', '    emit shop-bell-rung\n    phrase ti|\n');
    const answer = complete({
      story: caret.text.replace(/\n/g, '\r\n'),
      imports: Object.fromEntries(Object.entries(IMPORTS).map(([name, text]) => [name, text.replace(/\n/g, '\r\n')])),
      line: caret.line,
      column: caret.column,
    });

    expect(answer.replace).toEqual({ line: caret.line, column: 12, endColumn: 14 });
    expect(names(answer)).toEqual(NAMES);
  });
});

describe('where no phrase name may stand', () => {
  const NOWHERE: ReadonlyArray<[what: string, find: string, replacement: string]> = [
    ['a comment', '## A test story: phrases.', '## A test |story: phrases.'],
    ['a word of a description', '  A shop that smells of new paper.', '  A shop that sm|ells of new paper.'],
    ['an empty spot in a description', '  A shop that smells of new paper.', '  A shop that | smells of new paper.'],
    ['a string', '    rank "Clerk" at 1 says rank-clerk', '    rank "Cl|erk" at 1 says rank-clerk'],
    ['the name of a thing', 'create the Shop\n', 'create the Sh|op\n'],
    ['a kind', '  a thing, singular, switchable, scenery', '  a th|ing, singular, switchable, scenery'],
    ['the word `phrase` itself', '    emit shop-bell-rung\n', '    emit shop-bell-rung\n    phrase|\n'],
    ['a new line of a clause with nothing on it', '    emit shop-bell-rung\n', '    emit shop-bell-rung\n    |\n'],
    ['a name where a list defines it', '  till-bell:\n', '  till-|bell:\n'],
    ['a name where a block defines it', 'define phrase window-card, cycling', 'define phrase window-|card, cycling'],
    ['a strategy word', 'define phrase window-card, cycling', 'define phrase window-card, cyc|ling'],
    ['a text of a phrase', '    The till bell rings.', '    The till |bell rings.'],
    ['the event an `emit` names', '    emit shop-bell-rung\n', '    emit shop-|bell-rung\n'],
  ];

  it.each(NOWHERE)('is quiet in %s', (_what, find, replacement) => {
    expect(ask(inStory(find, replacement))).toEqual(QUIET);
  });
});

describe('an open `{` in a description', () => {
  it('answers right after the `{`, and on a name half typed after it', () => {
    const open = inStory('  A shop that smells of new paper.', '  A shop that smells of new paper. {|');
    const onOpen = ask(open);
    expect(onOpen.quiet).toBe(false);
    expect(replaced(open, onOpen)).toBe('');
    expect(names(onOpen)).toEqual(NAMES);

    const typed = inStory('  A shop that smells of new paper.', '  A shop that smells of new paper. {wi| and more words');
    const onTyped = ask(typed);
    expect(onTyped.quiet).toBe(false);
    expect(replaced(typed, onTyped)).toBe('wi');
  });

  it('answers inside a marker already written, in a description and in a first-visit text', () => {
    const marker = inStory('  {window-card} A counter runs along one wall.', '  {window-|card} A counter runs along one wall.');
    const onMarker = ask(marker);
    expect(onMarker.quiet).toBe(false);
    expect(replaced(marker, onMarker)).toBe('window-card');

    const firstVisit = inStory('    You have not been in since spring. {clock-strike}', '    You have not been in since spring. {|clock-strike}');
    const onFirstVisit = ask(firstVisit);
    expect(onFirstVisit.quiet).toBe(false);
    expect(replaced(firstVisit, onFirstVisit)).toBe('clock-strike');
  });

  it('answers in the description of a thing that is not a room', () => {
    const caret = inStory('  A rubber stamp with a wooden knob. {clock-strike}', '  A rubber stamp with a wooden knob. {clock-strike} {|');
    expect(ask(caret).quiet).toBe(false);
  });

  it('has a pick write the `}` as well when the `{` is not closed, and only the name when it is', () => {
    // The `}` later on the line belongs to another marker.
    const open = inStory('  {window-card} A counter runs along one wall.', '  {w| and {window-card} A counter runs along one wall.');
    const onOpen = ask(open);
    expect(replaced(open, onOpen)).toBe('w');
    expect(onOpen.entries.find((entry) => entry.label === 'till-bell')?.insert).toBe('till-bell}');
    expect(onOpen.entries.every((entry) => entry.insert === `${entry.label}}`)).toBe(true);

    const closed = ask(inStory('  {window-card} A counter runs along one wall.', '  {window-|card} A counter runs along one wall.'));
    expect(closed.entries.every((entry) => entry.insert === entry.label)).toBe(true);

    // On a line, a pick writes the name alone.
    const line = ask(inStory('    emit shop-bell-rung\n', '    emit shop-bell-rung\n    phrase |\n'));
    expect(line.entries.every((entry) => entry.insert === entry.label)).toBe(true);
  });

  it('counts columns as the editor does, in a line with a character outside the basic plane before the caret', () => {
    const caret = inStory('  A shop that smells of new paper.', '  A \u{1F600} shop that smells of new paper. {wi|');
    const answer = ask(caret);

    expect(answer.quiet).toBe(false);
    expect(replaced(caret, answer)).toBe('wi');
    // Two UTF-16 units for the face, as a C# string and an editor count it.
    expect(answer.replace?.column).toBe('  A \u{1F600} shop that smells of new paper. {'.length + 1);
  });

  it('is quiet once the caret is past the closing `}`', () => {
    expect(ask(inStory('  {window-card} A counter runs along one wall.', '  {window-card}| A counter runs along one wall.'))).toEqual(QUIET);
  });
});

describe('a story with imported files', () => {
  it('answers with the caret in an imported file, with the names of the whole story', () => {
    const caret = rewritten(IMPORTS['back-shelf.chord'], '    phrase dusty-label', '    phrase dusty-|label');
    const answer = complete({
      story: STORY,
      imports: { ...IMPORTS, 'back-shelf.chord': caret.text },
      file: 'back-shelf.chord',
      line: caret.line,
      column: caret.column,
    });

    expect(answer.quiet).toBe(false);
    expect(replaced(caret, answer)).toBe('dusty-label');
    expect(names(answer)).toEqual(NAMES);
  });

  it('answers in a file imported by an imported file, and in one imported twice', () => {
    const inner = caretIn('create a crate\n  a thing, singular\n  in the Stockroom\n\n  A crate.\n\n  after the player examining\n    phrase |\n');
    const nested = complete({
      story: STORY,
      imports: { ...IMPORTS, 'back-shelf.chord': 'import "crates"\n\n' + IMPORTS['back-shelf.chord'], 'crates.chord': inner.text },
      file: 'crates.chord',
      line: inner.line,
      column: inner.column,
    });
    expect(nested.quiet).toBe(false);
    expect(names(nested)).toEqual(NAMES);

    // Imported twice, the file's declarations collide, and the caret is still answered.
    const twice = complete({
      story: STORY.replace('import "back-shelf"\n', 'import "back-shelf"\nimport "crates"\nimport "crates"\n'),
      imports: { ...IMPORTS, 'crates.chord': inner.text },
      file: 'crates.chord',
      line: inner.line,
      column: inner.column,
    });
    expect(twice.quiet).toBe(false);
    expect(names(twice)).toEqual(NAMES);
  });

  it('is quiet in a file it was given that the story does not import', () => {
    const spare = caretIn(read('spare.chord') + '\ncreate a spare box\n  a thing, singular\n  in the Stockroom\n\n  A box.\n\n  after the player examining\n    phrase |\n');
    const answer = complete({
      story: STORY,
      imports: { ...IMPORTS, 'spare.chord': spare.text },
      file: 'spare.chord',
      line: spare.line,
      column: spare.column,
    });

    expect(answer).toEqual(QUIET);
  });

  it('reads an imported file as the editor holds it, not as it is on disk', () => {
    const unsaved = IMPORTS['back-shelf.chord'].replace(
      'define phrase shelf-smell\n',
      'define phrase shelf-dust\n  dust, mostly\n\ndefine phrase shelf-smell\n',
    );
    const caret = inStory('    emit shop-bell-rung\n', '    emit shop-bell-rung\n    phrase |\n');
    const answer = complete({
      story: caret.text,
      imports: { ...IMPORTS, 'back-shelf.chord': unsaved },
      line: caret.line,
      column: caret.column,
    });

    expect(names(answer)).toEqual([...NAMES, 'shelf-dust'].sort());
    expect(answer.entries.find((e) => e.insert === 'shelf-dust')?.detail).toBe('dust, mostly');
  });

  it('still answers when an imported file is not given, without its names', () => {
    const caret = inStory('    emit shop-bell-rung\n', '    emit shop-bell-rung\n    phrase |\n');
    const { 'back-shelf.chord': _left, ...others } = IMPORTS;
    const answer = complete({ story: caret.text, imports: others, line: caret.line, column: caret.column });

    expect(answer.quiet).toBe(false);
    expect(names(answer)).toEqual(NAMES.filter((name) => name !== 'shelf-smell'));
  });
});

describe('the edges of the request', () => {
  const BARE =
    'story\n  title: Bare\n  authors:\n    Test Story\n  id: bare\n  story-version: 0.0.1\n\n'
    + 'create the Room\n  a room\n\n  A room.\n\n  after the player waiting\n    phrase |\n\n'
    + 'create Alex\n  a person\n  playable\n  starts in the Room\n\n  You.\n\n'
    + 'before the game starts\n  change the player to Alex\n';

  it('says a name may stand, with no names, in a story that has no phrases yet', () => {
    const caret = caretIn(BARE);
    const answer = complete({ story: caret.text, line: caret.line, column: caret.column });

    expect(answer).toEqual({ quiet: false, replace: { line: caret.line, column: 12, endColumn: 12 }, entries: [] });
  });

  it('answers at the last line of a text that does not end with a line end', () => {
    const caret = caretIn(BARE.replace('    phrase |', '').trimEnd() + '\n\ndefine trait rung\n  on the player touching\n    phrase |');
    const answer = complete({ story: caret.text, line: caret.line, column: caret.column });

    expect(answer.quiet).toBe(false);
    expect(answer.entries).toEqual([]);
  });

  it('offers a phrase the author has named like the made-up name, and never the made-up one', () => {
    const marked = BARE.replace('create the Room', 'define phrases en-US\n  caret-probe:\n    A probe of the author\'s own.\n\ncreate the Room');
    const caret = caretIn(marked);
    const answer = complete({ story: caret.text, line: caret.line, column: caret.column });

    expect(names(answer)).toEqual(['caret-probe']);
    expect(answer.entries[0].detail).toBe("A probe of the author's own.");
  });

  it('treats a column past the end of the line as the end of the line', () => {
    const caret = inStory('    emit shop-bell-rung\n', '    emit shop-bell-rung\n    phrase ti|\n');
    const answer = complete({ story: caret.text, imports: IMPORTS, line: caret.line, column: caret.column + 40 });

    expect(answer.replace).toEqual({ line: caret.line, column: 12, endColumn: 14 });
  });

  it('leaves the imports it is given as they were, the file the caret is in among them, and answers the same when asked again', () => {
    const shelf = rewritten(IMPORTS['back-shelf.chord'], '    phrase dusty-label', '    phrase dusty-|label');
    // Not frozen: a write to it would go through, and be seen below.
    const imports: Record<string, string> = { ...IMPORTS, 'back-shelf.chord': shelf.text };
    const before = { ...imports };
    const request = { story: STORY, imports, file: 'back-shelf.chord', line: shelf.line, column: shelf.column };

    const first = complete(request);
    const second = complete(request);

    expect(first.quiet).toBe(false);
    expect(second).toEqual(first);
    expect(imports).toEqual(before);
    expect(request).toEqual({ story: STORY, imports: before, file: 'back-shelf.chord', line: shelf.line, column: shelf.column });
  });

  it('treats a column before the line as its first column, and is quiet in a story with no text', () => {
    const caret = inStory('    emit shop-bell-rung\n', '    emit shop-bell-rung\n|phrase\n');
    expect(complete({ story: caret.text, imports: IMPORTS, line: caret.line, column: 0 })).toEqual(QUIET);
    expect(complete({ story: '', line: 1, column: 1 })).toEqual(QUIET);
  });

  it('refuses a caret in a file it was not given, a line the text does not have, and a column that is not a whole number', () => {
    expect(() => complete({ story: STORY, imports: IMPORTS, file: 'spare.chord', line: 1, column: 1 }))
      .toThrow(new RangeError('complete: the caret is in "spare.chord", which is not among the imports given'));
    // A name every object answers to is not a file that was given.
    expect(() => complete({ story: STORY, imports: IMPORTS, file: 'constructor', line: 1, column: 1 }))
      .toThrow(new RangeError('complete: the caret is in "constructor", which is not among the imports given'));
    expect(() => complete({ story: STORY, file: 'back-shelf.chord', line: 1, column: 1 })).toThrow(RangeError);
    expect(() => complete({ story: STORY, imports: IMPORTS, line: STORY.split('\n').length + 1, column: 1 }))
      .toThrow(new RangeError(`complete: line ${STORY.split('\n').length + 1} is not in the story file`));
    expect(() => complete({ story: STORY, imports: IMPORTS, line: 0, column: 1 })).toThrow(RangeError);
    expect(() => complete({ story: STORY, imports: IMPORTS, line: 21, column: 13.5 }))
      .toThrow(new RangeError('complete: column 13.5 is not a whole number'));
  });
});

describe('what follows from asking the compiler', () => {
  it('is quiet on a line whose own subject the story does not have yet', () => {
    // `kill the player <name>` takes a name; `the playr` is nobody, so the compiler never reaches the name.
    expect(ask(inStory('    kill the player guillotine-fall', '    kill the playr |'))).toEqual(QUIET);
  });

  // Issue 964: the parser reads the first word after `refuse`, or after a
  // colon that a phrase name follows, as that name, and drops the rest of the
  // line without an error. So the compiler records a use there, and this
  // answers yes on a word that is not a name's place. These rows record what
  // happens today; when the parser refuses the dropped words they turn quiet.
  it.each([
    ['the `without` of `refuse without`', '  refuse without item: stamp-what', '  refuse with|out item: stamp-what'],
    ['the empty spot between a colon and the name after it', '  deadly: yard-fall', '  deadly:| yard-fall'],
  ])('answers yes at %s, because the parser drops the words after a name (issue 964)', (_what, find, replacement) => {
    expect(ask(inStory(find, replacement)).quiet).toBe(false);
  });
});
