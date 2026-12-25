# The plush characters, put away

Eight plush characters, and a look for Solva and Solva Food taken off the cream
one: wool for the surfaces, plum for Solva, gold for Solva Food, Gabarito for
headings. Asked for after Mallow's plush figures, seen on both apps' own screens
and turned down: "I don't like it but save it in the back". A brighter set
before it was "too cute" and is not kept.

**Neither app loads anything in here.** Nothing in it goes back into an app
unless it is asked for by name.

- `pictures/` is what was made. Oat, the cream one, is finished in four poses:
  curling a dumbbell, a barbell overhead, at a table, resting. The other seven
  are drafts. `pictures/screens/` is both apps wearing the look.
- `groom.py`, `props.py` and `figs.py` build the characters, `art.py` trims one
  for a screen.
- `look/` lays the look over the running apps and photographs them, on an
  invented record. It never writes to `lift/` or `fuel2/`.

Not finished: the welcome screens (they wait on `hero_solva` and `hero_food`),
`oat_five`, `oat_wait`, and the other seven at full size.

    pip install bpy numpy scipy scikit-image pillow     # Python 3.13
    python figs.py oat 800 1000 48 out 1                # name, width, height, samples, folder, cut out
    python art.py oat                                   # reads pictures/, writes look/art/
    node look/look.js out look/scenes.js home,rest      # needs playwright

A full-size character takes about six minutes, four at a time on four cores.
Gabarito is under the Open Font License, in `look/gabarito-LICENSE.txt`.
