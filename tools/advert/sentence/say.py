"""ONE SENTENCE, SOLVA'S SPLITS FILM: one unbroken shot, and it breathes: in until there is only one thing to see, and out as everything flows from it. In on the cursor; out as the sentence lands, a letter at a time, solid sand, and
   the grains on the glass jump. In on the button; out as the sentence pours away in seven streams and each is a day. In on the first day as its exercises are written; out to the week, whose seven days close up and are the icon.
   python say.py W H SPP out first last step"""
import sys,time,os,json,gzip; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[os.path.dirname(HERE),HERE]; from grains import *
from scipy.interpolate import Akima1DInterpolator as Aki
from scipy.ndimage import distance_transform_edt as edt
from mathutils import Matrix, Quaternion
from PIL import Image as PI
SCR=os.environ.get('SCR',HERE+'/scr'); LAY=HERE+'/lay/'
W,H,SPP,OUT,FROM,UPTO,ST=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],*map(int,sys.argv[5:8]); os.makedirs(OUT,exist_ok=True)
s=reset(W,H,SPP); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); sm=lambda u:(lambda u:u*u*u*(u*(u*6-15)+10))(np.clip(u,0,1)); fr=lambda v:v-np.floor(v)
# ---- times, the film's own seconds. The app was filmed by the same ones (screens.js), from CLIP on
CLIP,CLAST=8.2,449; SINK=8.0; PRESS=10.75; RISE=11.0; ROW0,ROWS=12.0,.24; OPEN=17.45; LINE=(17.95,.13,.55); SHUT=20.35; SAVE=21.75; GROW=21.95; SHUTUP=23.35; MET=25.55; BIG=26.2; TOPD=21.9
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
PX=lambda x,y:np.array([x/402-.5,(.5-y/870)*2.163]); ROWY=[float(PX(0,257+66*k)[1]) for k in range(7)]
def PIC(i): return next(q for j in range(i,-1,-1) for q in (f'{SCR}/{j:04d}.jpg',) if os.path.exists(q))      # a page that stands still is kept once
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
    p=PIC(i)
    if p not in IMG:
        for q in list(IMG): bpy.data.images.remove(IMG.pop(q))
        IMG[p]=bpy.data.images.load(p)
    it.image=IMG[p]; dist.inputs[1].default_value=(*mid,0); a=math.radians(ang); mx.inputs[1].default_value=math.cos(a); my.inputs[1].default_value=math.sin(a); shade.inputs['From Min'].default_value=edge+soft; shade.inputs['From Max'].default_value=edge-soft; shade.inputs['To Min'].default_value=floor; shade.inputs['To Max'].default_value=1; foot.inputs['From Min'].default_value=ft-.10; foot.inputs['From Max'].default_value=ft+.07; wake.inputs['From Min'].default_value=woke-.34; wake.inputs['From Max'].default_value=woke; st.inputs[1].default_value=gain
# ---- the sand
r=np.random.default_rng(12); g4=np.random.default_rng(44); Q_=float(os.environ.get('NQ',1)); N=int(76000*Q_)
Z=.5; IC=np.array([0,float(ROWY[3]),GZ+.016])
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
kd=r.random(N)[:,None]; OWN=np.where(kd<.72,np.array([.95,.86,.71])*r.uniform(.40,1.10,(N,1)),np.where(kd<.92,np.array([1,.38,.13])*r.uniform(.5,1.1,(N,1)),np.array([.34,.16,.08])*r.uniform(.4,1.,(N,1))))
szR=r.uniform(.0008,.0017,N)*np.where(r.random(N)<.05,1.4,1); szI=r.uniform(.0019,.0036,N); rot=r.uniform(0,6.28,(N,3)); spin=r.normal(size=(N,3))*2.2; loose=r.random(N)<.030; ld=r.normal(size=(N,3))*np.array([.10,.09,.05])+np.array([.03,.04,.10]); jit=g4.normal(size=(N,3)); hp=g4.uniform(0,6.28,N); hf=g4.uniform(9,21,N)
# ---- the sentence: every letter a slab of sand lying on the glass, as thick as it is wide
EM=.1235; TH=.020; X0=-.432; YL=(.470,.305,.140); J_=json.load(open(LAY+'letters.json')); K_=EM/260
def slab(m,n):
    """a letter's own grains: its face, softened at the rim, its sides, and a few that never quite stuck"""
    dt=edt(m); edge=(dt>0)&(dt<=1.5); gy,gx=np.gradient(dt); u=g4.random(n); Q=np.zeros((n,3)); h,w=m.shape
    def pick(k,c): j=np.flatnonzero(k); j=j[g4.integers(len(j),size=c)]; return np.divmod(j,w)
    f=u<.50; y,x=pick(m,int(f.sum())); d=dt[y,x]*K_; Q[f]=np.stack([(x+g4.random(len(x)))*K_,-(y+g4.random(len(x)))*K_,TH-.006*np.clip(1-d/.007,0,1)**2+g4.normal(size=len(x))*.0007],1)
    f=(u>=.50)&(u<.965); y,x=pick(edge,int(f.sum())); k=g4.random(len(x))*.0012; Q[f]=np.stack([(x+.5)*K_+gx[y,x]*k,-(y+.5)*K_-gy[y,x]*k,g4.random(len(x))*(TH-.003)],1)
    f=u>=.965; y,x=pick(edge,int(f.sum())); k=np.abs(g4.normal(size=len(x)))*.010+.002; Q[f]=np.stack([(x+.5)*K_-gx[y,x]*k,-(y+.5)*K_+gy[y,x]*k,np.abs(g4.normal(size=len(x)))*.0012],1); return Q
KEY=[]; GL=[]; t_=1.35
for i,l in enumerate(J_):
    a=np.asarray(PI.open(f'{LAY}l{i}.png').getchannel('A'))>127; t_={0:1.50,1:4.72,2:6.02}[i]; dk=(.135,.090,.080)[i]
    for j,(ch,x0,x1) in enumerate(l['a']):
        px=X0+(x0-60)*K_; KEY.append((t_,px,X0+(x1-60)*K_,YL[i],ch,i))
        if ch!=' ': m=a.copy(); m[:,:max(0,int(x0)-1)]=False; m[:,int(x1)+1:]=False; GL.append((len(KEY)-1,m,l['base']))
        t_+=(.47,.43,.40,.33)[j] if i==0 and j<4 else dk*(.62 if ch==' ' else 1.32 if ch==',' else 1+.16*math.sin(j*2.3+i))      # the first word slowly, close; the rest as fast as somebody types
ink=np.array([g[1].sum()**.75 for g in GL]); cn=np.floor(ink/ink.sum()*N).astype(int); cn[-1]+=N-cn.sum(); LET=np.zeros((N,3)); LK=np.zeros(N,int); p_=0
for (k,m,b0),c in zip(GL,cn): q=slab(m,c); LET[p_:p_+c]=np.column_stack([X0-60*K_+q[:,0],KEY[k][3]+b0*K_+q[:,1],GZ+.0012+q[:,2]]); LK[p_:p_+c]=k; p_+=c
TK=np.array([k[0] for k in KEY]); LT=TK[LK]; TYPED=TK[-1]+.1; FT=.26; FH=.20
def typed(t):
    """each letter comes down out of the dark flat, lands, and is shaken a little by it"""
    u=np.clip((t-LT+FT)/FT,0,1); f=t<LT; P=LET.copy(); P[:,2]+=np.where(f,FH*(1-u**1.7),0); a=np.clip(t-LT,0,None); P+=jit*(.0016*np.exp(-a*13)*(~f))[:,None]*np.sin(a*90+hp)[:,None]; return P,ss(0,.35,u)
# where they go next: into the app's own line, and up out of it again when it is read
def lit(t,y0,y1,x0=0,x1=402,lo=105):
    g=np.asarray(PI.open(PIC(int((t-CLIP)*30))).convert('RGB').resize((1608,3480))).astype(np.float32).max(2); g[:int(4*y0)]=0; g[int(4*y1):]=0; g[:,:int(4*x0)]=0; g[:,int(4*x1):]=0; j=np.flatnonzero(g>lo); j=j[g4.integers(len(j),size=N)]; y,x=np.divmod(j,1608); y=y+g4.random(N); x=x+g4.random(N); ln=((y/4-y0)//28).astype(int); o=np.lexsort((x,ln)); return np.column_stack([x[o]/1608-.5,(.5-y[o]/3480)*2.163,np.full(N,GZ+.0018)])
od=np.lexsort((LET[:,0],np.array([k[5] for k in KEY])[LK])); AT_=[q for q in json.load(open(SCR+'/letters.json'))]; IDX=[]; n_=0
for i,l in enumerate(J_): IDX+=[n_+j for j in range(len(l['a']))]; n_+=len(l['a'])+1      # the space between two lines is one in the app
_sc=20/402/EM; _kx=np.array([k[1] for k in KEY])[LK]; _ky=np.array([k[3] for k in KEY])[LK]; _a=np.array([[PX(AT_[q][1],AT_[q][2]+7.0)] for q in IDX]).reshape(-1,2)[LK]
TX0=np.column_stack([_a[:,0]+(LET[:,0]-_kx)*_sc,_a[:,1]+(LET[:,1]-_ky)*_sc,GZ+.0012+(LET[:,2]-GZ-.0012)*_sc])
TX1=np.zeros((N,3)); TX1[od]=lit(11.3,570,652,lo=70)
# ---- the seven days: each is a band of the icon, drawn out as wide as its row. So the week was the icon from the start
def order(a,b): m=np.empty(N,int); m[np.argsort(a)]=np.argsort(b); return m
_m=order(TX1[:,0]+g4.normal(size=N)*.16,QI[:,0]+g4.normal(size=N)*.02); QI=QI[_m]; CI=CI[_m]; isM=isM[_m]
IU=(QI[:,0]-IC[0])/Z; IV=.5-(QI[:,1]-IC[1])/Z; DY=np.clip((IV*7).astype(int),0,6); LV=np.clip(IV*7-DY,0,1); RY=np.array(ROWY); edge_=np.clip(np.minimum(np.minimum(LV,1-LV)*.142,(.5-np.abs(IU))*.88)/.012,0,1)
PILE=.0105*np.sqrt(g4.random(N))*np.sqrt(edge_); BAND=np.column_stack([IU*.88,RY[DY]+(.5-LV)*.142,GZ+.0012+PILE])
s1=RISE+.02+.30*(TX1[:,0]+.5)+.30*g4.random(N); l1=ROW0+DY*ROWS+.55*(IU+.5)+.10*g4.random(N); l1=np.maximum(l1,s1+.75)
m1=np.column_stack([TX1[:,0]*.8+.16*jit[:,0],TX1[:,1]*.55+BAND[:,1]*.45-.05+.10*jit[:,1],GZ+.17+.09*np.abs(jit[:,2])])
# then each runs back along itself into the mark at the front of its day
BX,BH=39.0,25.0; BR=np.column_stack([PX(0,0)[0]+BX/402+g4.normal(size=N)*.0030,RY[DY]+(g4.random(N)-.5)*BH/870*2.163,GZ+.0012+.016*g4.random(N)**1.6]); keep=g4.random(N)<.30
s2=ROW0+DY*ROWS+.95+.42*(.5-IU)+.10*g4.random(N); d2=.42+.10*g4.random(N); m2=np.column_stack([(BAND[:,0]+BR[:,0])*.5,BAND[:,1]*.6+BR[:,1]*.4,GZ+.020+.030*g4.random(N)])
# the first day opens, and its lines are written: some of it runs along each, just ahead of the words
YS=[293,332.3,376.3,420.3,464.3,508.3,552.3,596.3,640.3]; W1=(DY==0)|((DY==1)&(g4.random(N)<.5)); LN=g4.integers(9,size=N); LX0,LX1=float(PX(33,0)[0]),float(PX(372,0)[0]); LG=g4.exponential(.055,N); LYO=g4.normal(size=N)*.0085; LHO=g4.random(N)**2*.045
def written(t):
    a=LINE[0]+LN*LINE[1]; u=(t-a)/LINE[2]; x=LX0+(LX1-LX0)*np.clip(u,0,1.08)-LG*np.clip(u*6,0,1)+.004; y=np.array([PX(0,q)[1] for q in YS])[LN]+LYO; z=GZ+.0015+LHO*np.abs(np.sin(hf*t+hp))*np.clip(u*5,0,1); q=np.column_stack([np.maximum(x,LX0-.004),y,z]); b=float(1); v=ss(-.30,-.02,t-a)*(1-ss(.98,1.16,u)); k=sm((t-a+.30)/.30)[:,None]; return BR*(1-k)+q*k+np.array([0,0,.05])*np.sin(np.pi*k),v
# out along its row again, and all seven close up
s3=GROW+.05+.50*(IU+.5)+.06*DY+.08*g4.random(N); d3=.50+.10*g4.random(N); m3=np.column_stack([(BAND[:,0]+BR[:,0])*.5,(BAND[:,1]+BR[:,1])*.5,GZ+.030+.040*g4.random(N)])
def closing(t):
    k=float(sm((t-SHUTUP)/(MET-SHUTUP))); k=k*k*(1.6-.6*k); w=.88+(Z-.88)*k; h=.142+(Z/7-.142)*k; c=RY[DY]+((IC[1]+(3-DY)*Z/7)-RY[DY])*k; z=(GZ+.0012+PILE)*(1-k)+QI[:,2]*k; p=np.column_stack([IU*w,c+(.5-LV)*h,z+.020*math.sin(math.pi*k)]); a=max(0,t-MET+.04); p[:,2]+=hop_*np.exp(-a*3.2)*np.abs(np.sin(hf*a))*(a>0); return p,k
hop_=g4.random(N)**4*.055+.0012
SPV=[0]
# the app's line is under all three, so the lowest goes first and nothing ever passes over anything
_l=np.array([k[5] for k in KEY])[LK]; _i=LK-np.array([LK[_l==q].min() for q in range(3)])[_l]; _g=(_l==2)&(_i>=4); GOES=np.where(_g,.006*(_i-4),np.array([.40,.24,.14])[_l]+.007*_i)      # growth goes under full, and full after it
def where(t):
    one=np.ones(N); z0=np.zeros(N); SPV[0]=z0
    if t<SINK: P,v=typed(t); return P,z0,v,np.where(t<LT-FT,0,1)
    if t<SINK+1.7: k=sm((t-SINK-GOES)/.82)[:,None]; k2=np.where(_g[:,None],sm((t-SINK-GOES-.22)/.60)[:,None],k); P=LET*(1-k)+TX0*k+np.array([0,0,.045])*np.sin(np.pi*k); P[:,0]=(LET*(1-k2)+TX0*k2)[:,0]; SPV[0]=k[:,0]; return P,k[:,0],np.full(N,1-float(ss(1.28,1.62,t-SINK))),np.full(N,2)      # each letter goes to its own place in the app's line, whole
    if t<RISE: return TX0,z0,z0,np.zeros(N)
    if t<OPEN+.2:
        P,e=leg(TX1,BAND,t,s1,l1-s1,m1,0,(0,0),nz*.8); SPV[0]=e; v=ss(-.02,.18,t-s1); Q,e2=leg(BAND,BR,t,s2,d2,m2); k=e2>0; P=np.where(k[:,None],Q,P); v=v*np.where(keep,1,1-ss(.70,1.,e2))*(1-ss(.35,.9,t-s2-d2)); SPV[0]=e+e2; return P,np.where(k,e2,e),v,np.full(N,3)
    if t<SHUT+.2: P,v=written(t); return P,z0,v*W1,np.full(N,4)
    if t<GROW: return BR,z0,z0,np.zeros(N)
    if t<SHUTUP: P,e=leg(BR,BAND,t,s3,d3,m3); SPV[0]=e; return P,e,ss(-.10,.10,t-s3),np.full(N,5)
    P,k=closing(t); x=max(0,t-BIG); P[loose]+=ld[loose]*(x*1.5*(1-.09*x)); SPV[0]=np.full(N,1.); return P,np.full(N,k),one,np.full(N,5)
g_a,g_b=g4.random(N),g4.random(N); nz=g4.normal(size=(N,3))*.022
# ---- loose sand lying about on the glass. Whatever lands makes it jump, the more the nearer
g=np.random.default_rng(6); ND=int(15000*Q_); _u=g.normal(size=(ND,2)); DP=np.column_stack([np.clip(_u[:,0]*.27,-.49,.49)+0*_u[:,0],.33+_u[:,1]*.17,np.full(ND,GZ+.0010)]); DP[:ND//5,:2]=np.array([KEY[0][1]+.05,YL[0]+.03])+g.normal(size=(ND//5,2))*np.array([.10,.06]); DP=DP[np.abs(DP[:,0])<.485]; ND=len(DP); w=g.random(ND)[:,None]; DC=np.where(w<.62,np.array([.92,.84,.72]),np.array([1,.38,.13]))*g.uniform(.45,1.1,(ND,1)); DS=g.uniform(.0006,.0015,ND)*np.where(g.random(ND)<.05,1.7,1); DV=g.random(ND)**1.6; DA=g.uniform(0,6.28,ND)
HIT_=[(k[0],(k[1]+k[2])/2,k[3]+.03,1.) for k in KEY if k[4]!=' ']
def dusty(t):
    P=DP.copy()
    for tk,x,y,a in HIT_:
        u=t-tk
        if u<0 : continue
        d=np.hypot(DP[:,0]-x,DP[:,1]-y); e=a*np.exp(-(d/.075)**2)*(.25+DV); T=.22+.62*np.sqrt(e+1e-6); q=np.clip(u/T,0,1); P[:,2]+=e*.060*4*q*(1-q); m=e*.022*(1-(1-q)**2)*np.exp(-d/.12); an=np.arctan2(DP[:,1]-y,DP[:,0]-x)+.5*np.sin(DA); P[:,0]+=m*np.cos(an); P[:,1]+=m*np.sin(an)
    return P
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
SAND,sand=cloud('sand',LET,OWN,1)
# what hangs in the air
g=np.random.default_rng(8); NM=int(700*Q_); MP=np.stack([g.uniform(-1.6,1.6,NM),g.uniform(-1.7,2.1,NM),g.uniform(.10,3.4,NM)],1); MV=np.array([.018,.012,.008])+g.normal(size=(NM,3))*.010; MS=g.uniform(.0009,.0032,NM); w=g.random(NM)[:,None]; AIR,air=cloud('air',MP,np.where(w<.55,np.array([.88,.80,.72]),np.array([1,.36,.12]))*g.uniform(.4,1,(NM,1)),3)
DUST,dust=cloud('dust',DP,DC,5)
BC=[(tuple(m_.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value)[:3],m_.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value) for m_ in BODY]
s.render.use_motion_blur=True; s.render.motion_blur_shutter=.5
# ---- camera and lamps
c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(cam); s.camera=cam; c.sensor_width=36; c.sensor_fit='HORIZONTAL'; c.lens=46; c.dof.use_dof=True; c.clip_start=.002; cam.rotation_mode='QUATERNION'
E=lin('#ff5a22'); WM=(1,.86,.74); strip=area('strip',(0,0,3),(0,0,0),.12,5,0,WM); emb=area('emb',(0,0,-3),(0,0,0),.6,5,0,E); fill=area('fill',(0,0,4),(0,0,0),2,2,0,(1,.7,.5)); side=area('side',(1,1,1),(0,0,0),.25,1.2,0,(1,.95,.87)); low=area('low',(-1,0,.4),(0,0,0),.5,.5,0,(1,.62,.36)); graze=area('graze',(-1,1,.1),(0,0,0),.9,.10,0,(1,.90,.78)); warm=area('warm',(1,1,.1),(0,0,0),.9,.12,0,(1,.40,.16)); dot=area('dot',(0,0,.05),(0,0,0),.05,.05,0,(1,.62,.36),'DISK')
for l_ in (strip,emb,fill,side,low,graze,warm,dot): l_.visible_camera=False
for l_ in (fill,side,low,graze,warm,dot): l_.visible_glossy=False     # nothing long and bright is seen lying in the glass
#     when    looks at            how far  up   round
bpy.ops.mesh.primitive_cube_add(size=1); BAR=bpy.context.object; bv=BAR.modifiers.new('b','BEVEL'); bv.width=.20; bv.segments=5; bm_=bpy.data.materials.new('bar'); bm_.use_nodes=True; bb=bm_.node_tree.nodes['Principled BSDF']; bb.inputs['Base Color'].default_value=(1,.5,.25,1); bb.inputs['Emission Color'].default_value=(1,.42,.16,1); BAR.data.materials.append(bm_)
E=lin('#ff5a22'); WM=(1,.86,.74); strip=area('strip',(0,0,3),(0,0,0),.12,5,0,WM); emb=area('emb',(0,0,-3),(0,0,0),.6,5,0,E); fill=area('fill',(0,0,4),(0,0,0),2,2,0,(1,.7,.5)); side=area('side',(1,1,1),(0,0,0),.25,1.2,0,(1,.95,.87)); low=area('low',(-1,0,.4),(0,0,0),.5,.5,0,(1,.62,.36)); graze=area('graze',(-1,1,.1),(0,0,0),.9,.10,0,(1,.92,.82)); warm=area('warm',(1,1,.1),(0,0,0),.9,.12,0,(1,.40,.16)); dot=area('dot',(0,0,.05),(0,0,0),.012,.070,0,(1,.40,.15))
for l_ in (strip,emb,fill,side,low,graze,warm,dot): l_.visible_camera=False
for l_ in (fill,side,low,graze,warm,dot): l_.visible_glossy=False
# where the cursor is: it hops on a key, and what follows it follows smoothly
CT=np.array([k[0] for k in KEY]); CX=np.array([k[2] for k in KEY]); CY=np.array([k[3] for k in KEY]); FST=(KEY[0][1],KEY[0][3])
def cursor(t):
    i=int(np.searchsorted(CT,t+.02))-1; p0=FST if i<0 else (CX[i],CY[i]); nl=[k for k in range(1,len(KEY)) if KEY[k][5]!=KEY[k-1][5]]
    for k in nl:
        if CT[k-1]+.12<=t<CT[k]: p0=(X0,KEY[k][3])
    q=FST if i<1 else (CX[i-1],CY[i-1]); u=float(ss(0,.055,t-CT[i])) if i>=0 else 1
    return np.array([p0[0]*u+q[0]*(1-u) if i>=0 and abs(p0[1]-q[1])<.01 else p0[0],p0[1]])+np.array([.007,0])
_s=np.linspace(-1,9,601); _c=np.array([cursor(q)[0] if q<CT[14]+.05 else CX[14] for q in _s]); from scipy.ndimage import gaussian_filter1d as gf; _c=gf(_c,22)
#     when    looks at            how far  up   round
CK=[(-.6,( .000, .000, .000), .2100,20, 20),
    ( 0.0,( .000, .000, .000), .1950,21, 19),
    ( 1.2,( .000, .000, .000), .1500,24, 17),
    ( 1.9,( .000, .000, .000), .1850,33, 15),
    ( 2.9,( .000, .260, .000), .2700,38, 12),
    ( 3.8,( .000, .300, .000), .5200,45,  9),
    ( 4.9,( .000, .310, .000), .9200,54,  4),
    ( 6.2,( .000, .300, .000),1.2600,61,  0),
    ( 7.9,( .000, .285, .000),1.3300,63, -3),
    ( 9.1,( .000,-.330, .000),1.3000,65, -2),
    (10.5,(-.010,-.790, .000), .5600,56, -9),
    (11.0,(-.010,-.740, .010), .4600,48,-13),
    (11.7,( .000,-.360, .050), .5600,34,-15),
    (12.5,( .000, .060, .040), .8600,40, -9),
    (13.8,( .000,-.010, .010),1.4000,62, -1),
    (15.2,( .000,-.010, .000),1.4600,67,  3),
    (16.4,(-.110, .270, .000), .8400,62, -3),
    (17.5,(-.238, .392, .000), .4300,54, -9),
    (18.3,(-.236, .270, .000), .4400,49, -9),
    (19.3,(-.232,-.070, .000), .5000,52, -2),
    (20.2,(-.205,-.240, .000), .5800,55,  0),
    (21.4,( .000,-.080, .000),1.4200,66,  2),
    (22.4,( .000,-.050, .000),1.5000,72,  1),(23.4,(0,-.05,0),1.46,78,0)]
KT=[k[0] for k in CK]; CA=Aki(KT,np.array([k[1] for k in CK]),method='makima'); CD=Aki(KT,np.log([k[2] for k in CK]),method='makima'); CE=Aki(KT,np.array([k[3:] for k in CK],float),method='makima')
def view(t):
    q=min(t,23.3); A=np.array(CA(q)); w=1-float(ss(2.7,4.7,t)); A=A*(1-w)+np.array([float(np.interp(t,_s,_c))-.050*float(ss(1.3,2.4,t))-.002,YL[0]+.034,.012])*w if w>0 else A; A=A+np.array([0,0,GZ]); d=math.exp(float(CD(q))); el,az=np.radians(CE(q)); P=A+d*np.array([math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el)]); F=A.copy()
    if t>TOPD: k=float(sm((t-TOPD)/2.7)); P=P*(1-k)+(IC+np.array([0,0,1.42]))*k; A=A*(1-k)+IC*k; F=F*(1-k)+IC*k
    if t>BIG-.35: b=float(sm((t-BIG+.35)/3.4)); P=IC+np.array([0,-.15*b,1.42+3.51*b]); A=IC-np.array([0,.15*b,0]); F=IC.copy()
    q=sum((.0011 if i==0 else .0016)*min(1,d*1.6)*math.exp(-((t-h-.02)/.10)**2) for h,i in SHK); return P+q*np.array([math.sin(t*61),math.sin(t*73+2),0]),A,F,d
SHK=[(k[0],0) for k in KEY if k[4]!=' ' and k[5]==0]+[(PRESS,1),(MET,1)]
def rotq(P,A): z=Vector(P-A).normalized(); x=Vector((0,1,1)).cross(z).normalized(); y=z.cross(x); return Matrix((x,y,z)).transposed().to_quaternion()
def pose(t,f):
    dt=1/30; was=None; on=(float(ss(.05,.5,t))*(.5+.5*math.cos(2*math.pi*(t-.62)/.72) if .62<t<1.34 else 1.)) if t<1.34 else 1.; on=on*(1-float(ss(SINK-.1,SINK+.25,t))); on=max(on,.02 if t<SINK else 0)
    for fr_,tt in ((0,t-dt),(2,t+dt)):
        P,A,_,_=view(tt); q=rotq(P,A); q=-q if was is not None and was.dot(q)<0 else q; was=q.copy(); cam.location=P; cam.rotation_quaternion=q; cam.keyframe_insert('location',frame=fr_); cam.keyframe_insert('rotation_quaternion',frame=fr_); c0=cursor(tt); BAR.location=(c0[0],c0[1]+.036,GZ+.007); BAR.keyframe_insert('location',frame=fr_)
    s.render.motion_blur_shutter=.24+.20*float(ss(10.9,11.3,t))*(1-float(ss(12.4,13,t))); linear(cam); linear(BAR); P,A,F,d_=view(t); ax=(A-P)/np.linalg.norm(A-P); d=max(.02,float(np.dot(F-P,ax))); read_=ss(5.4,6.9,t)*(1-ss(10.8,11.3,t))+ss(13.2,14.2,t); c.dof.focus_distance=d; c.dof.aperture_fstop=c.lens/1000/min(.0125-.0068*float(np.clip(read_,0,1)),(.026-.012*float(np.clip(read_,0,1)))*d)
    BAR.hide_render=on<=.015; BAR.scale=(.0036,.104,.012); bb.inputs['Emission Strength'].default_value=2.4*on; c0=cursor(t); dot.location=(c0[0]-.004,c0[1]+.036,GZ+.050); aim(dot,(c0[0]-.030,c0[1]+.036,GZ)); dot.data.energy=.040*on*(1-.5*float(ss(4,6,t)))
    p,e,vis,sn=where(t); sp=np.asarray(SPV[0]).copy(); a_,_,_,sa_=where(t-dt); b_,_,_,sb_=where(t+dt); where(t); bad=(sa_!=sb_)|(sa_==0); a_=np.where(bad[:,None],p,a_); b_=np.where(bad[:,None],p,b_)
    k_=float(ss(SHUTUP,MET,t)); sz=(szR*(1+.30*float(ss(RISE,ROW0,t)))*(1-k_)+szI*k_)*vis*((1-.55*np.clip(sp,0,1)) if SINK<=t<RISE else 1)
    if t>BIG+.42: sz=szI*np.where(loose,1.15,0)
    C=OWN.copy(); heat=np.full(N,.012)
    if t<SINK+1.7: a=np.clip(t-LT,0,None); w=np.exp(-a*2.6)*(t>LT-FT)*.62; C=OWN*(1-w[:,None])+np.array([1,.34,.10])*(.6+.7*kd)*w[:,None]; heat=.010+.13*np.exp(-a*3.0)*(t>LT-FT)      # each lands hot, and cools to sand
    elif t<OPEN+.2: w=ss(.55,1.,np.clip(sp-1,0,1))[:,None]; w=w*(DY<6)[:,None]; C=OWN*(1-w)+np.array([1,.33,.10])*(.6+.7*kd)*w; pu=np.exp(-np.clip(t-l1,0,None)*3)*(t>l1); heat=.014+.05*np.sin(np.pi*np.clip(sp,0,1))+.10*pu+.12*w[:,0]
    elif t<SHUT+.2: C=OWN*.70+np.array([1,.36,.12])*(.6+.7*kd)*.30; heat=np.full(N,.07)
    else:
        w=(1-ss(0,.45,np.clip(sp,0,1)))[:,None]*(DY<6)[:,None]; kc=float(ss(SHUTUP+.2,MET-.1,t)); hot=float(ss(BIG-.9,BIG,t)); C=(OWN*(1-w)+np.array([1,.33,.10])*(.6+.7*kd)*w)*(1-kc)+CI*kc; heat=(.014+.10*w[:,0]**2)*(1-kc)+np.where(isM,.10,.55)*(.12*kc*(1-hot)+hot)+.20*math.exp(-max(0,t-MET)*3)*float(ss(MET-.05,MET+.02,t))*(1-hot)
    SAND.hide_render=bool(SINK+1.65<t<RISE or SHUT+.2<t<GROW); sand(a_,b_,sz,col=np.column_stack([C,np.ones(N)]),heat=heat,rot=rot+spin*(sp*1.3)[:,None])
    ds=1-float(ss(SINK+.2,SINK+1.1,t)); DUST.hide_render=ds<=0
    if ds>0: hh=dusty(t); dust(dusty(t-dt),dusty(t+dt),DS*ds,heat=np.full(ND,.008))
    q=MP+MV*t; ov=(1-ss(.62,.85,np.abs(q[:,0])))*(1-ss(1.1,1.4,np.abs(q[:,1]))); air(MP+MV*(t-dt),MP+MV*(t+dt),MS*(1-ov*float(ss(8.0,8.8,t))*(1-float(ss(22.2,23,t))))*np.clip((np.linalg.norm(q-P,axis=1)-.34)/.30,0,1)*float(ss(3,5,t)),heat=np.full(NM,.03))
    # ---- what is on the glass
    i=int(np.clip(math.floor((t-CLIP)*30+1e-6),0,CLAST)); oo=lambda a,b,c,d:float(ss(a,b,t))*(1-float(ss(c,d,t))); woke=9; mid=(0,0); a,e_,so,fo,ga=90,3.,.4,.05,1.45; ft=-9
    if t<11.88: lit_=.62*oo(9.12,9.7,11.05,11.6); e_,so=.165,.06
    else: lit_=oo(12.0,12.5,GROW+.1,GROW+1.0); e_,so=.86,.05; a=90
    if ROW0<=t<ROW0+7*ROWS+1.6: e_=.86; ft=float(np.interp(t,[ROW0+.7,ROW0+7*ROWS+1.0],[.50,-1.2]))      # each day is lit as its sand leaves it
    screen(i,ga*lit_,a,e_,so,fo,woke,ft,mid)
    u=9.; rm=0
    for at0,ctr,am in ((PRESS,PX(201,793),1.5),(OPEN,PX(201,257),1.0),(SAVE,PX(201,793),1.3)):
        if at0<=t<at0+1.6: u=t-at0; rm=am; dist.inputs[1].default_value=(*ctr,0)
    VAL['rr'].default_value=.02+.62*(1-math.exp(-u*1.9)); VAL['rw'].default_value=.0035+.017*u; VAL['rk'].default_value=.40*rm*math.exp(-u*4.2)*float(ss(-.01,.04,u))
    # ---- lamps: low across the letters, over the glass, over the week, and on the icon
    pl=float(ss(.35,1.7,t))*(1-float(ss(SINK+.3,SINK+1.3,t))); sw=float(ss(3.0,6.5,t)); pe=float(ss(GROW,GROW+1,t))*(1-float(ss(BIG-.7,BIG-.1,t))); yc=.32*(1-pe)-.05*pe
    fl_=float(ss(RISE,RISE+.5,t))*(1-float(ss(14.6,15.6,t))); k1=float(ss(8.6,9.8,t))*(1-float(ss(GROW,GROW+.8,t))); side.location=(-.95,1.2,.95); aim(side,(0,-.05,.04)); side.data.energy=10*k1+20*fl_+34*pl*sw+26*float(ss(17.4,17.9,t))*(1-float(ss(20,20.6,t))); low.location=(.55,-1.15,.75); aim(low,(0,-.1,.05)); low.data.energy=11*fl_+1.5*k1+7*pl*sw
    graze.location=(-1.05+.15*sw,yc+.75,.24+.35*max(sw,pe)); aim(graze,(0,yc,0)); graze.data.energy=(pl*(27+52*sw)+pe*34+14*fl_); warm.location=(1.15,yc+.55,.16+.34*max(sw,pe)); aim(warm,(0,yc,0)); warm.data.energy=(pl*(5+16*sw)+pe*22)
    gl=bool(8.4<t<GROW); strip.visible_glossy=emb.visible_glossy=gl; strip.location=(-1.5,.6,.9); aim(strip,(-.3,0,-.05)); strip.data.energy=60*k1; emb.location=(2.2,.5,-1.6); aim(emb,(.2,0,0)); emb.data.energy=100*k1
    dk=1-float(ss(GROW+.1,GROW+1.1,t)); fin=float(ss(BIG-1.4,BIG+.2,t)); w=float(ss(MET-1.2,BIG-.4,t)); up3=IC-np.array([0,.35,1.9])
    for m_,c0_ in zip(BODY,BC): q_=m_.node_tree.nodes['Principled BSDF']; q_.inputs['Base Color'].default_value=(*[v*dk for v in c0_[0]],1); q_.inputs['Specular IOR Level'].default_value=c0_[1]*dk
    B.inputs['Specular IOR Level'].default_value=.38*max(dk,.6*pe); fill.data.energy=0
    if w>0: strip.location=np.array([-1.9+.5*fin,1.7,2.9])+up3; aim(strip,tuple(np.array([0,.3,1.6])+up3)); strip.data.energy=w*(150-93*fin); emb.location=np.array([1.5-.3*fin,-1.1,2.0])+up3; aim(emb,tuple(np.array([0,.3,1.7])+up3)); emb.data.energy=w*(62+63*fin); fill.location=np.array([.9,1.3,3.6])+up3; aim(fill,tuple(IC)); fill.data.energy=w*(24-9*fin)
    s.frame_set(1)
if __name__=='__main__':
    for f in ([int(q) for q in os.environ['FRAMES'].split(',')] if os.environ.get('FRAMES') else range(FROM,UPTO,ST)):
        p=f'{OUT}/{f:04d}.exr'
        if os.path.exists(p): continue
        t0=time.time(); pose(f/30,f); s.cycles.seed=f; s.render.filepath=p; bpy.ops.render.render(write_still=True); print('DONE',f,round(time.time()-t0,1),flush=True)
