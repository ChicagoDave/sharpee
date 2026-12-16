## A test story: brackets in prose. A signwriter's shop of two rooms, where
## every sign, card and label carries a bracket of some kind. Written to be
## tested and nothing else; `signwriter.test-set.md` lists what it must let
## the tests prove.

story
  title: The Signwriter
  authors:
    Test Story
  id: signwriter
  story-version: 0.0.1
  description: A shop of [em:painted] words.
  prologue:
    The shop has been shut a week.[br]The paint has not dried.

    [center:[strong:OPEN TODAY]]
  use chapters

define browser classes
  gilt
  chalk-hand
end classes

define browser classes
  enamel
end classes

define chapters
  morning - Chapter I: [em:Morning]
    The brushes are [u:stiff] and the door is unlocked.
    begins when the game starts
end chapters

define sound bell-ring
  heard: The shop bell rings, [strong:twice].
end sound

define phrases en-US
  sample-board:
    The board shows [em:italic], [strong:bold], [u:underlined], [st:struck out] and [code:fixed-width] lettering, and under them x[super:2] and H[sub:2]O.
  colour-card:
    The card has a stripe for each paint: [color-red:red], [color-blue:blue], [color-green:green], [color-yellow:yellow], [color-magenta:magenta], [color-cyan:cyan], [color-white:white], [color-grey:grey] and [color-black:black]. Under them are the grounds: [bgcolor-red:red], [bgcolor-blue:blue], [bgcolor-green:green], [bgcolor-yellow:yellow], [bgcolor-magenta:magenta], [bgcolor-cyan:cyan], [bgcolor-white:white], [bgcolor-grey:grey] and [bgcolor-black:black]. At the foot is one line in [size-small:small print], one [size-large:writ large] and one in [font-mono:typewriter].
  ledger-page:
    The page lists [item:a brass stencil] for [npc:Mrs Aldous], to be left in [room:the Back Room], [direction:north] of the counter. Under it, in pencil: [command:READ SIGN], and [quote:No credit.]
  jar-label:
    The label says [gilt:GOLD LEAF] in gold, and under it [chalk-hand:do not shake] in chalk.
  named:
    You turn [strong:{the thing}] in your hand.
  need-brush:
    You would need [em:the brush] for that.
  door-note:
    The note reads [sic], and then \[Aside: closed Mondays\].

define phrase shop-sign
  [center:THE SIGNWRITER][right:est. 1887][indent:Lettering][indent=2:Gilding][center=50:All work in oils]

  Signs made[br]and mended.[p]No job too small.
end phrase

define phrase window-light, cycling
  The window is [em:bright].
or
  The window is [strong:brighter].
end phrase

define phrase stencil-card, verbatim
  [A]  [B]  [C]
    [em:cut, not painted]
end phrase

define phrasebook shop-voice
  closing-up:
    You turn the card to [strong:CLOSED].
end phrasebook

override message waiting-time-passes
  You wait. The paint [em:still] has not dried.
end override

create the Shop
  a room
  north to the Back Room

  A narrow shop that smells of [em:linseed]. The counter runs along one
  wall. {window-light}

  first time
    You have not opened the shutters since [strong:Tuesday].

create the Back Room
  a room
  south to the Shop

  room name:
    The [em:Back] Room

  Shelves of tins, every one labelled.

create the sample board
  a thing, singular, scenery, readable
  in the Shop

  A board of [u:lettering samples].

  on the player reading
    phrase sample-board
  end on

create the colour card
  a thing, singular, scenery, readable
  in the Shop

  A card of colours.

  on the player reading
    phrase colour-card
  end on

create the shop sign
  a thing, singular, scenery, readable
  in the Shop

  The sign for over the door, not yet hung.

  on the player reading
    phrase shop-sign
  end on

create the ledger
  a thing, singular, scenery, readable
  in the Shop

  The order ledger.

  on the player reading
    phrase ledger-page
  end on

create the stencil card
  a thing, singular, scenery, readable
  in the Shop

  A card of cut letters.

  on the player reading
    phrase stencil-card
  end on

create the note
  a thing, singular, scenery, readable
  in the Shop

  A note pinned by the door.

  on the player reading
    phrase door-note
    phrase closing-up
  end on

create the gilt jar
  a thing, singular
  in the Shop

  A jar with a paper label.

  after the player examining
    phrase jar-label
    phrase named with thing = the gilt jar
  end after

create the brush
  a thing, singular
  in the Back Room

  A sable brush.

create the gilding book
  a thing, singular
  in the Shop

  A book of gold leaf, twenty-five sheets.

  on the player taking
    the player must hold the brush: need-brush
  end on

create the lamp
  a thing, singular, switchable
  in the Shop

  A brass lamp.

  phrase detail while the lamp is on:
    It burns with a [color-yellow:yellow] flame.

create the shop bell
  a thing, singular, scenery
  in the Shop

  A bell on a spring.

  after the player pushing
    play sound bell-ring
  end after

create Mrs Aldous
  a person, proper
  in the Shop

  A customer of long standing.

  phrase present:
    [npc:Mrs Aldous] is at the counter, reading the price list [em:twice].

create the signwriter
  a person
  playable
  starts in the Shop

  You.

before the game starts
  change the player to the signwriter
end before

define phrase turned, cycling
  You turn [strong:{the thing}] over.
or
  You turn {the thing} back.
end phrase

create the size pot
  a thing, singular
  in the Back Room

  A pot of gold size, skinned over.

  after the player examining
    phrase turned with thing = the size pot
  end after
