/**
 * messages.ts — `sharpee messages`: every message of the language package, as
 * JSON (ADR-422 D2, D10).
 *
 * The package says what its messages are, where each belongs and what each is
 * given. The names a story overrides them by are the loader's. The code that
 * builds the list takes both, and only the command knows which package it is.
 * Status goes to stderr so stdout carries only the catalog.
 *
 * Public interface: buildMessageCatalog(), runMessages(), englishMessages(),
 * ListedLanguage, LanguageMessages.
 * Owner context: @sharpee/devkit — the standalone `sharpee` CLI.
 */
import type { LanguageProvider } from '@sharpee/if-domain';
import type { MessageCatalog, MessageCatalogEntry } from '@sharpee/ide-protocol';
import { MESSAGE_CATALOG_SCHEMA_VERSION } from '@sharpee/ide-protocol';

/** What a language package must have before its messages can be listed and previewed. */
export type ListedLanguage = Pick<LanguageProvider, 'languageCode'> &
  Required<Pick<LanguageProvider, 'languageName' | 'getAllMessages' | 'describeMessage' | 'getPreviewVoices' | 'getMessageVariables' | 'previewTemplate'>>;

/** A language package, and the names a story overrides its messages by. */
export interface LanguageMessages {
  language: ListedLanguage;
  /** Name to message id. */
  names: Readonly<Record<string, string>>;
}

/**
 * The English package and the loader's names for its messages.
 *
 * @returns both, loaded when this is called
 */
export function englishMessages(): LanguageMessages {
  // Lazy requires: the CLI's other commands never pay for the package or the loader.
  const { MESSAGE_ALIAS_TO_ACTION_ID } = require('@sharpee/story-loader') as typeof import('@sharpee/story-loader');
  const { EnglishLanguageProvider } = require('@sharpee/lang-en-us') as typeof import('@sharpee/lang-en-us');
  return { language: new EnglishLanguageProvider(), names: MESSAGE_ALIAS_TO_ACTION_ID };
}

/**
 * Build the catalog of a language package.
 *
 * @param messages the package, and the names of its messages
 * @returns every message it registers, each group together and each section
 *   together in its group, both in the order the package first has them
 * @throws when a name is for a message the package does not register, or two
 *   names are for one message
 */
export function buildMessageCatalog({ language, names }: LanguageMessages): MessageCatalog {
  const texts = language.getAllMessages();
  const aliases = new Map<string, string>();
  for (const [alias, id] of Object.entries(names)) {
    if (!texts.has(id)) throw new Error(`message alias '${alias}' names '${id}', which the ${language.languageCode} pack does not register`);
    if (aliases.has(id)) throw new Error(`'${id}' has two names, '${aliases.get(id)}' and '${alias}'`);
    aliases.set(id, alias);
  }

  const groups = new Map<string, Map<string, MessageCatalogEntry[]>>();
  for (const [id, template] of texts) {
    const { group, section, neverPrints } = language.describeMessage(id);
    const alias = aliases.get(id);
    const sections = groups.get(group) ?? new Map<string, MessageCatalogEntry[]>();
    groups.set(group, sections);
    sections.set(section, [...(sections.get(section) ?? []), {
      id,
      ...(alias !== undefined ? { alias } : {}),
      group,
      section,
      template,
      variables: [...language.getMessageVariables(id)],
      ...(neverPrints ? { neverPrints } : {}),
    }]);
  }

  return {
    schemaVersion: MESSAGE_CATALOG_SCHEMA_VERSION,
    locale: language.languageCode,
    languageName: language.languageName,
    voices: language.getPreviewVoices(),
    messages: [...groups.values()].flatMap((sections) => [...sections.values()].flat()),
  };
}

/**
 * Emit the English package's catalog to stdout as JSON.
 */
export async function runMessages(): Promise<void> {
  const catalog = buildMessageCatalog(englishMessages());
  const named = catalog.messages.filter((message) => message.alias !== undefined).length;
  console.error(`Message catalog: ${catalog.messages.length} messages (${catalog.locale}), ${named} that a story can override`);
  process.stdout.write(JSON.stringify(catalog) + '\n');
}
