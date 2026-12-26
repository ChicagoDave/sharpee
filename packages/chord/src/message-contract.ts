/**
 * message-contract.ts: whether an override's text keeps the contract of the
 * message it replaces (ADR-422 D11). A text that breaks it prints an empty
 * turn, so the compiler refuses it. This is the one test: the compiler, the
 * preview and the override list all call it.
 *
 * Public interface: checkMessageText, MessageTextProblem,
 * MessageTextProblemCode, MessageContractTables.
 * Owner context: @sharpee/chord (language frontend; browser-safe). The markers
 * are read by `@sharpee/text-blocks`' reader, which the language package's own
 * contract is read by too.
 */
import type { MessageContractEntry, MessageVariable, MessageVariableKind } from '@sharpee/if-domain';
import { kindTakes, readMarkers, type ReadMarker } from '@sharpee/text-blocks';
import { nearest } from './edit-distance.js';
import { MESSAGE_CONTRACTS, NEVER_VERBS, PACKAGE_VERBS } from './message-contract-table.js';

/** What is wrong, as a word a program can act on. */
export type MessageTextProblemCode =
  | 'unknown-variable' | 'wrong-case' | 'wrong-form' | 'unknown-form' | 'missing-variable'
  | 'unknown-word' | 'unclosed-brace' | 'verbatim-braces';

/** One thing wrong with a text. */
export interface MessageTextProblem {
  code: MessageTextProblemCode;
  /** An error stops the story compiling; a warning does not. */
  severity: 'error' | 'warning';
  message: string;
  /** The marker as written, and its place in the text; absent when the text as a whole is at fault. */
  marker?: { raw: string; start: number; end: number };
  /** The variable the problem is about, when it is about one. */
  variable?: string;
  /** What could be written instead. */
  offer?: string;
}

/** The tables the check reads; a caller may give others, to try a story against another contract. */
export interface MessageContractTables {
  contracts: Readonly<Record<string, MessageContractEntry>>;
  verbs: ReadonlySet<string>;
  neverVerbs: ReadonlySet<string>;
}
const PACKAGE_TABLES: MessageContractTables = { contracts: MESSAGE_CONTRACTS, verbs: PACKAGE_VERBS, neverVerbs: NEVER_VERBS };

/** How a variable of each kind is written, for what the author is offered. */
const EXAMPLE: Readonly<Record<MessageVariableKind, (name: string) => string>> = {
  noun: (name) => `{the ${name}}`,
  list: (name) => `{${name}}`,
  text: (name) => `{verbatim:${name}}`,
  number: (name) => `{${name}}`,
  direction: (name) => `{direction:${name}}`,
  slot: (name) => `{slot:${name}}`,
};

/**
 * Test one text of an override against its message's contract.
 *
 * @param alias the message's name, as an override writes it
 * @param text the override's text; one of them, when it has several
 * @param options `verbatim` for an override whose braces print as typed;
 *   `tables` to test against another contract than the package's
 * @returns what is wrong, in the order it stands in the text; empty when the
 *   text keeps the contract, and for a name no message has
 */
export function checkMessageText(
  alias: string,
  text: string,
  options: { verbatim?: boolean; tables?: MessageContractTables } = {},
): MessageTextProblem[] {
  const { contracts, verbs, neverVerbs } = options.tables ?? PACKAGE_TABLES;
  const entry = Object.hasOwn(contracts, alias) ? contracts[alias] : undefined;
  if (!entry) return [];
  const variables = Object.entries(entry).map(([name, value]): MessageVariable => {
    const [kind, mark] = value.split(' ') as [MessageVariableKind, string];
    return { name, kind, required: mark === 'required' };
  });
  const has = listed(variables);
  const problems: MessageTextProblem[] = [];
  const used = new Set<string>();
  const markers = readMarkers(text);

  if (options.verbatim) {
    if (markers.length > 0) {
      problems.push({ code: 'verbatim-braces', severity: 'warning', marker: place(markers[0]), message: `A \`verbatim\` override prints \`${markers[0].raw}\` as it is typed, braces and all.` });
    }
  } else {
    for (const marker of markers) {
      const variable = variables.find((v) => v.name === marker.name);
      const problem = variable ? formProblem(variable, marker) : strangerProblem(marker, variables, has, verbs, neverVerbs);
      if (problem) problems.push({ ...problem, marker: place(marker) });
      if (variable) used.add(variable.name);
    }
  }
  for (const variable of variables) {
    if (!variable.required || used.has(variable.name)) continue;
    const example = EXAMPLE[variable.kind](variable.name);
    problems.push({
      code: 'missing-variable',
      severity: 'error',
      variable: variable.name,
      offer: example,
      message: options.verbatim
        ? `\`${alias}\` must use ${example}, and a \`verbatim\` override cannot, because its braces print as typed.`
        : `\`${alias}\` must use ${example}. ${has}`,
    });
  }
  return problems;
}

const place = ({ raw, start, end }: ReadMarker) => ({ raw, start, end });

/** The message's variables in words, for the end of an error. */
function listed(variables: readonly MessageVariable[]): string {
  if (variables.length === 0) return 'This message has no variables.';
  return `This message has ${variables.map((v) => `${EXAMPLE[v.kind](v.name)}${v.required ? ' (required)' : ''}`).join(', ')}.`;
}

/** A variable the message has, written as a kind it is not. */
function formProblem(variable: MessageVariable, marker: ReadMarker): Omit<MessageTextProblem, 'marker'> | undefined {
  if (kindTakes(variable.kind, marker.form)) return undefined;
  const offer = EXAMPLE[variable.kind](variable.name);
  const why = variable.kind === 'text' && (marker.form === 'word' || marker.form === 'article' || marker.form === 'capitalize')
    ? `\`${variable.name}\` holds words and not a thing, so ${marker.raw} would print an article before them`
    : `${marker.raw} is not a way to write \`${variable.name}\``;
  return { code: 'wrong-form', severity: 'error', variable: variable.name, offer, message: `${why}. Write ${offer}${variable.kind === 'text' ? ` or {bare ${variable.name}}` : ''}.` };
}

/** A marker that names none of the message's variables: a verb, a slip, or an error. */
function strangerProblem(
  marker: ReadMarker,
  variables: readonly MessageVariable[],
  has: string,
  verbs: ReadonlySet<string>,
  neverVerbs: ReadonlySet<string>,
): Omit<MessageTextProblem, 'marker'> | undefined {
  if (marker.form === 'free') return undefined;
  if (marker.form === 'unclosed') return { code: 'unclosed-brace', severity: 'warning', message: 'This `{` has no `}` after it, so it prints as typed.' };
  if (marker.form === 'unknown' || marker.name === undefined) {
    return { code: 'unknown-form', severity: 'error', message: `${marker.raw} is not something a message can read. ${has}` };
  }
  const name = marker.name;
  const cased = variables.find((v) => v.name.toLowerCase() === name.toLowerCase());
  if (cased) {
    const capital = name[0] !== cased.name[0] && (cased.kind === 'noun' || cased.kind === 'text');
    const offer = capital ? `{capitalize ${cased.kind === 'noun' ? 'the' : 'bare'} ${cased.name}}` : EXAMPLE[cased.kind](cased.name);
    return { code: 'wrong-case', severity: 'error', variable: cased.name, offer, message: `${marker.raw} is not \`${cased.name}\`: capital letters count. Write ${offer}.` };
  }
  const near = nearest(name, variables.map((v) => v.name));
  const meant = variables.find((v) => v.name === near);
  const offer = meant ? EXAMPLE[meant.kind](meant.name) : undefined;
  const suggestion = offer ? ` Did you mean ${offer}?` : '';
  // A lone word that no message is given is read as a verb, `{take}`; anything else can only be a variable.
  if (marker.form === 'word' && /^[a-z][a-z']*$/i.test(name) && !neverVerbs.has(name.toLowerCase())) {
    if (verbs.has(name.toLowerCase())) return undefined;
    return { code: 'unknown-word', severity: 'warning', ...(offer ? { offer } : {}), message: `${marker.raw} is read as a verb and prints "${name}".${suggestion}` };
  }
  return { code: 'unknown-variable', severity: 'error', variable: name, ...(offer ? { offer } : {}), message: `\`${name}\` is not something this message is given.${suggestion} ${has}` };
}
