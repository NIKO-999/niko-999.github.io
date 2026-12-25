"""Grades the rendered frames (deeper, richer, never chalky) and saves them for the page. D is the work folder: D/bl/p and D/bl/w in, D/ideas4/f out."""
import json,os
import numpy as np
from PIL import Image,ImageFilter,ImageEnhance
def grade(m):
    a=np.asarray(m).astype(np.float32)/255; a=a**1.16; a=a+ (a*a*(3-2*a)-a)*.34; l=(a*[.2126,.7152,.0722]).sum(2,keepdims=True); mx=a.max(2,keepdims=True)-a.min(2,keepdims=True); a=l+(a-l)*(1.42-.35*mx); return Image.fromarray((np.clip(a,0,1)*255+.5).astype(np.uint8))
D=os.environ['D'];L=json.load(open(D+'/bl/xs.json'));have=0
for k,q in(('p',80),('w',80)):
    for i,x in enumerate(L):
        f='%s/bl/%s/%06.3f.png'%(D,k,x);o='%s/ideas4/f/%s%02d.webp'%(D,k,i)
        if not os.path.exists(f):
            c=[j for j in range(len(L)) if os.path.exists('%s/bl/%s/%06.3f.png'%(D,k,L[j]))]
            if not c: continue
            f='%s/bl/%s/%06.3f.png'%(D,k,L[min(c,key=lambda j:abs(j-i))])
        else: have+=1
        m=grade(Image.open(f).convert('RGB'));m.save(o,quality=q,method=5)
        if i==0:
            b=m.filter(ImageFilter.GaussianBlur(m.height/60));ImageEnhance.Brightness(b).enhance(1.06).save('%s/ideas4/f/%sbg.webp'%(D,k),quality=85)
print('real frames',have,'of',2*len(L),sum(os.path.getsize(D+'/ideas4/f/'+z) for z in os.listdir(D+'/ideas4/f') if z[0]=='p')//1024,'KB phone set')
