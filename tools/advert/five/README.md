# The five

44 seconds, 1080 x 1920, one shot: Solva's best five, in the owner's order (`docs/BEST-FEATURES.md`), by the cinematic half of the "Solva ad rules". Asked for on 31 December 2026 ("a proper 44s advert using these new standard"), and picked by four questions: all five features, short lines on the screen and no voice, slow and then it builds, and only Solva at the end.

| From | What | Said |
|---|---|---|
| 0 | Grains so close you cannot say what they are. Then black | |
| 2.7 | **Training.** Sand rains down as the figures of the set, with no colour in anything. At 7.3 it is ticked, a PR, and that is what lets the orange in | Last time, 80. Today, 82.5. |
| 9.4 | **Splits.** The figures lift and are the sentence, a letter at a time, which pours into seven days | Say it once. Your whole week. |
| 16.3 | **Cycle.** The days go round into her ring, the ring is what she can log, cramps is pressed twice, and a line of light takes 62.5 down to 60 | Rough day? It goes lighter. |
| 25.4 | **Progress.** The weights are steps of light, built along by the sand, up to the 82.5 that was ticked at the start | Getting stronger? See every step. |
| 30.1 | **Friends.** They wind up into everybody's rings; Ruby is training now; her workout, and Train with Ruby now | Ruby's training. Jump in. |
| 35.1 | Which starts the app's own three, two, one. Black | |
| 37.8 | The icon, and Solva. The first close-up comes up under it, so it runs round | |

- `times.py` is every moment, and the drawing, the lines, the ending and the sound all read it.
- `screens.js` films the real app over an invented record, in nine short pieces. The figures agree with each other: the coach asks for 82.5, 82.5 is ticked, and 82.5 is the last step.
- `draw.py`: `SEG` is the sand, each shape turning into the next; `CK` is the camera; `glass()` is what the app shows and how much of it can be seen yet. The rows with drops on them are never lit.
- `cut.py` says the lines and draws the ending. `music.py` is the sound, and every sound in it is something on the screen (`../sound/README.md`). It is made in about seven minutes, then `../sound/lift.py` brings the quiet parts up so a phone speaker plays them.
- Sand in the air is pale. Orange in the air, over the steps, read as a flame.
- To draw it sharp: `five` in `../draw.json`, and push.
- Drawn on two kinds of machine, the sand shimmered in the pour, the symptoms, the rings and everything after "Jump in.": `../alike.py` holds them all to the same sums, and each says in its log which sand it has. Only those parts were drawn again: `"only": [[388, 466], [576, 621], [901, 976], [1000, 1320]]` in `render.json`, which does that for any film. To tell whether sand holds still, count how many sparks of one frame are there in the next: 9% at worst before, 86% after.
