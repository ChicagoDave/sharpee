/**
 * matrix-sheet.mjs — what the condition, name and value sets of matrix.mjs
 * share: filling a base story, naming the cells that are not what the words
 * say, and writing a set's table with the cause of each such cell.
 *
 * Public interface: fill, answers, summaryOf, looseCells, writeSheet.
 * Owner context: docs/work/chord-elegance.
 */
import { existsSync, readFileSync, writeFileSync } from 'node:fs';

/** The part of a document written by hand, kept when its table is written again. */
const HAND = '<!-- written by hand below -->';

/** @typedef {{outcome: string, detail: string, odd: boolean}} Cell `odd` when the outcome is not what the words say */
/** @typedef {{id: string, name: string}} Named */
/** @typedef {{id: string, rows: string[], columns: string[], outcomes?: string[], met: string, why: string}} Cause */
/** @typedef {{rows: Named[], columns: Named[], cells: Record<string, Record<string, Cell>>}} Sheet a cell that does not apply is absent and named in `skipped` */

/**
 * Fill a base story: a place's lines, or its words where the mark stands
 * inside a line, then every `%word%` given. A mark nothing fills leaves no line.
 * @param {string} base
 * @param {Record<string, string[]>} places
 * @param {Record<string, string>} words
 * @returns {string}
 * @throws {Error} naming a place the base does not have
 */
export function fill(base, places, words) {
  let text = base;
  for (const [place, lines] of Object.entries(places)) {
    const mark = [`%at ${place}%`, `%${place}%`].find((one) => base.includes(one));
    if (!mark) throw new Error(`the base story has no place '${place}'`);
    text = text.replace(mark, () => lines.join('\n').trimEnd());
  }
  return text.split('\n').flatMap((line) => {
    const filled = line.replace(/%([a-z]+)%/g, (mark, word) => words[word] ?? mark);
    const bare = filled.replace(/%[a-z ]+%/g, '');
    return filled !== '' && !bare.trim() ? [] : [bare.trimEnd()];
  }).join('\n');
}

/** What was answered to the last `count` commands before `end`, as one text. */
export const answers = (played, start, count) => played.turns.slice(start, start + count).map((one) => one.output).join('\n');

const every = (sheet) => sheet.rows.flatMap((row) => sheet.columns.map((column) => ({ row, column, cell: sheet.cells[row.id]?.[column.id] })));

/** Count a set's cells in one sentence. */
export function summaryOf(sheet, words) {
  const all = every(sheet);
  const tried = all.filter((one) => one.cell && one.cell.outcome !== '—');
  const counts = new Map();
  for (const { cell } of tried) counts.set(cell.outcome, (counts.get(cell.outcome) ?? 0) + 1);
  const said = [...counts].sort((a, b) => b[1] - a[1]).map(([outcome, count]) => `${count} ${outcome}`).join(', ');
  return `${sheet.rows.length} ${words[0]}, ${sheet.columns.length} ${words[1]}, ${tried.length} pairs tried: ${said}. ${all.filter((one) => one.cell?.outcome === '—').length} do not apply. ${tried.filter((one) => one.cell.odd).length} are not what the words say. ${all.filter((one) => !one.cell).length} with no outcome.`;
}

/**
 * The first cause that holds a cell.
 * @param {Cause[]} causes
 */
export function causeFor(causes, row, column, outcome) {
  const holds = (list, id) => list.includes('*') || list.includes(id);
  return causes.find((one) => holds(one.rows, row) && holds(one.columns, column) && (!one.outcomes || one.outcomes.includes(outcome)));
}

/** The odd cells no cause holds, as `row × column`. */
export function looseCells(sheet, causes) {
  return every(sheet).filter(({ row, column, cell }) => cell?.odd && !causeFor(causes, row.id, column.id, cell.outcome)).map(({ row, column, cell }) => `${row.id} × ${column.id}: ${cell.outcome}`);
}

const safe = (text) => text.replaceAll('|', '\\|').replace(/\s*\n\s*/g, ' / ');

/** The refused pairs of each row, one line for each set of codes. */
function refusals(sheet) {
  return sheet.rows.flatMap((row) => {
    const byCodes = Map.groupBy(sheet.columns.filter((column) => sheet.cells[row.id]?.[column.id]?.outcome === 'refused'), (column) => sheet.cells[row.id][column.id].detail);
    return [...byCodes].map(([codes, columns]) => [row.id, columns.map((one) => one.name).join('; '), codes.split(', ').map((one) => `\`${one}\``).join(', ')]);
  });
}

/**
 * Write a set's document: its table, every odd cell with its cause, and the
 * part written by hand, kept as it was.
 * @param {string} file
 * @param {{title: string, command: string, intro: string, rowWord: string, sheet: Sheet, causes: Cause[], summary: string}} parts
 */
export function writeSheet(file, { title, command, intro, rowWord, sheet, causes, summary }) {
  const kept = existsSync(file) ? readFileSync(file, 'utf8').split(HAND)[1] : undefined;
  const odd = every(sheet).filter((one) => one.cell?.odd).map((one) => ({ ...one, cause: causeFor(causes, one.row.id, one.column.id, one.cell.outcome) }));
  const used = causes.filter((cause) => odd.some((one) => one.cause === cause));
  const show = (cell) => (!cell ? '?' : cell.odd ? `**${safe(cell.outcome)}**` : safe(cell.outcome));
  writeFileSync(file, `# ${title}

Written by \`${command}\`. Do not edit the tables by hand.

${intro} ${summary}

A cell in **bold** is not what the words say. **—** means that the pair does not apply.

## The table

| ${rowWord} | ${sheet.columns.map((one) => one.name).join(' | ')} |
|---|${sheet.columns.map(() => '---').join('|')}|
${sheet.rows.map((row) => `| ${safe(row.name)} | ${sheet.columns.map((column) => show(sheet.cells[row.id]?.[column.id])).join(' | ')} |`).join('\n')}

## What is not as the words say, by cause

"Met by" names the confirmed failure and the friction entries that met it. **New** means that no story met it.

| Cause | What happens | Cells | Met by |
|---|---|---|---|
${used.map((cause) => `| \`${cause.id}\` | ${cause.why} | ${odd.filter((one) => one.cause === cause).length} | ${cause.met === 'new' ? '**New**' : cause.met} |`).join('\n')}

## Every such cell

| ${rowWord} | Tried with | Outcome | What was seen | Cause |
|---|---|---|---|---|
${odd.map((one) => `| \`${one.row.id}\` | ${one.column.name} | ${safe(one.cell.outcome)} | ${safe(one.cell.detail) || 'nothing more'} | ${one.cause ? `\`${one.cause.id}\`` : 'none given'} |`).join('\n')}

## What the compiler refuses

| ${rowWord} | Tried with | Codes |
|---|---|---|
${refusals(sheet).map(([row, columns, codes]) => `| \`${row}\` | ${columns} | ${codes} |`).join('\n')}

${HAND}${kept ?? '\n'}`);
}
