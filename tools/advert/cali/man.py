"""SOMEBODY ON THE BAR: a man built from MakeHuman's own body (its mesh, shapes, bones and weights, all CC0) and moved by hand, so the outline is a real one.
Asked for on 27 December 2026: "Can you do the out shadow of someone actually doing a pulling up".
     DATA is makehuman/data out of https://github.com/makehumancommunity/makehuman
   pose(k) gives every point of him, in metres, back to the camera, hands on a bar at Z = BAR and Y = 0."""
import json, math, os, numpy as np
DATA=os.environ.get('MH','/home/user/makehumancommunity/makehuman/makehuman/data')+'/'
V3=lambda *a:np.array(a,float); un=lambda v:v/np.linalg.norm(v); BAR=2.42+.0165; GRIP=.335
def rot(ax,deg):
    ax=un(np.asarray(ax,float)); a=math.radians(deg); K=np.array([[0,-ax[2],ax[1]],[ax[2],0,-ax[0]],[-ax[1],ax[0],0]]); return np.eye(3)+math.sin(a)*K+(1-math.cos(a))*K@K
def frame(d,n): d=un(d); n=un(n-d*(n@d)); return np.stack([d,n,np.cross(d,n)],1)
def between(a,b):       # the least turn that takes one way to the other
    a,b=un(a),un(b); c=np.cross(a,b); s=np.linalg.norm(c); return np.eye(3) if s<1e-8 else rot(c,math.degrees(math.atan2(s,a@b)))
def log(R): a=math.acos(max(-1,min(1,(np.trace(R)-1)/2))); return V3(0,0,0) if a<1e-6 else a/(2*math.sin(a))*V3(R[2,1]-R[1,2],R[0,2]-R[2,0],R[1,0]-R[0,1])
def part(R,k): v=log(R); a=np.linalg.norm(v); return np.eye(3) if a<1e-8 else rot(v,math.degrees(a)*k)
# ── the body: well trained, not a bodybuilder
def _obj():
    v=[];g={};cur=None
    for l in open(DATA+'3dobjs/base.obj'):
        if l[:2]=='v ': v.append([float(x) for x in l.split()[1:4]])
        elif l[:2]=='g ': cur=g.setdefault(l.split()[1],[])
        elif l[:2]=='f ': q=[int(x.split('/')[0])-1 for x in l.split()[1:]]; cur.append(q if len(set(q))==4 else list(dict.fromkeys(q)))
    return np.array(v),g
B,GR=_obj()
def add(f,k):
    for l in open(DATA+'targets/'+f+'.target'):
        q=l.split()
        if len(q)==4 and q[0][0]!='#': B[int(q[0])]+=k*V3(*map(float,q[1:]))
M='macrodetails/'
for f,k in ((M+'caucasian-male-young',.6),(M+'african-male-young',.4),(M+'universal-male-young-maxmuscle-averageweight',.85),(M+'universal-male-young-averagemuscle-averageweight',.15),
            (M+'proportions/male-young-maxmuscle-averageweight-idealproportions',.5),(M+'height/male-young-maxmuscle-averageweight-maxheight',.12)): add(f,k)
for f,k in (('neck/neck-scale-horiz-incr',.55),('torso/torso-vshape-incr',.75),('torso/torso-muscle-dorsi-incr',.7),('armslegs/l-upperarm-muscle-incr',.35),('armslegs/r-upperarm-muscle-incr',.35),('armslegs/l-lowerarm-muscle-incr',.3),('armslegs/r-lowerarm-muscle-incr',.3)): add(f,k)
B*=.1
S=json.load(open(DATA+'rigs/default.mhskel')); BN=S['bones']; J={k:B[v].mean(0) for k,v in S['joints'].items()}; HD=lambda b:J[BN[b]['head']]; TL=lambda b:J[BN[b]['tail']]
ORDER=[]
def _o(b):
    if b in ORDER: return
    if BN[b]['parent']: _o(BN[b]['parent'])
    ORDER.append(b)
for b in BN: _o(b)
WT=np.zeros((len(B),len(ORDER)))
for b,l in json.load(open(DATA+'rigs/default_weights.mhw'))['weights'].items():
    for i,w in l: WT[i,ORDER.index(b)]+=w
WT/=np.maximum(WT.sum(1,keepdims=True),1e-9)
# STRICT FORM, on request ("Make it looks like real pull up form"): hands just outside his shoulders, arms straight at the bottom, elbows driven DOWN and staying under his hands (never out to the sides), shoulder blades down, chest up to the bar, chin over it, legs together and still
# ── how he hangs. In his own space x is his left, y is up and z the way he faces, which is away from the camera
mix=lambda a,b,k:a+(b-a)*k
def arm(R,P,s,k,shrug,fwd):
    """one arm, from a shoulder that is already placed to a hand that never moves: the elbow is worked out"""
    q='.L' if s>0 else '.R'; A0,E0,W0=HD('upperarm01'+q),HD('lowerarm01'+q),HD('wrist'+q); A=P['upperarm01'+q]
    i,c,m=HD('finger2-1'+q),HD('finger5-1'+q),HD('finger3-1'+q); h0=un((i+c+m)/3-W0); l0=i-c; pn=un(np.cross(h0,l0)); pn=pn if pn@(TL('finger3-3'+q)-m)>0 else -pn
    tilt=mix(3,-14,k); h=rot((1,0,0),tilt)@rot((0,0,1),-s*mix(4,-1,k))@V3(0,1,0); n=rot((1,0,0),tilt)@V3(0,0,1)                       # the hand: up, palm to the bar, and lying back a little at the top
    Rh=frame(h,n)@frame(h0,pn).T; mc=Rh@((i+c+m)/3-W0); W=V3(s*GRIP,BAR,0)-mc-n*.034+h*.020                                              # the bar lies at the foot of the fingers
    L1,L2=np.linalg.norm(E0-A0),np.linalg.norm(W0-E0); d=W-A; L=min(np.linalg.norm(d),(L1+L2)*.9985); u=un(d); a=(L*L+L1*L1-L2*L2)/(2*L); pole=V3(s*mix(.42,.06,min(1,k*1.6)),-1,mix(.55,.16,min(1,k*1.6))); pole=un(pole-u*(pole@u)); E=A+u*a+pole*math.sqrt(max(0,L1*L1-a*a)); nr=np.cross(pole,u)
    n0=np.cross(E0-A0,W0-E0); Ru=frame(E-A,nr)@frame(E0-A0,n0).T; Rf=frame(W-E,nr)@frame(W0-E0,n0).T; Rs=R['shoulder01'+q]
    lean=between(Rs@(E0-A0),E-A)@Rs; tw=lean.T@Ru; R['upperarm01'+q]=lean@part(tw,.45); R['upperarm02'+q]=Ru; R['lowerarm01'+q]=Rf@np.eye(3)
    f=un(W-E); T=between(Rh@Rf.T@f,f)@Rh@Rf.T; R['lowerarm02'+q]=part(T,.5)@Rf; R['wrist'+q]=Rh; P['_w'+q]=W
    ax=un(Rh@l0); ax=ax if (np.cross(ax,h)@n)>0 else -ax
    for j in range(2,6):        # the fingers side by side, over the bar and down the far side of it
        v=Rh@(TL(f'finger{j}-2{q}')-HD(f'finger{j}-1{q}')); v=v-n*(v@n); shut=between(v,h+V3(-s,0,0)*(3.5-j)*.05)
        for z,g in zip('123',(62,152,205)): w=Rh@(TL(f'finger{j}-{z}{q}')-HD(f'finger{j}-{z}{q}')); w=shut@w; w=w-ax*(w@ax); own=math.degrees(math.atan2(np.cross(h,w)@ax,h@w)); R[f'finger{j}-{z}{q}']=rot(ax,g+(j-3)*3-own)@shut@Rh
    for z,(a,b,c_) in zip('123',((.72,.30,.42),(.55,.10,.85),(.10,.55,.80))): v0=TL(f'finger1-{z}{q}')-HD(f'finger1-{z}{q}'); R[f'finger1-{z}{q}']=between(Rh@v0,V3(-s*a,0,0)+h*b+n*c_)@Rh      # the thumb goes round under it
def pose(k,sway=0,knee=9,cross=0,drop=0,reach=1.0,look=0):
    """k: 0 hanging, 1 chin over the bar. sway: how far his legs trail, in degrees"""
    R,P={},{}; pitch=mix(2,17,k); e=k*k*(3-2*k)
    G={b:np.eye(3) for b in ORDER}
    trunk=lambda a:rot((1,0,0),-a)          # lies back
    G['root']=trunk(pitch*.6)@rot((1,0,0),sway*.35)
    for i,b in enumerate(('spine05','spine04','spine03','spine02','spine01')): G[b]=trunk(pitch*.6+(i+1)*mix(.8,3.6,k))@rot((1,0,0),sway*.35*(1-i/5))
    top=G['spine01']; G['neck01']=trunk(pitch*.6+mix(2,8,k)); G['neck02']=trunk(pitch*.5+mix(4,8,k)); G['neck03']=trunk(mix(8,8,k)+look*.6); G['head']=trunk(mix(12,9,k)+look)
    for s,q in ((1,'.L'),(-1,'.R')):
        up=mix(27,-3,e); G['clavicle'+q]=top@rot((0,0,1),s*up)@rot((0,1,0),s*mix(-4,6,e)); G['shoulder01'+q]=top@rot((0,0,1),s*(up+mix(26,1,e)))
    kid=set()
    for b in ORDER:
        if G[b] is not None and not np.allclose(G[b],np.eye(3)): kid.add(b)
    def run(keys,P0):
        for b in ORDER:
            pa=BN[b]['parent']
            if b not in R: R[b]=G[b] if b in kid else (R[pa] if pa else G[b])
            P[b]=P0 if not pa else R[pa]@(HD(b)-HD(pa))+P[pa]
    # the legs: together, all but straight, toes pointed
    for s,q in ((1,'.L'),(-1,'.R')):
        th=mix(-4,-9,k)+sway*.9; ad=-s*(8.0+(1.6 if s>0 else 1.2)*cross); T_=rot((0,0,1),ad)@rot((1,0,0),th+(3 if s>0 else -3)*cross); Lw=rot((0,0,1),ad-s*1.6-s*3*cross)@rot((1,0,0),th+knee+(5 if s>0 else -5)*cross+sway*.5)
        for b in ('upperleg01','upperleg02'): G[b+q]=T_; kid.add(b+q)
        for b in ('lowerleg01','lowerleg02'): G[b+q]=Lw; kid.add(b+q)
        G['foot'+q]=Lw@rot((0,1,0),s*6)@rot((1,0,0),40); kid.add('foot'+q)
    run(None,V3(0,0,0)); mid=(P['upperarm01.L']+P['upperarm01.R'])/2
    want=V3(0,BAR-mix(REACH*reach,.195,k)-drop,mix(-.055,-.185,k)); off=want-mid
    for b in P: P[b]=P[b]+off
    for s in (1,-1): arm(R,P,s,k,0,0)
    for b in ORDER:         # the arms again, now that they are turned
        pa=BN[b]['parent']
        if pa and any(b.startswith(q) for q in ('upperarm','lowerarm','wrist','metacarpal','finger')):
            if b.startswith('metacarpal'): R[b]=R[pa]
            P[b]=R[pa]@(HD(b)-HD(pa))+P[pa]
    X=np.zeros_like(B)
    for i,b in enumerate(ORDER):
        w=WT[:,i]; m=w>1e-5; X[m]+=w[m,None]*((B[m]-HD(b))@R[b].T+P[b])
    return X*V3(-1,1,1),P,R
A_=HD('upperarm01.L'); REACH=(np.linalg.norm(HD('lowerarm01.L')-A_)+np.linalg.norm(HD('wrist.L')-HD('lowerarm01.L')))*.985+.085
to_world=lambda X:X[:,[0,2,1]]
FACES=[f for f in GR['body'] if not all(B[i,1]<-.742 for i in f)]     # his feet are inside his shoes
# ── what he has on: training shorts and shoes, and short hair. Each is laid over the body at rest and goes where the body goes
sm=lambda a,b,v:np.clip((v-a)/(b-a),0,1)**2*(3-2*np.clip((v-a)/(b-a),0,1))
def normals(X,F):
    n=np.zeros_like(X)
    for f in F:
        a=np.cross(X[f[1]]-X[f[0]],X[f[2]]-X[f[0]]); n[f]+=a
    return n/np.maximum(np.linalg.norm(n,axis=1,keepdims=True),1e-12)
def dress():
    N=normals(B,FACES); c=V3(0,HD('head')[1]+.105,.045); d=B-c; L=np.linalg.norm(d,axis=1); u=d/np.maximum(L,1e-9)[:,None]; hd=(B[:,1]>HD('head')[1]+.02)&(np.arange(len(B))<13380)
    hair=sm(.30,1.0,u[:,1]-.75*np.maximum(u[:,2],0)+.25*np.maximum(-u[:,2],0)); front=sm(.10,.35,u[:,1]-.55*np.maximum(u[:,2]-.2,0)); g=np.sin(B[:,0]*230)*np.sin(B[:,2]*190+1)*.0028
    B[hd]+=(u*(.004*front+.0125*hair+g*hair)[:,None])[hd]
    T=GR['helper-tights']; y0,y1=-.165,.262; F=[f for f in T if all(y0-.03<B[i,1]<y1+.03 for i in f)]; I=sorted({i for f in F for i in f}); n=normals(B,T); D=n[I].copy(); D[:,1]*=.15; y=B[I,1]
    k=.007+.023*sm(.12,-.15,y); leg=np.sign(B[I,0]); q=np.sin(np.arctan2(B[I,2]-.01,B[I,0]-leg*.115)*5+y*22+leg)*.006*sm(.06,-.12,y); X=B[I]+D*(k+q)[:,None]; X[:,1]=np.clip(X[:,1],y0,y1)
    m={v:i for i,v in enumerate(I)}; return X,WT[I],[[m[i] for i in f] for f in F]
SH_X,SH_W,SH_F=dress()
def foot(q):
    I=[i for i in range(13380) if B[i,1]<-.722-.0 and (B[i,0]>0)==(q=='.L')]; X=B[I].copy(); c=X.mean(0); lo=X[:,1].min(); X=c+(X-c)*V3(1.09,1.0,1.03); X[:,1]=np.where(X[:,1]<lo+.03,lo-.018,X[:,1]+.006); return X
def skin(X0,W,R,P):
    X=np.zeros_like(X0)
    for i,b in enumerate(ORDER):
        w=W[:,i]; m=w>1e-5; X[m]+=w[m,None]*((X0[m]-HD(b))@R[b].T+P[b])
    return X*V3(-1,1,1)
def whole(k,**kw):
    """him, his shorts and his two shoes, as points in the scene's own space"""
    X,P,R=pose(k,**kw); return to_world(X),to_world(skin(SH_X,SH_W,R,P)),[to_world(((FT[q]-HD('foot'+q))@R['foot'+q].T+P['foot'+q])*V3(-1,1,1)) for q in ('.L','.R')]
FT={q:foot(q) for q in ('.L','.R')}
