story
  title: Common
  id: tn-common
  story-version: 0.0.1
  authors:
    Test Story
  description: The everyday trait words, each doing its one job.

create the Kitchen
  a room, dark while the lamp is not lit

  A kitchen.

create the lamp
  a container, singular, light-source, switchable, powered by the cell

  A lamp.

create the cell
  a thing, singular
  in the lamp

  A cell.

create the loaf
  a thing, singular of loaves, edible
  servings 2
  in the Kitchen

  A loaf.

create the tea
  a thing, singular, drinkable
  in the Kitchen

  Tea.

create the card
  a thing, singular, readable
  in the Kitchen

  The card says CLOSED.

create the sign
  a thing, singular, scenery, readable with text "OPEN"
  in the Kitchen

  A sign.

create the cap
  a thing, singular, wearable on the head
  in the Kitchen

  A cap.

create the hood
  a thing, singular, wearable on the head
  in the Kitchen

  A hood.

create the stool
  a supporter, singular, enterable
  in the Kitchen

  A stool.

create the dial
  a thing, singular, scenery, settable
  in the Kitchen
  states, reversible: low, high

  A dial.

create the rope
  a thing, singular, cuttable with the knife
  in the Kitchen
  states: whole, cut

  A rope.

  on the player cutting
    change the rope to cut
    phrase rope-cut
  end on

create the knife
  a thing, singular of knives
  in the Kitchen

  A knife.

create the crate
  a thing, singular, pushable
  in the Kitchen

  A crate.

create the jar
  a container, singular, openable, transparent
  holds 1
  in the Kitchen

  A jar.

create the bead
  a thing, singular
  in the jar

  A bead.

create the curtain
  a thing, singular, scenery, hiding-spot with position behind
  in the Kitchen

  A curtain.

create Ives
  a person, proper
  playable
  starts in the Kitchen
  wears the coat
  carries the match-box
  carries the lamp

  You.

create the coat
  a thing, singular, wearable

  A coat.

create the match-box
  a thing, singular of match-boxes

  A box.

define phrases en-US
  rope-cut:
    The rope parts.

before the game starts
  change the player to Ives
end before
