# Twenty looks for the crystal medals

Drawn in Blender on 31 December 2026, after "variations that are very similar that match our theme" and then "10 more". Each is the same six things, one for every rarity, so only the look differs. Picked: 1 and 10 together (cut like a gem, two colours), then the smoke of 14 as well, kept inside the light: that is what the app draws now.

1 cut like a gem, 2 sand inside, 3 in a globe, 4 lit edges, 5 cracked open, 6 set in a block, 7 floating, 8 grown from crystal, 9 sheets of glass, 10 two colours, 11 made of sand, 12 lines of light, 13 liquid light, 14 smoke inside, 15 broken apart, 16 built from blocks, 17 frosted ice, 18 neon tube, 19 on water, 20 cut into stone. 0 is the look before.

    TH=1 python3 ten2.py ten/hero 1000 36 3:e      # look 3, the Epic one, large
    TH=1 python3 ten2.py ten/rest 560 24 3:c 3:u 3:r 3:l 3:m
    python3 pages.py 3                             # its page, into ten/out

Needs `bpy`, `shapely`, `scipy`, `opencv` and `OpenEXR`. These are pictures: the app draws its own in three.js (`crKit`).

## Five for the Mythics

Drawn on 1 January 2027, after "how can we make mythics look with the new badges idea ... I want them to look better than every other one". Each on the same four: 5M kg, 10M kg, 52 weeks and 2 years. 1 crystal in gold, 2 every colour, 3 black armour, 4 galaxy inside, 5 broken free. 0 is a Mythic drawn just as the other crystals are. Not picked yet, and nothing in the app is changed.

    TH=1 python3 myth.py ms 540 20 3:kb 3:planet 3:flame 3:snake
    TH=1 python3 myth.py mh 900 30 3:kb
    python3 mpage.py    # the pages, into mout

Five more looks for the same medals, 6 to 10, are in `five-more.py` (see its first lines) and `five-more.webp`: frozen, made of sand, liquid metal, lightning inside, marble and gold. Shown on 1 January 2027 and not in the app.
