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

Asked for on 26 December 2026: "a complete, like, cycle video that I can post ... dark with the orange glow, kind of fast-paced, tempo-y", made with the `ad-creative` skill. It is in `cycle/`, filmed and joined by the same `film.js` and `join.py`. 29 seconds, two beats a second, so a song at 120 beats a minute fits it (`BEAT` in `cycle/cycle.js` plays the whole of it slower or faster).

**One thing runs through it: the app's own ring of 28 days**, made solid. That is how it can be quick and still clean, after what was said of the earlier cycle films (flat cards were "boring", pieces flying "too much", one card zooming for every feature all the same, screens faded over each other "so bad", 19 features in a minute too fast). Nine parts, each with a movement of its own, and each comes out of the one before.

| Beat | |
|---|---|
| 0 | The ring runs round its 28 days. "Day 1." |
| 3 | "Cramps." and it clenches, twice |
| 4.5 | "Gym day." and it beats once, all of it orange. It was turned into the plate on a barbell here at first, and that was taken out on request. The hook is the skill's "relatability": one exact situation, in three words, with the picture saying what the words do not |
| 6.75 | Log it in one press.: the ring lands on the phone's own, and Log period fills the days as the app does |
| 12.25 | Say how you feel.: all eight symptoms go round it, one each half beat or so |
| 18.5 | Your coach adapts.: the card is turned over for cramps, tired and high energy, with the ring going on a notch behind |
| 26.25 | Rough day? Weights stay put.: "Try 130 x 6" rolls over to "Hold 127.5 x 10 · cramps", which is what the app really does |
| 31.75 | Need a day off? Your streak is safe.: the app's own pop-up |
| 38 | See what's coming.: the ring opens out into a line, and the line is the week ahead |
| 45.25 | Spot your patterns.: five cycles under each other |
| 51 | Train with your cycle.: it rolls up again round the icon. Solva, Download today |

    OUT=work/cyw/img node cycle/grab.js     the screens, the symptom tiles, the coach's words, and the days, colours and figures of what is drawn
    SITE=work/cyw OUT=work/cyf node film.js && python3 join.py work/cyf cycle.mp4      SITE holds index.html, cycle.js, Inter.woff2, three.min.js, phone3d.js and img (with the advert's bar.png and icon.png)

**Nothing cuts**, on request ("cleaner instead of going from a frame straight to another frame", of the first cut of it). Each change has about a beat and a half, on one slow curve with no start or stop to it (`ss`), and something is always carried over: the ring stays where it is while the phone sinks away, the card goes home on to the glass, the workout slides down off the page behind it as the app's own sheet does, the pop-up comes up and goes back down solid. A line of words is gone before the next comes up from under it.

The person is invented; the advice, the weights and the figures are what the app says for that record.
