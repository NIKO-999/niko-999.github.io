# Solva, coming soon to Google Play

An 18.6 second story, 1080 by 1920, with sound. A teaser of another app was the inspiration, not the copy:
the foil up close, the card drawn in lines, the light catching from the mark outwards, the card turning over to
Google Play, then turning once more into the icon, with the name sliding out and one line under it.

Run in this folder, in this order:

    node shapes.js ../../..      # the mark and Google's triangle as pictures
    python3 outline.py ../../glow/site/Inter.woff2
    python3 geo.py               # everything on the card, as outlines and as distances to an edge
    node ground.js               # the icon's own ground
    node name.js 36.38           # the name and the line under it
    python3 sound.py s.wav
    PART=0/3 python3 film.py hi 1080 64 all   # and 1/3, 2/3

`card.py` is the light: a flat card needs no ray tracer, so it is one shader and a frame takes seconds.
`scene.py` is when everything happens. Needs moderngl, fonttools, skia-pathops, opencv, scipy and ffmpeg.
Letters have to have their overlaps removed (fontTools `removeOverlaps`) or they come out with holes in them.
"Coming soon" is only at the end, under the name.
