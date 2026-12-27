"""Three small pictures park3d.js is made with: the poured rubber of the ground, the bar with chalk on it, and soft noise for clouds. python3 tex.py OUT_FOLDER (numpy, Pillow, scipy)"""
import sys, numpy as np
from PIL import Image
from scipy.spatial import cKDTree
from scipy.ndimage import gaussian_filter
O=sys.argv[1]; g=np.random.default_rng(5); N=1024
def fb(n,o0,o1,seed):      # noise that joins up with itself: every wave in it goes round a whole number of times
    r=np.random.default_rng(seed); f=np.fft.fftfreq(n)*n; k=np.hypot(f[:,None],f[None]); w=np.where((k>=2**o0*.5)&(k<=2**(o1-1)),1/np.maximum(k,1)**1.65,0); a=np.fft.ifft2(np.fft.fft2(r.normal(size=(n,n)))*w).real; a=a/a.std()/5.2+.5; return np.clip(a,0,1)
# a metre of it: chips five millimetres across, one in fourteen of them orange
c=g.random((190*190,2))*N; ox=np.array([-N,0,N]); C=np.concatenate([c+[x,y] for x in ox for y in ox]); idx=np.tile(np.arange(len(c)),9); y,x=np.mgrid[0:N,0:N]; d,i=cKDTree(C).query(np.stack([x.ravel(),y.ravel()],1),k=2); i=idx[i[:,0]].reshape(N,N); e=(d[:,1]-d[:,0]).reshape(N,N)
v=g.random(len(c)); lum=np.interp(v,[0,.55,.9,1],[.36,.55,.85,.9])[i]*(.82+.36*fb(N,2,6,1)); org=(v>.93)[i].astype(float); h=np.clip(e/3.2,0,1)**.6*(.55+.45*g.random(len(c))[i])+.55*fb(N,3,7,2); h=gaussian_filter(h,.7,mode='wrap')
gx=(np.roll(h,-1,1)-np.roll(h,1,1))*1.5; gy=(np.roll(h,-1,0)-np.roll(h,1,0))*1.5
Image.fromarray((np.clip(np.stack([lum,org,gx*.5+.5,gy*.5+.5],2),0,1)*255+.5).astype(np.uint8),'RGBA').save(O+'/rubber.png')
# along the bar: brushed steel, and chalk where two hands go
W,H=2048,64; X=np.linspace(-.56,.56,W); br=gaussian_filter(g.random((H,W)),(.6,26),mode='wrap'); br=(br-br.min())/np.ptp(br); m1=np.tile(fb(N,3,8,3),(1,2))[:H*4:4]; m2=np.tile(fb(N,6,10,4),(1,2))[:H*4:4]
hand=np.clip(1-np.abs(np.abs(X)-.30)/.13,0,1)[None]; ch=np.clip((hand*1.0+(m1-.5)*1.5+(m2-.5)*1.3-.42)*3.2,0,1)
Image.fromarray((np.stack([br,ch,m2],2)*255).astype(np.uint8)).save(O+'/bar3d.png')
Image.fromarray((np.stack([fb(512,1,8,6),fb(512,2,9,7),fb(512,0,4,8)],2)*255).astype(np.uint8)).save(O+'/noise.png'); print('made')
