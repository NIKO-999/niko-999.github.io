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

The friends are in shades of the Ember for these pictures only (`WARM` in `screens3.js`); in the app everybody keeps the colour they chose.

## The fourth three (`pairs.js`)

**Muscle targets**, **Weekly streaks**, **Share your lifts**. `node tools/trio/screens4.js`, then `LIST=pairs`. The sticky-note photo was left out of the card: yellow, pink and blue fight the Ember.

## Every row has one shape

Words on top, a tall phone in the middle of each post, a lower one on each join, all leaning left. The third three first hung their phones from the top, for a change, and on the real profile it "kind of looks off": the row above runs its phones off the bottom, so the two met in one block. The fourth had two phones a post and did not match either. **Look at a new row stacked on the others before sending it**, not on its own.

## The row without phones (`pieces.js`)

With all three rows up the user said "it's too much of the same iteration and layout" and asked for "a completely different layout, but that still can kind of match this" for targets, streaks and sharing. So that row has **no phones**: a piece of the app big and straight on, one part of it lifted out in front, the words under it instead of over it. The black, the Ember and the lettering are the same, and the black at the top keeps it clear of the phones in the row above. It replaces `pairs.js` for posting.

`SET=tools` is the same look for plans, the cycle and friends, asked for straight after ("I like that much more. Let's do the same with ..."), and replaces `more.js` for posting. Its screens are `DPR=6 JOB=plans,other,chest,cycle,friends node screens3.js`.

The light in `pieces.js` is off a picture the user sent and asked to be followed, "the glow and how dark it is", without its iPhones: nearly all black, the light only from behind the edges of dark things, thin orbits running across the row with one white-hot stretch each, and everything falling into black over the words.

`SET=top` redoes Splits, Coach and Progress in the same light ("redo the top 3 so we can match them with the other posts"): the phones stay, each with the light behind it, they fade into black, and the words move under them like the other two rows. `top.js` says how to draw its two layers of phones. It replaces `names.js` for posting; the page is now `top`, `tools`, `pieces` from the top down.

The cycle post has its symptoms on a tilted card in front with the ring behind it, laid out like the Cycle part of the showcase site, on request ("keep the same idea cause it needs to match the other post but look at this"), without the phone.
