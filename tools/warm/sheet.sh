# sh sheet.sh WxH[xD] x,x,x [across]  -> see.png
W=/tmp/claude-0/s/877591947951/scratchpad/warm; O=$W/lk$$; NODE_PATH=$(npm root -g) timeout ${LIM:-105} node "$(dirname "$0")/look.js" $O $1 $2; python3 - $O "$2" ${3:-8} ${4:-430} <<'P'
import sys,glob
from PIL import Image,ImageDraw
f=sorted(glob.glob(sys.argv[1]+'/*.png'));n=int(sys.argv[3]);h=int(sys.argv[4]);I=[Image.open(x).convert('RGB') for x in f];I=[i.resize((i.width*h//i.height,h),1) for i in I];w=max(i.width for i in I)+5;r=-(-len(I)//n);o=Image.new('RGB',(w*min(n,len(I)),r*(h+5)),'#555');X=sys.argv[2].split(',')
for k,i in enumerate(I):o.paste(i,(k%n*w,k//n*(h+5)));ImageDraw.Draw(o).text((k%n*w+4,k//n*(h+5)+3),X[int(f[k][-7:-4])],fill='#0f0')
o.save('/tmp/claude-0/s/877591947951/scratchpad/warm/see.png');print(len(I),o.size)
P
