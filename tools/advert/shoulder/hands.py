"""HIS RIGHT ARM, CLOSE UP: MakeHuman's own arm made two hundred times finer, and everything a hand has that a model of one does not. The coarse arm is posed as before; the fine one is worked out from it and the detail stands off it, so it moves with him."""
import numpy as np, scipy.sparse as sp
from human import *
unit=lambda v:v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),1e-9)
def finer(n,F):
    """one step of Catmull and Clark, as a matrix from the old points to the new, and the new faces"""
    m=len(F); E=np.sort(np.stack([F,np.roll(F,-1,1)],2).reshape(-1,2),1); U,inv=np.unique(E,axis=0,return_inverse=True); inv=inv.reshape(-1); e=len(U); fi=np.repeat(np.arange(m),4)
    FP=sp.csr_matrix((np.full(4*m,.25),(fi,F.ravel())),(m,n)); cnt=np.bincount(inv,minlength=e); rim=cnt<2; EF=sp.csr_matrix((np.ones(4*m),(inv,fi)),(e,m)); EV=sp.csr_matrix((np.full(2*e,.5),(np.repeat(np.arange(e),2),U.ravel())),(e,n))
    ins=sp.diags((~rim).astype(float)); EP=ins@(EV*.5+(sp.diags(.5/np.maximum(cnt,1))@EF@FP))+sp.diags(rim.astype(float))@EV
    val=np.bincount(U.ravel(),minlength=n); VF=sp.csr_matrix((np.ones(4*m),(F.ravel(),fi)),(n,m)); vf=np.bincount(F.ravel(),minlength=n); VE=sp.csr_matrix((np.ones(2*e),(U.ravel(),np.repeat(np.arange(e),2))),(n,e)); k=np.maximum(val,1).astype(float)
    onrim=np.zeros(n,bool); onrim[U[rim].ravel()]=True; q=sp.diags(1/k)
    VI=q@(sp.diags(1/np.maximum(vf,1))@VF@FP)+q@(2*(sp.diags(1/k)@VE@EV))+sp.diags((k-3)/k); RE=sp.csr_matrix((np.repeat(rim,2).astype(float),(U.ravel(),np.repeat(np.arange(e),2))),(n,e)); VR=sp.diags(np.full(n,.5))@(RE@EV)*.5+sp.diags(np.full(n,.5)); VP=sp.diags((~onrim).astype(float))@VI+sp.diags(onrim.astype(float))@VR
    a=inv.reshape(m,4); f=np.arange(m)+n+e; N=np.concatenate([np.stack([F[:,j],a[:,j]+n,f,a[:,(j+3)%4]+n],1) for j in range(4)]); return sp.vstack([VP,EP,FP]).tocsr(),N
def outward(V,F):
    n=np.cross(V[F[:,2]]-V[F[:,0]],V[F[:,3]]-V[F[:,1]]); O=np.zeros_like(V)
    for k in range(4):
        for c in range(3): O[:,c]+=np.bincount(F[:,k],n[:,c],len(V))
    return unit(O)
ARM=['upperarm01.R','upperarm02.R','lowerarm01.R','lowerarm02.R','wrist.R']+[f'metacarpal{k}.R' for k in range(1,5)]+[f'finger{f}-{j}.R' for f in range(1,6) for j in range(1,4)]
w_=(SW*np.isin(SI,[IX[k+'____head'] for k in ARM if k+'____head' in IX])).sum(1); a_=unit(HEAD[IX['lowerarm01.R']]-HEAD[IX['upperarm01.R']]); down=(REST-HEAD[IX['upperarm01.R']])@a_
AF=(w_[Q]>.5).all(1)&(down[Q].min(1)>1.15); ai,inv=np.unique(Q[AF],return_inverse=True); af=inv.reshape(-1,4)
def build(levels=4):
    S=sp.identity(len(ai),format='csr'); F_=af
    for _ in range(levels): M,F_=finer(S.shape[0],F_); S=(M@S).tocsr()
    return S,F_
S,FN=build(4); C0=REST[ai]; V0_=S@C0; N0=outward(V0_,FN); J=lambda n:HEAD[IX[n+'.R____head']]; nV=len(V0_)
# ---- where every point is on him: along which finger, how far, and how far round it from the back
wr=J('wrist'); fore=unit(J('finger3-1')-wr); side=unit(J('finger2-1')-J('finger5-1')); side=unit(side-fore*(side@fore)); back=unit(np.cross(side,fore)); back=back if back[0]<0 else -back
BW=lambda names:S@((SW*np.isin(SI,[IX[k+'.R____head'] for k in names if k+'.R____head' in IX])).sum(1)[ai])
def ring(i,d=None):
    p=[J(f'finger{i}-{j}') for j in (1,2,3)]+[joint(f'finger{i}-3.R____tail')]; th=unit(p[3]-p[1])
    if d is None: d=back if i>1 else unit(np.cross(th,unit(J('finger2-1')-J('finger1-1')))); d=d if d@back>0 else -d
    w=BW([f'finger{i}-{j}' for j in (1,2,3)]); L=[np.linalg.norm(b-a) for a,b in zip(p,p[1:])]; s0=np.concatenate([[0],np.cumsum(L)]); best=np.full(nV,1e9); s=np.zeros(nV); a=np.zeros(nV); r=np.zeros(nV)
    for k in range(3):
        f=unit(p[k+1]-p[k]); t=(V0_-p[k])@f; t_=np.clip(t,-9 if k==0 else 0,9 if k==2 else L[k]); q=V0_-p[k]-t_[:,None]*f; m=np.linalg.norm(q,axis=1); dd=unit(d-f*(d@f)); e=np.cross(dd,f); c=m<best; best[c]=m[c]; s[c]=(s0[k]+t_)[c]; a[c]=np.arctan2(q@e,q@dd)[c]; r[c]=m[c]
    return dict(w=w,s=s,a=a,r=r,j=s0,d=d)
RG={i:ring(i) for i in range(1,6)}
def vnoise(p,seed=0):
    """smooth noise, about -1 to 1"""
    g=np.random.default_rng(seed).normal(size=(32,32,32)).astype(np.float32); q=p%32; i=q.astype(int); f=q-i; f=f*f*(3-2*f); o=0
    for a in (0,1):
        for b in (0,1):
            for c in (0,1): o=o+g[(i[:,0]+a)%32,(i[:,1]+b)%32,(i[:,2]+c)%32]*(f[:,0] if a else 1-f[:,0])*(f[:,1] if b else 1-f[:,1])*(f[:,2] if c else 1-f[:,2])
    return o*.9
def fbm(p,sc,n=3,seed=0): return sum(vnoise(p*sc*2**k+k*7.3,seed+k)*.5**k for k in range(n))/1.6
st=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1)); bell=lambda x,w:np.exp(-(x/w)**2)
# ---- the nails: a patch of large faces inside a ring of very thin ones, on every finger of the model
from scipy.spatial import cKDTree
_E=sp.csr_matrix((np.ones(FN.size),(FN.ravel(),np.roll(FN,-1,1).ravel())),(nV,nV)); LAP=_E+_E.T; LAP=sp.diags(1/np.asarray(LAP.sum(1)).ravel())@LAP
def nail(i):
    p=joint(f'finger{i}-3.R____tail'); q=J(f'finger{i}-3'); th=unit(p-q); X=C0[af]; c=X.mean(1); n=unit(np.cross(X[:,2]-X[:,0],X[:,3]-X[:,1])); n=n if (n*unit(c-(q+np.clip((c-q)@th,0,9)[:,None]*th))).sum(1).mean()>0 else -n
    e=np.linalg.norm(np.roll(X,-1,1)-X,axis=2); thin=np.minimum(e[:,0]+e[:,2],e[:,1]+e[:,3])/2; L=np.linalg.norm(p-q); mine=(SW*np.isin(SI,[IX[f'finger{i}-3.R____head']])).sum(1)[ai][af].min(1)>.5; t=(c-q)@th/L; ok=mine&(thin>(.0165 if i<5 else .0095))&(t>(.36 if i<5 else .52))&(t<1.06); d=RG[i]['d']; d=unit(d-th*(d@th)); start=np.nonzero(ok&(t>.45)&(t<.85)&(n@d>.45))[0]; a=start[np.argmax((e[start,0]+e[start,2])*(e[start,1]+e[start,3]))]
    got={int(a)}; edge=[int(a)]
    while edge:
        f=edge.pop()
        for g in np.nonzero(np.isin(af,af[f]).sum(1)==2)[0]:
            if int(g) not in got and ok[g] and n[g]@n[a]>.55: got.add(int(g)); edge.append(int(g))
    got=np.array(sorted(got)); return got,unit(n[got].sum(0))
NAILS={}
for i in range(1,6): NAILS[i],_d=nail(i); RG[i]=ring(i,_d)
REG=np.zeros(nV)          # which nail a point is of, 0 for none
SD=np.full(nV,9.)         # how far from the edge of a nail, inside it above nought
for i,got in NAILS.items():
    m=np.isin(np.arange(len(FN))%len(af),got); inside=np.zeros(nV,bool); inside[FN[m].ravel()]=True; rim=np.zeros(nV,bool); rim[FN[~m].ravel()]=True; rim&=inside; g=RG[i]; near=np.nonzero((g['w']>.5)&(g['s']>g['j'][2]-.02))[0]
    t_=cKDTree(V0_[rim]).query(V0_[near])[0]*np.where(inside[near],1,-1); f=np.zeros(nV); f[near]=t_
    for _ in range(26): f=np.where(np.abs(f)<9,LAP@f,f)      # the corners of the coarse mesh come off
    SD[near]=np.where(SD[near]>8,f[near],SD[near]); REG[near]=i
def waves(s,at,w,amp,u=0,bow=0,jit=.0,seed=0):
    """fine folds lying across: at each place, w wide, bowed over u"""
    o=0; r=np.random.default_rng(seed)
    for k,(c,a) in enumerate(zip(at,amp)): o=o+a*bell(s-c-bow*u*u*(1 if c>=np.mean(at) else -1)-jit*vnoise(np.stack([u*26,s*0+k*3.1,s*0],1),seed+k),w*(1+.25*r.normal()))
    return o
def line(P,w,amp,uv,ends=.06,seed=0,wob=.0):
    """a line drawn on the hand: P are points of it in the hand's own flat coordinates"""
    P=np.asarray(P,float); from_=np.concatenate([[0],np.cumsum(np.linalg.norm(np.diff(P,axis=0),axis=1))]); from scipy.interpolate import CubicSpline; c=CubicSpline(from_,P); t=np.linspace(0,from_[-1],260); q=c(t); d,k=cKDTree(q).query(uv+wob*np.stack([vnoise(np.column_stack([uv*9,uv[:,0]*0]),seed),vnoise(np.column_stack([uv*9,uv[:,0]*0+5]),seed+1)],1)); L=from_[-1]; return amp*bell(d,w)*st(0,ends*L,t[k])*(1-st((1-ends)*L,L,t[k]))
def detail():
    """how far each point stands off the plain shape, in decimetres, and what colours him; all of it on him as he stands"""
    P=V0_; h=np.zeros(nV); red=np.zeros(nV); dark=np.zeros(nV); blue=np.zeros(nV); pad=np.zeros(nV)
    q=P-wr; X,Y,Zb=q@side,q@fore,q@back; dors=st(-.1,.55,N0@back); palm=st(-.05,.55,-(N0@back)); uv=np.stack([X,Y],1); hw=BW(['wrist']+[f'metacarpal{k}' for k in range(1,5)]+['finger1-1']); fw=BW(['lowerarm01','lowerarm02','upperarm01','upperarm02'])
    # nothing on him is smooth: slow unevenness, then finer
    h+=.0080*fbm(P,5.5,3,1)+.0015*fbm(P,24,3,5); 
    for i,g in RG.items():
        w=st(.35,.9,g['w']); s,a,j=g['s'],g['a'],g['j']; u=g['r']*np.sin(a); back_=st(-.15,.55,np.cos(a)); front=st(-.1,.5,-np.cos(a)); k1,k2=(j[1],j[2]) if i>1 else (j[2],None); r_=np.random.default_rng(40+i)
        big=1.15 if i==1 else 1.
        # the folds over the joints
        for c,n_,sp_,am in ([(k1,7,.0135*big,.0054),(k2,4,.0100,.0030)] if k2 else [(k1,8,.0140,.0060)]):
            at=c+(np.arange(n_)-(n_-1)/2)*sp_+r_.normal(size=n_)*sp_*.18; am_=-am*np.exp(-((np.arange(n_)-(n_-1)/2)/(n_*.42))**2)*r_.uniform(.65,1.25,n_); y=waves(s,at,.0036,am_,u,1.9 if i>1 else 1.3,.0045,i*11); fall=back_*np.exp(-(u/.062)**4)*w
            h+=y*fall+.0085*big*bell(s-c,.045)*back_*w; dark+=-y*fall/.0062; red+=.55*bell(s-c,.055)*back_*w
            h+=waves(s,[c-.012,c+.004,c+.018],.0026,[-.0026]*3,u,.6,.004,i*13+3)*w*(1-back_)*(1-front)          # and they run a little way round the side
        # the creases on the inside of him
        for c,am in ([(j[2]-.012,.0056),(j[1]-.010,.0062),(j[1]+.016,.0038),(j[0]+.215,.0056)] if i>1 else [(j[2]-.012,.0060),(j[2]+.012,.0032)]):
            y=waves(s,[c],.0056,[-am],u,.35,.004,i*17+int(c*100)); h+=y*front*w; dark+=-y*front*w/.0075
        red+=(.75*st(j[2]+.10,j[3]-.02,s)+.12)*w*(.4+.6*front); pad+=st(j[2]+.03,j[2]+.10,s)*front*w
        # long, faint lines down the sides
        h+=-.0006*np.abs(fbm(np.stack([a*2.2,s*3+i*4,a*0],1),3.2,2,60+i))*w
    # nails
    d=SD; on=REG>0; pr=st(-.045,-.008,d)*(1-st(-.004,.004,d)); fre=np.zeros(nV); moon=np.zeros(nV)
    for i,g in RG.items():
        m=REG==i; s,j=g['s'],g['j']; u=g['r']*np.sin(g['a']); L=j[3]-j[2]; t=(s-j[2])/L; U=np.abs(u[m&(d>0)]).max(); far=st(.80,.93,t)*m; 
        h+=m*((.0060*st(-.002,.008,d)+.0100*(1-np.clip(u/U,-1,1)**2)*st(.0,.03,d))-(.0085*bell(d+.0015,.0040))*(1-.75*far)+.0075*pr*(1-far))
        lo=s[m&(d>.004)]; a0,a1=lo.min(),lo.max(); fre+=m*st(a1-.022,a1-.012,s)*st(0,.004,d); moon+=m*(1-st(.0,.012,np.hypot((s-a0+.012)/1.0,u*.62)-.045))*st(.0,.006,d)*(1. if i<3 else .5); h+=m*.0007*np.sin(u*420+vnoise(np.stack([u*30,s*2,s*0],1),9)*2)*st(.01,.02,d)
    plate=st(-.001,.004,d)*on
    # tendons to the knuckles, the two at the root of the thumb, the knuckles themselves
    fc=lambda p:np.array([(p-wr)@side,(p-wr)@fore])
    for i in range(2,6):
        e=fc(J(f'finger{i}-1')); h+=line([[e[0]*.30,.05],[e[0]*.52,e[1]*.35],[e[0]*.80,e[1]*.70],[e[0],e[1]*.98]],.030,.0120,uv,.16,i)*dors*(1-st(.6,.9,RG[i]['w'])); b=bell(np.hypot(X-e[0],Y-e[1]),.10)*dors; h+=.020*b; red+=.55*b
        for k in range(5): h+=-.0036*bell(np.hypot((X-e[0])*.45,(Y-e[1]-.035+k*.019+.006*vnoise(np.stack([X*20,Y*0+k,Y*0],1),i))*3.2),.022)*dors
    e1,e2=fc(J('finger1-2')),fc(J('finger1-1')); rad=st(-.2,.5,N0@unit(side+back*.55)); h+=line([[e2[0]*.55,-.18],e2+np.array([.03,.02]),(e1+e2)/2+np.array([.02,.03]),e1],.026,.0170,uv,.14,31)*st(.1,.6,N0@unit(back+side*.4)); h+=line([[e2[0]*.95,-.22],e2+np.array([.075,-.03]),(e1+e2)/2+np.array([.055,-.02])],.024,.0120,uv,.2,33)*rad
    # veins: over the back of the hand, across the wrist and up the arm
    r_=np.random.default_rng(8); vein=0
    for pts,w_v,am in (([[.02,-1.9],[.12,-1.2],[.05,-.6],[.20,-.10],[.17,.30],[.24,.62]],.017,.0130),([[.05,-.6],[-.14,-.2],[-.10,.22],[-.16,.62]],.014,.0105),([[.17,.30],[.03,.45],[.02,.72]],.013,.0095),([[-.10,.22],[-.24,.44],[-.31,.62]],.012,.0085),([[.34,-1.5],[.36,-.8],[.33,-.25],[.36,.12],[.30,.42]],.017,.0125),([[-.30,-1.6],[-.22,-1.0],[-.26,-.5],[-.14,-.2]],.014,.0095),([[.36,-.8],[.18,-.5],[.20,-.10]],.012,.0080)): vein=np.maximum(vein,line(pts,w_v,1.,uv,.10,int(w_v*1e4),.02)*am)
    vm=np.maximum(dors,st(.0,.5,N0@unit(side+back))*.8)*(1-st(.3,.7,sum(RG[i]['w'] for i in range(2,6)))); h+=vein*vm; blue+=vein/.013*vm
    # the palm
    pl=0
    for pts,w_p,am in (([[-.40,.62],[-.22,.56],[.02,.62],[.20,.80]],.0062,.0110),([[.40,.52],[.18,.47],[-.06,.36],[-.30,.22]],.0060,.0100),([[.40,.54],[.24,.44],[.12,.26],[.07,.06]],.0066,.0120),([[.0,.08],[.01,.30],[.03,.52]],.0045,.0026),([[.30,.30],[.20,.16],[.16,.0]],.0042,.0022),([[-.42,.45],[-.30,.40],[-.16,.42]],.0040,.0040)): y=line(pts,w_p,am,uv,.12,3,.012); pl=np.maximum(pl,y)
    h-=.50*pl*palm*(1-st(.4,.8,sum(RG[i]['w'] for i in range(2,6)))); dark+=pl*palm/.011*.46
    for y0,am in ((-.03,.0060),(.035,.0046),(-.085,.0026)): y=bell(Y-y0-.10*X*X-.008*vnoise(np.stack([X*14,X*0,X*0+y0*9],1),4),.0050)*am*st(-.05,.4,-(N0@back)); h-=y; dark+=y/.0085*.7
    red+=.35*palm*hw; crack=np.clip(dark,0,1.4)
    h*=1-st(.35,1.05,-Y/2.6)*.55; return dict(h=h*(1-0*plate),red=np.clip(red,0,1.3),dark=crack,blue=np.clip(blue,0,1),nail=plate,free=np.clip(fre,0,1),moon=np.clip(moon,0,1),pad=np.clip(pad+.6*palm*hw,0,1),palm=np.clip(palm*(hw+.3)+sum(RG[i]['w']*st(-.1,.5,-np.cos(RG[i]['a'])) for i in RG),0,1),dors=dors)
def colours(DT):
    mix=lambda a,b,k:a+(np.asarray(b)-a)*np.clip(k,0,1)[:,None]; P=V0_; g=DT; c=np.tile(np.array([.455,.262,.178]),(nV,1)); c=mix(c,(.525,.318,.232),g['palm']*.9); c=mix(c,(.50,.185,.125),g['red']*.62); n=fbm(P,9,3,21); c=mix(c,(.50,.205,.14),st(.1,1.3,n)*.34); c=mix(c,(.40,.255,.165),st(.1,1.3,-n)*.26); c*=(1+.10*fbm(P,34,2,23))[:,None]; c=mix(c,(.285,.235,.185),g['blue']*.34*(1-g['palm'])); c=mix(c,(.27,.095,.055),g['dark']*.50)
    # freckles and small marks
    r=np.random.default_rng(3); q=np.nonzero(DT['dors']>.5)[0]; k=r.choice(q,170,replace=False); d,_=cKDTree(P[k]).query(P); s_=r.uniform(.0025,.0065,170)[_]; c=mix(c,(.21,.095,.05),(1-st(s_*.5,s_,d))*r.uniform(.15,.55,170)[_])
    c=mix(c,(.555,.315,.250),g['nail']); c=mix(c,(.63,.44,.36),g['moon']*.75*g['nail']); c=mix(c,(.70,.60,.48),g['free']*g['nail']); ro=.47-.05*g['palm']+.05*fbm(P,20,2,31)-.22*g['nail']; return c.astype(np.float32),ro.astype(np.float32)
def network(DT):
    """the little many-sided cells between the finest lines of the skin: how far each point is from the nearest line"""
    g=np.random.default_rng(77); e=np.linalg.norm(V0_[FN[:,0]]-V0_[FN[:,2]],axis=1)**2/2; ar=np.bincount(FN.ravel(),np.repeat(e,4)/4,nV); q=V0_+.004*np.stack([vnoise(V0_*40,k) for k in (81,82,83)],1); o=np.zeros(nV)
    for size,w in ((.0118,.72),(.0070,.40)): n=int(ar.sum()/size**2); k=g.choice(nV,min(n,nV),p=ar/ar.sum(),replace=False); d,_=cKDTree(q[k]).query(q,k=2); o+=w*(1-st(0,size*.30,d[:,1]-d[:,0]))
    return np.clip(o,0,1)
def ridges():
    """the lines of his fingerprints: how many ridges in from the middle of the swirl, so a sine of it is the ridge"""
    f=np.zeros(nV); 
    for i,g in RG.items(): u=g['r']*np.sin(np.pi-g['a']); c=g['j'][2]+.52*(g['j'][3]-g['j'][2]); y=g['s']-c; f=np.where(g['w']>.5,(np.sqrt((u*1.05+.004)**2+np.where(y<0,y*.55,y*1.0)**2+1e-6)+.006*vnoise(np.stack([u*14,g['s']*14,u*0+i],1),3))/.0052,f)
    q=V0_-wr; pal=(q@fore*.9+.16*np.sin(q@side*7)+.02*vnoise(V0_*12,5))/.0056; return np.where(sum(RG[i]['w'] for i in RG)>.5,f,pal).astype(np.float32)
def sculpted():
    """worked out once and kept beside the film's other pictures, since it takes a minute"""
    import hashlib; p=(os.environ.get('SCR') or '.')+'/arm-'+hashlib.md5(open(os.path.abspath(__file__).replace('.pyc','.py')).read().split('def sculpted')[0].encode()).hexdigest()[:10]+'.npz'
    if not os.path.exists(p): d=detail(); d['col'],d['ro']=colours(d); d['ridge']=ridges(); q=network(d); bare=(1-d['palm'])*(1-d['nail']); d['h']=d['h']-q*(.0030*bare+.0004); d['col']=d['col']*(1-q*(.50*bare+.20*d['palm']*(1-d['nail'])))[:,None]*(1+.17*fbm(V0_,120,2,91)*(1-.8*d['nail']))[:,None]; np.savez_compressed(p.replace('.npz','-t.npz'),**{k:d[k].astype(np.float16 if k=='col' else np.float32) for k in ('h','col','ro','nail','pad','ridge')}); os.replace(p.replace('.npz','-t.npz'),p)
    return dict(np.load(p))
DT=sculpted(); HT=DT['h'].astype(float)
def fine(C,h=1.):
    """the arm in full, from where the model's own points are in this pose"""
    V=S@C; return V+outward(V,FN)*(HT*h)[:,None]
def make(C,name='arm'):
    import bpy; V=fine(C); me=bpy.data.meshes.new(name); me.vertices.add(nV); me.vertices.foreach_set('co',V.astype(np.float32).ravel()); me.loops.add(FN.size); me.loops.foreach_set('vertex_index',FN.astype(np.int32).ravel()); me.polygons.add(len(FN)); me.polygons.foreach_set('loop_start',np.arange(len(FN),dtype=np.int32)*4); me.update(calc_edges=True); me.polygons.foreach_set('use_smooth',np.ones(len(FN),bool))
    c,ro=DT['col'],DT['ro']; at=lambda n,t,k,v:me.attributes.new(n,t,'POINT').data.foreach_set(k,np.asarray(v,np.float32).ravel()); at('col','FLOAT_VECTOR','vector',c); at('ro','FLOAT','value',ro); at('nail','FLOAT','value',DT['nail']); at('pad','FLOAT','value',DT['pad']); at('ridge','FLOAT','value',DT['ridge'])
    m=bpy.data.materials.new('skin up close'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; N=nt.nodes.new; K=nt.links.new
    def attr(n): a=N('ShaderNodeAttribute'); a.attribute_name=n; return a
    def math_(op,a,b_=None,c_=None):
        q=N('ShaderNodeMath'); q.operation=op
        for k,v in enumerate((a,b_,c_)):
            if v is None: continue
            if isinstance(v,(int,float)): q.inputs[k].default_value=v
            else: K(v,q.inputs[k])
        return q.outputs[0]
    nl=attr('nail').outputs['Fac']; pd=attr('pad').outputs['Fac']
    # the prints alone are left to be worked out as it is drawn; everything else is in his shape and his colour already
    ri=math_('SINE',math_('MULTIPLY',attr('ridge').outputs['Fac'],6.2832)); bp=N('ShaderNodeBump'); bp.inputs['Strength'].default_value=1; bp.inputs['Distance'].default_value=1; K(math_('MULTIPLY',ri,math_('MULTIPLY',math_('GREATER_THAN',pd,.62),.00034)),bp.inputs['Height']); K(bp.outputs[0],b.inputs['Normal']); K(attr('col').outputs['Vector'],b.inputs['Base Color']); K(math_('ADD',attr('ro').outputs['Fac'],.07),b.inputs['Roughness'])
    b.subsurface_method='BURLEY'; b.inputs['Subsurface Weight'].default_value=.35; b.inputs['Subsurface Radius'].default_value=(.030,.0105,.0052); b.inputs['Subsurface Scale'].default_value=1; b.inputs['Specular IOR Level'].default_value=.46; K(math_('MULTIPLY',nl,.35),b.inputs['Coat Weight']); b.inputs['Coat Roughness'].default_value=.16
    me.materials.append(m); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o); return o

# ---- the hair on his arm, thin on the back of the hand, a little below each knuckle
def rooted(n=5200,seed=11):
    r=np.random.default_rng(seed); q=V0_-wr; X,Y=q@side,q@fore; up=st(-.35,.45,N0@unit(back+side*-.15)); dens=up*(1-st(-.35,.10,Y))*1.; dens+=.20*up*st(-.35,.10,Y)*(1-st(.35,.72,Y))*st(.30,-.25,X); dens+=.05*up*BW(['wrist','metacarpal1','metacarpal2'])
    for i in range(2,6): g=RG[i]; dens+=.55*bell(g['s']-(g['j'][0]+.60*(g['j'][1]-g['j'][0])),.07)*st(.2,.9,np.cos(g['a']))*g['w']
    dens*=(.35+.65*st(-.6,.7,fbm(V0_,7,2,51))); e=np.linalg.norm(V0_[FN[:,0]]-V0_[FN[:,2]],axis=1)**2; ar=np.bincount(FN.ravel(),np.repeat(e,4),nV); p=np.clip(dens,0,None)*ar; k=r.choice(nV,n,p=p/p.sum()); nb=np.zeros(nV,int); nb[FN.ravel()]=np.roll(FN,-1,1).ravel(); nb=nb[k]
    arm=1-st(-.35,.10,Y[k]); comb=unit(fore*.62-side*(.35+.35*arm)[:,None]+back*.0+r.normal(size=(n,3))*.30); L=(.055+.060*arm)*r.uniform(.55,1.25,n)*np.where(Y[k]>.5,.8,1); return k,nb,comb,L,r.uniform(.30,.75,n),r.normal(size=(n,3))*.16
HK,HB,HC,HL,HU,HW=rooted()
def _frame(V,N): e=V[HB]-V[HK]; n=N[HK]; e=unit(e-n*(e*n).sum(1,keepdims=True)); return np.stack([n,e,np.cross(n,e)],1)
_c=np.einsum('nij,nj->ni',_frame(V0_,N0),HC); _c[:,0]=0; _c=unit(_c); _b=np.einsum('nij,nj->ni',_frame(V0_,N0),HW)
def strands(C,pts=6):
    V=S@C; N=outward(V,FN); V=V+N*HT[:,None]; F_=_frame(V,N); t=np.linspace(0,1,pts)[None,:,None]; go=np.einsum('nji,nj->ni',F_,_c); bend=np.einsum('nji,nj->ni',F_,_b); n=N[HK]; L=HL[:,None,None]; return V[HK][:,None]+L*(go[:,None]*t*(.55+.45*t)+n[:,None]*(HU[:,None,None]*t*(1.15-.75*t))+bend[:,None]*t*t)
def hairs(C):
    import bpy; X=strands(C); n,p=X.shape[:2]; hc=bpy.data.hair_curves.new('hair of his arm'); hc.add_curves([p]*n); hc.position_data.foreach_set('vector',X.astype(np.float32).ravel()); r=np.tile(np.linspace(.00042,.00010,p),n)*np.repeat(np.random.default_rng(2).uniform(.7,1.2,n),p); a=hc.attributes.get('radius') or hc.attributes.new('radius','FLOAT','POINT'); a.data.foreach_set('value',r.astype(np.float32))
    m=bpy.data.materials.new('arm hair'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.055,.028,.014,1); b.inputs['Roughness'].default_value=.38; hc.materials.append(m); o=bpy.data.objects.new('arm hair',hc); bpy.context.collection.objects.link(o); return o
