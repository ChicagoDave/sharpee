/**
 * Tests for improved error messages (Phase 1.2 of parser recommendations)
 *
 * These tests verify that the parser provides helpful, context-aware
 * error messages rather than generic "I don't understand" responses.
 */

import { describe, it, expect } from 'vitest';
import { analyzeBestFailure, PartialMatchFailure } from '../src/parse-failure';

describe('Improved Error Messages', () => {

  describe('analyzeBestFailure', () => {
    it('should return NO_VERB for empty input', () => {
      const result = analyzeBestFailure([], '', false);
      expect(result.code).toBe('NO_VERB');
      expect(result.messageId).toBeUndefined();
    });

    it('should return UNKNOWN_VERB when no patterns matched first token', () => {
      const result = analyzeBestFailure([], 'xyzzy', false);
      expect(result.code).toBe('UNKNOWN_VERB');
      expect(result.messageId).toBe('parser.error.unknownVerb');
      expect(result.context.verb).toBe('xyzzy');
    });

    it.each([['XYZZY', 'xyzzy'], ['  Frotz! ', 'frotz'], ['frotz, lamp', 'frotz'], ['"plugh"', 'plugh'], ["o'clock", "o'clock"], ['ÉTÉ?', 'été']])(
      'names the unknown verb of %j in small letters, without its punctuation', (input, verb) => {
        expect(analyzeBestFailure([], input, false).context.verb).toBe(verb);
      });

    it('does not call a verb unknown when a rule matched it and a later word did not', () => {
      const switchOn: PartialMatchFailure = {
        pattern: 'switch on :device', action: 'if.action.switching_on', progress: 0.33, tokensConsumed: 1, literalSpecificity: 1,
        tier: 'base', definitionIndex: 0, nounRank: { unnamed: 0, named: 0, exact: 0 }, reason: 'LITERAL_MISMATCH',
        matchedVerb: 'switch', expected: { kind: 'word', word: 'on' }
      };
      const known = analyzeBestFailure([switchOn], 'switch bench', false);
      expect(known.code).toBe('INVALID_SYNTAX');
      expect(known.messageId).toBeUndefined();
      expect(analyzeBestFailure([{ ...switchOn, matchedVerb: undefined, reason: 'VERB_MISMATCH' }], 'frotz bench', false))
        .toMatchObject({ code: 'UNKNOWN_VERB', context: { verb: 'frotz' } });
    });

    it('has no message for a line of punctuation, which names no verb', () => {
      expect(analyzeBestFailure([], '?!', false)).toMatchObject({ code: 'UNKNOWN_VERB', messageId: undefined });
    });

    it('should return MISSING_OBJECT when verb matched but slot failed due to not enough tokens', () => {
      const failures: PartialMatchFailure[] = [{
        pattern: 'take :target',
        action: 'if.action.taking',
        progress: 0.5,
        tokensConsumed: 1,
        reason: 'NOT_ENOUGH_TOKENS',
        matchedVerb: 'take',
        expected: { kind: 'slot', name: 'target' },
        missingSeats: ['direct']
      }];

      const result = analyzeBestFailure(failures, 'take', true);
      expect(result.code).toBe('MISSING_OBJECT');
      expect(result.messageId).toBe('parser.error.missingObject');
      expect(result.context.verb).toBe('take');
    });

    it('should return ENTITY_NOT_FOUND when slot could not resolve entity', () => {
      const failures: PartialMatchFailure[] = [{
        pattern: 'take :target',
        action: 'if.action.taking',
        progress: 0.5,
        tokensConsumed: 1,
        reason: 'SLOT_FAILED',
        matchedVerb: 'take',
        slotFailure: {
          slotName: 'target',
          attemptedText: 'grue',
          reason: 'NO_MATCH',
          unknownWord: 'grue'
        }
      }];

      const result = analyzeBestFailure(failures, 'take grue', true);
      expect(result.code).toBe('ENTITY_NOT_FOUND');
      expect(result.messageId).toBeUndefined();
      expect(result.context.noun).toBe('grue');
    });

    it('should return SCOPE_VIOLATION naming the entity found and the base the slot required (ADR-385 D8)', () => {
      const failures: PartialMatchFailure[] = [{
        pattern: 'take :target',
        action: 'if.action.taking',
        progress: 0.5,
        tokensConsumed: 1,
        reason: 'SLOT_FAILED',
        matchedVerb: 'take',
        slotFailure: {
          slotName: 'target',
          attemptedText: 'lamp',
          reason: 'SCOPE_VIOLATION',
          entityId: 'brass-lamp',
          requiredScope: 'carried'
        }
      }];

      const result = analyzeBestFailure(failures, 'take lamp', true);
      expect(result.code).toBe('SCOPE_VIOLATION');
      expect(result.messageId).toBe('parser.error.scopeViolation.carried');
      expect(result.context.entityId).toBe('brass-lamp');
      expect(result.context.requiredScope).toBe('carried');
    });

    it('names the phrase\'s content words on NO_MATCH, never its first token (ADR-385 D8)', () => {
      const failures: PartialMatchFailure[] = [{
        pattern: 'wind :target',
        action: 'story.winding',
        progress: 0.5,
        tokensConsumed: 1,
        reason: 'SLOT_FAILED',
        matchedVerb: 'wind',
        slotFailure: {
          slotName: 'target',
          attemptedText: 'the widget',
          reason: 'NO_MATCH',
          unknownWord: 'widget'
        }
      }];

      const result = analyzeBestFailure(failures, 'wind the widget', true);
      expect(result.code).toBe('ENTITY_NOT_FOUND');
      expect(result.context.noun).toBe('widget');
    });

    it('should prefer higher progress failures', () => {
      const failures: PartialMatchFailure[] = [
        {
          pattern: 'look',
          action: 'if.action.looking',
          progress: 0.1,
          tokensConsumed: 0,
          reason: 'VERB_MISMATCH',
          nounRank: { unnamed: 0, named: 0, exact: 0 },
          expected: { kind: 'word', word: 'look' }
        },
        {
          pattern: 'take :target',
          action: 'if.action.taking',
          progress: 0.5,
          tokensConsumed: 1,
          reason: 'SLOT_FAILED',
          nounRank: { unnamed: 0, named: 0, exact: 0 },
          matchedVerb: 'take',
          slotFailure: {
            slotName: 'target',
            attemptedText: 'nothing',
            reason: 'NO_MATCH',
            unknownWord: 'nothing'
          }
        }
      ];

      const result = analyzeBestFailure(failures, 'take nothing', true);
      // Should use the "take" failure since it progressed further
      expect(result.context.verb).toBe('take');
    });

    it('should return INVALID_SYNTAX for leftover tokens', () => {
      const failures: PartialMatchFailure[] = [{
        pattern: 'look',
        action: 'if.action.looking',
        progress: 0.9,
        tokensConsumed: 1,
        reason: 'LEFTOVER_TOKENS',
        matchedVerb: 'look',
        failedAtToken: 'carefully'
      }];

      const result = analyzeBestFailure(failures, 'look carefully', true);
      expect(result.code).toBe('INVALID_SYNTAX');
      expect(result.context.verb).toBe('look');
      expect(result.context.extraWords).toBe('carefully');
    });

    it('should return MISSING_INDIRECT for missing indirect object slot', () => {
      const failures: PartialMatchFailure[] = [{
        pattern: 'put :item in :container',
        action: 'if.action.putting',
        progress: 0.7,
        tokensConsumed: 2,
        reason: 'NOT_ENOUGH_TOKENS',
        matchedVerb: 'put',
        expected: { kind: 'slot', name: 'container' }
      }];

      const result = analyzeBestFailure(failures, 'put lamp', true);
      expect(result.code).toBe('MISSING_INDIRECT');
      expect(result.messageId).toBe('parser.error.missingIndirect');
      expect(result.context.verb).toBe('put');
    });

    it('GH #318: running out at the preposition after verb and object is MISSING_INDIRECT, naming the slot it introduces', () => {
      const failures: PartialMatchFailure[] = [{
        pattern: 'put :item in :container',
        action: 'if.action.putting',
        progress: 0.5,
        tokensConsumed: 2,
        reason: 'NOT_ENOUGH_TOKENS',
        matchedVerb: 'put',
        expected: { kind: 'word', word: 'in' },
        followingSlot: 'container'
      }];

      const result = analyzeBestFailure(failures, 'put lamp', true);
      expect(result.code).toBe('MISSING_INDIRECT');
      expect(result.context).toMatchObject({ verb: 'put', slot: 'container', preposition: 'in' });
    });

    it('GH #318: a verb-matched failure outranks a higher-progress failure that matched nothing', () => {
      const failures: PartialMatchFailure[] = [
        { pattern: '[look]', action: 'if.action.looking', progress: 0.9, tokensConsumed: 0, reason: 'LEFTOVER_TOKENS', nounRank: { unnamed: 0, named: 0, exact: 0 }, failedAtToken: 'drop' },
        { pattern: 'drop :item', action: 'if.action.dropping', progress: 0.5, tokensConsumed: 1, reason: 'NOT_ENOUGH_TOKENS', nounRank: { unnamed: 0, named: 0, exact: 0 }, matchedVerb: 'drop', expected: { kind: 'slot', name: 'item' }, missingSeats: ['direct'] },
      ];

      const result = analyzeBestFailure(failures, 'drop', true);
      expect(result.code).toBe('MISSING_OBJECT');
      expect(result.context.verb).toBe('drop');
    });
  });
});

// The templates these ids name are pinned in lang-en-us (parser-error-templates.test.ts, ADR-387 D3)
// They are omitted here due to slow import times in vitest
