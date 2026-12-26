"""Puts the three posts together as one wide picture and cuts it in three.   DIR=work [Q=2] python comp.py     out: work/out/<name>.png and work/out/all.png"""
import cv2, json, os, sys
import numpy as np
D=os.environ['DIR']; Q=int(os.environ.get('Q','2')); os.makedirs(D+'/out',exist_ok=True); os.makedirs(D+'/screens',exist_ok=True); F=np.float32
lin=lambda c: np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4).astype(F); enc=lambda c: np.where(c<=.0031308,c*12.92,1.055*np.clip(c,1e-9,None)**(1/2.4)-.055).astype(F)
EM=F([.0343,.1470,1.])                    # the Ember, b g r, as light
if len(sys.argv)>1:                       # python comp.py screens: the app's pictures with the iPhone's own top line on them, cut to its shape
    bar=cv2.imread(D+'/raw/bar-dark.png',-1).astype(F)/255
    for n in [f[:-4] for f in os.listdir(D+'/raw') if f.endswith('.png') and not f.startswith('bar')]:
        s=cv2.imread(D+'/raw/'+n+'.png')[:,:,:3].astype(F)/255; h,w=s.shape[:2]; s[:int(w/402*99)]*=n not in('plan','up','goals','tg','tg-m'); s[:int(w/402*82)]*=n!='wk';     # the page behind the sheet, which only reads as a slip here
        b=cv2.resize(bar,(w,h),interpolation=cv2.INTER_CUBIC); a=np.clip(b[:,:,3:],0,1); s=s*(1-a)+np.clip(b[:,:,:3],0,1)*a; cv2.imwrite(D+'/screens/'+n+'.png',(np.clip(s,0,1)*255+.5).astype(np.uint8)[:round(w*2.163)])
    sys.exit()
A=json.load(open(D+'/at.json')); L=A['L']; OUT=D+'/out/'+(L['out']+'-' if L.get('out') else ''); W,H=L['W']*3*Q,L['H']*Q; PW=L['W']*Q
def blur(v,s): k=max(1,int(s/6)); h,w=v.shape[:2]; o=cv2.GaussianBlur(cv2.resize(v,(w//k,h//k),interpolation=cv2.INTER_AREA),(0,0),s/k); return cv2.resize(o,(w,h),interpolation=cv2.INTER_LINEAR)
def box(h,w,R,o=0): y,x=np.mgrid[0:h,0:w].astype(F); X=np.abs(x-(w-1)/2)-(w/2-R); Y=np.abs(y-(h-1)/2)-(h/2-R); return np.clip(R-(np.hypot(np.maximum(X,0),np.maximum(Y,0))+np.minimum(np.maximum(X,Y),0))+.5+o,0,1)
# the ground: black, and the Ember low behind the phones, one light across all three
y,x=np.mgrid[0:H//4,0:W//4].astype(F); X,Y=x/W*4*3240,y/H*4*1440
g=np.zeros_like(X); GY,GK=L.get('glow',[1010,1])
for cx,k in((540,.8),(1620,1.),(2700,.9)): d=np.clip(1-np.hypot((X-cx)/760,(Y-GY)/560),0,1); g+=k*d*d*(3-2*d)
im=cv2.resize(g,(W,H),interpolation=cv2.INTER_LINEAR)[...,None]*EM*F([.7,.95,1])*.17*GK+F([.0021,.002,.0021]); del x,y,X,Y,g
# THE LINE: one lift climbing from the first post to the last
t=np.linspace(-40,3280,1400); s=t/3240; yy=1265-690*(np.clip(s,0,None)**1.35)-26*np.sin(s*np.pi*4)*(1-s*.4); P=(np.stack([t,yy],1)*Q*16).round().astype(np.int32)
line=np.zeros((H,W),np.uint8); L.get('line',1) and cv2.polylines(line,[P],False,255,int(9*Q),cv2.LINE_AA,4); line=line.astype(F)/255
im+=EM*(blur(line,9*Q)*.9+blur(line,34*Q)*.8+blur(line,110*Q)*.7)[...,None]; im=im*(1-line[...,None])+(EM*.9+F([.12,.16,.2]))*line[...,None]; del line
ph=np.concatenate([cv2.imread(D+f'/ph-{i}.png',-1) for i in range(3)],1).astype(F)/255; a=ph[:,:,3:]
im*=1-.55*blur(a[...,0],40*Q)[...,None]*(1-a); im=im*(1-a)+lin(ph[:,:,:3])*a; PA=a[...,0].copy(); del ph,a      # a soft shadow of itself on the light behind
fade=L.get('fade',1)*np.clip((np.arange(H)/Q-1110)/190,0,1); im*=(1-.988*fade*fade*(3-2*fade))[:,None,None].astype(F)      # it all falls into the dark under the name
S={}
for i,p in enumerate(L['list']):
    for f in p['up']:
        q=F(A['at'][f.get('p',i)])*Q
        s=S.setdefault(f['s'],lin(cv2.imread(D+'/screens/'+f['s']+'.png').astype(F)/255)); h0,w0=s.shape[:2]; k=w0/402; m=cv2.getPerspectiveTransform(F([[0,0],[w0,0],[w0,h0],[0,h0]]),q).astype(np.float64)
        x,y,w,h=[int(round(v*k)) for v in f['r']]; c=s[y:y+h,x:x+w]; R=f['q']*k; G=int(8*k); big=cv2.copyMakeBorder(c,G,G,G,G,cv2.BORDER_REPLICATE); al=np.zeros(big.shape[:2],F); al[G:-G,G:-G]=box(h,w,R); z=f['z']; ring=np.zeros_like(al); ring[G:-G,G:-G]=al[G:-G,G:-G]-box(h,w,R,-1.15*k/z)
        # at the phone's own angle, then moved so its middle is where the list says
        mid=m@np.float64([w0/2,h0*.4,1]); J=np.float64([[m[0,0]*mid[2]-m[2,0]*mid[0],m[0,1]*mid[2]-m[2,1]*mid[0]],[m[1,0]*mid[2]-m[2,0]*mid[1],m[1,1]*mid[2]-m[2,1]*mid[1]]])
        T=np.float64([[1,0,w0/2-z*big.shape[1]/2],[0,1,h0*.4-z*big.shape[0]/2],[0,0,1]])@np.diag([z,z,1.]); M=m@T; e=M@np.float64([big.shape[1]/2,big.shape[0]/2,1]); M=np.float64([[1,0,(i*1080+f['x'])*Q-e[0]/e[2]],[0,1,f['y']*Q-e[1]/e[2]],[0,0,1]])@M
        C=cv2.perspectiveTransform(np.float64([[[0,0],[big.shape[1],0],[big.shape[1],big.shape[0]],[0,big.shape[0]]]]),M)[0]; pad=300*Q; x0,y0=np.maximum(np.floor(C.min(0)).astype(int)-pad,0); x1,y1=np.minimum(np.ceil(C.max(0)).astype(int)+pad,[W,H]); B=im[y0:y1,x0:x1]; zz=2
        N=np.diag([zz,zz,1.])@np.float64([[1,0,-x0],[0,1,-y0],[0,0,1]])@M; N=np.float64([[1,0,-.5+.0],[0,1,-.5],[0,0,1]])@N@np.float64([[1,0,.5],[0,1,.5],[0,0,1]])
        warp=lambda v: cv2.resize(cv2.warpPerspective(v,N,((x1-x0)*zz,(y1-y0)*zz),flags=cv2.INTER_CUBIC),(x1-x0,y1-y0),interpolation=cv2.INTER_AREA)
        a2=np.clip(warp(al),0,1); c2=np.clip(warp(big*al[...,None]),0,None); r2=np.clip(warp(ring),0,1)[...,None]; A2=a2[...,None]
        sh=blur(np.roll(a2,14*Q,0),30*Q); B*=1-.88*np.clip(sh*1.25,0,1)[...,None]; B+=EM*(.26*blur(a2,8*Q)+.20*blur(a2,38*Q)+.09*blur(a2,80*Q))[...,None]*(1-A2)*(1-.9*PA[y0:y1,x0:x1,None])     # its light falls on the wall behind, hardly on the phone, or the metal looks like glass
        B[:]=B*(1-A2)+c2*1.1+F([.0125,.0108,.0105])*A2; B[:]=B*(1-r2*.9)+EM*r2*.9
        np.maximum(PA[y0:y1,x0:x1],a2,out=PA[y0:y1,x0:x1])
im=np.where(im>.75,.75+.25*(1-np.exp(-(im-.75)/.25)),im); v=enc(np.clip(im,0,1)); del im; v+=np.random.default_rng(3).normal(0,.0042,(H,W,1)).astype(F)
for i,p in enumerate(L['list']):
    c=v[:,i*PW:(i+1)*PW]; w=cv2.imread(D+f'/words-{i}.png',-1).astype(F)/255; c[:]=c*(1-w[:,:,3:])+w[:,:,:3]*w[:,:,3:]; cv2.imwrite(OUT+p['n']+'.png',(np.clip(c,0,1)*255+.5).astype(np.uint8))
cv2.imwrite(OUT+'all.png',(np.clip(cv2.resize(v,(3240,1440),interpolation=cv2.INTER_AREA),0,1)*255+.5).astype(np.uint8)); print('done')
