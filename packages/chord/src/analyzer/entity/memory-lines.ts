/**
 * memory-lines.ts — a person's `remembers` lines, which say how long their
 * memories last and what they remember from before the story.
 *
 * The lines need no character model, so a person with nothing else to say
 * about them may have one. Only a person may.
 *
 * Public interface: memoryLinesBuilder.
 * Owner context: @sharpee/chord analyzer (language frontend; browser-safe).
 *
 * References:
 * - ADR-418 Amendment 1, A2 and A3; D20 on naming something that is not a person.
 */
import { memoryNotPersonMessage, memorySubjectMessage } from '../../memory-words.js';
import type { NameRef } from '../../ast.js';
import { nameInSentence } from '../../name-in-sentence.js';
import { isKindDecl } from '../declared.js';
import type { EntityLineBuilder } from './context.js';

/** A name as the author wrote it, article first. */
const written = (name: NameRef): string => [name.article, ...name.words].filter((word): word is string => word !== null).join(' ');

export const memoryLinesBuilder: EntityLineBuilder = {
  name: 'memory-lines',
  requires: [],
  build(decl, entity, context) {
    const first = decl.remembersFor[0] ?? decl.remembers[0];
    if (!first) return;
    if (!entity.isPerson) {
      context.diagnostics.error('analysis.memory-not-person', memoryNotPersonMessage(nameInSentence(decl.name.article, decl.name.words.join(' '))), first.span);
      return;
    }
    for (const extra of decl.remembersFor.slice(1)) {
      context.diagnostics.error(
        'analysis.remembers-duplicate',
        `\`${nameInSentence(decl.name.article, decl.name.words.join(' '))}\` already has a \`remembers for\` line, at line ${decl.remembersFor[0].span.line}. Keep one.`,
        extra.span,
      );
    }
    const lineOf = new Map<string, number>();
    for (const { subject, span } of decl.remembers) {
      const id = context.resolveEntityId(subject);
      if (id === null) continue; // resolveEntityId already reported
      const named = context.byId.get(id);
      if (named && isKindDecl(named.decl, 'region')) {
        context.diagnostics.error('analysis.memory-subject', memorySubjectMessage(written(subject)), subject.span);
        continue;
      }
      const earlier = lineOf.get(id);
      if (earlier !== undefined) {
        context.diagnostics.error(
          'analysis.remembers-duplicate',
          `\`${nameInSentence(decl.name.article, decl.name.words.join(' '))}\` already has a \`remembers ${written(subject)}\` line, at line ${earlier}. Keep one.`,
          span,
        );
        continue;
      }
      lineOf.set(id, span.line);
    }
    entity.memory = {
      ...(decl.remembersFor.length > 0 ? { turns: decl.remembersFor[0].turns } : {}),
      subjects: [...lineOf.keys()],
    };
  },
};
