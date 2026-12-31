import sys,numpy as np
from PIL import Image,ImageFilter,ImageDraw,ImageFont
HEX=dict(c='#c3c9d4',u='#22e07f',r='#3b9dff',e='#8f6bff',l='#ffb52e',m='#ff3d80',h='#d93cf2',x='#ff5a2a');DH=dict(c='#5a1c0a',u='#c2340c',r='#ff5a14',e='#ff8a2a',l='#ffc860',m='#7fa4ff',h='#b040ff',x='#ff4a1a')
NM=dict(c='Common',u='Uncommon',r='Rare',e='Epic',l='Legendary',m='Mythic',h='Hidden',x='Festive');K=dict(c=.12,u=.3,r=.42,e=.52,l=.62,m=.75,h=.42,x=.65)
def rgb(h): return np.array([int(h[i:i+2],16) for i in(1,3,5)],float)/255
def one(src,o,t):
    im=Image.open(src).convert('RGBA');n=im.width;a=np.asarray(im).astype(float)/255;al=a[...,3:];c=a[...,:3]*al
    g=rgb((DH if o=='D' else HEX)[t]);y,x=np.mgrid[0:n,0:n]/n-.5;r=np.sqrt(x*x+(y+.0)**2)*2;gl=np.clip(1-r,0,1)**1.7*K[t]*.62
    bg=np.array([5,5,7])/255+gl[...,None]*g;out=bg*(1-al)+c
    pr=Image.fromarray((np.clip(np.where(a[...,:3].max(-1,keepdims=True)>.72,c,0),0,1)*255).astype('uint8'));sat=np.asarray(pr).astype(float)/255;ch=sat.max(-1)-sat.min(-1);pr=Image.fromarray((np.clip(sat*np.clip(ch*2.4,.12,1)[...,None],0,1)*255).astype('uint8'))
    for rad,s in((n*.012,.45),(n*.045,.55),(n*.11,.5)): out=1-(1-np.clip(out,0,1))*(1-np.asarray(pr.filter(ImageFilter.GaussianBlur(rad))).astype(float)/255*s)
    out+=np.random.default_rng(1).normal(0,.004,out.shape);return Image.fromarray((np.clip(out,0,1)*255).astype('uint8'))
def sheet(d,o,title,sub,path,W=1290):
    TI=ImageFont.truetype('/usr/share/fonts/opentype/inter/InterDisplay-SemiBold.otf',76);SU=ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-Regular.otf',33);LB=ImageFont.truetype('/usr/share/fonts/opentype/inter/Inter-SemiBold.otf',34)
    cw=W//2;H=250+4*(cw+18)+40;im=Image.new('RGB',(W,H),(5,5,7));q=ImageDraw.Draw(im);q.text((64,58),title,font=TI,fill=(245,245,247));q.text((66,158),sub,font=SU,fill=(152,152,160))
    for i,t in enumerate('curelmhx'):
        x,y=i%2*cw,236+i//2*(cw+18)
        try: m=one(f'{d}/{o}{t}.png',o,t).resize((cw,cw),Image.LANCZOS)
        except FileNotFoundError: continue
        im.paste(m,(x,y));cc=tuple(int(v*255) for v in rgb(HEX[t]));w=q.textlength(NM[t],font=LB);q.text((x+cw/2-w/2,y+cw-46),NM[t],font=LB,fill=cc)
    im.save(path)
if __name__=='__main__':
    d=sys.argv[1];o=Image.new('RGB',(8*300,len(sys.argv[2])*300),(5,5,7))
    for j,k in enumerate(sys.argv[2]):
        for i,t in enumerate('curelmhx'):
            try: o.paste(one(f'{d}/{k}{t}.png',k,t).resize((300,300)),(i*300,j*300))
            except FileNotFoundError: pass
    o.save(d+'/see.png')
