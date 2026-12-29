/**
 * Tests for CommandExecutor using story-based testing
 */

import { describe, it, expect, beforeEach, vi } from 'vitest';
import { CommandExecutor, createCommandExecutor } from '../src/command/command-executor';
import { EngineRandomService } from '../src/session/engine-random-service';
import { ActionTestStory } from './stories';
import { createMockAction } from './fixtures/index';
import { WorldModel, ActorTrait } from '@sharpee/world-model';
import { EventProcessor } from '@sharpee/event-processor';
import { StandardActionRegistry, ActionResult, ActionContext } from '@sharpee/stdlib';
import { GameContext, EngineConfig } from '../src/types';
import { setupTestEngineWithStory } from './test-helpers/setup-test-engine';
import { EnglishParser } from '@sharpee/parser-en-us';
import { EnglishLanguageProvider } from '@sharpee/lang-en-us';

describe('CommandExecutor', () => {
  let executor: CommandExecutor;
  let world: WorldModel;
  let actionRegistry: StandardActionRegistry;
  let eventProcessor: EventProcessor;
  let gameContext: GameContext;
  let story: ActionTestStory;
  let languageProvider: any;
  let parser: any;

  beforeEach(() => {
    // Create story and world
    story = new ActionTestStory();
    
    // Use setupTestEngineWithStory to get all dependencies
    const setup = setupTestEngineWithStory();
    world = setup.world;
    languageProvider = setup.languageProvider;
    parser = setup.parser;
    
    // Initialize world through story
    story.initializeWorld(world);
    const player = story.createPlayer(world);
    // The helper installed a story whose actor holds the role; this test's own player is a move (ADR-390 D1).
    world.changePlayer(player.id);
    
    actionRegistry = new StandardActionRegistry();
    eventProcessor = new EventProcessor(world);
    
    // Register story's custom actions BEFORE creating executor
    const customActions = story.getCustomActions();
    if (customActions) {
      customActions.forEach(action => actionRegistry.register(action));
    }
    
    executor = new CommandExecutor(
      world,
      actionRegistry,
      eventProcessor,
      parser,
      undefined,
      new EngineRandomService(12345)
    );

    gameContext = {
      currentTurn: 1,
      player,
      history: [],
      metadata: {
        started: new Date(),
        lastPlayed: new Date()
      }
    };
  });

  describe('initialization', () => {
    it('should create executor with all dependencies', () => {
      expect(executor).toBeDefined();
      expect(executor).toBeInstanceOf(CommandExecutor);
    });

    it('should create executor using factory function', () => {
      const factoryExecutor = createCommandExecutor(
        world,
        actionRegistry,
        eventProcessor,
        languageProvider,
        parser
      );
      
      expect(factoryExecutor).toBeInstanceOf(CommandExecutor);
    });
  });

  describe('command execution', () => {
    beforeEach(() => {
      // Register additional test action
      const testAction = createMockAction(
        'mock-test',
        ['mocktest', 'mocktest *'],
        async (context: ActionContext) => ({
          success: true,
          message: 'Mock test executed',
          data: { executed: true }
        })
      );
      actionRegistry.register(testAction);
    });

    it('should execute a valid command', async () => {
      // Use 'look' which is a standard action with known verb
      const result = await executor.execute('look', world, gameContext);
      
      expect(result).toBeDefined();
      expect(result.turn).toBe(1);
      expect(result.input).toBe('look');
      expect(result.success).toBeDefined();
    });

    it('should include timing data when configured', async () => {
      const config: EngineConfig = { collectTiming: true };
      const result = await executor.execute('look', world, gameContext, config);
      
      expect(result.timing).toBeDefined();
      expect(result.timing?.parsing).toBeGreaterThanOrEqual(0);
      expect(result.timing?.execution).toBeGreaterThanOrEqual(0);
      expect(result.timing?.total).toBeGreaterThanOrEqual(0);
    });

    it('should handle unknown commands', async () => {
      const result = await executor.execute('unknown command', world, gameContext);
      
      expect(result.success).toBe(false);
      expect(result.events).toBeDefined();
      expect(result.events.length).toBeGreaterThan(0);
    });

    it('gives command.failed the message and the word for an unknown verb, and neither when there is no word', async () => {
      const failure = async (input: string) => {
        const { success, events } = await executor.execute(input, world, gameContext);
        expect(success).toBe(false);
        return events.filter((event) => event.type === 'command.failed').map((event) => event.data);
      };
      expect(await failure('XYZZY')).toEqual([
        { reason: 'Parse failed: UNKNOWN_VERB', input: 'XYZZY', messageId: 'parser.error.unknownVerb', params: { verb: 'xyzzy' } },
      ]);
      expect(await failure('?!')).toEqual([{ reason: 'Parse failed: UNKNOWN_VERB', input: '?!' }]);
    });

    it('should handle empty input', async () => {
      const result = await executor.execute('', world, gameContext);
      
      expect(result.success).toBe(false);
      expect(result.input).toBe('');
    });

    it('should handle whitespace-only input', async () => {
      const result = await executor.execute('   ', world, gameContext);
      
      expect(result.success).toBe(false);
      expect(result.input).toBe('   ');
    });

    it('should pass context to actions', async () => {
      // Use a standard action that we know exists
      const result = await executor.execute('inventory', world, gameContext);
      
      // The inventory action should have been executed
      expect(result).toBeDefined();
      expect(result.input).toBe('inventory');
    });

    it('should handle action execution errors', async () => {
      const errorAction = createMockAction(
        'if.action.waiting',  // Use the waiting action ID
        ['wait'],  // 'wait' is in the language provider
        () => {
          throw new Error('Test error');
        }
      );
      
      actionRegistry.register(errorAction);
      
      const result = await executor.execute('wait', world, gameContext);
      
      expect(result.success).toBe(false);
      expect(result.error).toBe('Test error');
    });

    it('should handle sync and async actions', async () => {
      // Test with existing standard actions that are known to the parser
      // 'look' is synchronous, 'wait' might be async
      
      // First, verify look action works (sync)
      const lookResult = await executor.execute('look', world, gameContext);
      expect(lookResult.success).toBeDefined();
      expect(lookResult.events.length).toBeGreaterThan(0);
      
      // Now test inventory action (also likely sync)
      const invResult = await executor.execute('inventory', world, gameContext);
      expect(invResult.success).toBeDefined();
      expect(invResult.events.length).toBeGreaterThan(0);
      
    });
  });

  describe('command parsing', () => {
    it('should parse commands using language provider', async () => {
      // Test with a verb + object pattern
      const result = await executor.execute('examine table', world, gameContext);
      
      // The parser should recognize 'examine' as a verb
      expect(result).toBeDefined();
      // It may fail if no table exists, but it should parse correctly
      expect(result.input).toBe('examine table');
    });

    it('should normalize input', async () => {
      const result = await executor.execute('  LOOK  ', world, gameContext);
      
      // Input should be preserved but action lookup normalized
      expect(result.input).toBe('  LOOK  ');
      expect(result.success).toBeDefined();
    });
  });

  describe('event generation', () => {
    beforeEach(() => {
      const eventAction = createMockAction(
        'test-events',
        ['test-events'],
        async (context: ActionContext) => ({
          success: true,
          events: [
            { type: 'test.event', data: { value: 1 } },
            { type: 'test.event', data: { value: 2 } }
          ]
        })
      );
      actionRegistry.register(eventAction);
    });

    it('should return events with valid structure', async () => {
      // Use a simple command that works
      const result = await executor.execute('look', world, gameContext);

      // Check that events have proper ISemanticEvent structure
      for (const event of result.events) {
        expect(event.type).toBeDefined();
        expect(typeof event.timestamp).toBe('number');
      }
    });

    it('should add timestamp to events', async () => {
      // Use a simple command that works
      const result = await executor.execute('look', world, gameContext);

      result.events.forEach(event => {
        expect(typeof event.timestamp).toBe('number');
        expect(event.timestamp).toBeGreaterThan(0);
      });
    });
  });

  describe('error handling', () => {
    it('should handle missing action registry', () => {
      expect(() => new CommandExecutor(
        world,
        null as unknown as StandardActionRegistry,
        eventProcessor,
        parser
      )).toThrow();
    });

    it('should handle missing parser', () => {
      expect(() => new CommandExecutor(
        world,
        actionRegistry,
        eventProcessor,
        null as unknown as EnglishParser
      )).toThrow();
    });

    // This test is no longer relevant as CommandExecutor doesn't take a language provider
    it.skip('should handle missing language provider', () => {
      // Language provider is now part of the parser
    });

    it('should create error event for failed commands', async () => {
      const result = await executor.execute('completely unknown command', world, gameContext);
      
      const errorEvents = result.events.filter(e => e.type === 'command.failed');
      expect(errorEvents.length).toBeGreaterThan(0);
    });
  });

  describe('performance', () => {
    it('should execute commands quickly', async () => {
      const start = Date.now();
      await executor.execute('look', world, gameContext);
      const duration = Date.now() - start;
      
      // Should complete in reasonable time
      expect(duration).toBeLessThan(100);
    });

    it('should handle many sequential commands', async () => {
      for (let i = 0; i < 10; i++) {
        const result = await executor.execute('look', world, gameContext);
        expect(result).toBeDefined();
      }
    });
  });
});
