#!/bin/bash
# The showcase page, start to end: DIR=<work folder> PY=<a Python 3.13 with bpy in it> bash make.sh
cd "$(dirname "$0")" || exit 1; H=$PWD; D=${DIR:?a work folder}; mkdir -p "$D/raw" "$D/site"; export DIR=$D OUT=$D/raw
(cd ../appstore && node screens.js home,coach,trend & cd ../appstore && node screens.js cal,plans,cycle & cd ../appstore && node faces.js & wait); (cd "$D/raw" && node "$H/../ads/bar.js")
node screens.js friend,month & node screens.js graph,cards & node screens.js cyclelog,plan,photos & node screens.js describe & node screens.js mythics & wait; node medals.js st52,v10m,sq11; node medals.js ouroboros,v5m
for k in gold violet teal green pink graphite chocolate; do (cd ../appstore && SKIN=$k OUT=$D/raw/skin/$k node screens.js plans); done
node phones.js; $PY gym.py "$D/gym-T.png" 1080 1500 72; $PY gym.py "$D/gym-W.png" 1760 1000 60
(cd "$D" && $PY "$H/../watch/watch.py" raw/watch-set.png watch-front.png "5,-24,5" 1100 48 && $PY "$H/../watch/watch.py" raw/watch-rest.png watch-back.png "5,26,-6" 1000 48)
python3 assets.py "$D/site"; python3 medals.py "$D/site"; cp index.html page.css page.js ../iphone/phone3d.js ../../lift/three.min.js "$D/site/"; cp ../../solva/Inter.woff2 "$D/site/"
