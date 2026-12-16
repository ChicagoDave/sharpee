/**
 * browser-classes.test.ts — a story's registered bracket names, at compile
 * time (ADR-414 D1, D2, D3, D5; AC-3).
 *
 * Behavior Statement:
 *   DOES   compile a `define browser classes … end classes` block into the
 *          story's `browserClasses` list, and read every paragraph of prose
 *          with the engine's own bracket reader and that list.
 *   WHEN   a story is compiled.
 *   BECAUSE a bracket's name must be a platform name or one the story
 *          registered; a misspelling should fail the compile, not print.
 *   REJECTS WHEN, each as an error on the line named:
 *          - a bracket in prose whose name is in neither list
 *            (`analysis.bracket-unregistered`), `[sharpee-…]` included;
 *          - a name in the block that is not lowercase letters, digits and
 *            hyphens starting with a letter (`analysis.browser-class-spelling`);
 *          - a platform name in the block (`analysis.browser-class-platform`);
 *          - a name listed twice (`analysis.browser-class-repeat`);
 *          - a name beginning `sharpee-` (`analysis.browser-class-prefix`);
 *          - a second block (`analysis.browser-classes-second`).
 *
 * The first suite reads the `signwriter` test story and its copies under
 * `seeded/` (`test-stories/signwriter/signwriter.test-set.md` OB-93); the
 * second uses small sources for the places prose is written.
 *
 * Public interface: none (a test file).
 * Owner context: @sharpee/chord tests.
 */
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { describe, expect, it } from 'vitest';
import { compile, type Diagnostic } from '../src';

const testStories = process.env.SHARPEE_TEST_STORIES;

const errorsOf = (source: string, importResolver?: (name: string) => string | null): Diagnostic[] =>
  compile(source, importResolver ? { importResolver } : undefined).diagnostics.filter((d) => d.severity === 'error');

/** The 1-based line of the one line holding `text`. */
function lineOf(source: string, text: string): number {
  const lines = source.split('\n');
  const hits = lines.map((line, index) => (line.includes(text) ? index + 1 : 0)).filter((n) => n > 0);
  if (hits.length !== 1) throw new Error(`expected one line holding "${text}", found ${hits.length}`);
  return hits[0];
}

describe.skipIf(!testStories)('the signwriter story and its seeded copies (OB-93, AC-3)', () => {
  const read = (file: string): string => readFileSync(join(testStories!, 'signwriter', file), 'utf8');

  it('the story compiles clean, and its compiled form carries the block\'s names in order', () => {
    const result = compile(read('signwriter.story'));
    expect(result.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
    expect(result.ok).toBe(true);
    expect(result.ir.browserClasses).toEqual(['gilt', 'chalk-hand']);
  });

  it.each([
    ['signwriter-unregistered.story', 'analysis.bracket-unregistered', '[emph:new]', /`emph` is neither a platform name nor one of the story's own/],
    ['signwriter-prose-bracket.story', 'analysis.bracket-unregistered', '[Aside: closed Mondays]', /`Aside` is neither a platform name/],
    ['signwriter-full-class.story', 'analysis.bracket-unregistered', '[sharpee-verbatim:kept  so]', /spells out a platform class/],
    ['signwriter-block-spelling.story', 'analysis.browser-class-spelling', '  ChalkHand', /`ChalkHand` is not a class name/],
    ['signwriter-block-platform.story', 'analysis.browser-class-platform', '  em', /`em` is already a platform name/],
    ['signwriter-block-prefix.story', 'analysis.browser-class-prefix', '  sharpee-gilt', /begins `sharpee-`/],
    // A marker where nothing can fill it in (issue 943).
    ['signwriter-present-marker.story', 'analysis.marker-unbindable', 'reading {the price list}', /`\{the price list\}` cannot be filled in: nothing binds a marker in a `present` phrase/],
    [
      'signwriter-description-marker.story',
      'analysis.marker-unbindable',
      '{You} {see} the window',
      /`\{You\}`, `\{see\}` cannot be filled in: nothing binds a marker in a phrase set into a description, as `window-light` is/,
    ],
  ])('%s fails with %s on its one changed line', (file, code, changed, message) => {
    const source = read(`seeded/${file}`);
    const errors = errorsOf(source);
    expect(errors.map((d) => d.code)).toEqual([code]);
    const line = source.split('\n').findIndex((text) => (changed.startsWith('  ') ? text === changed : text.includes(changed))) + 1;
    expect(line).toBeGreaterThan(0);
    expect(errors[0].span.line).toBe(line);
    expect(errors[0].message).toMatch(message);
    expect(compile(source).ok).toBe(false);
  });

  it('signwriter-block-repeat.story fails on the repeated line, naming the line of the first', () => {
    const source = read('seeded/signwriter-block-repeat.story');
    const errors = errorsOf(source);
    expect(errors.map((d) => d.code)).toEqual(['analysis.browser-class-repeat']);
    const lines = source.split('\n');
    const first = lines.indexOf('  gilt') + 1;
    const second = lines.lastIndexOf('  gilt') + 1;
    expect(second).toBeGreaterThan(first);
    expect(errors[0].span.line).toBe(second);
    expect(errors[0].message).toContain(`at line ${first}`);
  });

  it('signwriter-second-block.story fails on the second block, naming the line of the first', () => {
    const source = read('seeded/signwriter-second-block.story');
    const errors = errorsOf(source);
    expect(errors.map((d) => d.code)).toEqual(['analysis.browser-classes-second']);
    const lines = source.split('\n');
    const first = lines.indexOf('define browser classes') + 1;
    const second = lines.lastIndexOf('define browser classes') + 1;
    expect(second).toBeGreaterThan(first);
    expect(errors[0].span.line).toBe(second);
    expect(errors[0].message).toContain(`at line ${first}`);
  });
});

/** A one-room story with `extra` declarations and prose in its room. */
const story = (extra: string, description = 'A parlour.', header = ''): string => `story
  title: Brackets
  authors:
    T
  id: brackets
  story-version: 0.0.1
${header}
${extra}
create the Parlour
  a room

  ${description}

create Alex
  a person
  playable
  starts in the Parlour

  You.

before the game starts
  change the player to Alex
end before
`;

describe('where a bracket is checked (ADR-414 D1, D2)', () => {
  it('a platform name, a value, a void, nesting and a marker inside a bracket all compile', () => {
    const source = story(
      'define phrase sign\n  [center=50:[strong:OPEN]] today[br]and [em:{alex-name}] is in.[p]Come in.\nend phrase\n\ndefine phrase alex-name\n  Alex\nend phrase\n',
    );
    expect(errorsOf(source).filter((d) => d.code.includes('bracket') || d.code.includes('browser'))).toEqual([]);
  });

  it('an unregistered bracket in a description is an error at the bracket, with its column', () => {
    const source = story('', 'A parlour, [quiet:very quiet].');
    const errors = errorsOf(source);
    expect(errors.map((d) => d.code)).toEqual(['analysis.bracket-unregistered']);
    const line = lineOf(source, '[quiet:very quiet]');
    expect(errors[0].span.line).toBe(line);
    expect(errors[0].span.column).toBe(source.split('\n')[line - 1].indexOf('[quiet') + 1);
  });

  it('the same bracket compiles once the name is registered, wherever the block sits', () => {
    const before = story('define browser classes\n  quiet\nend classes\n', 'A parlour, [quiet:very quiet].');
    expect(errorsOf(before)).toEqual([]);
    const after = `${story('', 'A parlour, [quiet:very quiet].')}\ndefine browser classes\n  quiet\nend classes\n`;
    expect(errorsOf(after)).toEqual([]);
    expect(compile(after).ir.browserClasses).toEqual(['quiet']);
  });

  it('a story with no block compiles with no list at all', () => {
    const result = compile(story(''));
    expect(result.ok).toBe(true);
    expect(result.ir.browserClasses).toBeUndefined();
  });

  it('suggests a near name from the platform\'s list or the story\'s', () => {
    const errors = errorsOf(story('define browser classes\n  gilt\nend classes\n', 'A [stong:bold] room, [gild:gold].'));
    expect(errors.map((d) => d.code)).toEqual(['analysis.bracket-unregistered', 'analysis.bracket-unregistered']);
    expect(errors[0].message).toContain('strong');
    expect(errors[1].message).toContain('gilt');
  });

  it('an unregistered bracket inside a registered one is still an error, on its own line', () => {
    const source = story('define browser classes\n  gilt\nend classes\n', 'A [gilt:golden and\n  [nope:odd]] room.');
    const errors = errorsOf(source);
    expect(errors.map((d) => d.code)).toEqual(['analysis.bracket-unregistered']);
    expect(errors[0].span.line).toBe(lineOf(source, '[nope:odd]'));
  });

  it('a bracket that runs over two source lines is read as the one bracket the loader joins', () => {
    const source = story('', 'A [emph:very\n  quiet] parlour.');
    const errors = errorsOf(source);
    expect(errors.map((d) => d.code)).toEqual(['analysis.bracket-unregistered']);
    expect(errors[0].span.line).toBe(lineOf(source, '[emph:very'));
    expect(errors[0].message).toContain('[emph:very quiet]');
  });

  it('an escaped bracket and a bracket with no colon are prose, not brackets', () => {
    expect(errorsOf(story('', 'The note reads [sic], and \\[Aside: closed Mondays\\].'))).toEqual([]);
  });

  it('a `verbatim` phrase\'s text is not read', () => {
    expect(errorsOf(story('define phrase card, verbatim\n  [A]  [B]\n    [nope:cut, not painted]\nend phrase\n'))).toEqual([]);
  });

  it('a name is not prose: a bracket in a `create` line is not this check\'s', () => {
    const errors = errorsOf(story('create the [nope:odd] vase\n  a thing, singular\n  in the Parlour\n\n  A vase.\n'));
    expect(errors.map((d) => d.code)).not.toContain('analysis.bracket-unregistered');
  });

  // A marker where nothing can fill it in (issue 943; David, 2026-12-16): a
  // `present` phrase and a phrase set into a room's description are prose
  // bound as a value, so a marker there would print its braces.
  describe('a marker nothing can bind', () => {
    const cat = (present: string): string =>
      story(`create the cat\n  a thing, singular\n  in the Parlour\n\n  A cat.\n\n  phrase present, cycling:\n    ${present}\n  or\n    The cat sleeps.\n`);
    const dusty = (dust: string, extra = ''): string => story(`define phrase dust\n  ${dust}\nend phrase\n${extra}`, 'A parlour. {dust}');

    it('is refused in a `present` phrase, once per text, at its first marker, naming each', () => {
      const source = cat('{You} {see} the cat watch {the table}.');
      const errors = errorsOf(source);
      expect(errors.map((d) => d.code)).toEqual(['analysis.marker-unbindable']);
      expect(errors[0].message).toContain('`{You}`, `{see}`, `{the table}` cannot be filled in');
      expect(errors[0].message).toContain('nothing binds a marker in a `present` phrase');
      const line = lineOf(source, '{You} {see} the cat');
      expect(errors[0].span.line).toBe(line);
      expect(errors[0].span.column).toBe(source.split('\n')[line - 1].indexOf('{You}') + 1);
      expect(compile(source).ok).toBe(false);
    });

    it('is refused in a phrase set into a room\'s description, even when a statement also names the phrase', () => {
      const speaks = 'create the lamp\n  a thing, singular\n  in the Parlour\n\n  A lamp.\n\n  after the player examining\n    phrase dust with thing = the lamp\n  end after\n';
      const source = dusty('Dust lies on {the thing}.', speaks);
      const errors = errorsOf(source);
      expect(errors.map((d) => d.code)).toEqual(['analysis.marker-unbindable']);
      expect(errors[0].message).toContain('nothing binds a marker in a phrase set into a description, as `dust` is');
      expect(errors[0].span.line).toBe(lineOf(source, 'Dust lies on {the thing}.'));
    });

    it('`{br}` is the one marker those places read, and it compiles', () => {
      expect(errorsOf(cat('The cat washes,{br}then stares.'))).toEqual([]);
      expect(errorsOf(dusty('Dust,{br}everywhere.'))).toEqual([]);
    });

    it('the same marker in a phrase only a statement names still compiles', () => {
      const speaks = 'create the lamp\n  a thing, singular\n  in the Parlour\n\n  A lamp.\n\n  after the player examining\n    phrase dust with thing = the lamp\n  end after\n';
      expect(errorsOf(story(`define phrase dust\n  {You} {see} dust on {the thing}.\nend phrase\n${speaks}`))).toEqual([]);
    });

    it('a bare lowercase marker there keeps the error it already had, and gets no second one', () => {
      const errors = errorsOf(cat('The cat watches {table}.'));
      expect(errors.map((d) => d.code)).toEqual(['analysis.unbound-marker']);
    });
  });

  // A credit line is plain text (David, 2026-12-16): the game prints it as
  // typed, so the compiler has no bracket to check in it.
  it('a credit line is not prose: a bracket in `authors:` or `testers:` is not this check\'s', () => {
    const authors = story('').replace('    T\n', '    The [nope:odd] three\n');
    expect(authors).toContain('[nope:odd]');
    expect(errorsOf(authors)).toEqual([]);
    expect(compile(authors).ir.meta.fields.authors).toEqual(['The [nope:odd] three']);

    const testers = story('', 'A parlour.', '  testers: The [nope:odd] few');
    expect(errorsOf(testers)).toEqual([]);
    expect(compile(testers).ir.meta.fields.testers).toEqual(['The [nope:odd] few']);
  });

  it.each([
    ['a phrase', 'define phrase a\n  It is [nope:odd].\nend phrase\n', ''],
    ['a variant of a phrase with a strategy', 'define phrase a, cycling\n  It is fine.\nor\n  It is [nope:odd].\nend phrase\n', ''],
    ['a phrasebook entry', 'define phrasebook voice\n  a:\n    It is [nope:odd].\nend phrasebook\n', ''],
    ['a changed standard message', 'override message waiting-time-passes\n  You wait, [nope:odd].\nend override\n', ''],
    ['a sound\'s heard line', 'define sound bell\n  heard: The bell rings, [nope:odd].\nend sound\n', ''],
    ['the header\'s prologue', '', '  prologue:\n    A [nope:odd] morning.'],
    ['the header\'s description', '', '  description: A [nope:odd] story.'],
    ['the header\'s title', '', '  blurb: x\n  title: A [nope:odd] Title'],
    ['a chapter\'s title', 'define chapters\n  one - Chapter I: [nope:odd]\n    begins when the game starts\nend chapters\n', '  use chapters'],
    ['a chapter\'s description', 'define chapters\n  one - Chapter I\n    The [nope:odd] start.\n    begins when the game starts\nend chapters\n', '  use chapters'],
    ['a sound\'s heard-from-afar line', 'define sound bell\n  heard: The bell rings.\n  heard from afar: A [nope:odd] bell.\nend sound\n', ''],
    ['a `present` phrase', 'create the parrot\n  a thing, singular\n  in the Parlour\n\n  A parrot.\n\n  phrase present:\n    The parrot [nope:odd] preens.\n', ''],
    ['a `detail` phrase', 'create the lamp\n  a thing, singular, switchable\n  in the Parlour\n\n  A lamp.\n\n  phrase detail while the lamp is on:\n    It burns [nope:odd].\n', ''],
    ['a manner beat', 'create Will\n  a person\n  in the Parlour\n\n  A player.\n\ndefine manner for Will\n  when Will is cheerful:\n    beat "He [nope:odd] grins."\nend manner\n', ''],
  ])('an unregistered bracket in %s is an error on its line', (_where, extra, header) => {
    const source = story(extra, 'A parlour.', header);
    const errors = errorsOf(source).filter((d) => d.code === 'analysis.bracket-unregistered');
    expect(errors).toHaveLength(1);
    expect(errors[0].span.line).toBe(lineOf(source, '[nope:odd]'));
  });

  it('an unregistered bracket in `first time` text is an error on its line', () => {
    const source = story('', 'A parlour.\n\n  first time\n    You have [nope:odd] been here.');
    const errors = errorsOf(source).filter((d) => d.code === 'analysis.bracket-unregistered');
    expect(errors).toHaveLength(1);
    expect(errors[0].span.line).toBe(lineOf(source, '[nope:odd]'));
  });

  // A `rooms` group makes the analyzer work on a new file root; the prose
  // record must go with it, or the check reads nothing at all.
  it('a story with a `rooms` group is still checked, in its own prose and in an imported fragment\'s', () => {
    const group = 'create the House\n  a region\n  rooms Room 1 to 3\n';
    const source = story(group, 'A parlour, [nope:odd].');
    const errors = errorsOf(source).filter((d) => d.code === 'analysis.bracket-unregistered');
    expect(errors).toHaveLength(1);
    expect(errors[0].span.line).toBe(lineOf(source, '[nope:odd]'));

    const fragment = 'create the vase\n  a thing, singular\n  in the Parlour\n\n  A [nah:odd] vase.\n';
    const withImport = errorsOf(story(`${group}\nimport "things"\n`), (name) => (name === 'things.chord' ? fragment : null)).filter(
      (d) => d.code === 'analysis.bracket-unregistered',
    );
    expect(withImport.map((d) => [d.span.file, d.span.line])).toEqual([['things.chord', 5]]);
  });

  it('an unregistered bracket in an imported fragment is an error in the fragment\'s file, on its line', () => {
    const fragment = 'create the vase\n  a thing, singular\n  in the Parlour\n\n  A [nope:odd] vase.\n';
    const errors = errorsOf(story('import "things"\n'), (name) => (name === 'things.chord' ? fragment : null)).filter(
      (d) => d.code === 'analysis.bracket-unregistered',
    );
    expect(errors).toHaveLength(1);
    expect(errors[0].span.file).toBe('things.chord');
    expect(errors[0].span.line).toBe(5);
  });

  it('a name the main file registers styles a bracket in an imported fragment', () => {
    const fragment = 'create the vase\n  a thing, singular\n  in the Parlour\n\n  A [gilt:gilded] vase.\n';
    const source = story('define browser classes\n  gilt\nend classes\n\nimport "things"\n');
    expect(errorsOf(source, (name) => (name === 'things.chord' ? fragment : null))).toEqual([]);
  });
});

describe('the block itself (ADR-414 D3, D5)', () => {
  it('a name the block refuses is reported once, at the block, and not again at each bracket that uses it', () => {
    const source = story('define browser classes\n  Gilt\nend classes\n', 'A [Gilt:gold] room, [Gilt:twice].');
    expect(errorsOf(source).map((d) => d.code)).toEqual(['analysis.browser-class-spelling']);
    expect(compile(source).ir.browserClasses).toBeUndefined();
  });

  it('two names on one line are one misspelt name', () => {
    const errors = errorsOf(story('define browser classes\n  gilt chalk-hand\nend classes\n'));
    expect(errors.map((d) => d.code)).toEqual(['analysis.browser-class-spelling']);
    expect(errors[0].message).toContain('`gilt chalk-hand`');
  });

  it('`define browser` with anything but `classes` is a parse error naming the block', () => {
    const errors = errorsOf(story('define browser styles\n  gilt\nend styles\n'));
    expect(errors[0].code).toBe('parse.browser-classes-head');
  });

  it('anything after `define browser classes` on its line is a parse error', () => {
    const errors = errorsOf(story('define browser classes gilt\n  chalk-hand\nend classes\n'));
    expect(errors.map((d) => d.code)).toEqual(['parse.browser-classes-head']);
    expect(errors[0].message).toContain('takes nothing else on the line');
  });

  it('a block with no `end classes` is a parse error', () => {
    const errors = errorsOf(story('define browser classes\n  gilt\n'));
    expect(errors.map((d) => d.code)).toContain('parse.browser-classes-end');
  });
});
