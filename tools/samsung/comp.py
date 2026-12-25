"""Lays the app's screens and the words on the ray traced pictures.   DIR=work python comp.py 1-coming ...   out: work/out/samsung/<name>.png"""
import cv2, json, os, sys
import numpy as np
D=os.environ['DIR']; os.makedirs(D+'/out/samsung',exist_ok=True)
lin=lambda c: np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4).astype(np.float32); enc=lambda c: np.where(c<=.0031308,c*12.92,1.055*np.clip(c,1e-9,None)**(1/2.4)-.055)
def screen(n):
    s=cv2.imread(D+'/screens/'+n+'.png')[:,:,:3]; h,w=s.shape[:2]; k=w/402
    # the camera hole: a small black glass, a shade off the screen so it is there on black too
    c=(int(201*k*16),int(.062*w*16)); r=.0205*w
    for f,col in((1.,(44,42,41)),(.90,(3,3,3)),(.50,(17,13,12)),(.34,(34,22,14)),(.16,(6,5,5))): cv2.circle(s,c,int(r*f*16),col,-1,cv2.LINE_AA,4)
    R=.046*w; y,x=np.mgrid[0:h,0:w].astype(np.float32); dx=np.maximum(np.abs(x-(w-1)/2)-(w/2-R),0); dy=np.maximum(np.abs(y-(h-1)/2)-(h/2-R),0); a=np.clip(R-np.hypot(dx,dy)+.5,0,1)
    return np.dstack([lin(s/255.)*a[...,None],a]).astype(np.float32)
EMBER=np.float32([.0343,.1470,1.])     # b g r, as light
LIST={q['n']:[x for x in q['p'] if abs((x['r']+180)%360-180)<90] for q in json.load(open(D+'/list.json'))['list']}
def corners(h,w,R,o=0):                 # how much of each pixel is inside a round cornered box, o px bigger all round
    y,x=np.mgrid[0:h,0:w].astype(np.float32); X=np.abs(x-(w-1)/2)-(w/2-R); Y=np.abs(y-(h-1)/2)-(h/2-R); return np.clip(R-(np.hypot(np.maximum(X,0),np.maximum(Y,0))+np.minimum(np.maximum(X,Y),0))+.5+o,0,1)
def forward(im,s,m,f):                  # THE PART THAT SOLVES IT comes off the screen, at the phone's own angle, with the Ember behind it
    H,W=im.shape[:2]; k=s.shape[1]/402; x,y,w,h=[int(round(v*k)) for v in f['r']]; z=f['z']; P=int(90*k); c=s[y:y+h,x:x+w,:3]; R=f['q']*k
    big=cv2.copyMakeBorder(c,P,P,P,P,cv2.BORDER_REPLICATE); a=np.zeros(big.shape[:2],np.float32); a[P:-P,P:-P]=corners(h,w,R)
    ring=np.zeros_like(a); ring[P:-P,P:-P]=a[P:-P,P:-P]-corners(h,w,R,-1.6*k/z)
    A=np.float64([[z,0,x+w/2-z*(P+w/2)+f.get('x',0)*k],[0,z,y+h/2-z*(P+h/2)+f.get('y',0)*k],[0,0,1]]); sh=np.float64([[1,0,.5],[0,1,.5],[0,0,1]]); Z=2; T=np.diag([Z,Z,1.]); M=np.linalg.inv(sh)@T@m@A@sh
    w2=lambda v,i=cv2.INTER_CUBIC: cv2.resize(cv2.warpPerspective(v,M,(W*Z,H*Z),flags=i),(W,H),interpolation=cv2.INTER_AREA)
    a2=np.clip(w2(a),0,1)[...,None]; c2=np.clip(w2(np.dstack([big*a[...,None]])),0,None); r2=np.clip(w2(ring),0,1)[...,None]; u=W/1080; B=lambda v,r: cv2.GaussianBlur(v,(0,0),r*u)[...,None] if v.ndim==2 else None
    im*=1-.86*np.clip(B(a2[...,0],26)*1.25,0,1)                                                   # its shadow on the phone
    im+=EMBER*(.30*B(a2[...,0],9)+.24*B(a2[...,0],40)+.12*B(a2[...,0],120))*(1-a2)               # its light
    lift=np.float32([.0125,.0108,.0105]); im[:]=im*(1-a2)+c2*1.12+lift*a2; im[:]=im*(1-r2*.9)+EMBER*r2*.9
for n in sys.argv[1:]:
    im=np.load(D+'/rt/'+n+'.npy').astype(np.float32)[:,:,::-1].copy(); H,W=im.shape[:2]; im=im*(1-.8*np.clip((np.arange(H)/H*1920-1560)/230,0,1)**.8)[:,None,None].astype(np.float32);   # the floor falls away into the dark under the name
    im=np.where(im>.6,.6+.4*(1-np.exp(-(im-.6)/.4)),im)   # highlights roll off, they do not clip
    F=[]
    for x,l in zip(json.load(open(D+'/rt/'+n+'.json')),LIST[n]):
        s=screen(x['s']); h,w=s.shape[:2]; Z=3; q=np.float32(x['q']); m=cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),q)
        x0,y0=np.floor(q.min(0)).astype(int)-2; x1,y1=np.ceil(q.max(0)).astype(int)+2; T=np.float64([[Z,0,-x0*Z],[0,Z,-y0*Z],[0,0,1]]); sh=np.float64([[1,0,.5],[0,1,.5],[0,0,1]]); m=np.linalg.inv(sh)@T@m@sh
        o=cv2.resize(cv2.warpPerspective(s,m,((x1-x0)*Z,(y1-y0)*Z),flags=cv2.INTER_CUBIC),(x1-x0,y1-y0),interpolation=cv2.INTER_AREA); im[y0:y1,x0:x1]+=np.clip(o[:,:,:3],0,None)*(.26 if l.get('f') else 1)
        if l.get('f'): F+=[(s,cv2.getPerspectiveTransform(np.float32([[0,0],[w,0],[w,h],[0,h]]),q),f) for f in (l['f'] if isinstance(l['f'],list) else [l['f']])]
    for v in F: forward(im,*v)
    v=enc(np.clip(im,0,1)); v+=np.random.default_rng(3).normal(0,.0045,(H,W,1))                  # a little grain, so the dark does not come out in rings
    t=cv2.imread(D+'/words/'+n+'.png',cv2.IMREAD_UNCHANGED).astype(np.float32)/255; t=cv2.resize(t,(W,H),interpolation=cv2.INTER_AREA) if t.shape[1]!=W else t; v=v*(1-t[:,:,3:])+t[:,:,:3]*t[:,:,3:]
    cv2.imwrite(D+'/out/samsung/'+n+'.png',(np.clip(v,0,1)*255+.5).astype(np.uint8)); print(n,W,H)
