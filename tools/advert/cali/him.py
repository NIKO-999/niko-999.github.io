"""WHEN HE MOVES AND HOW THE CAMERA GOES IN, for reps.py and cali.js both; and, run on its own, his pictures at the film's size and him.json.
     python3 him.py OUT_IMG FOLDER
   N is in beats from the first picture, two to the second. A picture of him is named for its second."""
import sys, os, re, glob, json, math, numpy as np
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'park.py')).read(); clamp=lambda v,a,b:min(b,max(a,v)); mix=lambda a,b,k:a+(b-a)*k
K=eval(src[src.index("or [\n [0,")+3:src.index("def KEY(X)")].strip()); exec(src[src.index('def KEY(X)'):src.index('SUN0,SUN1')])
def see(X,p,far=False):      # the camera's sum, done here so that Blender need not be opened: across, down, and points to a metre there
    k=KEY(min(X,4)); e,a=np.array(k[:3]),np.array(k[3:6]); f=(a-e)/np.linalg.norm(a-e); r=np.cross(f,[0,0,1]); r/=np.linalg.norm(r); u=np.cross(r,f); q=math.radians(k[9]); R=r*math.cos(q)+u*math.sin(q); U=u*math.cos(q)-r*math.sin(q); d=np.array(p,float)-(0 if far else e); s=960/math.tan(math.radians(k[6]/2)); z=d@f
    return [540+s*(d@R)/z,960-s*(d@U)/z,s/z]
ss=lambda u:(lambda u:u*u*(3-2*u))(clamp(u,0,1)); ez=lambda u:.5-.5*math.cos(math.pi*clamp(u,0,1))
# He has the bar on 1 and hangs from it while the words land. One whole one, at the pace a strict one is done: up in four fifths of a second, held, and down in one. The second he goes up as the camera comes in, and it is slow at the top, the last of it taking two seconds
def lift(n):
    if n<2.35: return 0.
    if n<4.0: u=(n-2.35)/1.65; return ss(u**.92)
    if n<4.35: return 1.
    if n<6.3: u=(n-4.35)/1.95; return 1-(.6*ss(u)+.4*(u*u*u*(u*(u*6-15)+10)))
    if n<6.6: return 0.
    return .91*ss((n-6.6)/1.75)+.09*ss((n-7.5)/3.7)
REACH,TOP=.6397,.150      # how far under the bar his shoulders are, hanging and at the top (man.py)
IN,FULL=6.7,11.7; WIDE,PWM,TOPV,TOPZ=1560,.92,.878,2.345      # when the camera goes in, and how near: WIDE is how many points across a phone would be with his back on its screen, PWM how many metres of him its width is; the top of his shoulders, TOPZ up, is TOPV of its widths down it
def back(n): k=lift(n); return (0,mix(-.055,-.185,k)-.02,2.4365-mix(REACH,TOP,k)-.197)      # between his shoulder blades
def push(n):
    bx,by,m=see(n/2,back(n)); u=ez((n-IN)/(FULL-IN)); z=math.exp(math.log(WIDE/PWM/see(4,back(12))[2])*u); return [mix(bx,540,u),mix(by,930,u),z,bx,by,m]
LAST=180
if __name__=='__main__':
    from concurrent.futures import ProcessPoolExecutor
    from PIL import Image, ImageChops
    OUT,DIR=sys.argv[1:3]; os.makedirs(OUT+'/him',exist_ok=True)
    def one(f):
        n=round(float(os.path.basename(f)[:-4])*30); o=f'{OUT}/him/{n:03d}.webp'
        if not os.path.exists(o) or os.path.getmtime(o)<os.path.getmtime(f): Image.open(f).resize((1080,1920),Image.LANCZOS).save(o,quality=90,method=4,alpha_quality=96)
        return n
    globals()['one']=one
    with ProcessPoolExecutor(3) as X: N=sorted(X.map(one,sorted(glob.glob(DIR+'/*.png'))))
    S=[]; R=lambda L:[round(v,3) for v in L]
    for i in range(LAST+6):
        x=min(4,i/30); el=math.radians(6-3.5*x/4); a=.05; S.append(R(see(x,(math.sin(a)*math.cos(el),math.cos(a)*math.cos(el),math.sin(el)),True)[:2]))
    if os.path.exists(OUT+'/back-on.png'): ImageChops.subtract(Image.open(OUT+'/back-on.png').convert('RGB'),Image.open(OUT+'/back-off.png').convert('RGB')).save(OUT+'/back.png')      # the lit back on its own, over black
    json.dump({'wide':WIDE,'pwm':PWM,'topv':TOPV,'topz':TOPZ,'backz':back(20)[2],'suns':S,'push':[R(push(i/15)) for i in range(LAST+6)],'have':N,'grab':[see(.5,(q*.335,0,2.44))[:2] for q in (-1,1)]},open(OUT+'/him.json','w')); print(len(N),'of him',N[0],N[-1])
