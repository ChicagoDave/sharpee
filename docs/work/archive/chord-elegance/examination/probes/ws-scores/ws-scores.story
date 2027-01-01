## Marks for ringing two bells, and one the bench keeps.

story
  title: Marks
  authors:
    Test Story
  id: ws-scores
  story-version: 0.0.1
  description: Scores on a trait, on a thing and on the story.
  client: browser
  theme: classic
  publish-source: yes
  auto-assertion: room-description
  use scoring, announce combined
    rank "Novice" at 0
    rank "Ringer" at 5 says now-ringer
    rank "Master" at 10
  score whole-peal worth 5

create the Loft
  a room

  A bell loft.

define trait ringable
  score rung worth 5

  on the player touching
    award rung
    phrase it-rings
  end on

  phrases en-US
    it-rings:
      It rings.
end trait

create the high bell
  a thing, singular, scenery, ringable
  in the Loft

  A small bell.

create the low bell
  a thing, singular, scenery, ringable
  in the Loft

  A large bell.

create the bench
  a thing, singular, scenery
  in the Loft

  A bench.

  on the player pushing
    award whole-peal
    phrase bench-moves
  end on

create Ives
  a person, proper
  playable
  in the Loft

  You.

define phrases en-US
  now-ringer:
    You are a ringer now.
  bench-moves:
    The bench scrapes.

before the game starts
  change the player to Ives
end before
