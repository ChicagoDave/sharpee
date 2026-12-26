/**
 * reader.ts: the one reader of the `{…}` markers a message's text is written
 * with, and which markers each kind of value may be written in (ADR-422 D11).
 *
 * The language packages' contracts and the Chord compiler's check of an
 * override both read a text through it. It gives no meaning to a marker and
 * prints nothing: the language package's own parser does that.
 *
 * Public interface: readMarkers, ReadMarker, MarkerForm, kindTakes,
 * MessageVariableKind.
 * Owner context: @sharpee/text-blocks, beside the one bracket reader. No
 * dependencies.
 */

/** What sort of value a variable holds, which decides how a text may write it. */
export type MessageVariableKind = 'noun' | 'list' | 'text' | 'number' | 'direction' | 'slot';

/** How a marker is written. `word` is a single word, which may be a verb. */
export type MarkerForm =
  | 'word' | 'article' | 'bare' | 'capitalize'
  | 'verb' | 'verbatim' | 'quote' | 'number' | 'direction' | 'slot' | 'contents'
  | 'free' | 'unknown' | 'unclosed';

/** One `{…}` in a text, with where it stands. */
export interface ReadMarker {
  /** The marker as written, braces included. */
  raw: string;
  /** Offset of the opening brace in the text. */
  start: number;
  /** Offset just past the closing brace; the text's end for an unclosed one. */
  end: number;
  form: MarkerForm;
  /** The variable, or the single word, it names. Absent for `free`, `unknown` and `unclosed`. */
  name?: string;
}

const ARTICLES = new Set(['the', 'a', 'an', 'some']);
/** `{You}` and its kin, which any text may use. */
const PLAYER_WORDS = /^(you|your|yours|yourself|you're)$/i;
/**
 * The heads that take a variable first, each with the words that may follow it
 * and how many. A marker with any other word after it cannot be printed.
 */
const VARIABLE_HEADS: ReadonlyMap<string, { after: readonly string[]; most: number }> = new Map(Object.entries({
  verbatim: { after: [], most: 0 },
  direction: { after: [], most: 0 },
  quote: { after: ['.', '?', '!'], most: 1 },
  number: { after: ['digits', 'words', 'ordinal'], most: 1 },
  contents: { after: ['and', 'or'], most: 1 },
  slot: { after: ['sentence', 'clause', 'and', 'or'], most: 2 },
}));
const PRONOUN_CASES = new Set(['subject', 'object', 'possessive', 'possessive-pronoun', 'reflexive']);

/**
 * Read every marker of a text, in order. It gives no meaning to a single
 * word: whether `{take}` is a verb or a variable depends on the message.
 *
 * @param text a message's template, or an override's text
 * @returns the markers, with their places
 */
export function readMarkers(text: string): ReadMarker[] {
  const markers: ReadMarker[] = [];
  let at = text.indexOf('{');
  while (at >= 0) {
    const close = text.indexOf('}', at);
    if (close < 0) {
      markers.push({ raw: text.slice(at), start: at, end: text.length, form: 'unclosed' });
      break;
    }
    const raw = text.slice(at, close + 1);
    markers.push({ raw, start: at, end: close + 1, ...formOf(raw.slice(1, -1).trim()) });
    at = text.indexOf('{', close + 1);
  }
  return markers;
}

/** The form and the name inside one marker's braces. */
function formOf(inner: string): Pick<ReadMarker, 'form' | 'name'> {
  const colon = inner.indexOf(':');
  if (colon >= 0) {
    const head = inner.slice(0, colon).trim();
    const words = inner.slice(colon + 1).trim().split(/\s+/).filter((w) => w.length > 0);
    if (head === 'pronoun' || head === 'capitalize pronoun') return { form: words.length === 1 && PRONOUN_CASES.has(words[0]) ? 'free' : 'unknown' };
    if (head === 'verb' && words.length >= 2) return { form: 'verb', name: words[words.length - 1] };
    const rule = VARIABLE_HEADS.get(head);
    const after = words.slice(1);
    if (rule && words.length >= 1 && after.length <= rule.most && after.every((w) => rule.after.includes(w))) return { form: head as MarkerForm, name: words[0] };
    return { form: 'unknown' };
  }
  const words = inner.split(/\s+/).filter((w) => w.length > 0);
  const name = words[words.length - 1];
  if (name === undefined) return { form: 'unknown' };
  const hints = words.slice(0, -1);
  if (hints.length === 0) return inner === 'br' || PLAYER_WORDS.test(inner) ? { form: 'free' } : { form: 'word', name };
  if (!hints.every((h) => ARTICLES.has(h) || h === 'bare' || h === 'capitalize')) return { form: 'unknown' };
  // The last article hint wins in the renderer, so `bare` after an article is bare.
  const article = [...hints].reverse().find((h) => h !== 'capitalize');
  if (article === undefined) return { form: 'capitalize', name };
  return { form: article === 'bare' ? 'bare' : 'article', name };
}

/** The forms each kind of variable takes. */
const FORMS: Readonly<Record<MessageVariableKind, ReadonlySet<MarkerForm>>> = {
  noun: new Set<MarkerForm>(['word', 'article', 'bare', 'capitalize', 'verb', 'verbatim', 'contents']),
  list: new Set<MarkerForm>(['word', 'bare', 'verb', 'verbatim']),
  // A lone `{reason}` is not one: the renderer takes it for a thing and puts an article before it.
  text: new Set<MarkerForm>(['bare', 'verbatim', 'quote']),
  number: new Set<MarkerForm>(['word', 'number', 'verbatim']),
  direction: new Set<MarkerForm>(['direction']),
  slot: new Set<MarkerForm>(['slot']),
};

/**
 * Whether a variable of this kind may be written in this form.
 *
 * @param kind the variable's kind
 * @param form the marker's form
 */
export function kindTakes(kind: MessageVariableKind, form: MarkerForm): boolean {
  return FORMS[kind].has(form);
}
