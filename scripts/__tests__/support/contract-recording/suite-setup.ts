/**
 * suite-setup.ts: added to a package's own test run by suite-config.mts, it
 * records what each of the English package's messages is given while that
 * package's tests run (ADR-422 D11, AC-29). The tests are unchanged.
 *
 * CONTRACT_WATCH says where to look. `prints`: the render methods, for a suite
 * that runs the engine. `events`: the events an action makes, for stdlib's
 * suite, which runs the real actions and stops short of printing.
 *
 * Reads CONTRACT_RECORDING (a folder) and writes one Recording for each test file.
 * Owner context: repo-level tests (`scripts/__tests__/contract-recording.test.ts`).
 */
import { randomUUID } from 'node:crypto';
import { writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { afterAll } from 'vitest';
import { EnglishLanguageProvider } from '@sharpee/lang-en-us';
import { createActionContext } from '@sharpee/stdlib';
import { WorldModel } from '@sharpee/world-model';
import { namesGiven, notePrint, recordPrints, type Recording } from '../../../../packages/story-loader/tests/helpers/contract-recorder';

const recording: Recording = {};
const registered = new Set(new EnglishLanguageProvider().getAllMessages().keys());

if (process.env.CONTRACT_WATCH === 'events') {
  interface EventData { messageId?: string; params?: Record<string, unknown> }
  // The context's class is not exported, so it is reached from a context made of nothing.
  const nowhere = { getLocation: () => 'x', getEntity: () => ({ id: 'x' }) };
  const make = createActionContext as unknown as (...args: object[]) => object;
  const context = Object.getPrototypeOf(make(nowhere, { id: 'p' }, {}, {}, {}, {})) as { event(type: string, data: EventData, at?: object): object };
  const { event } = context;
  context.event = function (type, data, at) {
    if (data?.messageId && registered.has(data.messageId)) {
      // The engine reads the values as this does: `params`, or the event's own data when it has none.
      const names = namesGiven(data.params ?? { ...data, messageId: undefined });
      // The engine gives an examined thing's `description` from this id (handlers/examined.ts).
      if (names.includes('descriptionId') && !names.includes('description')) names.push('description');
      notePrint(recording, data.messageId, names);
    }
    return event.call(this, type, data, at);
  };
} else {
  recordPrints(EnglishLanguageProvider.prototype, WorldModel.prototype, registered, recording);
}

afterAll(() => {
  writeFileSync(join(process.env.CONTRACT_RECORDING!, `suite-${randomUUID()}.json`), JSON.stringify(recording));
});
