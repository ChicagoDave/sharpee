/**
 * Class-name resolver — the name written in a bracket becomes the class a
 * page is given, or nothing.
 *
 * Public interface: `resolveClassName`. The reader calls it for every
 * bracket with a name, so the class on the wire is ready for a renderer.
 *
 * Owner context: `@sharpee/text-blocks` — the bracket reader.
 *
 * @see ADR-174 §Platform vs author classes
 * @see ADR-414 D2, D5 — a name is a class only if it is registered
 */

import { PLATFORM_VOCABULARY } from './platform-vocabulary.js';

/**
 * Resolve the name written in a bracket to its class.
 *
 * A platform name gets the `sharpee-` prefix. A name the story registered
 * is the class as written. Any other name is no class at all: nobody
 * registers a name beginning `sharpee-`, so a platform class spelled out in
 * full (`sharpee-verbatim`) lands here too (ADR-414 D5).
 *
 * @param rawName the name as written between `[` and `:`, e.g. `em`, `gilt`
 * @param registered the story's own registered names, if it has any
 * @returns the class for `IDecoration.className`; the empty string for an
 *   empty name (the reader gives such a bracket's words with no decoration);
 *   null when the name is in neither list
 */
export function resolveClassName(rawName: string, registered?: ReadonlySet<string>): string | null {
  if (rawName === '') return '';
  if (PLATFORM_VOCABULARY.has(rawName)) {
    return `sharpee-${rawName}`;
  }
  if (registered?.has(rawName)) {
    return rawName;
  }
  return null;
}
