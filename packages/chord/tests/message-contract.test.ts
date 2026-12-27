/**
 * message-contract.test.ts: the compiler tests every override against its
 * message's contract (ADR-422 D11, AC-24), through the real compiler and the
 * table made from the English package.
 */
import { describe, expect, it } from 'vitest';
import { MESSAGE_CONTRACTS, NEVER_VERBS, PACKAGE_VERBS, checkMessageText, compile } from '../src';

const HEADER = 'story\n  title: T\n  authors:\n    N\n  id: t\n  story-version: 0.0.1\n\ncreate Alex\n  a person\n  playable\n\nbefore the game starts\n  change the player to Alex\nend before\n\ncreate the Hall\n  a room\n\n  A hall.\n\n';
const FIRST = HEADER.split('\n').length;

/** The override's own diagnostics: code, and what the source says at the place. */
function reported(body: string) {
  const source = HEADER + body;
  const lines = source.split('\n');
  const { diagnostics } = compile(source);
  return diagnostics.map((d) => ({
    severity: d.severity,
    code: d.code.replace('analysis.message-', ''),
    at: d.span.line === d.span.endLine ? lines[d.span.line - 1].slice(d.span.column - 1, d.span.endColumn - 1) : '',
    line: d.span.line - FIRST,
    message: d.message,
  }));
}
const override = (alias: string, text: string, options = '') => `override message ${alias}${options}\n  ${text}\nend override\n`;

describe('an override that breaks its message\'s contract does not compile', () => {
  it.each([
    ['an article form', '{You} {take} {the itme}.', 'unknown-variable', '{the itme}'],
    ['a verb form', 'It {verb:is itme} yours.', 'unknown-variable', '{verb:is itme}'],
    ['a verbatim form', 'Got {verbatim:itme}.', 'unknown-variable', '{verbatim:itme}'],
    ['a slot', 'Got it.{slot:detial}', 'unknown-variable', '{slot:detial}'],
    ['a word that is never a verb', 'The {door}.', 'unknown-variable', '{door}'],
    ["one of the story's own phrases", 'GOT IT. {my-aside}', 'unknown-variable', '{my-aside}'],
    ['a wrong case', '{Item} is yours.', 'wrong-case', '{Item}'],
    ['a wrong kind', 'Got {number:item}.', 'wrong-form', '{number:item}'],
    ['a form nothing reads', 'Got {zork:item}.', 'unknown-form', '{zork:item}'],
    ['a word too many', 'Got {verbatim:item extra}.', 'unknown-form', '{verbatim:item extra}'],
    ['a pronoun there is none of', 'Got {pronoun:zork}.', 'unknown-form', '{pronoun:zork}'],
  ])('%s', (_what, text, code, at) => {
    const found = reported(override('taking-taken', text));
    expect(found.map(({ severity, code: c, at: a }) => ({ severity, code: c, at: a }))).toEqual([{ severity: 'error', code, at }]);
    if (code !== 'wrong-form' && code !== 'wrong-case') expect(found[0].message).toContain('This message has {the item}');
  });

  it('offers the form that prints', () => {
    expect(reported(override('taking-taken', '{Item} is yours.'))[0].message).toContain('{capitalize the item}');
    expect(reported(override('taking-taken', 'Got {the itme}.'))[0].message).toContain('Did you mean {the item}?');
    const [words] = reported(override('scoring-promotion', 'You are now a {rank}.'));
    expect(words).toMatchObject({ severity: 'error', code: 'wrong-form', at: '{rank}' });
    expect(words.message).toContain('Write {verbatim:rank} or {bare rank}.');
  });

  it('a required variable left out of the only text', () => {
    const found = reported(override('scoring-promotion', 'You have risen.'));
    expect(found).toMatchObject([{ severity: 'error', code: 'missing-variable', line: 1 }]);
    expect(found[0].message).toContain('{verbatim:rank}');
  });

  it('a required variable left out of the second of two texts, reported there', () => {
    const found = reported('override message scoring-promotion, cycling\n  You are {bare rank}.\nor\n  You have risen.\nend override\n');
    expect(found).toMatchObject([{ severity: 'error', code: 'missing-variable', line: 3 }]);
  });

  it('a `verbatim` override of a message with a required variable', () => {
    const found = reported(override('scoring-promotion', 'You are {bare rank}.', ', verbatim'));
    expect(found.map((d) => [d.severity, d.code])).toEqual([['warning', 'verbatim-braces'], ['error', 'missing-variable']]);
  });

  it('the same breaks in an `override messages` block, in any locale', () => {
    for (const locale of ['en-US', 'fr-FR']) {
      const errors = reported(`override messages ${locale}\n  taking-taken:\n    Got {the itme}.\n  scoring-promotion:\n    Up.\n`).filter((d) => d.severity === 'error');
      expect(errors.map((d) => d.code)).toEqual(['unknown-variable', 'missing-variable']);
    }
  });

  it('places a break in a block, and one in a later paragraph, at its marker', () => {
    expect(reported('override messages en-US\n  taking-taken:\n    Got {the itme}.\n')).toMatchObject([{ at: '{the itme}', line: 2 }]);
    expect(reported('override message taking-taken\n  Got {the itme}.\n\n  Then {the itme}.\nend override\n')).toMatchObject([{ at: '{the itme}', line: 1 }, { at: '{the itme}', line: 3 }]);
  });

  it('places the second writing of a marker at the second one', () => {
    const [first, second] = reported(override('taking-taken', 'A {the itme} and {the itme}.'));
    expect(first.at).toBe('{the itme}');
    expect(second.at).toBe('{the itme}');
    const spans = compile(HEADER + override('taking-taken', 'A {the itme} and {the itme}.')).diagnostics.map((d) => d.span.column);
    expect(spans[1]).toBeGreaterThan(spans[0]);
  });
});

describe('an override that keeps the contract compiles', () => {
  it.each([
    ['leaves out a variable that is optional', 'taking-taken', 'Got it.'],
    ['uses a value the package\'s own text does not', 'taking-taken', '{You} {take} {the item}.'],
    ['uses the free forms', 'taking-taken', "{You're} pleased.{br}{Your} [em:prize], {capitalize the item}: {pronoun:subject}."],
    ['gives a required variable in any of its forms', 'scoring-promotion', 'Rank: {verbatim:rank}.'],
    ['writes a list', 'parser-none', 'x'],
  ])('%s', (what, alias, text) => {
    if (what === 'writes a list') return expect(checkMessageText('inventory-holding-list', 'You hold {items}.')).toEqual([]);
    expect(reported(override(alias, text))).toEqual([]);
  });

  it('keeps the place of a text in a block', () => {
    const { ir } = compile(HEADER + 'override messages en-US\n  taking-taken:\n    Got it.\n');
    expect(ir.messageOverrides.locales['en-US']['taking-taken'].variants[0].span!.line - FIRST).toBe(2);
  });

  it('keeps each text\'s place in the IR', () => {
    const { ir } = compile(HEADER + 'override message taking-taken, cycling\n  Got it.\nor\n  Mine.\nend override\n');
    expect(ir.messageOverrides.locales['en-US']['taking-taken'].variants.map((v) => v.span!.line - FIRST)).toEqual([1, 3]);
  });
});

describe('what only gets a warning still compiles', () => {
  it.each([
    ['a word that is no variable and no verb of the package', override('taking-taken', 'Got {itme}.'), 'unknown-word', 'Did you mean {the item}?'],
    ['an unclosed brace', override('taking-taken', 'Got it {the.'), 'unclosed-brace', 'no `}`'],
    ['braces in a `verbatim` override', override('taking-taken', 'Got {the item}.', ', verbatim'), 'verbatim-braces', 'as it is typed'],
    ['a block for a locale the story does not use', 'override messages en-us\n  taking-taken:\n    Got it.\n', 'locale-unused', 'never used'],
  ])('%s', (_what, body, code, message) => {
    const found = reported(body);
    expect(found).toMatchObject([{ severity: 'warning', code }]);
    expect(found[0].message).toContain(message);
  });
});

describe('checkMessageText', () => {
  it('tests against another contract when it is given one', () => {
    const tables = { contracts: { 'taking-taken': {} }, verbs: new Set(['take']), neverVerbs: new Set(['item']) };
    expect(checkMessageText('taking-taken', '{You} {take} {the item}.')).toEqual([]);
    expect(checkMessageText('taking-taken', '{You} {take} {the item}.', { tables })).toMatchObject([{ code: 'unknown-variable', variable: 'item', marker: { raw: '{the item}', start: 13, end: 23 } }]);
  });
});

describe('compile lists every override with what breaks it', () => {
  const good = override('taking-taken', 'Got it.');
  const broken = 'override message scoring-promotion, cycling\n  You are {bare rank}.\nor\n  Got {bare rnak}.\nend override\n';

  it('gives each one its texts, its places and its problems', () => {
    const { overrides, ok } = compile(HEADER + good + broken);
    expect(ok).toBe(false);
    expect(overrides.map((o) => [o.name, o.locale, o.written, o.strategy, o.span.line - FIRST])).toEqual([
      ['taking-taken', 'en-US', 'block', null, 0],
      ['scoring-promotion', 'en-US', 'block', 'cycling', 3],
    ]);
    expect(overrides[0].problems).toEqual([]);
    expect(overrides[1].texts.map((t) => [t.text, t.span.line - FIRST])).toEqual([['You are {bare rank}.', 4], ['Got {bare rnak}.', 6]]);
    expect(overrides[1].problems).toMatchObject([
      { code: 'unknown-variable', severity: 'error', variable: 'rnak', offer: '{verbatim:rank}', span: { line: FIRST + 6, column: 7 } },
      { code: 'missing-variable', severity: 'error', variable: 'rank' },
    ]);
  });

  it('lists them on a story with an error of its own, and from an imported file', () => {
    const { overrides, ok } = compile(`${HEADER}import "en-us-lang"\n\n${good}\ncreate the lamp\n  a zork\n`, {
      importResolver: () => 'override messages en-US\n  dropping-dropped: Down it goes.\n',
    });
    expect(ok).toBe(false);
    expect(overrides.map((o) => [o.name, o.written, o.span.file])).toEqual([['dropping-dropped', 'entry', 'en-us-lang.chord'], ['taking-taken', 'block', undefined]]);
  });

  it('lists a name no message has, and a line for a locale the story does not use', () => {
    const { overrides } = compile(`${HEADER}override message taking-takn\n  Got it.\nend override\noverride messages fr-FR\n  taking-taken: Pris.\n`);
    expect(overrides.map((o) => o.problems.map((p) => [p.severity, p.code]))).toEqual([[['error', 'unknown-message']], [['warning', 'locale-unused']]]);
    expect(overrides[0].problems[0].message).toContain('`taking-taken`');
  });

  it('tests against another contract when it is given one', () => {
    const source = HEADER + override('taking-taken', '{You} {take} {the item}.');
    expect(compile(source).ok).toBe(true);
    const messageContracts = { contracts: { ...MESSAGE_CONTRACTS, 'taking-taken': {} }, verbs: PACKAGE_VERBS, neverVerbs: NEVER_VERBS };
    const { ok, overrides, diagnostics } = compile(source, { messageContracts });
    expect(ok).toBe(false);
    expect(overrides[0].problems).toMatchObject([{ code: 'unknown-variable', variable: 'item' }]);
    expect(diagnostics.map((d) => d.code)).toEqual(['analysis.message-unknown-variable']);
  });
});
