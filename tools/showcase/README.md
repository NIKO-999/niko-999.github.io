# The showcase site (a mock-up)

Asked for on 26 December 2026 with sixteen screenshots: fifteen of a coaching site the owner likes for its spacing, its pairs of phones that show up as you scroll with a heading and one line under them, and a scene that "plays all by itself. It doesn't even look like a video"; and one of ours, "Share your lifts", for the colour. "Using their logic and structure", "their website's inspiration only", with our features. So the order of things is theirs. The words, screens, light, phone and pictures are Solva's own.

**It is not on the site.** `solva/` is untouched, and nothing links here.

| Theirs | Ours |
|---|---|
| A headline and a line under it | Nothing. "What did I lift last time?" stood there and was taken off on request: the page starts at the tabs |
| Six tabs over a computer and a phone, another picture for each | The same six cells over one gold standard iPhone, live 3D, that turns round into a new scene for each: the week's sets, the set to beat, posters, a lift going up, how you feel, you against a friend |
| A voice note over a phone, over a photo | A sentence typed on glass, over a phone, over a gym lit by one ember ring (`gym.py`, Blender). It becomes a week, then a day is pressed, its exercises open, it shuts and the scene starts over, with another day each time round (`DAYS` in `page.js`, the app's own lists). The sentence is the owner's: "push pull legs, 6 days a week, full growth". One about four days and a sore shoulder was turned down |
| Two screens fading into the page, a heading, one line: every pair shows something else | One idea a feature, as big as it will go, doing the thing it is for: a set being ticked, a graph drawing itself, days lighting up. Two small phones, and then a phone with a card on it, were both the same picture eight times over |
| Squared paper with the apps they connect to | Nothing. It was Solva's eight colours, and it was taken off ("kind of useless data") |
| Quotes from customers on dotted paper | The owner's own lines from the track ("I'll go tomorrow."), lit as you scroll. No quote is made up |
| A count of coaches | Nothing. No figure without a source; 319 exercises and sixteen plans are counted in the app |
| Start for free, over and over | Download, once, in the bar: the live site's own button, on request, an orange word and an arrow in place of a white box |

- **Every loop goes out and comes in again**, on request, and never jumps back to its start: what is put back is put back while none of it can be seen. A film begins and ends on its panel's bare ground (`films.py`), the split card and the medals fade in `page.js`, and what goes round for good (the posters, the month's pages, the photos) has no seam at all. `check.js` watches the first two.
- **Every screen is the real app** over an invented record, and the page says so at its foot. `../appstore/screens.js` makes most of them and `screens.js` the rest. The week in the scene is the app's own answer to that sentence; only the reading is answered here in place of the server.
- **The small headings under a picture are orange**, on request ("so it stands out more"). The names in the last list are white: they were tried in orange and turned down, because the icon over each one is orange already.
- **Everything is orange**, on request, except the medals, which keep their own. Friends are five oranges off the app's own bar of hues, and the share photos are the six orange looks.
- **The medals are the Mythics**, on request, five of them, on two phones: the app's own Mythic shelf at the back and one medal up close in front, turning in the app's own viewer. A medal alone, large, with no phone, was made in between and they asked for the phones back. The film (`medals.js`, `medals.py`) is laid on the front phone's screen and goes over its first picture only once it is moving, so Low Power Mode shows a medal and no play button. The pink light is the app's own colour for a Mythic. `won.js` has the made-up days, so both phones agree. The four one of ones are left out: nobody can win them.
- **It takes a finger**: swipe the scenes at the top or the photos, press a medal to keep it. A line at the foot of the top scene says what it is.
- **No two pictures are alike**, on request ("our one's kind of like the same layout of the phone"). At the top each tab is a scene of its own and one 3D phone turns round into it. Below, each feature is one thing, with only the numbers it needs. "Don't just use material to use material": a running track at night that turned into the friends' ring, and rows rising off a phone lying down, were both made and left out, because the first needed explaining and the second could not be read.
- **Where the app moves, it is the app, filmed** (`film.js`, `films.py`): pressed as a thumb would, a frame at a time, 1,100 dots wide or more. The days lighting up and the ring filling are its own. The graph's line, the bars and the dial are filled by the page over the app's own pictures of them.
- **Everything moves only while it is on screen**, and a film goes over its own picture only once it is really moving. With Reduce Motion on, everything stands still and finished. With no script the words and pictures are all there.
- **`make.sh`** makes it from nothing. `look.js` photographs any moment of it at any width, and `check.js` runs it in real time and presses things.
- The finished folder (`make.sh` leaves it in `site/`) is about 6.3 MB, 3.4 of it films, each fetched only when it is its turn.
- It has only been tried in a browser on a computer, not on an iPhone.
