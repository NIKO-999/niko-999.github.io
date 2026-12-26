# the page as a film, scrolled at an easy pace: sh film.sh <out.mp4>   1080 x 1920, 30 a second
W=/tmp/claude-0/s/877591947951/scratchpad/warm; F=$W/film; rm -rf "$W/film"; mkdir -p $F; D=$(dirname "$0")
python3 - > $W/xs.txt <<'P'
# seconds: where the page is. It eases off wherever there is something to read, as a thumb does
import numpy as np
K=[(0,0),(2.2,.12),(3.6,1.08),(6.2,1.32),(7.4,1.44),(8.6,1.50),(9.8,1.64),(11,1.72),(12.2,1.86),(13.4,2.13),(14.6,2.21),(15.6,2.35),(16.6,2.41),(17.6,2.55),(18.6,2.60),(19.6,2.74),(20.8,2.86),(22,3.0),(23.6,3.28),(25.6,3.44),(27.4,3.66),(29,4.14),(32,4.74),(33.6,5.1),(36,5.42),(38,5.8),(39.6,6.2),(41,6.5),(44,6.86),(45.6,7.16),(47,7.42),(49.4,7.78),(50.4,7.97),(50.45,9.0),(53.4,9.46),(56,9.9),(58,10)]
from scipy.interpolate import PchipInterpolator as P
t=np.arange(0,58,1/30);x=np.where(t<50.42,P([a for a,b in K[:33]],[b for a,b in K[:33]])(np.minimum(t,50.4)),P([a for a,b in K[33:]],[b for a,b in K[33:]])(np.clip(t,50.45,58)))
print(' '.join('%.5f:%.4f'%(a,b) for a,b in zip(x,t)))
P
for k in 0 1 2 3; do NODE_PATH=$(npm root -g) node $D/film.js $F $k 4 $W/xs.txt & done; wait; ls $F | wc -l
ffmpeg -v error -y -framerate 30 -i $F/%04d.jpg -c:v libx264 -crf 17 -preset medium -pix_fmt yuv420p -vf "scale=1080:1920:flags=lanczos:out_color_matrix=bt709:out_range=tv" -colorspace bt709 -color_primaries bt709 -color_trc bt709 -movflags +faststart "$1"; echo FINISHED
