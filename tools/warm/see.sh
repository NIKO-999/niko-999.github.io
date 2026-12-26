# sh see.sh WxH pose... : pictures side by side
W=/tmp/claude-0/s/877591947951/scratchpad/warm; S=$1; shift; rm -f $W/v-*.png; NODE_PATH=$(npm root -g) timeout 110 node shot.js $W/v.png $S "$@" 2>&1 | grep -v "GL Driver"; python3 -c "
from PIL import Image;import glob
f=sorted(glob.glob('$W/v-*.png'),key=lambda x:int(x.split('-')[-1][:-4]));I=[Image.open(x).convert('RGB') for x in f];h=900;I=[i.resize((i.width*h//i.height,h),1) for i in I]
o=Image.new('RGB',(sum(i.width+6 for i in I),h),'#444');x=0
for i in I:o.paste(i,(x,0));x+=i.width+6
o.save('$W/see.png');print(o.size)"
