story
  title: The Long Sleepers
  id: e019-the-long-sleepers
  story-version: 0.1.0
  authors:
    The Elegance Corpus
  description: One caretaker wakes each decade. This one has woken early, and is not alone.
  prologue:
    You were promised ten years of nothing. You have had eight.

    The ship [em:Perennial] is forty-one years out and a hundred and sixty from anywhere. Nineteen hundred people are asleep in her. Each decade she wakes one caretaker to walk the decks, write a page in the log, and sleep again. You are the fifth.

    She has woken you two years too soon, and she has not said why.

import "traits"
import "decks/watch"
import "decks/sleepers"
import "decks/garden"
import "decks/empty"
import "decks/aft"

import "people/marguerite"
import "people/gardener"
import "people/osei"
import "people/wen"
import "words"

create the caretaker
  a person
  playable
  starts in the Waking Room
  counter last-level

  Thin, cold, and older than you were by less than you were promised.

before the game starts
  change the player to the caretaker
end before
