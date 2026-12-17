## A test story: phrases. A stationer's shop of five rooms, where every way a
## phrase can be written and every kind of line that can name one appears at
## least once. Written to be tested and nothing else;
## `stationer.test-set.md` lists what it must let the tests prove.

story
  title: The Stationer
  authors:
    Test Story
  id: stationer
  story-version: 0.0.1
  description: shop-blurb
  prologue: shop-prologue
  use scoring
    rank "Clerk" at 1 says rank-clerk
  use hunger
    grows 1 each turn
    peckish at 50 says getting-hungry
    fatal at 500
  on every turn
    phrase till-bell when the drawer is open
  end on

import "back-shelf"
import "stockroom/ledger"
import "../stationer-outside"

define phrases en-US
  shop-blurb:
    Paper, ink and string.
  shop-prologue:
    The shutters are up and the lamp is lit.
  rank-clerk:
    You feel like a clerk.
  getting-hungry:
    You could do with a biscuit.
  price-note:
    Prices are chalked by the door.
  till-bell:
    The till bell rings.
  need-stamp:
    You would need the rubber stamp.
  stamp-what:
    Stamp what?
  too-dark:
    It is too dark to stamp anything.
  only-paper:
    Only paper takes the stamp.
  stamped-line:
    The stamp lands with a thump.
  door-shut:
    The yard door is bolted.
  cellar-drop:
    The cellar has no stairs.
  well-kept:
    The shop is in good order.
  ink-everywhere:
    The ink goes everywhere.
  guillotine-fall:
    The blade comes down.
  pell-patter:
    Mr Pell talks about nibs.
  pell-shrugged-off:
    You let Mr Pell run on.
  pell-quiet:
    Mr Pell stops talking.
  pell-hum:
    Mr Pell hums over the ledger.
  pell-sorts:
    Mr Pell squares a ream.
  dusty-label:
    The label reads Foolscap.
  opening-hours:
    Open nine until five.
  till-note:
    No sale.
  yard-fall:
    The yard paving gives way.
  nib-talk:
    "A broad nib for a slow hand," says Mr Pell.
  unused-note:
    Nobody ever reads this.

define phrases fr-FR
  need-stamp:
    Il vous faudrait le tampon.

define phrase window-card, cycling
  A card in the window says Ink.
or
  A card in the window says Paper.
end phrase

define phrase street-noise, randomly
  a paper chain
or
  a wall calendar
end phrase

define phrase clock-strike, stopping
  The clock strikes once.
or
  The clock has stopped striking.
end phrase

define phrase cat-glance, sticky
  The cat looks at you.
or
  The cat looks away.
end phrase

define phrase pell-greeting, first-time
  "Good morning," says Mr Pell, looking up.
or
  "Morning," says Mr Pell.
end phrase

define phrase drawer-contents
  The drawer holds paper clips.
or
  The drawer holds rubber bands.
end phrase

define phrase price-card, verbatim
  Nibs     2d
    Ink    4d
end phrase

define phrase late-hours while the lamp is on
  The lamp says the shop is still open.
end phrase

define phrasebook counter-voice
  price-note:
    The counter voice names a price.
end phrasebook

define action stamping
  grammar
    stamp the item
  refuse without item: stamp-what
  refuse when the lamp is off: too-dark
  the player must hold the rubber stamp: need-stamp
  otherwise refuse only-paper
  phrase stamped-line

define trait priced
  on the player touching
    phrase price-note
  end on
end trait

define sequence closing
  at turn 40
    phrase till-bell
end sequence

define channel hours
  mode replace
  return phrase opening-hours from shop-bell-rung
end channel

define channel till
  mode event
  return record from till-rung
    note phrase till-note
  end record
end channel

create the Shop
  a room
  north to the Stockroom
  east to the Yard
  east is blocked while the lamp is off: door-shut
  down is deadly: cellar-drop

  A shop that smells of new paper.
  {window-card} A counter runs along one wall.
  Over it hang {street-noise} and {shelf-smell}

  first time
    You have not been in since spring. {clock-strike}

create the Stockroom
  a room
  south to the Shop
  north to Bay 1
  east to Bay 2

  Reams stacked to the ceiling.

create the Yard
  a room
  west to the Shop
  deadly: yard-fall

  {You} {see} a yard with a water butt. {cat-glance}

  phrase entered:
    Gravel crunches underfoot.

create the Bays
  a region

  rooms Bay 1 to 2

    A narrow bay of shelves. {shelf-smell}

create the lamp
  a thing, singular, switchable, scenery
  in the Shop

  A green-shaded lamp.

  phrase detail while the lamp is on:
    It throws a yellow circle.

  after the player switching_on
    phrase till-bell
    emit shop-bell-rung
    phrase late-hours
  end after

create the rubber stamp
  a thing, singular
  in the Shop

  A rubber stamp with a wooden knob. {clock-strike}

create the price list
  a thing, singular, readable, priced
  in the Shop

  A list pinned to a board.

  phrase price-note:
    The list gives its own prices.

  on the player reading
    phrase price-note
    phrase price-card
  end on

create the till
  a thing, singular, scenery, openable
  in the Shop

  A brass till.

  after the player examining
    phrase price-note
      The till shows its own price.
    phrase till-bell
  end after

  after the player opening
    phrase price-note
    phrase till-bell
    emit till-rung
  end after

create the drawer
  a thing, singular, scenery, openable
  in the Shop

  A shallow drawer.

  after the player opening
    phrase drawer-contents
    phrase till-bell
  end after

create the ink bottle
  a thing, singular
  in the Shop

  A bottle of blue-black ink.

  on the player taking
    the player must hold the rubber stamp: need-stamp
  end on

  on the player dropping
    refuse need-stamp
  end on

  on the player pushing
    refuse when the lamp is off: too-dark
  end on

  after the player examining
    lose ink-everywhere when the lamp is off
    win well-kept when the lamp is on
  end after

create the guillotine
  a thing, singular, scenery, pushable
  in the Stockroom

  A paper guillotine.

  after the player pushing
    kill the player guillotine-fall
  end after

create Mr Pell
  a person, proper
  in the Shop

  The stationer, in an apron.

  influence patter, passive, proximity
    phrase pell-patter on witnessed
    phrase pell-shrugged-off on resisted
    phrase pell-quiet on expired
  end influence

  goal tidy, medium
    active when the lamp is on
    say pell-hum
    act pell-sorts
  end goal

  after the player examining
    phrase pell-greeting
  end after

define topics for Mr Pell
  about "nibs":
    phrase nib-talk
end topics

create Alex
  a person
  playable
  starts in the Shop

  You.

before the game starts
  change the player to Alex
end before
