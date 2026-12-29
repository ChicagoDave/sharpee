/**
 * @file English Word Lists
 * @description The one word table of English (ADR-387 D1): articles,
 *   determiners, pronouns, self words, all and except words, list separators,
 *   manner adverbs, name stopwords, the direction table, the number words,
 *   and the suffix rules the compiler works out a name's singular or plural
 *   by (`englishFormRules`, ADR-409 D2).
 *   Every reader asks the language provider, which reads it here.
 */

import type { DirectionVocabulary } from '@sharpee/if-domain';

/**
 * English word lists for parsing
 */
export const englishWords = {
  /**
   * Articles
   */
  articles: ['a', 'an', 'the'],
  
  /**
   * Common prepositions
   */
  prepositions: [
    'in', 'on', 'at', 'to', 'for', 'with', 'from', 'into', 'onto',
    'under', 'over', 'behind', 'beside', 'between', 'through', 'across',
    'against', 'around', 'beneath', 'inside', 'outside', 'within',
    'about', 'above', 'after', 'along', 'among', 'before', 'below',
    'beyond', 'by', 'down', 'during', 'near', 'of', 'off', 'out',
    'past', 'toward', 'towards', 'up', 'upon', 'using'
  ],
  
  /**
   * Common nouns for basic parsing
   */
  commonNouns: [
    'door', 'window', 'wall', 'floor', 'ceiling',
    'table', 'chair', 'bed', 'desk', 'shelf',
    'box', 'container', 'bag', 'chest', 'trunk',
    'key', 'lock', 'handle', 'button', 'switch',
    'book', 'paper', 'note', 'letter', 'sign',
    'lamp', 'light', 'candle', 'torch', 'lantern',
    'sword', 'knife', 'gun', 'weapon', 'tool',
    'food', 'water', 'bottle', 'cup', 'plate',
    'coin', 'money', 'treasure', 'gem', 'jewel',
    'rope', 'chain', 'string', 'wire', 'cable'
  ],
  
  /**
   * Pronouns
   */
  pronouns: [
    'it', 'them', 'him', 'her', 'me', 'us', 'you',
    'this', 'that', 'these', 'those',
    'all', 'everything', 'everyone', 'everybody',
    'nothing', 'nobody', 'none',
    'some', 'any', 'anyone', 'anybody', 'anything',
    'here', 'there', 'everywhere'
  ],
  
  /**
   * Conjunctions
   */
  conjunctions: [
    'and', 'or', 'but', 'then', 'so', 'because', 'if',
    'when', 'while', 'although', 'though', 'unless'
  ],
  
  /**
   * Common determiners, each possessive with the person it refers to
   * (ADR-387 D6): `my` and `our` are the first person's, `your` the
   * second's, `his`, `her`, `its` and `their` the third's.
   */
  determiners: [
    { word: 'my', possessive: 'first' }, { word: 'our', possessive: 'first' },
    { word: 'your', possessive: 'second' },
    { word: 'his', possessive: 'third' }, { word: 'her', possessive: 'third' },
    { word: 'its', possessive: 'third' }, { word: 'their', possessive: 'third' },
    { word: 'this' }, { word: 'that' }, { word: 'these' }, { word: 'those' },
    { word: 'each' }, { word: 'every' }, { word: 'either' }, { word: 'neither' },
    { word: 'some' }, { word: 'any' }, { word: 'no' }, { word: 'all' }, { word: 'both' }, { word: 'half' },
    { word: 'several' }, { word: 'many' }, { word: 'much' }, { word: 'few' }, { word: 'little' },
    { word: 'other' }, { word: 'another' }, { word: 'such' }, { word: 'what' }, { word: 'which' }
  ] as ReadonlyArray<{ word: string; possessive?: 'first' | 'second' | 'third' }>,

  /**
   * The words that mean "everything" and the words that mean "except", in
   * a typed noun phrase (`take all but the lantern`).
   */
  allWords: ['all', 'everything', 'every'],
  exceptWords: ['except', 'but'],

  /**
   * The words that name the observer, whatever the observer is called
   * (ADR-327, ADR-387 D2). The engine hands them to the world at install.
   */
  selfWords: ['me', 'myself', 'self', 'yourself'],

  /**
   * Words dropped when a name's content words are derived (ADR-231 D3,
   * PIN 2): "the bag of holding" answers to "bag" and "holding".
   */
  nameStopwords: ['the', 'a', 'an', 'of'],

  /**
   * What REMEMBER can list, as the player types it and as its question names
   * it, which is by the first word (ADR-418 D8). The grammar's remembering
   * lines take the same words.
   */
  memoryKinds: { places: ['places', 'locations'], things: ['things', 'objects'], people: ['people'] },

  /**
   * The words that separate list items in typed input (ADR-386 D6): "and"
   * and the comma, which the tokenizer gives its own token.
   */
  listSeparators: ['and', ','],

  /**
   * The manner adverbs a MANNER slot accepts. Stories extend the list
   * through their vocabulary, never by editing it.
   */
  mannerAdverbs: [
    'carefully', 'quietly', 'quickly', 'slowly',
    'forcefully', 'gently', 'loudly', 'softly',
    'cautiously', 'boldly', 'stealthily', 'silently',
    'hastily', 'deliberately', 'violently', 'tenderly'
  ],
  
  /**
   * The direction table (ADR-387 D5): each direction's canonical id, which is
   * world-model's `Direction` constant spelled as if-domain's contract names
   * it, the English words that mean it, and its abbreviations. It holds
   * exactly the words the standard grammar's `directions` blocks accept:
   * `upward` and `downward` are not standard IF direction commands. The
   * tokenizer's tag, the DIRECTION slot and going's direction all read it.
   */
  directions: [
    { direction: 'NORTH', words: ['north'], abbreviations: ['n'] },
    { direction: 'SOUTH', words: ['south'], abbreviations: ['s'] },
    { direction: 'EAST', words: ['east'], abbreviations: ['e'] },
    { direction: 'WEST', words: ['west'], abbreviations: ['w'] },
    { direction: 'NORTHEAST', words: ['northeast'], abbreviations: ['ne'] },
    { direction: 'NORTHWEST', words: ['northwest'], abbreviations: ['nw'] },
    { direction: 'SOUTHEAST', words: ['southeast'], abbreviations: ['se'] },
    { direction: 'SOUTHWEST', words: ['southwest'], abbreviations: ['sw'] },
    { direction: 'UP', words: ['up'], abbreviations: ['u'] },
    { direction: 'DOWN', words: ['down'], abbreviations: ['d'] },
    { direction: 'IN', words: ['in', 'inside'] },
    { direction: 'OUT', words: ['out', 'outside'] }
  ] as ReadonlyArray<DirectionVocabulary>,
  
  /**
   * Common adjectives for parsing
   */
  commonAdjectives: [
    // Size
    'big', 'large', 'small', 'tiny', 'huge', 'little',
    // Color
    'red', 'blue', 'green', 'yellow', 'black', 'white', 'brown', 'gray', 'grey',
    // Material
    'wooden', 'metal', 'stone', 'glass', 'plastic', 'paper',
    // State
    'old', 'new', 'broken', 'open', 'closed', 'locked', 'empty', 'full',
    // Quality
    'good', 'bad', 'nice', 'beautiful', 'ugly', 'clean', 'dirty',
    // Position
    'first', 'second', 'third', 'last', 'next', 'previous',
    // Other common
    'same', 'different', 'other', 'main', 'important'
  ],
  
  /**
   * Numbers as words (legacy array - use cardinalNumbers instead)
   * @deprecated Use cardinalNumbers or ordinalNumbers maps
   */
  numberWords: [
    'zero', 'one', 'two', 'three', 'four', 'five',
    'six', 'seven', 'eight', 'nine', 'ten',
    'first', 'second', 'third', 'fourth', 'fifth',
    'sixth', 'seventh', 'eighth', 'ninth', 'tenth'
  ],
  
  /**
   * Common verbs that don't map to actions (auxiliaries, etc.)
   */
  auxiliaryVerbs: [
    'is', 'are', 'was', 'were', 'be', 'been', 'being',
    'have', 'has', 'had', 'having',
    'do', 'does', 'did', 'doing',
    'will', 'would', 'shall', 'should',
    'may', 'might', 'must', 'can', 'could',
    'ought', 'need', 'dare'
  ],
  
  /**
   * Words to ignore in parsing
   */
  ignoreWords: [
    'please', 'kindly', 'just', 'simply',
    'really', 'very', 'quite', 'rather',
    'well', 'now', 'then', 'so'
  ]
};

/**
 * One suffix rewrite of a word, singular to plural or plural to singular (ADR-409 D2).
 */
export interface FormRewrite {
  /** The word's ending; `""` matches any word. */
  readonly ending: string;
  /** Letters the ending must follow, when the rule needs them (`y` after a consonant). */
  readonly after?: readonly string[];
  /** How many letters of the word to drop, then what to add. */
  readonly drop: number;
  readonly add: string;
}

/**
 * The suffix rules a language works out a word's singular or plural by (ADR-409
 * D2). The compiler applies them once, to a name's last word and to each
 * aka word, and refuses a bare declaration on an unsafe ending.
 */
export interface FormRules {
  /** Rewrites tried in order; the first whose `ending` matches applies. */
  readonly toPlural: readonly FormRewrite[];
  readonly toSingular: readonly FormRewrite[];
  /** Endings with no rule: a bare declaration on them is refused. */
  readonly unsafeSingularEndings: readonly string[];
  readonly unsafePluralEndings: readonly string[];
}

/** The consonants English's `y` → `ies` rule follows (`berry` → `berries`, but `key` → `keys`). */
const CONSONANTS = 'bcdfghjklmnpqrstvwxyz'.split('');

/**
 * English's plain singular and plural rules (ADR-409 D2): `s`/`es`/`ies` to make a
 * plural, drop a final `s` to make a singular, and no rule for the endings
 * where a plain rule goes wrong (`shelf`, `potato`, `cactus`, `houses`).
 * These are not `pluralize`/`singularize`, which rendering and the lens use.
 */
export const englishFormRules: FormRules = {
  toPlural: [
    { ending: 's', drop: 0, add: 'es' },
    { ending: 'x', drop: 0, add: 'es' },
    { ending: 'z', drop: 0, add: 'es' },
    { ending: 'ch', drop: 0, add: 'es' },
    { ending: 'sh', drop: 0, add: 'es' },
    { ending: 'y', after: CONSONANTS, drop: 1, add: 'ies' },
    { ending: '', drop: 0, add: 's' },
  ],
  toSingular: [
    { ending: 's', drop: 1, add: '' },
  ],
  unsafeSingularEndings: ['f', 'fe', 'o', 'us', 'is'],
  unsafePluralEndings: ['ses', 'xes', 'zes', 'ches', 'shes', 'ies', 'ves', 'oes', 'ss', 'us', 'is'],
};

/**
 * Irregular plural mappings
 */
export const irregularPlurals = new Map<string, string>([
  ['children', 'child'],
  ['people', 'person'],
  ['men', 'man'],
  ['women', 'woman'],
  ['teeth', 'tooth'],
  ['feet', 'foot'],
  ['mice', 'mouse'],
  ['geese', 'goose'],
  ['oxen', 'ox'],
  ['dice', 'die'],
  ['pennies', 'penny'],
  ['leaves', 'leaf'],
  ['knives', 'knife'],
  ['wives', 'wife'],
  ['lives', 'life'],
  ['shelves', 'shelf'],
  ['wolves', 'wolf'],
  ['halves', 'half'],
  ['calves', 'calf']
]);

/**
 * Cardinal number words mapped to numeric values
 * Used by NUMBER slot type in grammar patterns
 */
export const cardinalNumbers: Record<string, number> = {
  zero: 0, one: 1, two: 2, three: 3, four: 4, five: 5,
  six: 6, seven: 7, eight: 8, nine: 9, ten: 10,
  eleven: 11, twelve: 12, thirteen: 13, fourteen: 14, fifteen: 15,
  sixteen: 16, seventeen: 17, eighteen: 18, nineteen: 19, twenty: 20,
  thirty: 30, forty: 40, fifty: 50, sixty: 60, seventy: 70,
  eighty: 80, ninety: 90, hundred: 100
};

/**
 * Read a cardinal number from typed words (ADR-386 D8): digits, one number
 * word, or a tens-and-units compound written as two words (`twenty five`) or
 * hyphenated (`twenty-five`). Nothing else composes: ordinals, times and
 * larger constructions are not numbers here.
 * @param words The typed words, in order (case does not matter)
 * @returns The number, or null when the words are not one number
 */
export function parseCardinal(words: readonly string[]): number | null {
  const parts = words.flatMap((word) => word.toLowerCase().split('-')).filter((part) => part.length > 0);
  if (parts.length === 1) {
    const [word] = parts;
    if (/^\d+$/.test(word)) return parseInt(word, 10);
    return word in cardinalNumbers ? cardinalNumbers[word] : null;
  }
  if (parts.length === 2) {
    const tens = cardinalNumbers[parts[0]];
    const units = cardinalNumbers[parts[1]];
    const isTens = tens !== undefined && tens >= 20 && tens <= 90 && tens % 10 === 0;
    const isUnits = units !== undefined && units >= 1 && units <= 9;
    return isTens && isUnits ? tens + units : null;
  }
  return null;
}

/**
 * Ordinal number words mapped to numeric values
 * Used by ORDINAL slot type in grammar patterns
 */
export const ordinalNumbers: Record<string, number> = {
  first: 1, second: 2, third: 3, fourth: 4, fifth: 5,
  sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10,
  eleventh: 11, twelfth: 12, thirteenth: 13, fourteenth: 14, fifteenth: 15,
  sixteenth: 16, seventeenth: 17, eighteenth: 18, nineteenth: 19, twentieth: 20
};
