#!/bin/bash
# THE WHOLE PACKAGE: tools/instagram/make.sh <folder> [look]. About ten minutes on four cores.
# FPS=3 in front makes a rough draft in about a minute, to look at before the real one.
# Needs Playwright's Chromium, ffmpeg with libx264, and Python with Pillow and numpy.
set -e; cd "$(dirname "$0")"; mkdir -p "$1"; O=$(cd "$1" && pwd); export O LOOK=${2:-violet} FPS=${FPS:-30}; mkdir -p "$O/frames" "$O/video"
node posts.js $LOOK 5 "$O/raw/posts"; python3 finish.py "$O/raw/posts" "$O/posts" 1080 1440
node stills.js $LOOK 5.333333333333333 "$O/raw/stories"; python3 finish.py "$O/raw/stories" "$O/stories" 1080 1920
printf '%s\n' "reel 0 9.5" "reel 9.5 19" "reel 19 28.5" "reel 28.5 99" 3 1 2 5 4 6 7 8 | xargs -P 4 -L1 bash -c 'node film.js $0 $FPS 2.6666666666666665 "$O/frames/$0" ${1:-0} ${2:-99}'
python3 check.py "$O/frames"
# the bits are spent on the dark violet, so it stays smooth
printf '%s\n' reel 1 2 3 4 5 6 7 8 | xargs -P 3 -L1 bash -c 'ffmpeg -v error -y -framerate $FPS -i "$O/frames/$0/%05d.jpg" -vf "scale=in_range=pc:out_range=tv:in_color_matrix=bt601:out_color_matrix=bt709:flags=accurate_rnd+full_chroma_int,noise=c0s=1:c0f=t+u,format=yuv420p" -c:v libx264 -threads 2 -preset medium -crf 19 -x264-params aq-mode=3 -maxrate 12M -bufsize 18M -profile:v high -level 4.2 -g $((FPS*2)) -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart "$O/video/$0.mp4"'
rm -rf "$O/raw" "$O/frames"; ls -la "$O"/*
