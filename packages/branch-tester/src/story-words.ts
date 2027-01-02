/**
 * story-words.ts — how a running game's story is asked about the words a card
 * or a claim uses: the keys its declared states are kept under, and the story
 * itself for a character's word (`Alice is angry`).
 *
 * Public interface: storyStateKeysOf, characterWordOf, CHORD_STORY_STATE_KEYS,
 *   CharacterWordOf.
 * Owner context: @sharpee/branch-tester — tree runner, derived runner, claims.
 */

import {
  CHORD_CLAUSE_OCCURRENCE_PREFIX,
  CHORD_GONE_PREFIX,
  CHORD_IR_ID_ATTRIBUTE,
  CHORD_STATE_PREFIX,
  CHORD_STORY_STATE_KEY,
  CHORD_TIMER_PREFIX,
  type ChordStory,
} from '@sharpee/story-loader';
import type { WorldModel } from '@sharpee/world-model';
import type { StoryStateKeys } from './types.js';

/** Whether a character's word holds of an entity, asked of the running story. */
export type CharacterWordOf = NonNullable<StoryStateKeys['characterWord']>;

/** A story that answers for its characters: a compiled Chord story. */
type AnsweringStory = Pick<ChordStory, 'readCharacterWord' | 'readStatePin'>;

/** The parts of a game read here. Bootstrap's `LoadedGame` has them; a stub or a TypeScript story may not. */
interface GameWithStory {
  readonly world?: WorldModel;
  readonly engine?: { getStory?(): object | undefined };
}

/**
 * How Chord's loader keys declared states in world state — what the state
 * evaluator needs to read `story.state = x`, `[the] name is state`
 * (GH #355), `is gone` and `<timer> has started|expired` claims. The
 * loader's own constants, never respelled.
 */
export const CHORD_STORY_STATE_KEYS: StoryStateKeys = {
  storyState: CHORD_STORY_STATE_KEY,
  entityStatePrefix: CHORD_STATE_PREFIX,
  entityIdAttribute: CHORD_IR_ID_ATTRIBUTE,
  entityGonePrefix: CHORD_GONE_PREFIX,
  timerPrefix: CHORD_TIMER_PREFIX,
  clauseOccurrencePrefix: CHORD_CLAUSE_OCCURRENCE_PREFIX,
};

const answers = (story: object | undefined): story is AnsweringStory =>
  story !== undefined && 'readCharacterWord' in story && typeof story.readCharacterWord === 'function';

/**
 * The reader of characters' words for one game. It looks the story and the
 * world up at each question, because a restart replaces both.
 *
 * @param game the booted game
 * @returns the reader; it answers undefined when the game's story is not a compiled one
 */
export function characterWordOf(game: object): CharacterWordOf {
  const running = game as GameWithStory;
  return (entityId, word) => {
    const story = running.engine?.getStory?.();
    return answers(story) && running.world ? story.readCharacterWord(running.world, entityId, word) : undefined;
  };
}

/**
 * The reader of state pins for one game, as `characterWordOf` is of
 * characters' words: only the story knows which group a word belongs to.
 *
 * @param game the booted game
 * @returns the reader; it answers undefined when the game's story is not a compiled one
 */
export function statePinOf(game: object): NonNullable<StoryStateKeys['statePin']> {
  const running = game as GameWithStory;
  return (owner, group, word) => {
    const story = running.engine?.getStory?.();
    return answers(story) && running.world ? story.readStatePin(running.world, owner, group, word) : undefined;
  };
}

/**
 * What the state evaluator reads a game's story by.
 *
 * @param game the booted game
 * @returns the loader's keys, and the reader of characters' words
 */
export function storyStateKeysOf(game: object): StoryStateKeys {
  return { ...CHORD_STORY_STATE_KEYS, characterWord: characterWordOf(game), statePin: statePinOf(game) };
}
