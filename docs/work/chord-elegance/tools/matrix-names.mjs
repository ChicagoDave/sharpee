/**
 * matrix-names.mjs — the name set of matrix.mjs: write a name in every place
 * one may be written, in every shape an author may give it, and say whether it
 * found its thing.
 *
 * Public interface: SHAPES, NOUNS, foundOf, runNames.
 * Owner context: docs/work/chord-elegance.
 */
import { answers, fill } from './matrix-sheet.mjs';

/**
 * The shapes of a name. `fair` marks one an author has reason to write: the
 * name as it was made, or an aka word. A fair name that is refused is counted
 * with the cells that are not what the words say.
 */
export const SHAPES = [
  { id: 'the', name: 'the coin', fair: true },
  { id: 'bare', name: 'coin' },
  { id: 'a', name: 'a coin' },
  { id: 'plural', name: 'the jars', fair: true },
  { id: 'two', name: 'the brass lamp', fair: true },
  { id: 'part', name: 'the lamp' },
  { id: 'aka', name: 'the lantern (an aka word)', fair: true },
  { id: 'key', name: 'brass-lamp' },
  { id: 'proper', name: 'Excalibur', fair: true },
  { id: 'the-proper', name: 'the Excalibur' },
  { id: 'lower', name: 'excalibur' },
];
/** For each kind and shape: the name as tried, as made, and as typed. A shape that is absent does not apply. */
export const NOUNS = {
  thing: { the: ['the coin', 'the coin', 'coin'], bare: ['coin', 'the coin', 'coin'], a: ['a coin', 'the coin', 'coin'], plural: ['the jars', 'the jars', 'jars'], two: ['the brass lamp', 'the brass lamp', 'brass lamp'], part: ['the lamp', 'the brass lamp', 'brass lamp'], aka: ['the lantern', 'the brass lamp', 'brass lamp'], key: ['brass-lamp', 'the brass lamp', 'brass lamp'], proper: ['Excalibur', 'Excalibur', 'excalibur'], 'the-proper': ['the Excalibur', 'Excalibur', 'excalibur'], lower: ['excalibur', 'Excalibur', 'excalibur'] },
  room: { the: ['the Yard', 'the Yard', 'yard'], bare: ['Yard', 'the Yard', 'yard'], a: ['a Yard', 'the Yard', 'yard'], plural: ['the Docks', 'the Docks', 'docks'], two: ['the Back Lane', 'the Back Lane', 'back lane'], part: ['the Lane', 'the Back Lane', 'back lane'], aka: ['the alley', 'the Back Lane', 'back lane'], key: ['back-lane', 'the Back Lane', 'back lane'], proper: ['Exchange Street', 'Exchange Street', 'exchange street'], 'the-proper': ['the Exchange Street', 'Exchange Street', 'exchange street'], lower: ['exchange street', 'Exchange Street', 'exchange street'] },
  person: { the: ['the porter', 'the porter', 'porter'], bare: ['porter', 'the porter', 'porter'], a: ['a porter', 'the porter', 'porter'], plural: ['the twins', 'the twins', 'twins'], two: ['the night watchman', 'the night watchman', 'night watchman'], part: ['the watchman', 'the night watchman', 'night watchman'], aka: ['the guard', 'the night watchman', 'night watchman'], key: ['night-watchman', 'the night watchman', 'night watchman'], proper: ['Rook', 'Rook', 'rook'], 'the-proper': ['the Rook', 'Rook', 'rook'], lower: ['rook', 'Rook', 'rook'] },
  door: { the: ['the gate', 'the gate', 'gate'], bare: ['gate', 'the gate', 'gate'], a: ['a gate', 'the gate', 'gate'], plural: ['the gates', 'the gates', 'gates'], two: ['the oak door', 'the oak door aka hatch', 'oak door'], part: ['the door', 'the oak door aka hatch', 'oak door'], aka: ['the hatch', 'the oak door aka hatch', 'oak door'], key: ['oak-door', 'the oak door aka hatch', 'oak door'], proper: ['Newgate', 'Newgate', 'newgate'], 'the-proper': ['the Newgate', 'Newgate', 'newgate'], lower: ['newgate', 'Newgate', 'newgate'] },
  new: { the: ['the anvil', '', 'anvil'], bare: ['anvil', '', 'anvil'], a: ['an anvil', '', 'anvil'], plural: ['the tongs', '', 'tongs'], two: ['the iron bar', '', 'iron bar'], aka: ['the trowel aka spade', '', 'spade'], key: ['iron-bar', '', 'iron bar'], proper: ['Durendal', '', 'durendal'], 'the-proper': ['the Durendal', '', 'durendal'], lower: ['durendal', '', 'durendal'] },
};
const RULE_FAILED = "One of the story's rules failed here";

const listOf = (value) => (value ? value.split(' / ') : []);

/**
 * Say whether a name found its thing.
 * @param {boolean} seen the evidence was seen with the thing named
 * @param {boolean} decoy it was seen with another thing in its place
 * @param {boolean} failed a rule failed in play
 */
export function foundOf(seen, decoy, failed) {
  if (failed) return 'fails in play';
  if (seen) return decoy ? 'matches anything' : 'found';
  return decoy ? 'matches something else' : 'never matches';
}

/**
 * Play every place with every shape of name.
 * @param {string} base
 * @param {import('./matrix.mjs').Template[]} places
 * @param {(text: string, commands: string[]) => Promise<import('./matrix.mjs').Played>} play
 * @param {(jobs: (() => Promise<unknown>)[]) => Promise<unknown[]>} sideBySide
 */
export async function runNames(base, places, play, sideBySide) {
  return sideBySide(places.flatMap((place) => SHAPES.map(({ id: shape, fair }) => async () => {
    const at = { row: place.id, column: shape };
    const { kind, yes = 'YESTEXT', decoy } = place.fields;
    const noun = NOUNS[kind][shape];
    if (!noun) return { ...at, cell: { outcome: '—', detail: '', odd: false }, runs: [] };
    const [name, made, typed] = noun;
    const words = { name, true: made.replace(/ aka .+$/, ''), made, typed, number: shape === 'plural' ? 'plural' : 'singular', room: kind === 'room' ? made : 'the Yard' };
    const put = (line) => line.replace(/%([a-z]+)%/g, (mark, word) => words[word] ?? mark);
    const story = fill(base, Object.fromEntries(Object.entries(place.places).map(([where, lines]) => [where, lines.map(put)])), words);
    const runs = [];
    for (const commands of [listOf(place.fields.play), listOf(decoy)].filter((one) => one.length)) runs.push({ story, played: await play(story, commands.map(put)) });
    const { turns, codes, message } = runs[0].played;
    if (!turns.length) return { ...at, cell: { outcome: codes.length ? 'refused' : 'does not load', detail: codes.join(', ') || message.split('\n')[0], odd: Boolean(fair) || !codes.length }, runs };
    const shows = (one) => Boolean(one) && answers(one.played, 1, one.played.turns.length).includes(yes);
    const outcome = foundOf(shows(runs[0]), shows(runs[1]), turns.some((one) => one.output.includes(RULE_FAILED)));
    return { ...at, cell: { outcome, detail: outcome === 'found' ? '' : `written \`${name}\`; ${turns.at(-1).output.trim().slice(0, 120) || 'nothing printed'}`, odd: outcome !== 'found' }, runs };
  })));
}
