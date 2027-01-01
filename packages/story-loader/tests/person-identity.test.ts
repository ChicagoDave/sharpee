/**
 * person-identity.test.ts — names, platform side. ADR-423 change 1: the
 * loader gives the identity the `create` line's article, and a name with none
 * is a proper name. ADR-242 D6, D7: `pronouns` maps to
 * `IdentityTrait.pronounSet`; declared pronoun sets register through the REAL
 * `extendLanguage` seam into a REAL EnglishLanguageProvider, and the
 * REAL assembler renders bare proper names and declared pronoun forms.
 * REAL-PATH throughout: real compile → real loader → real WorldModel →
 * real nounPhraseFor → real provider render; no identity/provider stubs.
 */
import { describe, expect, it } from 'vitest';
import { compile, StoryIR } from '@sharpee/chord';
import { IdentityTrait, TraitType, WorldModel, ActorTrait } from '@sharpee/world-model';
import { nounPhraseFor } from '@sharpee/stdlib';
import { EnglishLanguageProvider } from '@sharpee/lang-en-us';
import type { LocaleSettings, Mentioned, NarrativeAgreement, RenderContext } from '@sharpee/if-domain';
import { ChordStory, createStory } from '../src';

function compileSource(source: string): StoryIR {
  const result = compile(source);
  if (!result.ok) throw new Error(result.diagnostics.map((d) => d.message).join('; '));
  return result.ir;
}

const STORY = `story
  title: Estate
  authors:
    T
  id: estate
  story-version: 0.0.1

create the Hall
  a room

  A hall.

create Alex
  a person
  playable
  starts in the Hall

  Fine.

before the game starts
  change the player to Alex

create Tobias
  a person
  in the Hall

create Mrs Kettle
  a person
  pronouns she
  in the Hall

create the zookeeper
  a person
  in the Hall

create Kit
  a person
  pronouns ze
  in the Hall

define pronouns ze
  subject ze
  object zir
  possessive zir
  possessive-pronoun zirs
  reflexive zirself
`;

function load() {
  const story = createStory(compileSource(STORY));
  const world = new WorldModel();
  story.initializeWorld(world);
  const player = story.createPlayer(world);
  player.add(new ActorTrait({ isPlayable: true }));
  world.setPlayer(player.id);
  return { story, world };
}

function identityOf(story: ChordStory, world: WorldModel, irId: string): IdentityTrait {
  const entity = world.getEntity(irId)!;
  return entity.get(TraitType.IDENTITY) as IdentityTrait;
}

/** Minimal render context with a LIVE reference buffer (note → lastMentioned). */
function makeCtx(params: Record<string, unknown>): RenderContext {
  let last: Mentioned | undefined;
  const narrative: NarrativeAgreement = { person: 'third' };
  const settings: LocaleSettings = { serialComma: true };
  return {
    world: { getEntity: () => undefined, getEntityContents: () => [], getContainingRoom: () => undefined },
    params,
    settings,
    narrative,
    reference: { lastMentioned: () => last, note: (m) => { last = m; } },
    textState: { get: () => undefined, set: () => undefined },
    contribute: () => undefined,
  };
}

function text(blocks: ReturnType<EnglishLanguageProvider['renderMessage']>): string {
  return blocks
    .flatMap((b) => b.content)
    .map((c) => (typeof c === 'string' ? c : ''))
    .join('');
}

/** Real provider fed by the story's real extendLanguage registration. */
function providerFor(story: ChordStory): EnglishLanguageProvider {
  const provider = new EnglishLanguageProvider();
  story.extendLanguage(provider);
  provider.addMessage('test.listing', 'You can see {item} here.');
  provider.addMessage('test.cases', '{item}: {pronoun:subject} / {pronoun:object} / {pronoun:possessive} / {pronoun:possessive-pronoun} / {pronoun:reflexive}');
  return provider;
}

function render(provider: EnglishLanguageProvider, id: string, params: Record<string, unknown>): string {
  return text(provider.renderMessage(id, params, makeCtx(params)));
}

describe('the article is printed as the `create` line has it (ADR-423 change 1)', () => {
  const listed = (line: string): string => {
    const id = 'probe-item';
    const source = `${STORY}\n${line} aka ${id}\n  a thing, singular\n  in the Hall\n`;
    const story = createStory(compileSource(source));
    const world = new WorldModel();
    story.initializeWorld(world);
    const item = world.getAllEntities().find((entity) => identityOf(story, world, entity.id)?.aliases?.includes(id))!;
    return render(providerFor(story), 'test.listing', { item: nounPhraseFor(item) });
  };

  it.each([
    ['create a coin', 'a coin'],
    ['create an urn', 'an urn'],
    ['create a ukulele', 'a ukulele'],
    ['create an honest mistake', 'an honest mistake'],
    ['create the crown', 'the crown'],
    ['create some salt', 'some salt'],
    ['create Excalibur', 'Excalibur'],
  ])('%s is listed as "%s"', (line, printed) => {
    expect(listed(line)).toBe(`You can see ${printed} here.`);
  });

  it('a person with no article has a proper name', () => {
    const { story, world } = load();
    const identity = identityOf(story, world, 'tobias');
    expect(identity.properName).toBe(true);
    expect(identity.article).toBe('');
    expect(render(providerFor(story), 'test.listing', { item: nounPhraseFor(world.getEntity('tobias')!) })).toBe('You can see Tobias here.');
  });

  it('a person created with `the` is listed with "the" (fault 69)', () => {
    const { story, world } = load();
    const keeper = identityOf(story, world, 'zookeeper');
    expect(keeper.properName).toBe(false);
    expect(keeper.article).toBe('the');
    expect(render(providerFor(story), 'test.listing', { item: nounPhraseFor(world.getEntity('zookeeper')!) })).toBe('You can see the zookeeper here.');
  });

  it('a room with no article prints none, even where a message writes "the" (fault 75)', () => {
    const story = createStory(compileSource(`${STORY}\ncreate Alongside\n  a room\n\n  A quay.\n`));
    const world = new WorldModel();
    story.initializeWorld(world);
    const provider = providerFor(story);
    provider.addMessage('test.arrives', 'The gull arrives at {the place}.');
    expect(render(provider, 'test.arrives', { place: nounPhraseFor(world.getEntity('alongside')!) })).toBe('The gull arrives at Alongside.');
  });
});

describe('pronouns (ADR-242 D6/D7 — AC-4, AC-5, ruled Q-2)', () => {
  it('AC-4: `pronouns she` round-trips loader → IdentityTrait → nounPhraseFor → real assembler forms', () => {
    const { story, world } = load();
    expect(identityOf(story, world, 'mrs-kettle').pronounSet).toBe('she');

    const provider = providerFor(story);
    const kettle = world.getEntity('mrs-kettle')!;
    expect(render(provider, 'test.cases', { item: nounPhraseFor(kettle) })).toBe(
      'Mrs Kettle: she / her / her / hers / herself',
    );
  });

  it('D6: a person with no `pronouns` line has NO pronounSet and keeps the by-number fallback ("it")', () => {
    const { story, world } = load();
    expect(identityOf(story, world, 'tobias').pronounSet).toBeUndefined();
    expect(identityOf(story, world, 'zookeeper').pronounSet).toBeUndefined();

    const provider = providerFor(story);
    const tobias = world.getEntity('tobias')!;
    expect(render(provider, 'test.cases', { item: nounPhraseFor(tobias) })).toBe(
      'Tobias: it / it / its / its / itself',
    );
  });

  it('AC-5: a `define pronouns` set registers through the REAL extendLanguage seam and renders its declared forms', () => {
    const { story, world } = load();
    expect(identityOf(story, world, 'kit').pronounSet).toBe('ze');

    const provider = providerFor(story);
    const kit = world.getEntity('kit')!;
    expect(render(provider, 'test.cases', { item: nounPhraseFor(kit) })).toBe(
      'Kit: ze / zir / zir / zirs / zirself',
    );
  });

  it('a provider without registerPronounSet is a legible LoadError only when sets are declared', () => {
    const story = createStory(compileSource(STORY));
    const stub = { addMessage: () => undefined } as never;
    expect(() => story.extendLanguage(stub)).toThrow(/registerPronounSet/);
  });
});
