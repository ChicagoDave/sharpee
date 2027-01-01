/**
 * two-traits-one-story-action.test.ts — a thing composing two traits that
 * both answer one story action runs both clauses (GH #773). A lantern that
 * is a `wick` (`change it to lit`) and a `lens-seat` (`the glass lens must
 * be in it`) asks for its lens and lights, whichever trait its kind line
 * names first, and a refusal in either trait stops the command before the
 * other trait changes anything. Run through real engine turns: the real
 * parser, the loader's own binding, the real world.
 *
 * Public interface: none (test file).
 * Owner context: @sharpee/story-loader, dispatch verbs.
 */
import { describe, expect, it } from 'vitest';
import { LightSourceTrait, TraitType } from '@sharpee/world-model';
import { clauseOccurrenceKey } from '../src/state-keys';
import { bootTurns, compileSource, type BootedTurns } from './helpers/boot-turns';

/** The story, with the lantern's two story traits in the order given. */
const source = (traits: string): string => `story
  title: Lantern Gallery
  authors:
    T
  id: lantern-gallery
  story-version: 0.0.1

define trait wick
  on the player kindling while it is lit
    refuse already-burning

  on the player kindling while it is not lit
    change it to lit
    phrase kindled

define trait lens-seat
  on the player kindling while the glass lens is not in it
    refuse lantern-empty

  on the player kindling while the glass lens is in it
    phrase light-thrown

define trait gilded
  on the player kindling while the glass lens is in the great lantern
    phrase gilt-gleams

define trait first-spark
  on the player kindling, once
    change it to lit
    phrase first-spark-takes

define trait chime
  on the player kindling, once
    phrase chimed

define trait ember
  on the player kindling
    phrase ember-glows

  on the player stoking
    change it to lit
    phrase ember-flares

define trait rub-warm
  on the player rubbing-down
    phrase rub-glows

define action rubbing-down
  grammar
    burnish the target
  the target must be reachable

  on the player rubbing-down while the player has the glass lens
    refuse body-refuses

  on the player rubbing-down while not the player has the glass lens
    phrase rubbed

define action stoking
  grammar
    stoke the target
  the target must be reachable
  phrase stoked

define action kindling
  grammar
    kindle the target
  the target must be reachable
  default responses
    no answer:
      phrase nothing-to-kindle

create the Gallery
  a room

  A gallery.

create a great lantern aka lantern
  a container, singular, scenery, light-source, starts unlit, ${traits}
  in the Gallery

  A lantern.

create a glass lens aka lens
  a thing, singular
  in the Gallery

  A lens.

create a hand lamp aka lamp
  a thing, singular, light-source, starts unlit, wick
  in the Gallery

  A lamp.

create a censer
  a thing, singular, light-source, starts unlit, chime, ember
  in the Gallery

  A censer.

create a brass plate aka plate
  a thing, singular, rub-warm
  in the Gallery

  A plate.

create a stone
  a thing, singular
  in the Gallery

  A stone.

create Alex
  a person
  playable
  starts in the Gallery

before the game starts
  change the player to Alex

define phrase already-burning
  It is burning already.

define phrase kindled
  It catches.

define phrase lantern-empty
  There is no lens in it.

define phrase light-thrown
  The lens throws the light down the gallery.

define phrase gilt-gleams
  The gilt gleams.

define phrase first-spark-takes
  The first spark takes.

define phrase body-refuses
  Not with your hands full.

define phrase rubbed
  You rub it.

define phrase rub-glows
  It glows under your hand.

define phrase chimed
  It chimes, the once.

define phrase ember-glows
  The ember glows.

define phrase ember-flares
  The ember flares.

define phrase stoked
  You stoke it.

define phrase nothing-to-kindle
  Nothing there takes a flame.
`;

const lanternIsLit = (b: BootedTurns): boolean =>
  (b.world.getEntity(b.id('great-lantern'))!.get(TraitType.LIGHT_SOURCE) as LightSourceTrait).isLit === true;

/** How many times the kindling clause of a trait that does not refuse has answered on a thing (the lantern unless named). */
function firings(b: BootedTurns, trait: string, thing = 'great-lantern'): number {
  const def = compileSource(source('lens-seat, wick')).traits.find((candidate) => candidate.name === trait)!;
  const acts = def.onClauses.find((clause) => clause.body.every((statement) => statement.kind !== 'refuse'))!;
  return (b.world.getStateValue(clauseOccurrenceKey(acts.id, b.id(thing))) as number | undefined) ?? 0;
}

describe.each([['lens-seat, wick'], ['wick, lens-seat']])('a lantern composing `%s`, kindled', (traits) => {
  it('refuses for want of a lens and does not light, though the wick alone would have lit', async () => {
    const b = await bootTurns(source(traits));
    expect(lanternIsLit(b)).toBe(false);

    const turn = await b.turnText('kindle lantern');

    expect(turn.text).toContain('There is no lens in it.');
    expect(turn.text).not.toContain('It catches.');
    expect(lanternIsLit(b)).toBe(false);
  });

  it('with the lens seated, lights and says both traits\' phrases', async () => {
    const b = await bootTurns(source(traits));
    await b.turn('take lens');
    await b.turn('put lens in lantern');
    expect(lanternIsLit(b)).toBe(false);

    const turn = await b.turnText('kindle lantern');

    expect(lanternIsLit(b)).toBe(true);
    expect(turn.text).toContain('It catches.');
    expect(turn.text).toContain('The lens throws the light down the gallery.');
    expect(firings(b, 'wick')).toBe(1);
    expect(firings(b, 'lens-seat')).toBe(1);
  });

  it('once lit, the wick\'s refusal stops the lens-seat\'s phrase as well', async () => {
    const b = await bootTurns(source(traits));
    await b.turn('take lens');
    await b.turn('put lens in lantern');
    await b.turn('kindle lantern');

    const again = await b.turnText('kindle lantern');

    expect(again.text).toContain('It is burning already.');
    expect(again.text).not.toContain('The lens throws the light');
    // The wick refused, so its clause has still fired only the once.
    expect(firings(b, 'wick')).toBe(1);
  });
});

describe('a lantern composing two traits — the order of what is said', () => {
  it('says each trait\'s phrase in the order the kind line names the traits', async () => {
    for (const [traits, first, second] of [
      ['lens-seat, wick', 'The lens throws the light', 'It catches.'],
      ['wick, lens-seat', 'It catches.', 'The lens throws the light'],
    ]) {
      const b = await bootTurns(source(traits));
      await b.turn('take lens');
      await b.turn('put lens in lantern');
      const turn = await b.turnText('kindle lantern');
      expect(turn.text.indexOf(first), traits).toBeGreaterThanOrEqual(0);
      expect(turn.text.indexOf(second), traits).toBeGreaterThan(turn.text.indexOf(first));
    }
  });
});

describe('a refused command spends no firing', () => {
  it('a `, once` clause is not used up by a command another trait refuses, and fires when the command does run', async () => {
    const b = await bootTurns(source('first-spark, lens-seat'));

    const refused = await b.turnText('kindle lantern');
    expect(refused.text).toContain('There is no lens in it.');
    expect(lanternIsLit(b)).toBe(false);
    expect(firings(b, 'first-spark')).toBe(0);
    expect(firings(b, 'lens-seat')).toBe(0);

    await b.turn('take lens');
    await b.turn('put lens in lantern');
    const ran = await b.turnText('kindle lantern');

    expect(ran.text).toContain('The first spark takes.');
    expect(lanternIsLit(b)).toBe(true);
    expect(firings(b, 'first-spark')).toBe(1);
    expect(firings(b, 'lens-seat')).toBe(1);
  });

  it('a trait\'s firing is not counted when the action\'s own body refuses', async () => {
    const b = await bootTurns(source('lens-seat, wick'));
    const def = compileSource(source('lens-seat, wick')).traits.find((candidate) => candidate.name === 'rub-warm')!;
    const rubs = (): number =>
      (b.world.getStateValue(clauseOccurrenceKey(def.onClauses[0].id, b.id('brass-plate'))) as number | undefined) ?? 0;

    await b.turn('take lens');
    const refused = await b.turnText('burnish plate');
    expect(refused.text).toContain('Not with your hands full.');
    expect(rubs()).toBe(0);

    await b.turn('put lens in lantern');
    const ran = await b.turnText('burnish plate');
    expect(ran.text).toContain('It glows under your hand.');
    expect(rubs()).toBe(1);
  });
});

describe('a story action on things that compose one answering trait, or none', () => {
  it('a gated-out trait answers nothing, and the other trait still runs', async () => {
    const b = await bootTurns(source('gilded, wick'));

    const turn = await b.turnText('kindle lantern');

    expect(turn.text).not.toContain('The gilt gleams.');
    expect(turn.text).toContain('It catches.');
    expect(lanternIsLit(b)).toBe(true);
  });

  it('a gate that holds lets both traits answer', async () => {
    const b = await bootTurns(source('gilded, wick'));
    await b.turn('take lens');
    await b.turn('put lens in lantern');

    const turn = await b.turnText('kindle lantern');

    expect(turn.text).toContain('The gilt gleams.');
    expect(turn.text).toContain('It catches.');
    expect(lanternIsLit(b)).toBe(true);
  });

  it('a used-up `, once` clause answers nothing the second time, and the other trait still answers', async () => {
    const b = await bootTurns(source('lens-seat, wick'));

    const first = await b.turnText('kindle censer');
    expect(first.text).toContain('It chimes, the once.');
    expect(first.text).toContain('The ember glows.');
    expect([firings(b, 'chime', 'censer'), firings(b, 'ember', 'censer')]).toEqual([1, 1]);

    const second = await b.turnText('kindle censer');
    expect(second.text).not.toContain('It chimes, the once.');
    expect(second.text).toContain('The ember glows.');
    expect([firings(b, 'chime', 'censer'), firings(b, 'ember', 'censer')]).toEqual([1, 2]);
  });

  it('the action\'s own body runs after the trait\'s clause: the trait lights the thing, then the body speaks', async () => {
    const b = await bootTurns(source('lens-seat, wick'));
    const censer = b.world.getEntity(b.id('censer'))!;
    expect((censer.get(TraitType.LIGHT_SOURCE) as LightSourceTrait).isLit === true).toBe(false);

    const turn = await b.turnText('stoke censer');

    expect((censer.get(TraitType.LIGHT_SOURCE) as LightSourceTrait).isLit).toBe(true);
    expect(turn.text.indexOf('The ember flares.')).toBeGreaterThanOrEqual(0);
    expect(turn.text.indexOf('You stoke it.')).toBeGreaterThan(turn.text.indexOf('The ember flares.'));
  });

  it('a thing with one answering trait runs it, as before', async () => {
    const b = await bootTurns(source('lens-seat, wick'));
    const lamp = b.world.getEntity(b.id('hand-lamp'))!;

    const turn = await b.turnText('kindle lamp');

    expect(turn.text).toContain('It catches.');
    expect((lamp.get(TraitType.LIGHT_SOURCE) as LightSourceTrait).isLit).toBe(true);
  });

  it('a thing no trait answers for is the action\'s `otherwise` miss', async () => {
    const b = await bootTurns(source('lens-seat, wick'));

    const turn = await b.turnText('kindle stone');

    expect(turn.text).toContain('Nothing there takes a flame.');
  });
});
