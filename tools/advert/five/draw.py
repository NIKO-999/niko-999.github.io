"""THE FIVE: Solva's best five in one shot of 44 seconds. Sand so close you cannot say what it is; then a set, a week, a cycle, the steps up and a friend, each turning into the next; three, two, one, black, and the icon.
   There is no colour in it until the first set is ticked.   python draw.py W H SPP out first last step        SCR=the filmed app"""
import sys,time,os,json,gzip; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[os.path.dirname(HERE),HERE]; import alike; from grains import *
from scipy.interpolate import Akima1DInterpolator as Aki
from scipy.ndimage import distance_transform_edt as edt
from mathutils import Matrix, Quaternion
from PIL import Image as PI
SCR=os.environ.get('SCR',HERE+'/scr'); LAY=HERE+'/lay/'
W,H,SPP,OUT,FROM,UPTO,ST=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],*map(int,sys.argv[5:8]); os.makedirs(OUT,exist_ok=True)
s=reset(W,H,SPP); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); sm=lambda u:(lambda u:u*u*u*(u*(u*6-15)+10))(np.clip(u,0,1)); OPENS=LOOP_=None
import times as TM; from times import *; OPENS=LOOP-T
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
sm_=bpy.data.materials.new('screen'); sm_.use_nodes=True; nt=sm_.node_tree; B=nt.nodes['Principled BSDF']; B.inputs['Base Color'].default_value=(.002,.002,.002,1); B.inputs['Roughness'].default_value=.09; B.inputs['Specular IOR Level'].default_value=.38
N_=lambda ty,**k:(lambda n:([setattr(n,a,v) for a,v in k.items()],n)[1])(nt.nodes.new(ty)); L_=nt.links.new
def M_(op,a,b): n=N_('ShaderNodeMath',operation=op); [L_(q,n.inputs[i]) if hasattr(q,'links') else setattr(n.inputs[i],'default_value',q) for i,q in enumerate((a,b))]; return n
tc=N_('ShaderNodeTexCoord'); mp=N_('ShaderNodeMapping'); mp.inputs['Location'].default_value=(.5,.5,0); mp.inputs['Scale'].default_value=(1,1/2.163,1); L_(tc.outputs['Object'],mp.inputs['Vector']); it=N_('ShaderNodeTexImage',interpolation='Cubic',extension='EXTEND'); L_(mp.outputs[0],it.inputs[0])
sx=N_('ShaderNodeSeparateXYZ'); L_(tc.outputs['Object'],sx.inputs[0]); mx=M_('MULTIPLY',sx.outputs[0],1.); my=M_('MULTIPLY',sx.outputs[1],0.); ad=M_('ADD',mx.outputs[0],my.outputs[0])
def ramp(x): n=N_('ShaderNodeMapRange',interpolation_type='SMOOTHERSTEP'); L_(x,n.inputs['Value']); return n
shade=ramp(ad.outputs[0]); cb=N_('ShaderNodeCombineXYZ'); L_(sx.outputs[0],cb.inputs[0]); L_(sx.outputs[1],cb.inputs[1]); dist=N_('ShaderNodeVectorMath',operation='DISTANCE'); L_(cb.outputs[0],dist.inputs[0]); wake=ramp(dist.outputs['Value']); wake.inputs['To Min'].default_value=1; wake.inputs['To Max'].default_value=0
foot=ramp(sx.outputs[1]); top=ramp(sx.outputs[1]); st=M_('MULTIPLY',M_('MULTIPLY',M_('MULTIPLY',M_('MULTIPLY',shade.outputs['Result'],foot.outputs['Result']).outputs[0],top.outputs['Result']).outputs[0],wake.outputs['Result']).outputs[0],0.); VAL={}
def V_(nm): n=N_('ShaderNodeValue'); n.outputs[0].default_value=0; VAL[nm]=n.outputs[0]; return n.outputs[0]
dd=M_('DIVIDE',M_('SUBTRACT',dist.outputs['Value'],V_('rr')).outputs[0],V_('rw')); VAL['rw'].default_value=.02; rp=M_('MULTIPLY',M_('EXPONENT',M_('MULTIPLY',M_('MULTIPLY',dd.outputs[0],dd.outputs[0]).outputs[0],-1.).outputs[0],0).outputs[0],V_('rk'))
hue=ramp(dist.outputs['Value']); hue.inputs['To Min'].default_value=1; hue.inputs['To Max'].default_value=0; hs=N_('ShaderNodeHueSaturation'); L_(it.outputs['Color'],hs.inputs['Color']); L_(hue.outputs['Result'],hs.inputs['Saturation'])
sc=lambda c,k:(lambda n:(L_(c,n.inputs[0]) if hasattr(c,'links') else setattr(n.inputs[0],'default_value',c),L_(k,n.inputs['Scale']),n.outputs[0])[-1])(N_('ShaderNodeVectorMath',operation='SCALE')); add=N_('ShaderNodeVectorMath',operation='ADD'); L_(sc(hs.outputs['Color'],st.outputs[0]),add.inputs[0]); L_(sc((1.,.27,.075),rp.outputs[0]),add.inputs[1]); sx2=M_('MULTIPLY',sx.outputs[0],.93); sy2=M_('MULTIPLY',sx.outputs[1],.37); bd=M_('DIVIDE',M_('SUBTRACT',M_('ADD',sx2.outputs[0],sy2.outputs[0]).outputs[0],V_('lx')).outputs[0],V_('lw')); VAL['lw'].default_value=.3; bg=M_('EXPONENT',M_('MULTIPLY',M_('MULTIPLY',bd.outputs[0],bd.outputs[0]).outputs[0],-1.).outputs[0],0)
lift=M_('ADD',M_('MULTIPLY',bg.outputs[0],V_('lm')).outputs[0],V_('l0')); VAL['l0'].default_value=1; add2=N_('ShaderNodeVectorMath',operation='ADD'); L_(sc(add.outputs[0],lift.outputs[0]),add2.inputs[0]); L_(sc((1.,.80,.66),M_('MULTIPLY',bg.outputs[0],V_('lk')).outputs[0]),add2.inputs[1]); L_(add2.outputs[0],B.inputs['Emission Color']); B.inputs['Emission Strength'].default_value=1; scr.data.materials.append(sm_); IMG={}
def screen(p,gain,mid=(0,0),r=9.,soft=.34,lo=-9.,hi=9.,x1=9.,col=9.,bs=.07):
    """which picture and how bright; seen inside r of a point, above lo and below hi, left of x1; in colour within col of the same point"""
    if p not in IMG:
        for q in list(IMG): bpy.data.images.remove(IMG.pop(q))
        IMG[p]=bpy.data.images.load(p)
    F_=lambda n,a,b: (setattr(n.inputs['From Min'],'default_value',a),setattr(n.inputs['From Max'],'default_value',b))
    it.image=IMG[p]; dist.inputs[1].default_value=(*mid,0); mx.inputs[1].default_value=1; my.inputs[1].default_value=0; F_(shade,x1+.05,x1-.05); shade.inputs['To Min'].default_value=0; shade.inputs['To Max'].default_value=1; F_(foot,lo-bs,lo+bs); F_(top,hi+bs,hi-bs); F_(wake,r-soft,r); F_(hue,col-.5,col); st.inputs[1].default_value=gain
GLASS=B
# ---- the sand
r=np.random.default_rng(12); g4=np.random.default_rng(44); Q_=float(os.environ.get('NQ',1)); N=int(76000*Q_)
Z=.5; IC=np.array([0,.02,GZ+.016])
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
# ---- where the app has light, and what colour it is
kd=r.random(N)[:,None]; r2=g4.random(N)[:,None]; PALE=np.array([.92,.90,.87])*r.uniform(.42,1.10,(N,1)); PALE[r.random(N)<.10]*=.35; EMB=np.array([1,.34,.10])*(.55+.75*kd); OWN=np.where(kd<.70,np.array([.95,.86,.72])*(.40+.75*r2),np.where(kd<.93,EMB,np.array([.34,.16,.08])*(.4+.6*r2)))
rot=r.uniform(0,6.28,(N,3)); spin=r.normal(size=(N,3))*2.4; jit=g4.normal(size=(N,3)); szI=r.uniform(.0019,.0036,N); szS=r.uniform(.0010,.0020,N)*np.where(r.random(N)<.05,1.4,1); loose=r.random(N)<.030; ld=r.normal(size=(N,3))*np.array([.10,.09,.05])+np.array([.03,.04,.10])
pic=lambda d,i:f'{SCR}/{d}/{int(i):04d}.jpg'
def lit(d,i,box=(0,0,402,870),lo=80,white=False,w=.8,ring=None,n=None):
    """n places where that picture is bright, inside a box of the app's own points, and the colour there"""
    n=n or N; g=np.asarray(PI.open(pic(d,i)).convert('RGB').resize((1608,3480))).astype(np.float32); q=(g.min(2) if white else g.max(2)).copy(); x0,y0,x1,y1=[int(4*v) for v in box]; m=np.zeros_like(q); m[y0:y1,x0:x1]=1; q*=m
    if ring: yy,xx=np.mgrid[0:3480,0:1608]; d_=np.hypot(xx/4-ring[0],yy/4-ring[1]); q*=(d_>ring[2])&(d_<ring[3])
    j=np.flatnonzero(q>lo); p=(q.ravel()[j]/255)**w; j=g4.choice(j,size=n,p=p/p.sum()); y,x=np.divmod(j,1608); c=g[y,x]/255; c=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); y=y+g4.random(n); x=x+g4.random(n)
    return np.column_stack([x/1608-.5,(.5-y/3480)*2.163,GZ+.0014+.0022*g4.random(n)]),c
def match(a,b,na=.0,nb=.0): m=np.empty(N,int); k=lambda v,n:np.argsort(np.round(v+g4.normal(size=N)*n,7),kind='stable'); v=k(b,nb); m[k(a,na)]=v; return m      # which place each grain goes to, so that the order of one is the order of the other
def up(A,B,h,wide=.12): return np.column_stack([(A[:,0]+B[:,0])/2+wide*jit[:,0],(A[:,1]+B[:,1])/2+wide*jit[:,1],GZ+h*(.65+.5*np.abs(jit[:,2]))])
# ---- letters, each a slab of sand lying on the glass
TH=.020
def slab(m,n,K_,th=TH):
    dt=edt(m); edge=(dt>0)&(dt<=1.5); gy,gx=np.gradient(dt); u=g4.random(n); Q=np.zeros((n,3)); h,w=m.shape
    def pick(k,c): j=np.flatnonzero(k); j=j[g4.integers(len(j),size=c)]; return np.divmod(j,w)
    f=u<.50; y,x=pick(m,int(f.sum())); d=dt[y,x]*K_; Q[f]=np.stack([(x+g4.random(len(x)))*K_,-(y+g4.random(len(y)))*K_,th-.3*th*np.clip(1-d/.007,0,1)**2+g4.normal(size=len(x))*.0007],1)
    f=(u>=.50)&(u<.965); y,x=pick(edge,int(f.sum())); k=g4.random(len(x))*.0012; Q[f]=np.stack([(x+.5)*K_+gx[y,x]*k,-(y+.5)*K_-gy[y,x]*k,g4.random(len(x))*(th-.003)],1)
    f=u>=.965; y,x=pick(edge,int(f.sum())); k=np.abs(g4.normal(size=len(x)))*.010+.002; Q[f]=np.stack([(x+.5)*K_-gx[y,x]*k,-(y+.5)*K_+gy[y,x]*k,np.abs(g4.normal(size=len(x)))*.0012],1); return Q
EM=.1235; X0=-.432; YL=(.470,.305,.140); J_=json.load(open(LAY+'letters.json')); K_=EM/260; GL=[]; KEYS=[]; _n=sum(len(l['a']) for l in J_); _i=0
for i,l in enumerate(J_):
    a=np.asarray(PI.open(f'{LAY}l{i}.png').getchannel('A'))>127
    for ch,x0,x1 in l['a']:
        if ch!=' ': m=a.copy(); m[:,:max(0,int(x0)-1)]=False; m[:,int(x1)+1:]=False; GL.append((SAY0+(SAY1-SAY0)*(_i/(_n-1))**.92,m,l['base'],i)); KEYS.append((GL[-1][0],X0+((x0+x1)/2-60)*K_,YL[i]+.03))
        _i+=1
ink=np.array([q[1].sum()**.75 for q in GL]); cn=np.floor(ink/ink.sum()*N).astype(int); cn[-1]+=N-cn.sum(); LET=np.zeros((N,3)); LT=np.zeros(N); p_=0
for (at,m,b0,i),c in zip(GL,cn): q=slab(m,c,K_); LET[p_:p_+c]=np.column_stack([X0-60*K_+q[:,0],YL[i]+b0*K_+q[:,1],GZ+.0012+q[:,2]]); LT[p_:p_+c]=at; p_+=c
DIG={}
for n_ in (3,2,1): m=np.asarray(PI.open(f'{LAY}n{n_}.png').getchannel('A'))>127; k=1.02/760; q=slab(m,N,k,.045); DIG[n_]=np.column_stack([q[:,0]-m.shape[1]*k/2,q[:,1]+m.shape[0]*k/2+.02,GZ+.002+q[:,2]])
# ---- 3, the ring and what can be logged; 4, the steps; 5, the friends' rings: all of them the app's own light
RC,RR=np.array([0.,float(PX(201,269)[1])]),PX(319,269)[0]; FC=PX(116,249); TK=PX(354,308); CR=PX(67,500); RU=PX(110,502); JO=PX(201,835)
SEG=[]
def seg(a,A,B,CA,CB,t0,d,h,off,wide=.12,turn=0,c=(0,0),fall=False,sz=None,glow=.16,land=.10,late=0):
    """all the sand from one shape to another: when each grain leaves and how long it takes, how high it goes, and when what it lands on takes over from it"""
    SEG.append(dict(a=a,A=A,B=B,CA=CA,CB=CB,t0=t0,d=d,M=None if fall else up(A,B,h,wide),off=off,turn=turn,c=c,fall=fall,sz=szS if sz is None else sz,glow=glow,land=land,nz=g4.normal(size=(N,3))*.022,late=late))
gR=lambda k=1: g4.random(N)*k
# 1: out of the dark, down on to the app's words. White, whatever they are
B,_=lit('train',0,lo=84,white=True,w=1.1); _d=np.hypot(B[:,0]+.18,B[:,1]-.32); seg(RAIN,B+np.column_stack([jit[:,0]*.10,jit[:,1]*.12,np.full(N,.55)+.5*gR()]),B,PALE,PALE,RAIN+.55*_d+.55*gR(),.62+.2*gR(),0,WAKE1+.35,fall=True,land=.05)
# 2: lifted off, and it is the sentence, a letter at a time; and the sentence poured into its seven days
A,CA=lit('train',59,lo=60); m=match(A[:,0]+.3*A[:,1],LT,.25); L1=LET[m]; T1=LT[m]; d_=.62+.22*gR(); seg(LIFT1,A,L1,CA*(.6+.7*r2),OWN,np.maximum(T1-d_,LIFT1+.02),np.minimum(d_,T1-LIFT1-.02),.20,99,.10,land=.22,glow=.17)
B,CB=lit('week',0,(24,222,378,684),lo=60); ROW=np.clip(((.5-B[:,1]/2.163)*870-227)//66,0,6); m=match(L1[:,0]*.8-L1[:,1]*.6,B[:,0]*.35+ROW*.30,.20,.05); B=B[m]; CB=CB[m]; ROW=ROW[m]; t1=ROW0+ROW*ROWS+.42*(B[:,0]+.5)+.10*gR(); d_=.62+.16*gR(); seg(POUR,L1,B,OWN,OWN*.5+CB*.5,np.maximum(t1-d_,POUR+.3*gR()),np.minimum(d_,t1-POUR-.3),.17,ROW0+1.5,.12)
# 3: the days go round into her ring; the ring is what she can log; and that goes to the weight
A,CA=lit('week',0,(24,222,378,684),lo=60); B,CB=lit('ring',0,(70,140,332,400),lo=70,w=.9); an=lambda P,C:np.arctan2(P[:,0]-C[0],P[:,1]-C[1]); m=match(an(A,(0,-.1)),an(B,RC),.5,.05); B=B[m]; CB=CB[m]; f=(an(B,RC)/(2*np.pi))%1; t1=RING+.62*f+.10*gR(); d_=.70+.18*gR(); seg(LIFT2,A,B,CA*(.5+.8*r2),CB*.7+OWN*.3,np.maximum(t1-d_,LIFT2+.02),np.minimum(d_,t1-LIFT2-.03),.26,WAKE3+.1,.10,.9,(0,.2))
A,CA=B,CB; B,CB=lit('log',0,(20,455,382,692),lo=52,w=.6); m=match(an(A,RC),an(B,PX(201,580)),.25,.15); B=B[m]; CB=CB[m]; t0=LIFT3+.28*gR()+.16*f; seg(LIFT3,A,B,CA*.6+OWN*.22,CB*.6+OWN*.4,t0,.60+.14*gR(),.12,WAKE4+.25,.17,-.8,(0,.1),sz=szS*.62,glow=.05)
A,CA=lit('log',43,(20,455,382,790),lo=52,w=.6); _k=np.hypot(A[:,0]-CR[0],A[:,1]-CR[1]); B,CB=lit('lift',0,(20,205,382,470),lo=60,w=.8); m=match(A[:,0],B[:,0],.12); B=B[m]; CB=CB[m]; seg(LIFT4,A,B,CA*(.35+.5*r2)+EMB*.16,CB*.6+OWN*.4,LIFT4+.30*np.clip(_k,0,1)+.14*gR(),.62+.14*gR(),.11,WAKE5+.3,.17,sz=szS*.62,glow=.05)
# 4: and the weights are steps, going up
A,CA=lit('lift',14,(20,205,382,470),lo=60,w=.8); B,CB=lit('steps',69,(20,600,390,775),lo=44,w=1.1); m=match(A[:,0],B[:,0],.20,.01); B=B[m]; CB=CB[m]; sx0,sx1=-.44,.42; t1=STEP0+(STEP1-STEP0)*np.clip((B[:,0]-sx0)/(sx1-sx0),0,1)+.07*gR(); d_=.55+.20*gR(); seg(LIFT5,A,B,PALE*1.05,CB*.8+OWN*.2,np.maximum(t1-d_,LIFT5+.02+.2*gR()),np.minimum(d_,t1-LIFT5-.24),.035,STEP1+.35,.22,land=.30,sz=szS*.95,glow=.06,late=1)
# 5: which wind up into everybody's week
A,CA=lit('steps',69,(20,600,390,775),lo=44,w=1.1); B,CB=lit('ring5',74,lo=70,w=.8,ring=(116,249,14,92)); m=match(A[:,0],(an(B,FC)/(2*np.pi))%1,.18,.05); B=B[m]; CB=CB[m]; f=(an(B,FC)/(2*np.pi))%1; t1=RINGS+.12+.55*f+.08*gR(); d_=.62+.14*gR(); seg(LIFT6,A,B,CA*(.4+.5*r2)+PALE*.42,CB,np.maximum(t1-d_,LIFT6+.02),np.minimum(d_,t1-LIFT6-.03),.15,RINGS+.75,.20,1.2,(0,.1),sz=szS*.72,glow=.08)
# three, two, one, and the icon
A,CA=lit('live',59,(16,440,386,862),lo=60,w=.6); j=g4.permutation(N); B=DIG[3][match(A[:,0],DIG[3][:,0],.25)]; _k=np.hypot(A[:,0]-JO[0],A[:,1]-JO[1]); t0=JOIN+.12+.16*np.clip(_k,0,1)+.07*gR(); seg(JOIN+.10,A,B,CA*(.16+.34*r2),OWN,t0,np.maximum(N3-t0-.02*gR(),.2),.34,99,.24,land=.30,sz=szS*1.2,glow=.04)
for n_,a,at in ((2,N2-.36,N2),(1,N1-.33,N1)): A=B; B=DIG[n_][match(A[:,0]+.4*A[:,1],DIG[n_][:,0]+.4*DIG[n_][:,1],.10)]; t0=a+.05*gR(); seg(a,A,B,OWN,OWN,t0,at-t0-.015*gR(),.14,99,.06,land=.30,sz=szS*1.35)
MET=BIG-.05; m=match(an(B,IC),an(QI,IC),.5,.5); QI=QI[m]; CI=CI[m]; isM=isM[m]; t0=LIFT8+.22*gR(); seg(LIFT8,B,QI,OWN,CI,t0,MET-t0-.05*gR(),.34,99,.16,1.0,(0,.02),sz=szS*1.35,glow=.10,land=0)
LAST=len(SEG)-1
def which(t): return max((i for i,q in enumerate(SEG) if q['a']<=t),default=0)
def at_(q,t):
    u=np.clip((t-q['t0'])/q['d'],0,1); k=u[:,None]
    if q['fall']: P=q['A']*(1-k)+q['B']*k; P[:,2]=q['B'][:,2]+(q['A'][:,2]-q['B'][:,2])*(1-u**1.7); return P,u
    e=sm(u)*.5+.5*(u*u*(3-2*u)); k=e[:,None]; P=(1-k)**2*q['A']+2*k*(1-k)*q['M']+k*k*q['B']
    if q['turn']: w=q['turn']*np.sin(np.pi*e)*(1-e*.5); c_,s2=np.cos(w),np.sin(w); x,y=P[:,0]-q['c'][0],P[:,1]-q['c'][1]; P=np.column_stack([q['c'][0]+x*c_+y*s2,q['c'][1]-x*s2+y*c_,P[:,2]])
    return P+np.sin(np.pi*k)*q['nz'],e
def where(t):
    i=which(t); q=SEG[i]; P,e=at_(q,t); done=np.clip(t-q['t0']-q['d'],0,None); there=(e>=1); v=ss(-.05,.05,t-q['t0']) if i and not SEG[i-1]['off']>90 else np.ones(N)
    if q['fall']: v=ss(0,.14,e)
    sz=q['sz']*v*(1-ss(q['off'],q['off']+.45,t)); k=ss(.86 if q['late'] else .45,1,e)[:,None]; C=q['CA']*(1-k)+q['CB']*k; heat=.020+q['glow']*np.sin(np.pi*np.clip(e,0,1))+q['land']*np.exp(-done*5)*there
    P[:,2]+=.006*np.exp(-done*9)*np.abs(np.sin(done*26))*there
    if i==LAST:
        kc=ss(.62,.98,e); sz=(q['sz']*(1-kc)+szI*kc); x=max(0,t-BIG); P[loose]+=ld[loose]*(x*1.5*(1-.09*x)); hot=float(ss(BIG-.03,BIG+.03,t)); dim=1-float(ss(LIFT8+.28,BIG-.34,t)); heat=heat*(1-kc)*(1-hot)*dim+.05*kc*(1-hot)*(.2+.8*dim)+hot*np.where(isM,.10,.55)*(1+1.4*math.exp(-x*5))
        if t>BIG+.42: sz=szI*np.where(loose,1.15,0)
    return P,sz,C,heat,e*1.2,i
# ---- sand lying on the glass, that jumps when the glass is touched, or when something lands on it
HITS=[(TICK,*TK,1.5),(TAP1,*CR,1.),(TAP2,*CR,1.3),(LTAP,*RU,1.1),(JOIN,*JO,1.6),(N3,0,0,2.2),(N2,0,0,2.2),(N1,0,0,2.4)]+[(a,x,y,.35) for a,x,y in KEYS[::2]]
gd=np.random.default_rng(6); ND=int(6500*Q_); DP=np.column_stack([gd.uniform(-.485,.485,ND),gd.uniform(-1.05,1.05,ND),np.full(ND,GZ+.0010)]); _w=gd.random(ND)[:,None]; DC=np.where(_w<.55,np.array([.92,.84,.74]),np.array([1,.36,.12]))*gd.uniform(.45,1.1,(ND,1)); DC0=np.array([.90,.88,.85])*gd.uniform(.3,1.,(ND,1)); DS=gd.uniform(.0006,.0014,ND)*np.where(gd.random(ND)<.06,1.8,1); DV=gd.random(ND)**1.6; DA=gd.uniform(0,6.28,ND)
def dusty(t):
    P=DP.copy()
    for h,x,y,a in HITS:
        if not h<t<h+1.6: 
            if t<=h: continue
        d=np.hypot(DP[:,0]-x,DP[:,1]-y); u=np.clip(t-h-d*.45,0,None); w=.15 if a<2 else .7; e=a*np.exp(-(d/w)**2)*(.25+DV); T_=.24+.62*np.sqrt(e+1e-6); q=np.clip(u/T_,0,1); P[:,2]+=e*.080*4*q*(1-q); m_=e*.030*(1-(1-q)**2); an_=np.arctan2(DP[:,1]-y,DP[:,0]-x)+.4*np.sin(DA); P[:,0]+=m_*np.cos(an_); P[:,1]+=m_*np.sin(an_)
    P[:,2]=np.where((np.abs(P[:,0])>.50)|(np.abs(P[:,1])>1.07),-9,P[:,2]); return P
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
SAND,sand=cloud('sand',SEG[0]['B'],PALE,1); DUST,dust=cloud('dust',DP,DC,5)
g=np.random.default_rng(8); NM=int(620*Q_); MP=np.stack([g.uniform(-1.6,1.6,NM),g.uniform(-1.7,2.1,NM),g.uniform(.10,3.0,NM)],1); MV=np.array([.018,.012,.008])+g.normal(size=(NM,3))*.010; MS=g.uniform(.0009,.0030,NM); AIR,air=cloud('air',MP,np.array([.88,.84,.80])*g.uniform(.3,1,(NM,1)),3); AC0=np.column_stack([np.array([.88,.84,.80])*np.random.default_rng(3).uniform(.3,1,(NM,1)),np.ones(NM)]); AC1=np.column_stack([np.where(g.random(NM)[:,None]<.5,np.array([.9,.80,.70]),np.array([1,.36,.12]))*g.uniform(.4,1,(NM,1)),np.ones(NM)])
BC=[(tuple(m_.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value)[:3],m_.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value) for m_ in BODY]
# ---- 0, the close-up: a bed of glassy grains on black glass, a very long way from the phone
O=np.array([400.,0,0]); K=kinds(); gm=np.random.default_rng(int(os.environ.get('BED',5))); G=[shape(3+i,6 if i<3 else 5,21 if i<3 else 17,34. if i<3 else 26.) for i in range(9)]; BED=[]
for q in G: q.data.materials.append(K[0]); q.hide_render=True
def grain(i,kind,p,sc,w,a0): o=bpy.data.objects.new('d',G[i].data); bpy.context.collection.objects.link(o); o.material_slots[0].link='OBJECT'; o.material_slots[0].material=K[kind]; o.scale=[sc]*3; o.rotation_mode='AXIS_ANGLE'; BED.append((o,np.array(p,float),sc,np.array(w)/np.linalg.norm(w),a0,gm.random())); return o
grain(2,0,(0,0,0),1.,(.25,.9,.2),2.6); HEROP=(0.,0.,0.)
for p_,sc,i_,k_ in (((-1.62,-1.10,.55),.62,2,0),((1.42,1.38,-.95),.74,3,0),((-1.50,1.62,-1.9),.80,4,0),((1.55,-1.75,.75),.60,5,0),((.25,-2.35,-.8),.82,6,0),((-.35,2.55,-2.4),.86,7,0),((2.55,-.10,-2.6),.90,8,0),((-2.75,.15,-2.2),.84,1,0),((.95,-.95,2.15),.115,3,0),((-.62,.86,2.0),.075,4,0),((-1.02,-.35,2.3),.055,5,0)): grain(i_,k_,p_,sc,gm.normal(size=3),gm.uniform(0,6))
n_=0
while n_<64:
    z=gm.uniform(-26,-3.4); half=(7-z)*.27; x,y=gm.uniform(-1.3,1.3)*half,gm.uniform(-1.2,1.2)*half*1.78; n_+=1; grain(int(gm.integers(3,9)),int(gm.choice([0,0,0,0,1])),(x,y,z),float(gm.uniform(.35,.95)),gm.normal(size=3),gm.uniform(0,6))
FLOOR=bpy.data.objects.new('none',None); bpy.context.collection.objects.link(FLOOR)
s.render.use_motion_blur=True
c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(cam); s.camera=cam; c.sensor_width=36; c.sensor_fit='HORIZONTAL'; c.lens=46; c.dof.use_dof=True; c.clip_start=.002; c.clip_end=600; cam.rotation_mode='QUATERNION'
E=lin('#ff5a22'); WM=(1,.87,.76); WH=(.93,.96,1.); L0=lambda n,a_,b_,q,vis=False:(lambda o:(setattr(o,'visible_camera',False),setattr(o,'visible_glossy',vis),o)[-1])(area(n,(0,0,3),(0,0,0),a_,b_,0,q))
strip=L0('strip',.12,5,WM,True); emb=L0('emb',.6,5,E,True); fill=L0('fill',2,2,(1,.7,.5)); side=L0('side',.25,1.2,(1,.95,.90)); graze=L0('graze',.9,.10,WH); warm=L0('warm',.9,.12,(1,.40,.16)); low=L0('low',.5,.5,(1,.50,.22)); mk=[L0('m0',.9,14,(1,.93,.86),True),L0('m1',.4,9,WH,True),L0('m2',1.0,5,(1,.95,.90),True)]
BODYO=[o for o in bpy.data.objects if o.name.startswith('p') and o.type=='MESH' and o.name[1:].isdigit()]; REAL=[strip,emb,fill,side,graze,warm,low]
#     when   looks at           how far  up  round
CK=[(2.5,(-.20, .34), .60,34, 26),(3.3,(-.20, .335), .53,34, 24),(4.7,(-.15, .325), .48,36, 19),(5.9,( .04, .320), .50,40,  8),(6.9,( .235,.318), .47,43, -3),(7.45,(.255,.316), .47,44, -6),
    (8.4,( .03, .235),1.27,54,-10),(9.3,( .00,-.030),2.08,60, -7),(10.0,(-.10, .200),1.60,58,  0),(10.7,(-.235,.480), .78,52,  6),(11.6,( .03, .390), .92,55,  4),(12.6,( .00, .290),1.36,62,  0),
    (13.6,( .00, .270),1.50,60, -5),(14.6,( .00,-.020),1.66,57,-11),(15.4,( .00,-.110),1.78,58,-14),(16.3,( .00,-.040),1.90,60,-14),(17.1,( .00, .300),1.50,62, -6),(18.0,( .00, .410),1.14,55, 10),(19.2,( .00, .405),1.02,48, 25),
    (20.1,(-.03,-.170),1.14,53, 13),(20.75,(-.170,-.180), .82,51,  4),(21.7,(-.055,-.250),1.02,54, -4),(22.6,( .00, .060),1.26,57, -7),(23.6,(-.03, .245),1.08,54, -4),(24.6,(-.02, .260),1.03,52,  3),(25.4,( .00, .130),1.14,53,  9),
    (26.2,(-.330,-.600), .58,30, 21),(26.9,(-.160,-.590), .56,29, 12),(27.7,( .160,-.545), .56,31,  1),(28.3,( .260,-.500), .66,37, -7),(29.1,( .00,-.545),1.34,51,-10),(30.0,( .00,-.440),1.40,54, -8),
    (30.9,(-.120, .380),1.04,55,  2),(31.6,(-.02, .310),1.36,57,  8),(32.3,(-.05,-.020),1.36,57,  8),(32.95,(-.150,-.140), .92,53,  5),(33.5,( .00,-.420),1.36,57,  0),(34.2,( .00,-.720),1.06,53, -6),(34.75,(.00,-.300),1.40,62, -5),
    (35.3,( .00, .000),1.72,70, -3),(36.2,( .00, .015),1.60,75,  0),(36.9,( .00, .020),1.50,82,  0),(38.5,(0,.02),1.45,88,0)]
KT=[k[0] for k in CK]; CA_=Aki(KT,np.array([k[1] for k in CK]),method='makima'); CD=Aki(KT,np.log([k[2] for k in CK]),method='makima'); CE=Aki(KT,np.array([k[3:] for k in CK],float),method='makima')
def view(t):
    if t<SWAP:
        u=(t-OPENS)/(SWAP-OPENS); an=-.26+.36*u; d=4.1-.45*u; A=O+np.array([-.04+.10*u,.02,0]); return A+d*np.array([math.sin(an),-.08+.10*u,math.cos(an)]),A,O+np.array([0,0,.66]),d
    q=min(t,38.4); A=np.array([*CA_(q),GZ]); d=math.exp(float(CD(q))); el,az=np.radians(CE(q)); P=A+d*np.array([math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el)]); F=A.copy()
    if t>LIFT8: k=float(sm((t-LIFT8)/(BIG-.05-LIFT8))); P=P*(1-k)+(IC+np.array([0,0,1.42]))*k; A=A*(1-k)+IC*k; F=F*(1-k)+IC*k
    if t>BIG-.35: b=float(sm((t-BIG+.35)/3.0)); P=IC+np.array([0,-.15*b,1.42+2.03*b]); A=IC-np.array([0,.15*b,0]); F=IC.copy()
    q=sum(a_*min(1,d*1.2)*math.exp(-((t-h-.02)/.11)**2) for h,a_ in ((TICK,.0034),(JOIN,.0022),(N3,.0045),(N2,.0050),(N1,.0055))); return P+q*np.array([math.sin(t*61),math.sin(t*73+2),0]),A,F,d
def rotq(P,A): z=Vector(P-A).normalized(); x=Vector((0,1,0) if P[0]>300 else (0,1,.35)).cross(z).normalized(); y=z.cross(x); return Matrix((x,y,z)).transposed().to_quaternion()
def put(l,p,tgt,e): l.location=tuple(p); aim(l,tuple(tgt)); l.data.energy=float(e); l.hide_render=not e>1e-4
Y=lambda y:float(PX(0,y)[1]); fl=lambda v,a,b:int(np.clip(math.floor(v+1e-6),a,b)); io=lambda t,a,b,c_,d:float(ss(a,b,t))*(1-float(ss(c_,d,t)))
def glass(t):
    """what the app shows: which picture, how bright, and which part of it can be seen yet"""
    G=1.5
    if WAKE1-.05<t<LIFT1+.75: h=t-TICK; return dict(p=pic('train',fl(h*30+1,0,59) if h>=0 else 0),gain=G*io(t,WAKE1,WAKE1+.9,LIFT1,LIFT1+.62)*(1+.5*math.exp(-max(0,h)*5)*(h>0)),mid=TK,col=-1 if h<0 else 3.2*(1-math.exp(-h*3.4)))
    if ROW0<t<LIFT2+.7: lo=float(np.interp(t,[ROW0+.45,ROW0+7*ROWS+.65],[.52,-1.2])); return dict(p=pic('week',0),gain=G*io(t,ROW0+.3,ROW0+.5,LIFT2,LIFT2+.55),lo=lo,bs=.06)
    if WAKE3-.05<t<LIFT3+.6: return dict(p=pic('ring',0),gain=G*1.1*io(t,WAKE3,WAKE3+.6,LIFT3,LIFT3+.5),mid=RC,r=.345,soft=.045)
    if WAKE4-.05<t<LIFT4+.6: h=t-TAP1; return dict(p=pic('log',fl(h*30+1,0,43) if h>=0 else 0),gain=G*1.15*io(t,WAKE4,WAKE4+.4,LIFT4,LIFT4+.5),hi=Y(446),lo=float(np.interp(t,[TAP2+.1,TAP2+.5],[Y(690),Y(815)])),bs=.03)
    if WAKE5-.05<t<LIFT5+.62: h=t-TURN; return dict(p=pic('lift',fl(h*30+1,0,14) if h>=0 else 0),gain=G*1.25*io(t,WAKE5,WAKE5+.45,LIFT5,LIFT5+.55),lo=Y(500),bs=.10)
    if STEP0<t<LIFT6+.62: hd=float(np.interp(t,[STEP0+.12,STEP1+.12],[-.47,.50])); return dict(p=pic('steps',69),gain=G*1.25*io(t,STEP0,STEP0+.2,LIFT6,LIFT6+.55),x1=hd,hi=float(np.interp(t,[STEP1-.1,STEP1+.9],[Y(596),Y(420)])),bs=.03)
    if RINGS-.05<t<JOIN+.75:
        w=float(ss(RINGS+.62,RINGS+1.4,t)); k=dict(p=pic('ring5',fl((t-RINGS)*30+7,7,74)),mid=FC,r=.235+3*w,soft=.04+.5*w,lo=Y(790),bs=.05)
        if t>=LTAP: k.update(p=pic('live',fl((t-LTAP)*30+1,0,59)),lo=-9)
        if t>=JOIN: k.update(p=pic('live',59))
        return dict(k,gain=G*1.05*io(t,RINGS,RINGS+.3,JOIN+.06,JOIN+.5))
    return None
LAND=lambda a,b,c_,d:(a,b,c_,d); GRZ=((2.75,3.3,WAKE1+.4,WAKE1+1.2,17),(SAY0-.4,SAY0+.3,POUR+.2,POUR+1.0,34),(JOIN+.5,N3-.1,LIFT8+.1,LIFT8+.5,40))
def pose(t,f):
    macro=t<SWAP; dt=1/30; was=None; dead=t>BIG-.42
    for o in BODYO+[SAND,DUST,AIR]: o.hide_render=macro or (dead and o in BODYO)
    for q in [o for o,*_ in BED]: q.hide_render=not macro
    for l in REAL+mk: l.hide_render=True; l.data.energy=0
    for fr_,tt in ((0,t-dt),(2,t+dt)):
        tt=min(tt,SWAP-1e-4) if macro else max(tt,SWAP); P,A,_,_=view(tt); q=rotq(P,A); q=-q if was is not None and was.dot(q)<0 else q; was=q.copy(); cam.location=P; cam.rotation_quaternion=q; cam.keyframe_insert('location',frame=fr_); cam.keyframe_insert('rotation_quaternion',frame=fr_)
        if macro:
            for o,p,sc,w,a0,k in BED: g_=max(0,tt-1.65-.35*k); m_=.85*g_*g_*(.6+k); o.location=tuple(O+p+np.array([-.25*m_,-m_,.10*m_*k])); o.rotation_axis_angle=(a0+.05*tt+m_/sc*.8,*w); o.keyframe_insert('location',frame=fr_); o.keyframe_insert('rotation_axis_angle',frame=fr_)      # they fall
    linear(cam); [linear(o) for o,*_ in BED] if macro else None; s.render.motion_blur_shutter=.40; P,A,F,d_=view(t); ax=(A-P)/np.linalg.norm(A-P)
    if macro:
        d=max(.02,float(np.dot(F-P,ax))); c.dof.focus_distance=d; c.lens=60; c.dof.aperture_fstop=.080; u=float(ss(-1.5,2.8,t)); on=1-float(ss(1.85,2.58,t)); X=8-15*u; hit=math.exp(-((t-1.0)/.55)**2)
        put(mk[0],O+np.array([X,-2.0+1.6*u,-9.5]),O+np.array([X*.10,0,0]),(430+1000*hit)*on); put(mk[1],O+np.array([X*.35-4.2,5.0,-3.0]),O,(150+110*u)*on); put(mk[2],O+np.array([7.5-3*u,5,6]),O,(16+34*u)*on); s.frame_set(1); return
    p,sz,C,heat,sp,k_=where(t); a_=where(t-dt); b_=where(t+dt); a_,b_=(p if q[5]!=k_ else q[0] for q in (a_,b_)); SAND.hide_render=bool(sz.max()<1e-6); sand(a_,b_,sz,col=np.column_stack([C,np.ones(N)]),heat=heat,rot=rot+spin*(sp*1.3)[:,None])
    air_=float(np.clip((t-SEG[max(k_,0)]['a'])/.2,0,1))*(1-float(ss(.75,1.,np.median(sp)/1.2)))      # how much of it is in the air, which is where the eye is then
    F=F+np.array([0,0,.10*air_]); d=max(.02,float(np.dot(F-P,ax))); c.dof.focus_distance=d; c.lens=46; c.dof.aperture_fstop=c.lens/1000/min(.0050,.0095*d)
    clr=float(ss(TICK,TICK+.35,t)); gone=1-float(ss(LIFT8+.15,BIG-.40,t)); ds=float(ss(4.2,6,t))*gone; DUST.hide_render=ds<=0
    if ds>0: dust(dusty(t-dt),dusty(t+dt),DS*ds,heat=np.full(ND,.012),col=np.column_stack([DC0*(1-clr)+DC*clr,np.ones(ND)]))
    q=MP+MV*(t%20); ov=(1-ss(.62,.85,np.abs(q[:,0])))*(1-ss(1.1,1.4,np.abs(q[:,1]))); air(q-MV*dt,q+MV*dt,MS*(1-ov*.9)*np.clip((np.linalg.norm(q-P,axis=1)-.34)/.30,0,1)*float(ss(3.4,5,t))*(1-float(ss(LOOP-.8,LOOP-.1,t))),col=AC0*(1-clr)+AC1*clr,heat=np.full(NM,.03))
    # ---- the glass
    k=glass(t)
    if k: screen(k.pop('p'),k.pop('gain'),**k)
    else: st.inputs[1].default_value=0
    HT=[h for h in HITS[:5] if t>=h[0]-.02]; h=HT[-1] if HT else HITS[0]; u=max(0,t-h[0]); on=t>=h[0]-.01 and u<1.5; VAL['rr'].default_value=.02+.62*(1-math.exp(-u*1.9)); VAL['rw'].default_value=.0035+.017*u; VAL['rk'].default_value=.42*h[3]*math.exp(-u*4.2)*float(ss(-.01,.04,t-h[0])) if on else 0
    if on and (k is None or k.get('mid') is None or t<TICK+1.5): dist.inputs[1].default_value=(h[1],h[2],0)
    if on and RINGS<t: dist.inputs[1].default_value=(h[1],h[2],0)
    sl=((t-TICK-.3)/2.0)%3.6; sl=min(1,sl); VAL['lx'].default_value=-1.05+2.1*sl; VAL['lw'].default_value=.34; VAL['l0'].default_value=.80; VAL['lm'].default_value=.40*clr; VAL['lk'].default_value=.009*clr*math.sin(math.pi*sl)
    # ---- lamps. White until the tick; then the orange is let in from the right
    boom_=max(math.exp(-(t-a)*3.4) if t>=a else 0 for a in (TICK,N3,N2,N1)); gz=sum(io(t,a,b,c_,d)*e for a,b,c_,d,e in GRZ); fly=sum(io(t,q['a']+.05,q['a']+.30,q['a']+.95,q['a']+1.4)*(1 if q['glow']>.12 else .62) for q in SEG[1:-1]); dk=(.30+.70*clr)*gone
    strip.visible_glossy=bool(d_>1.25); put(strip,(-1.5,.6,.9),(-.3,0,-.05),gone*(26*float(ss(2.9,4.2,t))+(34+110*boom_)*clr)); put(emb,(2.2,.5,-1.6),(.2,0,0),gone*clr*(100+240*boom_)); put(side,(-.95,1.2,.95),(0,.1,.04),gone*(4+7*clr+16*min(1,fly)))
    put(graze,(-1.15,.9,.42),(0,.1,0),gone*gz); put(warm,(1.20,.70,.42),(0,.1,.06),gone*clr*(gz*.55+22*min(1,fly)+16*boom_)); put(low,(.62,-1.25,.75),(0,-.2,.05),gone*clr*(4+16*min(1,fly)+14*boom_))
    for m_,c0_ in zip(BODY,BC): q_=m_.node_tree.nodes['Principled BSDF']; q_.inputs['Base Color'].default_value=(*[v*dk for v in c0_[0]],1); q_.inputs['Specular IOR Level'].default_value=c0_[1]*dk
    GLASS.inputs['Specular IOR Level'].default_value=.38*min(1,dk)
    w=float(ss(BIG-.55,BIG-.02,t))
    if w>0: fin=float(ss(BIG-.02,BIG+.5,t)); lt=float(ss(BIG-.03,BIG+.02,t)); up3=IC-np.array([0,.35,1.9]); [put(l,(0,0,3),(0,0,0),0) for l in REAL]; put(strip,np.array([-1.9+.5*fin,1.7,2.9])+up3,np.array([0,.3,1.6])+up3,lt*(150-93*fin)); put(emb,np.array([1.5-.3*fin,-1.1,2.0])+up3,np.array([0,.3,1.7])+up3,lt*(62+63*fin)); put(fill,np.array([.9,1.3,3.6])+up3,IC,lt*(24-9*fin))
    s.frame_set(1)
if __name__=='__main__':
    print('DONE the same sand on every machine:',alike.same(*[np.nan_to_num(np.asarray(v,dtype=float)) for q in SEG for v in (q['A'],q['t0'],q['d'])]),flush=True)
    for f in ([int(q) for q in os.environ['FRAMES'].split(',')] if os.environ.get('FRAMES') else range(FROM,UPTO,ST)):
        p=f'{OUT}/{f:04d}.exr'
        if os.path.exists(p): continue
        t0=time.time(); t=f/FPS; pose(t-T if t>=LOOP else t,f); s.cycles.seed=f; s.render.filepath=p; bpy.ops.render.render(write_still=True); print('DONE',f,round(time.time()-t0,1),flush=True)
