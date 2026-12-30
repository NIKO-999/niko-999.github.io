# The race: "Race your friends."

Asked for on 30 December 2026 off a list of ideas: "Do 1 make it cinematic and something to do with sand too", then "Use GitHub so it doesn't take so long" and "I want it to be able to be made in like 20 minutes". Held to `docs/COMING-SOON-GOLD-STANDARD.md`. 28.8 seconds, 1080 x 1920, 30 a second.

One shot, never cut. A grain of orange sand on black glass is You. A stream of blue goes past it; it chases, round and round, and gets by; the camera rises and it was the Friends ring on the phone all along, and the app says "You passed Ruby. You are 1st now", which is its own card. The rings wind up off the glass and are the icon.

**To draw it: put `race` in `tools/advert/draw.json` and push.** `.github/workflows/advert.yml` shares the frames over twenty machines, joins them with the music and leaves the film on a draft release, which only somebody who can push here can see.

- `race.py` is the shot. `YOU` and `RUB` say where each of them is round the ring at each second, and everything else follows from those two lines. `KP` and `KA` are the camera, beside whoever is You.
- `ring/` is the real Friends page playing the overtake, filmed by `screens.js`, with a made-up record. Nobody is called Maya.
- `music.py` is a hundred beats to the minute from 2.4 s, so the pass (12.0), the phone (14.4) and the rings lifting (16.8) all land on a beat. The icon lands at 21.2.
- The app is always drawn at full size. The loose sand before it and after the icon is drawn at 80%.

Things that cost a retake: which filmed frame is on the glass is counted with `floor` and never `round`, or every other one is shown twice; sand thrown up at the head of a stream reads as a flame, so what is thrown up is behind it; a grain going from the back of a stream to the front is drawn right across the ring by the motion blur, so it is hidden for that frame; and a turn said the other way round between two frames spins the camera through itself.
