#!/bin/bash
# The three ads, and the first of them again in the website's look and the app's seven colours: tools/ads/make.sh <folder>. About three quarters of an hour, nearly all of it the 3D phone.
# Needs node with playwright, ffmpeg, and a Python with bpy, numpy, pillow and opencv-python-headless (PY=/path/to/python in front to name it).
set -e
T="$(cd "$(dirname "$0")" && pwd)"; OUT="${1:?a folder to make them in}"; PY="${PY:-python3}"; mkdir -p "$OUT"; cd "$OUT"; mkdir -p fonts raw3 film w 3d cut
ALL="violet gold graphite ember green teal pink"; four() { for c in $ALL; do for k in $1; do echo "$c $k"; done; done | xargs -P4 -L1 bash -c "$2"; }; export T PY   # four jobs at a time, over every colour
[ -f fonts/newsreader-latin-opsz-normal.woff2 ] || { (cd fonts && npm pack --silent @fontsource-variable/newsreader >/dev/null && tar -xzf fontsource-variable-newsreader-*.tgz && cp package/files/newsreader-latin-opsz-{normal,italic}.woff2 package/LICENSE .); }

# the app: its screens, and it being used
node "$T/bar.js"; node "$T/words.js" w & (node "$T/words.js" film 2 0 & node "$T/words.js" film 2 1 & wait) & wait
export OUT=raw3
node "$T/grab.js" dark violet rest,trend & node "$T/grab.js" light solvas home & node "$T/grab.js" light pink cal & wait
node "$T/grab.js" dark ember trend & node "$T/grab.js" light teal lib & LONG=1 node "$T/grab.js" dark violet badges:Legendary & wait
node "$T/reel.js" session film/session & node "$T/reel.js" trend film/trend & wait
for c in $ALL; do [ $c = violet ] || echo $c; done | xargs -P3 -L1 bash -c 'SKIN=$0 node "$T/reel.js" session film/session-$0; node "$T/grab.js" dark $0 rest'
four 0 'node "$T/site.js" $0'; four "0 1" 'node "$T/site.js" $0 film 2 $1'

# the phone: its sharp poses, then the ones that move
"$PY" "$T/jobs.py"; "$PY" "$T/phone.py" 3d/ta.j 3d/flat.j 3d/pair.j 3d/site.j
"$PY" "$T/turn.py" 3d/open.j 1 0 & "$PY" "$T/turn.py" 3d/rise.j 1 0 & wait
"$PY" "$T/turn.py" 3d/site-rise.j 2 0 & "$PY" "$T/turn.py" 3d/site-rise.j 2 1 & wait

# the pictures and the films
"$PY" "$T/stills.py" done; four 0 '"$PY" "$T/site.py" $0 stills done'
for ad in crossed colours pair; do for k in 0 1 2 3; do "$PY" "$T/film.py" $ad 4 $k & done; wait; done
four "0 1 2 3" '"$PY" "$T/site.py" $0 4 $1'
"$T/encode.sh" crossed done/video/1-just-solva.mp4 & "$T/encode.sh" colours done/video/2-beat-last-time.mp4 & "$T/encode.sh" pair done/video/3-what-to-lift.mp4 & wait
for c in $ALL; do "$T/encode.sh" site-$c done/video/just-solva-$c.mp4 dark; done

# the second ad told that way, over the same phone and the same films of the app
export SAYS=solves
four 0 'node "$T/site.js" $0'; four "0 1" 'node "$T/site.js" $0 film 2 $1'; four 0 '"$PY" "$T/site.py" $0 stills done'
four "0 1 2 3" '"$PY" "$T/site.py" $0 4 $1'
for c in $ALL; do "$T/encode.sh" solves-$c done/video/solves-that-$c.mp4 dark; done

# the favourite with a second half: the plans come out of the phone and go round it
export SAYS=plans
for c in $ALL; do echo $c; done | xargs -P3 -L1 node "$T/plans.js"; for c in $ALL; do echo $c; done | xargs -P3 -L1 node "$T/describe.js"
"$PY" "$T/swing.py" 3d/plans.j 2 0 & "$PY" "$T/swing.py" 3d/plans.j 2 1 & wait
four 0 'node "$T/site.js" $0'; four "0 1" 'node "$T/site.js" $0 film 2 $1'; four 0 '"$PY" "$T/site.py" $0 stills done'
four "0 1 2 3" '"$PY" "$T/site.py" $0 4 $1'
for c in $ALL; do "$T/encode.sh" plans-$c done/video/solvas-got-you-$c.mp4 dark; done
