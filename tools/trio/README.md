# Three posts, one picture

Asked for on 26 December 2026: the biggest features, three Instagram posts that connect, on the iPhone, zoomed in, in a size that can be used.

**Say it.** Your week, built. **Lift it.** Every set, coached. **See it.** Every lift, climbing. One bench press from start to finish, and one Ember line climbing behind all three.

    node tools/ads/bar.js                                   # run inside work/raw: the iPhone's top line
    DIR=work DPR=5 node tools/trio/screens.js               # the real app
    DIR=work python tools/trio/comp.py screens              # the two together
    DIR=work node tools/trio/stage.js                       # the gold standard phone, and the words
    DIR=work python tools/trio/comp.py                      # work/out: three at 2160 x 2880, and all.png to look at

- 3:4, the shape of Instagram's profile grid, so nothing is cut off there. Post them last to first (See it, Lift it, Say it) and they stand in order.
- Close up is right here because it was asked for here. The guide's "not zoomed in" still stands elsewhere.
- `list.js` is every word, phone and card. A card's light hardly falls on the phone (`PA` in `comp.py`): with it, the metal looked like glass.

## The second three: a feature's name on each (`names.js`)

The owner sent a page of another app's posts, "More like this but our version": **Solva Splits**, **Solva Coach**, **Solva Progress**, one grey line, and a row of whole iPhones that runs through all three. `LIST=names` on `stage.js`; the finished ones are `work/out/names-*.png`. More screens for it: `OUT=work/raw node tools/appstore/screens.js home,plans,goals,cal`.

- Theirs lean right and are pale blue. Ours lean left, so the line in Progress climbs, on black with the Ember behind. No boxed tag over the name.
- To name another feature, change a post's `h`, its phone and its card.

## The third three (`more.js`)

**Workout plans**, **Cycle tracking**, **Train together**, in the same row of phones. Asked for so the titles stop saying "Solva" this and that: each says what the thing is, and no two start alike. `node tools/trio/screens3.js` for its screens, then `LIST=more`.

Their layout is the other way up from the second three, on request ("give it to me a little bit differently"; the words were liked and kept): phones hanging from the top, nearly whole, words under them. The friends are in shades of the Ember for these pictures only (`WARM` in `screens3.js`); in the app everybody keeps the colour they chose.

## The fourth three (`pairs.js`)

**Muscle targets**, **Weekly streaks**, **Share your lifts**: two phones a post, stepping up, with the Ember line behind all six. `node tools/trio/screens4.js`, then `LIST=pairs`. The sticky-note photo was tried and swapped for the dark one: yellow, pink and blue fight the Ember.
