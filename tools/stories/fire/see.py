import os,sys,glob
os.environ['OPENCV_IO_ENABLE_OPENEXR']='1'
import cv2,numpy as np,OpenEXR
def rd(x):
    c=OpenEXR.File(x).channels();k=[k for k in c if c[k].pixels.ndim==3];return (c[k[0]].pixels[...,2::-1] if k else np.stack([c[n].pixels for n in 'BGR'],-1)).astype(np.float32)
f=sorted(glob.glob(sys.argv[1]+'/*.exr'));c=int(sys.argv[2]);W=int(sys.argv[3])
r=[]
for x in f:
    m=rd(x);print(os.path.basename(x),m.max().round(2),m.mean().round(4))
    s=m.shape[1]/1080
    b=sum(k*cv2.GaussianBlur(m,(0,0),q*s) for k,q in((.35,6),(.22,22),(.12,70)))
    y=1-np.exp(-1.25*(m+b));y=np.where(y<.0031308,12.92*y,1.055*np.clip(y,1e-6,1)**(1/2.4)-.055)
    y=(np.clip(y,0,1)*255).astype(np.uint8);r.append(cv2.resize(y,(W,W*16//9)))
h=W*16//9;o=np.full((-(-len(r)//c)*(h+6),c*(W+6),3),85,np.uint8)
for i,m in enumerate(r):o[i//c*(h+6):i//c*(h+6)+h,i%c*(W+6):i%c*(W+6)+W]=m
cv2.imwrite('see.png',o)
