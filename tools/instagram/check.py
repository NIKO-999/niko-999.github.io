"""python3 check.py <frames folder>: every frame there, none blank, and none that differs from both its neighbours when they match each other (a flash)."""
import glob,sys; import numpy as np; from PIL import Image; from multiprocessing import Pool
def small(f):
    i=Image.open(f); i.draft('RGB',(135,240)); return np.asarray(i.convert('RGB').resize((108,192),Image.BILINEAR)).astype(np.float32)
def one(d):
    fs=sorted(glob.glob(f'{sys.argv[1]}/{d}/*.jpg')); a=np.stack([small(f) for f in fs]); out=[]
    step=np.abs(a[1:]-a[:-1]).mean((1,2,3)); skip=np.abs(a[2:]-a[:-2]).mean((1,2,3))
    for i in range(1,len(a)-1):
        if min(step[i-1],step[i])>1.2 and skip[i-1]<.45*min(step[i-1],step[i]): out.append(('FLASH',round(i/30,2)))
    dark=[round(i/30,2) for i in range(len(a)) if a[i].mean()<5]; still=0;longest=0
    for s in step:
        still=still+1 if s<.004 else 0; longest=max(longest,still)
    nums=[int(f[-9:-4]) for f in fs]
    return d,len(fs),nums==list(range(len(fs))),out,dark[:4],round(longest/30,2),round(float(step.max()),1),round(float(np.argmax(step))/30,2)
if __name__=='__main__':
    with Pool(4) as p:
        for r in p.imap(one,['reel','1','2','3','4','5','6','7','8']): print('%s frames %d in order %s flashes %s near-black %s longest still %ss biggest step %s at %ss'%r)
