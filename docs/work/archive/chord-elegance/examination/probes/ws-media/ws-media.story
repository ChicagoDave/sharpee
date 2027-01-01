story
  title: Noises
  authors:
    Test Story
  id: ws-media
  story-version: 0.0.1
  description: Sounds, pictures, beds, layers and a channel.

define sound gong from "gong.wav"
  heard: The gong booms.
  heard from afar: A gong booms somewhere.
end sound

define sound rain from "rain.wav"

define music march from "march.mp3"

define image map from "map.png"

define ambient weather

define layer floorplan

define channel marks
  mode replace
  return "Gong (slot)" from gong-struck
end channel

create the Hall
  a room
  east to the Yard, audible

  A hall.

create the Yard
  a room
  west to the Hall, audible

  A yard.

create the gong
  a thing, singular, scenery
  in the Hall

  A gong.

  on the player touching
    play sound gong
    phrase gong-struck-line
  end on

  on the player pushing
    play ambient rain in weather
    show image map in floorplan
    play music march looping when client has music
    transition fade
    phrase sound-off when not client has sound
    phrase sound-on when client has sound
  end on

  on the player pulling
    stop ambient in weather
    hide image
    stop music
    clear
    phrase all-quiet
  end on

create Tod
  a person, proper, listener
  in the Yard

  on every turn while the player is in the Yard, once
    play sound gong
  end on

  after hearing the gong
    phrase tod-starts
  end after

  Tod.

create Ives
  a person, proper
  playable
  in the Hall

  You.

define phrases en-US
  gong-struck-line:
    You strike it.
  sound-on:
    (This screen has sound.)
  sound-off:
    (This screen has no sound.)
  all-quiet:
    All quiet.
  tod-starts:
    Tod jumps.

before the game starts
  change the player to Ives
end before
