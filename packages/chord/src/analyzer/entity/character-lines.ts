/**
 * character-lines.ts — the character model a person declares in words:
 * `mood`, feelings, `knows`, `thinks`, `spreads`, `goal`, `influence`, and
 * `resists`.
 *
 * Words resolve against the character manifest's closed vocabularies;
 * targets resolve like any entity reference; `thinks` values resolve against
 * the fact table; topics normalize to their canonical key. One level of
 * belief only — a topic or fact containing a mental verb is refused. Each
 * line kind refuses its own duplicates. A non-person block was already
 * reported by the character host gate and is skipped here.
 *
 * Public interface: characterLinesBuilder.
 * Owner context: @sharpee/chord analyzer (language frontend; browser-safe).
 *
 * References:
 * - ADR-310 D3/D14 — `mood`, `knows`, `thinks`; the one-level-of-belief rule.
 * - ADR-423 change 31 — feelings: several toward one target, each with a strength.
 * - ADR-310 D8 — goal blocks; D9 — influence blocks and `resists`; D10 — `spreads`.
 * - ADR-421 D4 — a `say` step's list of phrases, chosen when the line is said.
 * - ADR-329 D10 — the `perform` goal step lowers through the acting grammar.
 */
import { CHARACTER_MANIFEST } from '../../character-manifest.js';
import { irStrength, NEUTRAL, writtenFeeling } from '../../feelings.js';
import type { IRFeelsEntry, IRGivenFeeling, IRGoalStep, IRGoalStepAct, IRResistsEntry, IRSayEntry, IRSpreads } from '../../ir.js';
import { factIdOf } from '../declared.js';
import { normalizeTopic } from '../topic.js';
import type { EntityLineBuilder } from './context.js';

export const characterLinesBuilder: EntityLineBuilder = {
  name: 'character-lines',
  requires: ['character-host'],
  build(decl, entity, context) {
    if (!entity.isPerson) return;
    const { scope, feels, knows, thinks, goals, influences, resists } = entity;
    let mood: string | undefined;
    let spreads: IRSpreads | undefined;
    if (decl.moods.length > 0) {
      const word = decl.moods[0].word;
      if (!context.isMoodWord(word)) {
        context.diagnostics.error(
          'analysis.unknown-mood-word',
          `\`${word}\` is not a mood word — the vocabulary: ${context.moodVocabulary().join(', ')}${context.suggestText(word, context.moodVocabulary())}.`,
          decl.moods[0].span,
        );
      } else {
        mood = word;
      }
      for (const extra of decl.moods.slice(1)) {
        context.diagnostics.error('analysis.mood-duplicate', 'This `create` block already has a `mood` line.', extra.span);
      }
    }
    for (const f of decl.feels) {
      const topic = context.eventNamed(f.target);
      const id = topic === null ? context.resolveEntityId(f.target) : null;
      if (topic === null && id === null) continue; // resolveEntityId already reported
      const target: IRFeelsEntry['target'] = topic !== null ? { kind: 'event', topic } : { kind: 'entity', id: id! };
      // With one person who can be the player, their name and `the player` are one target.
      const playable = context.playableIds();
      const same = (one: IRFeelsEntry['target']): string =>
        one.kind === 'event' ? `event:${one.topic}` : one.id === 'player' && playable.length === 1 ? playable[0] : one.id;
      const others = feels.filter((e) => same(e.target) === same(target));
      const name = f.target.words.join(' ');
      if (f.feeling === NEUTRAL && f.whileCondition) {
        context.diagnostics.error(
          'analysis.neutral-while',
          `Neutral is no feeling at all, so this line gives none while its condition holds. Write the feeling that comes and goes: \`dislikes ${name} while <condition>\`.`,
          f.span,
        );
        continue;
      }
      // One with a `while` may stand beside the same feeling: the stronger counts (ADR-423 D12).
      if (!f.whileCondition && others.some((e) => e.feeling === f.feeling && e.while === undefined)) {
        context.diagnostics.error('analysis.feeling-duplicate', `This block already says \`${writtenFeeling(f.feeling, name)}\`.`, f.span);
        continue;
      }
      if (others.some((e) => (e.feeling === NEUTRAL) !== (f.feeling === NEUTRAL))) {
        context.diagnostics.error(
          'analysis.neutral-beside-feeling',
          `Neutral is no feeling at all, and this block has a feeling toward \`${name}\` too. Take one of the lines out.`,
          f.span,
        );
        continue;
      }
      feels.push({
        feeling: f.feeling,
        ...irStrength(f.strength),
        target,
        ...(f.whileCondition ? { while: context.resolveCondition(f.whileCondition, scope) } : {}),
        span: f.span,
      });
    }
    for (const k of decl.knows) {
      if (context.checkTheoryOfMind(k.topic, 'knows')) continue;
      const topic = normalizeTopic(k.topic.words.join(' '));
      const { source, confidence, confided, ok } = context.classifyKnowledgeSlots(k.slots, 'knows');
      if (!ok) continue;
      if (source === undefined) {
        context.diagnostics.error(
          'analysis.knows-missing-source',
          `\`knows ${k.topic.words.join(' ')}\` needs a source — ${CHARACTER_MANIFEST.factSources.join(', ')} (e.g. \`knows the murder, witnessed\`).`,
          k.span,
        );
        continue;
      }
      if (knows.some((e) => e.topic === topic)) {
        context.diagnostics.error('analysis.knows-duplicate', `This block already declares \`knows ${topic}\`.`, k.span);
        continue;
      }
      knows.push({
        topic,
        source,
        ...(confidence !== undefined ? { confidence } : {}),
        ...(confided !== undefined ? { confided } : {}),
        span: k.span,
      });
    }
    for (const t of decl.thinks) {
      if (context.checkTheoryOfMind(t.fact, 'thinks')) continue;
      const factId = factIdOf(t.fact.words);
      const fact = context.factById.get(factId);
      if (!fact) {
        context.diagnostics.error(
          'analysis.unknown-fact',
          `No \`define fact\` named \`${t.fact.words.join(' ')}\`${context.suggestText(factId, [...context.factById.keys()])}.`,
          t.fact.span,
        );
        continue;
      }
      const value = context.canonicalFactValue(t.value);
      if (value === null) continue; // canonicalFactValue already reported
      if (!fact.values.includes(value)) {
        context.diagnostics.error(
          'analysis.unknown-fact-value',
          `\`${t.value.words.join(' ')}\` is not a declared value of \`${fact.name}\` — the set: ${fact.values.join(', ')}.`,
          t.value.span,
        );
        continue;
      }
      const { source, confidence, ok } = context.classifyKnowledgeSlots(t.slots, 'thinks');
      if (!ok) continue;
      if (thinks.some((e) => e.factId === factId)) {
        context.diagnostics.error('analysis.thinks-duplicate', `This block already declares a belief about \`${fact.name}\`.`, t.span);
        continue;
      }
      thinks.push({
        factId,
        value,
        ...(confidence !== undefined ? { confidence } : {}),
        ...(source !== undefined ? { source } : {}),
        span: t.span,
      });
    }
    // ADR-310 D10: at most one `spreads` line; the audience resolves
    // against the manifest; topics normalize like `knows` topics.
    for (const extra of decl.spreads.slice(1)) {
      context.diagnostics.error('analysis.spreads-duplicate', 'This block already has a `spreads` line.', extra.span);
    }
    const s = decl.spreads[0];
    if (s?.mode === 'nothing') {
      spreads = { kind: 'nothing', span: s.span };
    } else if (s) {
      if (!CHARACTER_MANIFEST.audiences.includes(s.audience.word)) {
        context.diagnostics.error(
          'analysis.unknown-audience',
          `\`${s.audience.word}\` is not an audience — ${CHARACTER_MANIFEST.audiences.join(', ')}.`,
          s.audience.span,
        );
      } else {
        const topics: string[] = [];
        for (const t of s.topics) {
          const topic = normalizeTopic(t.words.join(' '));
          if (topics.includes(topic)) {
            context.diagnostics.error('analysis.spreads-topic-duplicate', `\`${topic}\` is already in this \`spreads\` list.`, t.span);
            continue;
          }
          topics.push(topic);
        }
        const except = s.except.map((e) => context.resolveEntityId(e)).filter((id): id is string => id !== null);
        spreads = { kind: 'spreads', topics, to: s.audience.word, except, span: s.span };
      }
    }
    // ADR-310 D8: goal blocks. Conditions resolve with `it` = the owner
    // (the on-clause scope); step refs resolve like any entity ref;
    // act/say keys are phrase keys.
    for (const g of decl.goals) {
      if (g.priority === null) continue; // header already errored at parse
      if (!CHARACTER_MANIFEST.goalPriorities.includes(g.priority.word)) {
        context.diagnostics.error(
          'analysis.unknown-priority',
          `\`${g.priority.word}\` is not a goal priority — ${CHARACTER_MANIFEST.goalPriorities.join(', ')}.`,
          g.priority.span,
        );
        continue;
      }
      if (goals.some((e) => e.id === g.name)) {
        context.diagnostics.error('analysis.goal-duplicate', `This block already has a goal named \`${g.name}\`.`, g.span);
        continue;
      }
      const steps: IRGoalStep[] = [];
      for (const [index, step] of g.steps.entries()) {
        const lowered: IRGoalStepAct[] = [];
        switch (step.kind) {
          case 'seek': {
            const target = context.resolveEntityId(step.target);
            if (target === null) break;
            const inId = step.in ? context.resolveEntityId(step.in) : null;
            if (step.in && inId === null) break;
            lowered.push({ kind: 'seek', target, ...(inId !== null ? { in: inId } : {}), span: step.span });
            break;
          }
          case 'acquire': {
            const target = context.resolveEntityId(step.target);
            if (target !== null) lowered.push({ kind: 'acquire', target, span: step.span });
            break;
          }
          case 'wait-for':
            lowered.push({ kind: 'wait-for', condition: context.resolveCondition(step.condition, scope), span: step.span });
            break;
          case 'move-to': {
            const target = context.resolveEntityId(step.target);
            if (target !== null) lowered.push({ kind: 'move-to', target, span: step.span });
            break;
          }
          case 'act':
            context.requirePhrase(step.phraseKey, step.nameSpan, entity.sym);
            lowered.push({ kind: 'act', phraseKey: step.phraseKey, span: step.span });
            break;
          case 'say': {
            // An entry's `when` is read as the line is said, so it may ask
            // whether the speaker was asked for it.
            const lineScope = { ...scope, heldLineSpeaker: entity.sym };
            const phrases = step.entries.map((entry): IRSayEntry => {
              const condition = entry.condition ? context.resolveCondition(entry.condition, lineScope) : null;
              if (entry.kind === 'hold-tongue') return { kind: 'hold-tongue', condition, span: entry.span };
              context.requirePhrase(entry.phraseKey, entry.nameSpan, entity.sym);
              return { kind: 'phrase', phraseKey: entry.phraseKey, condition, span: entry.span };
            });
            if (entity.sym) context.checkSayList(phrases, entity.sym);
            const target = step.target ? context.resolveEntityId(step.target) : null;
            if (step.target && target === null) break;
            lowered.push({ kind: 'say', ...(target !== null ? { target } : {}), phrases, span: step.span });
            break;
          }
          case 'give': {
            const item = context.resolveEntityId(step.item);
            const target = context.resolveEntityId(step.target);
            if (item !== null && target !== null) lowered.push({ kind: 'give', item, target, span: step.span });
            break;
          }
          case 'drop': {
            const item = context.resolveEntityId(step.item);
            if (item === null) break;
            const inId = step.in ? context.resolveEntityId(step.in) : null;
            if (step.in && inId === null) break;
            lowered.push({ kind: 'drop', item, ...(inId !== null ? { in: inId } : {}), span: step.span });
            break;
          }
          case 'perform': {
            const performed = context.lowerPerformStep(step);
            if (performed !== null) lowered.push(performed);
            break;
          }
          case 'statement':
            if (step.statement.kind === 'act') {
              const line = step.statement.words.map((word) => word.text).join(' ');
              context.diagnostics.error(
                'analysis.goal-step-named-act',
                `This story has an action of its own with the words of \`${line}\`. A goal's step is the act of the person whose goal it is, so write the action as a player types it, with no name.`,
                step.span,
              );
              break;
            }
            lowered.push({ kind: 'statement', statement: context.resolveGoalStatement(step.statement, scope, `goal.${entity.id}.${g.name}.${index}`), span: step.span });
            break;
        }
        const when = step.when ? context.resolveCondition(step.when, scope) : null;
        steps.push(...lowered.map((act): IRGoalStep => (when === null ? act : { ...act, when })));
      }
      goals.push({
        id: g.name,
        priority: g.priority.word,
        ...(g.repeat ? { repeat: g.repeat } : {}),
        ...(g.whileCondition ? { while: context.resolveCondition(g.whileCondition, scope) } : {}),
        activeWhen: g.activeWhen ? context.resolveCondition(g.activeWhen, scope) : null,
        steps,
        span: g.span,
      });
    }
    // ADR-310 D9: influence blocks — header slots classify order-free
    // (mode and range are disjoint vocabularies); effect axes carry
    // vocabulary words; phrase hooks are author-written prose keys.
    for (const inf of decl.influences) {
      if (influences.some((e) => e.name === inf.name)) {
        context.diagnostics.error('analysis.influence-duplicate', `This block already defines an influence named \`${inf.name}\`.`, inf.span);
        continue;
      }
      let mode: string | undefined;
      let range: string | undefined;
      let slotError = false;
      for (const slot of inf.slots) {
        if (CHARACTER_MANIFEST.influenceModes.includes(slot.word)) {
          if (mode !== undefined) slotError = true;
          mode = slot.word;
        } else if (CHARACTER_MANIFEST.influenceRanges.includes(slot.word)) {
          if (range !== undefined) slotError = true;
          range = slot.word;
        } else {
          context.diagnostics.error(
            'analysis.unknown-influence-slot',
            `\`${slot.word}\` is not an influence mode (${CHARACTER_MANIFEST.influenceModes.join(', ')}) or range (${CHARACTER_MANIFEST.influenceRanges.join(', ')}).`,
            slot.span,
          );
          slotError = true;
        }
      }
      if (mode === undefined || range === undefined || slotError) {
        if (!slotError) {
          context.diagnostics.error(
            'analysis.influence-missing-mode-range',
            `An influence header needs a mode (${CHARACTER_MANIFEST.influenceModes.join(', ')}) and a range (${CHARACTER_MANIFEST.influenceRanges.join(', ')}).`,
            inf.span,
          );
        }
        continue;
      }
      const effect: Record<string, string> = {};
      let witnessed: string | undefined;
      let resisted: string | undefined;
      let expired: string | undefined;
      const given: IRGivenFeeling[] = [];
      for (const e of inf.effects) {
        if (e.kind === 'clouds-focus') {
          if (effect['focus'] !== undefined) {
            context.diagnostics.error('analysis.influence-effect-duplicate', 'This influence already clouds focus.', e.span);
            continue;
          }
          effect['focus'] = 'clouded';
        } else if (e.kind === 'makes-feeling') {
          const { feeling, strength, target: ref } = e.feeling;
          const name = ref.words.join(' ');
          if (feeling === NEUTRAL) {
            context.diagnostics.error(
              'analysis.influence-neutral',
              'Neutral is no feeling at all, so an influence cannot give it. Write a feeling it gives: `makes them trust <target>`.',
              e.span,
            );
            continue;
          }
          const topic = context.eventNamed(ref);
          const id = topic === null ? context.resolveEntityId(ref) : null;
          if (topic === null && id === null) continue; // resolveEntityId already reported
          const target: IRGivenFeeling['target'] = topic !== null ? { kind: 'event', topic } : { kind: 'entity', id: id! };
          if (given.some((one) => one.feeling === feeling && JSON.stringify(one.target) === JSON.stringify(target))) {
            context.diagnostics.error('analysis.influence-effect-duplicate', `This influence already gives this feeling toward \`${name}\`.`, e.span);
            continue;
          }
          given.push({ feeling, ...irStrength(strength), target, span: e.span });
        } else if (e.kind === 'makes') {
          const vocab = e.axis === 'mood' ? context.moodVocabulary() : e.axis === 'threat' ? [...CHARACTER_MANIFEST.threats] : null;
          if (vocab === null) {
            context.diagnostics.error(
              'analysis.unknown-influence-axis',
              `\`makes ${e.axis}\` is not an influence effect — \`makes mood <word>\`, \`makes threat <word>\`, \`makes them <feeling> <target>\`, or \`clouds focus\`.`,
              e.span,
            );
            continue;
          }
          if (!vocab.includes(e.value)) {
            context.diagnostics.error(
              'analysis.unknown-influence-effect-word',
              `\`${e.value}\` is not a ${e.axis} word — the vocabulary: ${vocab.join(', ')}.`,
              e.span,
            );
            continue;
          }
          if (effect[e.axis] !== undefined) {
            context.diagnostics.error('analysis.influence-effect-duplicate', `This influence already sets ${e.axis}.`, e.span);
            continue;
          }
          effect[e.axis] = e.value;
        } else {
          context.requirePhrase(e.key, e.nameSpan, entity.sym);
          if (e.on === 'witnessed') {
            if (witnessed !== undefined) {
              context.diagnostics.error('analysis.influence-effect-duplicate', 'This influence already has a witnessed phrase.', e.span);
              continue;
            }
            witnessed = e.key;
          } else if (e.on === 'resisted') {
            if (resisted !== undefined) {
              context.diagnostics.error('analysis.influence-effect-duplicate', 'This influence already has a resisted phrase.', e.span);
              continue;
            }
            resisted = e.key;
          } else {
            if (expired !== undefined) {
              context.diagnostics.error('analysis.influence-effect-duplicate', 'This influence already has an expired phrase.', e.span);
              continue;
            }
            expired = e.key;
          }
        }
      }
      influences.push({
        name: inf.name,
        mode,
        range,
        ...(inf.whileCondition ? { while: context.resolveCondition(inf.whileCondition, scope) } : {}),
        effect,
        ...(given.length > 0 ? { feelings: given } : {}),
        ...(witnessed !== undefined ? { witnessed } : {}),
        ...(resisted !== undefined ? { resisted } : {}),
        ...(expired !== undefined ? { expired } : {}),
        span: inf.span,
      });
    }
    // ADR-310 D9: resistance is one line on the target; the influence
    // name joins across entities (checked post-build, when every
    // influence exists — checkInfluenceReferences).
    for (const r of decl.resists) {
      if (resists.some((e) => e.influence === r.influence)) {
        context.diagnostics.error('analysis.resists-duplicate', `This block already resists \`${r.influence}\`.`, r.span);
        continue;
      }
      let exceptFrom: IRResistsEntry['exceptFrom'];
      if (r.exceptFrom) {
        if (r.exceptFrom.article === 'a' || r.exceptFrom.article === 'an') {
          exceptFrom = { kind: 'classifier', value: r.exceptFrom.words.join(' ').toLowerCase() };
        } else {
          const id = context.resolveEntityId(r.exceptFrom);
          if (id === null) continue;
          exceptFrom = { kind: 'entity', value: id };
        }
      }
      resists.push({ influence: r.influence, ...(exceptFrom !== undefined ? { exceptFrom } : {}), span: r.span });
    }
    entity.mood = mood;
    entity.spreads = spreads;
  },
};
