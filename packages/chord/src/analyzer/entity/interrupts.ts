/**
 * interrupts.ts — `interrupts <person>` lines: whose line a person holds
 * back when both are ready to speak in one room.
 *
 * The line belongs to a person who can speak on a turn of their own, and
 * names another such person: not the player, whose lines are never held, and
 * not a thing. One line for each person interrupted. The phrase under the
 * line is what the interrupter says to cut in, and is recorded as a use of
 * that phrase.
 *
 * Public interface: interruptsBuilder.
 * Owner context: @sharpee/chord analyzer (language frontend; browser-safe).
 *
 * References:
 * - ADR-421 D3 — the line, whom it may name, and its phrase.
 * - ADR-415 D1 — every place a phrase name stands records a use.
 */
import type { InterruptsDecl, NameRef } from '../../ast.js';
import type { EntitySymbol } from '../../analyzer.js';
import { nameInSentence } from '../../name-in-sentence.js';
import { interruptsOnePersonMessage } from '../../who-speaks-words.js';
import { isPersonDecl, type EntityBuildContext, type EntityLineBuilder } from './context.js';

/** A name as the author wrote it, article first. */
const written = (name: NameRef): string => [name.article, ...name.words].filter((word): word is string => word !== null).join(' ');

/** A kind noun with its article (`a room`, `an expanse`). */
const aKind = (kind: string): string => `${/^[aeiou]/i.test(kind) ? 'an' : 'a'} ${kind}`;

/**
 * The person a line names, or null when it names nobody it can (reported).
 */
function resolveInterrupted(line: InterruptsDecl, owner: EntitySymbol | null, onlyPlayable: string | null, context: EntityBuildContext): string | null {
  const { target } = line;
  if (target.words.length === 1 && target.words[0].toLowerCase() === 'player') {
    context.diagnostics.error(
      'analysis.interrupts-player',
      'The player cannot be interrupted, because a line of the player\'s is never held back. Name another person.',
      target.span,
    );
    return null;
  }
  const names = namesJoinedByAnd(target);
  if (names.length > 1 && context.resolveEntityIdSilent(target) === null) {
    context.diagnostics.error('analysis.interrupts-one-person', interruptsOnePersonMessage(names), target.span);
    return null;
  }
  const id = context.resolveEntityId(target);
  if (id === null) return null; // resolveEntityId already reported
  const named = context.byId.get(id);
  const name = named ? nameInSentence(named.decl.name.article, named.decl.name.words.join(' ')) : written(target);
  if (id === owner?.id) {
    context.diagnostics.error('analysis.interrupts-self', `\`${name}\` cannot interrupt \`${name}\`. Name another person.`, target.span);
    return null;
  }
  if (!named || !isPersonDecl(named.decl)) {
    context.diagnostics.error(
      'analysis.interrupts-not-person',
      `\`${name}\` is not a person, so it has no lines to hold back. \`interrupts\` takes the name of a person.`,
      target.span,
    );
    return null;
  }
  if (id === onlyPlayable) {
    context.diagnostics.error(
      'analysis.interrupts-player',
      `\`${name}\` is the only playable character, so this names the player, and the player cannot be interrupted. Name another person.`,
      target.span,
    );
    return null;
  }
  return id;
}

/** The names in a name reference that holds `and`, each with its own article; one name otherwise. */
function namesJoinedByAnd(ref: NameRef): string[] {
  const names: string[][] = [[]];
  for (const word of ref.words) {
    if (word === 'and') names.push([]);
    else names[names.length - 1].push(word);
  }
  const joined = names.filter((words) => words.length > 0).map((words) => words.join(' '));
  if (ref.article !== null && joined.length > 0) joined[0] = `${ref.article} ${joined[0]}`;
  return joined;
}

export const interruptsBuilder: EntityLineBuilder = {
  name: 'interrupts',
  requires: ['compositions'],
  build(decl, entity, context) {
    if (decl.interrupts.length === 0) return;
    const owner = written(decl.name);
    const first = decl.interrupts[0];
    if (!entity.isPerson) {
      const kind = entity.kinds[0]?.name ?? 'thing';
      context.diagnostics.error('analysis.interrupts-host', `\`interrupts\` is for a person, and \`${owner}\` is ${aKind(kind)}.`, first.span);
      return;
    }
    const playable = context.playableIds();
    const onlyPlayable = playable.length === 1 ? playable[0] : null;
    if (entity.id === onlyPlayable) {
      context.diagnostics.error(
        'analysis.interrupts-by-player',
        `\`${owner}\` is the only playable character, and the player never interrupts anyone. Remove this line.`,
        first.span,
      );
      return;
    }
    const lineOf = new Map<string, number>();
    for (const line of decl.interrupts) {
      if (line.cutIn) context.requirePhrase(line.cutIn.phraseKey, line.cutIn.nameSpan, entity.sym);
      const target = resolveInterrupted(line, entity.sym, onlyPlayable, context);
      if (target === null) continue;
      const earlier = lineOf.get(target);
      if (earlier !== undefined) {
        context.diagnostics.error(
          'analysis.interrupts-duplicate',
          `\`${owner}\` already has an \`interrupts ${written(line.target)}\` line, at line ${earlier}. Keep one. To cover two cases, join them with \`or\` after \`while\`.`,
          line.span,
        );
        continue;
      }
      lineOf.set(target, line.span.line);
      entity.interrupts.push({
        target,
        condition: line.condition ? context.resolveCondition(line.condition, entity.scope) : null,
        ...(line.cutIn ? { phrase: line.cutIn.phraseKey } : {}),
        span: line.span,
      });
    }
  },
};
