# In tune: Solva's cycle film

Picked on 30 December 2026 off four ideas ("In tune"), to the standard in `docs/COMING-SOON-GOLD-STANDARD.md`. 46 seconds, 1080 x 1920, one unbroken shot, its own music.

| From | What |
|---|---|
| 0 s | Sand lies scattered on black glass, close. A low note sounds and it starts to shiver |
| 1 s | It walks into a figure with six points, then one with eight, the way sand does on any plate that is played to. The two notes under it are nearly the same, and beat |
| 7.2 s | They come into tune, and it is one ring: the app's own, day 26 of 28, "Period in 3 days" |
| 10.9 s | The ring stands up into the eight things you can log, and they go round |
| 15.2 s | Cramps comes forward. The others lie down on their own buttons, and then it does. Pressed twice: strong |
| 18.1 s | The coach answers: "Take it slowly" |
| 20.8 s | The coach's own words lift off the glass and are the weight that was planned, 62.5 kg. Cramps goes into it, the 6 stays, and what comes after it crumbles and is a nought: 60 |
| 27.3 s | It is the ring again, and the days go round, from 26 to 12 |
| 31.8 s | High energy, and 65 kg |
| 35 s | The weight falls back on to the glass, with as much again out of the dark, and is played to once more: twelve points, then ten |
| 39 s | What it walks into last is the icon |
| 40.7 s | Solva slides out, then "Train with your cycle." and "Your coach adapts." |

- **Nothing the app says is made up.** The record is, but the lines are the app's own answers to it: "Try 62.5 x 8", "Hold 60 x 10 · cramps", "Try 65 x 8". Four sets, because the app adds a set before it adds weight. `screens.js` films it.
- **The plate** is `plate.py`: each figure is a field, and sand leaves where the glass moves and lies where it is still. It is worked out from the first frame every time, so every machine has the same sand.
- `tune.py` is the scene, `cut.py` the ending, `layers.js` the shapes and the words, `music.py` the sound. The times at the top of them are the same ones. The phone is `../food/phone.json.gz`.
- To draw it: `tools/advert/draw.json` says `cycle`, pushed to a working branch.

What it is held to, from the owner's words about cycle videos before: the circle opens it; every feature has its own movement and none is only a zoom; clean, slow enough to read, one thing becoming the next. Nothing about pads or doctors, no names of phases, and the rows with drops on them are kept in the shadow.

Things that cost a retake: symptoms that fell on to their buttons grain by grain were blobs, so each lies down whole; a weight that changed all at once was a bar of sand, so the 6 never moves; days that go over the end of a month and of a cycle bring up the app's own look back at each, right over the ring (`moSum` and `rc` in `screens.js` say they were seen); and the wind-up the other films end on was somebody else's ending, so this one ends the way it began.
