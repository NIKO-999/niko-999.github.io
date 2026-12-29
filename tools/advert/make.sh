#!/bin/bash
# THE ADVERT, from nothing: tools/advert/make.sh <folder>      about three and a half hours on four cores
# Needs node with playwright, ffmpeg, and a Python with bpy, numpy, scipy and Pillow (PY=python). It can be stopped and started: a frame that is there is not drawn again.
set -e; T=$(cd "$(dirname "$0")" && pwd); mkdir -p "$1"; cd "$1"; P=${PY:-python3}; F="1080 1920"; export NODE_PATH=${NODE_PATH:-$(npm root -g)}
node "$T/phone-out.js"; node "$T/layers.js"; DPR=4 node "$T/screens.js" scr home,set,ring 90; DPR=4 node "$T/screens.js" scr sand 126
$P -c "from PIL import Image; Image.open('$T/../../ios-wrapper/assets/icons/AppIcon-Ember.png').convert('RGB').resize((600,600),Image.LANCZOS).save('icon.png')"; $P "$T/sandx.py"; $P "$T/music.py" music.wav
$P "$T/phone.py" d $F 14 Rd 0 84 1; $P "$T/phone.py" b $F 14 Rb 0 98 1; $P "$T/phone.py" c $F 14 Rc 0 74 1; $P "$T/phone.py" e $F 11 Re 168 262 1; $P "$T/phone.py" e $F 11 Re 0 96 1
$P "$T/grain-shot.py" $F 14 A 0 92 1; $P "$T/phone.py" e 864 1536 11 Re 96 168 1; $P "$T/phone.py" e 864 1536 9 Re 262 450 1; $P "$T/grain-shot.py" 864 1536 14 A 92 144 1
for i in 0 1 2 3; do $P "$T/cut.py" hi out 1080 $i 804 4 & done; wait
ffmpeg -y -framerate 30 -i out/%04d.png -i music.wav -c:v libx264 -preset slow -crf 16 -pix_fmt yuv420p -color_primaries bt709 -color_trc bt709 -colorspace bt709 -c:a aac -b:a 256k -movflags +faststart -shortest solva-new-look.mp4
