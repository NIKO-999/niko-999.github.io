# The scores

Asked for on 31 December 2026: "We need to create more cinematic sounds because we keep using the same one in every single video." Five were made with recorded instruments (piano, a clock and strings, hand drums, a choir, a synth) and turned down: "those musics sound bad they need to be like the one we have originally". They are in this folder's history.

Three with only the notes changed came next: "They all sound the same". So a new score stays in the first advert's world, deep and dark and made from nothing, with the breath of quiet before the icon, AND what you hear first in it is something no other has.

    python scores.py NAME ../widgets/cues.json out.wav

| NAME | What you hear first |
|---|---|
| `chase` | A low string dug eight to the bar that never stops. G minor, lands in B flat |
| `letter` | A tune, on one low string, over held chords. No drum until the icon. D flat |
| `titan` | Almost nothing, a breath pulled in, and something enormous, five times. E |

The first advert's own is `../music.py`.

For another film write its `cues.json`: how long (`T`), five moments (`hits`), the icon (`big`), and what the film makes a noise with (`sfx`: tap, air). The hits, the strings and the wind move to fit.
