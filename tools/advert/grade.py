"""From light to film: glow, a soft roll-off, a little falloff at the edges and grain. Takes the EXR frames."""
import bpy, numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter, zoom
def read(p):
    i=bpy.data.images.load(p,check_existing=False); i.colorspace_settings.name='Non-Color'; w,h=i.size; a=np.empty(w*h*4,np.float32); i.pixels.foreach_get(a); bpy.data.images.remove(i); return a.reshape(h,w,4)[::-1,:,:3].copy()
def blur(a,s):
    k=max(1,int(s/3)); 
    if k==1: return np.stack([gaussian_filter(a[...,c],s,mode='constant') for c in range(3)],2)
    H,W=a.shape[:2]; h,w=H//k*k,W//k*k; b=a[:h,:w].reshape(h//k,k,w//k,k,3).mean((1,3)); b=np.stack([gaussian_filter(b[...,c],s/k,mode='constant') for c in range(3)],2)
    im=[np.asarray(Image.fromarray(b[...,c]).resize((W,H),Image.BICUBIC)) for c in range(3)]; return np.maximum(np.stack(im,2),0)
def curve(x):   # Hable-like shoulder, black stays black
    a,b,c,d,e=2.51,.03,2.43,.59,.14; return np.clip((x*(a*x+b))/(x*(c*x+d)+e),0,1)
def grade(a,exp=1.,glow=.10,grain=.012,seed=0,vig=.35,sat=1.06,raw=False):
    H,W=a.shape[:2]; u=W/1080; a=np.nan_to_num(a)*exp; hot=np.minimum(a,12)
    g=.55*blur(hot,7*u)+.30*blur(hot,28*u)+.24*blur(hot,95*u); hal=blur(np.maximum(hot-.8,0),14*u)*np.array([1.,.32,.10],np.float32)
    a=a*(1-glow*.6)+g*glow+hal*.10; y,x=np.mgrid[0:H,0:W]; r=((x/W-.5)/.5)**2*.55+((y/H-.5)/.5)**2*.6; a=a*(1-vig*np.clip(r,0,1.4)**1.3)[...,None]
    l=a@np.array([.2126,.7152,.0722],np.float32); a=l[...,None]+(a-l[...,None])*sat; a=np.maximum(a,0)
    o=curve(a*.62); o=np.where(o<=.0031308,o*12.92,1.055*np.maximum(o,1e-8)**(1/2.4)-.055)
    return o.astype(np.float32) if raw else finish(o,seed,grain)
def finish(o,seed=0,grain=.013):
    """the grain of the film, and no bands in the dark"""
    H,W=o.shape[:2]; u=W/1080; n=np.random.default_rng(seed+1); q=gaussian_filter(n.normal(size=(H,W)).astype(np.float32),.62*max(u,.6)); q/=q.std(); L=o.max(2)
    o=o+(q*grain*(.35+1.1*np.sqrt(np.clip(L,0,1))*(1-.55*L)))[...,None]; return (np.clip(o,0,1)*255+n.random((H,W,1))).clip(0,255).astype(np.uint8)
