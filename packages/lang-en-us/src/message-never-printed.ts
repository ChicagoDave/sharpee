/**
 * message-never-printed.ts: the messages Sharpee does not print (ADR-422 D7).
 * An override of one would do nothing, so a list of the package's messages
 * says so beside each.
 *
 * It was made by a search of the code on 2026-12-26: no code was found that
 * prints any of these. A TypeScript story can still print one by its id. A
 * message that starts to print leaves this list, and the recording test
 * (`scripts/__tests__/contract-recording.test.ts`) fails until it does. Whether
 * to delete the texts or to use them is issue 1049.
 *
 * Public interface: NEVER_PRINTED.
 * Owner context: @sharpee/lang-en-us.
 */

/** The ids of the messages no code was found to print. */
export const NEVER_PRINTED: ReadonlySet<string> = new Set([
  'parser.error.unknownVerb',
  'if.action.inserting.already_there',
  'if.action.inserting.inserted',
  'if.action.exiting.exited_from',
  'if.action.eating.nibbled',
  'if.action.eating.devoured',
  'if.action.eating.munched',
  'if.action.attacking.combat.special.blessed_weapon',
  'if.action.attacking.items_spilled',
]);
