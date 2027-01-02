## The Kitchen: feelings and moods (ADR-423 changes 30 and 31). One room and
## five people. What it has to let the tests prove is in kitchen.test-set.md.

story
  title: The Kitchen
  authors:
    The Sharpee test suite
  id: kitchen
  story-version: 1.0.0

create the Kitchen
  a room

  Copper pans, a long table, and a slate by the door.

create Alex
  a person
  playable
  in the Kitchen
  carries the silver spoon

  You are here to help.

before the game starts
  change Hale's mood to sad
  change the player to Alex

define sequence morning
  at turn 3
    change Hale's mood to cheerful
    phrase hale-whistles

create the silver spoon
  a thing, singular

  Good silver.

create Bram
  a person
  in the Kitchen
  mood calm
  is wary of Tansy
  somewhat likes Tansy
  strongly dislikes the broth
  knows the-fire, witnessed, certain
  hates the-fire

  The pot boy.

  phrase detail while Bram trusts Tansy:
    He has kept a chair free beside him.

  phrase detail while Bram does not trust Tansy:
    He watches the door.

create Tansy
  a person
  in the Kitchen
  mood calm

  She has flour to the elbows.

  on the player touching
    make Bram trust Tansy
    phrase tansy-thanks

create Hale
  a person
  in the Kitchen
  mood calm

  He brings the coal.

  on the player touching while Hale is sad
    phrase hale-sighs

  on the player touching while Hale is not sad
    make Bram neutral toward Tansy
    phrase hale-gossips

create Merneb
  a person
  in the Kitchen
  mood calm

  He sleeps by the range.

create the cook
  a person
  in the Kitchen
  mood calm
  is wary of Alex

  She runs the place.

  on the player touching
    phrase cook-wary when the cook is wary of Alex
    phrase cook-likes when the cook likes Alex
    phrase cook-tansy when the cook is neutral toward Tansy

create the broth
  a thing, singular, scenery
  in the Kitchen

  Grey, with a skin on it.

  on the player touching
    make Bram stop disliking the broth
    make Bram stop being wary of Tansy
    phrase broth-stirred

create the brass bell
  a thing, singular, scenery
  in the Kitchen

  For the servants.

  on the player touching
    change Merneb's mood to angry
    phrase bell-rings
    phrase merneb-angry when Merneb is angry
    phrase merneb-calm when Merneb is calm

create the slate
  a thing, singular, scenery
  in the Kitchen

  on the player examining
    phrase slate-head
    phrase slate-wary when Bram is wary of Tansy
    phrase slate-likes when Bram likes Tansy
    phrase slate-trusts when Bram trusts Tansy
    phrase slate-nothing when Bram is neutral toward Tansy
    phrase slate-broth when Bram dislikes the broth
    phrase slate-fire when Bram hates the-fire

define phrases en-US
  tansy-thanks:
    "You tell Bram I don't bite," says Tansy. Bram has heard.
  hale-sighs:
    Hale only sighs.
  hale-gossips:
    "Him and Tansy? They hardly know each other now," says Hale.
  hale-whistles:
    Hale begins to whistle.
  cook-wary:
    The cook keeps the knives on her side of the table.
  cook-likes:
    The cook pats your hand.
  cook-tansy:
    She has no opinion of Tansy.
  broth-stirred:
    Tansy has salted it, and now it smells of dinner. Bram takes a second look at both of them.
  bell-rings:
    The bell clangs.
  merneb-angry:
    Merneb sits up and swears.
  merneb-calm:
    Merneb sleeps on.
  slate-head:
    Somebody has chalked up what Bram thinks.
  slate-wary:
    Wary of Tansy.
  slate-likes:
    Likes Tansy.
  slate-trusts:
    Trusts Tansy.
  slate-nothing:
    Nothing about Tansy.
  slate-broth:
    Dislikes the broth.
  slate-fire:
    Hates the fire.
