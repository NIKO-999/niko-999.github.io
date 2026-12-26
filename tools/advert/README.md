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

- The workout is called Strength & Conditioning, on request, as on the App Store pictures. The Legs A and Legs B in the week are the split's own days and stay.
- `grab.js` photographs the app: the home screen and the split, with their cards and without, and where each card stands. The other screens are `../showcase/pairs.js` with `PW=330 PQ=3` (`deck`, `ring`, `cycle`, `trend`), `NAME='Strength & Conditioning' BW=384 ../showcase/burst.js` (the sets), `../showcase/screens.js photos` and `../ads/bar.js`.
- `index.html` and `advert.js` are the advert, every frame worked out from the moment (`__at(seconds)`). Opened by itself it plays.
- `film.js` takes the pictures, `join.py` lays them together. A quick moment is four or twelve pictures a frame, averaged, which is the blur a camera has; a few for a card crossing the page came out as a row of copies.
- The screen is changed where the phone turns fastest, and on the full turn while its back is to us.
