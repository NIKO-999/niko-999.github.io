#!/bin/bash
# encode.sh <ad> <out.mp4> [dark]: cut/<ad>/0000.png ... into a film any phone will take, 30 frames a second, silent
# dark is for a soft light on a black page: more of the file goes to the darks and to the colour, and the fine grain is kept, or the light breaks into rings
Q=(-crf 17 -x264-params aq-mode=3 -maxrate 14M -bufsize 20M)
[ "$3" = dark ] && Q=(-crf 16 -x264-params "aq-mode=3:aq-strength=1.1:chroma-qp-offset=-4:no-dct-decimate=1:deadzone-inter=8:deadzone-intra=5:deblock=-2,-2" -maxrate 20M -bufsize 30M)
mkdir -p "$(dirname "$2")"
ffmpeg -v error -y -framerate 30 -i "cut/$1/%04d.png" -vf "scale=out_color_matrix=bt709:out_range=tv:flags=accurate_rnd+full_chroma_int,format=yuv420p" \
  -c:v libx264 -preset slow "${Q[@]}" -profile:v high -level 4.2 -g 60 \
  -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -movflags +faststart "$2.part.mp4" && mv "$2.part.mp4" "$2" && echo "$2 $(( $(stat -c %s "$2") / 1000 )) KB"
