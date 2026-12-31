# Twenty looks for the crystal medals

Drawn in Blender on 31 December 2026, after "variations that are very similar that match our theme" and then "10 more". Each is the same six things, one for every rarity, so only the look differs. Picked: 1 and 10 together (cut like a gem, two colours), then the smoke of 14 as well, kept inside the light: that is what the app draws now.

1 cut like a gem, 2 sand inside, 3 in a globe, 4 lit edges, 5 cracked open, 6 set in a block, 7 floating, 8 grown from crystal, 9 sheets of glass, 10 two colours, 11 made of sand, 12 lines of light, 13 liquid light, 14 smoke inside, 15 broken apart, 16 built from blocks, 17 frosted ice, 18 neon tube, 19 on water, 20 cut into stone. 0 is the look before.

    TH=1 python3 ten2.py ten/hero 1000 36 3:e      # look 3, the Epic one, large
    TH=1 python3 ten2.py ten/rest 560 24 3:c 3:u 3:r 3:l 3:m
    python3 pages.py 3                             # its page, into ten/out

Needs `bpy`, `shapely`, `scipy`, `opencv` and `OpenEXR`. These are pictures: the app draws its own in three.js (`crKit`).
