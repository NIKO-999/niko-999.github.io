"""sand on a plate that sounds. Every figure is a field: sand leaves where the plate moves and lies where it is still. Read off a grid, so the whole of it takes a second or two"""
import numpy as np
from scipy.special import jv
from scipy.ndimage import map_coordinates
R0=.46; M=400; G=np.linspace(-.5,.5,M); X,Y=np.meshgrid(G,G); RR_=np.hypot(X,Y)/R0; A=np.arctan2(Y,X); _r=np.linspace(0,1.6,1200)
J=lambda n,k:np.interp(RR_,_r,jv(n,k*_r))
def fields(L): 
    o=[]
    for F in L: F=F/np.sqrt((F[RR_<1]**2).mean()); gy,gx=np.gradient(F,G,G); o.append((F.astype(np.float32),gx.astype(np.float32),gy.astype(np.float32)))
    return o
def at(F,p): c=[(p[:,1]+.5)*(M-1),(p[:,0]+.5)*(M-1)]; return [map_coordinates(q,c,order=1,mode='nearest') for q in F]
def step(p,F,g,k=1.):
    f,gx,gy=at(F,p); q=np.hypot(gx,gy)+3; a=np.abs(f); st=np.clip(a,0,1)*.0052*k; p=p-np.stack([gx/q,gy/q],1)*(np.sign(f)*st)[:,None]+g.normal(size=p.shape)*((.0011+.0022*np.clip(a,0,1.2))*k**.5)[:,None]; r=np.hypot(*p.T); o=r>R0; p[o]*=(R0/r[o])[:,None]; return p,a
