/**
 * printed.cjs: for each message no run printed, whether the code names it.
 *
 * A message is "named" when its full id, or its key inside its own action's
 * code, is written as a string somewhere that runs. Comments and the
 * `requiredMessages` lists do not count: a list says a text must exist, not
 * that anything prints it. A key kept in a `...Messages` table counts only
 * when that table's entry is used outside the table. The `-events.ts` files
 * are left out: they list ids as types.
 *
 * Public interface: findNames(repo, ids) returns Map(id, { named, where }).
 * Owner context: docs/work/language-tab/census (ADR-422 Phase 1; not shipped).
 */
const fs = require('fs'), path = require('path');
const SKIP = /^(node_modules|dist|dist-esm|_archive|tests|__tests__|\.turbo)$/;

function sources(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) { if (!SKIP.test(entry.name)) sources(full, out); }
    else if (entry.name.endsWith('.ts') && !/\.(test|d)\.ts$/.test(entry.name)) out.push(full);
  }
  return out;
}

/** The text without comments; line breaks stay, so line numbers do too. */
const bare = (text) => text
  .replace(/\/\*[\s\S]*?\*\//g, (m) => m.replace(/[^\n]/g, ' '))
  .replace(/(^|[^:'"`])\/\/[^\n]*/g, '$1');
const withoutLists = (text) => text.replace(/requiredMessages\s*:\s*\[[\s\S]*?\]/g, (m) => m.replace(/[^\n]/g, ' '));

function findNames(repo, ids) {
  const packages = path.join(repo, 'packages');
  const files = sources(packages)
    .filter((f) => !f.includes('/lang-en-us/') && !f.endsWith('message-alias-map.ts') && !f.endsWith('message-alias-catalog.ts') && !f.includes('/map-editor/') && !f.endsWith('-events.ts'))
    .map((f) => ({ file: path.relative(repo, f), text: withoutLists(bare(fs.readFileSync(f, 'utf8'))) }));
  const at = ({ file, text }, index) => `${file}:${text.slice(0, index).split('\n').length}`;
  const quoted = (s) => new RegExp(`(['"\`])${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\1`, 'g');
  /** A key written at the end of a built id: `${context.action.id}.taken`. */
  const suffix = (s) => new RegExp(`\\}\\.${s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\``, 'g');
  const actionDir = (id) => {
    const name = id.split('.')[2];
    return [name, name.replace(/_/g, '-')].map((n) => `packages/stdlib/src/actions/standard/${n}/`);
  };
  /** Ids the code puts together from parts, and where it does. */
  const BUILT = [
    [/^if\.action\.(opening|cutting|digging|burning|lighting)\.(no_tool|needs_tool|tool_not_held|wrong_tool)$/, 'packages/stdlib/src/actions/standard/tool-shared.ts'],
    [/^if\.action\.hiding\.(cant_hide_there_)?(behind|under|on|inside)$/, 'packages/stdlib/src/actions/standard/hiding/hiding.ts'],
    [/^sound\.heard\./, 'packages/engine/src/prose-pipeline/handlers/audibility.ts'],
    [/^parser\.error\.(scopeViolation\..+|missing(Object|Indirect)\.noVerb)$/, 'packages/parser-en-us/src'],
  ];
  /** The parser names these, and the engine drops the name and prints a core message in its place. */
  const DROPPED = /^parser\.error\.(noInput|notUnderstood|unknownVerb(\.noVerb)?|entityNotFound(\.noNoun)?)$/;
  const found = new Map();
  for (const id of ids) {
    const where = [], tables = [];
    const isAction = id.startsWith('if.action.');
    const key = isAction ? id.split('.').slice(3).join('.') : null;
    for (const source of files) {
      for (const match of source.text.matchAll(quoted(id))) {
        const line = source.text.slice(source.text.lastIndexOf('\n', match.index) + 1, match.index);
        const entry = /^\s*([A-Z][A-Z0-9_]*)\s*:\s*$/.exec(line);
        if (entry) tables.push({ source, entry: entry[1], place: at(source, match.index) });
        else where.push(at(source, match.index));
      }
      if (!key) continue;
      const near = actionDir(id).some((d) => source.file.startsWith(d)) || /^packages\/stdlib\/src\/(actions\/standard\/[^/]+\.ts|actions\/(base|lifecycle|helpers)|combat|npc|scope|query-handlers)/.test(source.file);
      if (!near && !(key.startsWith('combat.') && source.file.startsWith('packages/extensions/basic-combat/'))) continue;
      for (const match of source.text.matchAll(suffix(key))) where.push(at(source, match.index));
      for (const match of source.text.matchAll(quoted(key))) {
        const line = source.text.slice(source.text.lastIndexOf('\n', match.index) + 1, match.index);
        const entry = /^\s*([A-Z][A-Z0-9_]*)\s*:\s*$/.exec(line);
        if (entry) tables.push({ source, entry: entry[1], place: at(source, match.index) });
        else where.push(at(source, match.index));
      }
    }
    for (const { source, entry } of tables) for (const user of files) {
            const use = new RegExp(`[A-Za-z]*(Messages|MESSAGES|Errors|ERRORS|Message|Failures?|FAILURES?|Prompts?)\\.${entry}\\b`, 'g');
      for (const match of user.text.matchAll(use)) {
        const table = match[0].split('.')[0];
        if (new RegExp(`\\b${table}\\b[^=\\n]*=`).test(source.text)) where.push(at(user, match.index));
      }
    }
    for (const [pattern, place] of BUILT) if (pattern.test(id)) where.push(`${place} (built from parts)`);
    if (DROPPED.test(id)) { found.set(id, { named: false, where: [], table: [], dropped: 'packages/engine/src/command/command-executor.ts:747' }); continue; }
    found.set(id, { named: where.length > 0, where: [...new Set(where)], table: tables.map((t) => t.place) });
  }
  return found;
}
module.exports = { findNames };
