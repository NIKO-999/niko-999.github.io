# The advert

Asked for on 26 December 2026 with a recording of another app's Instagram advert: "create a similar advert but our version", and a picture of our own share photos for how it should look.

**What theirs does:** a word or two and a phone, a cut every half second or so, the phone at a new angle on each, a card coming off the glass, a line that grows a word at a time, the pieces of a screen flying in and landing on it, and the name at both ends. 14 seconds, flat colours.

**What ours keeps of it** is that rhythm and those moves. The look is ours: black with the orange light behind (`Share your lifts`, the owner's own picture). Never a page filled with orange: that was called "terrible" when it was tried. One arc of light goes round behind everything, from the name to the name. The type is the website's (Inter, white, then the app's colour), the phone is the gold standard one, the screens are the real app.

| Seconds | |
|---|---|
| 0 | Introducing, then Solva out from behind its icon |
| 1.5 | The lock screen: "Maya is training. Press to see their workout", which is what the app really sends (`worker/index.js`) |
| 3 | The app opens and today's card comes off the glass |
| 4.5 | Today's workout. / 5.5 Your plan. / 7 Log every set., with three sets ticked on the beat |
| 9 | Training. Cycle. Progress. Friends., a word and a screen each half second |
| 11.5 | Your numbers.: the streak and the totals fly in, and the phone comes up and takes them |
| 13.5 | Built around you.: the week, a day at a time ("push pull legs, 6 days a week, full growth", the owner's sentence) |
| 15.5 | Share your lifts., the owner's picture, dealt |
| 17.75 | The photo becomes the icon, and the name comes out. Download today, only here, with nothing under it ("Only for iPhone" was taken off on request) |

The seconds above are the running order's own. It is played a fifth slower, on request ("slow it down just a little bit more"), with Introducing up for a second and a half ("so you can actually see that"): 25 seconds, a beat every .6 s, so a song at 100 beats a minute fits it (`SLOW` and `OPEN` in `advert.js`). The film is silent.

- The workout is called Strength & Conditioning everywhere, the week's leg days included, on request (`NAME` in `../ads/app.js`, for every picture of the app).
- `grab.js` photographs the app: the home screen and the split, with their cards and without, and where each card stands. The other screens are `../showcase/pairs.js` with `PW=330 PQ=3` (`deck`, `ring`, `cycle`, `trend`), `../showcase/burst.js` (the sets), `../showcase/screens.js photos` and `../ads/bar.js`.
- `index.html` and `advert.js` are the advert, every frame worked out from the moment (`__at(seconds)`). Opened by itself it plays.
- `film.js` takes the pictures, `join.py` lays them together. A quick moment is four or twelve pictures a frame, averaged, which is the blur a camera has; a few for a card crossing the page came out as a row of copies.
- The screen is changed where the phone turns fastest, and on the full turn while its back is to us.

## The cycle film

Asked for on 26 December 2026: "a complete, like, cycle video that I can post ... dark with the orange glow, kind of fast-paced, tempo-y", made with the `ad-creative` skill. It is in `cycle/`, filmed and joined by the same `film.js` and `join.py`. 30 seconds, two beats a second, so a song at 120 beats a minute fits it (`BEAT` in `cycle/cycle.js` plays the whole of it slower or faster).

**One thing runs through it: the app's own ring of 28 days**, made solid. That is how it can be quick and still clean, after what was said of the earlier cycle films (flat cards were "boring", pieces flying "too much", one card zooming for every feature all the same, screens faded over each other "so bad", 19 features in a minute too fast). Nine parts, each with a movement of its own, and each comes out of the one before.

| Beat | |
|---|---|
| 0 | "Day 1." is there from the first picture, over the ring turning to face us |
| 2 | "Cramps." and it clenches, twice |
| 3.5 | "Gym day." and it beats once, all of it orange. It was turned into the plate on a barbell here at first, and that was taken out on request. The hook is the skill's "relatability": one exact situation, in three words, with the picture saying what the words do not |
| 5.75 | Log it in one press.: the ring lands on the phone's own, and Log period fills the days as the app does |
| 10.75 | Say how you feel.: all eight symptoms go round it, one each half beat |
| 17.75 | Your coach adapts.: the card is turned over for cramps, tired and high energy, with the ring going on a notch behind |
| 24.5 | Rough day? No heavier today.: "Try 130 x 6" rolls over to "Hold 127.5 x 10 · cramps", which is what the app really does, and last time's figure lights up beside it |
| 30.75 | Need a day off? Your streak is safe.: the app's own pop-up, then its streak going from three days to four |
| 39.65 | See what's coming.: the day goes round to three weeks on, the ring opens out into a line, and the line is the week ahead |
| 46.9 | Spot your patterns.: six cycles under each other, counted one by one |
| 50.9 | Train with your cycle.: it rolls up again round the icon. Solva, Download today |
| 58.5 | The ring comes up again in the dark, so the last picture runs into the first |

    OUT=work/cyw/img node cycle/grab.js     the screens, the symptom tiles, the coach's words, and the days, colours and figures of what is drawn
    SITE=work/cyw OUT=work/cyf node film.js && python3 join.py work/cyf cycle.mp4      SITE holds index.html, cycle.js, Inter.woff2, three.min.js, phone3d.js and img (with the advert's bar.png and icon.png)

**Nothing cuts**, on request ("cleaner instead of going from a frame straight to another frame", of the first cut of it). Each change has about a beat and a half, on one slow curve with no start or stop to it (`ss`), and something is always carried over: the ring stays where it is while the phone sinks away, the card goes home on to the glass, the workout slides down off the page behind it as the app's own sheet does, the pop-up comes up and goes back down solid. A line of words is gone before the next comes up from under it.

**What a second pair of eyes found in it**, asked for with "keep looking for ways to improve this video ... don't stop until it's perfect", and what was done:

- No word could be read for the first second. "Day 1." is on the first picture now, which is also the picture Instagram shows.
- What is pressed stood under Instagram's own name and caption. Everything that matters is between 220 and 1580 down.
- The blur was separate copies: a pop-up's words were printed five times. `__busy` takes as many pictures as the movement is quick (up to 36), and **a card on the move is a plain card**: its words go before it does and come once it has landed. The phone's glass is dark on its way for the same reason.
- "Rough day?" stood over a harder day for a second. It comes with the change now.
- The week ahead came right after day 1, and one place said 6 cycles and the next 5. The day is seen going round to three weeks on, and both say 6.
- The end was up for under a second and went to black. It holds for a second and a half and loops.

The person is invented; the advice, the weights and the figures are what the app says for that record.

## The friends film

Asked for on 26 December 2026 with "now do the friends ad", after the idea for it had been put to the owner the day before: a phone lights up with "Maya is training. Press to see their workout" and the words say your friend is already at the gym. It is in `friends/`, with the cycle film's engine, light, type and rules (nothing cuts, a card on the move is a plain card, everything that matters between 220 and 1580 down, it loops). 26 and a half seconds at 120 beats a minute.

**What runs through it is two people.** Each part comes out of the one before:

| Beat | |
|---|---|
| 0 | "Your friends are already at the gym." over a dark phone. Chris's message lights it up (1), Maya's comes in on top of it (2) and is pressed (4) |
| 4.5 | See every set as it happens.: her workout comes up off the glass and three sets come in |
| 10.6 | "Train with Maya now" is pressed and turned over into whose set it is |
| 11.35 | Train together. Set for set.: your phone and hers take turns coming forward, and the light goes to whoever is up. **Both are the real app**, filmed at once and joined to each other's workout, so "Your set · Maya just finished a set" is what it says by itself |
| 19.1 | Everyone's week in one place.: a ring each, in shades of orange, filling a workout at a time until hers closes |
| 25.35 | See who's ahead.: the rings run back to where they start, and those five points are the five things you are compared on, and whoever is in front is lit a row at a time |
| 31.1 | Like their split? Make it yours.: the points open into her six days, and Add to my programs turns them over into yours |
| 37.6 | Keep the streak together.: the days gather into two rings, each open where the other goes through, and both close at once. "24 weeks in a row you have both closed your goal" is the app's own line |
| 43.85 | Train with your friends.: they become one ring round the icon. Solva, Download today |

    OUT=work/frw/img node friends/grab.js pack        her split, built and packed by the app; the rest is read after it
    OUT=work/frw/img node friends/grab.js live card pair ring vs
    SITE=work/frw OUT=work/frf node film.js && python3 join.py work/frf friends.mp4      SITE as for the cycle film, with friends/index.html and friends.js. film.js leaves alone a picture that is there already, so delete the ones to be filmed again

The two rings never go through each other: they turn as one thing (rotation order YXZ), and the least gap between their bodies is 112. By themselves they each turned and did. The reactions a friend can send are left out, because they are emoji and this machine draws them differently from an iPhone.

"Keep improving it", of the first cut: one message and a second of standing still at the start became two; the words smeared when her card went back and when the phones changed over, so the card goes back plain and the glass is dark while a phone is on its way; the light came through the gaps in the rings and washed them out, so they stand on a dark disc as they do on the app's own card.

## The Google Play film

Asked for on 26 December 2026: "a ad for coming soon to google play. Show the best features", which they named, in this order: logging sets, describing a split, the cycle with symptoms and the coach, progressive overload, and friends training now that you can join. Then a "clean fade out into the icon". It is in `play/`, on the same engine, light, type and rules as the two above. 28 seconds at 128 beats a minute.

**The phone is a plain Android one**, never an iPhone: `play/android.js` makes it from the gold standard phone, which is not touched, with squarer corners, a round camera in the glass, its buttons on the right and Android's own strip along the top. The Play Store's own icon is in the finish because the owner asked for it. Google has rules about its name and icon in ads and asks to see what uses them ([its brand page](https://developer.android.com/distribute/tools/promote/brand)), so it is the owner's to clear before money is spent on it; without it, the icon stays ours and the words are the same.

**What runs through it is one card.** Each part is the same card with something else on it:

| Beat | |
|---|---|
| 0 | Log every set in one tap.: the exercise comes off the glass (1) and its three sets are ticked, one a beat (2, 3, 4) |
| 5 | Describe your split.: the three ticks run together and are the cursor that types the sentence. Solva builds it.: Build my split is pressed (9), the card draws in to be the first day (10), and the other six are dealt out from under it, one each half beat, and go home on to the phone (14.75) |
| 16.25 | Say how you feel.: the seven bars leave the glass and bend round into the cycle's ring, the symptoms go round it a notch each half beat, and cramps is pressed (21). Your coach adapts.: the card hangs from it (22) and is turned over for tired (24.5) and for high energy (26.5) |
| 28.5 | Progressive overload, week by week.: turned over again it is the app's own graph of a lift: 140, 145, 150, and the coach's 152.5 × 6 (30, 31, 32, 33) |
| 35 | See who's training.: the card closes to a friend's row, and the last dot of the graph is her "Training now". Pressed (37.5), her workout opens on the phone and the card is Train with Maya now. Join them.: pressed (40), hers comes in from the other side (41.25) |
| 42 | One set each. The two stand side by side, leaning as opposites; the one pressed swings back with its colour behind it, the set goes across as a ball of light, and the other wakes as it lands (43, 45). The card under them says whose set it is |
| 45.75 | The two phones ARE the mark: in one move inwards, smaller all the way, their outlines run into its two plates, the card into the bar between them, and the tile comes in behind (49) |
| 50 | On request: our icon is turned over and is the Play Store's. "Coming soon" comes out from behind it (51), over "to Google Play", and goes back in; it is turned over again and is ours (55.25), and then Solva comes out (56.25) |

    node play/android.js work/plw/phone.js
    OUT=work/plw/img node play/grab.js      the workout, the split, the graph and the list. t-*.png, c-*.png and page.json are the cycle film's, a/, b/, pair.json and live-3.png the friends film's
    python3 play/mark.py work/plw/img      the icon taken apart: its tile with no mark on it, and the outlines of its plates and its bar
    SITE=work/plw OUT=work/plf node film.js && python3 join.py work/plf google-play.mp4      SITE holds play/index.html, play.js, phone.js, Inter.woff2, three.min.js and img/

A card that turns or travels is plain: its words go first and are there once it has landed. Printed as they moved, the days and the coach's words were smeared. And each thing the coach says is up for most of a second, where it was a third of one.

The friends part and the finish were made again before it was sent, once `docs/BEST-FEATURES.md` was on main: there one phone stood in front of the other, and the card closed up into the icon by itself.

**It is played on the beat**, on request ("faster paced, like a tempo one ... boom, boom, boom"), after a first cut of 35 seconds. There are two clocks in `play.js`: `T` and every move are written in the film's own, and `ON` says which moment of it is on which beat of the song. To play a part faster, slower or on another beat, change `ON` and nothing else. `BOOM` is where things land: the picture and the light take a small knock there, over two or three frames so it is never a flash. Every line of the words comes down on a beat and stands still.

In the record every lift's best set comes first, so the coach has a step up ready for the first one: the 152.5 that is ticked at the start is the one the graph leads to.

`play/post.html` is the photo for the feed, 1080 by 1350, asked for the same day: "a post just saying coming to google play". As it opens it has the phone with the real workout on it (`node play/grab.js post`); `?v=words` is the words alone. It is set in the same folder as the film, with `AppIcon-Ember.png` as `img/icon1024.png`.

## The calisthenics film

Asked for on 27 December 2026: "a calisthenics ad ... at the park w the blurred background like race track one". The owner was asked four things first and chose: a park built here and not stock footage, all four of the app's parts (moving up a level, logging a set, the plan, friends), "All you need is a bar." to open on, and a slow start that turns fast. It is in `cali/`, 28 seconds, 120 beats a minute, made by the same `film.js` and `join.py`.

**What was asked for since, and holds:** an orange sky and black trees, "just like the race track one"; nothing green but Chris ("Instead of maya use Chris and use another accent colour maybe like green", for his); and then:

> "remove the character and just have just the bar, but also like go through the whole park and don't have it as strength and conditioning because it's calisthenics, so we want calisthenic names. And also just go through the whole park, like between the bars, between the dip bars, and any other things that are calisthenics, and throw it in, like all the, wherever we can fit our app in to make it look clean."

So there is **nobody in it** (a man was made, in shadow, on request, twice over; he is in this folder's history and not to be brought back unasked), it is **one way through the park** with no cut in it, and **the days and workouts have calisthenics names**: Dips & Push-ups, Pull-ups & Rows, Pistol Squats, Full Body (`CAL` in `grab.js`; the plan as it ships says Push, Pull, Legs and Full body). Never Strength & Conditioning here, which is every other film's.

**The park is live** (`park3d.js`): the same evening its first pictures were rendered with in Blender, now worked out by the page, so the camera can go anywhere in it and the app can stand behind one post and in front of the next. A frame is eight to fourteen pictures laid together as light, each a moment later and from another point of the lens. `trees.py` and `tex.py` make the few pictures it needs. `tour.js` is the way through (`WAY`) and what the app does on it.

| Beat | |
|---|---|
| 0 | All you need / is a bar.: close to the bar, the sun behind; back until it is square on |
| 6.4 | The plan is a door in the bar's own frame, which is an iPhone's shape. It swings shut on 8. And a plan.: 8 and 9; its four days land on 10 to 13 |
| 14.7 | The door opens and the camera goes through, past the parallettes (L-sit) and the box (Pistol squats) |
| 19.4 | Log every single rep.: the dips stand on the dip bars. A set to a beat from 21, and the light goes along the bars |
| 24.8 | The dips lie down on the bars for the camera to go over. The level leaves them and runs under the bars overhead, and each lights as it passes |
| 28.2 | Then move up a level.: it climbs a ladder, a rung to a beat from 29, knee push-ups to one-arm, which are the app's own six (`CAL_LAD`) |
| 34.3 | Over the top, to the rings. Train with Chris now is pressed on 37.5; the rings swing out and come back with a phone on each |
| 39 | Train together, set for set.: whose turn it is, that ring is lit, orange or green (40.5, 42.5) |
| 44.6 | The two phones go in to the icon while the camera goes all the way back out of the park. Solva: 48. The last picture is the first |

    python3 cali/trees.py site/img && python3 cali/tex.py site/img      the trees (bpy==5.2.6, Python 3.13), the ground, the bar and the clouds (numpy, scipy, Pillow)
    OUT=site/img node cali/grab.js poster days work pair                 the app's part, over a lift/ that has the plan
    SITE=site OUT=work/f JOBS=2 node film.js && CRF=16 python3 join.py work/f cali.mp4      site/ holds index.html, park3d.js, tour.js, phone3d.js (tools/iphone), three.min.js, Inter.woff2 and img, with the advert's icon.png, tile.png, bar.png and mark.json
