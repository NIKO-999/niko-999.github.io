"""His grip, found: no part of the hand inside the phone, the fingertips round its far edge, the thumb where it is wanted."""
from pose import *
from scipy.optimize import least_squares
import sys,json,os
HB=[i for i,n in enumerate(NM) if n.endswith('.R____head') and (n.startswith('finger') or n.startswith('metacarpal') or n=='wrist.R____head')]
used=np.unique(Q); hv=used[(SW[used]*np.isin(SI[used],HB)).sum(1)>.5]; pass
_c=nz(HEAD[IX['finger1-2.R']]-HEAD[IX['finger1-1.R']]); TA=nz(cr(_c,nr)); TH=[nz(cr(nz(HEAD[IX['finger1-3.R']]-HEAD[IX['finger1-2.R']]),nr)),nz(cr(nz(joint('finger1-3.R____tail')-HEAD[IX['finger1-3.R']]),nr))]
def thumb(a): return {'finger1-1.R':R(nr,a[0])@R(TA,a[1])@R(_c,a[2]),'finger1-2.R':R(TH[0],a[3]),'finger1-3.R':R(TH[1],a[4])}
def finger(i,a):
    o=curl(i,(a[0],a[1],a[1]*.62)); o[f'finger{i}-1.R']=R(nr,a[2])@o[f'finger{i}-1.R']; return o
TB=[i for i,n in enumerate(NM) if n in('finger1-2.R____head','finger1-3.R____head')]; isT=(SW[hv]*np.isin(SI[hv],TB)).sum(1)>.5      # the thumb goes in front of the phone, everything else behind it or round its edge
# the hand on its own: its bones from the wrist down, in the phone's axes
order=[i for i in range(len(NM)) if NM[i].endswith('.R') or NM[i].endswith('.R____head')]
def under(i):
    while i>=0:
        if NM[i]=='wrist.R____head': return True
        i=PA[i]
    return False
HO=[i for i in range(len(NM)) if under(i)]
def handonly(M,w,rot):
    G={},{}; g,p=G
    for i in HO:
        n=NM[i]; r=rot.get(n[:-8]) if n.endswith('____head') else None
        if NM[i]=='wrist.R____head': g[i]=M; p[i]=w; continue
        q=PA[i]; g[i]=g[q] if r is None else g[q]@r; p[i]=p[q]+g[q]@(HEAD[i]-HEAD[q])
    return g,p
SIh,SWh,Vh=SI[hv],SW[hv],REST[hv]
def pts(M,w,rot):
    g,p=handonly(M,w,rot); wi=IX['wrist.R____head']; O=np.zeros_like(Vh); A=np.zeros((len(NM),3,3)); T_=np.zeros((len(NM),3)); A[:]=M; T_[:]=w-M@HEAD[wi]
    for i in HO: A[i]=g[i]; T_[i]=p[i]-g[i]@HEAD[i]
    for k in range(4): O+=SWh[:,k:k+1]*(np.einsum('nij,nj->ni',A[SIh[:,k]],Vh)+T_[SIh[:,k]])
    return O,g,p
HX=np.array([PW/2,PH/2,PT/2])
def unpack(x):
    grip=x[:6]; fi={i:x[6+3*(i-2):9+3*(i-2)] for i in range(2,6)}; th=x[18:23]; return grip,fi,th
def place(x):
    (d_,roll,tilt,kx,ky,kz),fi,th=unpack(x); c,s=np.cos(np.radians(d_)),np.sin(np.radians(d_)); dt=np.array([-c,s,0]); st=np.array([s,c,0]); H=np.stack([dt,st,cr(st,dt)],1); H=R(st,roll)@R(dt,tilt)@H; M=H@HR.T; w=np.array([kx,ky,kz])-M@(K[3]-W); rot=thumb(th)
    for i in fi: rot.update(finger(i,fi[i]))
    return M,w,rot
TIP={i:joint(f'finger{i}-3.R____tail') for i in range(1,6)}
def tips(g,p): 
    o={}
    for i in range(1,6): b=IX[f'finger{i}-3.R']; o[i]=p[b]+g[b]@(TIP[i]-HEAD[b])
    return o
X0=np.array([34,-35,0,.22,-.25,-.24, 12,22,0, 18,38,0, 20,42,0, 24,44,0, 0,-10,0,8,8],float)
def cost(x,want,only=None,x0=X0):
    M,w,rot=place(x); O,g,p=pts(M,w,rot); q=O+np.array([0,0,PT/2]); a=HX-np.abs(q); t=tips(g,p); over=(a[:,0]>0)&(a[:,1]>0); z=q[:,2]
    back=over&~isT&(q[:,0]>-.29); front=over&isT; side=(a>0).all(1)&~back&~front
    r=[np.where(back,np.maximum(z+HX[2],0),0)*14*np.minimum(1,np.maximum(0,(HX[0]-q[:,0])/.03)),np.where(front,np.maximum(HX[2]-z,0),0)*14*np.minimum(1,np.maximum(0,(HX[0]-q[:,0])/.03)),np.where(side,a.min(1),0)*20]
    for i,(v,k) in want.items(): r.append((t[i]-np.array(v))*k)
    e=(x-x0)/np.array([25,25,18,.25,.25,.25]+[30,30,8]*4+[30,30,20,25,25]); r.append(e*.16)
    lo=np.minimum(x[[6,7,9,10,12,13,15,16,21,22]]+np.array([10,0]*4+[15,15]),0)*.03; hi=np.maximum(x[[7,10,13,16]]-85,0)*.03; r+= [lo,hi]
    return np.concatenate(r)
FT={2:((-.36,.42,-.13),2.5),3:((-.425,.17,.02),4),4:((-.425,-.05,.02),4),5:((-.41,-.26,.01),3)}
def find(thumb_at,x0=X0,n=60): return least_squares(cost,x0,args=({**FT,1:(thumb_at,5)},None,x0),max_nfev=n,diff_step=1e-3).x
if __name__=='__main__':
    rest=find((.30,.16,.11)); M,w,rot=place(rest); O,g,p=pts(M,w,rot); q=O+np.array([0,0,PT/2]); a=HX-np.abs(q); print('deepest',np.where((a>0).all(1),a.min(1),0).max(),{k:v.round(2).tolist() for k,v in tips(g,p).items()}); print(rest.round(1).tolist())
    out={'rest':rest.tolist()}
    # the thumb alone moves for the presses, the rest of the hand stays as it is
    def press(at,x0=rest):
        f=lambda y:cost(np.concatenate([x0[:18],y]),{1:(at,16)},None,x0)
        return np.concatenate([x0[:18],least_squares(f,x0[18:],max_nfev=60,diff_step=1e-3).x])
    for n,at in json.loads(sys.argv[1]).items() if len(sys.argv)>1 else (): out[n]=press(at).tolist(); M,w,rot=place(np.array(out[n])); O,g,p=pts(M,w,rot); print(n,tips(g,p)[1].round(2))
    json.dump(out,open(os.path.dirname(os.path.abspath(__file__))+'/grip.json','w'))
