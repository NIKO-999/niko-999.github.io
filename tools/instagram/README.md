# The Instagram package

Solva's website (`solva/`), filmed at Instagram's sizes. Nothing is redrawn: `cam.js` opens the site's own page, shows one scene at a chosen moment and photographs it, so when the site changes the package is made again and matches.

    tools/instagram/make.sh <folder> [look]

- **posts**: 17 pictures, 1080 x 1440, the shape of a profile grid. 01 to 10 are one swipe post, with a single light running behind all ten (`S.strip`), and 11 to 17 stand alone.
- **video/reel**: the site scrolled by a steady hand, 38 seconds, silent. `cuts.js` is its timing: which scene, and how far through it, at each second.
- **video/1 to 8** and **stories**: a clip and a still of each story, 1080 x 1920, every headline below the account name.

The look is any of the seven colours. Solvas has no globe, so it would need a timing of its own.

Four things that cost a retake:

- Use a screen that is really sharp (`--force-device-scale-factor`). A pretended one draws everything tilted in 3D at a third of the size and stretches it.
- Draw each layer in one piece (`--default-tile-width`), or a wide soft shadow shows square joins.
- Give it memory and wait (`--force-gpu-mem-available-mb`, `--run-all-compositor-stages-before-draw`, and `still`, which takes a picture until two in a row match). Hurried, it left out the front phone about one time in eight.
- The page's clock is taken in hand (`TICK`), so a frame is the same every time it is taken.

One credit is part of the pictures. The anatomy pictures are BodyParts3D, (c) The Database Center for Life Science, CC BY-SA 2.1 JP, whose licence asks for it: the plans keep that line, and so do the captions of anything that shows them. The small line under the site's globe that says where the gym numbers come from is left off the pictures, the videos and the captions, on request. It stays on the site, which is where the numbers can be checked.
