/**
 * recorder.cjs: loaded before a run (`node -r`), it wraps the English
 * package's render methods and writes down, for each message, the names and
 * sorts of the values the engine gave it and how often it was asked for.
 * It changes no file: a package is wrapped as Node loads it, and the CLI
 * bundle, whose copy of the package cannot be reached from outside, has one
 * line added to its text in memory.
 *
 * Reads CENSUS_OUT (a folder) and CENSUS_RUN (the run's name). On exit it
 * writes one JSON file for the process into that folder.
 * Owner context: docs/work/language-tab/census (ADR-422 Phase 1; not shipped).
 */
const fs = require('fs'), path = require('path'), Module = require('module');
const out = process.env.CENSUS_OUT;
const seen = new Map();
const wrapped = new WeakSet();
/** Ids an override or a phrasebook supplied the text of, waiting for renderTemplate. */
let pending = null;

/** What sort of value this is, in the census's words. */
function sortOf(value) {
  if (value === undefined) return 'undefined';
  if (value === null) return 'null';
  if (Array.isArray(value)) return 'array';
  if (typeof value === 'object') return typeof value.kind === 'string' ? `phrase:${value.kind}` : 'object';
  return typeof value;
}

function note(id, route, params) {
  let entry = seen.get(id);
  if (!entry) seen.set(id, entry = { count: 0, routes: {}, params: {}, sets: {}, samples: {} });
  entry.count++;
  entry.routes[route] = (entry.routes[route] || 0) + 1;
  const names = Object.keys(params || {}).sort();
  const set = names.join(',');
  entry.sets[set] = (entry.sets[set] || 0) + 1;
  for (const name of names) {
    const sorts = (entry.params[name] ??= {});
    const sort = sortOf(params[name]);
    sorts[sort] = (sorts[sort] || 0) + 1;
    if (/^(string|number)$/.test(sort)) entry.samples[name] ??= String(params[name]).slice(0, 60);
  }
}

/** Wrap one copy of the class; every copy in the process is wrapped once. */
function wrap(Provider) {
  if (typeof Provider !== 'function' || wrapped.has(Provider)) return;
  wrapped.add(Provider);
  const own = new Set(new Provider().getAllMessages().keys());
  const proto = Provider.prototype;
  const { getMessage, renderMessage } = proto;
  proto.getMessage = function (id, params) {
    // The lens reads texts without printing them; only the engine and the tools print.
    if (own.has(id) && !/examinable-lens/.test(new Error().stack)) note(id, 'string', params);
    return getMessage.call(this, id, params);
  };
  proto.renderMessage = function (id, params, ctx) {
    if (own.has(id)) note(id, 'phrase', params);
    return renderMessage.call(this, id, params, ctx);
  };
  const { renderTemplate } = proto;
  proto.renderTemplate = function (template, params, ctx) {
    if (pending && own.has(pending)) note(pending, 'override', params);
    pending = null;
    return renderTemplate.call(this, template, params, ctx);
  };
}
globalThis.__sharpeeCensus = wrap;

/** An override's text is found through world.evaluate, just before renderTemplate. */
function wrapWorld(WorldModel) {
  if (typeof WorldModel !== 'function' || wrapped.has(WorldModel)) return;
  wrapped.add(WorldModel);
  const { evaluate } = WorldModel.prototype;
  if (typeof evaluate !== 'function') return;
  WorldModel.prototype.evaluate = function (key, ...rest) {
    const result = evaluate.call(this, key, ...rest);
    if (typeof key === 'string' && key.startsWith('phrasebook.template.')) pending = result ? key.slice(20) : null;
    return result;
  };
}

const load = Module._load;
Module._load = function (request, ...rest) {
  const loaded = load.call(this, request, ...rest);
  if (request === '@sharpee/lang-en-us' && loaded) wrap(loaded.EnglishLanguageProvider);
  if (request === '@sharpee/world-model' && loaded) wrapWorld(loaded.WorldModel);
  return loaded;
};

const plain = Module._extensions['.js'];
const BUNDLE = path.join('dist', 'cli', 'sharpee.js');
const MARK = 'exports3.default = new EnglishLanguageProvider();';
Module._extensions['.js'] = function (module, filename) {
  if (!filename.endsWith(BUNDLE)) return plain(module, filename);
  const text = fs.readFileSync(filename, 'utf8');
  if (text.split(MARK).length !== 2) throw new Error(`census: the bundle has no single "${MARK}"`);
  module._compile(text.replace(MARK, `globalThis.__sharpeeCensus(EnglishLanguageProvider); ${MARK}`), filename);
};

process.on('exit', () => {
  if (!out || seen.size === 0) return;
  const file = path.join(out, `${process.env.CENSUS_RUN || 'run'}-${process.pid}.json`);
  fs.writeFileSync(file, JSON.stringify({ run: process.env.CENSUS_RUN, messages: Object.fromEntries(seen) }));
});
