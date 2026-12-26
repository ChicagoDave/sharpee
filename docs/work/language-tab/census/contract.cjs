/**
 * contract.cjs: the draft contract the census proposes. It reads the
 * variables out of a text by ADR-422 D11's forms, decides each one's kind,
 * proposes its mark, and tries a text against a message's contract.
 * The real check is Phase 2's, in packages/chord; this one is for the trial.
 *
 * Public interface: variablesIn, isVerb, kindOf, markOf, REASONS, breaksOf.
 * Owner context: docs/work/language-tab/census (ADR-422 Phase 1; not shipped).
 */
const HINTS = new Set(['the', 'a', 'an', 'some', 'bare', 'capitalize']);
const FREE = /^(you|your|yours|yourself|you're)$/i;
/** The 23 words the package never reads as a verb (placeholder-resolver.ts). */
const NEVER_VERBS = new Set(['item', 'target', 'container', 'direction', 'destination', 'surface', 'key', 'door', 'actor', 'recipient', 'object',
  'room', 'count', 'score', 'turns', 'reason', 'message', 'the', 'a', 'an', 'text', 'description', 'name']);
/** Single words in braces that are variables in the package's own texts, read from the texts on 2026-12-26. */
const BARE_VARIABLES = new Set(['items', 'maxScore', 'score', 'moves', 'item', 'damage', 'finalScore', 'name', 'liquidType', 'playTime', 'verb', 'Verb', 'obstacle',
  'sources', 'sound', 'weight', 'newState', 'location', 'rank', 'engine', 'sessionMoves', 'phrase', 'noun', 'options', 'title', 'author', 'holdingCount',
  'wearingCount', 'actor', 'relation', 'max', 'reason', 'preposition', 'devices', 'currentPage', 'totalPages', 'remainingTime', 'setting', 'releaseDate',
  'copyright', 'license', 'website', 'contact', 'credits', 'specialThanks', 'dedication', 'acknowledgments', 'version', 'buildDate', 'saves', 'count', 'values']);
const NUMBERS = new Set(['maxScore', 'score', 'moves', 'damage', 'finalScore', 'sessionMoves', 'holdingCount', 'wearingCount', 'max', 'currentPage', 'totalPages', 'remainingTime', 'count', 'x', 'y']);
const LISTS = new Set(['items', 'sources', 'devices', 'options', 'saves', 'values', 'holdingList', 'wornList']);

const isVerb = (word) => !BARE_VARIABLES.has(word) && !NEVER_VERBS.has(word.toLowerCase()) && !FREE.test(word);

/** Every use of a variable in a text: { name, form, raw }. `known` are the message's own names, which are never verbs. */
function variablesIn(text, known = BARE_VARIABLES) {
  const uses = [];
  for (const raw of text.match(/\{[^{}]*\}/g) || []) {
    const inner = raw.slice(1, -1).trim();
    const kind = /^(?:capitalize\s+)?([a-z]+):(.*)$/.exec(inner);
    if (kind) {
      const words = kind[2].trim().split(/\s+/);
      if (kind[1] === 'pronoun') continue;
      uses.push({ name: kind[1] === 'verb' ? words[words.length - 1] : words[0], form: kind[1], raw });
      continue;
    }
    const words = inner.split(/\s+/);
    const last = words[words.length - 1];
    if (words.length > 1) {
      const hints = words.slice(0, -1);
      // `{bare reason}` prints a value as it is; the other hints give it an article.
      uses.push({ name: last, form: !hints.every((w) => HINTS.has(w)) ? 'unknown' : hints.includes('bare') ? 'plain' : 'noun', raw });
    }
    else if (last && last !== 'br' && !FREE.test(last) && (known.has(last) || NEVER_VERBS.has(last.toLowerCase()) || known.has(last[0].toLowerCase() + last.slice(1)))) uses.push({ name: last, form: 'bare', raw });
  }
  return uses;
}

/** A variable's kind, from how the text writes it and from what the engine was seen to give. */
function kindOf(name, forms, sorts) {
  if (forms.has('slot')) return 'slot';
  if (forms.has('direction')) return 'direction';
  if (forms.has('number')) return 'number';
  if (LISTS.has(name)) return 'list';
  if (forms.has('noun') || forms.has('plain') || forms.has('verb') || forms.has('contents')) return 'noun';
  const seen = Object.keys(sorts || {}).filter((s) => !/^(undefined|null)$/.test(s));
  if (forms.has('verbatim')) return seen.length && seen.every((s) => s === 'phrase:noun') ? 'noun' : 'text';
  if ((seen.length && seen.every((s) => s.startsWith('phrase:')))) return seen.includes('phrase:list') ? 'list' : 'noun';
  if (NUMBERS.has(name) || (seen.length && seen.every((s) => s === 'number'))) return 'number';
  return 'text';
}

/** The proposed marks. The first rule that fits decides; nothing fitting means not required. */
const RULES = [
  ['The words the message is there to pass on: a description, a written text, speech, an answer, a refusal the story wrote',
    (id, v) => ['description', 'text', 'content', 'response', 'message'].includes(v.name) || (/\.cannot_read_now$/.test(id) && v.name === 'reason')],
  ['A slot: the place other parts of the story add their sentences', (id, v) => v.kind === 'slot'],
  ['The list the message is there to give', (id, v) => ['items', 'options', 'sources', 'devices', 'saves', 'values'].includes(v.name)],
  ['The number or rank the player asked for', (id, v) =>
    (/\.scoring\./.test(id) && ['score', 'rank'].includes(v.name)) || (/\.quitting\.final_score$/.test(id) && v.name === 'finalScore') || ['holdingCount', 'wearingCount'].includes(v.name)],
  ['A thing the player learns of only from this message', (id, v) =>
    (/\.needs_tool$/.test(id) && v.name === 'tool') ||
    (/\.searching\.found_concealed/.test(id) && v.name === 'item') || (/\.found_under$/.test(id) && v.name === 'item') ||
    (/\.revealing\.revealed$/.test(id) && v.name === 'item') || (/\.looking\.sighting_/.test(id) && v.name === 'thing') ||
    (/\.going\.(thing_drifted|thing_washed_up|vehicle_alongside)$/.test(id) && v.name === 'thing') || (/\.closing\.prevents_closing$/.test(id) && v.name === 'obstacle') ||
    (/\.taking_off\.prevents_removal$/.test(id) && v.name === 'blocking')],
  ['Who acted, or what was heard, when nobody asked: a character acting by itself, passing something on, or a sound with no line of its own', (id, v) =>
    (/^npc\./.test(id) && v.name === 'speaker') || (/^character\.propagation\./.test(id) && ['speakerName', 'listenerName'].includes(v.name)) || (/^sound\.heard\./.test(id) && v.name === 'kind')],
];
const REASONS = RULES.map(([why]) => why);
function markOf(id, variable, all) {
  const at = RULES.findIndex(([, fits]) => fits(id, variable, all));
  return at < 0 ? { required: false } : { required: true, rule: at };
}

/** Which forms each kind takes: D11's table, with `quote` as R-5g proposes and a text's forms as R-5j does. */
const FORMS = {
  list: ['plain', 'bare', 'verb', 'verbatim'], noun: ['noun', 'plain', 'bare', 'verb', 'verbatim', 'contents'], text: ['plain', 'verbatim', 'quote'], number: ['bare', 'number', 'verbatim'],
  direction: ['direction'], slot: ['slot'],
};
/** What stops a text keeping a message's contract. */
function breaksOf(variables, texts, verbatim) {
  const names = new Map(variables.map((v) => [v.name, v]));
  const breaks = [];
  for (const text of texts) {
    const uses = verbatim ? [] : variablesIn(text, new Set(names.keys()));
    for (const use of uses) {
      const variable = names.get(use.name);
      const lower = use.name[0].toLowerCase() + use.name.slice(1);
      if (!variable) breaks.push(names.has(lower) ? `wrong case: ${use.raw}` : `not a variable of this message: ${use.raw}`);
      else if (!FORMS[variable.kind].includes(use.form)) breaks.push(`${use.raw} is not a form of a ${variable.kind}`);
    }
    for (const variable of variables) if (variable.required && !uses.some((u) => u.name === variable.name)) breaks.push(`leaves out {${variable.name}}, which is marked required`);
  }
  return breaks;
}
module.exports = { variablesIn, isVerb, kindOf, markOf, REASONS, breaksOf, NEVER_VERBS };
