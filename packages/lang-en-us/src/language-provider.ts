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

import { type LanguageProvider, type ParserLanguageProvider, type ActionHelp, type VerbVocabulary, type DirectionVocabulary, type SpecialVocabulary, type LanguageWords, type DeterminerVocabulary, type LanguageGrammarPattern, type LocaleSettings, type RenderContext } from '@sharpee/if-domain';
import type { ITextBlock } from '@sharpee/text-blocks';
import { EnglishAssembler, registerPronounSet as registerAssemblerPronounSet } from './assembler/index.js';
import type { PronounSetForms } from './assembler/index.js';
import { parsePhraseTemplate, PhraseParseError } from './parser/index.js';
import { englishVerbs } from './data/verbs.js';
import { englishWords, englishFormRules, parseCardinal, ordinalNumbers } from './data/words.js';
import type { FormRules } from './data/words.js';
import { pluralize as pluralizeNoun } from './pluralize.js';
import { messageVariables, type MessagePlace, type MessageVariable, type PreviewVoice } from '@sharpee/if-domain';
import { standardActionLanguage } from './actions/index.js';
import { ENGLISH_MESSAGE_CONTRACT } from './message-contract.js';
import { PREVIEW_VOICES, placeOfMessage, samplePreview } from './message-preview.js';
import { npcLanguage, conversationLanguage, propagationLanguage, influenceLanguage } from './npc/index.js';
import { platformLanguage } from './platform-messages.js';
import { actionSoundMessages } from './action-sound-messages.js';
import { soundMessages } from './sound-messages.js';
import {
  NarrativeContext,
  DEFAULT_NARRATIVE_CONTEXT,
  resolvePerspectivePlaceholders,
  expandActorPlaceholders,
} from './perspective/index.js';
import { ACTOR_PARAM_KEY, isTemplateChoice, type Choice, type Phrase } from '@sharpee/if-domain';
// Types are now imported from @sharpee/if-domain

/** The package's own texts, before any story touches them; built once, when a contract is first asked for. */
let ownTexts: ReadonlyMap<string, string> | undefined;
function packageTexts(): ReadonlyMap<string, string> {
  ownTexts ??= new EnglishLanguageProvider().getAllMessages();
  return ownTexts;
}

/** The provider previews are rendered with. A story's own is never used, because a preview changes its person. */
let previewer: EnglishLanguageProvider | undefined;

/**
 * English language data and rules
 */
export class EnglishLanguageProvider implements ParserLanguageProvider {
  readonly languageCode = 'en-US';
  readonly languageName = 'English (US)';
  readonly textDirection = 'ltr' as const;

  // Message storage
  private messages = new Map<string, string>();
  private customActionPatterns = new Map<string, string[]>();

  // Narrative context for perspective-aware message resolution (ADR-089)
  private narrativeContext: NarrativeContext = DEFAULT_NARRATIVE_CONTEXT;

  // Serial (Oxford) comma in lists (ADR-190); story-configurable, default on.
  private serialComma = true;

  // Phrase-path Assembler (ADR-192). Realizes a parsed phrase tree to blocks;
  // stateless and pure, so a single shared instance is reused across turns.
  private readonly assembler = new EnglishAssembler();

  constructor() {
    // The order below is the order a tool lists the messages in (ADR-422 D1).
    // Load all action messages
    this.loadActionMessages();
    // Load NPC messages (ADR-070)
    this.loadNpcMessages();
    // Load character system messages (ADR-142, 144, 146)
    this.loadCharacterMessages();
    // Load spatial sound prose defaults (ADR-172 Phase 5)
    this.loadSoundMessages();
    // Load core system messages
    this.loadCoreMessages();
    // Load platform-event prose defaults (save/restore/undo outcomes)
    this.loadPlatformMessages();
  }

  /**
   * Load the core system messages: parser and validator failures, the
   * disambiguation prompt, and the story-rule lead. The prose pipeline
   * resolves these when a command fails before any action runs.
   */
  private loadCoreMessages(): void {
    const coreMessages: Record<string, string> = {
      'core.entity_not_found': "You can't see any such thing.",
      // A list item that names nothing is named back (ADR-385 D5)
      'core.entity_not_found_named': "You can't see any {verbatim:phrase} here.",
      // A parse-time scope violation (ADR-385 D8): the slot's base refused an
      // entity the matcher found in view; worded by the base, naming the entity
      'parser.error.scopeViolation.carried': "{You} aren't holding {the entity}.",
      'parser.error.scopeViolation.touchable': "{You} {can't} reach {the entity}.",
      'parser.error.scopeViolation.visible': "{You} {can't} see {the entity} from here.",
      // The parser's seat questions and failure sentences (ADR-387 D3): the
      // parse error carries the id and its params (verb, noun, slot); the
      // `.noVerb` and `.noNoun` ids are the same failure with nothing to name.
      // The clarification query renders missingObject and missingIndirect, and
      // the command-failed path the scope violations. The rest never print: the
      // command executor drops the parser's id, and a core id prints instead.
      'parser.error.noInput': "I beg your pardon?",
      'parser.error.unknownVerb': 'I don\'t know the verb "{verbatim:verb}".',
      'parser.error.unknownVerb.noVerb': "I don't understand that sentence.",
      'parser.error.missingObject': "What do you want to {verbatim:verb}?",
      'parser.error.missingObject.noVerb': "What do you want to do that to?",
      'parser.error.missingIndirect': "{capitalize bare verb} it where?",
      'parser.error.missingIndirect.noVerb': "Where do you want to do that?",
      'parser.error.entityNotFound': 'I don\'t see any "{verbatim:noun}" here.',
      'parser.error.entityNotFound.noNoun': "I don't see that here.",
      'parser.error.notUnderstood': "I don't understand that.",
      'core.ambiguous_reference': "Which do you mean?",
      'core.disambiguation_prompt': "Which do you mean: {options}?",
      'core.command_not_understood': "I don't understand that command.",
      'core.command_failed': "I don't understand that.",
      // GH #345: a story rule's own diagnostic (the loader's LoadError from a
      // condition or clause) — the reason follows this lead. The command
      // parsed; a rule failed. Never the parser's refusal.
      'core.story_rule_failed': "One of the story's rules failed here:",
      // Shared scope-refusal messages (ADR-231 D1): produced by stdlib's
      // requireScope/requireSlotScope as fully-qualified ids — every action
      // shares these; an action wanting different wording returns its own
      // action-local key instead of calling requireScope.
      'scope.not_known': "You can't see any such thing.",
      'scope.not_visible': "{You} {can't} see {the item}.",
      'scope.not_reachable': "{You} {can't} reach {the item}.",
      'scope.not_carried': "{You} aren't holding {the item}.",
      'scope.out_of_scope': "{You} {can't} do that.",
      // Room description body (ADR-192/195): the room's prose realized through the
      // phrase pipeline. `{slot:detail}` is the room's ADR-195 S2 state-derived
      // detail channel (GH #316) — the same registry examining's `{slot:detail}`
      // renders, filled by the room handler at the read point, so it precedes the
      // `{slot:here}` occupant clauses as description prose. The room name is a
      // separate structural block emitted by the room handler.
      'if.room.description_body': '{verbatim:description}{slot:detail}{slot:here}',
      // Game lifecycle messages
      'game.started.banner': "{verbatim:title}\nBy {verbatim:author}\n\nType HELP for instructions.",
      // The banner's lines that are not the story's own words
      'game.banner.story_version': "Story v{verbatim:version}",
      'game.banner.story_version_built': "Story v{verbatim:version} (built {verbatim:buildDate})",
      'game.banner.author': "By {verbatim:author}",
      // Ahead of a command that had to pick the thing up first
      'if.implicit_take': "(first taking {the item})",
      // Platform prompt (ADR-137)
      'if.platform.prompt': '> ',
      // The prompt once the story has ended (ADR-347 D3a). The engine
      // derives it from the world's Ending; the verbs it names are the
      // ones a stopped engine accepts (ADR-345 D15).
      'if.platform.prompt.ended': '[The story has ended. RESTART, RESTORE or UNDO] ',
    };

    for (const [key, value] of Object.entries(coreMessages)) {
      this.messages.set(key, value);
    }
  }

  /**
   * Set narrative settings for perspective-aware message resolution (ADR-089)
   *
   * This should be called by the engine after loading a story to configure
   * how {You}, {your}, {take} placeholders are resolved.
   *
   * @param settings Narrative settings from story config
   */
  setNarrativeSettings(settings: NarrativeContext): void {
    this.narrativeContext = settings;
  }

  /**
   * Get current narrative context
   */
  getNarrativeContext(): NarrativeContext {
    return this.narrativeContext;
  }
  
  /**
   * Load messages from all action language definitions
   */
  private loadActionMessages(): void {
    for (const actionLang of standardActionLanguage) {
      if (actionLang.messages) {
        Object.entries(actionLang.messages).forEach(([key, value]) => {
          // Store with full action ID prefix
          const fullKey = `${actionLang.actionId}.${key}`;
          this.messages.set(fullKey, value);
        });
      }
    }
  }

  /**
   * Load NPC messages (ADR-070)
   */
  private loadNpcMessages(): void {
    if (npcLanguage.messages) {
      for (const [key, value] of Object.entries(npcLanguage.messages)) {
        this.messages.set(key, value);
      }
    }
  }

  /**
   * Load character system messages (ADR-142 conversation, ADR-144 propagation, ADR-146 influence)
   */
  private loadCharacterMessages(): void {
    for (const lang of [conversationLanguage, propagationLanguage, influenceLanguage]) {
      if (lang.messages) {
        for (const [key, value] of Object.entries(lang.messages)) {
          this.messages.set(key, value);
        }
      }
    }
  }

  /**
   * Load spatial-sound prose defaults (ADR-172 Phase 5).
   *
   * Per-`(kind, audibility_tier)` defaults the sound dispatcher (Phase
   * 6) resolves when rendering an `AudibilityEvent` for a listener.
   * Story authors override per kind via the standard message-override
   * mechanism.
   */
  private loadSoundMessages(): void {
    for (const [key, value] of Object.entries({ ...soundMessages, ...actionSoundMessages })) {
      this.messages.set(key, value);
    }
  }

  /**
   * Load platform-event prose defaults (save/restore/undo outcomes).
   * The prose pipeline renders a `platform.*` event via the message
   * registered under the event type; stories override the same ids.
   */
  private loadPlatformMessages(): void {
    for (const [key, value] of Object.entries(platformLanguage.messages)) {
      this.messages.set(key, value);
    }
  }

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
  getMessage(messageId: string, params?: Record<string, any>): string {
    let message = this.messages.get(messageId);

    if (!message) {
      return messageId; // Return the ID as fallback
    }

    // Step 1: Resolve perspective placeholders (ADR-089) — {You}, {your}, {take}.
    message = resolvePerspectivePlaceholders(message, this.narrativeContext, params);

    // Step 2: Plain `{key}` substitution for any bound params. A placeholder
    // written capitalised (`{Verb}`) takes the param capitalised, as `{You}`
    // does beside `{you}`: a sentence-initial value is the template's to shape.
    if (params) {
      message = message.replace(/\{([a-zA-Z_]\w*)\}/g, (match, key: string) => {
        if (key in params) return String(params[key]);
        const lower = key.charAt(0).toLowerCase() + key.slice(1);
        if (lower !== key && lower in params) {
          const value = String(params[lower]);
          return value.charAt(0).toUpperCase() + value.slice(1);
        }
        return match;
      });
    }

    return message;
  }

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
  getTemplate(messageId: string): string | undefined {
    return this.messages.get(messageId);
  }

  /**
   * Locale realization settings (ADR-192). The engine reads these when building
   * the per-turn render context so the Assembler agrees over the story's
   * configured knobs.
   *
   * @returns The current locale settings (serial comma, …)
   */
  getLocaleSettings(): LocaleSettings {
    return { serialComma: this.serialComma };
  }

  /**
   * The narrative grammatical person of the player subject (ADR-199 §4 B),
   * mapped from the ADR-089 perspective ('1st'/'2nd'/'3rd' → first/second/third).
   *
   * @returns the player subject's grammatical person under the current narration
   */
  getNarrativePerson(): 'first' | 'second' | 'third' {
    switch (this.narrativeContext.perspective) {
      case '1st':
        return 'first';
      case '2nd':
        return 'second';
      default:
        return 'third';
    }
  }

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
  renderMessage(
    messageId: string,
    params: Record<string, unknown>,
    ctx: RenderContext,
  ): ITextBlock[] {
    const template = this.messages.get(messageId);
    if (template === undefined) {
      // Unregistered ID echoes as a literal, matching getMessage's fallback.
      return this.assembler.realize({ kind: 'literal', text: messageId }, ctx);
    }
    return this.renderTemplate(template, params, ctx);
  }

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
  renderTemplate(template: string, params: Record<string, unknown>, ctx: RenderContext): ITextBlock[] {
    // A phrase's variants arrive as templates (a `TemplateChoice`); each is
    // read as this template is, and the `Choice` built from them is what the
    // template's placeholder finds bound (ADR-196 §5: a producer builds it).
    const bound = this.withBuiltChoices(params, ctx);

    const tree = this.templateToPhrase(template, bound, ctx);

    // Realize with the Assembler — the sole authority for article,
    // agreement, punctuation, whitespace, reference, and case.
    return this.assembler.realize(tree, ctx);
  }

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
  private templateToPhrase(template: string, params: Record<string, unknown>, ctx: RenderContext): Phrase {
    // Step 1: the perspective pre-pass, in the ACTOR's person (ADR-328 D4).
    // When the engine bound a non-player actor under the reserved key, the
    // `{You}` family and bare verbs become phrase forms anchored on that actor
    // ("The thief takes …"); the Assembler agrees them (ADR-199). Otherwise —
    // the player acting, or no actor bound — the ADR-089 string pre-pass runs
    // against the story's narrative context exactly as before, so player-voice
    // output (and 3rd-person narration's pronouns) is byte-identical.
    const resolved = this.hasNonPlayerActor(params, ctx)
      ? expandActorPlaceholders(template, params, ACTOR_PARAM_KEY)
      : resolvePerspectivePlaceholders(template, this.narrativeContext, params);

    // Step 2: Parse to a phrase tree (binds params; throws PhraseParseError at
    // parse time on legacy ':' chains, unknown kinds, or unbound params).
    // Brackets are read with the story's registered names, which the engine
    // put on the render context (ADR-414 D4).
    return parsePhraseTemplate(resolved, params, ctx.brackets);
  }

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
  private withBuiltChoices(params: Record<string, unknown>, ctx: RenderContext): Record<string, unknown> {
    let built: Record<string, unknown> | undefined;
    for (const [key, value] of Object.entries(params)) {
      if (!isTemplateChoice(value)) continue;
      if (value.templates.length === 0) {
        throw new PhraseParseError(key, `{${key}}`, `'${key}' holds a phrase's variants, and there are none`);
      }
      const others = { ...params };
      delete others[key];
      const choice: Choice = {
        kind: 'choice',
        alternatives: value.templates.map((variant) => this.templateToPhrase(variant, others, ctx)),
        selector: value.selector,
        entityId: value.entityId,
        messageKey: value.messageKey,
      };
      built ??= { ...params };
      built[key] = choice;
    }
    return built ?? params;
  }

  /**
   * Whether the message's bound actor is an entity other than the player
   * (ADR-328 D4): a `NounPhrase` under the reserved actor key whose
   * `referableId` is set and differs from the narrative's player id.
   */
  private hasNonPlayerActor(params: Record<string, unknown>, ctx: RenderContext): boolean {
    const actor = params[ACTOR_PARAM_KEY];
    if (typeof actor !== 'object' || actor === null) return false;
    const np = actor as { kind?: unknown; referableId?: unknown };
    return np.kind === 'noun' && np.referableId !== undefined && np.referableId !== ctx.narrative.playerId;
  }

  /**
   * Set whether lists use the serial (Oxford) comma (ADR-190). Default true.
   * @param on true → "a, b, and c"; false → "a, b and c"
   */
  setSerialComma(on: boolean): void {
    this.serialComma = on;
  }

  /**
   * Check if a message exists
   * @param messageId The message identifier
   * @returns True if the message exists
   */
  hasMessage(messageId: string): boolean {
    return this.messages.has(messageId);
  }
  
  /**
   * Get patterns/aliases for an action
   * @param actionId The action identifier (e.g., 'if.action.taking')
   * @returns Array of patterns or undefined if action not found
   */
  getActionPatterns(actionId: string): string[] | undefined {
    // First check custom patterns
    const customPatterns = this.customActionPatterns.get(actionId);
    
    // Then check standard action language
    const actionLang = standardActionLanguage.find(lang => lang.actionId === actionId);
    const standardPatterns = actionLang?.patterns;
    
    // Merge both sources if they exist
    if (customPatterns && standardPatterns) {
      return [...standardPatterns, ...customPatterns];
    }
    
    return customPatterns || standardPatterns;
  }
  
  /**
   * Get structured help information for an action
   * @param actionId The action identifier (e.g., 'if.action.taking')
   * @returns Structured help information or undefined if not found
   */
  getActionHelp(actionId: string): ActionHelp | undefined {
    const actionLang = standardActionLanguage.find(lang => lang.actionId === actionId);
    if (!actionLang) {
      return undefined;
    }
    
    // Extract verbs from patterns
    const verbs: string[] = [];
    if (actionLang.patterns) {
      actionLang.patterns.forEach(pattern => {
        // Extract the verb from patterns like "take [something]"
        const match = pattern.match(/^(\w+)/);
        if (match) {
          const verb = match[1].toUpperCase();
          if (!verbs.includes(verb)) {
            verbs.push(verb);
          }
        }
      });
    }
    
    
    // Parse examples from help object
    let examples: string[] = [];
    if (actionLang.help?.examples) {
      // Split by comma and trim
      examples = actionLang.help.examples.split(',').map(ex => ex.trim());
    }
    
    return {
      description: actionLang.help?.description || 'No description available.',
      verbs,
      examples,
      summary: actionLang.help?.summary
    };
  }
  
  /**
   * Get all supported actions
   * @returns Array of action IDs
   */
  getSupportedActions(): string[] {
    return standardActionLanguage.map(lang => lang.actionId);
  }

  /**
   * Returns all registered message IDs and their text.
   * Used by tooling for language introspection.
   *
   * @returns Copy of the internal message map
   */
  getAllMessages(): Map<string, string> {
    return new Map(this.messages);
  }

  /**
   * A message's contract (ADR-422 D11): the variables the platform gives it,
   * worked out from the package's own text and its line in the contract table.
   * A text a story added or replaced with `addMessage` does not change it.
   *
   * @param id The message identifier
   * @returns the variables; empty for a message that has none
   * @throws when the package has no such message
   */
  getMessageVariables(id: string): readonly MessageVariable[] {
    const text = packageTexts().get(id);
    if (text === undefined) throw new Error(`lang-en-us has no message \`${id}\``);
    return messageVariables(id, text, ENGLISH_MESSAGE_CONTRACT[id]);
  }

  /**
   * Where a message belongs in a list of all of them (ADR-422 D1).
   *
   * @param id The message identifier
   * @returns its group and section, and whether Sharpee never prints it
   * @throws when no group takes the id
   */
  describeMessage(id: string): MessagePlace {
    return placeOfMessage(id);
  }

  /**
   * The voices a preview can be shown in; the first is the one to begin with.
   *
   * @returns a fresh copy of the voices
   */
  getPreviewVoices(): PreviewVoice[] {
    return PREVIEW_VOICES.map((voice) => ({ ...voice }));
  }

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
  previewTemplate(id: string, template: string, voiceId: string): { text: string } | { problem: string } {
    previewer ??= new EnglishLanguageProvider();
    return samplePreview(previewer, this.getMessageVariables(id), template, voiceId);
  }

  /**
   * Get entity name/description
   * @param entity Entity object or ID
   * @returns Entity name or fallback
   */
  getEntityName(entity: any): string {
    if (!entity) return 'something';
    
    // If it's a string, return it
    if (typeof entity === 'string') {
      return entity;
    }
    
    // Try various properties
    if (entity.name) {
      return entity.name;
    }
    
    // Try identity trait
    if (entity.traits && entity.traits.get) {
      const identity = entity.traits.get('IDENTITY');
      if (identity && identity.name) {
        return identity.name;
      }
    }
    
    // Try direct trait access
    if (entity.get && typeof entity.get === 'function') {
      const identity = entity.get('IDENTITY');
      if (identity && identity.name) {
        return identity.name;
      }
    }
    
    // Fall back to ID
    if (entity.id) {
      return entity.id;
    }
    
    return 'something';
  }
  
  /**
   * Get all messages for a given action
   * @param actionId Action identifier
   * @returns Map of message keys to messages
   */
  getActionMessages(actionId: string): Map<string, string> | null {
    const actionMessages = new Map<string, string>();
    const prefix = `${actionId}.`;
    
    // Find all messages for this action
    for (const [key, value] of this.messages) {
      if (key.startsWith(prefix)) {
        const messageKey = key.substring(prefix.length);
        actionMessages.set(messageKey, value);
      }
    }
    
    return actionMessages.size > 0 ? actionMessages : null;
  }

  getVerbs(): VerbVocabulary[] {
    return englishVerbs.map(verb => ({
      actionId: verb.action,
      verbs: verb.verbs,
      pattern: verb.requiresObject ? 
        (verb.allowsIndirectObject ? 'VERB_OBJ_PREP_OBJ' : 'VERB_OBJ') : 
        'VERB_ONLY',
      prepositions: verb.allowsIndirectObject ? ['in', 'on', 'to', 'with'] : undefined
    }));
  }

  /**
   * The one direction table (ADR-387 D5), from the word table: each
   * direction's canonical id, words and abbreviations.
   * @returns a fresh copy of the table's entries
   */
  getDirections(): DirectionVocabulary[] {
    return englishWords.directions.map((entry) => ({
      direction: entry.direction,
      words: [...entry.words],
      ...(entry.abbreviations ? { abbreviations: [...entry.abbreviations] } : {})
    }));
  }

  getSpecialVocabulary(): SpecialVocabulary {
    return {
      articles: englishWords.articles,
      pronouns: englishWords.pronouns,
      allWords: englishWords.allWords,
      exceptWords: englishWords.exceptWords
    };
  }

  /**
   * The words the world needs from English (ADR-387 D2): the self words and
   * the name stopwords, from the one word table.
   *
   * @returns the language words the engine assigns to the world at install
   */
  getLanguageWords(): LanguageWords {
    return { selfWords: englishWords.selfWords, nameStopwords: englishWords.nameStopwords };
  }

  /**
   * English's plain singular and plural rules (ADR-409 D2), from the one word table. The
   * stdlib manifest carries them to the compiler, which applies them once to
   * a name's last word and each aka word; nothing reads them at runtime.
   *
   * @returns the suffix rules and the unsafe endings
   */
  getFormRules(): FormRules {
    return englishFormRules;
  }

  getListSeparators(): string[] {
    return [...englishWords.listSeparators];
  }

  getMannerAdverbs(): string[] {
    return [...englishWords.mannerAdverbs];
  }

  parseCardinal(words: readonly string[]): number | null {
    return parseCardinal(words);
  }

  getOrdinalNumbers(): Readonly<Record<string, number>> {
    return ordinalNumbers;
  }

  getCommonAdjectives(): string[] {
    return englishWords.commonAdjectives;
  }

  getCommonNouns(): string[] {
    return englishWords.commonNouns || [];
  }

  getPrepositions(): string[] {
    return englishWords.prepositions;
  }

  getDeterminers(): DeterminerVocabulary[] {
    return [...englishWords.determiners];
  }

  getConjunctions(): string[] {
    return englishWords.conjunctions || [];
  }

  getNumbers(): string[] {
    return englishWords.numberWords || [];
  }

  getGrammarPatterns(): LanguageGrammarPattern[] {
    return [
      {
        name: 'verb_noun_prep_noun',
        pattern: 'VERB NOUN+ PREP NOUN+',
        example: 'put ball in box',
        priority: 100
      },
      {
        name: 'verb_prep_noun',
        pattern: 'VERB PREP NOUN+',
        example: 'look at painting',
        priority: 90
      },
      {
        name: 'verb_noun',
        pattern: 'VERB NOUN+',
        example: 'take ball',
        priority: 80
      },
      {
        name: 'verb_only',
        pattern: 'VERB',
        example: 'look',
        priority: 70
      },
      {
        name: 'direction_only',
        pattern: 'DIRECTION',
        example: 'north',
        priority: 60
      }
    ];
  }

  formatList(items: string[], conjunction: 'and' | 'or' = 'and'): string {
    if (items.length === 0) return '';
    if (items.length === 1) return items[0];
    if (items.length === 2) return `${items[0]} ${conjunction} ${items[1]}`;
    
    const allButLast = items.slice(0, -1);
    const last = items[items.length - 1];
    return `${allButLast.join(', ')}, ${conjunction} ${last}`;
  }

  getIndefiniteArticle(noun: string): string {
    if (!noun || noun.length === 0) return 'a';
    
    const firstChar = noun[0].toLowerCase();
    const vowels = ['a', 'e', 'i', 'o', 'u'];
    
    // Special cases
    if (noun.toLowerCase().startsWith('hour')) return 'an';
    if (noun.toLowerCase().startsWith('honest')) return 'an';
    if (noun.toLowerCase().startsWith('uni')) return 'a';
    if (noun.toLowerCase().startsWith('one')) return 'a';
    
    return vowels.includes(firstChar) ? 'an' : 'a';
  }

  pluralize(noun: string): string {
    // Delegates to the free `pluralize` (src/pluralize.ts), the single source of
    // truth shared with the list/count formatters.
    return pluralizeNoun(noun);
  }

  isIgnoreWord(word: string): boolean {
    return englishWords.ignoreWords.includes(word.toLowerCase());
  }

  /**
   * Add a custom message to the language provider
   * @param messageId The message identifier (e.g., 'custom.action.message')
   * @param template The message template with optional {param} placeholders
   */
  addMessage(messageId: string, template: string): void {
    this.messages.set(messageId, template);
  }

  /**
   * Register a named pronoun set (ADR-242 D7) — the loader's
   * `extendLanguage` registration surface beside `addMessage` (probed
   * structurally; the loader stays locale-neutral). Forms flow to the
   * Assembler's pronoun authority, consulted before the standard rows.
   * @param name The set name as declared (`define pronouns ze`)
   * @param forms The five case forms (subject/object/possessive/possessivePronoun/reflexive)
   */
  registerPronounSet(name: string, forms: PronounSetForms): void {
    registerAssemblerPronounSet(name, forms);
  }

  /**
   * Add help information for a custom action
   * @param actionId The action identifier (e.g., 'custom.action.foo')
   * @param help The help information including usage, description, examples
   */
  addActionHelp(actionId: string, help: ActionHelp): void {
    // Store the help information associated with the action
    // This would require maintaining a separate help registry
    // For now, we'll store it as messages with a special prefix
    if (help.summary) {
      this.messages.set(`${actionId}.help.summary`, help.summary);
    }
    if (help.description) {
      this.messages.set(`${actionId}.help.description`, help.description);
    }
    if (help.examples) {
      help.examples.forEach((example, index) => {
        this.messages.set(`${actionId}.help.example.${index}`, example);
      });
    }
  }

  /**
   * Add custom patterns/aliases for an action
   * @param actionId The action identifier
   * @param patterns Array of verb patterns/aliases
   */
  addActionPatterns(actionId: string, patterns: string[]): void {
    // Get existing custom patterns
    const existing = this.customActionPatterns.get(actionId) || [];
    
    // Merge with new patterns (avoiding duplicates)
    const merged = [...existing];
    for (const pattern of patterns) {
      if (!merged.includes(pattern)) {
        merged.push(pattern);
      }
    }
    
    // Store the merged patterns
    this.customActionPatterns.set(actionId, merged);
  }
}

// Default export - create an instance
export default new EnglishLanguageProvider();
