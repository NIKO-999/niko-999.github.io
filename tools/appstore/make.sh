#!/bin/bash
# The ten App Store photos, start to end. DIR=<work folder> PY=<a Python with bpy in it> bash make.sh [index.html to read the stickers from]
cd "$(dirname "$0")" || exit 1; H=$PWD; D=${DIR:?a work folder}; mkdir -p "$D/raw"; STK=$1; export OUT=$D/raw DIR=$D
node screens.js home,coach,trend & node screens.js cal,plans,split & node screens.js cycle,friends & wait
node faces.js & node stickers.js $STK & (cd "$D/raw" && node "$H/../ads/bar.js") & wait
cd "$D" && $PY "$H/../watch/watch.py" raw/watch-set.png watch-front.png "5,-24,5" 1300 64 && $PY "$H/../watch/watch.py" raw/watch-rest.png watch-back.png "5,26,-6" 1100 56
cd "$H" && node store.js phones && node store.js
