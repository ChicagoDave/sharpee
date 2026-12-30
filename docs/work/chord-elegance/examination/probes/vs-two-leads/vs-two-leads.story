story
  title: Two Leads
  id: vs-two-leads
  story-version: 0.0.1
  authors:
    Test Story
  description: The player is one person, then another, then the first again.

create the Study
  a room

  A study, in winter.

create the Garden
  a room

  A garden, in summer.

create the diary
  a thing, singular
  in the Study

  A diary.

  after Ives touching
    phrase diary-opens
    change the player to Viola
  end after

create the swing
  a thing, singular, scenery
  in the Garden

  A swing.

  after Viola touching
    phrase swing-stops
    change the player to Ives
  end after

create the shell
  a thing, singular
  in the Garden

  A shell.

create Ives
  a person, proper
  playable
  in the Study

  You are Ives.

create Viola
  a person, proper
  playable
  in the Garden

  You are Viola.

define phrases en-US
  diary-opens:
    The ink is brown. It was summer.
  swing-stops:
    The swing stops. It is winter again.

before the game starts
  change the player to Ives
end before
