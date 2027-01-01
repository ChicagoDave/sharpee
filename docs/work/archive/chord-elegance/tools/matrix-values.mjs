/**
 * matrix-values.mjs — the value set of matrix.mjs: pass a value by every way
 * Chord has, and say what arrived.
 *
 * Public interface: VALUES, arrivalOf, runValues.
 * Owner context: docs/work/chord-elegance.
 */
import { answers, fill } from './matrix-sheet.mjs';

/**
 * The values tried. `kind` is matched with a way's `takes`; `arrives` is what
 * should be shown, any of them. The last three pass two values, or change one
 * after it is passed.
 */
export const VALUES = [
  { id: 'number', name: '`7`', written: '7', kind: 'number', arrives: ['7'] },
  { id: 'word', name: '`bright`', written: 'bright', kind: 'word', arrives: ['bright'] },
  { id: 'text', name: '`"two words"`', written: '"two words"', kind: 'text', arrives: ['two words'] },
  { id: 'thing', name: '`the coin`', written: 'the coin', kind: 'thing', arrives: ['coin', 'the coin', 'a coin'] },
  { id: 'bare', name: '`coin`', written: 'coin', kind: 'thing', arrives: ['coin', 'the coin', 'a coin'] },
  { id: 'proper', name: '`Excalibur`', written: 'Excalibur', kind: 'proper', arrives: ['Excalibur'] },
  { id: 'counter', name: 'a counter, `tally`', written: 'tally', kind: 'counter', arrives: ['5'] },
  { id: 'owned', name: 'a counter, `the purse\'s pence`', written: 'the purse\'s pence', kind: 'counter', arrives: ['6'] },
  { id: 'late', name: 'a counter the next line raises', written: 'tally', kind: 'counter', arrives: ['5'], below: 'raise tally by 1', raised: '6' },
  { id: 'and', name: 'two, joined by `and`', join: ' and ' },
  { id: 'withs', name: 'two, with two `with`s', join: ' with ' },
];
/** The pair of values passed for each kind a way takes. */
const PAIRS = { number: ['7', '8'], word: ['bright', 'plain'], text: ['"seven"', '"eight"'], thing: ['the coin', 'the purse'] };
const SHOWN = { bright: ['bright'], plain: ['plain'], '"seven"': ['seven'], '"eight"': ['eight'], 'the coin': ['coin', 'the coin'], 'the purse': ['purse', 'the purse'] };
const RULE_FAILED = "One of the story's rules failed here";

const listOf = (value, by = ' ') => (value ? value.split(by) : []);

/**
 * Say what became of a value.
 * @param {string|null} shown what was seen in its place; null when nothing was printed
 * @param {string[]} wanted what should be seen, any of them
 * @returns {string}
 */
export function arrivalOf(shown, wanted) {
  if (shown === null) return 'nothing is printed';
  if (wanted.includes(shown)) return 'arrives';
  return shown.trim() ? `arrives as \`${shown}\`` : 'arrives empty';
}

/**
 * Play every way with every value.
 * @param {string} base
 * @param {import('./matrix.mjs').Template[]} ways
 * @param {(text: string, commands: string[], claim?: object|null) => Promise<import('./matrix.mjs').Played>} play
 * @param {(jobs: (() => Promise<unknown>)[]) => Promise<unknown[]>} sideBySide
 */
export async function runValues(base, ways, play, sideBySide) {
  return sideBySide(ways.flatMap((way) => VALUES.map((value) => async () => {
    const at = { row: way.id, column: value.id };
    const { sign, marker, channel, typed, added = '0' } = way.fields;
    const [takes, keys] = [listOf(way.fields.takes), listOf(way.fields.keys)];
    const keyed = keys.length > 1;
    const text = Object.values(way.places).flat().join('\n');
    if (value.below && !text.includes('%below%')) return { ...at, cell: { outcome: '—', detail: '', odd: false }, runs: [] };
    const pair = value.join ? PAIRS[takes[0]] : null;
    const give = (one, key) => (keyed ? `${key}${sign ? ` ${sign} ` : ' '}${one}` : one);
    const given = pair ? pair.map((one, index) => give(one, keys[index])).join(value.join) : give(value.written, keys[0]);
    const forms = { plain: '{%}', number: '{number:%}', verbatim: '{verbatim:%}', the: '{the %}', bare: '{bare %}' };
    const mark = (name) => forms[marker].replace('%', name);
    const words = { given, marker: pair && keyed ? `${mark('first')} AND ${mark('second')}` : mark('first'), below: value.below };
    const places = Object.fromEntries(Object.entries(way.places).map(([place, lines]) => [place, lines.filter((line) => pair || !line.endsWith('%pair%')).map((line) => line.replace('%pair%', '').replace('%given%', () => given).replace(/ with second = its extra$/, pair ? '$&' : ''))]));
    const story = fill(base, places, words);
    const commands = listOf(way.fields.play, ' / ');
    const shift = (list) => list.map((one) => (Number(added) ? String(Number(one) + Number(added)) : one));
    const wanted = pair ? pair.map((one) => SHOWN[one] ?? [one]) : [marker === 'the' && value.kind !== 'proper' ? value.arrives.flatMap((one) => [one, `the ${one}`]) : shift(value.arrives)];
    const runs = [];
    let shown;
    if (channel) {
      shown = [];
      for (const [index, list] of wanted.entries()) {
        const run = { story, played: await play(story, commands, { channels: [{ id: index ? `${channel}-two` : channel, contains: [list[0]] }] }) };
        runs.push(run);
        const last = run.played.turns.at(-1);
        if (last?.held || !value.raised) { shown.push(last?.held ? list[0] : null); continue; }
        const raised = await play(story, commands, { channels: [{ id: channel, contains: [value.raised] }] });
        shown.push(raised.turns.at(-1)?.held ? value.raised : null);
      }
    } else {
      runs.push({ story, played: await play(story, commands) });
      const found = answers(runs[0].played, 1, commands.length).match(/ARRIVED ([^]*?)\.(?:\n|$)/)?.[1];
      shown = found === undefined ? wanted.map(() => null) : pair && keyed ? found.split(' AND ') : [found];
    }
    const { turns, codes, message } = runs[0].played;
    const made = pair ? keyed : takes.includes(value.kind);
    if (!turns.length) return { ...at, cell: { outcome: codes.length ? 'refused' : 'does not load', detail: codes.join(', ') || message.split('\n')[0], odd: made || !codes.length }, runs };
    const failed = turns.some((one) => one.output.includes(RULE_FAILED));
    const each = wanted.map((list, index) => arrivalOf(shown[index] ?? null, list));
    const wrong = typed && !pair && !made;
    const outcome = pair && !keyed ? 'takes the first, drops the second' : wrong && !failed ? 'the type is not checked' : failed ? 'fails in play' : pair && keyed && each[0] !== each[1] ? `first ${each[0]}, second ${each[1]}` : each[0];
    return { ...at, cell: { outcome, detail: outcome === 'arrives' ? '' : `written \`${given}\`; ${each.join(', ')}; ${turns.at(-1).output.trim().slice(0, 160) || 'nothing printed'}`, odd: outcome !== 'arrives' }, runs };
  })));
}
