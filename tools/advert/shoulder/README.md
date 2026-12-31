# Over his shoulder: Solva's workout film

Asked for on 31 December 2026: "like you're looking over someone's shoulder and they're holding the phone and they're about to start the workout", 3, 2, 1, the sets ticked, the rest showing, "it's got breathing in it and sounds of weights moving, but you can't see him actually lifting". Picked with it: he is in shadow, the phone goes down while he lifts, real sounds and then one hit, and only Solva at the end, with no words. 32 seconds, 1080 x 1920, its own sound.

| From | |
|---|---|
| 0 s | Over his shoulder, Home on the phone. His thumb presses **Start workout** |
| 3.3 s | 3, 2, 1 in the app's own sand, the light climbing over him, and the workout |
| 8.2 s | It is put down on the bench. He is gone, and there is only his breath and the metal, and the chalk on the bench jumping with each one |
| 17.3 s | His finger comes down and ticks the set, and his hand crosses the lens |
| 19 s | Over his shoulder again, the rest running |
| 23.9 s | The glass lifts off as sand and is the icon. The hit at 26.7 s, then Solva |

- **The screens are the real app**, filmed by `screens.js`.
- `shoulder.py` is the scene, `human.py`, `pose.py` and `grip.py` the man and how he holds it (`grip.json`), `cut.py` the look and the ending, `music.py` the sound: a real orchestra played a note at a time, and real recordings of a man lifting and breathing (`sounds.md` says whose, all given away free; `sound.m4a` is the finished one). The first sound was made from nothing and the owner said it "needs to sound real". The times at the top of each are the same ones.
- **His hand is `hands.py`**, after the owner said of the first one "his hand just looks like too fake. Like he looks like a fake figure". The model's own arm is made 256 times finer and sculpted: nails, the folds over each joint, tendons, veins, palm lines, pores and prints, arm hair, and skin that is never one colour. Everything stands on the arm as it is posed, so it moves with him. His hair is hairs, cut round his ear. One small light skims his hand, or none of it can be seen.
- **The man is not kept here.** `before.sh` fetches MakeHuman's base mesh (makehuman.org) from npm on the machine that draws, with the filmed app.
- To draw it: `tools/advert/draw.json` says `shoulder`, pushed to a working branch.

Things that cost a retake: a hard lamp in the glass looks like a sticker, so no lamp lights the screen; few samples leave the lamps behind him speckled, and speckle boils, so `cut.py` smooths inside each round alone; words want a small aperture; skin that is only in the light is cleaned away with the noise, so its lines are in its colour too, and pores worked out for every dot cost half the time and shimmered.
