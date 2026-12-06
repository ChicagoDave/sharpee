/**
 * protocol-refusal-fixture.ts — wire shapes the protocol generator must refuse.
 *
 * Purpose: `protocol.test.ts` hands each of these to the reader and asserts the
 * refusal. They are the defects the reader exists to catch, kept as source so
 * the tests read real TypeScript rather than strings.
 *
 * Public interface: the exported types, each named for the refusal it draws.
 * Nothing imports this file but the test; no native type is generated from it.
 * Owner context: tools/repokit — the in-repo platform build tool (unpublished).
 */

/** A tuple of two different types: it has no array to become. */
export interface MixedPair {
  pair: [string, number];
}

/** A generic base, which is not a plain interface. */
export interface Boxed<T> {
  value: T;
}

/** Extends a generic base: its inherited field's type is not readable as written. */
export interface BoxedName extends Boxed<string> {
  label: string;
}

/** A plain base for the redeclaration case. */
export interface Named {
  name: string;
}

/** Declares again a field it already inherits. */
export interface Renamed extends Named {
  name: string;
}

/** A union of two records, which has no native form. */
export type EitherRecord = Named | MixedPair;
