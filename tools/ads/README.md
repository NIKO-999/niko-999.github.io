# The ads

**Just Solva, in black** is the one that counts. The first of the three below was the favourite, and it was asked for again in the website's look: "exact same thing, we're just changing the language", the language being the look and not the words. So the words, the places, the tilt of each line, the phone's swing and its angle are the first ad's, and only the page is the site's: black, its light (`solva/colour.html`) and Inter. Each word is crossed out slowly, a second instead of four tenths, on request. It comes in the app's seven colours, also on request, and each has its own icon, light, app screens and glow on the phone.

A version with the site's own lines in it ("Guess the weight. Guess the reps. Miss out on gains. Solva solves that.") and the site's last scene was made first and turned down. It is in the history of `site.js` and `site.py`.

`site.js` is its words, `site.py` its light and film, `site.json` its timing and the colours. The timing stands on a beat of 0.7 s, 16 to the film. The phone is lit once, in violet: everything about it but that light is grey, so `site.py` takes the violet out and puts each colour in. Everything down the left stands on one line at 92, measured from the ink of each first letter.

**Solva solves that** is a second ad told the same way, on request. `SAYS=solves` in front of `site.js` or `site.py` makes it. There is no WORKOUT LOG: only the emblem stands at the top, and once the three words are crossed out the name comes out to its right, as it does at the foot of the website. The three words stay the big thing. "Solva solves that." goes under them, white and then the colour as the site sets it, and four of the site's own headings under that, small and grey. The phone does what it did before. A first cut shrank the three words into one line and ticked the headings in beside boxes, with pieces of the app lifting off the phone: "I didn't ask for that". So nothing is ticked in, and nothing is added to it that was not asked for.

**Solva's got you** is the favourite with a second half, on request ("just keep it like the other one, just Solva one", and then the plans). `SAYS=plans` makes it. The first half is Just Solva without WORKOUT LOG, the name coming out of the emblem. Then the words go back the way they came, the name goes back into the emblem, "Still don't know?" comes out in its place, and "Solvas got you." (no apostrophe, on request) lands big under it where "Just Solva." was. The question stood over the emblem at first and that was turned down: nothing goes above it. The phone swings upright into the middle (`swing.py`), the app's Training plans screen slides up, and four posters leave it, one a beat, and go round it (`plans.py`). The two lines, "10+ plans on Solva." and the four plans are the website mock-up's, and the posters are cut out of the app (`plans.js`), without their white button. Between the two halves, on request, the split is described to it "just like the website": "Describe your split to Solva.", and on the phone the app itself (`describe.js`) has the website's own sentence typed into it, builds the split, brings its days in one by one and opens Monday; the phone comes close for the typing. There is no Get Solva in either half, on request: it all fades out, the emblem comes back up alone in the middle, and under it stand "Completely free.", Download today (the only button in the film) and, small, thin and grey, "Only for iPhone".

Before it, three ads for Solva, asked for with three other companies' ads as the layouts to follow. The layouts are followed; the words, screens, colours and phone are Solva's own.

    tools/ads/make.sh <folder>

1. **Just Solva**: three words crossed out in a serif, the answer in violet, a tilted phone with a set being logged.
2. **Beat last time**: a full-colour page, five phones in a row. The film slides them along and the page takes each one's colour, then loops without a join. Its pictures come in all six colours.
3. **Know what to lift**: two phones standing on a studio floor. The film opens them like a book and shuts them again, so it loops too.

Each is a silent film (1080 x 1920, 30 a second), a story picture (1080 x 1920) and a post picture (1080 x 1350).

How it is put together:

- **The screens are the app**, opened at iPhone size over an invented record (`app.js`, `grab.js`, `long.js`). `reel.js` films it being used with its clock taken in hand, so every timer and animation moves one frame at a time. The confetti is the app's own.
- **The phone is 3D** (`phone.py`, `turn.py`, Blender through its Python package). Its glass is rendered black and the screen is laid on afterwards at the page's own size (`light.py`, `film.py`), which is what keeps the words on it sharp.
- **The words** are a web page photographed on nothing (`words.js`). Everything in it is a function of time, so the picture is the film's last moment.

Things that cost a retake:

- A Reel on a tall iPhone is cropped by about 55 pixels a side, and the account name covers the bottom sixth. Words stay 92 clear of the sides and nothing that matters is below 1620.
- Quick renders fizz at the phone's edge. `least` and a high `samples` spend the effort on the edges only.
- A soft shadow in a photographed page shows square joins unless each layer is drawn in one piece. The switches in `tools/instagram/cam.js` do that.
- A line through the middle of a word covers the bar of every e. It sits at 61.5%, just under it, so the words can still be read.
- Two colours blended straight across go through mud. `blend` goes round the wheel.
- The app asks things on a first open. `app.js` answers them in the record, so nothing comes up over a screen being photographed.

What may be said: free, for iPhone, no ads. Nothing about accounts. The colours and the Solvas look came after the App Store's 1.21 (23 December 2026), so an ad that shows them goes out once the next update has.

Newsreader is under the SIL Open Font License. It is fetched by `make.sh`, not kept here.
