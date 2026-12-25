#!/bin/bash
# The three ads and the website's own: tools/ads/make.sh <folder>. About forty minutes, nearly all of it the 3D phone.
# Needs node with playwright, ffmpeg, and a Python with bpy, numpy, pillow and opencv-python-headless (PY=/path/to/python in front to name it).
set -e
T="$(cd "$(dirname "$0")" && pwd)"; OUT="${1:?a folder to make them in}"; PY="${PY:-python3}"; mkdir -p "$OUT"; cd "$OUT"; mkdir -p fonts raw3 film w 3d cut
[ -f fonts/newsreader-latin-opsz-normal.woff2 ] || { (cd fonts && npm pack --silent @fontsource-variable/newsreader >/dev/null && tar -xzf fontsource-variable-newsreader-*.tgz && cp package/files/newsreader-latin-opsz-{normal,italic}.woff2 package/LICENSE .); }

# the app: its screens, and it being used
node "$T/bar.js"; node "$T/site.js"; node "$T/words.js" w & (node "$T/site.js" film 2 0 & node "$T/site.js" film 2 1 & wait) & (node "$T/words.js" film 2 0 & node "$T/words.js" film 2 1 & wait) & wait
export OUT=raw3
node "$T/grab.js" dark violet rest,trend & node "$T/grab.js" light solvas home & node "$T/grab.js" light pink cal & wait
node "$T/grab.js" dark ember trend & node "$T/grab.js" light teal lib & LONG=1 node "$T/grab.js" dark violet badges:Legendary & wait
node "$T/reel.js" session film/session & node "$T/reel.js" trend film/trend & wait

# the phone: its sharp poses, then the ones that move
"$PY" "$T/jobs.py"; "$PY" "$T/phone.py" 3d/ta.j 3d/flat.j 3d/pair.j 3d/site.j
"$PY" "$T/turn.py" 3d/open.j 1 0 & "$PY" "$T/turn.py" 3d/rise.j 1 0 & wait
"$PY" "$T/turn.py" 3d/site-rise.j 2 0 & "$PY" "$T/turn.py" 3d/site-rise.j 2 1 & wait

# the pictures and the films
"$PY" "$T/stills.py" done; "$PY" "$T/site.py" stills done
for ad in crossed colours pair; do for k in 0 1 2 3; do "$PY" "$T/film.py" $ad 4 $k & done; wait; done
for k in 0 1 2 3; do "$PY" "$T/site.py" 4 $k & done; wait
"$T/encode.sh" crossed done/video/1-just-solva.mp4 & "$T/encode.sh" colours done/video/2-beat-last-time.mp4 & "$T/encode.sh" pair done/video/3-what-to-lift.mp4 & "$T/encode.sh" site done/video/solves-that.mp4 dark & wait
