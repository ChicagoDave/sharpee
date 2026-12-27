/**
 * preload.cjs: loaded before the CLI bundle (`node -r`), it writes down the
 * names of the values each of the English package's messages is given when the
 * bundle prints it (ADR-422 D11, AC-29).
 *
 * The bundle holds its own copy of the language package, which cannot be
 * reached from outside, so one line is added to the bundle's text as Node loads
 * it. No file is changed. A story's own overrides are not recorded here,
 * because Dungeo, the story the bundle plays, has none.
 *
 * Reads CONTRACT_RECORDING (a folder). On exit it writes one Recording, the
 * shape `packages/story-loader/tests/helpers/contract-recorder.ts` declares.
 * Owner context: repo-level tests (`scripts/__tests__/contract-recording.test.ts`).
 */
const fs = require('fs');
const path = require('path');
const Module = require('module');

const recording = {};

globalThis.__sharpeeRecordPrints = (Provider) => {
  const registered = new Set(new Provider().getAllMessages().keys());
  const { renderMessage } = Provider.prototype;
  Provider.prototype.renderMessage = function (id, params, ctx) {
    if (registered.has(id)) {
      const printed = (recording[id] ??= { count: 0, given: {} });
      printed.count++;
      for (const [name, value] of Object.entries(params ?? {})) {
        if (!name.startsWith('_') && value !== undefined && value !== null) printed.given[name] = (printed.given[name] ?? 0) + 1;
      }
    }
    return renderMessage.call(this, id, params, ctx);
  };
};

const BUNDLE = path.join('dist', 'cli', 'sharpee.js');
const MARK = 'exports3.default = new EnglishLanguageProvider();';
const plain = Module._extensions['.js'];
Module._extensions['.js'] = function (module, filename) {
  if (!filename.endsWith(BUNDLE)) return plain(module, filename);
  const text = fs.readFileSync(filename, 'utf8');
  if (text.split(MARK).length !== 2) throw new Error(`contract recording: the bundle does not hold "${MARK}" exactly once`);
  module._compile(text.replace(MARK, `globalThis.__sharpeeRecordPrints(EnglishLanguageProvider); ${MARK}`), filename);
};

process.on('exit', () => {
  fs.writeFileSync(path.join(process.env.CONTRACT_RECORDING, `bundle-${process.pid}.json`), JSON.stringify(recording));
});
