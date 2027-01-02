/**
 * @sharpee/story-loader — the Story IR interpreter (ADR-210).
 *
 * Purpose: construct a generic `Story` implementation from compiled Story IR —
 * world building, phrase registration, custom vocabulary, endings, and (Phase 5)
 * event-rule binding, the expression evaluator, occurrence materialization,
 * and seeded RNG.
 *
 * Public interface: createStory(), ChordStory, StoryLoaderOptions, LoadError,
 * CHORD_STATE_PREFIX; arrange() and parsePin() (ADR-356 D2 — the pin
 * grammar's one parser and the arrange primitive that performs it; the
 * parser is also published on its own subpath, `./pin-grammar`, for the
 * browser-bundled assertion core); PLATFORM_STATE_READS and its two readers
 * (the platform state words as trait fields, on `./platform-state-reads`
 * for the same reason).
 *
 * Owner context: Chord runtime consumer. Language-neutral by design — it
 * consumes IR and never sees Chord syntax. Depends on the platform
 * (world-model, helpers, engine, if-domain, core); nothing platform depends
 * on it (ADR-210 Direction rule).
 */

export { LoadError } from './errors.js';
export { arrange } from './arrange.js';
export type { ArrangeContext, ArrangeResult, ArrangeShape } from './arrange.js';
export { parsePin } from './pin-grammar.js';
export type { CharacterWordRead, ParsedPin, PinOperator, PinShape } from './pin-grammar.js';
export { PLATFORM_STATE_READS, platformStateHolds, spelledPlatformState } from './platform-state-reads.js';
export type { PlatformStateFields, PlatformStateRead } from './platform-state-reads.js';
export { HIDING_POSITIONS, SETTING_SCHEMA } from './setting-schema.js';
export type { SettingSpec, SettingValueType } from './setting-schema.js';
export { EVENT_TRIGGERS, EVENT_PAYLOAD_FIELDS, REGION_EVENT_TRIGGERS, LISTENER_EVENT_TRIGGERS } from './event-contract.js';
export { ChordDataTrait, ChordDetailTrait, ChordStory, createStory, StoryLoaderOptions } from './loader.js';
export { Evaluator, EvalContext } from './evaluator.js';
export { ChordRuntime, ChordBehaviorTrait } from './runtime.js';
/** `{br}` as a line break, for a tool that shows a text as it prints (`sharpee preview`). */
export { withLineBreaks } from './text.js';
export { PHRASEBOOK_DATA } from './phrasebook-data.js';
export type { PhrasebookData } from './phrasebook-data.js';
export {
  CHORD_CLAUSE_OCCURRENCE_PREFIX,
  CHORD_GONE_PREFIX,
  CHORD_OCCURRENCE_PREFIX,
  CHORD_RNG_KEY,
  CHORD_SELECT_PREFIX,
  CHORD_STATE_PREFIX,
  CHORD_IR_ID_ATTRIBUTE,
  CHORD_STORY_STATE_KEY,
  CHORD_TIMER_PREFIX,
  CHORD_TRAIT_PREFIX,
  machineKey,
  stateGroupKey,
  PLAYER_SENTINEL,
  clauseOccurrenceKey,
  counterKey,
  selectOccurrenceKey,
  timerKey,
} from './state-keys.js';
export type { TimerRecord } from './state-keys.js';
/** ADR-388 D2 / ADR-289 D2: the loader's identity backstops. */
export { assertClauseIds, assertIdentity, assertSelectIds } from './select-ids.js';
/**
 * ADR-255 alias map (Interface Contract 3) — exported for `sharpee messages`
 * (ADR-333 D4a), which joins it with the language pack for the IDE.
 */
export { MESSAGE_ALIAS_TO_ACTION_ID, aliasToActionMessageId } from './message-alias-map.js';
