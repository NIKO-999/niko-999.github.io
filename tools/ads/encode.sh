#!/bin/bash
# encode.sh <ad> <out.mp4>: cut/<ad>/0000.png ... into a film any phone will take, 30 frames a second, silent
mkdir -p "$(dirname "$2")"
ffmpeg -v error -y -framerate 30 -i "cut/$1/%04d.png" -vf "scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p" \
  -c:v libx264 -preset slow -crf 17 -x264-params "aq-mode=3" -maxrate 14M -bufsize 20M -profile:v high -level 4.2 -g 60 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart "$2.part.mp4" && mv "$2.part.mp4" "$2" && echo "$2 $(( $(stat -c %s "$2") / 1000 )) KB"
