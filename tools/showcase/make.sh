#!/bin/bash
# The showcase page, start to end: DIR=<work folder> PY=<a Python 3.13 with bpy in it> bash make.sh
cd "$(dirname "$0")" || exit 1; H=$PWD; D=${DIR:?a work folder}; mkdir -p "$D/raw" "$D/site" "$D/pair" "$D/wt"; export DIR=$D OUT=$D/raw
(cd ../appstore && node screens.js home,coach,trend & cd ../appstore && node screens.js plans,cycle & cd ../appstore && node faces.js & wait); (cd "$D/raw" && node "$H/../ads/bar.js")
node screens.js friend,cards & node screens.js photos,describe & node screens.js mythics & node pieces.js posters,sets,story & wait
OUT=$D/pair node pairs.js plan,deck,trend,graph,week,month & OUT=$D/pair node pairs.js friend,ring,versus,cycle,feel,hplans,hfriends & PW=384 PQ=1.5625 OUT=$D/pair node pairs.js log,coach & PW=330 PQ=1.8182 OUT=$D/pair node pairs.js home,sum & wait; M=1 node medals.js st52,fb7,sq11; M=1 node medals.js stormc,v5m
AS=turn FROM=136 M=310 node medals.js st52,v5m; AS=turn FROM=136 M=310 BREATH=1 node medals.js sq11,fb7,stormc
node phones.js; $PY gym.py "$D/gym-T.png" 1080 1500 72; $PY gym.py "$D/gym-W.png" 1760 1000 60
for f in set rest ready done; do (cd "$D" && PH=1.12 $PY "$H/../watch/watch.py" raw/watch-$f.png wt/b-$f.png "7,-19,5" 1100 32); done
python3 assets.py "$D/site"; python3 films.py "$D/site"; python3 medals.py "$D/site"; python3 board.py "$D/site"; cp index.html page.css page.js ../iphone/phone3d.js ../../lift/three.min.js "$D/site/"; cp ../../solva/Inter.woff2 "$D/site/"
