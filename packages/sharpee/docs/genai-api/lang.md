# @sharpee/lang-en-us

English language provider, message resolution, formatters.

---

### language-provider

```typescript
/**
 * The English language provider: every user-facing string the platform
 * renders, resolved by message id, plus the vocabulary and grammar shapes the
 * parser and the assembler read. Self-contained, with no dependency outside
 * the shared contracts. The engine's prose pipeline resolves each event's
 * message id through this provider at turn end; nothing else formats text.
 *
 * Public interface: EnglishLanguageProvider (implements ParserLanguageProvider),
 *   and the default export, one shared instance.
 * Owner context: @sharpee/lang-en-us
 *
 * References:
 *   ADR-174 — the prose pipeline became the sole consumer of getMessage.
 *   ADR-158 — the formatter chain the assembler applies to a resolved message.
 */
import { type ParserLanguageProvider, type ActionHelp, type VerbVocabulary, type DirectionVocabulary, type SpecialVocabulary, type LanguageWords, type DeterminerVocabulary, type LanguageGrammarPattern, type LocaleSettings, type RenderContext } from '@sharpee/if-domain';
import type { ITextBlock } from '@sharpee/text-blocks';
import type { PronounSetForms } from './assembler/index.js';
import type { FormRules } from './data/words.js';
import { type MessagePlace, type MessageVariable, type PreviewVoice } from '@sharpee/if-domain';
import { NarrativeContext } from './perspective/index.js';
/**
 * English language data and rules
 */
export declare class EnglishLanguageProvider implements ParserLanguageProvider {
    readonly languageCode = "en-US";
    readonly languageName = "English (US)";
    readonly textDirection: 'ltr';
    private messages;
    private customActionPatterns;
    private narrativeContext;
    private serialComma;
    private readonly assembler;
    constructor();
    /**
     * Load the core system messages: parser and validator failures, the
     * disambiguation prompt, and the story-rule lead. The prose pipeline
     * resolves these when a command fails before any action runs.
     */
    private loadCoreMessages;
    /**
     * Set narrative settings for perspective-aware message resolution (ADR-089)
     *
     * This should be called by the engine after loading a story to configure
     * how {You}, {your}, {take} placeholders are resolved.
     *
     * @param settings Narrative settings from story config
     */
    setNarrativeSettings(settings: NarrativeContext): void;
    /**
     * Get current narrative context
     */
    getNarrativeContext(): NarrativeContext;
    /**
     * Load messages from all action language definitions
     */
    private loadActionMessages;
    /**
     * Load NPC messages (ADR-070)
     */
    private loadNpcMessages;
    /**
     * Load the character system's messages: what a player sees of one character telling another something (ADR-144)
     */
    private loadCharacterMessages;
    /**
     * Load spatial-sound prose defaults (ADR-172 Phase 5).
     *
     * Per-`(kind, audibility_tier)` defaults the sound dispatcher (Phase
     * 6) resolves when rendering an `AudibilityEvent` for a listener.
     * Story authors override per kind via the standard message-override
     * mechanism.
     */
    private loadSoundMessages;
    /**
     * Load platform-event prose defaults (save/restore/undo outcomes).
     * The prose pipeline renders a `platform.*` event via the message
     * registered under the event type; stories override the same ids.
     */
    private loadPlatformMessages;
    /**
     * Get a message by its ID with optional parameter substitution
     *
     * Supports three types of placeholders:
     * 1. Perspective placeholders (ADR-089): {You}, {your}, {take}, etc.
     *    - Resolved based on narrative context (1st/2nd/3rd person)
     * 2. Simple `{key}` placeholders → `String(params[key])`.
     *
     * The ADR-095 formatter chain is gone (ADR-192): entity-aware article / list /
     * verb realization lives in the phrase pipeline ({@link renderMessage}). This
     * string path remains for non-phrase callers (e.g. core prompts) and does plain
     * substitution only — no articles, lists, or `:`-chains.
     *
     * @param messageId Full message ID (e.g., 'if.action.taking.taken')
     * @param params Parameters to substitute in the message
     * @returns The resolved message text, or the ID when not registered
     */
    getMessage(messageId: string, params?: Record<string, any>): string;
    /**
     * Get the raw, unresolved template for a message ID (ADR-192 phrase path).
     *
     * Returns the author template verbatim — no perspective resolution, no
     * parameter substitution. The phrase pipeline resolves perspective and parses
     * the result; see {@link renderMessage}.
     *
     * @param messageId Full message ID (e.g. 'if.action.taking.taken')
     * @returns The raw template, or undefined when the ID is not registered
     */
    getTemplate(messageId: string): string | undefined;
    /**
     * Locale realization settings (ADR-192). The engine reads these when building
     * the per-turn render context so the Assembler agrees over the story's
     * configured knobs.
     *
     * @returns The current locale settings (serial comma, …)
     */
    getLocaleSettings(): LocaleSettings;
    /**
     * The narrative grammatical person of the player subject (ADR-199 §4 B),
     * mapped from the ADR-089 perspective ('1st'/'2nd'/'3rd' → first/second/third).
     *
     * @returns the player subject's grammatical person under the current narration
     */
    getNarrativePerson(): 'first' | 'second' | 'third';
    /**
     * Render a message to text blocks through the phrase pipeline (ADR-192 §6).
     *
     * Phrase-path replacement for {@link getMessage}: resolve perspective
     * placeholders (kept as a string pre-pass, ADR-089), parse the template into a
     * `Phrase` tree, then realize it with the Assembler against `ctx`. A missing
     * template realizes to a literal of the ID, mirroring `getMessage`'s
     * echo-the-ID fallback.
     *
     * @param messageId Full message ID
     * @param params Parameter/producer bindings keyed by placeholder name
     * @param ctx The per-message render context (world, settings, seams)
     * @returns The realized text blocks
     */
    renderMessage(messageId: string, params: Record<string, unknown>, ctx: RenderContext): ITextBlock[];
    /**
     * Realize a template string directly — {@link renderMessage} minus the
     * registry lookup (ADR-250 D4). The engine's phrasebook read point calls
     * this with a book-resolved template; the `messages` map is not consulted.
     *
     * @param template The template text
     * @param params Parameter/producer bindings keyed by placeholder name
     * @param ctx The per-message render context (world, settings, seams)
     * @returns The realized text blocks
     */
    renderTemplate(template: string, params: Record<string, unknown>, ctx: RenderContext): ITextBlock[];
    /**
     * Read one template into a phrase tree: the perspective pre-pass, then the
     * template parser. The two steps every template gets, whether it is a
     * message's own text or one variant of a phrase.
     *
     * @param template the template text
     * @param params the bindings its placeholders are read against
     * @param ctx the per-message render context
     * @returns the parsed phrase
     * @throws PhraseParseError on an unbound param or a form the parser refuses
     */
    private templateToPhrase;
    /**
     * Replace each bound `TemplateChoice` with the `Choice` phrase built from
     * its templates. Every variant is read with the message's other bindings
     * (never its own key, so a variant cannot name the choice it belongs to),
     * so a marker nobody bound in any variant fails the whole line here,
     * before the Assembler picks one and advances the counter.
     *
     * @param params the message's bindings
     * @param ctx the per-message render context
     * @returns `params` itself when it binds no template choice; otherwise a
     *   copy with each one replaced
     * @throws PhraseParseError when a template choice has no template, or a
     *   variant does not parse
     */
    private withBuiltChoices;
    /**
     * Whether the message's bound actor is an entity other than the player
     * (ADR-328 D4): a `NounPhrase` under the reserved actor key whose
     * `referableId` is set and differs from the narrative's player id.
     */
    private hasNonPlayerActor;
    /**
     * Set whether lists use the serial (Oxford) comma (ADR-190). Default true.
     * @param on true → "a, b, and c"; false → "a, b and c"
     */
    setSerialComma(on: boolean): void;
    /**
     * Check if a message exists
     * @param messageId The message identifier
     * @returns True if the message exists
     */
    hasMessage(messageId: string): boolean;
    /**
     * Get patterns/aliases for an action
     * @param actionId The action identifier (e.g., 'if.action.taking')
     * @returns Array of patterns or undefined if action not found
     */
    getActionPatterns(actionId: string): string[] | undefined;
    /**
     * Get structured help information for an action
     * @param actionId The action identifier (e.g., 'if.action.taking')
     * @returns Structured help information or undefined if not found
     */
    getActionHelp(actionId: string): ActionHelp | undefined;
    /**
     * Get all supported actions
     * @returns Array of action IDs
     */
    getSupportedActions(): string[];
    /**
     * Returns all registered message IDs and their text.
     * Used by tooling for language introspection.
     *
     * @returns Copy of the internal message map
     */
    getAllMessages(): Map<string, string>;
    /**
     * A message's contract (ADR-422 D11): the variables the platform gives it,
     * worked out from the package's own text and its line in the contract table.
     * A text a story added or replaced with `addMessage` does not change it.
     *
     * @param id The message identifier
     * @returns the variables; empty for a message that has none
     * @throws when the package has no such message
     */
    getMessageVariables(id: string): readonly MessageVariable[];
    /**
     * Where a message belongs in a list of all of them (ADR-422 D1).
     *
     * @param id The message identifier
     * @returns its group and section
     * @throws when no group takes the id
     */
    describeMessage(id: string): MessagePlace;
    /**
     * The voices a preview can be shown in; the first is the one to begin with.
     *
     * @returns a fresh copy of the voices
     */
    getPreviewVoices(): PreviewVoice[];
    /**
     * Render a text as the message would print, with the package's own sample
     * values (ADR-422 D3). It does not test the text against the contract, and
     * it changes nothing in this provider.
     *
     * @param id The message identifier, whose contract says which values exist
     * @param template The text to render
     * @param voiceId One of {@link getPreviewVoices}
     * @returns the text, or why it cannot be rendered
     * @throws when the package has no such message
     */
    previewTemplate(id: string, template: string, voiceId: string): {
        text: string;
    } | {
        problem: string;
    };
    /**
     * Get entity name/description
     * @param entity Entity object or ID
     * @returns Entity name or fallback
     */
    getEntityName(entity: any): string;
    /**
     * Get all messages for a given action
     * @param actionId Action identifier
     * @returns Map of message keys to messages
     */
    getActionMessages(actionId: string): Map<string, string> | null;
    getVerbs(): VerbVocabulary[];
    /**
     * The one direction table (ADR-387 D5), from the word table: each
     * direction's canonical id, words and abbreviations.
     * @returns a fresh copy of the table's entries
     */
    getDirections(): DirectionVocabulary[];
    getSpecialVocabulary(): SpecialVocabulary;
    /**
     * The words the world needs from English (ADR-387 D2): the self words,
     * the name stopwords and what REMEMBER can list, from the one word table.
     *
     * @returns the language words the engine assigns to the world at install
     */
    getLanguageWords(): LanguageWords;
    /**
     * English's plain singular and plural rules (ADR-409 D2), from the one word table. The
     * stdlib manifest carries them to the compiler, which applies them once to
     * a name's last word and each aka word; nothing reads them at runtime.
     *
     * @returns the suffix rules and the unsafe endings
     */
    getFormRules(): FormRules;
    getListSeparators(): string[];
    getMannerAdverbs(): string[];
    parseCardinal(words: readonly string[]): number | null;
    getOrdinalNumbers(): Readonly<Record<string, number>>;
    getCommonAdjectives(): string[];
    getCommonNouns(): string[];
    getPrepositions(): string[];
    getDeterminers(): DeterminerVocabulary[];
    getConjunctions(): string[];
    getNumbers(): string[];
    getGrammarPatterns(): LanguageGrammarPattern[];
    formatList(items: string[], conjunction?: 'and' | 'or'): string;
    getIndefiniteArticle(noun: string): string;
    pluralize(noun: string): string;
    isIgnoreWord(word: string): boolean;
    /**
     * Add a custom message to the language provider
     * @param messageId The message identifier (e.g., 'custom.action.message')
     * @param template The message template with optional {param} placeholders
     */
    addMessage(messageId: string, template: string): void;
    /**
     * Register a named pronoun set (ADR-242 D7) — the loader's
     * `extendLanguage` registration surface beside `addMessage` (probed
     * structurally; the loader stays locale-neutral). Forms flow to the
     * Assembler's pronoun authority, consulted before the standard rows.
     * @param name The set name as declared (`define pronouns ze`)
     * @param forms The five case forms (subject/object/possessive/possessivePronoun/reflexive)
     */
    registerPronounSet(name: string, forms: PronounSetForms): void;
    /**
     * Add help information for a custom action
     * @param actionId The action identifier (e.g., 'custom.action.foo')
     * @param help The help information including usage, description, examples
     */
    addActionHelp(actionId: string, help: ActionHelp): void;
    /**
     * Add custom patterns/aliases for an action
     * @param actionId The action identifier
     * @param patterns Array of verb patterns/aliases
     */
    addActionPatterns(actionId: string, patterns: string[]): void;
}
declare const _default: EnglishLanguageProvider;
export default _default;
```

### data/verbs

```typescript
/**
 * @file English Verb Definitions
 * @description Verb mappings for English language
 */
/**
 * Standard Interactive Fiction action identifiers
 * These match the action IDs used in the IF system
 */
export declare const IFActions: {
    readonly GOING: 'if.action.going';
    readonly ENTERING: 'if.action.entering';
    readonly EXITING: 'if.action.exiting';
    readonly CLIMBING: 'if.action.climbing';
    readonly LOOKING: 'if.action.looking';
    readonly EXAMINING: 'if.action.examining';
    readonly REMEMBERING: 'if.action.remembering';
    readonly READING: 'if.action.reading';
    readonly SEARCHING: 'if.action.searching';
    readonly LISTENING: 'if.action.listening';
    readonly SMELLING: 'if.action.smelling';
    readonly TOUCHING: 'if.action.touching';
    readonly TAKING: 'if.action.taking';
    readonly DROPPING: 'if.action.dropping';
    readonly PUTTING: 'if.action.putting';
    readonly INSERTING: 'if.action.inserting';
    readonly OPENING: 'if.action.opening';
    readonly CLOSING: 'if.action.closing';
    readonly LOCKING: 'if.action.locking';
    readonly UNLOCKING: 'if.action.unlocking';
    readonly SWITCHING_ON: 'if.action.switching_on';
    readonly SWITCHING_OFF: 'if.action.switching_off';
    readonly PUSHING: 'if.action.pushing';
    readonly PULLING: 'if.action.pulling';
    readonly TURNING: 'if.action.turning';
    readonly GIVING: 'if.action.giving';
    readonly SHOWING: 'if.action.showing';
    readonly THROWING: 'if.action.throwing';
    readonly ATTACKING: 'if.action.attacking';
    readonly TALKING: 'if.action.talking';
    readonly ASKING: 'if.action.asking';
    readonly TELLING: 'if.action.telling';
    readonly ANSWERING: 'if.action.answering';
    readonly SAYING_GOODBYE: 'if.action.saying_goodbye';
    readonly WEARING: 'if.action.wearing';
    readonly TAKING_OFF: 'if.action.taking_off';
    readonly EATING: 'if.action.eating';
    readonly DRINKING: 'if.action.drinking';
    readonly LOWERING: 'if.action.lowering';
    readonly RAISING: 'if.action.raising';
    readonly CUTTING: 'if.action.cutting';
    readonly DIGGING: 'if.action.digging';
    readonly REMOVING: 'if.action.removing';
    readonly HIDING: 'if.action.hiding';
    readonly REVEALING: 'if.action.revealing';
    readonly JUMPING: 'if.action.jumping';
    readonly KISSING: 'if.action.kissing';
    readonly WAVING: 'if.action.waving';
    readonly SAYING_YES: 'if.action.saying_yes';
    readonly SAYING_NO: 'if.action.saying_no';
    readonly SAYING_SORRY: 'if.action.saying_sorry';
    readonly LOOKING_UNDER: 'if.action.looking_under';
    readonly EMPTYING: 'if.action.emptying';
    readonly BURNING: 'if.action.burning';
    readonly SETTING: 'if.action.setting';
    readonly ASKING_FOR: 'if.action.asking_for';
    readonly CONSULTING: 'if.action.consulting';
    readonly BUYING: 'if.action.buying';
    readonly TYING: 'if.action.tying';
    readonly UNTYING: 'if.action.untying';
    readonly LIGHTING: 'if.action.lighting';
    readonly EXTINGUISHING: 'if.action.extinguishing';
    readonly STEERING: 'if.action.steering';
    readonly SETTING_COURSE: 'if.action.setting_course';
    readonly INVENTORY: 'if.action.inventory';
    readonly WAITING: 'if.action.waiting';
    readonly SLEEPING: 'if.action.sleeping';
    readonly WAKING: 'if.action.waking';
    readonly SAVING: 'if.action.saving';
    readonly RESTORING: 'if.action.restoring';
    readonly RESTARTING: 'if.action.restarting';
    readonly QUITTING: 'if.action.quitting';
    readonly HELP: 'if.action.help';
    readonly ABOUT: 'if.action.about';
    readonly SCORING: 'if.action.scoring';
    readonly AGAIN: 'if.action.again';
    readonly UNDOING: 'if.action.undoing';
    readonly VERSION: 'if.action.version';
    readonly TRACE: 'author.trace';
};
export interface VerbDefinition {
    action: string;
    verbs: string[];
    requiresObject: boolean;
    allowsIndirectObject?: boolean;
}
/**
 * English verb definitions mapping verbs to IF actions
 */
export declare const englishVerbs: VerbDefinition[];
```

### grammar

```typescript
/**
 * English-specific grammar types and constants
 *
 * This module defines the parts of speech and grammatical structures
 * specific to the English language. Other languages will have their
 * own grammar modules with different parts of speech.
 */
/**
 * English parts of speech
 *
 * Note: This is specific to English and may not apply to other languages.
 * For example, Japanese has particles, Turkish has postpositions, etc.
 */
export declare const EnglishPartsOfSpeech: Readonly<{
    readonly VERB: 'verb';
    readonly NOUN: 'noun';
    readonly ADJECTIVE: 'adjective';
    readonly ARTICLE: 'article';
    readonly PREPOSITION: 'preposition';
    readonly PRONOUN: 'pronoun';
    readonly DETERMINER: 'determiner';
    readonly CONJUNCTION: 'conjunction';
    readonly INTERJECTION: 'interjection';
    readonly DIRECTION: 'direction';
    readonly ADVERB: 'adverb';
    readonly AUXILIARY: 'auxiliary';
}>;
/**
 * Type for English parts of speech values
 */
export type EnglishPartOfSpeech = typeof EnglishPartsOfSpeech[keyof typeof EnglishPartsOfSpeech];
/**
 * English grammar patterns
 *
 * These patterns describe common command structures in English
 */
export declare const EnglishGrammarPatterns: {
    readonly VERB_ONLY: {
        readonly name: 'verb_only';
        readonly elements: readonly ['VERB'];
        readonly example: 'look';
        readonly description: 'Simple intransitive verb';
    };
    readonly VERB_NOUN: {
        readonly name: 'verb_noun';
        readonly elements: readonly ['VERB', 'NOUN_PHRASE'];
        readonly example: 'take ball';
        readonly description: 'Transitive verb with direct object';
    };
    readonly VERB_NOUN_PREP_NOUN: {
        readonly name: 'verb_noun_prep_noun';
        readonly elements: readonly ['VERB', 'NOUN_PHRASE', 'PREP', 'NOUN_PHRASE'];
        readonly example: 'put ball in box';
        readonly description: 'Ditransitive verb with direct and indirect objects';
    };
    readonly VERB_PREP_NOUN: {
        readonly name: 'verb_prep_noun';
        readonly elements: readonly ['VERB', 'PREP', 'NOUN_PHRASE'];
        readonly example: 'look at painting';
        readonly description: 'Verb with prepositional phrase';
    };
    readonly VERB_PARTICLE_NOUN: {
        readonly name: 'verb_particle_noun';
        readonly elements: readonly ['VERB', 'PARTICLE', 'NOUN_PHRASE'];
        readonly example: 'pick up ball';
        readonly description: 'Phrasal verb with direct object';
    };
    readonly VERB_NOUN_PARTICLE: {
        readonly name: 'verb_noun_particle';
        readonly elements: readonly ['VERB', 'NOUN_PHRASE', 'PARTICLE'];
        readonly example: 'put ball down';
        readonly description: 'Phrasal verb with object before particle';
    };
    readonly VERB_DIRECTION: {
        readonly name: 'verb_direction';
        readonly elements: readonly ['VERB', 'DIRECTION'];
        readonly example: 'go north';
        readonly description: 'Movement verb with direction';
    };
    readonly DIRECTION_ONLY: {
        readonly name: 'direction_only';
        readonly elements: readonly ['DIRECTION'];
        readonly example: 'north';
        readonly description: 'Implicit movement command';
    };
};
/**
 * Type for English grammar pattern names
 */
export type EnglishGrammarPatternName = keyof typeof EnglishGrammarPatterns;
/**
 * English verb forms and conjugations
 */
export interface EnglishVerbForms {
    /** Base form (infinitive without 'to') */
    base: string;
    /** Third person singular present */
    thirdPersonSingular?: string;
    /** Past tense */
    past?: string;
    /** Past participle */
    pastParticiple?: string;
    /** Present participle (-ing form) */
    presentParticiple?: string;
    /** Imperative form (usually same as base) */
    imperative?: string;
}
/**
 * English noun properties
 */
export interface EnglishNounProperties {
    /** Singular form */
    singular: string;
    /** Plural form */
    plural?: string;
    /** Is this a mass noun (uncountable)? */
    isMassNoun?: boolean;
    /** Is this a proper noun? */
    isProperNoun?: boolean;
    /** Common adjectives that collocate with this noun */
    commonAdjectives?: string[];
}
/**
 * Utility functions for English grammar
 */
export declare const EnglishGrammarUtils: {
    /**
     * Check if a word is likely an article
     */
    isArticle(word: string): boolean;
    /**
     * Check if a word is a common determiner
     */
    isDeterminer(word: string): boolean;
    /**
     * Check if a word is a pronoun
     */
    isPronoun(word: string): boolean;
    /**
     * Check if a word is a conjunction
     */
    isConjunction(word: string): boolean;
    /**
     * Get the indefinite article for a word
     */
    getIndefiniteArticle(word: string): 'a' | 'an';
};
/**
 * Export all grammar types and constants
 */
export * from './index.js';
```

### actions

```typescript
/**
 * English language content for all standard actions
 *
 * Each action has its own file with patterns, messages, and help text
 */
export * from './taking.js';
export * from './dropping.js';
export * from './looking.js';
export * from './inventory.js';
export * from './examining.js';
export * from './going.js';
export * from './opening.js';
export * from './closing.js';
export * from './putting.js';
export * from './inserting.js';
export * from './removing.js';
export * from './wearing.js';
export * from './taking-off.js';
export * from './locking.js';
export * from './unlocking.js';
export * from './entering.js';
export * from './exiting.js';
export * from './climbing.js';
export * from './searching.js';
export * from './listening.js';
export * from './smelling.js';
export * from './touching.js';
export * from './reading.js';
export * from './switching-on.js';
export * from './switching-off.js';
export * from './pushing.js';
export * from './pulling.js';
export * from './turning.js';
export * from './lowering.js';
export * from './raising.js';
export * from './giving.js';
export * from './showing.js';
export * from './talking.js';
export * from './asking.js';
export * from './telling.js';
export * from './answering.js';
export * from './saying-goodbye.js';
export * from './throwing.js';
export * from './eating.js';
export * from './drinking.js';
export * from './attacking.js';
export * from './hiding.js';
export * from './waiting.js';
export * from './sleeping.js';
export * from './waking.js';
export * from './scoring.js';
export * from './hunger.js';
export * from './help.js';
export * from './about.js';
export * from './version.js';
export * from './saving.js';
export * from './restoring.js';
export * from './quitting.js';
export * from './restarting.js';
export * from './undoing.js';
export * from './again.js';
export * from './jumping.js';
export * from './kissing.js';
export * from './remembering.js';
export * from './waving.js';
export * from './saying-yes.js';
export * from './saying-no.js';
export * from './saying-sorry.js';
export * from './looking-under.js';
export * from './emptying.js';
export * from './burning.js';
export * from './setting.js';
export * from './asking-for.js';
export * from './consulting.js';
export * from './buying.js';
export * from './tying.js';
export * from './untying.js';
export * from './lighting.js';
export * from './extinguishing.js';
export * from './steering.js';
export * from './setting-course.js';
/**
 * All standard action language definitions
 */
export declare const standardActionLanguage: {
    actionId: string;
    patterns: string[];
    messages: {};
    help: {
        description: string;
        examples: string;
        summary: string;
    };
}[];
```

### npc/npc

```typescript
/**
 * Language content for the standard NPC behaviors (ADR-070; ADR-328 D5)
 *
 * Only what a behavior NARRATES lives here — a guard's blocking line, a
 * wanderer noticing the player, a follower following. What an NPC DOES
 * (take, go, attack) renders through the action's own messages in the
 * actor's voice (ADR-328 D4); no third-person "npc.takes" dialect exists.
 *
 * Attribution lines name the acting NPC via a `speaker` NounPhrase param (ADR-203)
 * and agree their verb with it via the ADR-199 Verb atom (`{verb:LEMMA speaker}`).
 * The article is the ADR-192 hint (`{the speaker}` here; author-overridable). The
 * `{capitalize …}` hint supplies the sentence-initial capital (top-level messages are
 * not sentence-initial by default, so auto-cap does not fire here).
 */
export declare const npcLanguage: {
    messages: {
        'npc.notices_player': string;
        'npc.follows': string;
        'npc.guard.blocks': string;
    };
};
```

### npc/propagation

```typescript
/**
 * Language content for propagation system (ADR-144)
 *
 * Platform default witnessed messages per propagation coloring.
 * Authors override per-fact via FactOverride.witnessed.
 *
 * Owner context: @sharpee/lang-en-us / npc
 */
export declare const propagationLanguage: {
    messages: {
        'character.propagation.witnessed.neutral': string;
        'character.propagation.witnessed.dramatic': string;
        'character.propagation.witnessed.vague': string;
        'character.propagation.witnessed.fearful': string;
        'character.propagation.witnessed.conspiratorial': string;
    };
};
```

### perspective/placeholder-resolver

```typescript
/**
 * Perspective Placeholder Resolver
 *
 * ADR-089 Phase D: Resolves perspective-aware placeholders in messages.
 *
 * Placeholders:
 * - {You} / {you} - Subject pronoun ("I", "You", "She")
 * - {Your} / {your} - Possessive adjective ("My", "Your", "Her")
 * - {Yours} / {yours} - Possessive pronoun ("Mine", "Yours", "Hers")
 * - {Yourself} / {yourself} - Reflexive ("Myself", "Yourself", "Herself")
 * - {You're} / {you're} - Contraction ("I'm", "You're", "She's")
 * - {verb} - Conjugated verb (e.g., {take} -> "take" or "takes")
 */
/**
 * Pronoun set for an entity (matches world-model PronounSet)
 *
 * Defined locally to avoid lang-en-us depending on world-model.
 * Engine should pass player pronouns when setting narrative context.
 */
export interface PronounSet {
    /** Nominative case: "he", "she", "they", "xe" */
    subject: string;
    /** Accusative case: "him", "her", "them", "xem" */
    object: string;
    /** Possessive pronoun (standalone): "his", "hers", "theirs", "xyrs" */
    possessive: string;
    /** Possessive adjective (before noun): "his", "her", "their", "xyr" */
    possessiveAdj: string;
    /** Reflexive: "himself", "herself", "themselves", "xemself" */
    reflexive: string;
    /** Verb agreement: 'singular' or 'plural' (they takes plural verbs) */
    verbForm: 'singular' | 'plural';
}
/**
 * Standard pronoun sets (matches world-model PRONOUNS)
 */
export declare const PRONOUNS: {
    readonly HE_HIM: {
        readonly subject: 'he';
        readonly object: 'him';
        readonly possessive: 'his';
        readonly possessiveAdj: 'his';
        readonly reflexive: 'himself';
        readonly verbForm: 'singular';
    };
    readonly SHE_HER: {
        readonly subject: 'she';
        readonly object: 'her';
        readonly possessive: 'hers';
        readonly possessiveAdj: 'her';
        readonly reflexive: 'herself';
        readonly verbForm: 'singular';
    };
    readonly THEY_THEM: {
        readonly subject: 'they';
        readonly object: 'them';
        readonly possessive: 'theirs';
        readonly possessiveAdj: 'their';
        readonly reflexive: 'themselves';
        readonly verbForm: 'plural';
    };
};
/**
 * Narrative perspective
 */
export type Perspective = '1st' | '2nd' | '3rd';
/**
 * Narrative settings for placeholder resolution
 */
export interface NarrativeContext {
    perspective: Perspective;
    playerPronouns?: PronounSet;
}
/**
 * Default narrative context (2nd person)
 */
export declare const DEFAULT_NARRATIVE_CONTEXT: NarrativeContext;
/**
 * The context whose conjugation is the 3rd-person-singular surface — the form
 * the phrase algebra's `Verb` atom takes as its lemma (ADR-199 §1). Used to
 * rewrite a bare perspective verb into a subject-agreeing `{verb:…}` atom.
 */
export declare const THIRD_SINGULAR_CONTEXT: NarrativeContext;
/**
 * Conjugate a verb based on perspective
 *
 * @param verb Base form of verb (e.g., "take", "open")
 * @param context Narrative context
 * @returns Conjugated verb
 */
export declare function conjugateVerb(verb: string, context: NarrativeContext): string;
/**
 * Resolve perspective placeholders in a message
 *
 * Placeholders:
 * - {You} / {you} - Subject pronoun
 * - {Your} / {your} - Possessive adjective
 * - {Yours} / {yours} - Possessive pronoun
 * - {Yourself} / {yourself} - Reflexive
 * - {You're} / {you're} - Contraction
 * - {verb} - Any verb in curly braces gets conjugated
 *
 * @param message Message with placeholders
 * @param context Narrative context
 * @returns Message with resolved placeholders
 */
export declare function resolvePerspectivePlaceholders(message: string, context?: NarrativeContext, params?: Record<string, unknown>): string;
/**
 * Rewrite the `{You}` placeholder family and every bare perspective verb into
 * phrase-algebra forms anchored on the acting entity (ADR-328 D4), for a
 * message whose actor is NOT the player. The caller decides that (it knows the
 * narrative's player id); this function only rewrites. The rewritten template
 * renders through the Assembler, which agrees each verb with the actor's
 * number and person (ADR-199 §4 B) and applies the definite article — so
 * `{You} {take} {the item}.` becomes "The thief takes the lamp." for a unique
 * NPC, "Jack takes the lamp." for a proper-named one, and "The mercenaries take
 * the lamp." for a plural one.
 *
 * Forms: `{You}`/`{you}` → the actor as subject/object; `{Your}`/`{your}` (and
 * `{Yours}`/`{yours}`) → the actor's possessive (`'s`); `{You're}`/`{you're}` →
 * the actor + an agreeing "is"; `{Yourself}`/`{yourself}` → a reflexive pronoun
 * of the last-mentioned referent (ADR-197 — the actor, once named); a bare
 * `{verb}` → `{verb:<3rd-singular lemma> <actor>}`.
 *
 * @param message the template text
 * @param params the bound params (bare words that are params are left alone)
 * @param actorKey the param key the actor's NounPhrase is bound under
 * @returns the rewritten template, ready for `parsePhraseTemplate`
 */
export declare function expandActorPlaceholders(message: string, params: Record<string, unknown>, actorKey: string): string;
```

### assembler/english-assembler

```typescript
/**
 * @file English Assembler — realizes a phrase tree to text blocks (ADR-192 §4).
 *
 * Purpose: the single English-locale component that walks a `Phrase` tree and
 * is the SOLE authority for every cross-cutting correctness concern — article,
 * agreement, punctuation, whitespace, reference, and case. It replaces the
 * left-to-right formatter chain (`applyFormatters`) whose early collapse to a
 * bare string lost the metadata neighbours need to agree against.
 *
 * Public interface: `EnglishAssembler` (implements `Assembler`),
 * `ASSEMBLER_DEFAULT_BLOCK_KEY`, and the standalone `capitalizeSentenceStart`
 * case-authority helper.
 *
 * Owner context: `@sharpee/lang-en-us` — English realization. The ADR-190 list
 * formatter logic is reproduced here in the `PhraseList` case (the old
 * `formatters/list.ts` is retired in Phase 3, not called from here).
 *
 * INVARIANT (ADR-192 §7): `realize` is a pure function of `(tree, ctx)` GIVEN the
 * `textState` snapshot — the same tree, context, and counters yield byte-identical
 * output. No clocks, no `Math.random`. The one declared state transition is a
 * `Choice` advancing its `textState` counter (ADR-196 §3) — seeded, deterministic.
 *
 * All if-domain kinds are realized here: the foundational kinds (Literal,
 * NounPhrase, PhraseList, Sequence, Empty) plus the `Verb` (199), `Verbatim`
 * (200), `Numeral` (198), `Pronoun` (197), `Contents` (194), `Slot` (195), and
 * `Optional` / `Choice` (196) atoms. `PhraseNotImplementedError` is now only a
 * defensive guard against a future unhandled kind.
 */
import { type Assembler, type Phrase, type RenderContext } from '@sharpee/if-domain';
import { type ITextBlock } from '@sharpee/text-blocks';
/**
 * Default channel key for a realized tree. Phase 2 emits one block; the report
 * layer (ADR-192 §6, Phase 4) assigns real channel keys (room.name, …) as it
 * wires per-event trees.
 */
export declare const ASSEMBLER_DEFAULT_BLOCK_KEY: "action.result";
/** The five case forms of a registered pronoun set (ADR-242 D7). */
export interface PronounSetForms {
    subject: string;
    object: string;
    possessive: string;
    possessivePronoun: string;
    reflexive: string;
}
/**
 * Register a named pronoun set (ADR-242 D7). Called by the language
 * provider's `registerPronounSet` (the loader's `extendLanguage` probe);
 * a re-registration overwrites (last-wins, the `addMessage` convention).
 * @param name the set name as declared (`define pronouns ze`)
 * @param forms the five case forms
 */
export declare function registerPronounSet(name: string, forms: PronounSetForms): void;
/**
 * Capitalize the first alphabetic character of a sentence. Exposed as the Case
 * authority; the explicit `{capitalize …}` template hint is wired to it by the
 * parser in Phase 3 (ADR-192 §5). Not auto-applied — realization preserves the
 * author's case unless capitalization is requested.
 *
 * @param text the realized text
 * @returns the text with its first letter upper-cased
 */
export declare function capitalizeSentenceStart(text: string): string;
/**
 * The English Assembler. Realizes a phrase tree to text blocks under the default
 * channel key; the report layer re-keys per channel.
 */
export declare class EnglishAssembler implements Assembler {
    /**
     * Realize a phrase tree to text blocks.
     *
     * Newlines in the realized text are lifted to block boundaries (no block's
     * content carries `\n`); horizontal whitespace is collapsed per block, except
     * in verbatim runs. A single-line tree yields one block.
     *
     * @param tree the phrase tree to realize
     * @param ctx the render context (world, params, settings, seams)
     * @returns the realized text blocks
     * @throws PhraseNotImplementedError when a reserved stub kind is encountered
     */
    realize(tree: Phrase, ctx: RenderContext): ITextBlock[];
    /** The realize body, run inside the per-pass Choice pick scope. */
    private realizePass;
}
```

### assembler/errors

```typescript
/**
 * @file Assembler error types (ADR-192).
 *
 * Purpose: the named error the English Assembler throws when it meets a phrase
 * kind whose realization has not yet landed.
 *
 * Public interface: `PhraseNotImplementedError`.
 *
 * Owner context: `@sharpee/lang-en-us` — English realization. As of ADR-196
 * (Optional / Choice) every if-domain phrase kind is realized; this error is now
 * a defensive guard against a future kind landing without an Assembler case,
 * refusing loudly rather than silently dropping text.
 */
import { type Phrase } from '@sharpee/if-domain';
/**
 * Thrown by the Assembler when a reserved (stub) phrase kind is realized before
 * its follow-on ADR has implemented the case. Names the kind and the ADR.
 */
export declare class PhraseNotImplementedError extends Error {
    readonly kind: Phrase['kind'];
    constructor(kind: Phrase['kind']);
}
```

### assembler/location-heading

```typescript
/**
 * @file English realization of the location heading's parts (ADR-349 D13).
 *
 * The projection in `@sharpee/world-model` returns the heading as ordered parts
 * and never as a joined string, because who joins them — and with what
 * punctuation and whitespace — is the locale's authority, and the English
 * Assembler holds it by written contract: "the SOLE authority for every
 * cross-cutting correctness concern — article, agreement, punctuation,
 * whitespace, reference, and case" (`english-assembler.ts:4-7`). This file is
 * where English exercises that authority over this particular join.
 *
 * The parts are positional and take no conjunction — "Top of Well, in the
 * bucket", never "Top of Well and the bucket". That is why the tree is a
 * `Sequence` and not a `PhraseList`: a list would impose ADR-190's
 * comma-and-`and` semantics, which reads an enclosure as a second item in a list
 * of places.
 *
 * Public interface: `locationHeadingPhrase`, `realizeLocationHeading`.
 * Owner context: `@sharpee/lang-en-us` — English realization.
 */
import type { HeadingPart, Phrase } from '@sharpee/if-domain';
/**
 * Build the phrase tree for a heading.
 *
 * INVARIANT: every node is a `Literal` or the enclosing `Sequence`. Neither reads
 * the render context while realizing (`english-assembler.ts` — the `Literal` and
 * `Sequence` cases take `ctx` and never touch it), which is what lets
 * `realizeLocationHeading` realize without a live world.
 *
 * @param parts the heading's parts in emission order; blank texts are dropped
 * @returns a `Sequence` of the parts with separators between them, or `Empty`
 *   when no part carries text
 */
export declare function locationHeadingPhrase(parts: ReadonlyArray<Pick<HeadingPart, 'text'>>): Phrase;
/**
 * Realize a heading's parts to the text the player reads.
 *
 * @param parts the heading's parts in emission order
 * @returns the joined heading, or `''` when no part carries text
 */
export declare function realizeLocationHeading(parts: ReadonlyArray<Pick<HeadingPart, 'text'>>): string;
```

### parser/parse-phrase-template

```typescript
/**
 * @file parsePhraseTemplate — the phrase-tree template parser (ADR-192 §5).
 *
 * Purpose: parse an author template string into a `Phrase` tree, binding each
 * placeholder to a producer/param value. Replaces `parsePlaceholder` and the
 * `:`-chain formatter grammar. Placeholders are producer references, never
 * formatter chains.
 *
 * Public interface: `parsePhraseTemplate(template, params)` and
 * `PhraseParseError`.
 *
 * Owner context: `@sharpee/lang-en-us`. The grammar is English-locale authoring
 * surface; the produced `Phrase` tree is language-neutral.
 *
 * Grammar (ADR-192 §5):
 *  - `{item}` / `{the item}` / `{a item}` / `{an item}` / `{some item}` /
 *    `{capitalize the item}` → `NounPhrase` (last bare token = param name,
 *    leading bare tokens = reserved hints).
 *  - `{verb:is target}` / `{verb:has target}` / `{verb:opens door}` → a `Verb`
 *    atom (ADR-199): leading bare token is the lemma, last bare token is the
 *    subject param to agree with. The subject must be a bound param.
 *  - `{verbatim:name}` → a `Verbatim` atom (ADR-200): the param's value rendered
 *    as opaque, whitespace-exempt text. The param must be bound.
 *  - `{direction:name}` → the English word for a bound `Direction` constant
 *    (`NORTH` → "north"), as a `Verbatim` atom: actions pass the constant and
 *    the word is this package's (alignment finding D15). An unknown value
 *    raises `PhraseParseError`.
 *  - `{number:coins}` / `{number:coins words}` / `{number:floor ordinal}` → a
 *    `Numeral` atom (ADR-198): the numeric param, optional format. Must be bound.
 *  - `{pronoun:subject}` / `{pronoun:object}` / `{pronoun:possessive}` → a `Pronoun`
 *    atom (ADR-197): a grammatical case; the referent is the last-mentioned entity.
 *  - `{contents:box}` → a `Contents` atom (ADR-194): the container's live contents
 *    as a grouped list, read at realize time. The container must be bound.
 *  - `{slot:here}` / `{slot:detail clause}` / `{slot:detail clause or}` → a `Slot`
 *    combinator (ADR-195): the first bare token is the contribution channel key;
 *    optional trailing hints set `mode` (`sentence` default | `clause`) and the
 *    `clause` conjunction (`and` default | `or`). The key need NOT be a bound param
 *    — an unfilled slot is valid (AC-7); a keyless `{slot:}` is a parse error (AC-9).
 *  - `[name:words]`, `[name=value:words]`, `[br]`, `[p]` → a bracket decoration
 *    (ADR-174, ADR-183, ADR-414): read by the one bracket reader before any
 *    placeholder, so the words may hold placeholders (`[strong:{the item}]`).
 *    A decorated span is a `Sequence` carrying `decorations`; a void is an
 *    empty `Verbatim` atom carrying its class. A bracket whose name is neither
 *    a platform name nor one the story registered stays as typed. `\[`, `\]`
 *    and `\\` give the character.
 *  - No `:`-chain, `?`, `|`, `#`. A `:` head whose prefix is not a known kind,
 *    an unknown leading hint, or an unbound param all raise `PhraseParseError`
 *    AT PARSE TIME (never a silent `Empty` at realize time). (AC-8, AC-11)
 */
import { type Phrase } from '@sharpee/if-domain';
import { type BracketReadOptions } from '@sharpee/text-blocks';
/**
 * Raised when a template cannot be parsed: a legacy `:`-chain, an unknown
 * kind-prefix, an unknown leading hint, or a reference to an unbound param.
 * Carries the offending token and the full template so the author sees both.
 */
export declare class PhraseParseError extends Error {
    readonly offendingToken: string;
    readonly template: string;
    readonly reason: string;
    constructor(offendingToken: string, template: string, reason: string);
}
/**
 * Parse a template into a phrase tree.
 *
 * Brackets are read first, by the one bracket reader, and placeholders are
 * read inside each piece (ADR-414 D1): a bracket may hold a placeholder, and
 * the value a placeholder binds is never read for brackets.
 *
 * @param template author template, e.g. "You take [strong:{the item}]."
 * @param params param/producer bindings keyed by placeholder name
 * @param brackets the story's registered bracket names and what to do about
 *          a bracket outside them; absent, only platform names are decorations
 * @returns the parsed phrase (a `Sequence` when the template mixes literal text,
 *          brackets and placeholders; the bare phrase when it is one of them)
 * @throws PhraseParseError on a legacy `:`-chain, unknown kind-prefix, unknown
 *         hint, or unbound param — synchronously, at parse time (AC-8, AC-11)
 */
export declare function parsePhraseTemplate(template: string, params?: Record<string, unknown>, brackets?: BracketReadOptions): Phrase;
```

### pluralize

```typescript
/**
 * Pluralize an English noun. Checks the irregular map first (preserving the
 * original case pattern), then applies regular rules (-es / -ies / -ves / -s).
 *
 * @param noun singular noun, e.g. "coin", "goose"
 * @returns the plural form, e.g. "coins", "geese"
 */
export declare function pluralize(noun: string): string;
```

### number-words

```typescript
/**
 * Render a count as a word for 1–10, or a numeral for 0 and 11+.
 *
 * @param n a non-negative integer count
 * @returns "one".."ten" for 1–10, otherwise the numeral as a string
 */
export declare function countWord(n: number): string;
/**
 * Spell an integer in words: ones/teens/tens, hundreds with "and", and the
 * thousand/million/billion scales. Negatives prefix "minus"; non-integers fall
 * back to digits. The general speller for the `Numeral` atom (ADR-198) —
 * distinct from {@link countWord}, which caps at ten for list grouping.
 *
 * @param value the number to spell
 * @returns the cardinal words, e.g. 105 → "one hundred and five"
 */
export declare function numberToWords(value: number): string;
/**
 * The ordinal surface of an integer: digits + suffix, handling the 11–13
 * exception (1st, 2nd, 3rd, 4th, 11th, 21st). Non-integers fall back to digits.
 *
 * @param value the number to ordinalize
 * @returns e.g. 3 → "3rd", 11 → "11th"
 */
export declare function ordinalString(value: number): string;
```

### data/words

```typescript
/**
 * @file English Word Lists
 * @description The one word table of English (ADR-387 D1): articles,
 *   determiners, pronouns, self words, all and except words, list separators,
 *   manner adverbs, name stopwords, the direction table, the number words,
 *   and the suffix rules the compiler works out a name's singular or plural
 *   by (`englishFormRules`, ADR-409 D2).
 *   Every reader asks the language provider, which reads it here.
 */
import type { DirectionVocabulary } from '@sharpee/if-domain';
/**
 * English word lists for parsing
 */
export declare const englishWords: {
    /**
     * Articles
     */
    articles: string[];
    /**
     * Common prepositions
     */
    prepositions: string[];
    /**
     * Common nouns for basic parsing
     */
    commonNouns: string[];
    /**
     * Pronouns
     */
    pronouns: string[];
    /**
     * Conjunctions
     */
    conjunctions: string[];
    /**
     * Common determiners, each possessive with the person it refers to
     * (ADR-387 D6): `my` and `our` are the first person's, `your` the
     * second's, `his`, `her`, `its` and `their` the third's.
     */
    determiners: ReadonlyArray<{
        word: string;
        possessive?: 'first' | 'second' | 'third';
    }>;
    /**
     * The words that mean "everything" and the words that mean "except", in
     * a typed noun phrase (`take all but the lantern`).
     */
    allWords: string[];
    exceptWords: string[];
    /**
     * The words that name the observer, whatever the observer is called
     * (ADR-327, ADR-387 D2). The engine hands them to the world at install.
     */
    selfWords: string[];
    /**
     * Words dropped when a name's content words are derived (ADR-231 D3,
     * PIN 2): "the bag of holding" answers to "bag" and "holding".
     */
    nameStopwords: string[];
    /**
     * What REMEMBER can list, as the player types it and as its question names
     * it, which is by the first word (ADR-418 D8). The grammar's remembering
     * lines take the same words.
     */
    memoryKinds: {
        places: string[];
        things: string[];
        people: string[];
    };
    /**
     * The words that separate list items in typed input (ADR-386 D6): "and"
     * and the comma, which the tokenizer gives its own token.
     */
    listSeparators: string[];
    /**
     * The manner adverbs a MANNER slot accepts. Stories extend the list
     * through their vocabulary, never by editing it.
     */
    mannerAdverbs: string[];
    /**
     * The direction table (ADR-387 D5): each direction's canonical id, which is
     * world-model's `Direction` constant spelled as if-domain's contract names
     * it, the English words that mean it, and its abbreviations. It holds
     * exactly the words the standard grammar's `directions` blocks accept:
     * `upward` and `downward` are not standard IF direction commands. The
     * tokenizer's tag, the DIRECTION slot and going's direction all read it.
     */
    directions: ReadonlyArray<DirectionVocabulary>;
    /**
     * Common adjectives for parsing
     */
    commonAdjectives: string[];
    /**
     * Numbers as words (legacy array - use cardinalNumbers instead)
     * @deprecated Use cardinalNumbers or ordinalNumbers maps
     */
    numberWords: string[];
    /**
     * Common verbs that don't map to actions (auxiliaries, etc.)
     */
    auxiliaryVerbs: string[];
    /**
     * Words to ignore in parsing
     */
    ignoreWords: string[];
};
/**
 * One suffix rewrite of a word, singular to plural or plural to singular (ADR-409 D2).
 */
export interface FormRewrite {
    /** The word's ending; `""` matches any word. */
    readonly ending: string;
    /** Letters the ending must follow, when the rule needs them (`y` after a consonant). */
    readonly after?: readonly string[];
    /** How many letters of the word to drop, then what to add. */
    readonly drop: number;
    readonly add: string;
}
/**
 * The suffix rules a language works out a word's singular or plural by (ADR-409
 * D2). The compiler applies them once, to a name's last word and to each
 * aka word, and refuses a bare declaration on an unsafe ending.
 */
export interface FormRules {
    /** Rewrites tried in order; the first whose `ending` matches applies. */
    readonly toPlural: readonly FormRewrite[];
    readonly toSingular: readonly FormRewrite[];
    /** Endings with no rule: a bare declaration on them is refused. */
    readonly unsafeSingularEndings: readonly string[];
    readonly unsafePluralEndings: readonly string[];
}
/**
 * English's plain singular and plural rules (ADR-409 D2): `s`/`es`/`ies` to make a
 * plural, drop a final `s` to make a singular, and no rule for the endings
 * where a plain rule goes wrong (`shelf`, `potato`, `cactus`, `houses`).
 * These are not `pluralize`/`singularize`, which rendering and the lens use.
 */
export declare const englishFormRules: FormRules;
/**
 * Irregular plural mappings
 */
export declare const irregularPlurals: Map<string, string>;
/**
 * Cardinal number words mapped to numeric values
 * Used by NUMBER slot type in grammar patterns
 */
export declare const cardinalNumbers: Record<string, number>;
/**
 * Read a cardinal number from typed words (ADR-386 D8): digits, one number
 * word, or a tens-and-units compound written as two words (`twenty five`) or
 * hyphenated (`twenty-five`). Nothing else composes: ordinals, times and
 * larger constructions are not numbers here.
 * @param words The typed words, in order (case does not matter)
 * @returns The number, or null when the words are not one number
 */
export declare function parseCardinal(words: readonly string[]): number | null;
/**
 * Ordinal number words mapped to numeric values
 * Used by ORDINAL slot type in grammar patterns
 */
export declare const ordinalNumbers: Record<string, number>;
```

### action-sound-messages

```typescript
/**
 * English (US) lines for the sounds of the standard actions: what the player
 * reads of an act by someone they cannot see, in a story that says
 * `use action-sounds`.
 *
 * Each action that makes a sound has a line at each of the four tiers. A line
 * never says who acted. The `presence-only` line says there was a noise, and
 * not what the act was. David approved the wording on 2026-12-24
 * (`docs/work/hearing-is-authored/heard-lines-draft.md`).
 *
 * Public interface: actionSoundMessages.
 * Owner context: `@sharpee/lang-en-us` — sound prose.
 *
 * References: ADR-401 D3 (each sounding action has its own lines).
 */
export declare const actionSoundMessages: Readonly<Record<string, string>>;
```

### sound-messages

```typescript
/**
 * English (US) sound prose defaults — per-`(kind, audibility_tier)` (ADR-172).
 *
 * The language layer renders each `AudibilityEvent` by looking up
 * `sound.heard.<kind>.<tier>` in this table. If a kind-specific entry
 * is missing, the consumer falls back to `sound.heard.default.<tier>`
 * (i.e. the platform default phrasing for that tier).
 *
 * Scope:
 *
 *  - **Tier set** — `full`, `muffled`, `fragments`, `presence-only`.
 *    `silent` does not reach the prose layer (the engine suppresses
 *    delivery of silent events).
 *  - **Kinds shipped** — `default` (fallback), `speech` (NPC dialogue,
 *    the most common content-bearing kind), and `ambient` (footsteps,
 *    machinery, doors slamming — content-less environmental sounds).
 *    Story authors override per kind via the standard message-override
 *    mechanism, and add new kinds as their sound vocabulary grows.
 *
 * Templates use `{content}` for the message rendered from the
 * `AudibilityEvent.content` payload (only meaningful at `full` and
 * `muffled` tiers; story-side rendering may decide to suppress
 * `{content}` at `muffled` and substitute a distortion phrasing).
 * `{kind}` is the raw kind string (used in fallback prose so the
 * listener at least learns what *sort* of sound passed through).
 *
 * Phase 5 ships the data table. Phase 6's action-integration work
 * resolves the message-id dynamically from each delivered
 * `AudibilityEvent` and feeds the result into the main text channel.
 *
 * @see ADR-172 — Spatial Sound Propagation §Audibility tier, §Channel routing
 */
export declare const soundMessages: {
    readonly 'sound.heard.default.full': '{You} {hear} {verbatim:kind}.';
    readonly 'sound.heard.default.muffled': '{You} {hear} a muffled {verbatim:kind}.';
    readonly 'sound.heard.default.fragments': '{You} {catch} broken {verbatim:kind}.';
    readonly 'sound.heard.default.presence-only': '{You} {hear} something distant.';
    readonly 'sound.heard.speech.full': '{You} {hear}: "{verbatim:content}"';
    readonly 'sound.heard.speech.muffled': '{You} {catch} a muffled voice: "{verbatim:content}"';
    readonly 'sound.heard.speech.fragments': '{You} {catch} fragments of speech.';
    readonly 'sound.heard.speech.presence-only': '{You} {hear} voices nearby.';
    readonly 'sound.heard.ambient.full': '{You} {hear} {verbatim:kind}.';
    readonly 'sound.heard.ambient.muffled': '{You} {hear} a muffled {verbatim:kind}.';
    readonly 'sound.heard.ambient.fragments': '{You} {catch} the faint sound of {verbatim:kind}.';
    readonly 'sound.heard.ambient.presence-only': '{You} {hear} something at the edge of hearing.';
};
export type SoundMessageId = keyof typeof soundMessages;
/**
 * The four audibility tiers the prose layer renders. The fifth tier
 * (`silent`) is filtered upstream and never reaches rendering.
 */
export type RenderableAudibilityTier = 'full' | 'muffled' | 'fragments' | 'presence-only';
/**
 * Build a message id from a sound kind and the listener's audibility
 * tier. The id has the form `sound.heard.<kind>.<tier>`.
 *
 * Callers fall back to `sound.heard.default.<tier>` when the
 * kind-specific id is not registered. This helper is namespace-only —
 * it does not perform the fallback itself; that decision lives at the
 * call site (typically Phase 6's action integration).
 */
export declare function soundMessageId(kind: string, tier: RenderableAudibilityTier): string;
/**
 * Convenience helper for the fallback id. When `soundMessageId(kind,
 * tier)` is not registered, callers use the result of
 * `soundFallbackMessageId(tier)` instead.
 */
export declare function soundFallbackMessageId(tier: RenderableAudibilityTier): string;
```
