# The gold standard for Solva's medals and badges

Read this before making or changing any medal or badge in Solva, festive or not.

## The standard is the five looks

Since 1 January 2027 every medal that is a *thing* (the Mythics, the holiday and Christmas ones, the Hidden ones, every lift's figures and the rebuilt Legendaries, 75 of them) is cut into flat faces as a gem is, lit from inside, and drawn in one of five looks. The owner's words: "I love them. Just build all of them", and then **"change the golden standard into this now, because these are the best."**

![All seventy-five](looks-standard.webp)

| | Look | What it is |
|---|---|---|
| 1 | Crystal in gold | Clear crystal in its own colours, real gold parts, a gold stand with beads |
| 2 | Every colour | One rainbow run through the whole thing, and round its stand |
| 3 | Black armour | Nearly black plates with hot light in the gaps between them |
| 4 | A galaxy inside | Deep violet glass with a turning galaxy and stars in it |
| 5 | Broken free | Crystal in its own colours that has burst up out of the stand, which stands in big shards round its feet |

- **Which look each has was drawn from a hat once** and is written down (`MX` in `lift/index.html`), so it is the same on every phone and never changes. Armour hides a face and a busy scene, so it was only drawn for what is plain and solid. Twelve were given another look by hand after a second pair of eyes went over them, because the one drawn hid what they were: an elephant and a polar bear with no face, a red and white Santa hat in black wire. Ask that of any new one.
- **Each has a move of its own. None of them only jumps.** In their words: "also their own animation. Like, I don't want it to just jump in the air like all the other ones." The thing does what it does (the dragon breathes fire, the lifter does a rep, the calendar loses its pages) and its look answers as well: a glint runs over the crystal, the colours run, the plates part, the galaxy turns, the shards fly out and come back. The frog and the Santa hat only hopped, and were given something to do.
- **Not won, it is grey all over**: fire, a candle and lightning too.
- **The one of ones are never touched**: The Eye, Owner and the koi, not even in a mock-up. The Eye inside Giant Slayer is the old one too, with everything round it new.
- **The crystals keep their own look** (below): a crystal's colour is its rarity.
- **It stands on its stand.** A frog with its feet in the air was sent back: "make sure that they're actually connected to the stand". Whatever has feet, legs or a base touches it, at every moment nobody is tapping, and so does every loose piece (nuggets, a dumbbell, a target's foot). Only what has nothing to stand on may float ("if it's like a candy cane or ... those Christmas ones ... that's fine"): that is `MX_FLOAT`. Something that was sunk in its old stand says where its ground is in `MX_GND`. `node tools/medal-touch.js` measures all of them, piece by piece.
- **Words and numbers are drawn whole and lit**, or they can't be read: whatever is a word has `userData.word` on its shape (`K.word` does it by itself). **The 365 calendar is the one exception**, and the owner's choice: its letters are cut into the gem with the rest ("I prefer that").

A new medal is done when it can be put in this picture and nobody would pick it out as the newer or cheaper one. This is a standard for **quality**, not a theme: a summer medal should not have snow on it.

**How one is made.** Build the thing first, as the rest of this guide says: what it is, how it says it was won, its move. Then give it a row in `MX` with a number from 1 to 5. `mxLook` does the rest: it builds the thing, cuts every part, draws it in its look and puts it on that look's stand, with the whole line round it. So the stand, name plate and plaque of the old kits are not built at all (`A.mx`). If its move takes it out of the frame, add it to `MX_BACK`, which steps back while it happens.

What was first called the standard, in December 2026, was how these things were shaped ("those are some of the best medals I've ever seen"), and that still holds: it is the same models that are cut.

## The Dares

**Four are left** (2 January 2027). The owner sent back the picture of all fifteen: **"Remove all of them except sumo, the 6 superset clown one and the reaper and the army push up one"**. So Ground Shaker, Juggling Act, Dead Serious and Give Me Twenty stay, and the robot, king, witch, astronaut, Frankenstein's monster, pharaoh, ballerina, pirate, knight, parachutist and ninja are gone from the app whole. He did not say why. What follows is what was learned making them, and still holds for the four.

The Dares (1 January 2027) are characters in the same five looks: a robot doing the same set again, a witch stirring with a kettlebell, a pharaoh on a pyramid of sets. The owner's words: **"I love this one"**. Two sets before it were sent back, and that is the guide for the next:

- **No animals.** "I'm kind of sick of animals. Let's do something else."
- **Not just things.** A rocket, a treasure chest, a clock and a train were "No I don't like them". Somebody has to be doing the work.
- **Every one has its own colours.** "Like, why are we using the same colors?" So each has a colour scheme and a stand metal nobody else in its set has (`DMET`), and at most one or two are gold.
- **The goal can be done.** "Some of them are really unrealistic." One good workout, or two or three ordinary ones in a week, for somebody who trains three times a week.
- **The character does the lift the dare asks for**, and its tap is a few reps of it.
- **Nothing hangs between the legs**, and nothing glows below the belt.

## The Machines

Fifty-one gym machines (1 January 2027), after more people, tiny places, planets and weapons were drawn and not picked: "No more characters", "What about actual gym machines", "I want it in maybe the galaxy effect". The first six were Dares for a day, then: **"I want the machines to be under not theirs, but its own thing."** So they have a section of their own, over the Dares.

- **Won by using it.** Nothing to take on, no clock: so many reps, sets or exercises in one workout, minutes of cardio in a week, or a class. What is already in the log counts.
- **Its own colours, never a rarity's.** One colour runs through the medal, its glow, its pill and its words.
- **Six looks, for machines only:** the galaxy (4), hologram (11), northern lights (12), lava (13), deep sea (14), lines of light (15). Picked off ten; prism, oil, circuit, stained glass and opal were not. No two the same side by side.
- **It does its own exercise** when it is pressed: the stack rises, the cable pulls, the sled goes up. A cable that is never pulled (`K.pull`) lifts the whole thing off its stand.
- **Every piece is joined to another.** Seven came back with a pad or a bar in the air. `tools/medal-touch.js` finds them.
- **The shape before the effect.** Lava and lines of light hid the machine until its faces were shaded and its edges drawn.

To add one: a row in `MACH` (id of `mc` and letters only, name, the two halves of its line, one plain sentence, look, four colours, two words for the shelf, the number, the kind, what counts), its scene in `LG_SCENE` on `mcKit`, its pictures and glow. The test wins each one with a log made from its own row, and not with one less. The owner says yes to a picture of the batch first.

To add a Dare: a row in `DARES` (id of `dr` and letters only, name, the two halves of its line, one plain sentence, look, days), what counts in `DR_DO`, its scene in `LG_SCENE` built on `dpKit`, its metal in `DMET`. Then its pictures, a row in the Dare test in `tests/liftfit.js` with a log that wins it and one that just doesn't, and the owner's yes to a picture of the whole batch before any of it goes in.

## The Free Weights

Fifteen (2 January 2027), after the PR badge went out: **"I want you to keep building badges. Be creative"** and **"Don't ask me"**. So this set was chosen and built without a batch being shown first. Gym kit again, because that is what was liked: what you lift with nothing to guide it, where a machine is what guides it. A section of their own, under the Machines.

- **The same table and the same six looks as the machines.** A row of `MACH` whose twelfth thing is `'free'`. Its own colours, its own glow, no two of one look side by side.
- **It does its own lift with nobody there.** The rack is run heaviest first. The deadlift bar bends before its plates leave the floor and is dropped. The hammer curl comes down on an anvil and throws sparks. The goblet squat is a dumbbell stood on end, which is a cup. The plate is held out and turned like a wheel.
- **One new way to win: so many different weights on one lift** (`'w'`). Run the Rack is four weights on one dumbbell exercise in a workout. A drop set's weights count. Two lifts are never added together.
- **Room for the move.** Free weights travel further than they stand, and the picture is fitted to how one stands. Anything that leaves the frame gets a number in `MX_BACK` (the medal draws back while it moves). Look at it pressed, at three moments, before calling it done.
- **No slab under a single thing.** A rubber tile under a kettlebell glowed as loud as the kettlebell. A platform stays where it is part of the lift (the deadlift, the clean, the lane for lunges).
- **On the stand, in one piece.** `tools/medal-touch.js`: the dumbbell first stood a hair above its anvil.

| Medal | What it is | Won by |
| --- | --- | --- |
| Run the Rack | a rack of eight dumbbells | 4 weights on one dumbbell lift |
| In Full Swing | a kettlebell | 40 kettlebell swings |
| Crushing It | an EZ bar over a bench | 40 skull crushers |
| Dead Weight | a loaded bar, a platform, chalk | 20 deadlifts |
| Holy Grail | a dumbbell on end | 30 goblet squats |
| Walk the Line | two dumbbells on a strip of turf | 40 lunges |
| Side Effects | two dumbbells on a stand | 40 dumbbell lateral raises |
| Hammer Time | a dumbbell on an anvil | 40 hammer curls |
| Carry On | two farmer's handles | 4 sets of carries |
| Take the Wheel | one big plate | 30 plate raises or presses |
| On a Roll | a wrist roller | 40 wrist curls |
| Clean Sweep | a bar with bumper plates | 20 cleans or snatches |
| Raise the Bar | a rack of fixed barbells | 40 front raises or upright rows |
| Pressing Matters | a bench and two dumbbells | 40 dumbbell presses |
| Plot Twist | a ball on a mat | 40 Russian twists |

To add one: a row in `MACH` ending in `'free'` (id of `fw` and letters only), its scene in `LG_SCENE` on `fwKit`, its pictures and glow. The machines' test wins each one from its own row.

## Cardio & Classes

Fifteen more (2 January 2027), on the same words as the Free Weights ("keep building badges", "Be creative", "Don't ask me"), so again chosen and built without a batch shown first. What is done without a bar in your hand: a class, a swim, a walk outside, a week of minutes. A section of their own, under the Free Weights.

- **The same table again.** A row of `MACH` whose twelfth thing is `'card'`. Its own colours and glow, no two of one look side by side.
- **A class is minutes too.** What is won by a week of minutes (`'m'`), of sessions (`'n'`) or of kinds counts cardio and classes alike, each by its own key. So a Spin class is also 45 minutes on a bike.
- **One class can be one of several kinds** (`'a'` with a list: hot yoga or hot Pilates), **or one called that** (`'a'` with a pattern, read off the name of a class you named or of an exercise of your own). Climbing is the only one, since the app has no climbing to pick: "Mountain climbers", "Stair climbing", "Rope climbing" and "Boulder shoulders" do not win it, and cardio named that does not either.
- **One new way to win: so many different kinds in a week** (`'v'`). Shake It Up is three. The same kind twice is one.
- **The thing is the place or the kit, never a person.** A mat that rolls itself up. A thermometer that climbs over a mat giving off heat. A ring that is squeezed. A barre. A jump box turned onto each of its three heights. A mirror ball over a floor that lights a square at a time. A goal, and the ball goes in. A pool. A lamp post and footprints. A signpost and a cairn. A rope that turns. A shaker. A ring the light goes all the way round. A climbing wall.
- **What was drawn and dropped:** battle ropes (two tries, never read as ropes), a step with risers (a heap), a heater panel (read as a signpost), shoes (lumps).
- **Nothing floats at rest.** Heat that rises off the mat grows from it and sinks back, it never lifts off. The shaker's ball sits on the stand.

| Medal | What it is | Won by |
| --- | --- | --- |
| Go With the Flow | a yoga mat, a block, a bolster | 2 yoga classes in a week |
| Hot Stuff | a thermometer over a mat | 1 hot class, yoga or Pilates |
| Core Values | a Pilates ring and a ball | 2 Pilates classes in a week |
| Barre None | a barre and two small weights | 1 barre class |
| All Out | a jump box | 30 minutes of HIIT in a week |
| Floor Filler | a mirror ball over a lit floor | 1 dance class |
| Back of the Net | a goal and a ball | 60 minutes of sport in a week |
| Class Act | three rolled mats on a rack | 3 classes in a week |
| In at the Deep End | a pool with a ladder | 20 minutes of swimming in a week |
| Walk in the Park | a lamp post and footprints | 90 minutes of outdoor walks in a week |
| Take a Hike | a signpost and a cairn | 60 minutes of hiking in a week |
| Skip It | a rope between two posts | 10 minutes of jump rope in a week |
| Shake It Up | a shaker | 3 kinds of cardio or class in a week |
| Full Circle | a ring of light | 150 minutes of cardio and classes in a week |
| Get a Grip | a climbing wall | 1 class or own exercise named climbing or bouldering |

To add one: a row in `MACH` ending in `'card'` (id of `cc` and letters only), its scene in `LG_SCENE` on `fwKit`, its pictures and glow. The machines' test wins each one from its own row, a class as a class and cardio as cardio.

## Inside Jokes

The owner's own list (2 January 2027), in one section, in the machines' looks. Rows of `MACH` ending in `'joke'`; each has a rule of its own in `lfJokes`. Ask only for what the app really lets somebody log. Eyes are glass in the medal's own colour, there are no eyebrows, and a word is made of the medal's own light (`userData.face` in `mxLook`).

| Medal | Look | Won by |
| --- | --- | --- |
| Sweat Is Just Fat Crying | deep sea | Forty-five minutes of cardio or a class in one session. |
| I Regret Everything | northern lights | Squats and lunges in the same workout. |
| Gym Math | hologram | Three sets in one workout with a rep more than the same set last time. |
| Domino Effect | lava | Five workouts in a row with never more than two days off between them. |
| The Liar | deep sea | Use a streak freeze on a day you skipped. Owning up counts. |
| Gym Crush | lava | Five workouts in a row that start within the same hour. |
| Forgot My Headphones | hologram | Finish a workout and mark it as hard. |
| The Negotiation | deep sea | Finish a workout and mark it as weak or fatigued. |
| Parking Lot Regret | northern lights | Call a rest day, then train within the next two days. |
| Bench Press Philosopher | galaxy | A workout with a bench press in it that took three minutes or more for every set. |
| Beast Unlocked | lava | Set a new PR on any lift. |
| Flex Friday | northern lights | Train on a Friday four weeks in a row. |
| Gym Rat Royalty | lava | Fifty workouts in all. |
| Stairs Are Cancelled | lines of light | Train legs, then call a rest day the very next day. |
| International Chest Day | deep sea | Bench press on a Monday three weeks in a row. |
| Chicken Legs | northern lights | Train legs four weeks in a row, so this is not you. |
| Sun’s Out, Guns Out | lava | A workout of six sets or more that is only biceps and triceps. |
| Noodle Arms | galaxy | Three drop sets in one workout. |
| Are You Using This? | deep sea | Eight sets on one machine in one workout. |
| Ego Check | northern lights | Go lighter than last time on a lift and get more reps. |
| Copy and Paste | deep sea | Match last time exactly on a lift: every set, weight and rep. |
| No Plans Tonight | galaxy | Start a workout after 7pm on a Saturday. |
| Sunday Scaries | northern lights | Start a workout after 5pm on a Sunday. |
| Lunch Break | deep sea | Start a workout between 12 and 2 on a weekday. |
| Drive-Thru | northern lights | Finish a workout of six sets or more in under thirty minutes. |

The last twelve (2 January 2027) were put to the owner as a list, each with its joke and how it is won, and answered "Yes". All twelve were drawn with eyes first, and the owner asked "Why do they all have eyes": only a person has them now (and the one peeking over the covers), and a thing is funny by what it is and how it moves. A workout pasted in has a made up time (noon, three minutes a set), so nothing about the hour or the length is won by one.

## The PR badge

One medal (2 January 2027), asked for as "PR bases which should just say PR on it and then what it was on". Three sheets were shown. Of the second, eleven with the letters built of bars, on steps, on fire, crowned and winged: "I don't like them show better ones". Of the first clean redraw: "They're cleaner but even more cleaner I want them perfect". Of the third, 20 to 29: **"I like all of them 20-29 but I want u to be able to choose the style and what PR display"**, then **"Depending on what PR u got unlocks certain styles that then u can use on any pr."**

- **The two letters are the medal.** Big, sharp, in the app's own typeface, with flat clean faces and smooth curves. One idea beside them at most: a bar, an arrow, a star on its ring.
- **It says PR, the lift and your best on it.** The heaviest weight for a rep, or the most reps where there is no weight. An assisted lift, a hold and cardio made as an exercise have no PR.
- **You choose which PR it shows** (the newest until you do) **and which style it wears.**
- **A style is opened by a kind of PR, and then worn on any PR.** A locked one is grey and says what opens it.

| Style | Look | Opened by |
| --- | --- | --- |
| Letters | galaxy | yours from the start |
| Electric | lava | your first PR |
| Barbell | galaxy | a PR on a barbell lift |
| Going up | lava | one lift beaten three times |
| Speed | deep sea | two PRs in one workout |
| Sparkle | galaxy | PRs on three different lifts |
| Striped | deep sea | a PR on a machine |
| Orbit | northern lights | a PR in three different months |
| Number | every colour | a PR of 100 kg or more (220 lb) |
| Laurel | crystal in gold | ten PRs in all |

- **Each has its own move:** the bar is pressed, the arrow stretches up, the streaks run long, the gleams turn, the branches open, the stripes slide apart, the star goes round, a ripple runs through the figures, the letters lean back, a jolt.
- **Its own section, Your PR, over the Machines.** One medal, never ten: the ten styles are in `BADGE` and not in `BADGES`.
- **It never pops up as won.** It is yours from the first set. What is new is a style, and the Style button says how many.
- **Striped is slices on purpose.** `tools/medal-touch.js` reports its stripes as loose pieces; that is the look that was picked.

To add a style: a row in `PB_ST` (id of `pb` and a figure, name, look, four colours, one plain sentence saying what opens it), its rule in `lfPbOpen`, its place in `PB_ORD`, its scene `LG_SCENE.pbN` built on `pbKit`, its pictures and glow. Letters and figures come from `tools/pr-letters/make.py`, which draws the outline in by the chamfer before the app bevels it. Never let `mxCut` thin a letter (`userData.min`) or shade its curve as bricks (`userData.calm`). The Number style has no earned picture: its figure is the person's own, so the phone draws it.

## The crystals

The crystals are every other badge and the monthly medals, made on 30 December 2026: "I absolutely love this design". Dark crystal with its light inside, on a black stand with the number lit on it. The thing says how it is won and the colour is the rarity, with a second colour near it coming down from the top of the light and smoke curling in it ("1 and 10 and smoke in the light", 31 December 2026). Four things make one look right, and a new one is held to all four: the light glows at its foot in its own colour, the glass is cut like a gem, flat faces with a clean line between them and a few of them alight, the stand is polished black and shows the light again in its top, and the shape is known at a glance (a fan of feathers read as a leaf, so the wings are wings):

A bare figure is never enough: the stand says the whole line round it ("4 WEEKS · WEEKLY GOAL IN A ROW", never "4") and a line under the medal on the shelf says what it was for, in its rarity's colour. Both are a row in `BD_SAY`.

![Some of the crystals](crystal-standard.webp)

## What the owner turned down, and why

| Turned down | In their words | What it means |
|---|---|---|
| Flat medallions hanging on ribbons | "No I want it to be like the ice globe", "Like 3D" | A medal is a **thing**, not a disc with a picture on it |
| Things of the day with no gym in them: a slot machine, a wishing lamp, a cat on the moon | "It can't just be random objects" | A medal is **about training**, and shows **how it is won** |
| The same red plates on all ten squat badges, though a gym's 25 kg plates are red | "I don't like that color" | Don't let one loud colour run through a whole set, even a true one. Each badge has its own, matched to its lifter |
| The right shapes in pale, matte colour | "I meant like the quality of [the] real badge" | Good modelling is not enough. The **finish** makes it precious instead of a toy |

Of the Mythics they asked for "cleaner and not laggy". Clean means the object is the show: nothing is laid over it, and one soft light stands behind it. The lava, embers, rainbow rings and sparks that used to be drawn on top of the Mythics were all taken away.

They also asked for time to be taken over it, and for a second agent to check the quality. Do both.

## The thing itself, before it is cut

1. **A solid object.** Modelled all the way round, worth turning, with real depth. No flat cards and no pictures stuck on a coin.
2. **One clear idea.** You know what it is from its outline at shelf size (76 px), before you see any detail.
3. **Deep colour under gloss.** Navy, emerald, dark red, royal purple: a dark base colour under a hard clear coat. Pale colour, or colour lit from inside, reads as plastic.
4. **Real polished gold.** On rims, bands, beads, stars and caps. It needs dark and bright reflections in it, not flat yellow. Every medal has some.
5. **Stones and glass where they belong.** Cut facets, a few of them, as accents.
6. **Fine detail that rewards a close look.** Beads along a band, stars round a stand, icing, stitching.
7. **A few strong colours.** Usually one deep colour, gold and one accent.
8. **A stand, when the thing would stand on something.** The globe's kind: lacquer between two gold rings, with gold stars round it. Things that hang or float have none.
9. **No date on the medal itself.** The day it was won stands under its name when you open it, softly glowing in the colour of its tier. That happens by itself for anything in `BD_SCENE`. So the back is part of the medal: finish it as well as the front, with its own star, stone or pattern.

## How it behaves

- **It moves by itself**, quietly: a flame, a turning star, drifting snow.
- **A tap makes it do its own thing**, and no two medals do the same. The gingerbread man waves, the bells ring, the presents hop apart.
- **It makes an entrance when it is won**, and it does so by itself: `bdArrive` brings in the real 3D medal, never its picture. It comes up out of the dark, lands as the lights come up, throws foil, does its own tap, then makes one full turn. Give a new one its confetti colours in `BD_ARR` (its glow colour, gold and white if you don't).
- **It settles back exactly where it was.** A second tap in the middle never makes it jump.

## How they are built

Everything is in `lift/index.html`, in three.js, with no model files and no downloads.

- `BD_SCENE` holds the six holiday badges, `XM_SCENE` the eleven medals. **Start by reading `xmaseve` (the globe) and `XM_SCENE.tree`.**
- `MY_SCENE` holds the eight Mythics, and `MY_GLOW` the colour of the light behind each.
- `HD_SCENE` holds the thirteen Hidden ones. **For anything with gym kit in it, start here.**
- `fvKit` is the shared kit, `xmKit` adds to it, `myKit` to that and `hdKit` to that. Use them, so a new medal has the same materials:

| Helper | Gives you |
|---|---|
| `K.enam(colour)` | deep lacquer under a clear coat |
| `K.gold`, `K.goldS`, `K.silver` | polished gold, satin gold, silver |
| `K.stone(colour)` | a cut stone |
| `K.stand(colour, radius, y, tag)` | the globe's kind of stand, stars all the way round; `tag` is the width of a name plate in front, so no star sits behind it |
| `K.mat(colour, metal, rough, extra)` | anything else, already balanced for the studio light |
| `K.many(...)` | hundreds of one thing in a single draw |
| `K.sweep`, `K.cut`, `K.turn`, `K.block`, `K.tube` | the shapes most things are made from |
| `K.hit`, `K.wob`, `K.spin`, `K.up`, `K.burst` | what happens on a tap |
| `K.fit(scale, y)` | sizes the finished thing to the frame |
| `K.body(points, radius, colour)` | anything long and bending: a snake, a horn, a wire |
| `K.fire([...])` | real moving fire |
| `K.pearl(colour)` | lacquer whose colour slides as it turns |
| `K.tag(words, ...)` | a small name plate in gold on black |
| `K.mv(part)` | marks a part that moves (see below) |
| `K.rod`, `K.grip`, `K.plate`, `K.collar`, `K.hex`, `K.rest` | a bar, its grip, weight plates, collars, a six-sided weight, a post to rest a bar on |
| `K.foot(colour, radius, y, { geo })` | a stand with the medal's own emblem round it instead of stars |
| `K.floor(w, d, y, wood)` | a lifting platform, for what is put down and not stood up |
| `K.reps(t, n, seconds)` | so many lifts on a tap |
| `K.hold(seconds)` | how long the tap lasts: a second one inside it is let go by, and the winning card waits for it before turning the medal round |
| `K.flat(colour)` | nearly matte, for wide flat faces |

`A.hi` is true for the big version you open and false for the small moving one on the shelf. Use fewer parts when it is false.

## A lift badge: a figure under the bar

`SQ_SCENE` holds the squat ladder, a rung every 20 kg from 120 to 300, and `sqKit` everything it is made with. The other lifts should be built on it.

- **Who is under the bar gets mightier as the weight does**, and the lift itself is done properly: the hip goes below the knee, and tapped it stands all the way up, or a lifter calls it half a rep. A test checks both.
- **The bar is loaded with exactly what the badge says**, in kilos and in pounds (`K.load`), and hangs a little lower at the ends the heavier it is.
- **`K.sculpt([...])` is clay.** `K.E` is a lump and `K.C` a limb; they melt into one another and are skinned once, with shadow where they meet and paint where you say. Use it for anything alive.
- **`K.squatter`** works the knees out from where the hips are. **`K.lifter`** adds the body they share, the belt (`K.girdle`) and the sleeves (`K.cuff`), both felt round the body so they never float.
- **`K.pm`** is the plates' colour: the third thing given to `sqKit`. Match the belt and sleeves.
- **Stone and fire:** the golem's fire is painted by how far it is from the nearest stone, dark at the edge and hot between. One flat orange looked like cut paper.
- **Big flat faces of metal go white side on.** A plate's gold or steel is duller than `K.gold`: check it at a turn of -1.35.
- **`K.word`** cuts letters out in gold; **`K.block`** is a box with soft edges in 44 triangles.
- **Leave out what cannot be seen.** Plates between two others are only a rim. That and the boxes were three quarters of the weight.
- **There is a second set of pictures in pounds.** Render and make them again with `UNIT=lb`.
- A figure from the front should have nothing hanging between its legs. Nor from behind: a tail that points straight back points at whoever is looking when it turns. Tails go to one side, and thin to a point (`K.tail`, a tube: anything that thin comes out of `K.sculpt` torn). Nothing glows below the belt.

### Lying down and overhead

`BP_SCENE` holds the bench (120 to 200) and the shoulder press (100, 120, 140, 150), and `bpKit` what they are made with, on top of `sqKit`:

- **`K.two`** bends any two bones between two places, and **`K.arms`** is a pair of arms holding a bar. The elbow is worked out, so a rep is a rep: a test checks that it bends past square and locks out.
- **`K.bencher`** and **`K.presser`** are the whole lifter, given a width, a colour and feet. Then make the head, which is what makes it somebody.
- **`K.lean`** tips the bench towards whoever is looking, whichever way it has been turned. From straight on, a bench press is the soles of two feet.
- **Everybody wears shorts, a skirt or armour**, in their own colour with a gold hem (`K.hem`, `K.skirt`).
- **A gold line is a thing, not paint** (`K.edge`, `K.sash`): thin painted lines smudge on anything sculpted.
- **The third thing given to `K.paw` is a material**, not a colour. Two of these broke the page as they were put away.
- **Cloth is matte, skin is not.** Shorts in the same gloss as the skin read as paint on a bare body. `K.wear` marks what is cloth.
- **Armour is made, not painted.** A grey patch on a chest is a grey patch. A breastplate goes from the collar to the belt with a rim you can see, and a shoulder cap is a whole ball, so no edge gapes when the arm goes up.
- **The bar goes in front of every face** and only comes back over the head once it is above it. A beak, a beard, a feeler and a wing all had a bar through them once; a test now measures it through the whole rep.
- **Cloth is felt for, not guessed at.** `K.skirt` and `K.cloak` are given the body (`on`) and stay a finger off it all the way round. An oval skirt let two patches of hip through that only showed from behind.
- **Hold the top and the bottom of a rep** (`K.sets`). A lift that never stops is a machine, and nobody can see it was a full one.
- **In grey, not all one grey** (`bpGrey`), or the shorts vanish and it is a bare clay figure.
- **Something that comes and goes is never built at no size**: its pieces are joined together as they stand, so at nothing they join into nothing and never appear.
- **Rarity goes by the weight**, the owner's own rule: a squat is Legendary at 120 and Mythic past it, a bench Legendary at 100 and Mythic past it, a press Mythic from 100. A Mythic is never a flat badge, so give it a figure.

## Keeping it smooth

A phone pays for every separate part it draws, over and over. Up to four badges move on the shelf at once.

- **Mark what moves, weld the rest.** Wrap each part that turns or lifts in `K.mv(...)` and finish with `bdWeld(A.g)`, as `MY_SCENE` does. It melts everything else of one material into a single piece. The sea serpent went from 51 parts to 21 and looks the same. **A part that moves but isn't marked will stand still**, so check it moves.
- **Aim for 34 parts or fewer with the stand**, 16,000 triangles on the shelf and 60,000 opened. A test holds them to this. Cut, a thing has far fewer triangles than it was built with, and no light but its own, so one costs a phone less than it did.
- **Let the graphics card do the moving** where it can: the fire and the pearl live in the shader and cost the page nothing.
- **No blur, glow or filter in the page that changes every frame.** That was most of the old lag.
- **Nothing on the shelf is built or drawn while it is being scrolled** (`bdScrolling`), and two are drawn a frame, turn about. Leave that in.

On the same test, a shelf of all eight went from 4 frames a second to 40 standing still and 60 scrolling. That was on a machine with no graphics chip, so it shows the difference, not what a phone gets.

## Mistakes already made, so they are not made again

- **Big flat glossy faces flash white as they turn.** The gingerbread man went chalky all at once because his whole front faces one way. Give wide flat faces a nearly matte finish and keep the shine for curves and small parts.
- **Copper came out as orange plastic**, because its flat faces had hard edges and too bright a colour. Dark, polished and with rounded edges, it is metal.
- **Look inside anything that opens.** Two gold studs in the Easter egg's lid stood right behind the chick and read as ears.
- **What makes its own light shows before it should.** A Hidden medal is black until it lands; `hush` in `bdArrive` sees to it for anything see-through or lit.
- **A flat badge mirrors the studio.** On the winning card the ordinary ones faced the wide front light square on and landed washed out. They are lit there by `bdEnv(r, .3)` or `.5` instead. Solid medals keep the full studio.
- **A rainbow is not a jewel.** Every colour at once made the 5M a beach ball. Three deep ones that belong together made it pearl.
- **Colours come out pastel** if a non-metal takes the full studio light. `K.mat` already allows for it, so don't build materials by hand.
- **A flat picture spun like a card.** That is how a won medal used to come in after a workout, and the owner called it cheap: "it looks like a still picture". Anywhere a medal is celebrated, show the real one.
- **The date was on a gold plate at the back.** The owner asked for it to go under the name instead, with a low glow. Don't put it back on the medal.
- **Glow hides the shadows.** Keep `emissive` very low except on real lights, such as a flame.
- **Judging the shape alone.** The first set was approved on its shapes and still looked like toys. Always judge next to the real badges.
- **Building behind the unlock card.** It held the card up by four seconds after a workout. `bdLiveWait` prevents that, so leave it in.
- **An old shelf picture stays on people's phones** unless its address changes. See step 6 below.

## Making a new one

1. **Pick the object and its tap** before writing any code. One idea, one outline, one reaction that nothing else has. Start from a piece of gym kit and let the way it is won bend it: a workout of over two and a half hours is a dumbbell on its end with an hourglass for a grip, 11 November is four dumbbells on end that read 11:11. The owner asked for this of the Hidden medals ("to do with fitness and the way to unlock it"). The festive ones came before it and stay as they are. Then show it to somebody who has not been told what it is for, and ask them.
2. **Build it with the kit**, starting from the closest one that already exists.
3. **Put it beside the standard.** With `python3 -m http.server 8977` running in the repo root:

   ```
   node tools/badge-compare.js out.png --ids xmaseve,xmas,xmtree,xmbauble,YOUR_ID
   ```

   Look at the picture. Then do it again from the side (`--turn 1.57`), the back (`--turn 3.4`), on white (`--bg '#ffffff'`), during a tap (`--tap 0.5`) and at every tenth of a turn or so, for white flashes.
4. **Fix it and look again** until it belongs. Expect several rounds.
5. **Have another agent review it** against this file. Ask it to score each medal with the snow globe in `looks-standard.webp` as a 9. Anything under 8 goes back.
6. **Make its shelf pictures**, won and not yet won. A Hidden or a holiday one has **no** not-yet-won picture: its slot says ???, and a picture would give it away (put `[]` in `locked.json`). This makes them for that one badge only:

   ```
   OUT_DIR=/tmp/stills ONLY='^YOUR_ID$' node tools/badge-stills-render.js earned
   OUT_DIR=/tmp/stills ONLY='^YOUR_ID$' node tools/badge-stills-render.js locked
   MERGE=1 python3 tools/make-badge-stills.py /tmp/stills
   ```

   Then its glow, which is a picture too (`lift/bd/g/`): `ONLY='^YOUR_ID$' node tools/badge-glow.js`. If you changed one that people have, raise `BD_GLV`.

   If you changed one that people already have, also raise its `m1` (or `s1`, `s2`) in both `bdKey` and `bdStaticUrl`. Never raise `BD_VER` for this: it makes every phone fetch every badge again.
7. **Test it.** `tests/liftfit.js` checks that the festive ones and the medals are solid, move, answer a tap and settle. Add the new one there. Raise the cache number in `lift/sw.js`.
8. **Show the owner a picture beside the ones at the top** before it goes live, and say plainly if it hasn't been tried on a real iPhone.

## Ready to show?

- [ ] It is about training, and somebody who was not told can guess how it is won
- [ ] It starts from how it is won and not from its name. A storm cloud over a bar for two million kilos got "I don't get what the point is of that"
- [ ] It is as big as what was done to win it. A tall pile of plates for two million kilos got "way too big of a reward for it to look like just a bunch of plates"; it is a giant holding up a mountain now
- [ ] The number is in the scene where it can be (on the calendar, down the side of the ship), and it does not lean on a stand that others have
- [ ] It is not only a sign, a chart or a board. That got "trash"; the ones that are loved have somebody or something alive in them
- [ ] You can tell what it is at 76 px
- [ ] It belongs in the picture at the top
- [ ] You can name its look at a glance, and its stand matches
- [ ] Good from the side, and the back is as finished as the front
- [ ] No white flash anywhere in a full turn
- [ ] Nothing pokes through, has a hole in it or is cut off by the frame, at rest or tapped
- [ ] `tools/medal-touch.js` says it is on its stand, and nothing of it hangs in the air
- [ ] It has its own tap, which is not only a jump, and it settles back
- [ ] Every word and number on it can be read, won and not
- [ ] The not-yet-won picture is fully grey
- [ ] 34 parts or fewer with the stand, about 60,000 triangles opened and 16,000 on the shelf (some Christmas medals use more; new ones shouldn't)
- [ ] Another agent has scored it 8 or more

## Don't break these

- **Nobody loses a medal they have won.** Ids never change once they have shipped. The Christmas medals still use their old sticker names for this reason.
- **The holiday and Hidden badges say ??? until they are won**, so they stay a surprise. The Christmas medals say how to win them.
- **Say nothing is live until it is.** iPhones only get new medals in a new TestFlight or App Store build.
