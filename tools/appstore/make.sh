#!/bin/bash
# The ten App Store photos, start to end, in about five minutes. DIR=<work folder> PY=<a Python with bpy in it> bash make.sh
cd "$(dirname "$0")" || exit 1; H=$PWD; D=${DIR:?a work folder}; mkdir -p "$D/raw"; export OUT=$D/raw DIR=$D
# sharp enough to be cut up and made larger. The ones laid on by their light are taken with the page's own light out (PLAIN)
DPR=5 node screens.js coach & DPR=6 node screens.js split,symptoms & DPR=6 node screens.js streak & wait
DPR=6 PLAIN=1 node screens.js cycle,trend & DPR=5 PLAIN=1 node screens.js friends & node faces.js & node stickers.js & (cd "$D/raw" && node "$H/../ads/bar.js") & wait
python3 -c "from PIL import Image; import sys; Image.open(sys.argv[1]).save(sys.argv[2])" ../site-next/site/img/c-table.webp "$D/raw/card.png"
python3 -c "
import sys; from fontTools.ttLib import TTFont; from fontTools.varLib.instancer import instantiateVariableFont as I
f = I(TTFont(sys.argv[1]), {'wght': 800}); f.flavor = None; f.save(sys.argv[2])" ../../arc/fonts/Inter.woff2 "$D/inter800.ttf"
FONT=$D/inter800.ttf SIZE=3.45,2.9 $PY sand.py "$D/sand.png" "150/× 9" "-5,-24,3" 2640 40 && $PY sand.py "$D/icon.png" ../../ios-wrapper/assets/icons/AppIcon-Ember.png "-5,-18,3" 1320 48 && PH=1 $PY ../watch/watch.py "$D/raw/watch-set.png" "$D/watch-front.png" "5,-24,5" 1700 56
node store.js phones && node store.js
