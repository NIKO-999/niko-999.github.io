import os;os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import cv2,numpy as np,OpenEXR
from post import HEX,K,rgb
def bl(a,s): return cv2.GaussianBlur(a,(0,0),s)
def one(src,t,glow=1):
    C=OpenEXR.File(src).channels();Q=[q for q in C if C[q].pixels.ndim==3];a=(C[Q[0]].pixels if Q else np.stack([C[x].pixels for x in 'RGBA'],-1)).astype(np.float32);n=a.shape[0];L=np.clip(a[...,:3],0,None);al=cv2.GaussianBlur(np.clip(a[...,3],0,1),(0,0),max(.6,n/900))[...,None]
    L=np.where(L>.8,.8+.2*np.tanh((L-.8)/.9),L)   # a soft shoulder, so the light never clips flat
    c=np.where(L<=.0031308,L*12.92,1.055*np.power(np.maximum(L,1e-9),1/2.4)-.055)
    g=rgb(HEX[t]);y,x=np.mgrid[0:n,0:n]/n-.5;gl=np.clip(1-np.sqrt(x*x+y*y)*2,0,1)**1.7*K[t]*.62*glow
    out=np.array([5,5,7])/255+gl[...,None]*g;out=out*(1-al)+c
    ch=c.max(-1)-c.min(-1);pr=(c*np.clip(ch*2.4,.12,1)[...,None]).astype(np.float32)
    for r,s in((n*.012,.40),(n*.045,.5),(n*.11,.5)): out=1-(1-np.clip(out,0,1))*(1-bl(pr,r)*s)
    out+=np.random.default_rng(1).normal(0,.004,out.shape);return (np.clip(out,0,1)*255).round().astype('uint8')
if __name__=='__main__':
    import sys
    d,w,c=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);J=sys.argv[4:];im=np.zeros((-(-len(J)//c)*w,c*w,3),np.uint8)
    for i,j in enumerate(J):
        p=f"{d}/{j.replace(':','-')}.exr"
        if os.path.exists(p): im[i//c*w:i//c*w+w,i%c*w:i%c*w+w]=cv2.resize(one(p,j[-1]),(w,w),interpolation=cv2.INTER_AREA)
    cv2.imwrite('see.png',im[...,::-1])
