/**
 * message-contract.ts: what a language package promises about each of its
 * messages (ADR-422 D11).
 *
 * A message's contract is the variables the platform gives it, each with a
 * kind and a mark that says whether every text of the message must use it.
 * The markers themselves are read by `@sharpee/text-blocks`, whose reader the
 * Chord compiler calls too, so the package and the compiler cannot disagree
 * about what a marker names.
 *
 * Public interface: MessageVariable, MessageVariableKind, MessageVariableMark,
 * MessageContractEntry, MessagePlace, PreviewVoice, `messageVariables`.
 * Owner context: @sharpee/if-domain, the contracts the engine and the
 * language packages share.
 */
import { kindTakes, readMarkers, type MarkerForm, type MessageVariableKind } from '@sharpee/text-blocks';

export type { MessageVariableKind };


/** One variable of a message's contract. */
export interface MessageVariable {
  /** The name a text writes in braces: `item`. */
  name: string;
  kind: MessageVariableKind;
  /** True when every text of the message must use it. */
  required: boolean;
}

/** One voice a preview can be shown in: "you", "I", or another character. */
export interface PreviewVoice {
  id: string;
  label: string;
}

/** Where a message belongs in a list of a package's messages. */
export interface MessagePlace {
  group: string;
  section: string;
  /** True for a message Sharpee does not print, so that an override of it would do nothing. */
  neverPrints?: boolean;
}

/** The mark a language package gives a variable. There is no default. */
export type MessageVariableMark = 'required' | 'optional';

/**
 * A message's line in a package's contract table: each variable with its mark,
 * and its kind in front when the text's own form does not show it, or when the
 * platform gives the variable and the text does not use it.
 */
export type MessageContractEntry = Readonly<Record<string, MessageVariableMark | `${MessageVariableKind} ${MessageVariableMark}`>>;

/** The kind a form shows by itself; undefined when it could be more than one. */
function kindShown(form: MarkerForm): MessageVariableKind | undefined {
  if (form === 'article' || form === 'capitalize' || form === 'contents') return 'noun';
  if (form === 'number' || form === 'direction' || form === 'slot') return form;
  if (form === 'quote') return 'text';
  return undefined;
}

/**
 * A message's variables, from its text and its line in the package's table.
 *
 * @param id the message id, for the errors
 * @param text the package's own text
 * @param entry the message's line in the contract table
 * @returns the variables, in the entry's order
 * @throws when the message has no line; when the text uses a variable the line
 *   does not mark; when neither the text nor the line gives a kind; or when the
 *   text writes a variable in a form its kind does not take
 */
export function messageVariables(id: string, text: string, entry: MessageContractEntry | undefined): MessageVariable[] {
  if (!entry) throw new Error(`message contract: \`${id}\` has no entry`);
  const forms = new Map<string, MarkerForm[]>();
  for (const marker of readMarkers(text)) {
    if (marker.form === 'unknown' || marker.form === 'unclosed') throw new Error(`message contract: \`${id}\` has a marker nothing can read, ${marker.raw}`);
    if (marker.name === undefined) continue;
    // A single word the line does not mark is a verb.
    if (marker.form === 'word' && !(marker.name in entry)) continue;
    forms.set(marker.name, [...(forms.get(marker.name) ?? []), marker.form]);
  }
  for (const name of forms.keys()) {
    if (!(name in entry)) throw new Error(`message contract: \`${id}\` uses {${name}} and does not mark it`);
  }
  return Object.entries(entry).map(([name, value]) => {
    const words = value.split(' ');
    const mark = words[words.length - 1];
    const stated = words.length > 1 ? (words[0] as MessageVariableKind) : undefined;
    const used = forms.get(name) ?? [];
    const kind = stated ?? used.map(kindShown).find((k) => k !== undefined);
    if (!kind) throw new Error(`message contract: \`${id}\` does not say what kind {${name}} is`);
    const wrong = used.find((form) => !kindTakes(kind, form));
    if (wrong) throw new Error(`message contract: \`${id}\` writes {${name}}, a ${kind}, in a form it does not take (${wrong})`);
    return { name, kind, required: mark === 'required' };
  });
}
