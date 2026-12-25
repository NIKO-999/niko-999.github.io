# The ads

**Solva solves that** is the one that counts. The first of the three below was the favourite, and it was asked for again "to match our theme, different writing... in our font and our language", off the website. So it keeps that ad's bones (words crossed out one by one, the answer, the phone swinging up and being used) and takes everything else from the site: black page and violet light (`solva/colour.html`), Inter in its own sizes, "They guess the weight, guess the reps and miss out on gains" turned into the three lines, "Solva solves that.", "We take the guesswork out.", and the site's last scene, run from its own `signoff`. The line that crosses the words out is the globe's line of light, and the words go dark behind it as its dots do. No globe and no gym figures: the line that says where those come from was asked to be left out of advertising.

`site.js` is its words, `site.py` its light and film, `site.json` its timing. The timing stands on a beat of 0.7 s, 16 to the film, so it sits under a song and loops: move one thing and move it by a beat.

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
- A soft shadow in a photographed page shows square joins unless each layer is drawn in one piece. The switches in `site.js` do that.
- A line through the middle of a word covers the bar of every e. It sits at 61.5%, just under it, so the words can still be read.
- Two colours blended straight across go through mud. `blend` goes round the wheel.
- The app asks things on a first open. `app.js` answers them in the record, so nothing comes up over a screen being photographed.

What may be said: free, for iPhone, no ads. Nothing about accounts. The colours and the Solvas look came after the App Store's 1.21 (23 December 2026), so an ad that shows them goes out once the next update has.

Newsreader is under the SIL Open Font License. It is fetched by `make.sh`, not kept here.
