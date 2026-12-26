/**
 * marker-forms-render.test.ts: a marker the contract accepts is one the
 * package's own renderer can print (ADR-422 D11). The reader the compiler
 * trusts and the renderer are two pieces of code; this holds them together.
 */
import { describe, expect, it } from 'vitest';
import { kindTakes, readMarkers, type MessageVariableKind } from '@sharpee/text-blocks';
import { EnglishLanguageProvider } from '../src/language-provider';
import { renderedText } from './test-utils/rendered-text';

const lamp = { kind: 'noun', name: 'lamp', number: 'singular', articleType: 'definite', referableId: 'lamp' };
const VALUES: Record<MessageVariableKind, unknown> = {
  noun: lamp,
  list: { kind: 'list', conj: 'and', items: [lamp, { ...lamp, name: 'key', referableId: 'key' }] },
  text: 'it is stuck',
  number: 3,
  direction: 'NORTH',
  slot: undefined,
};
const HEADS = ['', 'the ', 'a ', 'an ', 'some ', 'bare ', 'capitalize ', 'capitalize the ', 'capitalize bare ', 'the bare ', 'very ', 'verb:is ', 'verb:', 'verbatim:', 'quote:', 'number:', 'direction:', 'slot:', 'contents:', 'zork:', 'capitalize number:'];
const TAILS = ['', ' extra', ' words', ' ordinal', ' or', ' and', ' clause', ' clause or', ' clause or and', ' !', ' words extra'];
const provider = new EnglishLanguageProvider();

/** Why the renderer cannot print it, or undefined when it can. */
function refusal(text: string, params: Record<string, unknown>): string | undefined {
  provider.addMessage('test.marker', text);
  try {
    renderedText(provider, 'test.marker', params);
    return undefined;
  } catch (e) {
    return (e as Error).message;
  }
}

describe('what the contract accepts, the package prints', () => {
  it.each(Object.keys(VALUES) as MessageVariableKind[])('every form of a %s', (kind) => {
    const params = kind === 'slot' ? {} : { v: VALUES[kind] };
    const wrong: string[] = [];
    let accepted = 0;
    for (const head of HEADS) for (const tail of TAILS) {
      const text = `{${head}v${tail}}`;
      const [marker] = readMarkers(text);
      if (marker.name !== 'v' || !kindTakes(kind, marker.form)) continue;
      accepted++;
      const why = refusal(text, params);
      if (why) wrong.push(why);
    }
    expect(wrong).toEqual([]);
    expect(accepted).toBeGreaterThan(0);
  });

  it('every pronoun the reader lets any text use', () => {
    const cases = ['subject', 'object', 'possessive', 'possessive-pronoun', 'reflexive', 'zork', '', 'subject object'];
    const free = cases.flatMap((c) => [`{pronoun:${c}}`, `{capitalize pronoun:${c}}`]).filter((t) => readMarkers(t)[0].form === 'free');
    expect(free).toHaveLength(10);
    expect(free.map((t) => refusal(t, {})).filter((why) => why !== undefined)).toEqual([]);
  });
});
