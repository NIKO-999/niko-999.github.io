"""DRAWN, THEN REAL: Solva's cinematic film by Part 1 of the ad rules. One shot. Grains so close you cannot say what they are; the light leaves them; sand draws a line, and the line is the edge of a phone, and more of it is the words on it;
   a breath of black; and in one hit it is real, and the colour is let in. One set is ticked. It goes back to sand, black again, and on the biggest hit it is the icon. The last frame runs into the first.
   python draw.py W H SPP out first last step"""
import sys,time,os,json,gzip; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[os.path.dirname(HERE),HERE]; from grains import *
from scipy.interpolate import Akima1DInterpolator as Aki
from scipy.ndimage import distance_transform_edt as edt
from mathutils import Matrix, Quaternion
from PIL import Image as PI
SCR=os.environ.get('SCR',HERE+'/scr')
W,H,SPP,OUT,FROM,UPTO,ST=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],*map(int,sys.argv[5:8]); os.makedirs(OUT,exist_ok=True)
s=reset(W,H,SPP); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); sm=lambda u:(lambda u:u*u*u*(u*(u*6-15)+10))(np.clip(u,0,1))
from times import *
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
def PIC(i): return next(q for j in range(max(i,0),-1,-1) for q in (f'{SCR}/{j:04d}.jpg',) if os.path.exists(q))      # a page that stands still is kept once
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
sc=lambda c,k:(lambda n:(L_(c,n.inputs[0]) if hasattr(c,'links') else setattr(n.inputs[0],'default_value',c),L_(k,n.inputs['Scale']),n.outputs[0])[-1])(N_('ShaderNodeVectorMath',operation='SCALE')); add=N_('ShaderNodeVectorMath',operation='ADD'); L_(sc(it.outputs['Color'],st.outputs[0]),add.inputs[0]); L_(sc((1.,.27,.075),rp.outputs[0]),add.inputs[1]); sx2=M_('MULTIPLY',sx.outputs[0],.93); sy2=M_('MULTIPLY',sx.outputs[1],.37); bd=M_('DIVIDE',M_('SUBTRACT',M_('ADD',sx2.outputs[0],sy2.outputs[0]).outputs[0],V_('lx')).outputs[0],V_('lw')); VAL['lw'].default_value=.3; bg=M_('EXPONENT',M_('MULTIPLY',M_('MULTIPLY',bd.outputs[0],bd.outputs[0]).outputs[0],-1.).outputs[0],0)
lift=M_('ADD',M_('MULTIPLY',bg.outputs[0],V_('lm')).outputs[0],V_('l0')); VAL['l0'].default_value=1; add2=N_('ShaderNodeVectorMath',operation='ADD'); L_(sc(add.outputs[0],lift.outputs[0]),add2.inputs[0]); L_(sc((1.,.80,.66),M_('MULTIPLY',bg.outputs[0],V_('lk')).outputs[0]),add2.inputs[1]); L_(add2.outputs[0],B.inputs['Emission Color']); B.inputs['Emission Strength'].default_value=1; scr.data.materials.append(sm_); IMG={}
def screen(i,gain,ang,edge,soft,floor,woke,ft=-9,mid=(0,0)):
    """which picture, how bright, where the shadow across it starts, and how far from the middle it has woken"""
    p=PIC(i)
    if p not in IMG:
        for q in list(IMG): bpy.data.images.remove(IMG.pop(q))
        IMG[p]=bpy.data.images.load(p)
    it.image=IMG[p]; dist.inputs[1].default_value=(*mid,0); a=math.radians(ang); mx.inputs[1].default_value=math.cos(a); my.inputs[1].default_value=math.sin(a); shade.inputs['From Min'].default_value=edge+soft; shade.inputs['From Max'].default_value=edge-soft; shade.inputs['To Min'].default_value=floor; shade.inputs['To Max'].default_value=1; foot.inputs['From Min'].default_value=ft-.10; foot.inputs['From Max'].default_value=ft+.07; wake.inputs['From Min'].default_value=woke-.34; wake.inputs['From Max'].default_value=woke; st.inputs[1].default_value=gain
LASTPIC=len([q for q in os.listdir(SCR) if q.endswith('.jpg')])-1
_V=np.concatenate([np.array([tuple(v.co) for v in o.data.vertices]) for o in bpy.data.objects if o.type=='MESH' and o.name[0]=='p' and o.name[1:].isdigit()]); _f=_V[(_V[:,2]>GZ-.02)&(_V[:,2]<GZ+.02)]; EDGE=(float(np.abs(_f[:,0]).max()),float(np.abs(_f[:,1]).max()),.158); EDGEZ=float(GZ+.002); print('EDGE',EDGE,GZ,_V.min(0),_V.max(0),flush=True)
# ---- the sand
r=np.random.default_rng(12); g4=np.random.default_rng(44); Q_=float(os.environ.get('NQ',1)); N=int(76000*Q_); NL=int(27000*Q_)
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
# ---- 1, what the line is made of, and the words
kd=r.random(N)[:,None]; PALE=np.array([.92,.90,.87])*r.uniform(.42,1.10,(N,1)); PALE[r.random(N)<.10]*=.35; EMB=np.array([1,.34,.10])*(.55+.75*kd)
rot=r.uniform(0,6.28,(N,3)); spin=r.normal(size=(N,3))*2.4; jit=g4.normal(size=(N,3)); hp=g4.uniform(0,6.28,N); hf=g4.uniform(9,21,N); szI=r.uniform(.0019,.0036,N); loose=r.random(N)<.030; ld=r.normal(size=(N,3))*np.array([.10,.09,.05])+np.array([.03,.04,.10])
EX,EY,ER=EDGE                                   # the phone's own edge: half as wide, half as tall, and how round
def _half():
    a=np.linspace(-np.pi/2,0,40); b=np.linspace(0,np.pi/2,40); p=np.concatenate([[[0,-EY]],np.column_stack([EX-ER+ER*np.cos(a),-EY+ER+ER*np.sin(a)]),np.column_stack([EX-ER+ER*np.cos(b),EY-ER+ER*np.sin(b)]),[[0,EY]]]); q=np.concatenate([[0],np.cumsum(np.hypot(*np.diff(p,axis=0).T))]); return p,q/q[-1],q[-1]
PP,PU,PL=_half()
def path(u,side):
    """a place along half the edge, 0 at the foot and 1 at the top, and which way is out"""
    u=np.clip(u,0,1); x=np.interp(u,PU,PP[:,0]); y=np.interp(u,PU,PP[:,1]); e=2e-3; tx=np.interp(np.clip(u+e,0,1),PU,PP[:,0])-np.interp(np.clip(u-e,0,1),PU,PP[:,0]); ty=np.interp(np.clip(u+e,0,1),PU,PP[:,1])-np.interp(np.clip(u-e,0,1),PU,PP[:,1]); q=np.hypot(tx,ty)+1e-9; tx/=q; ty/=q
    return np.column_stack([x*side,y]),np.column_stack([ty*side,-tx]),np.column_stack([tx*side,ty])
_tt=np.linspace(LINE0,LINE1,800); _e=(_tt-LINE0)/(LINE1-LINE0); _hu=.16*_e+.84*_e*_e*(3-2*_e); head=lambda t:np.interp(t,_tt,_hu); passed=lambda u:np.interp(u,_hu,_tt)
LS=np.where(g4.random(NL)<.5,-1.,1.); LU=g4.random(NL); LP,LN_,LT_=path(LU,LS); LAT=g4.normal(size=NL)*.0030; ZE=EDGEZ
LINE=np.column_stack([LP+LN_*LAT[:,None],ZE+.0035*np.exp(-(LAT/.003)**2)*g4.random(NL)]); LTU=passed(LU)+g4.exponential(.030,NL); LSP=np.column_stack([-LT_*(g4.exponential(.035,NL))[:,None]+LN_*(g4.normal(size=NL)*.022)[:,None],np.abs(g4.normal(size=NL))*.022]); szL=g4.uniform(.0016,.0034,NL)*np.where(g4.random(NL)<.05,1.5,1)
# where the words are: the app's own lit letters, before anything is touched. White only, so nothing orange is given away
def lit(i,n,lo,white,y0=0,y1=870,w=None):
    g=np.asarray(PI.open(PIC(i)).convert('RGB').resize((1608,3480))).astype(np.float32); q=g.min(2) if white else g.max(2); q=q.copy(); q[:int(4*y0)]=0; q[int(4*y1):]=0; j=np.flatnonzero(q>lo); p=(q.ravel()[j]/255)**(1.2 if w is None else w); j=g4.choice(j,size=n,p=p/p.sum()); y,x=np.divmod(j,1608); c=g[y,x]/255; c=np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4); y=y+g4.random(n); x=x+g4.random(n); return np.column_stack([x/1608-.5,(.5-y/3480)*2.163,np.full(n,GZ+.0016)]),c
NW=N-NL; TX0,_=lit(0,NW,84,True); TX0[:,2]+=.0016*g4.random(NW); WS=np.where(TX0[:,0]+g4.normal(size=NW)*.10<0,-1.,1.); _yu=np.interp(np.clip(TX0[:,1]+g4.normal(size=NW)*.05,-EY+ER,EY-ER),PP[:,1],PU)
WA=np.column_stack([path(_yu,WS)[0],np.full(NW,ZE+.002)]); w0=passed(_yu)+.10+.32*g4.random(NW); w1=.62+.16*g4.random(NW); WM_=np.column_stack([(WA[:,0]*.55+TX0[:,0]*.45),(WA[:,1]+TX0[:,1])/2+g4.normal(size=NW)*.030,GZ+.035+.045*np.abs(g4.normal(size=NW))]); szW=g4.uniform(.0010,.0019,NW)*np.where(g4.random(NW)<.04,1.5,1); nzW=g4.normal(size=(NW,3))*.012
# ---- 2, the hit: everything lying on it is thrown off
PRE=np.concatenate([LINE,TX0]); _d=np.hypot(PRE[:,0]-.0,PRE[:,1]-.05); KO=np.column_stack([PRE[:,0]/(_d+.05)*.9+jit[:,0]*.35,PRE[:,1]/(_d+.05)*.7+jit[:,1]*.35,.55+.75*g4.random(N)]); KO[:NL,:2]+=LN_*.8; KO*=(.35+1.1*g4.random(N)**2)[:,None]; KL=np.where(g4.random(N)<.26,.45+.85*g4.random(N),.12+.16*g4.random(N)); KL[NL:]*=.62; KC=np.where(g4.random(N)<.45,1.,.25)[:,None]; KO*=np.where(KL>.3,1.25,.7)[:,None]
# ---- 3, back to sand: the app's own light, in its own colours, and then the icon
TX1,TC=lit(LASTPIC,N,58,False,w=.7); _k=np.argsort(np.arctan2(TX1[:,1]-IC[1],TX1[:,0]-IC[0])+g4.normal(size=N)*.9); _q=np.argsort(np.arctan2(QI[:,1]-IC[1],QI[:,0]-IC[0])+g4.normal(size=N)*.9); _m=np.empty(N,int); _m[_k]=_q; QI=QI[_m]; CI=CI[_m]; isM=isM[_m]
TKP=PX(354,308); _d=np.hypot(TX1[:,0]-TKP[0],TX1[:,1]-TKP[1]); b0=BREAK+.32*_d+.16*g4.random(N); MET=BIG-.05; b1=np.maximum(MET-.10*g4.random(N)-b0,.3); BM=np.column_stack([TX1[:,0]*.75+.20*jit[:,0],TX1[:,1]*.45+.02+.20*jit[:,1],GZ+.30+.17*np.abs(jit[:,2])]); nzB=g4.normal(size=(N,3))*.030; r2=g4.random(N)[:,None]; szB=g4.uniform(.0009,.0019,N)
def where(t):
    """where every grain is, how big and what colour; and which part of the film that is, so a grain is never blurred from one into the next"""
    if t<HIT:
        a=t-LTU; k=np.exp(-np.clip(a,0,None)*8.)[:,None]; L=LINE+LSP*k; L[:,2]+=.010*np.sin(np.clip(a,0,.3)/.3*np.pi); sl=szL*ss(-.012,.05,a)*(1+.6*k[:,0]); W_,e=leg(WA,TX0,t,w0,w1,WM_,0,(0,0),nzW); sw=szW*(1+.7*(1-ss(.7,1,e)))*ss(0,.05,t-w0)
        q=np.concatenate([np.exp(-np.clip(a,0,None)*3.2),.55*np.sin(np.pi*np.clip(e,0,1))]); return np.concatenate([L,W_]),np.concatenate([sl,sw]),PALE,.055+.34*q,np.concatenate([np.zeros(NL),e]),1
    if t<BREAK-.05:
        a=t-HIT; k=(1-math.exp(-2.6*a))/2.6; P=PRE+KO*k; P[:,2]=np.maximum(PRE[:,2]+KO[:,2]*k-.85*a*a,PRE[:,2]*0+GZ+.002+0*k); w=float(ss(0,.10,a)); sz=np.concatenate([szL*.72,szW])*(1-ss(.25,1.,a/KL)); return P,sz,PALE*(1-w*KC)+EMB*w*KC,.03+1.25*np.exp(-a*5.5)*np.ones(N),np.full(N,a*1.6),2
    P,e=leg(TX1,QI,t,b0,b1,BM,1.15,(IC[0],IC[1]),nzB); on=ss(-.10,.06,t-b0); kc=ss(.62,.98,e); sz=(szB*(1-kc)+szI*kc)*on; C=(TC*np.where(kd<.42,EMB*1.25,np.array([.95,.84,.72]))*(.55+.8*r2)+.03*EMB)*(1-kc[:,None])+CI*kc[:,None]; x=max(0,t-BIG); P[loose]+=ld[loose]*(x*1.5*(1-.09*x)); hot=float(ss(BIG-.03,BIG+.03,t)); dim=1-float(ss(BREAK+.5,BIG-.30,t))
    if t>BIG+.42: sz=szI*np.where(loose,1.15,0)
    return P,sz,C,(.03+.16*dim)*(1-kc)*(1-hot)*dim+.05*kc*(1-hot)*(.25+.75*dim)+hot*np.where(isM,.10,.55)*(1+1.4*math.exp(-x*5)),e*1.2,3
# the head of each line, running
NC=int(5200*Q_); cg=np.random.default_rng(77); CS=np.where(cg.random(NC)<.5,-1.,1.); CLG=cg.exponential(.030,NC); CLN=cg.normal(size=NC); CZ=np.abs(cg.normal(size=NC)); CZS=cg.uniform(.0014,.0034,NC)
def comet(t):
    h=float(head(t)); lag=CLG*min(1,(t-LINE0)*2.2) if t>LINE0 else CLG*0; u=np.clip(h-lag,0,1); p,n,tg=path(u,CS); sp=.0035+.30*lag; over=max(0,t-LINE1); P=np.column_stack([p+n*(CLN*sp*.55)[:,None],ZE+.003+CZ*sp*.55]); P[:,2]+=over*(.2+.5*CZ)-.5*over*over; P[:,0]+=over*CLN*.35; return P
# sand left lying on the glass, that jumps
gd=np.random.default_rng(6); ND=int(5200*Q_); DP=np.column_stack([gd.uniform(-.485,.485,ND),gd.uniform(-1.05,1.05,ND),np.full(ND,GZ+.0010)]); _n=int(ND*.45); DP[:_n,:2]=TKP+gd.normal(size=(_n,2))*np.array([.17,.13]); DP=DP[(np.abs(DP[:,0])<.485)&(np.hypot(DP[:,0]-TKP[0],DP[:,1]-TKP[1])>.045)]; ND=len(DP); _w=gd.random(ND)[:,None]; DC=np.where(_w<.55,np.array([.92,.84,.74]),np.array([1,.36,.12]))*gd.uniform(.45,1.1,(ND,1)); DS=gd.uniform(.0006,.0014,ND)*np.where(gd.random(ND)<.06,1.8,1); DV=gd.random(ND)**1.6; DA=gd.uniform(0,6.28,ND)
def dusty(t):
    P=DP.copy(); u=t-TICK
    if u>0: d=np.hypot(DP[:,0]-TKP[0],DP[:,1]-TKP[1]); u=np.clip(u-d*.45,0,None); e=1.5*np.exp(-(d/.15)**2)*(.25+DV); T_=.24+.62*np.sqrt(e+1e-6); q=np.clip(u/T_,0,1); P[:,2]+=e*.085*4*q*(1-q); m_=e*.045*(1-(1-q)**2); an=np.arctan2(DP[:,1]-TKP[1],DP[:,0]-TKP[0])+.4*np.sin(DA); P[:,0]+=m_*np.cos(an); P[:,1]+=m_*np.sin(an)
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
s.render.use_motion_blur=True; s.render.motion_blur_shutter=.42
SAND,sand=cloud('sand',PRE,PALE,1); COM,com=cloud('com',np.zeros((NC,3)),np.array([.96,.95,.93])*cg.uniform(.5,1.1,(NC,1)),7); DUST,dust=cloud('dust',DP,DC,5)
# what hangs in the air
g=np.random.default_rng(8); NM=int(620*Q_); MP=np.stack([g.uniform(-1.6,1.6,NM),g.uniform(-1.7,2.1,NM),g.uniform(.10,3.0,NM)],1); MV=np.array([.018,.012,.008])+g.normal(size=(NM,3))*.010; MS=g.uniform(.0009,.0030,NM); AIR,air=cloud('air',MP,np.array([.88,.84,.80])*g.uniform(.3,1,(NM,1)),3); AC0=np.column_stack([np.array([.88,.84,.80])*np.random.default_rng(3).uniform(.3,1,(NM,1)),np.ones(NM)]); AC1=np.column_stack([np.where(g.random(NM)[:,None]<.5,np.array([.9,.80,.70]),np.array([1,.36,.12]))*g.uniform(.4,1,(NM,1)),np.ones(NM)])
BC=[(tuple(m_.node_tree.nodes['Principled BSDF'].inputs['Base Color'].default_value)[:3],m_.node_tree.nodes['Principled BSDF'].inputs['Specular IOR Level'].default_value) for m_ in BODY]
# ---- 0, the close-up: a bed of glassy grains on black glass, a very long way from the phone
O=np.array([400.,0,0]); K=kinds(); gm=np.random.default_rng(int(os.environ.get('BED',5))); G=[shape(3+i,6 if i<3 else 5,21 if i<3 else 17,34. if i<3 else 26.) for i in range(9)]; BED=[]
for q in G: q.data.materials.append(K[0]); q.hide_render=True
def grain(i,kind,p,sc,w,a0): o=bpy.data.objects.new('d',G[i].data); bpy.context.collection.objects.link(o); o.material_slots[0].link='OBJECT'; o.material_slots[0].material=K[kind]; o.scale=[sc]*3; o.rotation_mode='AXIS_ANGLE'; BED.append((o,np.array(p,float),sc,np.array(w)/np.linalg.norm(w),a0,gm.random())); return o
grain(0,0,(0,0,0),1.,(.25,.9,.2),5.0); HEROP=(0.,0.,0.)
for p_,sc,i_,k_ in (((-1.62,-1.10,.55),.62,2,0),((1.42,1.38,-.95),.74,3,0),((-1.50,1.62,-1.9),.80,4,0),((1.55,-1.75,.75),.60,5,0),((.25,-2.35,-.8),.82,6,0),((-.35,2.55,-2.4),.86,7,0),((2.55,-.10,-2.6),.90,8,0),((-2.75,.15,-2.2),.84,1,0),((.95,-.95,2.15),.115,3,0),((-.62,.86,2.0),.075,4,0),((-1.02,-.35,2.3),.055,5,0)): grain(i_,k_,p_,sc,gm.normal(size=3),gm.uniform(0,6))
n_=0
while n_<64:
    z=gm.uniform(-26,-3.4); half=(7-z)*.27; x,y=gm.uniform(-1.3,1.3)*half,gm.uniform(-1.2,1.2)*half*1.78; n_+=1; grain(int(gm.integers(3,9)),int(gm.choice([0,0,0,0,1])),(x,y,z),float(gm.uniform(.35,.95)),gm.normal(size=3),gm.uniform(0,6))
FLOOR=bpy.data.objects.new('none',None); bpy.context.collection.objects.link(FLOOR)
# ---- camera and lamps
c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(cam); s.camera=cam; c.sensor_width=36; c.sensor_fit='HORIZONTAL'; c.lens=46; c.dof.use_dof=True; c.clip_start=.002; c.clip_end=600; cam.rotation_mode='QUATERNION'
E=lin('#ff5a22'); WM=(1,.87,.76); WH=(.93,.96,1.); L0=lambda n,a_,b_,q,vis=False:(lambda o:(setattr(o,'visible_camera',False),setattr(o,'visible_glossy',vis),o)[-1])(area(n,(0,0,3),(0,0,0),a_,b_,0,q))
strip=L0('strip',.12,5,WM,True); emb=L0('emb',.6,5,E,True); fill=L0('fill',2,2,(1,.7,.5)); side=L0('side',.25,1.2,(1,.95,.90)); graze=L0('graze',.9,.10,WH); warm=L0('warm',.9,.12,(1,.40,.16)); hd=[L0('h%d'%i,.05,.05,WH) for i in (0,1)]; low=L0('low',.5,.5,(1,.50,.22))
mk=[L0('m0',.9,14,(1,.93,.86),True),L0('m1',.4,9,WH,True),L0('m2',1.0,5,(1,.95,.90),True)]
BODYO=[o for o in bpy.data.objects if o.name.startswith('p') and o.type=='MESH' and o.name[1:].isdigit()]; REAL=[strip,emb,fill,side,graze,warm,low]+hd
#     when    looks at            how far  up   round
CK=[(2.6,(-.050,-1.105, .00), .30,24, 20),(3.0,(-.010,-1.105, .00), .30,25, 21),(3.35,(.170,-1.100, .00), .31,27, 22),
    (3.70,(.440,-1.020, .00), .42,32, 21),(4.10,(.330,-.720, .00), .90,41, 18),(4.6,(.070,-.260, .00),1.70,52, 15),(5.15,(.000,-.090, .00),2.24,60, 13),
    (6.4,(.000,-.090, .00),2.40,62, 10),(7.0,(.000,-.010, .00),2.25,62,  7),(7.65,(.000, .215, .00),1.50,58,  1),
    (8.2,(.000, .255, .00),1.29,56, -3),(9.0,(.000, .260, .00),1.23,56, -5),(9.6,(.000, .210, .00),1.32,60, -5),(10.6,(0,.05,0),1.40,76,-2),(11.4,(0,.02,0),1.42,88,0)]
KT=[k[0] for k in CK]; CA=Aki(KT,np.array([k[1] for k in CK]),method='makima'); CD=Aki(KT,np.log([k[2] for k in CK]),method='makima'); CE=Aki(KT,np.array([k[3:] for k in CK],float),method='makima')
def view(t):
    if t<SWAP:
        u=(t-OPENS)/(SWAP-OPENS); an=.30-.34*u; d=3.75-.40*u; A=O+np.array([.05-.10*u,.02,0]); return A+d*np.array([math.sin(an),.10-.05*u,math.cos(an)]),A,O+np.array([0,0,.66]),d
    q=min(t,11.3); A=np.array(CA(q))+np.array([0,0,GZ]); d=math.exp(float(CD(q))); el,az=np.radians(CE(q)); P=A+d*np.array([math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el)]); F=A.copy()
    if t>BREAK-.1: k=float(sm((t-BREAK+.1)/(BIG-.05-BREAK+.1))); P=P*(1-k)+(IC+np.array([0,0,1.42]))*k; A=A*(1-k)+IC*k; F=F*(1-k)+IC*k
    if t>BIG-.35: b=float(sm((t-BIG+.35)/3.0)); P=IC+np.array([0,-.15*b,1.42+2.03*b]); A=IC-np.array([0,.15*b,0]); F=IC.copy()
    q=sum(a_*min(1,d*1.2)*math.exp(-((t-h-.02)/.11)**2) for h,a_ in ((HIT,.0075),(TICK,.0020))); return P+q*np.array([math.sin(t*61),math.sin(t*73+2),0]),A,F,d
def rotq(P,A): z=Vector(P-A).normalized(); x=Vector((0,1,0) if P[0]>300 else (0,1,.35)).cross(z).normalized(); y=z.cross(x); return Matrix((x,y,z)).transposed().to_quaternion()
def put(l,p,tgt,e): l.location=tuple(p); aim(l,tuple(tgt)); l.data.energy=float(e); l.hide_render=not e>1e-4
def pose(t,f):
    macro=t<SWAP; dt=1/30; was=None
    for o in BODYO+[SAND,COM,DUST,AIR]: o.hide_render=macro or (o in BODYO and t>BIG-.42)
    for q in [o for o,*_ in BED]+[FLOOR]: q.hide_render=not macro
    for l in REAL+mk: l.hide_render=True; l.data.energy=0
    for fr_,tt in ((0,t-dt),(2,t+dt)):
        tt=min(tt,SWAP-1e-4) if macro else max(tt,SWAP); P,A,_,_=view(tt); q=rotq(P,A); q=-q if was is not None and was.dot(q)<0 else q; was=q.copy(); cam.location=P; cam.rotation_quaternion=q; cam.keyframe_insert('location',frame=fr_); cam.keyframe_insert('rotation_quaternion',frame=fr_)
        if macro:      # the bed is still, and then all of it is drawn one way as the light goes
            for o,p,sc,w,a0,k in BED: g_=max(0,tt-1.75-.35*k); m_=.85*g_*g_*(.6+k); o.location=tuple(O+p+np.array([m_,.35*m_,.10*m_*k])); o.rotation_axis_angle=(a0+.05*tt+m_/sc*.8,*w); o.keyframe_insert('location',frame=fr_); o.keyframe_insert('rotation_axis_angle',frame=fr_)
    linear(cam); [linear(o) for o,*_ in BED] if macro else None; s.render.motion_blur_shutter=.42 if macro or LINE0-.1<t<5.2 else .36; P,A,F,d_=view(t); ax=(A-P)/np.linalg.norm(A-P); F=F+np.array([0,0,.20*float(ss(BREAK+.15,BREAK+.55,t)*(1-ss(BIG-.45,BIG-.1,t)))]); d=max(.02,float(np.dot(F-P,ax))); c.dof.focus_distance=d
    if macro:
        c.lens=60; c.dof.aperture_fstop=.080; u=float(ss(-1.5,2.9,t)); on=1-float(ss(1.95,2.72,t)); X=-8+15*u; hit=math.exp(-((t-1.05)/.55)**2)
        put(mk[0],O+np.array([X,3.0-2.2*u,-9.5]),O+np.array([X*.10,0,0]),(430+1000*hit)*on); put(mk[1],O+np.array([X*.35+4.2,5.0,-3.0]),O,(150+110*u)*on); put(mk[2],O+np.array([-7.5+3*u,5,6]),O,(16+34*u)*on); s.frame_set(1); return
    c.lens=46; read_=float(ss(4.6,5.4,t)*(1-ss(BIG-.5,BIG-.2,t))); c.dof.aperture_fstop=c.lens/1000/min(.0125-.0085*read_,(.026-.018*read_)*d)
    p,sz,C,heat,sp,k_=where(t); a_=where(t-dt); b_=where(t+dt); a_,b_=(p if q[5]!=k_ else q[0] for q in (a_,b_)); SAND.hide_render=bool(sz.max()<1e-6); sand(a_,b_,sz,col=np.column_stack([C,np.ones(N)]),heat=heat*(1-.80*float(ss(6.02,6.38,t))*(t<HIT)),rot=rot+spin*(sp*1.3)[:,None])
    cv=float(ss(LINE0-.05,LINE0+.15,t))*(1-float(ss(LINE1+.05,LINE1+.55,t))); COM.hide_render=cv<=0
    if cv>0: com(comet(t-dt),comet(t+dt),CZS*cv*np.exp(-CLG*9),heat=np.full(NC,.55))
    after=float(ss(HIT-.01,HIT+.05,t)); gone=1-float(ss(BREAK+.35,BIG-.45,t)); DUST.hide_render=not(after>0 and gone>0)
    if after*gone>0: dust(dusty(t-dt),dusty(t+dt),DS*float(ss(HIT+.3,HIT+1.1,t))*gone,heat=np.full(ND,.012))
    q=MP+MV*t; ov=(1-ss(.62,.85,np.abs(q[:,0])))*(1-ss(1.1,1.4,np.abs(q[:,1]))); air(MP+MV*(t-dt),MP+MV*(t+dt),MS*(1-ov*.9)*np.clip((np.linalg.norm(q-P,axis=1)-.34)/.30,0,1)*float(ss(3.4,5,t))*(1-float(ss(LOOP-.5,LOOP,t))),col=AC0*(1-after)+AC1*after,heat=np.full(NM,.03))
    # ---- the glass
    i=int(np.clip(math.floor((t-TICK)*30+1e-6)+1,0,LASTPIC)); h=t-HIT; gain=(1.55+1.9*math.exp(-max(0,h)*7))*float(ss(0,.05,h))*(1-float(ss(BREAK+.02,BREAK+.62,t))) if h>=0 else 0
    screen(i,gain,90,9,.4,1,9 if h>.5 else .25+6*max(0,h),-9,(0,.05)); sl=float(np.clip((t-HIT-.15)/2.75,0,1)); VAL['lx'].default_value=-1.05+2.1*sl; VAL['lw'].default_value=.34; VAL['l0'].default_value=.62; VAL['lm'].default_value=.62; VAL['lk'].default_value=.012*after*gone*math.sin(math.pi*sl); u=t-TICK; VAL['rr'].default_value=.02+.62*(1-math.exp(-max(0,u)*1.9)); VAL['rw'].default_value=.0035+.017*max(0,u); VAL['rk'].default_value=.55*math.exp(-max(0,u)*4.2)*float(ss(-.01,.04,u))
    if u>=0: dist.inputs[1].default_value=(*TKP,0)
    # ---- before: only what the line itself lights, and one cold lamp low across the words
    pre=1-after; br=1-.90*float(ss(6.0,6.36,t)); e=float(ss(LINE0-.05,LINE0+.3,t))*(1-float(ss(LINE1,LINE1+.5,t))); hh,nn,_=path(np.array([float(head(t)),float(head(t))]),np.array([-1.,1.]))
    for l,q,n_ in zip(hd,hh,nn): put(l,(q[0]+n_[0]*.02,q[1]+n_[1]*.02,ZE+.085),(q[0],q[1],ZE),.42*e*pre)
    fl=math.exp(-max(0,h)*3.0)*after; dk=(.55*float(ss(LINE0,LINE0+.4,t))*pre*br+after)*gone
    put(graze,(-1.15,.9,.42),(0,.05,0),pre*br*(7*float(ss(3.2,4.2,t))+25*float(ss(4.4,5.6,t))))
    # ---- after: it is lit, and the light goes across it while it stays where it is
    w=float(ss(BIG-.55,BIG-.02,t)); pw=after*gone
    if w<=0: put(strip,(-1.5,.6,.9),(-.3,0,-.05),pw*(60+240*fl)); put(emb,(2.2,.5,-1.6),(.2,0,0),pw*(100+500*fl)); put(side,(-.95,1.2,.95),(0,.1,.04),pw*(9+26*fl)); put(low,(.62,-1.25,.75),(0,-.2,.05),pw*(5+30*fl)+26*float(ss(BREAK,BREAK+.3,t))*gone); put(warm,(1.25,.7,.55),(0,.1,.25),30*float(ss(BREAK,BREAK+.3,t))*gone)
    for m_,c0_ in zip(BODY,BC): q_=m_.node_tree.nodes['Principled BSDF']; q_.inputs['Base Color'].default_value=(*[v*dk for v in c0_[0]],1); q_.inputs['Specular IOR Level'].default_value=c0_[1]*dk
    B.inputs['Specular IOR Level'].default_value=.38*min(1,dk)
    if w>0: fin=float(ss(BIG-.02,BIG+.5,t)); lt=float(ss(BIG-.03,BIG+.02,t)); up3=IC-np.array([0,.35,1.9]); put(strip,np.array([-1.9+.5*fin,1.7,2.9])+up3,np.array([0,.3,1.6])+up3,lt*(150-93*fin)); put(emb,np.array([1.5-.3*fin,-1.1,2.0])+up3,np.array([0,.3,1.7])+up3,lt*(62+63*fin)); put(fill,np.array([.9,1.3,3.6])+up3,IC,lt*(24-9*fin))
    s.frame_set(1)
if __name__=='__main__':
    for f in ([int(q) for q in os.environ['FRAMES'].split(',')] if os.environ.get('FRAMES') else range(FROM,UPTO,ST)):
        p=f'{OUT}/{f:04d}.exr'
        if os.path.exists(p): continue
        t0=time.time(); t=f/FPS; pose(t-T if t>=LOOP else t,f); s.cycles.seed=f; s.render.filepath=p; bpy.ops.render.render(write_still=True); print('DONE',f,round(time.time()-t0,1),flush=True)
