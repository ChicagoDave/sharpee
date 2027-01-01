story
  title: Radio Free Lagoon
  id: e068-breadfruit-and-radio
  story-version: 1.0.0
  ifid: 7C1E54B0-6E2A-4B7B-9E0D-0C68B2F1A068
  authors:
    The Lagoon Volunteers
  description: One hut, one transmitter, three beaches, and a boat at sunset.
  theme: paper
  template: browser
  publish-source: yes
  auto-assertion: room-description
  states: silent, transmitting, heard
  on every turn, once
    play ambient station-hum in station-bed
  end on
  on every turn while tomasi-comes-along and not Tomasi is here
    move Tomasi here
    phrase tomasi-catches-up
  end on
  prologue:
    Nukulei, 1974. In the night the storm went over the islands like a cart with a loose wheel. This morning the sky is washed and innocent, the breadfruit is all over the ground, and Radio Lagoon is off the air.

    It could not have picked a worse day. Mr Sterling's papers go out on the evening boat.

define sound station-hum from "audio/station-hum.wav"
define sound carrier-hum from "audio/carrier-hum.wav"
define sound telephone-bell from "audio/telephone-bell.wav"
define sound breaker-bang from "audio/breaker-bang.wav"
define image island-chart from "images/island-chart.png"
define image turtle-stakes from "images/turtle-stakes.png"
define image breadfruit-stakes from "images/breadfruit-stakes.png"
define image canoe-stakes from "images/canoe-stakes.png"
define image clear-sheet from "images/clear-sheet.png"

define ambient station-bed
define layer turtle-layer
define layer breadfruit-layer
define layer canoe-layer

define counter signal

define channel signal-dial
  mode replace
  return strength from signal-changed
end channel

import "regions/station"
import "regions/village"
import "regions/shore"
import "regions/lagoon"
import "people/sterling"
import "people/moana"
import "people/tomasi"
import "people/fetu"
import "people/neighbours"
import "verbs"
import "the-day"

create the announcer
  a person
  playable
  starts in the Studio

  You are in yesterday's shirt, and in good voice.

before the game starts
  change the player to the announcer
end before
