# The gold standard for Solva's medals and badges

Read this before making or changing any medal or badge in Solva, festive or not.

The six holiday badges and the eleven Christmas medals, made in December 2026, are the standard. The owner said:

> "those will be a gold standard. That is the standard that we want to keep, even when bringing in new medals. Like, those are some of the best medals I've ever seen."

![All seventeen](medals-standard.webp)

A new medal is done when it can be put in that picture and nobody would pick it out as the newer or cheaper one.

This is a standard for **quality**, not a theme. A summer medal should not have snow on it. It should be as solid, as rich and as alive as these.

## What the owner turned down, and why

| Turned down | In their words | What it means |
|---|---|---|
| Flat medallions hanging on ribbons | "No I want it to be like the ice globe", "Like 3D" | A medal is a **thing**, not a disc with a picture on it |
| The right shapes in pale, matte colour | "I meant like the quality of [the] real badge" | Good modelling is not enough. The **finish** makes it precious instead of a toy |

They also asked for time to be taken over it, and for a second agent to check the quality. Do both.

## The look

1. **A solid object.** Modelled all the way round, worth turning, with real depth. No flat cards and no pictures stuck on a coin.
2. **One clear idea.** You know what it is from its outline at shelf size (76 px), before you see any detail.
3. **Deep colour under gloss.** Navy, emerald, dark red, royal purple: a dark base colour under a hard clear coat. Pale colour, or colour lit from inside, reads as plastic.
4. **Real polished gold.** On rims, bands, beads, stars and caps. It needs dark and bright reflections in it, not flat yellow. Every medal has some.
5. **Stones and glass where they belong.** Cut facets, a few of them, as accents.
6. **Fine detail that rewards a close look.** Beads along a band, stars round a stand, icing, stitching.
7. **A few strong colours.** Usually one deep colour, gold and one accent.
8. **A stand, when the thing would stand on something.** The globe's kind: lacquer between two gold rings, with gold stars round it. Things that hang or float have none.
9. **The day it was won, on a gold plate at the back.** Always readable, with nothing crossing it.

## How it behaves

- **It moves by itself**, quietly: a flame, a turning star, drifting snow.
- **A tap makes it do its own thing**, and no two medals do the same. The gingerbread man waves, the bells ring, the presents hop apart.
- **It settles back exactly where it was.** A second tap in the middle never makes it jump.

## How they are built

Everything is in `lift/index.html`, in three.js, with no model files and no downloads.

- `BD_SCENE` holds the six holiday badges, `XM_SCENE` the eleven medals. **Start by reading `xmaseve` (the globe) and `XM_SCENE.tree`.**
- `fvKit` is the shared kit and `xmKit` adds to it. Use them, so a new medal has the same materials:

| Helper | Gives you |
|---|---|
| `K.enam(colour)` | deep lacquer under a clear coat |
| `K.gold`, `K.goldS`, `K.silver` | polished gold, satin gold, silver |
| `K.stone(colour)` | a cut stone |
| `K.stand(colour, radius, y)` | the globe's kind of stand, with the date plate on it |
| `K.plate(...)` | the date plate alone |
| `K.mat(colour, metal, rough, extra)` | anything else, already balanced for the studio light |
| `K.many(...)` | hundreds of one thing in a single draw |
| `K.sweep`, `K.cut`, `K.turn`, `K.block`, `K.tube` | the shapes most things are made from |
| `K.hit`, `K.wob`, `K.spin`, `K.up`, `K.burst` | what happens on a tap |
| `K.fit(scale, y)` | sizes the finished thing to the frame |

`A.hi` is true for the big version you open and false for the small moving one on the shelf. Use fewer parts when it is false.

## Mistakes already made, so they are not made again

- **Big flat glossy faces flash white as they turn.** The gingerbread man went chalky all at once because his whole front faces one way. Give wide flat faces a nearly matte finish and keep the shine for curves and small parts.
- **Colours come out pastel** if a non-metal takes the full studio light. `K.mat` already allows for it, so don't build materials by hand.
- **Glow hides the shadows.** Keep `emissive` very low except on real lights, such as a flame.
- **Judging the shape alone.** The first set was approved on its shapes and still looked like toys. Always judge next to the real badges.
- **Building behind the unlock card.** It held the card up by four seconds after a workout. `bdLiveWait` prevents that, so leave it in.
- **An old shelf picture stays on people's phones** unless its address changes. See step 6 below.

## Making a new one

1. **Pick the object and its tap** before writing any code. One idea, one outline, one reaction that nothing else has.
2. **Build it with the kit**, starting from the closest one that already exists.
3. **Put it beside the standard.** With `python3 -m http.server 8977` running in the repo root:

   ```
   node tools/badge-compare.js out.png --ids xmaseve,xmas,xmtree,xmbauble,YOUR_ID
   ```

   Look at the picture. Then do it again from the side (`--turn 1.57`), the back (`--turn 3.4`), on white (`--bg '#ffffff'`), during a tap (`--tap 0.5`) and at every tenth of a turn or so, for white flashes.
4. **Fix it and look again** until it belongs. Expect several rounds.
5. **Have another agent review it** against this file. Ask it to score each medal with the snow globe as a 9. Anything under 8 goes back.
6. **Make its shelf pictures**, won and not yet won. This makes them for that one badge only:

   ```
   OUT_DIR=/tmp/stills ONLY='^YOUR_ID$' node tools/badge-stills-render.js earned
   OUT_DIR=/tmp/stills ONLY='^YOUR_ID$' node tools/badge-stills-render.js locked
   MERGE=1 python3 tools/make-badge-stills.py /tmp/stills
   ```

   If you changed one that people already have, also raise its `s1` or `s2` in both `bdKey` and `bdStaticUrl`. Never raise `BD_VER` for this: it makes every phone fetch every badge again.
7. **Test it.** `tests/liftfit.js` checks that the festive ones and the medals are solid, move, answer a tap and settle. Add the new one there. Raise the cache number in `lift/sw.js`.
8. **Show the owner a picture beside the snow globe** before it goes live, and say plainly if it hasn't been tried on a real iPhone.

## Ready to show?

- [ ] You can tell what it is at 76 px
- [ ] It belongs beside the snow globe, on black and on white
- [ ] Deep colour, real gold, dark shadows
- [ ] Good from the side and the back, and the date can be read
- [ ] No white flash anywhere in a full turn
- [ ] Nothing pokes through, has a hole in it or is cut off by the frame, at rest or tapped
- [ ] It has its own tap, and it settles back
- [ ] The not-yet-won picture is fully grey
- [ ] Up to about 87,000 triangles when opened and 24,000 on the shelf, the most any medal uses now
- [ ] Another agent has scored it 8 or more

## Don't break these

- **Nobody loses a medal they have won.** Ids never change once they have shipped. The Christmas medals still use their old sticker names for this reason.
- **The holiday badges say ??? until they are won**, so the day stays a surprise. The Christmas medals say how to win them.
- **Say nothing is live until it is.** iPhones only get new medals in a new TestFlight or App Store build.
