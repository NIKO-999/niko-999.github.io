# bash sheet.sh WxH part,part:0.1,... [across] [height] -> $G/see.png
G=${G:-/tmp/claude-0/s/877591947951/scratchpad/glow}; O=$G/lk$$; NODE_PATH=$(npm root -g) timeout ${LIM:-100} node "$(dirname "$0")/look.js" $O $1 $2; python3 - $O "$2" ${3:-7} ${4:-600} ${OUTP:-$G/see.png} <<'P'
import sys,glob
from PIL import Image,ImageDraw
f=sorted(glob.glob(sys.argv[1]+'/*.png'));n=int(sys.argv[3]);h=int(sys.argv[4]);I=[Image.open(x).convert('RGB') for x in f];I=[i.resize((i.width*h//i.height,h),1) for i in I];w=max(i.width for i in I)+5;r=-(-len(I)//n);o=Image.new('RGB',(w*min(n,len(I)),r*(h+5)),'#555')
for k,i in enumerate(I):o.paste(i,(k%n*w,k//n*(h+5)))
o.save(sys.argv[5]);print(len(I),o.size)
P
