"""The poses: the phone in front of him, his right hand round it, the arm that carries it."""
from human import *
nz=lambda v:np.asarray(v,float)/np.linalg.norm(v); cr=np.cross
PW,PH,PT=.719,1.500,.0875
def frame(x,y): z=nz(cr(x,y)); y=nz(cr(z,x)); return np.stack([nz(x),y,z],1)
def between(a,b):
    a,b=nz(a),nz(b); v=cr(a,b); s=np.linalg.norm(v); return np.eye(3) if s<1e-9 else R(v,np.degrees(np.arctan2(s,a@b)))
W=HEAD[IX['wrist.R']]; K=[None]+[HEAD[IX[f'finger{i}-1.R']] for i in range(1,6)]
dr=nz(K[3]-W); sr=nz(K[2]-K[5]); sr=nz(sr-dr*(sr@dr)); nr=cr(sr,dr); HR=np.stack([dr,sr,nr],1)
def curl(i,a):
    """finger i closed by three angles towards the palm"""
    out={}
    for j,x in enumerate(a):
        h=HEAD[IX[f'finger{i}-{j+1}.R']]; e=HEAD[IX[f'finger{i}-{j+2}.R']] if j<2 else joint(f'finger{i}-3.R____tail'); f=nz(e-h); ax=nz(cr(f,nr)); out[f'finger{i}-{j+1}.R']=R(ax,x)
    return out
def arm(rot,wrist,M,pole):
    """the upper arm and the forearm turned so that the wrist is there, the elbow towards the pole, and the hand turned to M"""
    G,P=solve(rot); s=P[IX['upperarm01.R']]; Gs=G[PA[IX['upperarm01.R____head']]] if False else G[IX['shoulder01.R']]
    e0,w0,s0=HEAD[IX['lowerarm01.R']],HEAD[IX['wrist.R']],HEAD[IX['upperarm01.R']]; a=np.linalg.norm(e0-s0); b=np.linalg.norm(w0-e0); D_=wrist-s; L=min(np.linalg.norm(D_),(a+b)*.995); u=nz(D_); x=(a*a-b*b+L*L)/(2*L); h=np.sqrt(max(a*a-x*x,0)); p=np.asarray(pole,float)-s; p=nz(p-u*(p@u)); e=s+u*x+p*h; w=s+u*L
    U=between(Gs@(e0-s0),e-s); Gu=U@Gs; f0=Gu@(w0-e0); Lr=between(f0,w-e); Gl=Lr@Gu
    # the turn of the wrist is shared out along the forearm
    ax=nz(w-e); rel=M@Gl.T; tw=np.degrees(np.arctan2((rel-rel.T)[[2,0,1],[1,2,0]]@ax/2,(np.trace(rel)-ax@rel@ax)/2)); Gl2=R(ax,tw*.6)@Gl
    rot=dict(rot); rot['upperarm01.R']=Gs.T@Gu; rot['lowerarm01.R']=Gu.T@R(ax,tw*.25)@Gl; g1=R(ax,tw*.25)@Gl; rot['lowerarm02.R']=g1.T@Gl2; rot['wrist.R']=Gl2.T@M; return rot
def hold(ph,Fp,grip,thumb,fingers,base=None,pole=(-4.6,3.2,-.6)):
    """ph: middle of the phone's glass; Fp: its axes (right, up, out of the glass). grip: angles of the hand and where the middle knuckle is behind it"""
    d_,roll,tilt,kx,ky,kz=grip; c,s=np.cos(np.radians(d_)),np.sin(np.radians(d_)); dt=np.array([-c,s,0]); st=np.array([s,c,0]); nt=cr(st,dt); H=np.stack([dt,st,nt],1); H=R(st,roll)@R(dt,tilt)@H; M=Fp@H@HR.T
    k3=ph+Fp@np.array([kx,ky,kz]); w=k3-M@(K[3]-W); rot=dict(base or {}); rot=arm(rot,w,M,pole)
    for i,a in fingers.items(): rot.update(curl(i,a))
    rot.update(thumb); return rot
