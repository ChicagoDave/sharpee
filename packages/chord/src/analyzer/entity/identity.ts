/**
 * identity.ts — the block's article and its `pronouns` line.
 *
 * The article on the `create` line is the one printed, so `proper` is refused
 * here with what to write now. A person created with `the` gets a warning that
 * says what will be printed, because "the zookeeper" is easy to write and "a
 * zookeeper" may be what was meant. `pronouns <word>` is a person line, at most one, and the
 * word must be one of the standard four or a `define pronouns` set; no
 * default is injected when the line is absent.
 *
 * Public interface: identityBuilder.
 * Owner context: @sharpee/chord analyzer (language frontend; browser-safe).
 *
 * References:
 * - ADR-423 change 1 — the article is printed as written; `proper` goes.
 * - ADR-242 D5 and Q-2 — `pronouns`, person-only, no injected default.
 */
import { PRONOUN_WORDS } from '../../catalog.js';
import { removedFormMessage } from '../../removed-forms.js';
import type { EntityLineBuilder } from './context.js';

export const identityBuilder: EntityLineBuilder = {
  name: 'identity',
  requires: [],
  build(decl, entity, context) {
    const { isPerson } = entity;
    const name = decl.name.words.join(' ');
    for (const comp of decl.compositions) {
      if (comp.article || comp.words.join(' ').toLowerCase() !== 'proper') continue;
      context.diagnostics.error('analysis.removed-proper', removedFormMessage('analysis.removed-proper', name), comp.span);
    }
    if (isPerson && decl.name.article === 'the') {
      const written = /^[aeiou]/i.test(name) ? 'an' : 'a';
      context.diagnostics.warning(
        'analysis.person-created-with-the',
        `This person is printed as "the ${name}" everywhere, in lists too. To print "${written} ${name}" where a story first names them, write \`create ${written} ${name}\`; for a name with no article, write \`create ${name}\`.`,
        decl.name.span,
      );
    }

    // ADR-242 D5: `pronouns <word>` — person-only, at most one line, and
    // the word resolves against the standard four or a `define pronouns`
    // set (never guessed; nearest-match suggestion on a miss, ruled Q-2:
    // no default is injected when the line is absent).
    let pronouns: string | undefined;
    if (decl.pronouns.length > 0) {
      if (!isPerson) {
        context.diagnostics.error(
          'analysis.pronouns-person-only',
          `\`pronouns\` is a person line — \`${decl.name.words.join(' ')}\` is not a person.`,
          decl.pronouns[0].span,
        );
      }
      for (const extra of decl.pronouns.slice(1)) {
        context.diagnostics.error('analysis.pronouns-duplicate', 'This `create` block already has a `pronouns` line.', extra.span);
      }
      const word = decl.pronouns[0].word;
      if (PRONOUN_WORDS.has(word) || context.pronounSetDecls.has(word)) {
        if (isPerson) pronouns = word;
      } else {
        const known = [...PRONOUN_WORDS, ...context.pronounSetDecls.keys()];
        context.diagnostics.error(
          'analysis.unknown-pronouns',
          `\`${word}\` is not a pronoun set — the standard sets are ${[...PRONOUN_WORDS].map((w) => `\`${w}\``).join(', ')}, plus any \`define pronouns\` set${context.suggestText(word, known)}.`,
          decl.pronouns[0].span,
        );
      }
    }

    entity.pronouns = pronouns;
  },
};
