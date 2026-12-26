/**
 * line-overrides.test.ts: a story's override reaches the lines that are no
 * action's: the replies to a command that is not understood, the two
 * questions, the thing picked up first, and the words of a line heard from
 * another room (ADR-422 D7). An override that cannot be printed gives way to
 * the package's text. The real English package, and a world that answers
 * for one overridden message as the story loader's does.
 */
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { LanguageProvider } from '@sharpee/if-domain';
import { EnglishLanguageProvider } from '@sharpee/lang-en-us';
import { ProsePipeline } from '../../src/prose-pipeline/pipeline';
import { phrasebookTemplateKey } from '../../src/prose-pipeline/phrase-render';
import type { WorldModelLike } from '../../src/prose-pipeline/render-context';
import { makeEvent } from './test-helpers';

function print(event: ReturnType<typeof makeEvent>, override?: { id: string; text: string }, language: LanguageProvider = new EnglishLanguageProvider()) {
  const world = {
    getEntity: () => undefined,
    getContents: () => [],
    getContainingRoom: () => undefined,
    hasPlayerCharacter: false,
    evaluate: (key: string) =>
      override && key === phrasebookTemplateKey(override.id) ? { book: 'message-override', key: override.id, template: override.text } : undefined,
  } as unknown as WorldModelLike;
  const blocks = new ProsePipeline(language, world).processTurn([event]);
  return { blocks, text: blocks.map((b) => b.content.join('')).join('\n') };
}
const failed = (data: Record<string, unknown>) => makeEvent('command.failed', data);
const lamp = { kind: 'noun', name: 'lamp', number: 'singular', articleType: 'definite' };
/** A line said next door, as it reaches the player. */
const heard = (messageId: string, params: Record<string, unknown> = {}) => makeEvent('sound.audibility.heard', {
  sourceRoomId: 'store', targetRoomId: 'shop', sourceEntityId: 'vey', kind: 'speech', volumeTier: 'normal', audibilityTier: 'full', content: { messageId, params }, timestamp: 1,
});

/** The English package without some of its messages. */
function without(...ids: string[]): LanguageProvider {
  const provider = new EnglishLanguageProvider();
  const getTemplate = provider.getTemplate.bind(provider);
  provider.getTemplate = (id) => (ids.includes(id) ? undefined : getTemplate(id));
  return provider;
}

describe('an override of a line that is no action\'s is what the player reads', () => {
  it.each([
    ['core.entity_not_found', failed({ reason: 'ENTITY_NOT_FOUND' }), 'Nothing like that.', "You can't see any such thing.", 'Nothing like that.'],
    ['core.entity_not_found_named', failed({ reason: 'ENTITY_NOT_FOUND', phrase: 'widget' }), 'No {bare phrase}.', "You can't see any widget here.", 'No widget.'],
    ['core.command_not_understood', failed({ reason: 'NO_MATCH' }), 'Pardon?', "I don't understand that command.", 'Pardon?'],
    ['core.command_failed', failed({ reason: 'OTHER' }), 'No.', "I don't understand that.", 'No.'],
    ['core.story_rule_failed', failed({ storyRule: true, reason: 'no lamp.' }), 'A rule broke:', "One of the story's rules failed here: no lamp.", 'A rule broke: no lamp.'],
    ['parser.error.scopeViolation.carried', failed({ reason: 'SCOPE_VIOLATION', messageId: 'parser.error.scopeViolation.carried', params: { entity: lamp } }), 'Not {the entity}.', "You aren't holding the lamp.", 'Not the lamp.'],
    ['parser.error.missingObject', makeEvent('client.query', { source: 'clarification', messageId: 'parser.error.missingObject', params: { verb: 'take' } }), '{capitalize bare verb} what?', 'What do you want to take?', 'Take what?'],
    ['parser.error.missingIndirect', makeEvent('client.query', { source: 'clarification', messageId: 'parser.error.missingIndirect', params: { verb: 'put' } }), 'Where to {bare verb} it?', 'Put it where?', 'Where to put it?'],
    ['core.disambiguation_prompt', makeEvent('client.query', { source: 'disambiguation', candidates: [{ id: 'a', name: 'red ball' }, { id: 'b', name: 'blue ball' }] }), '{options}, then?', 'Which do you mean: the red ball or the blue ball?', 'the red ball or the blue ball, then?'],
    ['if.implicit_take', makeEvent('if.event.implicit_take', { itemName: 'brass lamp' }), '(picking up {the item})', '(first taking the brass lamp)', '(picking up the brass lamp)'],
    ['platform.save_completed', { ...makeEvent('platform.save_completed'), payload: {} }, 'Kept.', 'Saved.', 'Kept.'],
    ['npc.guard.blocks', heard('npc.guard.blocks', { speaker: lamp }), '{capitalize the speaker} will not move.', 'You hear: "The lamp blocks your way!"', 'You hear: "The lamp will not move."'],
  ])('%s', (id, event, text, before, after) => {
    expect(print(event).text).toBe(before);
    expect(print(event, { id, text }).text).toBe(after);
    // A failure that carries its own message prints on the result channel, as what is no failure does; the rest are errors.
    expect(print(event).blocks[0].key).toBe(/scopeViolation|^(if|npc|platform)\./.test(id) ? 'action.result' : 'error');
  });

  it('says which message and what about, on a scope refusal', () => {
    const { blocks } = print(failed({ reason: 'SCOPE_VIOLATION', input: 'drop lamp', messageId: 'parser.error.scopeViolation.carried', params: { entity: lamp } }));
    expect(blocks[0].source).toEqual({ messageId: 'parser.error.scopeViolation.carried', facts: { reason: 'SCOPE_VIOLATION', input: 'drop lamp' } });
  });
});

describe('an override that cannot be printed', () => {
  afterEach(() => vi.restoreAllMocks());

  it('gives way to the package\'s text, with a warning, when it uses a value the message is not given', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const event = makeEvent('if.event.dropped', { messageId: 'if.action.dropping.dropped_on', params: { item: lamp, supporter: { ...lamp, name: 'shelf' } } });

    const { text: printed, blocks } = print(event, { id: 'if.action.dropping.dropped_on', text: 'Got {the zork}.' });

    expect(printed).toBe('You put the lamp on the shelf.');
    expect(blocks[0].source?.messageId).toBe('if.action.dropping.dropped_on');
    expect(warn).toHaveBeenCalledTimes(1);
    expect(warn.mock.calls[0][0]).toContain('the message-override text of "if.action.dropping.dropped_on" cannot be printed');
  });

  it('gives way in the acting character\'s person', () => {
    vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    const event = { ...makeEvent('if.event.dropped', { messageId: 'if.action.dropping.dropped_on', params: { item: lamp, supporter: lamp } }), entities: { actor: 'thief' } };
    expect(print(event, { id: 'if.action.dropping.dropped_on', text: '{the zork}' }).text).toBe(print(event).text);
  });

  it('prints nothing when there is no package text to give way to', () => {
    const warn = vi.spyOn(console, 'warn').mockImplementation(() => undefined);
    expect(print(failed({ reason: 'OTHER' }), { id: 'core.command_failed', text: '{the zork}' }, without('core.command_failed')).blocks).toEqual([]);
    expect(warn).toHaveBeenCalledTimes(1);
  });

  it('is heard as voices when the words themselves have no text', () => {
    expect(print(heard('no.such.line')).text).toBe('You hear voices nearby.');
  });
});

describe('a line the language has no text for', () => {
  it('prints nothing', () => {
    expect(print(failed({ reason: 'OTHER' }), undefined, without('core.command_failed')).blocks).toEqual([]);
  });

  it('gives way to the plainer line when there is one', () => {
    expect(print(failed({ reason: 'ENTITY_NOT_FOUND', phrase: 'widget' }), undefined, without('core.entity_not_found_named')).text).toBe("You can't see any such thing.");
    expect(print(failed({ reason: 'ENTITY_NOT_FOUND', messageId: 'no.such', params: {} })).text).toBe("You can't see any such thing.");
  });

  it("leaves a story rule's own reason standing alone", () => {
    expect(print(failed({ storyRule: true, reason: 'no lamp.' }), undefined, without('core.story_rule_failed')).text).toBe('no lamp.');
  });
});
