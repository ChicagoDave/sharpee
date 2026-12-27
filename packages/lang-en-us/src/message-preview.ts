/**
 * message-preview.ts: what a tool needs to list the English package's messages
 * and to show each as a player would read it (ADR-422 D3, D10).
 *
 * A preview is rendered by the package's own renderer. It is given sample
 * values for the variables the message's contract states and for nothing
 * else, so a wrong name shows as wrong. The sample values are this package's,
 * because a noun in another language has a gender or a case that English does
 * not have.
 *
 * Public interface: placeOfMessage, PREVIEW_VOICES, sampleValues,
 * samplePreview, plainLines, PreviewRenderer. The provider's `describeMessage`,
 * `getPreviewVoices` and `previewTemplate` are the way in from outside.
 * Owner context: @sharpee/lang-en-us.
 */
import {
  ACTOR_PARAM_KEY, prosePhrase,
  type MessagePlace, type MessageVariable, type MessageVariableKind, type NounPhrase, type Phrase, type PhraseList, type PreviewVoice, type RenderContext,
} from '@sharpee/if-domain';
import { extractPlainText, type ITextBlock } from '@sharpee/text-blocks';
import { NEVER_PRINTED } from './message-never-printed.js';
import type { NarrativeContext } from './perspective/index.js';

const PLACES: ReadonlyArray<readonly [start: string, group: string, section: string]> = [
  ['npc.', 'Characters', 'Standard behaviors'],
  ['character.conversation.', 'Characters', 'Conversation'],
  ['character.propagation.', 'Characters', 'Passing things on'],
  ['character.influence.', 'Characters', 'Influence'],
  ['sound.heard.if.action.', 'Sounds', 'Actions heard, not seen'],
  ['sound.', 'Sounds', 'Speech and other sounds'],
  ['scope.', 'Parser', 'Out of sight, reach or hand'],
  ['parser.error.scopeViolation.', 'Parser', 'Out of sight, reach or hand'],
  ['if.platform.prompt', 'System', 'Prompts'],
  ['game.', 'System', 'Banner'],
  ['platform.', 'System', 'Save, restore and undo'],
  ['core.save_reconciled', 'System', 'Save, restore and undo'],
  ['if.room.', 'System', 'Room description'],
  ['if.implicit_take', 'System', 'Other lines'],
  ['core.story_rule_failed', 'System', 'Other lines'],
  ['parser.', 'Parser', 'Commands not understood'],
  ['core.', 'Parser', 'Commands not understood'],
];
const ACTION = 'if.action.';

/**
 * Where a message belongs in a list of all of them.
 *
 * @param id the message id
 * @returns its group and section, and whether Sharpee never prints it
 * @throws when no group takes the id, so that a new family is given one
 */
export function placeOfMessage(id: string): MessagePlace {
  const never = NEVER_PRINTED.has(id) ? { neverPrints: true } : {};
  if (id.startsWith(ACTION)) {
    const action = id.slice(ACTION.length).split('.')[0].replace(/_/g, ' ');
    return { group: 'Actions', section: action.charAt(0).toUpperCase() + action.slice(1), ...never };
  }
  const place = PLACES.find(([start]) => id.startsWith(start));
  if (!place) throw new Error(`message preview: \`${id}\` belongs to no group`);
  return { group: place[1], section: place[2], ...never };
}

/** The voices a preview can be shown in. */
export const PREVIEW_VOICES: readonly PreviewVoice[] = [
  { id: 'you', label: 'You' },
  { id: 'i', label: 'I' },
  { id: 'other', label: 'Another character' },
];

/** The id the sample player has; no sample thing has it. */
const PLAYER_ID = 'sample-player';

const thing = (name: string, more: Partial<NounPhrase> = {}): NounPhrase => ({
  kind: 'noun', name, number: 'singular', articleType: 'indefinite', referableId: `sample-${name}`, ...more,
});
const LAMP = thing('brass lamp');
const KEY = thing('iron key');
const TABLE = thing('oak table');
const KNIFE = thing('rusty knife');
const GARDENER = thing('gardener');
const GARDEN = thing('garden');
const WALL = thing('stone wall');
const listOf = (conj: PhraseList['conj'], ...items: Phrase[]): PhraseList => ({ kind: 'list', items, conj });
const words = (text: string): Phrase => ({ kind: 'literal', text });

/** A value for each variable, by its kind and name. */
const SAMPLES: { readonly [K in MessageVariableKind]: Readonly<Record<string, string | number | Phrase>> } = {
  noun: {
    actor: GARDENER, anchor: WALL, blocking: thing('heavy coat'), container: thing('wicker basket'), destination: GARDEN,
    door: thing('cellar door'), entity: LAMP, item: LAMP, key: KEY, object: LAMP, obstacle: WALL, part: thing('handle'),
    place: GARDEN, recipient: GARDENER, source: thing('garden tap'), speaker: thing('Alice', { properName: true, articleType: 'none', pronounSet: 'she' }),
    spot: GARDEN, stop: thing('jetty'), supporter: TABLE, surface: TABLE, target: thing('wooden chest'), thing: LAMP, tool: KNIFE,
    vehicle: thing('rowing boat'), viewer: GARDENER, weapon: KNIFE,
  },
  list: {
    devices: listOf('and', thing('radio')), items: listOf('and', LAMP, KEY), options: listOf('or', thing('brass lamp', { articleType: 'definite' }), thing('iron lamp', { articleType: 'definite' })),
    saves: listOf('and', words('first try'), words('second try')), sources: listOf('and', thing('brook', { articleType: 'definite' }), thing('garden tap', { articleType: 'definite' })),
    values: listOf('or', words('low'), words('medium'), words('high')),
  },
  text: {
    acknowledgments: 'Everyone who helped', author: 'A. Writer', bearing: 'north', buildDate: '1 May 2026', contact: 'writer@example.org',
    content: 'Who is there?', copyright: '2026 A. Writer', credits: 'A. Writer', dedication: 'For the gardeners',
    description: 'A plain brass lamp, a little dented.', destination: 'the garden', direction: 'north', engine: 'Sharpee',
    engineVersion: '5.8.4', influencerName: 'William', item: 'a brass lamp', kind: 'footsteps', license: 'MIT', liquidType: 'water',
    listenerName: 'William', location: 'the garden', message: 'The door is locked.', name: 'The Garden', newState: 'on', noun: 'brass lamp',
    obstacle: 'the stone wall', phrase: 'brass lamps', playTime: '20 minutes', position: 'in the rowing boat', preposition: 'out of',
    rank: 'Novice', reason: 'it is stuck', relation: 'in', releaseDate: '1 May 2026', response: 'Perhaps', saveName: 'first try',
    setting: 'high', side: 'port', sound: 'a low hum', speakerName: 'Alice', specialThanks: 'the testers', storyTitle: 'The Garden',
    storyVersion: '1.0', targetName: 'Alice', text: 'KEEP OUT', title: 'The Garden', topic: 'the harvest', value: 'high', verb: 'take',
    version: '1.0', website: 'example.org', weight: 'heavy', x: '3', y: '4',
  },
  number: {
    count: 3, currentPage: 2, damage: 2, finalScore: 35, holdingCount: 2, max: 3, maxScore: 100, moves: 42, remainingTime: 5,
    score: 35, sessionMoves: 12, totalPages: 10, wearingCount: 2, weight: 12,
  },
  direction: { direction: 'NORTH' },
  slot: { detail: 'It is switched on.', here: 'A gardener is here.' },
};

/**
 * The sample values for a message's variables.
 *
 * @param variables the message's contract
 * @returns `params`, the value of each variable a text writes, and `slots`,
 *   what stands in each slot
 * @throws when a variable has no sample, so that a new one is given one
 */
export function sampleValues(variables: readonly MessageVariable[]): { params: Record<string, string | number | Phrase>; slots: ReadonlyMap<string, string> } {
  const params: Record<string, string | number | Phrase> = {};
  const slots = new Map<string, string>();
  for (const { name, kind } of variables) {
    const value: string | number | Phrase | undefined = SAMPLES[kind][name];
    if (value === undefined) throw new Error(`message preview: there is no sample for the ${kind} {${name}}`);
    if (kind === 'slot') slots.set(name, String(value));
    else params[name] = value;
  }
  return { params, slots };
}

/** The part of the provider a preview is rendered with. */
export interface PreviewRenderer {
  setNarrativeSettings(settings: NarrativeContext): void;
  getNarrativePerson(): 'first' | 'second' | 'third';
  getLocaleSettings(): RenderContext['settings'];
  renderTemplate(template: string, params: Record<string, unknown>, ctx: RenderContext): ITextBlock[];
}

/**
 * Render a text as its message would print, with sample values.
 *
 * @param renderer a provider no story uses, because its person is changed
 * @param variables the message's contract
 * @param template the text
 * @param voiceId one of {@link PREVIEW_VOICES}
 * @returns the text a player would read, or why it cannot be rendered
 */
export function samplePreview(renderer: PreviewRenderer, variables: readonly MessageVariable[], template: string, voiceId: string): { text: string } | { problem: string } {
  if (!PREVIEW_VOICES.some((voice) => voice.id === voiceId)) return { problem: `There is no voice called "${voiceId}".` };
  const { params, slots } = sampleValues(variables);
  // Another character acts the way the engine says it: its phrase is bound under the actor's key.
  const bound: Record<string, unknown> = voiceId === 'other' ? { ...params, [ACTOR_PARAM_KEY]: thing('thief') } : params;
  renderer.setNarrativeSettings({ perspective: voiceId === 'i' ? '1st' : '2nd' });
  let last: ReturnType<RenderContext['reference']['lastMentioned']>;
  const context: RenderContext = {
    world: { getEntity: () => undefined, getEntityContents: () => [], getContainingRoom: () => undefined },
    params: bound,
    settings: renderer.getLocaleSettings(),
    narrative: { person: renderer.getNarrativePerson(), playerId: PLAYER_ID },
    reference: { lastMentioned: () => last, note: (mentioned) => { last = mentioned; } },
    textState: { get: () => undefined, set: () => undefined },
    contribute: () => undefined,
    slotContributions: (name) => {
      const text = slots.get(name);
      return text === undefined ? [] : [prosePhrase(text)];
    },
  };
  try {
    return { text: plainLines(renderer.renderTemplate(template, bound, context)) };
  } catch (error) {
    return { problem: error instanceof Error ? error.message : String(error) };
  }
}

/**
 * Rendered blocks as plain text: a line break before a `tight` one, a blank
 * line before any other.
 *
 * @param blocks the blocks of one message
 * @returns the text
 */
export function plainLines(blocks: readonly ITextBlock[]): string {
  return blocks.map((block, at) => (at === 0 ? '' : block.tight ? '\n' : '\n\n') + extractPlainText(block.content)).join('');
}
