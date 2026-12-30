# The countdown: "The new look. Out now."

Asked for on 30 December 2026: "make another 20-minute advert of the new look, but it's out now" (made in twenty minutes, not twenty minutes long). Held to `docs/COMING-SOON-GOLD-STANDARD.md`. 27.6 seconds, 1080 x 1920, 30 a second. **It says out now, so it is only posted once the new look is on the App Store.**

**Not the one in use:** shown it, the owner said "I like the first the coming soon", so the first film (`tools/advert`) was given this ending instead. Kept in case it is wanted.

One shot, never cut, and the same sand all the way through. Sand so close you cannot tell what it is, and it is a 3, as in the app's own count-in. It blows past you and the phone is behind it. What was lit on the glass lifts off and is the 2, then the 1. Then it is quiet, and the sand is the icon.

| From | What |
|---|---|
| 0 s | Close over the sand, back to a 3 at 3.0 |
| 4.1 s | Home, Strength & Conditioning |
| 8.5 s | 2, then a set ticked and its row lit |
| 14.0 s | 1, then a run on Solva's ring, half an hour going by |
| 21.0 s | The icon, Solva, "The new look.", "Out now." |

- **To draw it:** put `countdown` in `tools/advert/draw.json` and push. `.github/workflows/advert.yml` shares the frames over twenty machines and leaves the film on a draft release, which only somebody who can push here can see. The same goes for `race`.
- `count.py` is the shot: `HIT` and `BLOW` are when each number is whole and when it goes, `CK` is the camera, `SEG` where each number comes from. `music.py` has the same times at the top.
- `scr/` is the real app filmed by `screens.js` over a made-up record, `lay/` the digits and the words by `layers.js`.
- Small first: `FRAMES=95,152,460 NQ=.6 python count.py 270 480 4 OUT 0 1 1`.

What cost a retake: which filmed frame is on the glass is counted with `floor`: a screen that came on half a frame in showed every other one twice with `round`, which reads as a stutter. crumbs round a number, lit in the app's colour, read as sparks. The sand is pale and only its edge is orange. A lamp has to be seen by the phone's metal or it has no edge, and must not be seen close up, or there is a square in the glass.
