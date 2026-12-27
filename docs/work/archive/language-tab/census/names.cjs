/**
 * names.cjs: the names proposed for the messages that have none (R-2).
 * The rule: a word for the family, then the message's own words, joined by
 * hyphens. The families below are the whole rule; nothing is named by hand.
 *
 * Public interface: nameFor(id), FAMILIES.
 * Owner context: docs/work/language-tab/census (ADR-422 Phase 1; not shipped).
 */
const kebab = (s) => s.replace(/([a-z])([A-Z])/g, '$1-$2').toLowerCase().replace(/[._]/g, '-');
const FAMILIES = [
  [/^sound\.heard\.if\.action\.(.+)$/, 'sound', 'an action heard and not seen'],
  [/^sound\.heard\.(.+)$/, 'sound', 'speech and other sounds'],
  [/^npc\.(.+)$/, 'npc', 'what a character does by itself'],
  [/^character\.conversation\.(.+)$/, 'conversation', 'conversation'],
  [/^character\.propagation\.(.+)$/, 'propagation', 'a character passing something on'],
  [/^character\.influence\.(.+)$/, 'influence', 'one character influencing another'],
  [/^scope\.(.+)$/, 'scope', 'a thing out of sight, reach or hand'],
  [/^core\.save_(reconciled)$/, 'save', 'saving, restoring and undoing'],
  [/^platform\.(.+)$/, '', 'saving, restoring and undoing'],
  [/^core\.(story_rule_failed)$/, '', 'a failed rule of the story'],
  [/^core\.(.+)$/, 'parser', 'a command that is not understood'],
  [/^parser\.error\.(.+)$/, 'parser', 'a command that is not understood'],
  [/^if\.(room\.description_body)$/, '', 'the room description'],
  [/^if\.platform\.(prompt.*)$/, '', 'the prompts'],
  [/^game\.started\.(banner)$/, 'game', 'the banner'],
];
function nameFor(id) {
  for (const [pattern, family] of FAMILIES) {
    const match = pattern.exec(id);
    if (match) return (family ? `${family}-` : '') + kebab(match[1]);
  }
  return null;
}
module.exports = { nameFor, FAMILIES };
