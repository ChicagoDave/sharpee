## A test story: two people with something to say on one turn. William speaks
## first and cuts in on Alice; the player asks her for her line, or it comes by
## itself. Two rooms. Written to be tested and nothing else;
## `drawing-room.test-set.md` lists what it must let the tests prove.

story
  title: Drawing Room
  authors:
    Test Story
  id: drawing-room
  story-version: 0.0.1
  states: before-meeting, met

define personality strong-willed
define personality timid

before the game starts
  change the player to the detective
end before

create the Hall
  a room
  north to the Drawing Room

  A hall.

create the Drawing Room
  a room
  south to the Hall

  A drawing room.

  after the player entering, once
    change the story to met
  end after

create the detective
  a person, playable
  in the Hall

  A detective.

create William
  a person, proper, strong-willed
  in the Drawing Room
  interrupts Alice:
    phrase william-cuts-in

  A broad man.

  goal give-his-alibi, medium
    active when met
    say william-alibi to the player
  end goal

create Alice
  a person, proper, timid
  in the Drawing Room

  A slight woman in grey, close to the window.

  phrase detail while Alice is interrupted:
    Alice clearly has something to say. She's staring at you intensely.

  goal tell-what-she-saw, medium
    active when met
    say to the player:
      phrase alice-answers when Alice is interrupted and Alice is asked
      phrase alice-tries-again when Alice is interrupted and Alice is not asked
      phrase alice-saw-someone
  end goal

define phrase william-cuts-in
  "I'm sorry, Alice, I must speak first."
end phrase

define phrase william-alibi
  "Detective, I can assure you no one was in the kitchen at the time of
  the murder."
end phrase

define phrase alice-saw-someone
  "I heard the kitchen door, Detective. Just before the scream."
end phrase

define phrase alice-answers
  "He's wrong, Detective. I heard the kitchen door, just before the
  scream."
end phrase

define phrase alice-tries-again
  "Detective, please. I heard the kitchen door."
end phrase
