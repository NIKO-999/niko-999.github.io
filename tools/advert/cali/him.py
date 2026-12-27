"""His pictures (reps.py) at the film's size, and him.json: for each, where the sun is and how many points a metre is at the bar; and where his hands land.
     python3 him.py OUT_IMG FOLDER"""
import sys, os, re, glob, json, math, numpy as np
from concurrent.futures import ProcessPoolExecutor
from PIL import Image, ImageChops
OUT,DIR=sys.argv[1:3]; os.makedirs(OUT+'/him',exist_ok=True); src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'park.py')).read(); clamp=lambda v,a,b:min(b,max(a,v))
K=eval(src[src.index("or [\n [0,")+3:src.index("def KEY(X)")].strip()); exec(src[src.index('def KEY(X)'):src.index('SUN0,SUN1')])
def see(X,p,far=False):      # the camera's sum, done here so that Blender need not be opened
    k=KEY(X); e,a=np.array(k[:3]),np.array(k[3:6]); f=(a-e)/np.linalg.norm(a-e); r=np.cross(f,[0,0,1]); r/=np.linalg.norm(r); u=np.cross(r,f); q=math.radians(k[9]); R=r*math.cos(q)+u*math.sin(q); U=u*math.cos(q)-r*math.sin(q); d=np.array(p,float)-(0 if far else e); s=960/math.tan(math.radians(k[6]/2)); z=d@f
    return [round(540+s*(d@R)/z,1),round(960-s*(d@U)/z,1),round(s/z,1)]
def one(f):
    if f.endswith('still.png'): Image.open(f).save(OUT+'/him/still.webp',quality=92,method=4,alpha_quality=98); return 0
    n=round(float(os.path.basename(f)[:-4])*30); o=f'{OUT}/him/{n:03d}.webp'
    if not os.path.exists(o) or os.path.getmtime(o)<os.path.getmtime(f): Image.open(f).resize((1080,1920),Image.LANCZOS).save(o,quality=90,method=4,alpha_quality=96)
    return n
if __name__=='__main__':
    with ProcessPoolExecutor(3) as X: N=sorted(v for v in X.map(one,sorted(glob.glob(DIR+'/*.png'))) if v)
    S=[]; BK=[see(min(4,i/30),(0,-.2,2.09)) for i in range(130)]; b=see(3.5,(0,-.2,2.09))      # the middle of his back, and how many points a metre is there
    for i in range(130):
        x=min(4,i/30); el=math.radians(6-3.5*x/4); a=.05; s=see(x,(math.sin(a)*math.cos(el),math.cos(a)*math.cos(el),math.sin(el)),True); S.append([s[0],s[1],see(x,(0,0,2.42))[2]])
    if os.path.exists(OUT+'/back-on.png'): ImageChops.subtract(Image.open(OUT+'/back-on.png').convert('RGB'),Image.open(OUT+'/back-off.png').convert('RGB')).save(OUT+'/back.png')      # the lit back on its own, over black
    json.dump({'suns':S,'back':BK,'still':[b[0]-200,b[1]-330,400,940],'have':N,'grab':[see(.5,(q*.335,0,2.44))[:2] for q in (-1,1)]},open(OUT+'/him.json','w')); print(len(N),'of him',N[0],N[-1])
