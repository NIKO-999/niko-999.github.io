import cv2, numpy as np, json
from scipy.ndimage import gaussian_filter1d
m=cv2.imread('mark.png',0); print(m.shape,m.max())
m=cv2.GaussianBlur(m,(0,0),2)
_,b=cv2.threshold(m,127,255,0)
cs,h=cv2.findContours(b,cv2.RETR_CCOMP,cv2.CHAIN_APPROX_NONE)
out=[]
for c,q in zip(cs,h[0]):
    c=c[:,0].astype(float)
    if len(c)<300: continue
    c=np.stack([gaussian_filter1d(c[:,i],11,mode='wrap') for i in(0,1)],1)
    s=np.r_[0,np.cumsum(np.linalg.norm(np.diff(np.r_[c,c[:1]],axis=0),axis=1))]
    n=int(s[-1]/5); t=np.linspace(0,s[-1],n,endpoint=False); C=np.r_[c,c[:1]]
    p=np.stack([np.interp(t,s,C[:,i]) for i in(0,1)],1)
    p=(p/2560-.5)*3.2; p[:,1]*=-1
    out.append(dict(hole=bool(q[3]>=0),pts=p.tolist())); print('hole' if q[3]>=0 else 'body',n,p.min(0).round(2),p.max(0).round(2))
json.dump(out,open('outline.json','w'))
