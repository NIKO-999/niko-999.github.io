# Glow: a mock-up of a new Solva website

A page you scroll, black, with one ember light that follows the part you are reading. It is a mock-up: the live site is `solva/`, and this does not replace it until the owner says so.

- `site/` is the whole page. No build step: open `index.html` through any web server.
- Every number, name and picture in it is made up. The screens are the app's own, filmed with an invented log.

## Making its pictures again

Run from this folder with `NODE_PATH=$(npm root -g)`. `raw` is any scratch folder.

| Script | Makes |
|---|---|
| the symptoms' drawings | the app's own (`LF_II`), copied into `site/words.js` as `CYI`; their advice is `CY_ONE` |
| `swaps.js` | what each exercise in the split can be swapped for, checked against the app's own list |
| `cards.js` | the clear cards, drawn by the app's own code; scaled to `img/c-*.webp`, 860 wide, quality 76 |
| `grab.js`, `sets.js`, `machine.js`, `shares.js` | the app's screens, the sets being ticked, the other machine, the share looks |
| `data.js` | `site/data.js`: the calendar month and the four lifts |
| `targets.js` | the weekly sets the app asks for at each level, by its own sum, for `site/words.js` |
| `medals.py` | the medals on the shelf |
| `turn.js`, then `turn.py` | each medal large, and turned all the way round in 24 pictures, for the one that comes to the front; fetched only when it is pressed |
| `recap.py` | `site/month.js`: the app's own month recap, from the live site's copy of its code. A change to that drawing in the app means running `tools/site/recap.py` and then this |
| `watch.js`, then `fit.py` | the Watch's five screens, and the angle they lie at on the 3D Watch picture |
| `prep.py raw site/img` | the captures cut to size for the page |

If the 3D Watch picture is made again from another angle, `fit.py` prints the new `matrix3d` for `.wf` in `site.css`.

## Checking it

| Script | Looks at |
|---|---|
| `sheet.sh 390x664 workout:.1` | one part, as a picture |
| `strip.js out 390x664` | the whole page, a screen at a time |
| `mid.js`, `open.js`, `swipe.js` | things on the way from one state to the next |
| `jump.js [size] [part]/[parts] [site folder]` | every button pressed, and whether anything on the screen jumps; in the split and the workout, whether what was pressed stays under the finger |
| `opens.js <site folder>` | each kind of card opened on a processor six times slower: how long the page stands still |
| `names.py` | a class the script puts on must not mean something else in the sheet |
| `seen.js`, `shutcheck.js` | scrolled down slowly, nothing on the screen may be see-through or missing; a medal goes home by its X, a tap beside it, and Escape |
| `try.js`, `hammer.js` | every control, then every control pressed far too fast |
| `rotate.js` | the phone turned on its side and back in every part, then left open and scrolled: is your place kept, does it grow |
| `cost.js` | frames a second on a slow phone |
| `slow.js` | the first seconds on a slow connection, and everything fetched for them |

All of those run in Chromium. `webkit.py` runs the page in Safari's engine, pressing what matters (`PRESS=1` for the presses alone). It needs `apt-get install webkit2gtk-driver xvfb`, and its smallest window is 447 wide. It found the friends' pulse running at half speed there: a `box-shadow` that animates is redrawn every frame, so a glow that moves is a layer with `opacity` and `transform` instead. `smooth.py` measures it while things are dragged.

What slowed Safari's engine most, and is not to come back: a `drop-shadow` filter round the Watch, black on black, which took the whole page from 60 frames a second to 20 even while the Watch was off screen; a blur behind the top bar; and an overlay on each share photo that made it draw the photo again every frame (5 frames a second).

None of these is an iPhone. Try it on one before it goes anywhere.

## If it is to go live

Nothing here is on the web. The owner has to say so first, and then:

- the files in `site/` take the place of the page in `solva/`, whose other files `tools/instagram` and the ads still use
- `<link rel="canonical">` and `og:url` for solvas.app, `og:image` as a full address, and an `apple-touch-icon`
- the `claude:search` line comes out: it is only for the private preview
- Credits: this page has neither the Earth nor the body pictures, whose licences ask for that link, so Privacy alone is enough. Bring either back and Credits comes with it
- try it on a real iPhone, in Safari, first

## What was asked for, and turned down

- It scrolls. A page pinned in place and played like a video was turned down.
- No anatomy, and no little figures in the calendar.
- Interactive, with glows and ashes in the app's colour. Everything pressed has to move cleanly.
- Never a page full of orange: the light is behind one thing at a time.
- No icon or label over a heading, no half-orange headings, no slogans, no stripes down the side of a card.
- The workout shown is always Strength & Conditioning.

`site/img/tw-*.webp` are the two phones of Training with Maya: the real app twice, each joined to the other's workout (the `pair` part of `tools/advert/friends/grab.js` on the advert branch, `TICK=6,36 END=72`, a frame every third step), on the gold standard iPhone (`tools/iphone/shot.js`, `SIZE=640x1240 PH=.9`, `4,24,-5` and `4,-24,5`). a0 and b0 before the tick, a1 and b2 after it, a2 and b1 with Your set on them.
