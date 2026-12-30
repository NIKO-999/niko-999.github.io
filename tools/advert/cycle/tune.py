"""IN TUNE, SOLVA'S CYCLE FILM: one unbroken shot. Sand lies scattered on black glass. A low note sounds and the glass shivers under it: the sand walks into one figure, then another, the way it does on any plate
   that is played to, and when the note comes into tune it is one ring: the app's own, day 26 of 28. The ring lifts and is the eight things you can log, going round. Cramps comes forward and lands on its own button, the coach
   answers, and the weight that was going to be 62.5 shivers and is 60. Then the days go round, and on day 12 it is 65. That falls back on to the glass, the note comes again, and the last figure the sand walks into is the icon.
   python tune.py W H SPP out first last step"""
import sys,time,os,json,gzip; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[os.path.dirname(HERE),HERE]; from grains import *; import plate
from scipy.interpolate import Akima1DInterpolator as Aki
from scipy.ndimage import distance_transform_edt as edt
from mathutils import Matrix, Quaternion
from PIL import Image as PI
SCR=os.environ.get('SCR',HERE+'/scr'); LAY=HERE+'/lay/'
W,H,SPP,OUT,FROM,UPTO,ST=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],*map(int,sys.argv[5:8]); os.makedirs(OUT,exist_ok=True)
s=reset(W,H,SPP); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); sm=lambda u:(lambda u:u*u*u*(u*(u*6-15)+10))(np.clip(u,0,1)); fr=lambda v:v-np.floor(v)
# ---- times, the film's own seconds. The app was filmed by the same ones (screens.js), from CLIP on
CLIP,CLAST=7.6,872; WAKE=8.0; UP=10.9; ROUND=12.5; FRONT=15.2; LAND=16.9; P1,P2=17.3,18.1; OFF=20.8; NUM1=22.5; HIT=24.05; SET=25.25; TICK=26.25; FALL=27.25; BACK=28.5; GO,GONE=28.9,31.4; UP2=31.75; NUM2=33.3; LIFT=35.0; BIG=39.0
# ---- the phone, lying on its back
def mt(name,col,me,ro,spec=.5):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*lin(col),1); b.inputs['Metallic'].default_value=me or 0; b.inputs['Roughness'].default_value=ro if ro is not None else .5; b.inputs['Specular IOR Level'].default_value=spec; return m
scr=None; BODY=[]
for k,m in enumerate(json.load(gzip.open(HERE+'/../food/phone.json.gz'))):
    if m['tr'] and m['which']!='screen': continue
    V=np.array(m['p'],np.float32).reshape(-1,3); F=np.array(m['i']).reshape(-1,3)
    if m['which']=='screen': V[:,2]+=.0006
    if m['which']=='island': V[:,2]+=.0012
    me=bpy.data.meshes.new('p%d'%k); me.from_pydata(V.tolist(),[],F.tolist()); me.update(); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.normals_split_custom_set_from_vertices(np.array(m['n'],np.float32).reshape(-1,3).tolist())
    o=bpy.data.objects.new('p%d'%k,me); bpy.context.collection.objects.link(o)
    if m['which']=='screen': scr=o; GZ=float(V[:,2].max())
    else: BODY.append(mt('m%d'%k,m['col'] or '#000000',m.get('me'),max(.06,m.get('ro') or .2))); me.materials.append(BODY[-1])
PX=lambda x,y:np.array([x/402-.5,(.5-y/870)*2.163]); RC=PX(201,269); RR=104/402                                    # the ring on the glass, where the app has it
sm_=bpy.data.materials.new('screen'); sm_.use_nodes=True; nt=sm_.node_tree; B=nt.nodes['Principled BSDF']; B.inputs['Base Color'].default_value=(.002,.002,.002,1); B.inputs['Roughness'].default_value=.09; B.inputs['Specular IOR Level'].default_value=.38
N_=lambda ty,**k:(lambda n:([setattr(n,a,v) for a,v in k.items()],n)[1])(nt.nodes.new(ty)); L_=nt.links.new
def M_(op,a,b): n=N_('ShaderNodeMath',operation=op); [L_(q,n.inputs[i]) if hasattr(q,'links') else setattr(n.inputs[i],'default_value',q) for i,q in enumerate((a,b))]; return n
tc=N_('ShaderNodeTexCoord'); mp=N_('ShaderNodeMapping'); mp.inputs['Location'].default_value=(.5,.5,0); mp.inputs['Scale'].default_value=(1,1/2.163,1); L_(tc.outputs['Object'],mp.inputs['Vector']); it=N_('ShaderNodeTexImage',interpolation='Cubic',extension='EXTEND'); L_(mp.outputs[0],it.inputs[0])
sx=N_('ShaderNodeSeparateXYZ'); L_(tc.outputs['Object'],sx.inputs[0]); mx=M_('MULTIPLY',sx.outputs[0],1.); my=M_('MULTIPLY',sx.outputs[1],0.); ad=M_('ADD',mx.outputs[0],my.outputs[0])
def ramp(x): n=N_('ShaderNodeMapRange',interpolation_type='SMOOTHERSTEP'); L_(x,n.inputs['Value']); return n
shade=ramp(ad.outputs[0]); cb=N_('ShaderNodeCombineXYZ'); L_(sx.outputs[0],cb.inputs[0]); L_(sx.outputs[1],cb.inputs[1]); dist=N_('ShaderNodeVectorMath',operation='DISTANCE'); L_(cb.outputs[0],dist.inputs[0]); wake=ramp(dist.outputs['Value']); wake.inputs['To Min'].default_value=1; wake.inputs['To Max'].default_value=0
foot=ramp(sx.outputs[1]); st=M_('MULTIPLY',M_('MULTIPLY',M_('MULTIPLY',shade.outputs['Result'],foot.outputs['Result']).outputs[0],wake.outputs['Result']).outputs[0],0.); VAL={}
def V_(nm): n=N_('ShaderNodeValue'); n.outputs[0].default_value=0; VAL[nm]=n.outputs[0]; return n.outputs[0]
dd=M_('DIVIDE',M_('SUBTRACT',dist.outputs['Value'],V_('rr')).outputs[0],V_('rw')); VAL['rw'].default_value=.02; rp=M_('MULTIPLY',M_('EXPONENT',M_('MULTIPLY',M_('MULTIPLY',dd.outputs[0],dd.outputs[0]).outputs[0],-1.).outputs[0],0).outputs[0],V_('rk'))
sc=lambda c,k:(lambda n:(L_(c,n.inputs[0]) if hasattr(c,'links') else setattr(n.inputs[0],'default_value',c),L_(k,n.inputs['Scale']),n.outputs[0])[-1])(N_('ShaderNodeVectorMath',operation='SCALE')); add=N_('ShaderNodeVectorMath',operation='ADD'); L_(sc(it.outputs['Color'],st.outputs[0]),add.inputs[0]); L_(sc((1.,.27,.075),rp.outputs[0]),add.inputs[1]); L_(add.outputs[0],B.inputs['Emission Color']); B.inputs['Emission Strength'].default_value=1; scr.data.materials.append(sm_); IMG={}
def screen(i,gain,ang,edge,soft,floor,woke,ft=-9,mid=(0,0)):
    """which picture, how bright, where the shadow across it starts, and how far from the middle it has woken"""
    p=next(q for q in (f'{SCR}/{i:04d}.webp',f'{SCR}/{i:04d}.jpg') if os.path.exists(q))
    if p not in IMG:
        for q in list(IMG): bpy.data.images.remove(IMG.pop(q))
        IMG[p]=bpy.data.images.load(p)
    it.image=IMG[p]; dist.inputs[1].default_value=(*mid,0); a=math.radians(ang); mx.inputs[1].default_value=math.cos(a); my.inputs[1].default_value=math.sin(a); shade.inputs['From Min'].default_value=edge+soft; shade.inputs['From Max'].default_value=edge-soft; shade.inputs['To Min'].default_value=floor; shade.inputs['To Max'].default_value=1; foot.inputs['From Min'].default_value=ft-.10; foot.inputs['From Max'].default_value=ft+.07; wake.inputs['From Min'].default_value=woke-.34; wake.inputs['From Max'].default_value=woke; st.inputs[1].default_value=gain
# ---- the sand: the same grains from the plate to the icon
r=np.random.default_rng(12); g4=np.random.default_rng(44); Q_=float(os.environ.get('NQ',1)); NR,NX=int(32000*Q_),int(34000*Q_); N=NR+NX; ring=np.arange(N)<NR
# the plate. It is played from the start of the film, a sixtieth of a second at a time, so every machine that draws a part of it has the same sand
c_=lambda n:np.cos(n*plate.A); FG=plate.fields([plate.J(6,15.5)*c_(6)-.62*plate.J(0,11.8),plate.J(8,21)*c_(8)+.55*plate.J(0,17)]); RF=(np.clip((np.hypot(plate.X,plate.Y)-RR)/.035,-1.4,1.4)).astype(np.float32); _q=np.hypot(plate.X,plate.Y)+1e-4; FG.append((RF,(28*plate.X/_q).astype(np.float32),(28*plate.Y/_q).astype(np.float32)))      # everywhere off the ring it knows the way to it, however far
TUNED=7.3; NF_=int(TUNED*30)+4
def loud(t): return .10*ss(.1,.6,t)+.30*ss(.6,1.4,t)+.50*ss(1.5,2.5,t)*(1-.45*ss(2.8,3.3,t))+.45*ss(3.4,3.8,t)*(1-.6*ss(4.9,5.3,t))*1.0+.55*ss(5.45,5.8,t)*(1-ss(6.3,7.2,t))-.62*ss(5.9,7.2,t)
def play():
    g=np.random.default_rng(5); q=plate.R0*np.sqrt(g.random(NR)); a=g.uniform(0,6.2832,NR); p=np.stack([q*np.cos(a),q*np.sin(a)],1); P=np.zeros((NF_,NR,2),np.float32); A=np.zeros((NF_,NR),np.float32); P[0]=p
    for f in range(1,NF_):
        for h in range(2):
            t=(f-1+h/2)/30; k=float(np.clip(loud(t),0,1)); w=float(ss(3.45,3.95,t)); v=float(ss(5.5,6.0,t)); Fa,Fb,m=(FG[1],FG[2],v) if v>0 else (FG[0],FG[1],w)
            F=Fa if m<=0 else Fb if m>=1 else tuple(x*(1-m)+y*m for x,y in zip(Fa,Fb)); p,a=plate.step(p,F,g,max(k,.02))
        P[f]=p; A[f]=np.clip(a,0,1.3)*k
    return P,A
PL,PA=play(); hop=g4.random(NR)**4*.050+.0016; hf=g4.uniform(9,21,NR); hp=g4.uniform(0,6.28,NR)
def shiver(t):
    x=np.clip(t*30,0,NF_-1.001); i=int(x); k=x-i; p=PL[i]*(1-k)+PL[i+1]*k; a=PA[i]*(1-k)+PA[i+1]*k; return np.column_stack([RC[0]+p[:,0],RC[1]+p[:,1],GZ+.0010+pl0*(1-np.clip(a,0,1))+hop*a*np.abs(np.sin(hf*t+hp))])
pl0=.0040*g4.random(NR)
# the ring: twenty eight arcs, a day each, and every grain goes to the place in it that is nearest to where it was left
def polar(a,ro): return np.stack([RC[0]+ro*np.sin(2*np.pi*a),RC[1]+ro*np.cos(2*np.pi*a)],1)
e_=PL[int(TUNED*30)]; ang=fr(np.arctan2(e_[:,0],e_[:,1])/(2*np.pi)); od=np.argsort(ang); th=np.empty(NR); th[od]=(np.arange(NR)+.5)/NR; DAY=np.minimum(27,(th*28).astype(int)); GAP=.075; at_=(DAY+GAP+(1-2*GAP)*fr(th*28))/28; la=np.clip(g4.normal(size=NR)*.50,-1.4,1.4); HWD=.0090; end=np.sqrt(np.clip(np.minimum(fr(th*28),1-fr(th*28))/.10,0,1)); pile=np.clip(1-np.abs(la)/1.35,0,1)*.0105*np.sqrt(g4.random(NR))*end
RING=np.column_stack([polar(at_,RR+la*HWD*(.35+.65*end)),GZ+.0010+pile])
def plated(t):
    p=shiver(min(t,TUNED)); u=float(sm((t-7.15)/.95)); return p*(1-u)+RING*u
PER=DAY<5; OV=(DAY>=13)&(DAY<=15); kd4=g4.random(NR)[:,None]
RCOL=np.where(PER[:,None],np.array([1,.30,.085])*(.55+.75*kd4),np.where(OV[:,None],np.array([1,.80,.62])*(.7+.5*kd4),np.array([.62,.55,.47])*(.30+.55*kd4))); RLIT=np.where(PER,.30,np.where(OV,.34,.02))
Z=.5; IC=np.array([0,float(RC[1]),GZ+.016])
def icon():
    im=np.asarray(PI.open(HERE+'/../../../ios-wrapper/assets/icons/AppIcon-Ember.png').convert('RGB').resize((600,600),PI.LANCZOS)).astype(np.float32)/255; n=600; yy,xx=np.mgrid[0:n,0:n]; u=(xx+.5)/n-.5; v=.5-(yy+.5)/n; q=np.maximum(np.abs(np.stack([u,v]))-.275,0); tile=np.hypot(*q)<.225; mark=im.min(2)>.55; dt=edt(tile)/n; dm=edt(mark)/n
    hg=-.035*np.clip(1-dt/.05,0,1)**2+.030*np.sqrt(np.clip(dm/.035,0,1)); L=np.where(im<=.04045,im/12.92,((im+.055)/1.055)**2.4); isM=np.zeros(N,bool); isM[r.permutation(N)[:int(N*.30)]]=True; Q=np.zeros((N,3)); C=np.zeros((N,3))
    for mk,jj in ((tile&~mark,~isM),(mark,isM)): c=np.flatnonzero(mk); k=int(jj.sum()); c=c[r.integers(len(c),size=k)]; y,x=np.divmod(c,n); x=x+r.random(k); y=y+r.random(k); xi=np.clip(x.astype(int),0,n-1); yi=np.clip(y.astype(int),0,n-1); Q[jj]=np.stack([(x/n-.5)*Z,(.5-y/n)*Z,hg[yi,xi]*Z+r.normal(size=k)*.0016],1); C[jj]=L[yi,xi]
    w=r.random(N)[:,None]; Ct=np.clip(C*(.62+.9*w)+.004,0,1); sp=r.random(N)<.035; Ct[sp]=np.array([.72,.55,.42])*r.uniform(.5,1.1,(sp.sum(),1)); Cm=np.array([.86,.78,.70])*(.72+.42*w); sp=r.random(N)<.05; Cm[sp]=np.array([1,.30,.09])*.9; return Q+IC,np.where(isM[:,None],Cm,Ct),isM
QI,CI,isM=icon()
def leg(A,B,t,s_,d_,mid,turn=0,c=(0,0),nz=None):
    """from one place to another, up through a point between, turning a little about c as they go"""
    u=np.clip((t-s_)/d_,0,1); e=sm(u)*.5+.5*(u*u*(3-2*u)); k=e[:,None]; p=(1-k)**2*A+2*k*(1-k)*mid+k*k*B
    if turn: w=turn*np.sin(np.pi*e)*(1-e*.5); c_,s2=np.cos(w),np.sin(w); x,y=p[:,0]-c[0],p[:,1]-c[1]; p=np.column_stack([c[0]+x*c_+y*s2,c[1]-x*s2+y*c_,p[:,2]])
    return (p if nz is None else p+np.sin(np.pi*k)*nz),e
def solid(p,HG,TH,NR=NR):
    im=np.asarray(PI.open(p).getchannel('A')).astype(np.float32)/255>.5; ys,xs=np.where(im); im=np.pad(im[ys.min():ys.max()+1,xs.min():xs.max()+1],6); h,w=im.shape; k=HG/(h-12); dt=edt(im); edge=(dt>0)&(dt<=1.5); gy,gx=np.gradient(dt); u=g4.random(NR); Q=np.zeros((NR,3))
    def pick(mask,n): j=np.flatnonzero(mask); j=j[g4.integers(len(j),size=n)]; y,x=np.divmod(j,w); return y,x
    f=u<.46; y,x=pick(im,int(f.sum())); d=dt[y,x]*k; Q[f]=np.stack([(x+g4.random(len(x))-w/2)*k,(h/2-y-g4.random(len(x)))*k,TH/2-.008*np.clip(1-d/.010,0,1)**2+g4.normal(size=len(x))*.0010],1)
    f=(u>=.46)&(u<.96); y,x=pick(edge,int(f.sum())); z=(g4.random(len(x))*2-1)*TH/2; Q[f]=np.stack([(x+.5-w/2)*k+gx[y,x]*g4.random(len(x))*.0015,(h/2-y-.5)*k-gy[y,x]*g4.random(len(x))*.0015,z],1)
    f=u>=.96; y,x=pick(edge,int(f.sum())); g_=np.abs(g4.normal(size=len(x)))*.009+.002; Q[f]=np.stack([(x+.5-w/2)*k-gx[y,x]*g_,(h/2-y-.5)*k+gy[y,x]*g_,g4.normal(size=len(x))*TH*.4],1); return Q
nz4=g4.normal(size=(NR,3))*.022; UPV=np.array([0,math.sin(math.radians(52)),math.cos(math.radians(52))]); NOV=np.array([0,-UPV[2],UPV[1]])
# ---- the eight things you can log, going round: the app's own drawings, solid
SY=['cramps','headache','bloating','tired','mood','cravings','back','energy']; AT={'cramps':(67.5,480.2),'headache':(156.5,480.2),'bloating':(245.5,480.2),'tired':(334.5,480.2),'mood':(67.5,595.6),'cravings':(156.5,595.6),'back':(245.5,595.6),'energy':(334.5,595.6)}
wt=np.array([1.5]+[1.]*7); cnt=np.floor(wt/wt.sum()*NR).astype(int); cnt[-1]+=NR-cnt.sum(); SEAT=np.array([0,3,6,1,4,7,2,5])                     # where each stands in the round: cramps first, the rest shared out
XS=.128; IL=np.zeros((NR,3)); IK=np.zeros(NR,int); FLAT=np.zeros((NR,3)); 
def seat(k): return 2*np.pi*SEAT[k]/8
# the ring is shared out by angle, so that each part of it goes straight up into the drawing that will be over it as they form: round the ring one way is round the eight the other way
def turn(t): return -2.35*(1-float(sm((t-UP)/(FRONT-UP))))+.10*float(ss(FRONT,LAND,t))
_th=fr(.5-(np.array([seat(k) for k in range(8)])+turn(12.05))/(2*np.pi)); _s=np.argsort(_th); _w=cnt[_s]/NR; _m=np.cumsum(_w)-_w/2; _o=np.argsort(fr(th-float(np.angle(np.exp(2j*np.pi*(_th[_s]-_m)).mean())/(2*np.pi)))); _pos=0
for q in _s: j=_o[_pos:_pos+cnt[q]]; _pos+=cnt[q]; IK[j]=q; IL[j]=solid(LAY+'s-%s.png'%SY[q],XS*(1 if q not in (0,6,7) else .92),.017,len(j)); w=PX(*AT[SY[q]]); FLAT[j]=np.column_stack([w[0]+IL[j,0]*.0600/XS,w[1]+IL[j,1]*.0600/XS,np.full(len(j),GZ+.002)])
CR=IK==0
CC=np.array([0,.335]); RX,RZ=.345,.30
def seated(k,t):
    """the middle of one of them, how far round to the front it is, and how big"""
    a=seat(k)+turn(t); f=.5+.5*math.cos(a); c=np.array([CC[0]+RX*math.sin(a),CC[1]-RZ*math.cos(a),GZ+.150]); z=1.
    if k==0: u=float(sm((t-FRONT+.55)/.95)); c=c*(1-u)+np.array([0,.02,GZ+.36])*u; z=1+.62*u
    return c,f,z,a
jit1=g4.normal(size=(NR,3)); SETT=[LAND-.95]+[FRONT+.10+.07*SEAT[k] for k in range(1,8)]
def lying(k,t): return float(sm((t-SETT[k])/(.95 if k==0 else 1.15)))
def carousel(t):
    P=np.zeros((NR,3))
    for k in range(8):
        c,f,z,a=seated(k,t); j=IK==k; u=lying(k,t); w=PX(*AT[SY[k]]); q=math.radians(52+38*u); up_=np.array([0,math.sin(q),math.cos(q)]); no_=np.array([0,-math.cos(q),math.sin(q)]); y=(.42*math.sin(a)+.10*math.sin(t*1.1+k))*(1-u); z=z*(1-u)+.0600/XS*u; c=c*(1-u)+np.array([w[0],w[1],GZ+.004])*u+np.array([0,0,.07])*math.sin(math.pi*u)*(k>0)
        x=(IL[j,0]*math.cos(y)+IL[j,2]*math.sin(y))*z; n=(-IL[j,0]*math.sin(y)+IL[j,2]*math.cos(y))*z*(1-.8*u); P[j]=c+np.outer(x,[1,0,0])+np.outer(IL[j,1]*z,up_)+np.outer(n,no_)
    return P
s1=UP+.05+.75*g4.random(NR); l1=np.minimum(ROUND,s1+.80+.15*g4.random(NR)); m1=np.column_stack([RING[:,0]*1.22+.05*jit1[:,0],CC[1]+(RING[:,1]-RC[1])*1.1+.04*jit1[:,1],GZ+.10+.10*g4.random(NR)])
l2=np.array([SETT[k]+(.95 if k==0 else 1.15) for k in range(8)])[IK]
# ---- the weight, standing on its own lift: 62.5 as it was planned, 60 as it is held, and 65 two weeks on
HN=.200; TN=.034; NN_=np.array([0,.815,GZ+.108]); GR,BL=NR-int(CR.sum()),int(CR.sum())
def wide(nm,n): q=solid(LAY+nm+'.png',HN,TN,n); return q
def near(q,o): return q[np.argsort(q[:,0]+o.normal(size=len(q))*.012)]
def edges(nm):
    """how wide the whole of it is, and where its first figure stops"""
    m=(np.asarray(PI.open(LAY+nm+'.png').getchannel('A'))>127); ys,xs=np.where(m); m=m[ys.min():ys.max()+1,xs.min():xs.max()+1]; k=HN/m.shape[0]; c=m.any(0); g=np.flatnonzero(~c); return m.shape[1]*k,(g[0] if len(g) else m.shape[1])*k
W62,X6=edges('n62'); W60,X6b=edges('n60'); L62,L60=-W62/2,-W60/2
# THE SIX STAYS WHERE IT IS: only what comes after it crumbles and is a nought, so it is one weight changing and never two of them smeared together
A62=np.zeros((NR,3)); oth=np.flatnonzero(~CR); A62[oth]=near(wide('n62',GR),g4)[np.argsort(np.argsort(FLAT[oth,0]+g4.normal(size=GR)*.05))]; SIX=(~CR)&(A62[:,0]<L62+X6+.001); rest=np.flatnonzero(~SIX)
_t=wide('n60',NR*2); _t=_t[_t[:,0]>L60+X6b+.001]; _t=near(_t[g4.permutation(len(_t))[:len(rest)]] if len(_t)>=len(rest) else _t[g4.integers(len(_t),size=len(rest))],g4); xk=A62[:,0].copy(); xk[CR]=g4.uniform(L62+X6,-L62,BL); rk=np.argsort(np.argsort(xk[rest])); B60=A62.copy(); B60[rest]=_t[rk]+np.array([L62-L60,0,0]); MID=L60-L62
ex=near(wide('n65',NR),g4); rk=np.empty(NR,int); rk[np.argsort(RING[:,0]+g4.normal(size=NR)*.02)]=np.arange(NR); C65=ex[rk]
def stand(D,t,t0,a0=-.30,sp=.13): a=a0+sp*(t-t0); c_,s_=math.cos(a),math.sin(a); return NN_+np.outer(D[:,0]*c_+D[:,2]*s_,[1,0,0])+np.outer(D[:,1],UPV)+np.outer(-D[:,0]*s_+D[:,2]*c_,NOV)
# what the coach said comes up off the glass and is the weight; cramps comes up off its own button, whole
def words(t,y0,y1,lo=85):
    p=f'{SCR}/{int((t-CLIP)*30):04d}'; g=np.asarray(PI.open(p+('.webp' if os.path.exists(p+'.webp') else '.jpg')).convert('RGB')).astype(np.float32).max(2); h,w=g.shape; g[:int(h*y0/870)]=0; g[int(h*y1/870):]=0; j=np.flatnonzero(g>lo); j=j[g4.integers(len(j),size=NR)]; y,x=np.divmod(j,w); return np.column_stack([(x+g4.random(NR))/w-.5,(.5-(y+g4.random(NR))/h)*2.163,np.full(NR,GZ+.002)])
SAID=np.where(CR[:,None],FLAT,words(OFF-.15,690,800)); nz3=nz4*np.where(CR,0,1.2)[:,None]
s3=np.where(CR,OFF+.10,OFF+.02+.35*(SAID[:,0]+.5)+.45*g4.random(NR)); l3=np.where(CR,OFF+1.45,np.minimum(NUM1,s3+.88+.12*g4.random(NR))); _q=.30*np.sqrt(g4.random(NR)); _w=g4.uniform(0,6.28,NR); m3=np.where(CR[:,None],np.column_stack([FLAT[:,0]*.6,FLAT[:,1]*.5+.25,np.full(NR,GZ+.30)]),np.column_stack([SAID[:,0]*.7+_q*np.cos(_w)*.6,.12+_q*np.sin(_w),GZ+.30+.26*g4.random(NR)]))
def sign(t):
    """cramps again, small, beside the weight while there is one to read, and then into it"""
    a=-.15+.2*math.sin(t*.9); x=IL[:,0]*math.cos(a)+IL[:,2]*math.sin(a); n=-IL[:,0]*math.sin(a)+IL[:,2]*math.cos(a); u=float(sm((t-HIT+.85)/.95)); c=np.array([.235,.535,GZ+.12])+np.array([-.215,.215,.03])*u; return c+np.outer(x*.80,[1,0,0])+np.outer(IL[:,1]*.80,UPV)+np.outer(n*.8,NOV)
s4=np.where(CR,HIT-.45+.35*g4.random(NR),HIT+.02+.55*g4.random(NR)); l4=s4+np.where(CR,.70,.55)
jit=g4.normal(size=(NR,3)); jf=g4.uniform(26,44,(NR,3)); jp=g4.uniform(0,6.28,(NR,3))
def tremble(t): k=float(ss(HIT-.25,HIT+.05,t))*(1-float(ss(HIT+.35,SET,t))); return k*.0105*jit*np.sin(jf*t+jp)*np.where(SIX,.45,1)[:,None]
s5=FALL+.02+.60*g4.random(NR); l5=np.minimum(BACK+.10,s5+.66+.12*g4.random(NR)); m5=np.column_stack([RING[:,0]*.95+.10*jit[:,0],RING[:,1]*.55+.32+.08*jit[:,1],GZ+.26+.20*g4.random(NR)])
s6=UP2+.03+.78*g4.random(NR); l6=np.minimum(NUM2,s6+.72+.12*g4.random(NR)); m6=np.column_stack([RING[:,0]*1.05+.09*jit[:,0],RING[:,1]*.55+.38+.07*jit[:,1],GZ+.26+.22*g4.random(NR)])
SPV=[0]
def sand_at(t):
    """every grain before it is the icon: where, how much of it is there, which part of the film, and how far through a move"""
    one=np.ones(NR); z0=np.zeros(NR)
    if t<UP: return plated(t),one,1,z0
    if t<LAND+.45:
        P,e=leg(RING,carousel(t),t,s1,l1-s1,m1,0,(0,RC[1]),nz4*.8); SPV[0]=e; return P,1-ss(-.12,.20,t-l2),2,e
    if t<OFF: return FLAT,z0,3,z0
    if t<FALL:
        v=ss(-.02,.25,t-s3); T=np.where(CR[:,None],sign(t),stand(A62,t,NUM1)); P,e=leg(SAID,T,t,s3,l3-s3,m3,0,(0,.1),nz3); SPV[0]=e
        if t>HIT-.45: B_=B60+np.array([MID*float(sm((t-HIT-.35)/1.5)),0,0]); B_=stand(B_,t,NUM1); Q,e2=leg(P,B_,t,s4,l4-s4,(P+B_)*.5+np.where(SIX,0,1)[:,None]*(jit*np.array([.035,.045,.045])+np.array([0,.02,.05])),0,(0,0),None); P=np.where((e2>0)[:,None],Q,P); SPV[0]=SPV[0]+e2; e=np.where(e2>0,e2,e)
        return P+tremble(t),v,4,e
    if t<UP2: P,e=leg(stand(B60+np.array([MID,0,0]),t,NUM1),RING,t,s5,l5-s5,m5,.6,(0,.45),nz4*.8); SPV[0]=e; return P,one,5,e
    P,e=leg(RING,stand(C65,t,NUM2,-.26,.15),t,s6,l6-s6,m6,-.6,(0,.45),nz4*.8); SPV[0]=e; return P,one,6,e
S0=np.zeros((N,3)); S0[:NR]=sand_at(LIFT)[0]
# ---- and the end: it falls back on to the glass, with as much again out of the dark, and is played to once more. What it walks into last is the icon
T0,G0=36.20,37.50; FE=plate.fields([plate.J(12,24)*c_(12)-.45*plate.J(0,14.9),plate.J(10,22)*c_(10)-.7*plate.J(0,18)]); NE_=int((G0+1.4-T0)*30)+3
def loud2(t): return .95*ss(T0-.05,T0+.15,t)*(1-.35*ss(T0+.55,T0+.72,t))+.35*ss(T0+.68,T0+.80,t)*(1-.5*ss(G0+.1,G0+.5,t))-.62*ss(G0+.45,G0+1.15,t)
def play2():
    g=np.random.default_rng(9); q=plate.R0*np.sqrt(g.random(N)); a=g.uniform(0,6.2832,N); p=np.stack([q*np.cos(a),q*np.sin(a)],1); P=np.zeros((NE_,N,2),np.float32); A=np.zeros((NE_,N),np.float32); P[0]=p
    for f in range(1,NE_):
        for h in range(2):
            t=T0+(f-1+h/2)/30; k=float(np.clip(loud2(t),0,1)); m=float(ss(T0+.62,T0+.80,t)); F=FE[0] if m<=0 else FE[1] if m>=1 else tuple(x*(1-m)+y*m for x,y in zip(*FE)); p,a=plate.step(p,F,g,max(k*1.35,.02))
        P[f]=p; A[f]=np.clip(a,0,1.3)*k
    return P,A
PE,AE=play2()
def shiver2(t):
    x=np.clip((t-T0)*30,0,NE_-1.001); i=int(x); k=x-i; p=PE[i]*(1-k)+PE[i+1]*k; a=AE[i]*(1-k)+AE[i+1]*k; return np.column_stack([RC[0]+p[:,0],RC[1]+p[:,1],GZ+.0010+pl0_[:N]*(1-np.clip(a,0,1))+hop_*a*np.abs(np.sin(hf_*t+hp_))])
pl0_=.0040*g4.random(N); hop_=g4.random(N)**4*.050+.0016; hf_=g4.uniform(9,21,N); hp_=g4.uniform(0,6.28,N)
def match(A,B):
    """who goes where, with nobody crossing: both cut into columns, and each column taken from the foot up"""
    n=int(math.sqrt(len(A))); m=np.empty(len(A),int); a,b=np.argsort(A[:,0]),np.argsort(B[:,0])
    for u,v in zip(np.array_split(a,n),np.array_split(b,n)): m[u[np.argsort(A[u,1])]]=v[np.argsort(B[v,1])]
    return m
_m=match(PE[int((G0+.35-T0)*30)],QI); QI=QI[_m]; CI=CI[_m]; isM=isM[_m]
go=G0+.42*g4.random(N)+.25*np.hypot(QI[:,0]-IC[0],QI[:,1]-IC[1])/Z; dur=g4.uniform(.62,.82,N); D0_=shiver2(T0)
s7=LIFT+.02+.55*g4.random(NR); l7=np.minimum(T0+.08,s7+.62+.14*g4.random(NR)); m7=np.column_stack([S0[:NR,0]*1.1+.05*jit[:,0],S0[:NR,1]*.75+.12+.05*jit[:,1],GZ+.30+.12*g4.random(NR)]); t7=LIFT+.55+(T0-LIFT-.50)*g4.random(NX)
loose=r.random(N)<.030; kd=r.random(N)[:,None]; spin=r.normal(size=(N,3))*2.2; rot=r.uniform(0,6.28,(N,3)); ld=r.normal(size=(N,3))*np.array([.10,.09,.05])+np.array([.03,.04,.10])
szR=r.uniform(.0009,.0021,N)*np.where(r.random(N)<.06,1.45,1); szI=r.uniform(.0019,.0037,N)
kd=r.random(N)[:,None]; OWN=np.where(kd<.72,np.array([.95,.86,.71])*r.uniform(.40,1.10,(N,1)),np.where(kd<.92,np.array([1,.38,.13])*r.uniform(.5,1.1,(N,1)),np.array([.34,.16,.08])*r.uniform(.4,1.,(N,1))))
def where(t):
    e=np.zeros(N)
    if t<=LIFT: P=S0.copy(); P[:NR],v,S,k=sand_at(t); vis=np.zeros(N); vis[:NR]=v; e[:NR]=k; return P,e,vis,np.where(ring,S,0)
    q=shiver2(t) if t>=T0 else D0_.copy(); vis=np.ones(N)
    if t<T0+.1:
        p,_=leg(S0[:NR],D0_[:NR],t,s7,l7-s7,m7); k=t<l7; q[:NR][k]=p[k]; h=np.clip(t7-t,0,None); q[NR:,2]=np.maximum(q[NR:,2],GZ+3.3*h*h); vis[NR:]=h<.60
    u=np.clip((t-go)/dur,0,1); e=sm(u)*.5+.5*(u*u*(3-2*u)); k=e[:,None]; p=q*(1-k)+QI*k; p[:,2]+=np.sin(np.pi*e)*(.010+hop_*.5)
    x=max(0,t-BIG); p[loose]+=ld[loose]*(x*1.5*(1-.09*x))*e[loose][:,None]; return p,e,vis,np.full(N,9)
def linear(id_):
    act=id_.animation_data.action
    for f in (act.fcurves if hasattr(act,'fcurves') else act.layers[0].strips[0].channelbags[0].fcurves):
        for p in f.keyframe_points: p.interpolation='LINEAR'
col=bpy.data.collections.new('gr'); m=bpy.data.materials.new('sandy'); m.use_nodes=True; mt_=m.node_tree; b=mt_.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.40; b.inputs['Specular IOR Level'].default_value=.60
a=mt_.nodes.new('ShaderNodeAttribute'); a.attribute_type='INSTANCER'; a.attribute_name='col'; mt_.links.new(a.outputs['Color'],b.inputs['Base Color']); h=mt_.nodes.new('ShaderNodeAttribute'); h.attribute_type='INSTANCER'; h.attribute_name='heat'; mt_.links.new(a.outputs['Color'],b.inputs['Emission Color']); mt_.links.new(h.outputs['Fac'],b.inputs['Emission Strength'])
for i in range(6): q=shape(60+i,3); [bpy.context.scene.collection.objects.unlink(q) if q.name in bpy.context.scene.collection.objects else None]; q.data.materials.append(m); col.objects.link(q)
ng=bpy.data.node_groups.new('g','GeometryNodeTree'); ng.interface.new_socket('Geometry',in_out='INPUT',socket_type='NodeSocketGeometry'); ng.interface.new_socket('Geometry',in_out='OUTPUT',socket_type='NodeSocketGeometry'); A_=ng.nodes.new; gi,go_,ip,ci=A_('NodeGroupInput'),A_('NodeGroupOutput'),A_('GeometryNodeInstanceOnPoints'),A_('GeometryNodeCollectionInfo')
ci.inputs['Collection'].default_value=col; ci.inputs['Separate Children'].default_value=True; ci.inputs['Reset Children'].default_value=True; ip.inputs['Pick Instance'].default_value=True; K_=ng.links.new
def at(nm,ty): q=A_('GeometryNodeInputNamedAttribute'); q.data_type=ty; q.inputs['Name'].default_value=nm; return next(z for z in q.outputs if z.enabled and z.name=='Attribute')
K_(gi.outputs[0],ip.inputs['Points']); K_(ci.outputs[0],ip.inputs['Instance']); K_(at('k','INT'),ip.inputs['Instance Index']); K_(at('rot','FLOAT_VECTOR'),ip.inputs['Rotation']); K_(at('s','FLOAT'),ip.inputs['Scale']); K_(ip.outputs[0],go_.inputs[0])
def cloud(name,P,C,seed):
    """points that are each a grain, moved between two moments so the film blurs them"""
    n=len(P); g=np.random.default_rng(seed); me=bpy.data.meshes.new(name); me.from_pydata(P.tolist(),[],[]); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o)
    for nm,ty in (('s','FLOAT'),('k','INT'),('rot','FLOAT_VECTOR'),('col','FLOAT_COLOR'),('heat','FLOAT')): me.attributes.new(nm,ty,'POINT')
    me.attributes['k'].data.foreach_set('value',g.integers(6,size=n).astype(np.int32)); me.attributes['col'].data.foreach_set('color',np.column_stack([C,np.ones(n)]).astype(np.float32).ravel()); me.attributes['rot'].data.foreach_set('vector',g.uniform(0,6.28,n*3).astype(np.float32))
    o.shape_key_add(name='a'); kb=o.shape_key_add(name='b'); ka,kb=o.data.shape_keys.key_blocks; kb.value=0; kb.keyframe_insert('value',frame=0); kb.value=1; kb.keyframe_insert('value',frame=2); linear(o.data.shape_keys); mo=o.modifiers.new('g','NODES'); mo.node_group=ng
    def put(a,b,s,**kw):
        ka.data.foreach_set('co',a.astype(np.float32).ravel()); kb.data.foreach_set('co',b.astype(np.float32).ravel()); me.attributes['s'].data.foreach_set('value',s.astype(np.float32))
        for nm,(f,v) in dict(col=('color',kw.get('col')),heat=('value',kw.get('heat')),rot=('vector',kw.get('rot'))).items():
            if v is not None: me.attributes[nm].data.foreach_set(f,v.astype(np.float32).ravel())
        me.update_tag(); o.update_tag()
    return o,put
SAND,sand=cloud('sand',S0,OWN,1)
# what hangs in the air
g=np.random.default_rng(8); NM=int(700*Q_); MP=np.stack([g.uniform(-1.6,1.6,NM),g.uniform(-1.7,2.1,NM),g.uniform(.10,3.4,NM)],1); MV=np.array([.018,.012,.008])+g.normal(size=(NM,3))*.010; MS=g.uniform(.0009,.0032,NM); w=g.random(NM)[:,None]; AIR,air=cloud('air',MP,np.where(w<.55,np.array([.88,.80,.72]),np.array([1,.36,.12]))*g.uniform(.4,1,(NM,1)),3)
# what each of them is called, under it, in the app's own letters
def card(p):
    im=bpy.data.images.load(p); a,b=im.size; h=.0520; w=h*a/b; me=bpy.data.meshes.new('t'); me.from_pydata([(-w/2,-h/2,0),(w/2,-h/2,0),(w/2,h/2,0),(-w/2,h/2,0)],[],[(0,1,2,3)]); uv=me.uv_layers.new(); [setattr(uv.data[i],'uv',q) for i,q in enumerate(((0,0),(1,0),(1,1),(0,1)))]; o=bpy.data.objects.new('t',me); bpy.context.collection.objects.link(o)
    m=bpy.data.materials.new('t'); m.use_nodes=True; n=m.node_tree; [n.nodes.remove(q) for q in list(n.nodes)]; K=lambda ty:n.nodes.new(ty); t=K('ShaderNodeTexImage'); t.image=im; e=K('ShaderNodeEmission'); tr=K('ShaderNodeBsdfTransparent'); mx=K('ShaderNodeMixShader'); k=K('ShaderNodeMath'); k.operation='MULTIPLY'; ou=K('ShaderNodeOutputMaterial'); L=n.links.new; L(t.outputs['Alpha'],k.inputs[0]); L(k.outputs[0],mx.inputs[0]); L(tr.outputs[0],mx.inputs[1]); L(e.outputs[0],mx.inputs[2]); L(mx.outputs[0],ou.inputs[0]); me.materials.append(m); o.visible_glossy=o.visible_diffuse=o.visible_shadow=False; o.rotation_mode='QUATERNION'; return o,k,e
TAG=[card(LAY+'t-%s.png'%q) for q in SY]
# today, a bead of light on the ring
bpy.ops.mesh.primitive_uv_sphere_add(segments=32,ring_count=16,radius=1); BEAD=bpy.context.object; bpy.ops.object.shade_smooth(); bm_=bpy.data.materials.new('bead'); bm_.use_nodes=True; bb=bm_.node_tree.nodes['Principled BSDF']; bb.inputs['Base Color'].default_value=(1,.8,.65,1); bb.inputs['Emission Color'].default_value=(1,.80,.64,1); BEAD.data.materials.append(bm_)
BC=[(tuple(m_.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value)[:3],m_.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value) for m_ in BODY]
s.render.use_motion_blur=True; s.render.motion_blur_shutter=.5
# ---- camera and lamps
c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(cam); s.camera=cam; c.sensor_width=36; c.sensor_fit='HORIZONTAL'; c.lens=46; c.dof.use_dof=True; c.clip_start=.002; cam.rotation_mode='QUATERNION'
E=lin('#ff5a22'); WM=(1,.86,.74); strip=area('strip',(0,0,3),(0,0,0),.12,5,0,WM); emb=area('emb',(0,0,-3),(0,0,0),.6,5,0,E); fill=area('fill',(0,0,4),(0,0,0),2,2,0,(1,.7,.5)); side=area('side',(1,1,1),(0,0,0),.25,1.2,0,(1,.95,.87)); low=area('low',(-1,0,.4),(0,0,0),.5,.5,0,(1,.62,.36)); graze=area('graze',(-1,1,.1),(0,0,0),.9,.10,0,(1,.90,.78)); warm=area('warm',(1,1,.1),(0,0,0),.9,.12,0,(1,.40,.16)); dot=area('dot',(0,0,.05),(0,0,0),.05,.05,0,(1,.62,.36),'DISK')
for l_ in (strip,emb,fill,side,low,graze,warm,dot): l_.visible_camera=False
for l_ in (fill,side,low,graze,warm,dot): l_.visible_glossy=False     # nothing long and bright is seen lying in the glass
#     when    looks at            how far  up   round
CK=[(-.6,( .060, .375, .003), .0800,15,-34),
    ( 0.0,( .056, .378, .003), .0820,15,-30),
    ( 1.0,( .046, .385, .004), .1150,18,-22),
    ( 2.0,( .024, .400, .004), .2900,27,-10),
    ( 3.0,( .000, .413, .000), .7600,43,  2),
    ( 4.2,( .000, .413, .000),1.1600,58,  8),
    ( 5.4,( .000, .410, .000),1.2200,66,  4),
    ( 6.6,( .000, .405, .000),1.1000,68, -5),
    ( 8.0,( .000, .390, .000),1.0400,70, -5),
    ( 9.6,( .000, .372, .000),1.0600,74,  0),
    (10.9,( .000, .350, .010),1.1400,68,  4),
    (12.5,( .000, .320, .110),1.3400,42,  5),
    (14.2,( .000, .310, .120),1.3200,37,  0),
    (15.4,( .000, .230, .120),1.3600,41, -5),
    (16.6,( .000,-.120, .030),1.4400,62, -4),
    (17.6,(-.020,-.310, .000),1.3600,70, -2),
    (18.6,( .000,-.440, .000),1.3400,71,  2),
    (20.6,( .000,-.470, .000),1.4000,70,  4),
    (22.0,( .000, .450, .060),1.5200,56,  3),
    (24.0,( .000, .500, .060),1.4400,53, -3),
    (25.6,( .000, .480, .050),1.4200,55, -4),
    (27.0,( .000, .460, .030),1.4400,59,  0),
    (28.5,( .000, .380, .000),1.1600,69,  4),
    (30.1,( .000, .385, .000),1.0600,73,  1),
    (31.5,( .000, .390, .000),1.1000,70, -4),
    (33.1,( .000, .490, .050),1.4600,55, -5),
    (34.7,( .000, .520, .070),1.3900,52,  2),
    (35.9,( .000, .530, .080),1.3900,53,  5),(36.9,(0,.53,.09),1.41,55,6)]
KT=[k[0] for k in CK]; CA=Aki(KT,np.array([k[1] for k in CK]),method='makima'); CD=Aki(KT,np.log([k[2] for k in CK]),method='makima'); CE=Aki(KT,np.array([k[3:] for k in CK],float),method='makima')
def view(t):
    q=min(t,LIFT+1.0); A=np.array(CA(q))+np.array([0,0,GZ]); d=math.exp(float(CD(q))); el,az=np.radians(CE(q)); P=A+d*np.array([math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el)]); F=A.copy()
    if 12<t<LAND+.3: c,_,_,_=seated(0,t); k=float(ss(12.4,13.2,t))*(1-float(ss(LAND-.6,LAND+.2,t))); F=F*(1-k)+(c if t>14.6 else np.array([0,CC[1]-RZ*.9,GZ+.15]))*k
    if NUM1-.6<t<FALL+.6 or t>NUM2-.6: k=float(ss(NUM1-.6,NUM1+.2,t))*(1-float(ss(FALL-.9,FALL-.2,t))) if t<FALL+.7 else float(ss(NUM2-.6,NUM2+.1,t)); F=F*(1-.62*k)+(NN_+NOV*TN/2)*.62*k
    if t>LIFT: k=float(sm((t-LIFT-.05)/2.3)); P=P*(1-k)+(IC+np.array([0,0,1.42]))*k; A=A*(1-k)+IC*k; F=F*(1-k)+IC*k
    if t>BIG-.35: b=float(sm((t-BIG+.35)/3.4)); P=IC+np.array([0,-.15*b,1.42+3.51*b]); A=IC-np.array([0,.15*b,0]); F=IC.copy()
    return P,A,F,d
def rotq(P,A): z=Vector(P-A).normalized(); x=Vector((0,1,1)).cross(z).normalized(); y=z.cross(x); return Matrix((x,y,z)).transposed().to_quaternion()
def today_(t): u=np.clip((t-GO)/(GONE-GO),0,1); return 25+14*float(u*u*(3-2*u)) if t>=FALL else 25.
def bead(t): p=polar(np.array([fr((today_(t)+.5)/28)]),RR)[0]; return np.array([p[0],p[1],GZ+.013])
def pose(t,f):
    dt=1/30; was=None; bk=float(ss(8.35,9.0,t))*(1-float(ss(UP-.25,UP+.15,t))) if t<FALL else float(ss(BACK-.1,BACK+.35,t))*(1-float(ss(UP2-.2,UP2+.15,t)))
    for fr_,tt in ((0,t-dt),(2,t+dt)):
        P,A,_,_=view(tt); q=rotq(P,A); q=-q if was is not None and was.dot(q)<0 else q; was=q.copy(); cam.location=P; cam.rotation_quaternion=q; cam.keyframe_insert('location',frame=fr_); cam.keyframe_insert('rotation_quaternion',frame=fr_); BEAD.location=bead(tt); BEAD.keyframe_insert('location',frame=fr_)
    linear(cam); linear(BEAD); P,A,F,d_=view(t); ax=(A-P)/np.linalg.norm(A-P); d=max(.02,float(np.dot(F-P,ax))); read_=ss(8.2,8.9,t)*(1-ss(10.9,11.6,t))+ss(16.4,17,t)*(1-ss(20.7,21.4,t))+.8*ss(22.2,22.9,t)*(1-ss(34.9,35.7,t)); c.dof.focus_distance=d; c.dof.aperture_fstop=c.lens/1000/min(.0125-.0068*float(read_),.030*d)
    BEAD.hide_render=bk<=.01; BEAD.scale=(.0118*bk,)*3; bb.inputs['Emission Strength'].default_value=2.6*bk; b0=bead(t); dot.location=(b0[0],b0[1],GZ+.075); aim(dot,(b0[0],b0[1]+1e-4,0)); dot.data.energy=.10*bk
    p,e,vis,sn=where(t); sp=e.copy(); sp[:NR]=SPV[0] if UP<=t<=LIFT else e[:NR]; a_,_,_,sa_=where(t-dt); b_,_,_,sb_=where(t+dt); bad=(sa_!=sb_)|(sa_==0); a_=np.where(bad[:,None],p,a_); b_=np.where(bad[:,None],p,b_); dc=np.linalg.norm(p-P,axis=1)
    if t<=LIFT: sz=szR*vis*(1+.45*np.sin(np.pi*np.clip(e,0,1)))*(1+.22*float(ss(UP,UP+.6,t)))
    else: k=np.clip(e/.55,0,1); sz=(szR*1.30*(1-k)+szI*k)*vis*np.where(ring&(e<.05),1,np.clip((dc-.28)/.50,0,1))
    if t>BIG+.42: sz=szI*np.where(loose,1.15,0)
    # ---- the colour of it: its own on the plate, the app's on the ring, and ember on what was picked
    C=OWN.copy(); heat=np.zeros(N)
    if t<=LIFT:
        rk=float(ss(7.5,8.8,t)) if t<UP else 0; w=np.full(NR,rk); near_=0
        if UP<=t<LAND+1: w=1-np.clip(e[:NR]*2.2,0,1)
        elif FALL<=t<UP2: w=np.clip(sp[:NR]-.45,0,.55)/.55
        elif UP2<=t: w=1-np.clip(e[:NR]*2.2,0,1)
        C[:NR]=OWN[:NR]*(1-w[:,None])+RCOL*w[:,None]; h=.012+w*RLIT
        if bk>0: dd=np.abs(fr(at_-(today_(t)+.5)/28+.5)-.5)*28; near_=np.exp(-(dd/.9)**2)*bk; h=h+.30*near_
        if t<UP: h=h+.05*PA[min(int(max(t,0)*30),NF_-1)]*(t<TUNED)
        # cramps: warm from when it starts forward until it has gone into the weight
        cw=(float(ss(FRONT-1.0,FRONT+.1,t)) if t<LAND+1 else float(t>=OFF)*(1-float(ss(HIT+.3,SET+.5,t))) if t<FALL else 0)*CR; cw=np.maximum(cw,.55*np.clip(sp[:NR]-1,0,1)*(1-float(ss(SET-.3,SET+.7,t)))*(HIT-.5<t<FALL)*~SIX); C[:NR]=C[:NR]*(1-cw[:,None])+np.array([1,.33,.10])*(.6+.7*kd[:NR])*cw[:,None]; h=h+cw*.30
        puls=(.18*math.exp(-max(0,t-SET+.1)*2.6)*float(ss(SET-.2,SET-.02,t)) if t<FALL else .20*math.exp(-max(0,t-NUM2)*2.4)*float(ss(NUM2-.12,NUM2+.04,t))); heat[:NR]=h+puls+.06*np.sin(np.pi*np.clip(e[:NR],0,1))*(t>=UP)
    else:
        kc=(np.clip((e-.55)/.45,0,1)**2.2)[:,None]; hot=float(ss(BIG-.9,BIG,t)); C=OWN*(1-kc)+CI*kc; heat=np.where(isM,.10,.55)*hot*(e>.999)+(.012+.05*(AE[min(NE_-1,max(0,int((t-T0)*30)))] if t>=T0 else 0)*(1-e))*(1-hot)
    SAND.hide_render=bool(LAND+.6<t<OFF-.05); sand(a_,b_,sz,col=np.column_stack([C,np.ones(N)]),heat=heat,rot=rot+spin*(sp*1.3 if t<LIFT else e*1.3)[:,None])
    q=MP+MV*t; air(MP+MV*(t-dt),MP+MV*(t+dt),MS*(1-float(ss(7.6,8.4,t))*(1-float(ss(35.1,35.9,t)))*(1-ss(.62,.85,np.abs(q[:,0])))*(1-ss(1.1,1.4,np.abs(q[:,1]))))*np.clip((np.linalg.norm(q-P,axis=1)-.34)/.30,0,1)*float(ss(1.5,3.2,t)),heat=np.full(NM,.03))
    # ---- their names
    for k,(o,mk,em) in enumerate(TAG):
        ce,ff,z,a=seated(k,t); al=float(ss(ROUND-.35,ROUND+.25,t))*float(ss(.62,.93,ff) if k else ss(.55,.88,ff))*(1-float(ss(FRONT-.10,FRONT+.35,t) if k else ss(LAND-.95,LAND-.45,t))); o.hide_render=al<=.004
        if o.hide_render: continue
        o.location=ce-UPV*(XS*.5*z+.052*z**.5)+NOV*.01; o.rotation_quaternion=Matrix((Vector((1,0,0)),Vector(UPV),Vector(NOV))).transposed().to_quaternion(); o.scale=(z**.5,)*3; mk.inputs[1].default_value=al; em.inputs['Strength'].default_value=.86
    # ---- what is on the glass
    i=int(np.clip(math.floor((t-CLIP)*30+1e-6),0,CLAST)); oo=lambda a,b,c,d:float(ss(a,b,t))*(1-float(ss(c,d,t))); woke=9; mid=(0,0); ft=-9; a,e_,so,fo,ga=90,3.,.4,.10,1.45
    if t<15.55: lit=oo(WAKE,WAKE+.9,UP+.1,UP+1.1); mid=tuple(RC); woke=float(np.interp(t,[WAKE-.1,WAKE+.5,WAKE+1.5,WAKE+2.6],[.10,.36,.80,2.6])); ft=.115
    elif t<21.45: lit=oo(15.75,16.7,OFF-.05,OFF+.5); a,e_,so,fo=90,.135,.10,.05; ft=-1.05
    elif t<27.85: lit=oo(21.55,22.4,FALL-.05,FALL+.5); a,e_,so,fo=90,.80,.06,.03; ft=-.10
    elif t<32.15: lit=oo(28.0,28.8,UP2-.05,UP2+.4); a,e_,so,fo=90,.95,.42,.06; ft=.115
    else: lit=oo(32.2,33.1,LIFT+.05,LIFT+.85); a,e_,so,fo=90,.80,.06,.03; ft=-.10
    screen(i,ga*lit,a,e_,so,fo,woke,ft,mid)
    u=9.; rm=0
    for at0,ctr,am in ((P1,PX(*AT['cramps']),.9),(P2,PX(*AT['cramps']),1.3),(TICK,PX(367,344),1.0)):
        if at0<=t<at0+1.6: u=t-at0; rm=am; dist.inputs[1].default_value=(*ctr,0)
    VAL['rr'].default_value=.02+.42*(1-math.exp(-u*1.9)); VAL['rw'].default_value=.0035+.017*u; VAL['rk'].default_value=.40*rm*math.exp(-u*4.2)*float(ss(-.01,.04,u))
    # ---- lamps: raking over the plate, then on the glass, on the weight, on the icon
    pe=float(ss(LIFT+.2,T0,t)); pl=float(ss(-.1,1.0,t))*(1-float(ss(7.4,8.9,t)))+pe*(1-float(ss(G0+.6,BIG-.1,t))); sw=float(ss(0,4,t)); graze.location=(-1.15+.35*sw,1.15,.16+.34*sw); aim(graze,(RC[0]+.05,RC[1]-.02,0)); graze.data.energy=pl*(26+10*sw); warm.location=(1.2-.3*sw,.95,.14+.30*sw); aim(warm,(RC[0],RC[1],0)); warm.data.energy=pl*(14+8*sw)
    on=float(ss(7.6,8.9,t)); up_=(float(ss(UP,UP+1,t))*(1-float(ss(LAND-.4,LAND+.3,t)))+float(ss(OFF+.2,NUM1-.3,t))*(1-float(ss(FALL+.2,BACK,t)))+float(ss(UP2+.2,NUM2-.2,t)))*(1-float(ss(LIFT+.2,LIFT+1.2,t))); rg=on*(1-up_)*(1-float(ss(LIFT+.3,LIFT+1.6,t)))
    side.location=(-.95,1.55,.85); aim(side,(0,.42,.04)); side.data.energy=26*rg*(1-.7*float(ss(16.2,17,t))*(1-float(ss(20.8,21.6,t))))+58*up_; low.location=(.55,-.95,.95); aim(low,(0,.36,.10)); low.data.energy=30*up_+1.2*rg
    gl=bool(t<34.3); strip.visible_glossy=emb.visible_glossy=gl; k1=float(ss(8.4,10,t)); strip.location=(-1.5,.6,.9); aim(strip,(-.3,0,-.05)); strip.data.energy=60*k1*(1-float(ss(LIFT,LIFT+.6,t))); emb.location=(2.2,.5,-1.6); aim(emb,(.2,0,0)); emb.data.energy=100*k1*(1-float(ss(LIFT,LIFT+.6,t)))
    fill.data.energy=0; w=float(ss(G0-.2,BIG-.5,t)); fin=float(ss(BIG-1.4,BIG+.2,t)); dk=1-float(ss(LIFT+.1,LIFT+1.0,t)); up3=IC-np.array([0,.35,1.9])
    for m_,c0 in zip(BODY,BC): q_=m_.node_tree.nodes['Principled BSDF']; q_.inputs['Base Color'].default_value=(*[v*dk for v in c0[0]],1); q_.inputs['Specular IOR Level'].default_value=c0[1]*dk
    B.inputs['Specular IOR Level'].default_value=.38*max(dk,.75*pe*(1-float(ss(BIG-.6,BIG,t))))
    if w>0: strip.location=np.array([-1.9+.5*fin,1.7,2.9])+up3; aim(strip,tuple(np.array([0,.3,1.6])+up3)); strip.data.energy=max(strip.data.energy,w*(150-93*fin)); emb.location=np.array([1.5-.3*fin,-1.1,2.0])+up3; aim(emb,tuple(np.array([0,.3,1.7])+up3)); emb.data.energy=w*(62+63*fin); fill.location=np.array([.9,1.3,3.6])+up3; aim(fill,tuple(IC)); fill.data.energy=w*(24-9*fin)
    s.frame_set(1)
if __name__=='__main__':
    for f in ([int(q) for q in os.environ['FRAMES'].split(',')] if os.environ.get('FRAMES') else range(FROM,UPTO,ST)):
        p=f'{OUT}/{f:04d}.exr'
        if os.path.exists(p): continue
        t0=time.time(); pose(f/30,f); s.cycles.seed=f; s.render.filepath=p; bpy.ops.render.render(write_still=True); print('DONE',f,round(time.time()-t0,1),flush=True)
