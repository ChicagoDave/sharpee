/**
 * scans-description-markers.ts — what `no-marker-pattern.test.ts` exists to
 * catch: a pattern of the loader's own that finds `{name}` markers of any
 * name. The second pattern, for the line break alone, is not one.
 *
 * Public interface: none; read as text by the test.
 * Owner context: @sharpee/story-loader tests.
 */
export const DESCRIPTION_MARKER = /\{([a-z][a-z0-9-]*)\}/g;

export const LINE_BREAK = / *\{br\} */g;
