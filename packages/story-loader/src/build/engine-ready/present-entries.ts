/**
 * present-entries.ts — the `present-entries` step: each thing's `phrase present:` texts as one slot entry.
 *
 * Each `present` channel compiles to ONE declarative slot entry on the
 * engine — no synthesized closures; the platform's built-in contributor
 * evaluates them. One `registerSlotEntry` call per authoring entity:
 * `slotKey: 'here'`, owner = the entity, content = variants as a `Choice`
 * (single plain variant → `Literal`), order = declaration order,
 * `counterKey: 'present'` (the owner + channel-key convention — the
 * Choice's own keys match it). An ungated block relies on the platform's
 * `owner-present` default; a `while`-gated block uses the predicate seam,
 * ANDed with the same presence check so the gate narrows the channel
 * rather than replacing its semantics.
 *
 * Public interface: registerPresentEntries (the `present-entries` step).
 * Owner context: @sharpee/story-loader (language-neutral IR consumer).
 *
 * References:
 * - ADR-389 D2 — the engine wiring as a named step list.
 * - ADR-212 §4, §5 — slot entries and the owner + counter-key contract.
 * - ADR-289 D8 L8 — a room's own entry: the owner's room is itself.
 * - ADR-343 — the story-facing engine role.
 */
import type { StoryEngine } from '@sharpee/engine';
import type { IRPhrase, IRPhraseVariant } from '@sharpee/chord';
import { prosePhrase, type Choice, type Literal, type Phrase } from '@sharpee/if-domain';
import type { BracketReadOptions } from '@sharpee/text-blocks';
import { TraitType, type WorldModel } from '@sharpee/world-model';
import { STRATEGY_SELECTOR } from '../../runtime/core.js';
import { proseVariant, storyBrackets } from '../../text.js';
import { ownTextKey, ownTexts, partsOf } from '../../text-values.js';
import type { BuildContext } from '../context.js';

/**
 * The `present-entries` step: one slot entry for each thing with a `phrase present:`.
 * @param story the build context
 * @param world the built world, which a value named in a text is read from
 * @param engine the story-facing engine role (ADR-343)
 */
export function registerPresentEntries(story: BuildContext, world: WorldModel, engine: StoryEngine): void {
  const brackets = storyBrackets(story.ir);
  let order = 0;
  for (const irEntity of story.ir.entities) {
    const texts = ownTexts(story.ir, irEntity.id, 'present');
    if (texts.length === 0) continue;
    const ownerWorldId = irEntity.id;
    const contents = new Map(texts.map(({ key, phrase }, index) => [key, contentOf(story, world, irEntity.id, phrase, index, brackets)]));
    /** The first text that holds (ADR-423 change 18), or undefined when none does. */
    const chosen = (now: WorldModel): Phrase | undefined => contents.get(ownTextKey(story.ir, irEntity.id, 'present', story.evaluator, { world: now }) ?? '');
    // The engine holds one entry for each owner, so several texts are one
    // entry that picks its words as it is read.
    const content: Phrase = texts.length === 1
      ? contents.get(texts[0].key)!
      : { kind: 'seq', get parts(): Phrase[] { const one = chosen(world); return one ? [one] : []; } };
    engine.registerSlotEntry({
      slotKey: 'here',
      owner: ownerWorldId,
      content,
      order: order++,
      counterKey: 'present',
      ...(texts.some(({ condition }) => condition)
        ? {
            gate: {
              kind: 'predicate' as const,
              holds: (now: WorldModel): boolean => {
                const playerId = now.playerCharacter.id;
                const playerRoom = playerId ? now.getContainingRoom(playerId)?.id : undefined;
                // ADR-289 D8 L8: `getContainingRoom` walks UPWARD, so it is
                // undefined when the owner IS the room — and a room's own
                // `present` entry could never pass its gate. The owner's
                // room is itself when it is one.
                const owner = now.getEntity(ownerWorldId);
                const ownerRoom = owner?.has(TraitType.ROOM)
                  ? ownerWorldId
                  : now.getContainingRoom(ownerWorldId)?.id;
                return playerRoom !== undefined && ownerRoom === playerRoom && chosen(now) !== undefined;
              },
            },
          }
        : {}),
    });
  }
}

/** One `present` text and its variants, as the phrase the slot prints. */
function contentOf(story: BuildContext, world: WorldModel, owner: string, phrase: IRPhrase, index: number, brackets: BracketReadOptions): Phrase {
  // ADR-414 D1: a `present` phrase's text is author prose bound as a value,
  // so its brackets are read here. `nothing` is the empty variant.
  const variants = phrase.variants.map(
    (v): Phrase => (v.text === 'nothing' ? ({ kind: 'literal', text: '' } satisfies Literal) : presentText(story, world, owner, v, brackets)),
  );
  if (variants.length === 1 && !phrase.strategy) return variants[0];
  return {
    kind: 'choice',
    alternatives: variants,
    selector: STRATEGY_SELECTOR[phrase.strategy ?? 'cycling'],
    // ADR-212 §4 caller contract: entityId = owner, messageKey = counterKey —
    // the platform warns on a mismatch. A later text counts for itself.
    entityId: owner,
    messageKey: index === 0 ? 'present' : `present.${index + 1}`,
  } satisfies Choice;
}

/** One `present` text. With a value in it, the words are made as they are read. */
function presentText(story: BuildContext, world: WorldModel, owner: string, variant: IRPhraseVariant, brackets: BracketReadOptions): Phrase {
  if (!variant.values) return proseVariant(variant.text, brackets);
  return {
    kind: 'seq',
    get parts(): Phrase[] {
      return partsOf(variant, story.evaluator, { world, it: owner }, (text) => prosePhrase(text, { brackets, whitespace: 'verbatim' }));
    },
  };
}
