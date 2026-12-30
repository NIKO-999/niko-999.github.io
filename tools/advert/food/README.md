# Solva Food, coming soon

Picked on 30 December 2026 off five ideas: sand pours in, fills the calorie ring, then becomes the flame icon, in the style of the film in `docs/COMING-SOON-GOLD-STANDARD.md`. 46 seconds, 1080 x 1920, one unbroken shot, its own music.

| From | What |
|---|---|
| 0 s | One grain falls in the dark, close, and a light goes through it |
| 2.6 s | It lands, a thread of sand pours down after it, and it was the calorie ring: it runs half way round, 988 left |
| 6.95 s | The ring lifts off the glass, turns, and is the app's ball of sand: "What did you eat?" |
| 9.9 s | A dinner is said, and each word gathers out of the ball: chicken and rice with broccoli |
| 12.25 s | The list, checked, and the phone comes into view whole |
| 14.5 s | **Log 3 foods** goes in under a finger, and each food comes up off its own line in sand: +336, +251, +60 |
| 15.35 s | Today comes in under them, "Added 3 foods to dinner" |
| 16.8 s | One at a time they run down into the ring, and the figure comes down with each: 652, 401, 341 |
| 20.4 s | The ring falls apart and lands as a bar for every day of the month, stood up off the glass: 1,848 kcal a day |
| 24.7 s | The bars go up into the ball again, and it is asked something: how much protein did I average this month. 170 g |
| 31.6 s | The answer lifts off the glass and is a solid 28, turning: days tracked in a row |
| 35.2 s | The 28 winds up, and at 39.6 s it is the icon |
| 41.1 s | Solva Food slides out, and "Coming soon." under it and nothing else |

The three from 20.4 s are the owner's, picked off a picture of the app's own screens ("I wanna show more features of the app but I like it so far"). The calendar was the fourth: each bar became that same day on it, a ring of sand round its number. It was drawn and taken out, on request ("Remove the calander part").

The logging is theirs too, said of the cut where a thread of sand simply poured on and the button was never seen: "I want it to feel like it's getting logged then switches to the next adding the calories".

Two more things in it are the owner's own words, said of the rough cut: "I want it to start with the sand falling into the kcals left then transition to asking what you ate" (it had opened on the ball), and "I just want coming soon" ("Say what you ate." stood above it).

- **The screens are the real app**, the live one, used once through by `screens.js` over an invented day (`app.js` opens it). No picture of it is kept here: `render.json` names the version (`app`) and GitHub films it before it draws. To see them here: `ROOT=<a copy of main> node screens.js scr 4`, then `SCR=scr`.
- **The scene** is `food.py`, the ending `cut.py`, the words `layers.js`, the sound `music.py` (made from nothing, so it is ours; it takes about three minutes). The times at the top of `food.py`, `screens.js` and `music.py` are the same ones.
- `icon.png` is the app's own Ember icon from the live branch.
- To draw it: `tools/advert/draw.json` says `food`, pushed to a working branch.

Things that cost a retake: grains that had landed went the icon's colour long before there was an icon (`C` in `pose`), so the sand is its own colour until it lifts, the very frame it lifts on included, or the 28 flashes red; bars that stand up face the camera and the lamps were all behind them (`up_`); the app lets go of a page so fast that on film the list was gone in two frames, so `screens.js` runs that moment slowly; a long lamp is seen lying in the glass (`visible_glossy` off until the camera is high); pale sand under an ember lamp is pink, so its lamps are near white; words the frame would cut in half are kept behind the shadow (`foot`).
