story
  title: The Hedge Witch's Examination
  id: e035-hedge-witch-exam
  story-version: 0.1.0
  ifid: 7E2C9A14-5B3D-4F68-A1C0-35D8E92B6F07
  states: blowing, becalmed
  use scoring
    rank "Nobody in Particular" at 0
    rank "Hopeful Candidate" at 20
    rank "Promising Candidate" at 45
    rank "Hedge Witch, Nearly" at 65
  on every turn while out-of-doors and one chance in 9
    play sound geese
  end on
  on every turn while blowing and in-the-weather and one chance in 4
    play sound wind-howl
  end on
  on every turn while in-the-weather and one chance in 8
    play sound curlew
  end on
  on every turn while the player is in the Wood and one chance in 6
    play sound drip
  end on
  on every turn while Sukey Marl is here and Sukey Marl's lingered is 0 and Sukey Marl is not asking
    phrase sukey-comes
  end on
  authors:
    The Chord Corpus
  description: Two failures behind me, one currant bun in hand, and nobody will say when the examination begins.
  prologue:
    I am Tansy Mugg, and I have failed the hedge witch's examination twice. The first year I failed it for setting fire to the invigilator. The second year I failed it for apologising to the wrong end of him.

    The letter this year says only: "Nether Thrumble. Three examiners. Bring a bun." The carter took my last sixpence, put me down in the mud, hiccuped, and drove off.

define image thrumble-map from "images/nether-thrumble.svg"

define sound pen-scratch
  heard: Somewhere, quite close, a pen scratches.
end sound

define sound fiddle
  heard: Behind the bar somebody saws at a fiddle. It is losing.
end sound

define sound geese
  heard: The geese go by in a gang, looking for trouble.
end sound

define condition out-of-doors: the player is in the Lane End or the player is in the Hollow Lane or the player is in the Green or the player is in the Churchyard

define condition in-the-weather: the player is in the Moor and not the player is in the Shepherd's Hut

define counter slips between 0 and 9

## Three strangers mind their manners, and mine. The rule is the same for all of them.

define trait mannerly
  states: slighted, greeted

  after the player talking
    play sound pen-scratch when it is slighted
    change it to greeted
  end after
end trait

## Whatever I offer is meant for somebody. Anybody else has no use for it, and Mr Thwaite takes offence.

define trait gift
  data
    meant: entity

  on the player giving
    refuse when its meant is not here and Mr Thwaite is not here: wants-keeping
  end on

  after the player giving while Mr Thwaite is here
    move it to the player
    first time
      raise slips by 1
    phrase thwaite-no-gifts
  end after
end trait

define phrases en-US
  wants-keeping:
    I think better of it. I have a feeling I know who that is for, and it is nobody here.
  thwaite-no-gifts:
    Mr Thwaite looks at it, and then at me, and pushes it back across the desk with the end of his ruler. "I shall write down that you offered," he says.

override message talking-no-response
  I have said my good morning. I could ask about something, or say goodbye and begin again.
end override

extend action talking
  grammar
    greet the target
    hello the target
    say hello to the target
    say good morning to the target
    curtsey to the target
    bow to the target

## The word that turns milk.

define condition word-unlearned: not Tansy knows the-word

define action clabbering
  grammar
    say clabber
    clabber
  refuse when word-unlearned: wrong-stress
  refuse when the pan of milk is not here: no-milk-here
  remove the pan of milk
  move the cheese here
  award turned
  play sound pen-scratch
  phrase milk-turns
  score turned worth 10

define phrases en-US
  wrong-stress:
    "Clabber," I say, and it comes out like a cough. There is a way of saying it, and nobody has shown me.
  no-milk-here:
    "Clabber," I say. In a larder somewhere, somebody's custard has a turn. There is no milk here for the word to work on.
  milk-turns:
    "Clabber," I say, leaning on the front of it the way Sukey does. The milk shudders, thinks of its grandmother, and sits up. It is a cheese.

create the Village
  a region

create Lane End
  a room
  north to the Green
  east to Hollow Lane
  south to the Crossroads
  in the Village

  The lane gives up here, at a milestone and a puddle. A bench stands against the wall. The village green is north, and a sunken lane goes east between banks. The road south runs to a crossroads.

create the milestone
  a thing, singular, scenery, readable
  in the Lane End

  NETHER THRUMBLE, it says, and under that, in newer letters, SORRY.

create the puddle
  a thing, singular, scenery
  in the Lane End

  It is where the carter put me down. There is a hole in it the shape of me.

create the bench
  a supporter, singular, scenery
  in the Lane End

  A plank on two stones, worn to the shape of somebody.

create the wall
  a thing, singular, scenery
  in the Lane End

  It holds up the bench, and the bench holds up the old woman.

create the seven shawls aka shawls, hat, boots
  a thing, plural of shawl, scenery
  in the Lane End

  Grey, brown, brown, grey, green, brown and one that might be a rug. The boots under them cost more than my apron.

create the beggar aka old woman, beggar woman, woman
  a person, mannerly, very stubborn, slightly generous
  pronouns she
  in the Lane End
  mood calm
  temperament duty over love
  carries the wooden spoon

  An old beggar woman in seven shawls and a hat like a dropped pie. Her boots are very good boots.

  after the player giving the bun
    move the wooden spoon to the player
    award shared-bun
    play sound pen-scratch
    phrase granny-eats
  end after

  score shared-bun worth 5
  score courtesy worth 5

define phrases en-US
  granny-eats:
    She eats the bun in two bites and looks for the currants in her shawls. "I'd nothing to give you for it," she says. "Say so if you mind." I say I don't. "Hm. Then have this." It is a wooden spoon, black with use. "Good for stirring folk up," she says.

create the wooden spoon aka spoon
  a thing, singular, gift with meant the Mr Thwaite

  A long spoon of bog oak. The bowl is worn flat on one side, by one person, over a great many years.

create the bun aka currant bun
  a thing, singular, edible, gift with meant the beggar

  A currant bun from my mother's shop. It has travelled in my pocket and shows it.

  on the player eating
    refuse bun-not-mine
  end on

define phrases en-US
  bun-not-mine:
    The letter said to bring a bun. It did not say to bring crumbs.
  granny-first:
    "Good morning to you," I say. The old woman looks behind her to see who I mean. "Well," she says. "It speaks. You've not a bite to eat about you, I suppose?"
  granny-again:
    "You again," says the old woman. "I've not moved. It's called sitting."
  granny-warm:
    "Sit down if you're stopping," says the old woman, and moves one shawl along to make room.
  granny-nags:
    "You've said that," says the old woman.
  granny-on-exam:
    "Examination, is it?" The old woman scratches under her hat. "I wouldn't know. Nobody tells a beggar anything. It's a wonder what they say in front of one, though."
  granny-on-strangers:
    "There's folk will bid good morning to a lord and step over the rest of us. Beggar, bird and bush, my mother used to say. Mind, there's some it doesn't do to be civil to, neither. You can smell it on them. Like a clean cellar."
  granny-on-granny:
    "Granny Ashlock? Out," says the old woman. "She's generally out when there's an examination on."
  granny-on-bun:
    "I'm not asking," she says, looking at my pocket. "I'm only mentioning."

define greetings for the beggar
  first time:
    phrase granny-first
    award courtesy
  on return:
    award courtesy
    phrase granny-warm when the beggar has the bun
    phrase granny-again when not the beggar has the bun
  asked again:
    phrase granny-nags
end greetings

define topics for the beggar
  about "the exam", "the examination": phrase granny-on-exam
  about "strangers", "manners", "the gentleman": phrase granny-on-strangers
  about "granny", "granny ashlock", "the examiners": phrase granny-on-granny
  about the bun: phrase granny-on-bun
end topics

create the Green
  a room
  north to the Churchyard
  east to the Inn
  west to the Schoolroom
  northeast to the Dairy
  northwest to the Smithy
  in the Village

  A lopsided green with a notice board in the exact middle of it. The inn is east and the schoolroom west. The churchyard gate is north, with the dairy to the northeast and the smithy to the northwest. The lane goes south.

  phrase detail while the drains notice is in the Green:
    There is one notice on the board.

create the Inn aka taproom
  a room
  in the Village
  room name:
    The Goat and Bucket

  A low taproom with a settle, a fire and a smell of wet dog. There is no dog.

  on every turn while one chance in 5
    play sound fiddle
  end on

create the fire
  a thing, singular, scenery
  in the Inn

  It smokes, and it smells of the wet dog that is not here.

create the settle
  a supporter, singular, scenery
  in the Inn

  High-backed oak, polished by the trousers of centuries.

create Nobbin aka carter
  a person, proper
  pronouns he
  in the Inn
  states: hiccuping, cured
  mood resigned

  The carter who put me down in the puddle, a big man in a leather waistcoat.

  phrase detail while Nobbin is hiccuping:
    Every so often he jumps.

  after the player giving the bottle of cure
    remove the bottle of cure
    change Nobbin to cured
    change the cart to shifted
    move Nobbin to the Moor Gate
    award cured-nobbin
    play sound pen-scratch
    phrase nobbin-drinks
  end after

  score cured-nobbin worth 10

define manner for Nobbin
  when Nobbin is hiccuping:
    beat "HIC. The settle moves an inch."
    beat "HIC. He holds his breath, goes red, and lets it go."
    beat "HIC. Beer slops over his thumb."
end manner

define phrases en-US
  nobbin-first:
    "Nine days," says the carter. "Nine days I've had them. I can't drive. The horse thinks I'm telling it things. The cart's stood across the tor road since Tuesday, and there it stops till I'm mended."
  nobbin-again:
    "Still got them," says the carter.
  nobbin-well:
    "Listen," says the carter, and we listen, and there is nothing to hear. He wipes his eyes.
  nobbin-on-cure:
    "Sulkwort, vainglory and grudgeroot. That's the cure, that's always been the cure. Trouble is, them three can't abide each other. It wants somebody to stand over them."
  nobbin-on-manners:
    "Beggar, bird and bush," says the carter. "That's who you say good morning to, round here. You don't go saying it to every fine coat you meet at a crossroads."
  nobbin-on-exam:
    "Oh, is it on already?" says the carter, and then he looks as if he wishes he had not.
  nobbin-drinks:
    Nobbin shuts his eyes and swallows. We wait. The fire waits. Nothing happens, and it goes on not happening, and a slow smile spreads over him. "I'll shift that cart," he says, and goes out like a man on his way to a wedding.

define greetings for Nobbin
  first time:
    phrase nobbin-first
  on return:
    phrase nobbin-again when Nobbin is hiccuping
    phrase nobbin-well when Nobbin is cured
end greetings

define topics for Nobbin
  about "the cure", "hiccups", "herbs": phrase nobbin-on-cure
  about "manners", "strangers", "beggar, bird and bush": phrase nobbin-on-manners
  about "the exam", "the examination": phrase nobbin-on-exam
end topics

create the bottle of cure aka cure
  a thing, singular of bottles of cure, gift with meant the Nobbin

  A green bottle of something brown. It hums to itself in three parts.

create the Schoolroom
  a room
  in the Village

  Rows of very small benches, a cold stove, and a desk on a platform so that whoever sits there can look down on whoever does not. The green is east.

create the small benches aka benches
  a thing, plural of small bench, scenery
  in the Schoolroom

  I sat on one just like them once. My knees remember.

create the stove
  a thing, singular, scenery
  in the Schoolroom

  Cold. Warmth would only encourage people.

create the desk
  a supporter, singular, scenery
  in the Schoolroom

  Everything on it is square to the edges.

create the ledger
  a thing, singular, scenery
  in the Schoolroom

  Columns, ruled in red. There is a name at the top of the page, and he has his sleeve on it.

create Mr Thwaite aka thwaite, schoolmaster
  a person, proper, honest, very stubborn
  pronouns he
  in the Schoolroom
  mood calm
  never lies
  temperament duty over desire

  A narrow man with a ledger, a ruler, and a pen behind each ear. He looks at me as if I were a sum.

  after the player giving the examination paper
    award handed-in
    play sound pen-scratch
    phrase thwaite-clean when slips is less than 1
    phrase thwaite-blot when slips is 1
    phrase thwaite-blots when slips is more than 1
    win passed-clean when slips is less than 1
    win passed-with-a-blot when slips is 1
    win passed-by-a-whisker when slips is more than 1
  end after

  score handed-in worth 5

define phrases en-US
  thwaite-clean:
    Mr Thwaite adds up the column, and then adds it up again from the bottom. "There is not a blot on it," he says. He sounds as if he had found a sixpence in a boot.
  thwaite-blot:
    Mr Thwaite adds up the column. "One blot," he says. "I have seen worse. I have seen yours."
  thwaite-blots:
    Mr Thwaite adds up the column and breathes in through his nose. "Blots," he says. "But a pass is a line, Miss Mugg, and you are standing on the right side of it, on one leg."
  passed-clean:
    The door bangs, and in come the beggar in her seven shawls, and a smell of hawthorn, and Sukey, laughing. "Granny Ashlock," says the beggar, and shakes my hand. "That's three of us. Me, him and the hedge. Pass, and with honours. You'll want a hat." The hat fits.
  passed-with-a-blot:
    The door opens, and in come the beggar and a smell of hawthorn. "Granny Ashlock," says the beggar, not at all sorry. "That's three of us. Me, him and the hedge. It's a pass. Nobody ever got a hat for being perfect." She gives me hers.
  passed-by-a-whisker:
    The door opens a crack. "Granny Ashlock," says the beggar round the edge of it. "That's three of us. Me, him and the hedge. We've had words about you. It's a pass." A hat comes through the gap. It is a small one, but it is a hat.

define manner for Mr Thwaite
  when Mr Thwaite is calm:
    beat "He rules a line."
    beat "He blots something."
end manner

define phrases en-US
  thwaite-first:
    "Miss Mugg," says Mr Thwaite. "You are not late. I say so because you will wonder."
  thwaite-again:
    "Miss Mugg," says Mr Thwaite, exactly as before.
  thwaite-on-exam:
    "Has it begun?" I ask. "That," says Mr Thwaite, "is a question a candidate might ask." It is true, and it is no use at all.
  thwaite-on-paper:
    "The examination paper has been posted in public since Lady Day," says Mr Thwaite, "in the exact middle of the village. No candidate has ever read past the second paragraph. I regard that as an observation, not a hint."
  thwaite-on-marks:
    "I do not discuss marks. I make them."

define greetings for Mr Thwaite
  first time:
    phrase thwaite-first
  on return:
    phrase thwaite-again
end greetings

define topics for Mr Thwaite
  about "the exam", "the examination": phrase thwaite-on-exam
  about "the paper", "the exam paper", "the examination paper": phrase thwaite-on-paper
  about "marks", "the ledger", "gifts": phrase thwaite-on-marks
end topics

create the Dairy
  a room
  in the Village

  Whitewash, slate and a clean cold smell. A slab runs the length of the wall. The green is southwest.

create the slab
  a supporter, singular, scenery
  in the Dairy

  Slate, scrubbed grey.

create the pan of milk aka milk, pan
  a thing, singular of pans of milk, drinkable
  on the slab

  A wide pan of this morning's milk, minding its own business.

  on the player drinking
    refuse milk-not-mine
  end on

define phrases en-US
  milk-not-mine:
    I have been failed for less than drinking the materials.

create the cheese
  a thing, singular, edible, gift with meant the badger

  A small, round, surprised-looking cheese.

  on the player eating
    refuse cheese-not-mine
  end on

define phrases en-US
  cheese-not-mine:
    I made it. I would like to look at it a while longer.

create the Smithy
  a room
  in the Village

  The forge is cold and the smith is at a wedding. Old iron hangs from every beam. The green is southeast.

create the old iron aka beams, beam
  a thing, singular of old irons, scenery
  in the Smithy

  Hinges, hooks, gate latches, and one thing that must have been for a very large dog.

create the forge
  a thing, singular, scenery
  in the Smithy

  Clinker and a dead spider.

create the horseshoe aka iron
  a thing, singular, gift with meant the gentleman
  in the Smithy

  Cold iron, seven holes. There are some who can't be doing with it.

create the Churchyard
  a room
  north to the Moor Gate
  in the Village

  The dead of Nether Thrumble lie in rows with their feet to the east, except for one who lies the other way and has a stone to himself. The moor begins north of the wall. The green is south.

create the notice board aka board
  a thing, singular, scenery
  in the Green

  Oak, with a small roof of its own.

  phrase detail while the drains notice is in the Green:
    One notice is pinned to it, dead centre, by all four corners.

  on the player reading
    phrase board-points when the drains notice is in the Green
    phrase board-bare when the drains notice is not in the Green
  end on

create the drains notice aka notice, drains, paper
  a thing, singular, scenery, readable
  in the Green

  A sheet of close brown handwriting, headed DRAINS. It has been here a long while, in plain sight.

  phrase detail while blowing:
    The wind has got under it, and it flaps like a caught hen.

  on the player reading
    refuse when blowing: notice-flaps
    first time
      phrase drains-one
    second time
      phrase drains-two
    third time
      remove the drains notice
      move the examination paper to the Green
      award found-paper
      play sound pen-scratch
      phrase drains-three
  end on

  on the player taking
    refuse notice-dull
  end on

  score found-paper worth 10

define phrases en-US
  board-bare:
    Four pinholes, and a square of clean oak where the drains used to be.
  board-points:
    There is only the one notice, and it is about drains.
  notice-flaps:
    "DRAINS," I read, and then the wind snatches the rest of it up and down and sideways. It has been blowing off the tor since before I was born. I shall never get past the first line while it does.
  notice-dull:
    I have no wish to own a notice about drains.
  drains-one:
    "DRAINS. Whereas the parish drain is a drain, and whereas it drains..." My eyes slide off it like boots off a wet step. I got as far as the second paragraph.
  drains-two:
    I hold my eyelids up and start again. The third paragraph concerns the history of the grating. The fourth concerns the opinions of the grating. There is some very small writing underneath.
  drains-three:
    I put my nose on the paper. Below the grating, in letters the size of ants, it says: "If you are still reading, this is the examination paper. The examination began when you got down off the cart." I have to sit on the grass for a moment. Then I see that the pins have let go of it, and it is mine to take.

create the examination paper aka exam paper, paper
  a thing, singular, readable

  One sheet of close brown handwriting, headed DRAINS, with the questions in letters the size of ants at the bottom.

  on the player reading
    phrase the-questions
  end on

  on the player giving
    refuse when Mr Thwaite is not here: paper-waits
  end on

define phrases en-US
  the-questions:
    1. Share what you have.{br}2. Say good morning to a beggar, a bird and a bush, and not to everybody.{br}3. Turn milk.{br}4. Mend the carter.{br}5. Ask the wind in.{br}6. Find this paper. Hand it to Mr Thwaite.
  paper-waits:
    It says to hand it to Mr Thwaite. I am going to follow one instruction in my life.

create the graves aka rows, dead
  a thing, plural of grave, scenery
  in the Churchyard

  Sprotts, Marls and Ashlocks, in alternate rows, not speaking.

create the odd gravestone aka stone, gravestone
  a thing, singular, scenery, readable
  in the Churchyard

  HERE LIES ABEL SPROTT. HE KNEW BEST.

create Hollow Lane
  a room
  east to Ashlock's Garden
  south to the Alder Carr
  in the Village

  The lane runs in a groove deeper than I am tall. Along the north bank stands a hedge so old and so thick that it seems to lean in. The garden gate is east, and a path drops south into the wood. Lane End is west.

create the bank aka banks, thorns
  a thing, singular, scenery
  in the Hollow Lane

  Roots, moss and old birds' nests, with the hedge on top.

create Bram aka hedge, bush
  a person, proper, mannerly, curious, very loyal
  pronouns he
  in the Hollow Lane
  mood nervous
  feels neutral Tansy
  score courtesy worth 5
  knows the-winds-name, witnessed, certain

  Hawthorn, holly, and a hundred years of listening. If I look at it sideways it has something like a face, and the face looks shy.

  on the player telling
    refuse when Bram is slighted: bram-rustles
    change feeling toward Tansy to trusts
    phrase bram-gossip
  end on

define phrases en-US
  bram-first:
    "Good morning," I tell the hedge. Every leaf in it stands up. "...morning," says the hedge, very low, in a voice like somebody turning over in bed. "Nobody's said that since the old king. I'm Bram."
  bram-again:
    "Morning," says Bram, quicker this time.
  bram-gossip:
    I lean on the bank and tell him all I know about it, and a good deal I don't. The hedge creaks with joy. "Never!" says Bram. "Go on! They never!" When I have run dry he says, "You're good to tell me. You can ask me things, if you like. I know about the wind."
  bram-rustles:
    The hedge goes stiff, the way anybody would if a stranger started in without a good morning.
  bram-too-shy:
    "The wind?" The hedge pulls its leaves in. "I couldn't. I don't know you well enough. If we'd had a bit of a gossip, like..."
  bram-tale-one:
    "They call it the Nag," says Bram. "Up on the tor. It never lets up, because nobody ever asks it in." A leaf turns over. "Shall I go on?"
  bram-tale-two:
    "It was somebody's daughter once. It blew a hat off a bishop and was too proud to say sorry, and it's been out of doors ever since. It had a name, though. Its mother used to call it in at night." He stops. "Shall I tell you?"
  bram-tale-three:
    "Dorcas," says Bram, so softly that I have to put my ear among the thorns. "That's the true name of the wind. Dorcas. You'd have to go up on the tor and say it where she could hear."
  bram-parts:
    "It'll keep," says the hedge. "I've kept it this long."
  bram-name-again:
    "Dorcas," whispers the hedge. "Up on the tor, mind. She'll not hear you from down here."
  bram-on-exam:
    "I hear a lot of candidates go by," says Bram. "They all say, when does it start? And I think, well, I'm not going to be the one to say."

define greetings for Bram
  first time:
    phrase bram-first
    award courtesy
    change feeling toward Tansy to likes
  on return:
    award courtesy
    phrase bram-again
end greetings

define topics for Bram
  about "the exam", "the examination": phrase bram-on-exam
  about "the wind", "the nag", "the tor":
    refuse when Bram is slighted: bram-rustles
    phrase bram-name-again when the-winds-tale is concluded
    phrase bram-too-shy when not the-winds-tale is concluded
  about "dorcas", "the name": phrase bram-name-again when the-winds-tale is concluded
end topics

define conversation the-winds-tale for Bram
  about "the wind", "the nag", "the tor"
  beat, when Bram feels trusts Tansy:
    phrase bram-tale-one
  beat:
    phrase bram-tale-two
  on parting:
    phrase bram-parts
  conclusion:
    make Tansy know the-winds-name, told, certain
    phrase bram-tale-three
end conversation

create Ashlock's Garden
  a room
  in to Ashlock's Kitchen
  in the Village

  Leeks in rows and everything else as it pleases. The cottage door stands open, and the kitchen is inside. The gate is west.

create the garden gate aka gate
  a thing, singular, scenery
  in the Ashlock's Garden

  It opens before I touch it. I say thank you, to be on the safe side.

create the leeks
  a thing, plural, scenery
  in the Ashlock's Garden

  They stand to attention. I feel inspected.

create Ashlock's Kitchen
  a room
  in the Village

  A brick floor, a dresser of blue plates, and a black pot hanging over a low fire. Seven hooks by the door have seven shawls' worth of nothing on them. The garden is out through the door.

create the low fire aka fire
  a thing, singular, scenery
  in the Ashlock's Kitchen

  Peat, and in no hurry.

create the blue plates aka plates, dresser
  a thing, plural of plate, scenery
  in the Ashlock's Kitchen

  Willow pattern, except that the willows are watching the bridge.

create the seven hooks aka hooks
  a thing, plural of hook, scenery
  in the Ashlock's Kitchen

  Seven hooks, and somebody I met this morning was wearing seven shawls. I expect it is nothing.

## The pot. Each state is what the herbs in it are doing to each other.

define condition stewing-herb: it is a quarrelsome and it is in the pot

define trait quarrelsome
  on the player taking
    refuse when it is in the pot: herb-holds-on
  end on

  after the player examining
    phrase grumble
  end after
end trait

define action stirring
  grammar
    stir the target
    stir the target with [the] spoon
  the target must be reachable
  the player must have the wooden spoon: need-a-spoon
  otherwise refuse cannot-stir

define trait stirrable
  on the player stirring
    select on the pot's state
      when empty
        phrase stir-water
      when sulking
        phrase stir-sulkwort
      when crowded
        change the pot to coaxed
        phrase stir-vainglory
      when coaxed
        phrase stir-again
      when full
        each stewing-herb
          remove the match
        end each
        change the pot to settled
        award brewed
        play sound pen-scratch
        phrase stir-settles
      when settled
        phrase stir-done
    end select
  end on

  score brewed worth 10
end trait

create the pot aka black pot, cauldron, brew
  a container, singular, scenery, stirrable
  in the Ashlock's Kitchen
  states, reversible: empty, sulking, crowded, coaxed, full, settled, boiling-over

  A black iron pot with a belly on it, and water just off the simmer.

  phrase detail while the pot is sulking:
    The sulkwort lies along the bottom with its back to me.
  phrase detail while the pot is crowded:
    The vainglory floats with its petals out, waiting to be noticed.
  phrase detail while the pot is coaxed:
    The sulkwort and the vainglory go round together, not speaking.
  phrase detail while the pot is full:
    All three are in, and the water is shaking.
  phrase detail while the pot is settled:
    It is brown and calm. It wants a bottle.

  after the player inserting the sulkwort
    change the pot to boiling-over when the pot is not empty
    change the pot to sulking when the pot is empty
    phrase sulkwort-sinks when the pot is sulking
  end after

  after the player inserting the vainglory
    change the pot to boiling-over when the pot is not sulking
    change the pot to crowded when the pot is sulking
    phrase vainglory-floats when the pot is crowded
  end after

  after the player inserting the grudgeroot
    change the pot to boiling-over when the pot is not coaxed
    change the pot to full when the pot is coaxed
    phrase grudgeroot-sinks when the pot is full
  end after

  on every turn while the pot is boiling-over
    each stewing-herb
      move the match to Ashlock's Kitchen
    end each
    change the pot to empty
    phrase pot-boils-over
  end on

define phrases en-US
  grumble:
    It does not care for company.
  herb-holds-on:
    It takes hold of the side of the pot and will not be fished out.
  need-a-spoon:
    I have nothing to stir with but my hand, and I am fond of my hand.
  cannot-stir:
    I give it a stir with the spoon. It was not that sort of thing.
  stir-water:
    I stir hot water. It goes round.
  stir-sulkwort:
    I stir. The sulkwort goes round with its back to me the whole way.
  stir-vainglory:
    I stir, and I say what lovely petals, and I mean it. The vainglory blushes and lets the sulkwort have some of the pot.
  stir-again:
    Round they go. They are as friendly as they are going to be. They only want somebody they can both be angry with.
  stir-settles:
    I stir. The other two look at the grudgeroot, and then at each other, and find that they have something in common at last. The pot gives one long sigh and goes brown. That is a cure if ever I smelled one. All it wants is a bottle.
  stir-done:
    It is done. I would only be interfering.
  sulkwort-sinks:
    The sulkwort looks round, sees that there is nobody else in there, and gets in.
  vainglory-floats:
    The vainglory lies back on the water and waits to be made a fuss of.
  grudgeroot-sinks:
    The grudgeroot goes down like a brick. The water begins to shake. Somebody had better stir.
  pot-boils-over:
    There is a scuffle in the pot, and then a sort of shriek, and everything that was in it is out on the floor, dripping and not speaking. No harm done. They want putting in some other way.

define action filling
  grammar
    fill the target
    fill the target from [the] pot
    fill the target with [the] cure
  the target must be reachable
  otherwise refuse cannot-fill

define trait fillable
  on the player filling
    refuse when the pot is not here: nothing-to-fill-from
    the pot must be settled: not-worth-bottling
    remove it
    move the bottle of cure to the player
    phrase bottled
  end on
end trait

create the empty bottle aka bottle
  a thing, singular, fillable, gift with meant the Mr Thwaite
  in the Mill

  A green glass bottle with a cork on a string.

define phrases en-US
  cannot-fill:
    That is not for filling.
  nothing-to-fill-from:
    There is nothing here worth keeping in a bottle.
  not-worth-bottling:
    It is not a cure yet. It is a soup with opinions.
  bottled:
    I dip the bottle, and the brown stuff climbs in by itself, humming. I put the cork in before it can change its mind.

## The moor.

define sound curlew
  heard: Out on the moss a curlew goes up like a kettle.
end sound

define sound wind-howl
  heard: The wind comes down off the tor and shoves me between the shoulders.
end sound

create the Moor
  a region

create the wind aka nag, breeze
  a thing, singular, scenery
  in the Moor
  states: restless, insulted

  I can only see what it does to other things.

  phrase detail while blowing:
    It is doing it to everything.
  phrase detail while becalmed:
    Just now it is hardly doing anything. It lifts one hair off my forehead and puts it back.

create the Moor Gate
  a room
  west to the Shepherd's Hut
  north to the Cotton Grass
  east to the Tor Road
  east is blocked while the cart is standing: cart-in-the-way
  in the Moor

  A gate with no fence on either side. The moor goes north for ever, a hut squats to the west, and a stony road sets off east for the tor. The churchyard is south.

create the lonely gate aka gate
  a thing, singular, scenery
  in the Moor Gate

  Shut, latched, and guarding nothing. I go round it, and then I feel rude.

create the cart
  a thing, singular, scenery
  in the Moor Gate
  states: standing, shifted

  A two-wheeled cart with one mended shaft, and a horse who has opinions.

  phrase detail while the cart is standing:
    It stands square across the tor road with its wheels in the ditch.
  phrase detail while the cart is shifted:
    It is backed on to the verge, and the horse is eating somebody's scarf.

  phrase present while the cart is standing:
    A cart is stuck fast across the tor road.

define phrases en-US
  cart-in-the-way:
    The carter's cart fills the road from bank to bank, and the horse leans on me when I try to squeeze by. The carter would have to shift it, and he is not fit to.

create the Shepherd's Hut
  a room
  in the Moor

  A turf roof, a tin mug, and a view of sheep from every crack. The gate is east.

create the sheep
  a thing, singular of sheep, scenery
  in the Shepherd's Hut

  They look in at me through every crack, one eye to each.

create the tin mug aka mug
  a thing, singular, gift with meant the Mr Thwaite
  in the Shepherd's Hut

  It has held tea for so long that it is mostly tea.

create the book of manners aka book, almanac
  a thing, singular of books of manners, readable, gift with meant the Mr Thwaite
  in the Shepherd's Hut

  "Moorland Manners, for Persons Passing Through." It falls open at a page about good mornings. I could look things up in it.

  on the player reading
    phrase manners-first-page
  end on

define topics for the book of manners
  about "beggar", "beggars": phrase manners-beggar
  about "bird", "birds", "magpie": phrase manners-bird
  about "bush", "hedge", "hedges": phrase manners-bush
  about "crossroads", "gentleman", "gentlemen": phrase manners-gentleman
end topics

define phrases en-US
  manners-first-page:
    "Bid good morning to beggar, bird and bush, or curtsey if your mouth is full. See under each. See also: crossroads."
  manners-beggar:
    "A beggar. Say good morning, and share what is in your pocket. You never know whose boots those are."
  manners-bird:
    "A lone magpie. Say good morning at once. Never snatch."
  manners-bush:
    "A hedge. Say good morning, and then tell it the news. It cannot get about."
  manners-gentleman:
    "At a crossroads. If he is handsome and his shoes are clean, say nothing at all. Show him iron."

create the Cotton Grass
  a room
  west to the Magpie Thorn
  north to the Nine Aunts
  east to the Peat Cuttings
  in the Moor

  White tufts all the way to the sky, every one of them pointing away from the tor. A thorn tree stands west, a ring of stones north, and the ground is cut black to the east. The gate is south.

create the white tufts aka tufts
  a thing, plural of tuft, scenery
  in the Cotton Grass

  Each one is a small wet sheep's worth of fluff.

create the Magpie Thorn
  a room
  in the Moor

  One bent thorn, all its branches on the side away from the wind. The cotton grass is east.

create the thorn tree aka thorn, tree
  a thing, singular, scenery
  in the Magpie Thorn

  Rags, bottle tops and half a spectacle are tucked into the forks. Somebody collects.

create the magpie aka bird
  a person, mannerly, vain
  pronouns it
  in the Magpie Thorn
  mood suspicious
  carries the vainglory
  score courtesy worth 5

  One magpie, on its own, in its good clothes.

  phrase detail while the magpie has the vainglory:
    There is a purple flower in its beak.

define greetings for the magpie
  first time:
    move the vainglory to the Magpie Thorn
    award courtesy
    phrase magpie-first
  on return:
    phrase magpie-first when the magpie has the vainglory
    phrase magpie-again when not the magpie has the vainglory
    move the vainglory to the Magpie Thorn when the magpie has the vainglory
    award courtesy
end greetings

define phrases en-US
  magpie-first:
    "Good morning," I say, "and how's your wife?" The magpie is so pleased that it opens its beak to answer, and the purple flower drops into the grass.
  magpie-again:
    The magpie bobs, one witch to another.
  magpie-laughs:
    I make a grab for the flower. The magpie hops up one branch and laughs like a rattle. It thinks I was very badly brought up.

create the vainglory aka purple flower, flower
  a thing, singular of vainglories, quarrelsome, gift with meant the Mr Thwaite

  A tall purple flower that has got itself a good light to stand in.

  on the player taking
    refuse when the magpie has the vainglory: magpie-laughs
  end on

  phrase grumble:
    It lets me know that it does not share. If it has to go in with others, it will want somebody to stir it in directly and tell it that it is lovely.

create the Nine Aunts
  a room
  in the Moor

  Nine tall stones in a ring, leaning together as if I had just walked in on something. The cotton grass is south.

create the nine stones aka stones, aunts, stone
  a person, plural, scenery
  in the Nine Aunts
  mood calm

  Broad, grey and disapproving. One of them is humming.

define greetings for the nine stones
  first time: phrase aunts-hum
  on return: phrase aunts-hum
end greetings

define phrases en-US
  aunts-hum:
    I curtsey to all nine, one after another, until my knees click. The hum picks up a second part, and then a third, and they are in tune. Nothing else comes of it. It was still worth doing.

create the Peat Cuttings
  a room
  in the Moor

  Black trenches full of brown water, and neat black bricks of peat set out to dry. The cotton grass is west.

create the peat aka bricks, trenches
  a thing, singular of peats, scenery
  in the Peat Cuttings

  Older than the village, and it burns better.

create the sulkwort
  a thing, singular, quarrelsome, gift with meant the Mr Thwaite
  in the Peat Cuttings

  A low grey herb. All its leaves face the other way.

  phrase grumble:
    It would sooner be by itself. If it has to go in a pot it will go in first, before anybody else gets comfortable, or not at all.

create the Tor Road
  a room
  up to the High Tor
  in the Moor

  The road gives up being a road and becomes a stream with stones in it. The tor goes up from here. The gate is west.

create the High Tor
  a room
  in the Moor

  phrase detail while blowing:
    The wind is all there is up here. It takes the words out of my mouth and does not bring them back.
  phrase detail while becalmed:
    It is so quiet that I can hear the village, and, very small, somebody sawing at a fiddle.

  A heap of flat rocks at the top of everything. The road is down.

create the flat rocks aka rocks, heap
  a thing, plural of flat rock, scenery
  in the High Tor

  They have been polished by one person leaning on them for a very long time.

## The wind stops for her name, once I have been told it.

define condition name-unlearned: not Tansy knows the-winds-name

define action calling
  grammar
    call [the] wind dorcas
    say dorcas
    call dorcas
    dorcas
  refuse when becalmed: wind-already-in
  refuse when name-unlearned: only-guessing
  refuse when off-the-tor: too-far-down
  change the story to becalmed
  award named-wind
  play sound pen-scratch
  phrase wind-stops
  score named-wind worth 10

define condition off-the-tor: not the player is in the High Tor

define action miscalling
  grammar
    call [the] wind nag
    call [the] wind [the] nag
    say nag
  refuse when becalmed: wind-already-in
  refuse when off-the-tor: too-far-down
  raise slips by 1 when the wind is restless
  change the wind to insulted
  phrase wind-worse

define phrases en-US
  wind-already-in:
    She has come in. It would be rude to go on shouting.
  only-guessing:
    "Dorcas!" I say. I am only guessing, and it can tell.
  too-far-down:
    I say it, and the hill keeps it. The wind lives up on the tor.
  wind-worse:
    "Nag!" I shout. The wind goes round behind me and puts my apron over my head. It has been called that by better people.
  wind-stops:
    "Dorcas," I call, the way you would at a back door, when it is getting dark. "Dorcas, come in now." The wind stops. The whole moor stands up straight. Something goes once round my ankles like a cat, and then there is only air. Far down in the village something that has been flapping for years hangs still.

## The wood.

define sound drip
  heard: Something drips, thinks about it, and drips again.
end sound

create the Wood
  a region

create the Alder Carr
  a room
  east to the Black Pool
  south to the Badger Bank
  west to the Crossroads
  in the Wood

  Alders up to their knees in black water, with a path of roots between them. There is a pool to the east and a bank to the south. A track goes west, and the lane is north.

create the alders
  a thing, plural, scenery
  in the Alder Carr

  They bleed orange when they are cut, and they look as if they remember it.

create the Black Pool
  a room
  in the Wood

  A round pool with no wind on it and no bottom to it. The carr is west.

create the pool water aka water, pool, reflection
  a thing, singular of pool waters, scenery
  in the Black Pool

  A girl in an apron looks back at me. She looks as if she were being examined.

create the Badger Bank
  a room
  in the Wood

  A sandy bank full of front doors. The carr is north.

create the front doors aka doors, holes
  a thing, plural of front door, scenery
  in the Badger Bank

  Eleven of them, each with a doorstep of clean sand.

create the badger
  a person, very stubborn
  pronouns he
  in the Badger Bank
  mood content

  A broad old badger, sitting down. He has the look of a badger who is sitting on something on purpose.

  after the player giving the cheese
    remove the cheese
    move the badger offstage
    phrase badger-goes
  end after

define greetings for the badger
  first time: phrase badger-snores
  on return: phrase badger-snores
end greetings

define phrases en-US
  badger-snores:
    The badger looks at me until I feel I have finished. Then he sniffs my pockets, one after the other, for cheese.
  badger-sits:
    The root is under the badger. I pull the end that sticks out, and the badger settles himself a little more heavily.
  badger-goes:
    The badger takes the cheese in his mouth like a man with an important letter and goes indoors. Where he was sitting there is a thick brown root.

create the grudgeroot aka root
  a thing, singular, quarrelsome, gift with meant the Mr Thwaite
  in the Badger Bank

  A root like a clenched fist.

  on the player taking
    refuse when the badger is here: badger-sits
  end on

  phrase grumble:
    It remembers every wrong ever done to it. It will only go in last, when the others have been stirred and settled, so that it can say it was left till last.

create the Crossroads
  a room
  south to the Mill
  in the Wood

  Four ways meet, and the signpost has had its arms taken off. Lane End is north, the carr east, and a ruined mill south.

create the signpost
  a thing, singular, scenery
  in the Crossroads

  A post. It is keeping its opinions to itself.

create the gentleman aka stranger, man
  a person, cunning, extremely vain
  pronouns he
  in the Crossroads
  mood cheerful

  A handsome gentleman, all in green, with very clean shoes. There has been nothing but mud here since Tuesday.

  states: watchful, delighted

  after the player showing the horseshoe
    move the gentleman offstage
    award saw-him-off
    play sound pen-scratch
    phrase gentleman-goes
  end after

  after the player giving the horseshoe
    move the horseshoe to the player
    move the gentleman offstage
    award saw-him-off
    play sound pen-scratch
    phrase gentleman-goes
  end after

  score saw-him-off worth 5

define greetings for the gentleman
  first time:
    phrase gentleman-delighted
    raise slips by 1
    change the gentleman to delighted
  on return:
    phrase gentleman-delighted when the gentleman is watchful
    phrase gentleman-again when the gentleman is delighted
    raise slips by 1 when the gentleman is watchful
    change the gentleman to delighted
end greetings

define topics for the gentleman
  about "the exam", "the examination": phrase gentleman-on-exam
end topics

define phrases en-US
  gentleman-delighted:
    "Good morning," I say, because I was brought up to. "Is it?" says the gentleman, and he smiles with a great many teeth. "Is it mine? How kind. I'll take it." He puts it in his waistcoat. The day is a little shorter than it was.
  gentleman-again:
    "Have you another?" says the gentleman.
  gentleman-on-exam:
    "I set one of my own," says the gentleman. "Nobody has ever complained of the result."
  gentleman-goes:
    I hold up the horseshoe. The gentleman looks at it, and all at once he is a long way off without having walked there, and then he is a green place in the trees.

create the Mill
  a room
  in the Wood

  Four walls and no sails. The wind had them, years back. The crossroads is north.

create the ruined walls aka walls
  a thing, plural of ruined wall, scenery
  in the Mill

  The stones are clean on the side the wind comes from.

create the millstone
  a thing, singular, scenery
  in the Mill

  Cracked across. Nobody has asked the wind to do anything useful since.

create Sukey Marl aka sukey, candidate
  a person, proper, very honest, vain
  pronouns she
  in the Ashlock's Garden
  states, reversible: prim, asking, friendly
  mood suspicious

  The other candidate. Her apron is ironed. Her plaits are level.

  counter lingered


  on every turn while Sukey Marl is not asking
    raise Sukey Marl's lingered by 1
  end on

  on every turn while Sukey Marl is not asking and Sukey Marl's lingered is at least 5
    set Sukey Marl's lingered to 0
    phrase sukey-goes when Sukey Marl is here
    select cycling
      move Sukey Marl to Hollow Lane
    or
      move Sukey Marl to the Green
    or
      move Sukey Marl to Hollow Lane
    or
      move Sukey Marl to Ashlock's Garden
    end select
  end on

define phrase sukey-goes, cycling
  Sukey looks at the sky, knows what time it is, and walks off.
or
  Sukey ties a bundle with one hand and is away down the path.
end phrase

define phrase sukey-comes, cycling
  Sukey comes along with a basket, naming plants under her breath.
or
  Sukey arrives, straightens something that was already straight, and nods to me.
end phrase

define phrases en-US
  sukey-first:
    "You're Tansy Mugg," says Sukey. "You set fire to him." She squares her basket. "Tell me something. Do I frighten you?"
  sukey-return-prim:
    "Well?" says Sukey. "I asked you a civil question. Do I frighten you?"
  sukey-return-friendly:
    "Tansy!" says Sukey. "How are you getting on? No, don't tell me, it wouldn't be fair."
  sukey-laughs:
    "Yes," I say. "Horribly." Sukey stares, and then she laughs until a plait comes down. "Everybody says no! Everybody says no and goes about looking sick. Oh, you're all right. Here, I'll show you one. For milk. It's 'clabber', and you lean on the front of it. You say it as if you were shutting a drawer."
  sukey-liar:
    "No," I say. "Liar," says Sukey, and all her buttons seem to do themselves up.
  sukey-on-word:
    "Clabber," says Sukey. "Lean on the front of it, and be near the milk."
  sukey-on-word-prim:
    "I'm sure you'll find your own way to manage milk," says Sukey.
  sukey-on-exam:
    "I've been behaving as if it had started ever since I was six," says Sukey.
  sukey-on-herbs:
    "Sulkwort first, because it won't go in after anybody. Then vainglory, and make a fuss of it with a spoon directly. Grudgeroot last, and stir again. It's only manners, really."

define exchange frightened for Sukey Marl, assertive
  answer "yes", "a bit", "you do":
    change Sukey Marl to friendly
    make Tansy know the-word, told, certain
    phrase sukey-laughs
  answer "no", "not at all":
    change Sukey Marl to prim
    phrase sukey-liar
end exchange

define greetings for Sukey Marl
  first time:
    phrase sukey-first
    change Sukey Marl to asking
    then asks frightened
  on return:
    phrase sukey-return-friendly when Sukey Marl is friendly
    phrase sukey-return-prim when Sukey Marl is not friendly
    change Sukey Marl to asking when Sukey Marl is not friendly
    then asks frightened
end greetings

define manner for Sukey Marl
  when Sukey Marl is friendly:
    beat "She pushes a loose plait out of her face."
    beat "She does up a button and forgets the next one."
end manner

define topics for Sukey Marl
  about "the exam", "the examination": phrase sukey-on-exam
  about "milk", "the word", "cheese":
    phrase sukey-on-word when Sukey Marl is friendly
    phrase sukey-on-word-prim when Sukey Marl is not friendly
  about "herbs", "the cure", "the pot": phrase sukey-on-herbs
end topics

create Tansy Mugg aka tansy
  a person, proper
  playable
  pronouns she
  starts in Lane End
  mood nervous
  carries the bun

  Boots, apron, hopeful expression. Twice failed.

before the game starts
  change the player to Tansy Mugg
  show image thrumble-map
end before
