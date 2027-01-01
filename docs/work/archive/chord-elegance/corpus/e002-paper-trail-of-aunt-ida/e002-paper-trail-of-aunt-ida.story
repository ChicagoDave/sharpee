story
  title: Aunt Ida's Last Game
  authors:
    The Chord Corpus
  id: e002-paper-trail-of-aunt-ida
  ifid: 7C2E9A41-53B8-4D0F-8E61-2B9F04D7A3C5
  story-version: 1.0.0
  description: Five rhymes, five frames, and a family to be found out.
  states: gathered, hunting, nearly-there, settled
  use chapters
  use scoring
    rank "Distant Relation" at 0
    rank "Tolerable Niece" at 40 says rank-tolerable
    rank "Niece After All" at 100 says rank-after-all
  prologue:
    Marram Bay, October 1934.

    Aunt Ida ran Spindrift House for thirty years, and for thirty years nobody
    who stayed there was safe from a riddle at breakfast. She has died as she
    lived, with something up her sleeve. The solicitor's telegram said only:
    COME AT ONCE STOP BRING NOTHING STOP SHE HAS LEFT A GAME.

    You are Winifred Ashby, called Win. You had the fewest birthday cards of
    any of the nieces, and you have come on the slow train.

define chapters
  arriving - Chapter One: The Reading
    begins when the game starts
  searching - Chapter Two: The Hunt
    Everybody in the house is looking for the same thing.
    begins when the story becomes hunting
  finishing - Chapter Three: The Last Rhyme
    One card left, and it does not sound like anyone you have met.
    begins when the story becomes nearly-there
end chapters

import "house"

import "people"

import "hunt"

import "words"

create Win aka Winifred, Win Ashby, myself
  a person, proper
  playable
  pronouns she
  starts in the Front Garden

  Your good coat, your second-best shoes, and the family chin.

before the game starts
  change the player to Win
  start Great-Uncle Silas's drowse
end before
