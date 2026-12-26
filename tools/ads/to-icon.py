"""TWO PHONES BECOME THE ICON, in one move inwards (docs/BEST-FEATURES.md, "Always: a clean finish into the icon").
It paints over frames already filmed: it is the working script from the first video that did it, so its folders and frame numbers are that video's own.
Needs numpy, scipy and Pillow, and D set to a folder holding:
  vid/outs/0720.jpg   the last frame with both phones in it
  vid/outq/NNNN.jpg   the same frames with the phones hidden, and the icon and name arriving
  vid/geo3.txt        for each frame, where the page puts the icon, and for 720 the outline of each phone, in pixels
  ideas4/icon.webp    the icon
Run: python3 to-icon.py 721 722 ... 780
How it works: each phone's outline is blended into its half of the mark as a distance field, so it flows; the size only ever goes down; the bar then grows in from both plates, and the tile comes in behind."""
import json,os,sys,numpy as np
from PIL import Image,ImageDraw
from scipy.ndimage import distance_transform_edt as edt,gaussian_filter as gf,shift as sh
D=os.environ['D'];V=D+'/vid/';OUT=V+'outu/';os.makedirs(OUT,exist_ok=True)
g={}
for l in open(V+'geo3.txt'):
    a=json.loads(l);g[a[0]]=a[1]
W,H=1080,1920;B=760;CX,CY=540.,960.
ic=Image.open(D+'/ideas4/icon.webp').convert('RGB')
big=np.asarray(ic.resize((B,B),Image.LANCZOS)).astype(np.float32)
soft=np.clip((big.min(2)-120)/110,0,1)                       # the mark
hard=gf((big.min(2)>110).astype(np.float32),3)>.02          # with its fringe
bgc=big.copy();w=(~hard).astype(np.float32)
for s in(60,30,14):                                          # the tile with no mark on it
    f=np.stack([gf(big[...,c]*w,s) for c in range(3)],2)/np.maximum(gf(w,s),1e-4)[...,None];bgc[hard]=np.where(np.maximum(gf(w,s),0)[...,None]>.02,f,bgc)[hard]
bgc=np.where(gf(hard.astype(np.float32),5)[...,None]>.02,np.stack([gf(bgc[...,c],6) for c in range(3)],2),bgc)
def sdf(m):return edt(~m)-edt(m)
def place(a,x,y):                                            # small array, its own middle at x,y
    o=np.zeros((H,W)+a.shape[2:],np.float32);h,w_=a.shape[:2];X=int(round(x-w_/2));Y=int(round(y-h/2));x0,y0=max(0,X),max(0,Y);x1,y1=min(W,X+w_),min(H,Y+h);o[y0:y1,x0:x1]=a[y0-Y:y1-Y,x0-X:x1-X];return o
S=1100
from scipy.spatial import ConvexHull
ph=np.asarray(Image.open(V+'outs/0720.jpg').convert('RGB')).astype(np.float32)
P=[]
for k,o in enumerate(g[720][2]):
    o=np.array(o);h=o[ConvexHull(o).vertices];c=(h.min(0)+h.max(0))/2
    x0,y0,x1,y1=h[:,0].min(),h[:,1].min(),h[:,0].max(),h[:,1].max();aw,ah=int(round(x1-x0)),int(round(y1-y0))
    im=Image.new('L',(aw*2,ah*2));ImageDraw.Draw(im).polygon([((p[0]-x0)*2,(p[1]-y0)*2) for p in h],fill=255);m=im.resize((aw,ah),Image.LANCZOS)
    pad=np.pad(ph,((60,60),(60,60),(0,0)),mode='edge');X,Y=int(round(x0)),int(round(y0));tex=Image.fromarray(pad[Y+60:Y+60+ah,X+60:X+60+aw].astype(np.uint8))
    xx=np.arange(B)/B*512;yy=xx[:,None];t=(soft>.5)&((xx<256) if k==0 else (xx>256))[None,:]&~((yy<266)&(yy>205)&(((xx if k==0 else 512-xx)[None,:])>188+(yy-212)*.34))
    ys,xs=np.nonzero(t);tm=Image.fromarray((t[ys.min():ys.max()+1,xs.min():xs.max()+1]*255).astype(np.uint8));tc=np.array([(xs.min()+xs.max()+1)/2,(ys.min()+ys.max()+1)/2])
    P.append(dict(c=c,m=m,T=tm,tex=tex,t=tc-B/2+np.array([CX,CY])))
PD=40
ez=lambda q:(lambda q:.5-.5*np.cos(np.pi*q))(min(1,max(0,q)));io=lambda q:(lambda q:4*q**3 if q<.5 else 1-(-2*q+2)**3/2)(min(1,max(0,q)))
WHITE=np.array([251,246,255],np.float32);COL=[np.array([255,107,53],np.float32),np.array([255,79,159],np.float32)];EM=COL[0]
def rr(w_,r,ss=2):
    n=int(round(w_*ss));im=Image.new('L',(n,n));ImageDraw.Draw(im).rounded_rectangle((0,0,n-1,n-1),radius=r*ss,fill=255);return np.asarray(im.resize((int(round(w_)),)*2,Image.LANCZOS)).astype(np.float32)/255
Y0=float(np.mean([p['c'][1] for p in P]));X0=float(np.mean([p['c'][0] for p in P]));NF=60;E_=148/B
def bg(x):
    a=int(x);f=x-a;r=lambda k:np.asarray(Image.open(V+'outq/%04d.jpg'%k).convert('RGB')).astype(np.float32)
    return r(a)*(1-f)+r(a+1)*f if f>.01 else r(a)
def frame(n):
    """ONE MOVE: they pull in towards each other where they are, getting smaller all the way, and are the icon by the time they arrive"""
    q=(n-720)/NF;sp=lambda a,b:(q-a)/(b-a);base=bg(min(771,721+(n-721)*50/(NF-1)));sc=1+(E_-1)*ez(q);e=ez(sp(.04,.62));lit=ez(sp(.06,.42));bar=io(sp(.5,.76));tile=ez(sp(.56,.88));up=ez(sp(.36,.96))
    px=X0+(558-X0)*ez(q);py=Y0+(CY-Y0)*up;Mx=[];lay=np.zeros((H,W,3),np.float32);A=np.zeros((H,W),np.float32);G=np.zeros((H//4,W//4,3),np.float32)
    # everything is worked out round the pair's own middle at the size it is drawn, so it stays sharp
    def put(al,col,x,y):
        nonlocal lay,A
        m=place(al,x,y);c=place(np.minimum(255,col).astype(np.float32),x,y);lay=lay*(1-m[...,None])+c*m[...,None];A=A+m*(1-A);return m
    if tile>0:
        n_=max(2,int(round(B*sc*(.86+.14*tile))));tl=np.asarray(Image.fromarray(np.clip(bgc,0,255).astype(np.uint8)).resize((n_,n_),Image.LANCZOS)).astype(np.float32);put(rr(n_,17/74*n_)*tile,tl,px,py)
    for k,p in enumerate(P):
        w1=max(4,int(round((p['m'].width*(1-e)+p['T'].width*e)*sc*3)));h1=max(4,int(round((p['m'].height*(1-e)+p['T'].height*e)*sc*3)));f=min(1,900/max(w1,h1));w1=int(w1*f);h1=int(h1*f);ss=3*f;pd=int(40*sc*ss)+6
        mk=lambda im:np.pad(np.asarray(im.resize((w1,h1),Image.LANCZOS))>127,pd);s=sdf(mk(p['m']))*(1-e)+sdf(mk(p['T']))*e;sg=20*sc*ss*np.sin(np.pi*e)**.8
        if sg>.4:s=gf(s,sg)-sg*.12
        al=np.clip(.5-s,0,1);tx=np.pad(np.asarray(p['tex'].resize((w1,h1),Image.LANCZOS)).astype(np.float32),((pd,pd),(pd,pd),(0,0)),mode='edge');col=tx*(1-lit)+WHITE*lit+COL[k]*(np.sin(np.pi*lit)*.35)
        ow,oh=max(2,int(round(al.shape[1]/ss))),max(2,int(round(al.shape[0]/ss)));al=np.asarray(Image.fromarray((al*255).astype(np.uint8)).resize((ow,oh),Image.LANCZOS)).astype(np.float32)/255;col=np.asarray(Image.fromarray(np.clip(col,0,255).astype(np.uint8)).resize((ow,oh),Image.LANCZOS)).astype(np.float32)
        d0=p['c']-np.array([X0,Y0]);d1=p['t']-np.array([CX,CY]);d=(d0*(1-e)+d1*e)*sc;fade=1-ez(sp(.86,.95));m=put(al*fade,col,px+d[0],py+d[1])
        G+=gf(m[::4,::4],2+11*sc)[...,None]*(COL[k]*(1-tile)+EM*tile)*(.95*ez(sp(0,.18))*(1-ez(sp(.6,.95))))
    if bar>0:
        xx=np.arange(B)/B*512;yy=xx[:,None];l=soft*np.clip((206+52*bar-xx)*2+.5,0,1)*np.clip((xx-180)*2,0,1)*(yy<264)*(yy>200);rg=soft*np.clip((xx-(306-52*bar))*2+.5,0,1)*np.clip((332-xx)*2,0,1)*(yy<264)*(yy>200);b_=np.maximum(l,rg);f=ez(sp(.76,.86));b_=np.maximum(b_,soft*f)
        n_=max(2,int(round(B*sc)));bm=np.asarray(Image.fromarray((b_*255).astype(np.uint8)).resize((n_,n_),Image.LANCZOS)).astype(np.float32)/255;put(bm,np.broadcast_to(WHITE,(n_,n_,3)),px,py)
    fin=ez(sp(.86,.97))
    if fin>0:
        n_=int(round(B*sc));put(rr(n_,17/74*n_)*fin,np.asarray(ic.resize((n_,n_),Image.LANCZOS)).astype(np.float32),px,py)
    G=np.stack([np.asarray(Image.fromarray(G[...,c]).resize((W,H),Image.BILINEAR)) for c in range(3)],2)
    return np.minimum(255,base+G)*(1-A[...,None])+lay
for n in map(int,sys.argv[1:]):Image.fromarray(np.clip(frame(n),0,255).astype(np.uint8)).save(OUT+'%04d.jpg'%n,quality=95,subsampling=0)
