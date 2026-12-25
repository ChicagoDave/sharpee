/**
 * Sample values for the preview on the phrase review page, and the function
 * that renders one phrase with them through the package's own renderer.
 *
 * Public interface: `renderSample(LANG, text, voice, sentenceParams)`,
 * `placeholdersIn(text)`. Loaded in the page and by build-page.cjs.
 * Owner context: docs/work/lang-en-us-review (a review tool, not shipped).
 */
(function (root) {
  const NOUNS = {
    item: 'brass lamp', target: 'wooden chest', container: 'wicker basket', supporter: 'oak table',
    surface: 'oak table', object: 'brass lamp', thing: 'brass lamp', door: 'cellar door', key: 'iron key',
    tool: 'rusty knife', weapon: 'rusty knife', recipient: 'gardener', viewer: 'gardener', actor: 'gardener',
    vehicle: 'rowing boat', place: 'garden', destination: 'garden', spot: 'garden', stop: 'jetty', anchor: 'stone wall',
    source: 'garden tap', entity: 'brass lamp', obstacle: 'stone wall', blocking: 'stone wall', part: 'handle',
  };
  const PEOPLE = { speaker: 'Alice' };
  const WORDS = {
    items: 'a brass lamp and an iron key', options: 'the brass lamp or the iron lamp', sources: 'the brook and the garden tap',
    devices: 'the radio', saves: 'first try, second try', values: 'low, medium and high', max: '3', maxScore: '100', score: '35',
    finalScore: '35', moves: '42', sessionMoves: '12', count: '3', holdingCount: '2', wearingCount: '1', damage: '2',
    currentPage: '2', totalPages: '10', weight: 'heavy', remainingTime: '5', playTime: '20 minutes', rank: 'Novice',
    verb: 'frobnicate', noun: 'brass lamp', phrase: 'brass lamps', name: 'Alice', title: 'The Garden', author: 'A. Writer',
    version: '1.0', engine: 'Sharpee', releaseDate: '1 May 2026', buildDate: '1 May 2026', copyright: '2026 A. Writer',
    license: 'MIT', website: 'example.org', contact: 'writer@example.org', credits: 'A. Writer', specialThanks: 'the testers',
    dedication: 'For the gardeners', acknowledgments: 'Everyone who helped', location: 'the garden', newState: 'on',
    setting: 'high', preposition: 'in', relation: 'in', reason: 'it is stuck', liquidType: 'water', sound: 'a low hum',
    description: 'A plain brass lamp, a little dented.', topic: 'movement', kind: 'footsteps', text: 'KEEP OUT', saveName: 'first try',
    speakerName: 'Alice', listenerName: 'William', influencerName: 'William', targetName: 'Alice', engineVersion: '5.8.3',
    storyTitle: 'The Garden', storyVersion: '1.0', bearing: 'north', content: 'Who is there?', response: 'Perhaps.', side: 'port',
    position: 'in the rowing boat', message: 'The door is locked.', value: '7', x: '3', y: '4', direction: 'north',
    destination: 'the garden',
  };
  const HINTS = new Set(['the', 'a', 'an', 'some', 'bare', 'capitalize']);
  const lower = (s) => s.charAt(0).toLowerCase() + s.slice(1);

  function placeholdersIn(text) { return text.match(/\{[^{}]*\}/g) || []; }

  const noun = (key) => {
    const person = PEOPLE[key];
    return {
      kind: 'noun', name: person || NOUNS[key] || key, number: 'singular', referableId: key,
      articleType: person ? 'none' : 'definite', ...(person ? { properName: true } : {}),
    };
  };

  /** Bind every placeholder the text names to a sample value. */
  function sampleParams(text) {
    const params = {};
    const all = placeholdersIn(text).map((p) => p.slice(1, -1));
    for (const inner of all) {
      const kind = /^(verb|verbatim|direction|slot|number|contents|pronoun):(.*)$/.exec(inner);
      const words = (kind ? kind[2] : inner).trim().split(/\s+/);
      const last = words[words.length - 1];
      if (kind) {
        if (kind[1] === 'verb') params[last] = noun(last);
        else if (kind[1] === 'verbatim') params[words[0]] = WORDS[words[0]] || words[0];
        else if (kind[1] === 'direction') params[words[0]] = 'NORTH';
        else if (kind[1] === 'number') params[words[0]] = 3;
      } else if (words.length > 1 && HINTS.has(words[0])) {
        params[last] = noun(last);
      }
    }
    for (const inner of all) {
      if (!/^[A-Za-z_]\w*$/.test(inner) || inner in params) continue;
      if (NOUNS[inner] && !WORDS[inner]) params[inner] = { ...noun(inner), articleType: 'none' };
      else if (WORDS[inner]) params[inner] = { kind: 'literal', text: WORDS[inner] };
      else if (inner !== lower(inner) && WORDS[lower(inner)]) {
        const word = WORDS[lower(inner)];
        params[inner] = { kind: 'literal', text: word.charAt(0).toUpperCase() + word.slice(1) };
      }
    }
    return params;
  }

  const flat = (node) => typeof node === 'string' ? node : (node.content || []).map(flat).join('');

  /** Render `text` as the player would read it. Returns { text } or { error }. */
  function renderSample(LANG, text, voice) {
    const provider = renderSample.provider || (renderSample.provider = new LANG.EnglishLanguageProvider());
    provider.setNarrativeSettings({ perspective: voice === 'I' ? '1st' : '2nd' });
    const params = sampleParams(text);
    let template = text;
    if (voice === 'thief') {
      params.sampleActor = { kind: 'noun', name: 'thief', number: 'singular', articleType: 'definite', referableId: 'thief' };
      template = LANG.expandActorPlaceholders(text, params, 'sampleActor');
    }
    let last;
    const ctx = {
      world: { getEntity: () => undefined, getEntityContents: () => [], getContainingRoom: () => undefined },
      params, settings: { serialComma: true }, narrative: { person: voice === 'I' ? 'first' : 'second' },
      reference: { lastMentioned: () => last, note: (m) => { last = m; } },
      textState: { get: () => undefined, set: () => undefined }, contribute: () => undefined,
    };
    try {
      return { text: provider.renderTemplate(template, params, ctx).flatMap((b) => b.content).map(flat).join('') };
    } catch (error) {
      return { error: String(error.message || error) };
    }
  }

  root.PhraseSample = { renderSample, placeholdersIn };
})(typeof window === 'undefined' ? module.exports : window);
