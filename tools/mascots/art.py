# art.py : from the cut-outs to pictures a screen can use. foot = where the feet touch, as a share of the height
import sys,os; from PIL import Image; import numpy as np
from comp import soften
SRC=['pictures']
def find(n):
    for d in SRC:
        f=f'{d}/{n}.webp'
        if os.path.exists(f) and os.path.getsize(f)>1000: return f
def solid(a): return a[...,3]>200
def make(n,shadow=.42,h=900,pad=.02):
    f=find(n)
    if not f: return None
    im=soften(Image.open(f),shadow); a=np.asarray(im).copy(); 
    # the figure itself: solid and not the floor's shadow
    raw=np.asarray(Image.open(f).convert('RGBA')); fig=raw[...,3]>235; ys,xs=np.where(fig); y0,y1,x0,x1=ys.min(),ys.max(),xs.min(),xs.max()
    if shadow==0:
        dark=(raw[...,:3].max(-1)<38)&(raw[...,3]<250); a[...,3]=np.where(dark|(raw[...,3]<120),0,a[...,3]); 
    px=int((y1-y0)*pad); X0,Y0=max(0,x0-px),max(0,y0-px); X1,Y1=(min(a.shape[1],x1+px),min(a.shape[0],y1+px)) if shadow==0 else (a.shape[1],min(a.shape[0],y1+int((y1-y0)*.10)))
    if shadow: X0=max(0,x0-int((x1-x0)*.12)); X1=min(a.shape[1],x1+int((x1-x0)*.30))
    c=a[Y0:Y1,X0:X1].astype(float)
    if shadow: # the shadow fades out before the picture ends
        H,W=c.shape[:2]; ex=np.clip((W-np.arange(W))/(W*.16),0,1)*np.clip(np.arange(W)/(W*.05)+.0,0,1); ey=np.clip((H-np.arange(H))/(H*.05),0,1); m=np.outer(ey,ex); F=fig[Y0:Y1,X0:X1]; c[...,3]=np.where(F,c[...,3],c[...,3]*m)
    g=np.clip(c[...,:3]/255,0,1); g=g**.90; g=np.clip((g-.5)*1.03+.5,0,1)*np.array([1.012,1.0,.985]); F=fig[Y0:Y1,X0:X1][...,None]; c[...,:3]=np.where(F|(shadow==0),np.clip(g,0,1)*255,c[...,:3])
    im=Image.fromarray(c.round().astype('uint8'),'RGBA'); 
    if im.height>h: im=im.resize((round(im.width*h/im.height),h),Image.LANCZOS)
    out=f"look/art/{n}{'' if shadow else '-clean'}.webp"; im.save(out,quality=92)
    return dict(src=f,size=im.size,foot=round((y1-Y0)/(Y1-Y0),4),cx=round(((x0+x1)/2-X0)/(X1-X0),4))
if __name__=='__main__':
    R={}
    for n in (sys.argv[1].split(',') if len(sys.argv)>1 else ['oat','oat_rest','oat_five','oat_wait','oat_lift','clay','cocoa','stone','heather','moss','ink','rose']):
        for s in (.42,0):
            r=make(n,s)
            if r: R[n+('' if s else '-clean')]=r
    for k,v in R.items(): print(k,v)
