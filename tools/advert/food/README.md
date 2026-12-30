# Solva Food, coming soon

Picked on 30 December 2026 off five ideas: sand pours in, fills the calorie ring, then becomes the flame icon, in the style of the film in `docs/COMING-SOON-GOLD-STANDARD.md`. 28 seconds, 1080 x 1920, one unbroken shot, its own music.

| From | What |
|---|---|
| 0 s | One grain falls in the dark, close, and a light goes through it. The camera comes back and there are hundreds behind it |
| 3.6 s | It lands on black glass, a ripple goes out, and the app's ball of sand wakes where they land: "What did you eat?" |
| 4.6 s | A dinner is said, and each word gathers out of the ball: chicken and rice with broccoli |
| 7 s | The list, checked, and at 9.35 s logged |
| 10.25 s | A thread of sand pours down out of the dark on to the top of the ring and runs round it to 341 left |
| 15.4 s | The ring winds up off the glass, and at 20.4 s it is the icon |
| 22 s | Solva Food slides out, "Say what you ate." (its website's own heading), and only then "Coming soon." |

- **The screens are the real app**, the live one, used once through by `screens.js` over an invented day (`app.js` opens it). No picture of it is kept here: `render.json` names the version (`app`) and GitHub films it before it draws. To see them here: `ROOT=<a copy of main> node screens.js scr 4`, then `SCR=scr`.
- **The scene** is `food.py`, the ending `cut.py`, the words `layers.js`, the sound `music.py` (made from nothing, so it is ours; it takes about 100 seconds). The times at the top of `food.py`, `screens.js` and `music.py` are the same ones.
- `icon.png` is the app's own Ember icon from the live branch.
- To draw it: `tools/advert/draw.json` says `food`, pushed to a working branch.

Things that cost a retake: the app lets go of a page so fast that on film the list was gone in two frames, so `screens.js` runs that moment slowly; a long lamp is seen lying in the glass (`visible_glossy` off until the camera is high); pale sand under an ember lamp is pink, so its lamps are near white; words the frame would cut in half are kept behind the shadow (`foot`).
