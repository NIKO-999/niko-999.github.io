import os,cv2,numpy as np,sys
from PIL import Image,ImageDraw,ImageFont
import tpost
F='/usr/share/fonts/opentype/inter/';D=lambda n,s:ImageFont.truetype(F+n+'.otf',s);BG=(5,5,7)
HX={1:'#ff5a5a',2:'#7c6cff',3:'#ff5a5a',4:'#a24bff',5:'#ff3d80'}
N={1:('Crystal in gold','Held in real gold, with gold beads and small stones'),2:('Every colour','A clear diamond with the whole rainbow in it'),3:('Black armour','Black plates, with fire showing between them'),4:('Galaxy inside','Solva’s sand as stars, in clear glass'),5:('Broken free','It breaks its stand and floats up off it')}
T={'kb':'5M kg','planet':'10M kg','flame':'52 weeks','snake':'2 years'};H={1:'snake',2:'planet',3:'kb',4:'planet',5:'kb'};C={}
def pic(o,n,w,big=False):
    p=f"{'mh' if big and os.path.exists(f'mh/{o}-{n}.exr') else 'ms'}/{o}-{n}.exr"
    if p not in C: tpost.HEX['m']=HX[o];C[p]=tpost.one(p,'m')
    a=C[p];return Image.fromarray(cv2.resize(a,(w,w),interpolation=cv2.INTER_AREA if w<a.shape[0] else cv2.INTER_CUBIC))
def fade(n,k=.08): x=np.minimum(np.arange(n),np.arange(n)[::-1])/(n*k);a=np.clip(x,0,1);a=a*a*(3-2*a);return Image.fromarray((np.minimum.outer(a,a)*255).astype('uint8'))
def put(P,im,xy): P.paste(im,xy,fade(im.width))
def cen(q,x,y,s,f,c): q.text((x-q.textlength(s,font=f)/2,y),s,font=f,fill=c)
def page(o):
    P=Image.new('RGB',(1290,1830),BG);q=ImageDraw.Draw(P);q.text((72,84),f'{o}. {N[o][0]}',font=D('InterDisplay-SemiBold',84),fill=(246,246,248));q.text((75,196),N[o][1],font=D('Inter-Regular',36),fill=(165,165,173));put(P,pic(o,H[o],1060,True),(115,262))
    for i,n in enumerate([n for n in T if n!=H[o]]): put(P,pic(o,n,430),(i*430,1330));cen(q,i*430+215,1752,T[n],D('Inter-SemiBold',30),(200,200,206))
    P.save(f"mout/{o}-{N[o][0].lower().replace(' ','-')}.png")
def over():
    P=Image.new('RGB',(1290,1660),BG);q=ImageDraw.Draw(P);q.text((60,70),'Five looks for Mythic',font=D('InterDisplay-SemiBold',80),fill=(246,246,248))
    a=Image.open('../../../lift/bd/v5m.webp').convert('RGBA');w=430;a=a.resize((w-70,w-70),Image.LANCZOS)
    for i in range(6):
        x,y=(i%2)*645+20,200+(i//2)*475
        if i==0: P.paste(a,(x+122,y+35),a)
        else: put(P,pic(i,'kb',430),(x+87,y))
        cen(q,x+302,y+424,'Now' if i==0 else f'{i}. {N[i][0]}',D('Inter-SemiBold',33),(150,150,158) if i==0 else (240,240,243))
    P.save('mout/0-all.png')
if __name__=='__main__': os.makedirs('mout',exist_ok=True);over();[page(o) for o in N]
