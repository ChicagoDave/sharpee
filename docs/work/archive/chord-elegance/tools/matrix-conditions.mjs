/**
 * matrix-conditions.mjs — the condition set of matrix.mjs: put a condition in
 * every place one may be written, change what it asks about at four moments,
 * and say at which of them the place read it.
 *
 * Public interface: MOMENTS, readingOf, momentOf, runConditions.
 * Owner context: docs/work/chord-elegance.
 *
 * Every reading is played twice, with the condition and with its opposite. A
 * place that shows its text for one and not for the other has read the
 * condition, and which of the two says what it found. A place that does the
 * same for both has not read it.
 */
import { answers, fill } from './matrix-sheet.mjs';

/** The four moments at which what a condition asks about is changed. */
export const MOMENTS = [
  { id: 'act', name: 'Changed by the act itself' },
  { id: 'above', name: 'Changed by a line above' },
  { id: 'below', name: 'Changed by a line below' },
  { id: 'later', name: 'Changed on another turn' },
];
const COIN = 'the coin is bright / not the coin is bright';
const HAT = 'the player has the hat / not the player has the hat / false';
const TURNED = 'change the coin to bright';
const RULE_FAILED = "One of the story's rules failed here";

/** @typedef {import('./matrix.mjs').Template} Template */
/** @typedef {import('./matrix.mjs').Played} Played */
/** @typedef {import('./matrix-sheet.mjs').Cell} Cell */

const listOf = (value) => (value ? value.split(' / ') : []);

/**
 * What a place took the condition to be, from what it showed for the condition
 * and for its opposite.
 * @param {boolean} shown its text was seen with the condition
 * @param {boolean} opposite its text was seen with the opposite
 * @returns {'true'|'false'|'as if true'|'as if false'}
 */
export function readingOf(shown, opposite) {
  if (shown !== opposite) return shown ? 'true' : 'false';
  return shown ? 'as if true' : 'as if false';
}

/**
 * Name the moment of reading from the readings of one probe.
 * @param {'act'|'above'|'below'|'later'|'once'} moment
 * @param {string[]} readings
 * @param {string} [was] what the condition was before the act
 * @returns {string}
 */
export function momentOf(moment, readings, was = 'false') {
  if (readings.every((one) => one === readings[0]) && readings[0].startsWith('as if')) return `not read: ${readings[0]}`;
  if (moment === 'later' || moment === 'once') {
    const known = { 'false true false': 'each time', 'false false false': 'once, at the start', 'false as if true as if true': 'until it holds, then not again', 'false true': 'when it is reached', 'as if false true': 'when it is reached', 'false false': 'once, at the start' };
    return known[readings.join(' ')] ?? `read as ${readings.join(', then ')}`;
  }
  const before = readings[0] === was;
  if (moment === 'act') return before ? 'before the act' : 'after the act';
  return before ? 'before that line' : 'after that line';
}

/** What the words of a place lead a reader to expect at each moment. */
function expected(place, moment) {
  if (moment === 'act') return `${place.fields.expects ?? 'before'} the act`;
  if (moment === 'above') return 'after that line';
  if (moment === 'below') return 'before that line';
  return place.fields.once ? 'when it is reached' : 'each time';
}

/** The stories, commands and readings of one place at one moment, or null when the moment does not apply. */
function probeOf(base, place, moment) {
  const { play, turn = play, again, act, later = COIN, once } = place.fields;
  const text = Object.values(place.places).flat().join('\n');
  if (moment === 'act' ? act === 'none' : later === 'none' || (moment !== 'later' && !text.includes(`%${moment}%`))) return null;
  const [cond, opposite, was] = listOf(moment === 'act' ? act ?? HAT : later);
  const line = moment === 'above' || moment === 'below' ? { [moment]: TURNED } : {};
  const stories = [cond, opposite].map((one) => fill(base, Object.fromEntries(Object.entries(place.places).map(([at, lines]) => [at, lines.map((each) => each.replaceAll('%cond%', one))])), line));
  const [typed, undo] = [listOf(moment === 'later' ? turn : play), listOf(again)];
  const count = typed.length;
  if (moment !== 'later') return { stories, was, games: [{ commands: typed, reads: [1], count }] };
  if (once) return { stories, was, games: [{ commands: typed, reads: [1], count }, { commands: ['brighten', ...typed], reads: [1], count: count + 1 }] };
  const [first, second] = [[...typed, ...undo, 'brighten'], [...typed, ...undo, 'darken']];
  return { stories, was, games: [{ commands: [...first, ...second, ...typed], reads: [1, 1 + first.length, 1 + first.length + second.length], count }] };
}

/**
 * Play every place at every moment.
 * @param {string} base
 * @param {Template[]} places
 * @param {(text: string, commands: string[]) => Promise<Played>} play
 * @param {(jobs: (() => Promise<unknown>)[]) => Promise<unknown[]>} sideBySide
 * @returns {Promise<{row: string, column: string, cell: Cell|null, runs: {story: string, played: Played}[]}[]>}
 */
export async function runConditions(base, places, play, sideBySide) {
  return sideBySide(places.flatMap((place) => MOMENTS.map(({ id: moment }) => async () => {
    const at = { row: place.id, column: moment };
    const probe = probeOf(base, place, moment);
    if (!probe) return { ...at, cell: { outcome: '—', detail: '', odd: false }, runs: [] };
    const runs = [];
    const readings = [];
    for (const { commands, reads, count } of probe.games) {
      const pair = [];
      for (const story of probe.stories) pair.push({ story, played: await play(story, commands) });
      runs.push(...pair);
      const refused = pair.find((one) => !one.played.turns.length);
      if (refused) {
        const { codes, message } = refused.played;
        return { ...at, cell: { outcome: codes.length ? 'refused' : 'does not load', detail: codes.join(', ') || message.split('\n')[0], odd: !codes.length }, runs };
      }
      const seen = (played, start) => answers(played, start, count).includes(place.fields.yes ?? 'YESTEXT') !== (place.fields.shown === 'when false');
      for (const start of reads) readings.push(readingOf(seen(pair[0].played, start), seen(pair[1].played, start)));
    }
    const failed = runs.some((one) => one.played.turns.some((turn) => turn.output.includes(RULE_FAILED)));
    const outcome = momentOf(moment === 'later' && place.fields.once ? 'once' : moment, readings, probe.was);
    return { ...at, cell: { outcome, detail: `read as ${readings.join(', ')}${failed ? '; a rule failed' : ''}`, odd: failed || outcome !== expected(place, moment) }, runs };
  })));
}
