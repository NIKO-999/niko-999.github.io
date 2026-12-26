"""lays the race frames where the page looks for them: the untouched ones from the owner's video, the new ones matched to them in colour. draft: halfway pictures between drafts"""
import os,sys,glob,numpy as np
from PIL import Image
W=os.environ['W'];draft=len(sys.argv)>1
load=lambda f:np.asarray(Image.open(f).convert('RGB').resize((1080,1920),3)).astype(np.float32)
A,B=[load(W+'/bl/v/%04d.png'%i) for i in(170,171)],[load(W+'/src/%04d.png'%i) for i in(170,171)]
a=np.concatenate([x.reshape(-1,3) for x in A]);b=np.concatenate([x.reshape(-1,3) for x in B])
LUT=[]
for c in range(3):
    k=np.round(a[:,c]).astype(int);n=np.bincount(k,minlength=256);m=np.bincount(k,b[:,c],minlength=256)/np.maximum(n,1);g=n>400;xs=np.arange(256)
    p=np.polyfit(xs[g],(m-xs)[g],3,w=np.sqrt(n[g]));l=xs+np.polyval(p,xs);hi=xs[g].max();l[hi:]=xs[hi:]+(l[hi]-hi)*(255-xs[hi:])/max(1,255-hi);LUT.append(np.clip(np.maximum.accumulate(l),0,255))
fix=lambda x:np.stack([np.interp(x[...,c],np.arange(256),LUT[c]) for c in range(3)],-1)
print('before',np.abs(a-b).mean().round(2),'after',np.abs(fix(a)-b).mean().round(2),[round(float(l[128]-128),1) for l in LUT])
os.makedirs(W+'/film',exist_ok=True)
def one(i):
    o=W+'/film/%04d.jpg'%i
    if i<172: x=load(W+'/src/%04d.png'%i)
    else:
        f=W+'/bl/v/%04d.png'%i
        if os.path.exists(f):x=fix(load(f))
        elif draft:
            g=lambda j:load(W+'/bl/d/%04d.png'%j)
            x=fix(g(i) if os.path.exists(W+'/bl/d/%04d.png'%i) else (g(i-1)+g(min(296,i+1)))/2)
        else:return i
    if os.path.exists(o):os.remove(o)
    Image.fromarray((np.clip(x,0,255)+.5).astype(np.uint8)).save(o,quality=96,subsampling=0)
if __name__=='__main__':
    from multiprocessing import Pool
    with Pool(4) as p:print('missing',[i for i in p.map(one,range(72,297)) if i])
