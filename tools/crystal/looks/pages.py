import sys,os,cv2,numpy as np
from PIL import Image,ImageDraw,ImageFont
from tpost import one,HEX
F='/usr/share/fonts/opentype/inter/';D=lambda n,s:ImageFont.truetype(F+n+'.otf',s)
N=[('Now','What’s in the app today'),('Cut like a gem','Flat cut faces that catch the light as it turns'),('Sand inside','Filled with Solva’s own sand. Rarer means fuller'),('In a globe','The crystal in glass, with sand drifting round it'),('Lit edges','Solid black glass, only the lines lit. Rarer means more lines'),('Cracked open','Black stone with its light breaking through'),('Set in a block','Like a real trophy, the light held inside clear glass'),('Floating','Held in the air by its own light. Rarer means more shards'),('Grown from crystal','Rough crystal growing round its foot. Rarer means more'),('Sheets of glass','Thin sheets one behind another, each edge lit'),('Two colours','A second colour coming down from the top'),
('Made of sand','No glass at all, just sand, blowing off the top'),('Lines of light','Standing lines, like your week on Home'),('Liquid light','Filled with glowing liquid and bubbles. Rarer means fuller'),('Smoke inside','Glowing smoke curling in the glass'),('Broken apart','In pieces, held together by its light. Rarer means more pieces'),('Built from blocks','One small block at a time, like training'),('Frosted ice','Frosted glass with snow on its edges'),('Neon tube','One bent glass tube, lit. Rarer means more tubes'),('On water','Standing in still water, ripples round it'),('Cut into stone','A black stone with the light coming through')]
NM=dict(c='Common',u='Uncommon',r='Rare',e='Epic',l='Legendary',m='Mythic');BG=(5,5,7)
C={}
def pic(o,t,w):
    p=f"ten/{'hero' if t=='e' else 'rest'}/{o}-{t}.exr"
    if not os.path.exists(p): return Image.new('RGB',(w,w),BG)
    if p not in C: C[p]=one(p,t)
    a=C[p];return Image.fromarray(cv2.resize(a,(w,w),interpolation=cv2.INTER_AREA if w<a.shape[0] else cv2.INTER_CUBIC))
def fade(im,k=.10):   # a picture's square never shows on the page
    n=im.width;x=np.minimum(np.arange(n),np.arange(n)[::-1])/(n*k);a=np.clip(x,0,1);a=a*a*(3-2*a);m=np.minimum.outer(a,a);return Image.fromarray((m*255).astype('uint8'))
def put(P,im,xy): P.paste(im,xy,fade(im))
def cen(q,x,y,s,f,c): q.text((x-q.textlength(s,font=f)/2,y),s,font=f,fill=c)
def page(o,path):
    W,H=1290,2160;P=Image.new('RGB',(W,H),BG);q=ImageDraw.Draw(P);a,b=N[o]
    q.text((72,84),f'{o}. {a}',font=D('InterDisplay-SemiBold',84),fill=(246,246,248));q.text((75,196),b,font=D('Inter-Regular',35),fill=(158,158,166))
    put(P,pic(o,'e',1000),(145,262));cen(q,645,1206,'Epic',D('Inter-SemiBold',34),tuple(int(HEX['e'][i:i+2],16) for i in(1,3,5)))
    for i,t in enumerate('curlm'):
        w=430;x,y=((i*430),1262) if i<3 else (215+(i-3)*430,1690);put(P,pic(o,t,w),(x,y));cen(q,x+w/2,y+w-34,NM[t],D('Inter-SemiBold',30),tuple(int(HEX[t][j:j+2],16) for j in(1,3,5)))
    P.save(path)
def over(path,L=(0,1,2,3,4,5,6,7,8,9,10),head='Ten looks, one flame'):
    W=1290;c=430;P=Image.new('RGB',(W,190+4*(c+96)+30),BG);q=ImageDraw.Draw(P);q.text((60,70),head,font=D('InterDisplay-SemiBold',76),fill=(246,246,248))
    for n,o in enumerate(L):
        r,k=divmod(n,3);x=k*c+(c//2 if n>8 else 0);y=196+r*(c+96);put(P,pic(o,'e',c),(x,y));cen(q,x+c/2,y+c-2,('Now' if o==0 else f'{o}. {N[o][0]}'),D('Inter-SemiBold',33),(150,150,158) if o==0 else (240,240,243))
    P.save(path)
if __name__=='__main__':
    os.makedirs('ten/out',exist_ok=True)
    for a in sys.argv[1:]:
        over('ten/out/0-all-ten.png') if a=='0' else over('ten/out/10b-ten-more.png',(0,*range(11,21)),'Ten more') if a=='00' else page(int(a),f"ten/out/{a}-{N[int(a)][0].lower().replace(' ','-').replace('’','')}.png")
