"""THE RACE: one unbroken shot. A grain of sand on black glass, a stream of blue goes past it, it chases, it gets by, and from above it was your ring all along. Then the sand is the icon.
   python race.py W H SPP out first last step"""
import sys,time,os,json,gzip; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.dirname(HERE)); from grains import *
from scipy.interpolate import PchipInterpolator as Pch, CubicSpline as Cub
from mathutils import Quaternion, Matrix
AD=HERE+'/'
W,H,SPP,OUT,F0,F1,ST=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],*map(int,sys.argv[5:8]); os.makedirs(OUT,exist_ok=True)
s=reset(W,H,SPP); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); sm=lambda u:(lambda u:u*u*u*(u*(u*6-15)+10))(np.clip(u,0,1)); fr=lambda v:v-np.floor(v)
# ---- times
PASS=12.0; OFF=12.45; UI=14.35; LIFT=16.75; HITT=21.2
# ---- the phone, lying on its back
def mt(name,col,me,ro,spec=.5):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*lin(col),1); b.inputs['Metallic'].default_value=me or 0; b.inputs['Roughness'].default_value=ro if ro is not None else .5; b.inputs['Specular IOR Level'].default_value=spec; return m
scr=None
for k,m in enumerate(json.load(gzip.open(AD+'phone.json.gz'))):
    if m['tr'] and m['which']!='screen': continue
    V=np.array(m['p'],np.float32).reshape(-1,3); F=np.array(m['i']).reshape(-1,3)
    if m['which']=='screen': V[:,2]+=.0006
    if m['which']=='island': V[:,2]+=.0012
    me=bpy.data.meshes.new('p%d'%k); me.from_pydata(V.tolist(),[],F.tolist()); me.update(); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.normals_split_custom_set_from_vertices(np.array(m['n'],np.float32).reshape(-1,3).tolist())
    o=bpy.data.objects.new('p%d'%k,me); bpy.context.collection.objects.link(o)
    if m['which']=='screen': scr=o; GZ=float(V[:,2].max())
    else: me.materials.append(mt('m%d'%k,m['col'] or '#000000',m.get('me'),max(.06,m.get('ro') or .2)))
RC=np.array([116/402-.5,(.5-249/874)*2.163]); RR=np.array([69.35,56.25,43.15,30.05,16.95])*1.2/402; HW=5.25*1.2/402
sm_=bpy.data.materials.new('screen'); sm_.use_nodes=True; nt=sm_.node_tree; B=nt.nodes['Principled BSDF']; B.inputs['Base Color'].default_value=(.002,.002,.002,1); B.inputs['Roughness'].default_value=.10; B.inputs['Specular IOR Level'].default_value=.42
N_=lambda ty,**k:(lambda n:([setattr(n,a,v) for a,v in k.items()],n)[1])(nt.nodes.new(ty)); L_=nt.links.new; VAL={}
def M_(op,a,b): n=N_('ShaderNodeMath',operation=op); [L_(q,n.inputs[i]) if hasattr(q,'links') else setattr(n.inputs[i],'default_value',q) for i,q in enumerate((a,b))]; return n.outputs[0]
def V_(nm,v=0): n=N_('ShaderNodeValue'); n.outputs[0].default_value=v; VAL[nm]=n.outputs[0]; return n.outputs[0]
tc=N_('ShaderNodeTexCoord'); mp=N_('ShaderNodeMapping'); mp.inputs['Location'].default_value=(.5,.5,0); mp.inputs['Scale'].default_value=(1,1/2.163,1); L_(tc.outputs['Object'],mp.inputs['Vector'])
def im_(): n=N_('ShaderNodeTexImage',interpolation='Cubic',extension='EXTEND'); L_(mp.outputs[0],n.inputs[0]); return n
it=im_(); la=im_(); la.image=bpy.data.images.load(AD+'lane.png'); sx=N_('ShaderNodeSeparateXYZ'); L_(tc.outputs['Object'],sx.inputs[0])
dist=N_('ShaderNodeVectorMath',operation='DISTANCE'); cb=N_('ShaderNodeCombineXYZ'); L_(sx.outputs[0],cb.inputs[0]); L_(sx.outputs[1],cb.inputs[1]); L_(cb.outputs[0],dist.inputs[0]); dist.inputs[1].default_value=(*RC,0)
def ramp(x,a,b): n=N_('ShaderNodeMapRange',interpolation_type='SMOOTHERSTEP'); L_(x,n.inputs['Value']); n.inputs['From Min'].default_value=a; n.inputs['From Max'].default_value=b; return n
out=ramp(dist.outputs['Value'],.222,.262).outputs['Result']; rk=V_('rk'); inn=M_('ADD',out,M_('MULTIPLY',M_('SUBTRACT',1.,out),rk))     # the drawn ring waits until the sand has laid itself down
# the screen wakes outwards from the ring
wake=N_('ShaderNodeMapRange',interpolation_type='SMOOTHERSTEP'); L_(dist.outputs['Value'],wake.inputs['Value']); wake.inputs['To Min'].default_value=1; wake.inputs['To Max'].default_value=0
g=M_('MULTIPLY',M_('MULTIPLY',inn,wake.outputs['Result']),V_('ui')); lk=V_('lane'); mul=lambda c,k:(lambda n:(L_(c,n.inputs[0]),L_(k,n.inputs['Scale']),n.outputs[0])[-1])(N_('ShaderNodeVectorMath',operation='SCALE')); add=N_('ShaderNodeVectorMath',operation='ADD'); L_(mul(it.outputs['Color'],g),add.inputs[0]); L_(mul(la.outputs['Color'],lk),add.inputs[1])
L_(add.outputs[0],B.inputs['Emission Color']); B.inputs['Emission Strength'].default_value=1; scr.data.materials.append(sm_); IMG={}
def screen(i,ui,rkv,w0,lane):
    p=f'{AD}ring/{i:04d}.webp'
    if p not in IMG:
        for q in list(IMG): bpy.data.images.remove(IMG.pop(q))
        IMG[p]=bpy.data.images.load(p)
    it.image=IMG[p]; VAL['ui'].default_value=ui; VAL['rk'].default_value=rkv; VAL['lane'].default_value=lane; wake.inputs['From Min'].default_value=w0-.45; wake.inputs['From Max'].default_value=w0
# ---- where they are, in turns round the ring: You, and Ruby. Everything else about the race follows from these two lines
YOU=Pch([0,2.42,3.1,4.1,5.4,6.8,8.2,9.6,10.5,11.3,12.0,12.7,13.7,14.7,15.5,16.1,40],[0,0,.03,.18,.53,1.00,1.49,1.97,2.215,2.335,2.45,2.69,3.15,3.55,3.75,3.80,3.80])
RUB=Pch([0,1.4,2.30,3.1,4.1,5.4,6.8,8.2,9.6,10.5,11.3,12.0,12.7,13.7,14.7,15.5,16.1,40],[-1.0,-.46,0.0,.34,.66,.95,1.28,1.65,2.035,2.245,2.352,2.432,2.615,3.04,3.47,3.69,3.75,3.75])
def rest(fin,a): return Pch([0,a,a+2.1,40],[3.,3.,3+fin,3+fin])
HEAD=[YOU,RUB,rest(.6,13.2),rest(.5,13.35),rest(1/3,13.5)]; FIN=[.8,.75,.6,.5,1/3]
def lane(g,th):
    if g==0: return RR[1]+(RR[0]-RR[1])*sm((th-2.37)/.25)
    if g==1: return RR[0]+(RR[1]-RR[0])*sm((th-2.40)/.25)
    return np.full_like(np.asarray(th,float),RR[g])
def xy(r,th): a=2*np.pi*th; return RC[0]+r*np.sin(a),RC[1]+r*np.cos(a)
def spot(g,t,ahead=.0):
    """the grain in front: where it is, and which way it is going"""
    th=float(HEAD[g](t))+ahead; r=float(lane(g,th)); x,y=xy(r,th); a=2*math.pi*th; over=(.011*float(np.exp(-((th-2.47)/.055)**2)) if g==0 else 0); return np.array([x,y,GZ+GR+over]),np.array([math.cos(a),-math.sin(a),0]),np.array([math.sin(a),math.cos(a),0])
GR=.0047
# ---- the sand
r=np.random.default_rng(21); Q_=float(os.environ.get('NQ',1)); CN=[int(n*Q_) for n in (34000,31000,9000,6000,3200)]; NX=int(9000*Q_); LN=np.repeat(np.arange(5),CN); NR=len(LN); N=NR+NX
CO=[lin('#ff6a30'),lin('#3f9ff0'),lin('#e92fae'),lin('#2ee052'),lin('#8f48ec')]
u0=r.random(NR); slip=.62+.85*r.random(NR); lat=np.clip(r.normal(size=NR)*.52,-1.35,1.35); lat1=r.uniform(-1,1,NR); zq=r.random(NR); hop=r.random(NR)**6*.0135+.0010*r.random(NR); hf=r.uniform(3,9,NR); hp=r.uniform(0,6.28,NR); wob=r.normal(size=NR)*.0018; wf=r.uniform(4,11,NR)
# how it lies before anything moves: a thin drift round the one grain, more of it further back
rt=-.03+r.normal(size=NR)*.085-.12*r.random(NR)**2; rb=r.normal(size=NR)*.034+.002; lie=r.random(NR)<.11; rgo=2.36+.9*np.abs(rt+.01)/.06*.45+.55*r.random(NR)+.35*np.abs(rb)/.03; far_=np.hypot(rt*2*np.pi*RR[1],rb)<GR*1.5; rb=np.where(far_,rb+np.sign(rb+1e-9)*GR*1.8,rb)
AZ=np.zeros(NR)
def flow(t):
    P=np.zeros((NR,3)); U=np.zeros(NR); vis=np.ones(NR); fin=float(sm((t-13.4)/2.7))
    for g in range(5):
        j=np.flatnonzero(LN==g); h=float(HEAD[g](t)); tr=h if g<2 else h*1.; u=fr(u0[j]+slip[j]*tr*(1 if g<2 else .4)); L=.46*(1-fin)+(h-3.)*fin if g<2 else max(1e-4,h-3.); p=1.55*(1-fin)+1.*fin if g<2 else 1.; off=L*u**p*1.+.0125*(1-fin)*(g<2); th=h-off; f=fin if g<2 else 1.
        hw=HW*((.10+1.02*np.minimum(1,u*2.1)**.8)*(1-f)+.97*f); la_=lat[j]*(1-f)+lat1[j]*f; ro=lane(g,th)+la_*hw+wob[j]*np.sin(wf[j]*th*6.28+hp[j])*(1-f)
        if f>0: cap=np.sqrt(np.clip(1-lat1[j]**2,0,1))*HW/(2*np.pi*RR[g]); th=th+f*cap*(1-2*u)      # round ends, as the app draws them
        x,y=xy(ro,th); run=min(1.,abs(float(HEAD[g](t+.03)-HEAD[g](t-.03)))/.06/.30); bow=np.clip(u/.22,0,1)*(1+.5*np.exp(-((u-.30)/.14)**2)); pile=.10+.90*np.clip(u/.42,0,1)**1.15
        z=GZ+.0010+zq[j]*(.0052*pile*np.clip(1-la_**2,0,1)*(1-f)+.0024*f)+hop[j]*np.abs(np.sin(hf[j]*th*0+hf[j]*tr*5+hp[j]))*bow*run*(1-f)
        if g==0: z=z+.007*np.exp(-((th-2.47)/.05)**2)*(1-f)
        v=np.clip((1-u)/.05,0,1)*(1-f)+f; v=v*(np.clip((th+.52)/.03,0,1) if g==1 else 1)
        if g==0 and t<6:
            x0,y0=xy(RR[1]+rb[j],rt[j]); k=sm((t-rgo[j])/.75); ok=np.clip((th+.004)/.012,0,1); k=k*ok; hz=.012*np.sin(np.pi*np.clip(k,0,1))*zq[j]; x=x0+(x-x0)*k; y=y0+(y-y0)*k; z=(GZ+.0010+.0006*zq[j])*(1-k)+z*k+hz; v=v*k+(1-k)*lie[j]; v=np.where(lie[j],v,v*np.clip((th-.004)/.03,0,1))
        P[j]=np.stack([x,y,z],1); U[j]=u; vis[j]=v
        if g>1 and h<3.002: vis[j]=0
    return P,U,vis
# ---- and what it becomes
from PIL import Image as PI
from scipy.ndimage import distance_transform_edt as edt
Z=.5; IC=np.array([0,.35,1.9])
def icon():
    im=np.asarray(PI.open(HERE+'/../../../ios-wrapper/assets/icons/AppIcon-Ember.png').convert('RGB').resize((600,600),PI.LANCZOS)).astype(np.float32)/255; n=600; yy,xx=np.mgrid[0:n,0:n]; u=(xx+.5)/n-.5; v=.5-(yy+.5)/n; q=np.maximum(np.abs(np.stack([u,v]))-.275,0); tile=np.hypot(*q)<.225; mark=im.min(2)>.55; dt=edt(tile)/n; dm=edt(mark)/n
    hg=-.035*np.clip(1-dt/.05,0,1)**2+.030*np.sqrt(np.clip(dm/.035,0,1)); L=np.where(im<=.04045,im/12.92,((im+.055)/1.055)**2.4); isM=np.zeros(N,bool); isM[r.permutation(N)[:int(N*.27)]]=True; Q=np.zeros((N,3)); C=np.zeros((N,3))
    for mk,jj in ((tile&~mark,~isM),(mark,isM)): c=np.flatnonzero(mk); k=int(jj.sum()); c=c[r.integers(len(c),size=k)]; y,x=np.divmod(c,n); x=x+r.random(k); y=y+r.random(k); xi=np.clip(x.astype(int),0,n-1); yi=np.clip(y.astype(int),0,n-1); Q[jj]=np.stack([(x/n-.5)*Z,(.5-y/n)*Z,hg[yi,xi]*Z+r.normal(size=k)*.0016],1); C[jj]=L[yi,xi]
    w=r.random(N)[:,None]; Ct=np.clip(C*(.62+.9*w)+.004,0,1); sp=r.random(N)<.035; Ct[sp]=np.array([.72,.55,.42])*r.uniform(.5,1.1,(sp.sum(),1)); Cm=np.array([.86,.78,.70])*(.72+.42*w); sp=r.random(N)<.05; Cm[sp]=np.array([1,.30,.09])*.9; return Q+IC,np.where(isM[:,None],Cm,Ct),isM
Q,CI,isM=icon(); S0=np.zeros((N,3)); S0[:NR]=flow(LIFT)[0]; ring=np.arange(N)<NR
st=r.integers(5,size=N); A=np.array([(-1.7,-1.3,1.0),(1.65,-1.0,1.3),(1.75,1.5,1.15),(-1.7,1.85,1.5),(-.3,-1.95,1.9)]); BB=np.array([(.35,-.65,2.25),(.55,.75,2.35),(-.45,1.05,1.7),(-.75,.2,2.3),(-.65,-.05,2.55)]); S0[~ring]=A[st][~ring]+r.normal(size=((~ring).sum(),3))*np.array([.055,.055,.06])
# the ring winds up out of the glass the way it was going, and closes on the icon
ang=np.arctan2(S0[:,0]-RC[0],S0[:,1]-RC[1]); rad=np.hypot(S0[:,0]-RC[0],S0[:,1]-RC[1]); along=fr(ang/(2*np.pi)); MM=BB[st].copy(); w_=ang+2.1; MM[ring]=np.stack([-.10+np.sin(w_)*(rad*1.5+.12),.42+np.cos(w_)*(rad*1.5+.12),np.full(N,1.0)],1)[ring]; MM+=r.normal(size=(N,3))*np.where(ring,.030,.022)[:,None]
ed=np.hypot(Q[:,0]-IC[0],Q[:,1]-IC[1])/Z; land=np.where(isM,HITT-.12-.55*r.random(N)**1.5-.35*np.abs(Q[:,0]-IC[0])/Z*2,HITT-.75-1.2*r.random(N)-.2*(.7-ed)); go=np.where(ring,LIFT+.75*along+.55*r.random(N)**1.3,np.maximum(land-r.uniform(2.2,2.8,N),LIFT+1.0+st*.16+.7*r.random(N)**1.4)); go=np.minimum(go,land-1.7); dur=land-go
loose=r.random(N)<.022; th_=r.uniform(0,6.28,N); rho=np.abs(r.normal(size=N))*np.where(ring,.050,.045)+.008; ph3=r.uniform(0,6.28,(N,3)); spin=r.normal(size=(N,3))*2.2; rot=r.uniform(0,6.28,(N,3)); ld=r.normal(size=(N,3))*np.array([.10,.09,.12])+np.array([.05,.07,.06])
szR=r.uniform(.00042,.00098,N)*np.where(r.random(N)<.05,1.7,1); szI=r.uniform(.0019,.0037,N)
own=np.zeros((N,3)); q_=np.array(CO)[LN]; kd=r.random(NR); own[:NR]=np.where((kd<.50)[:,None],q_*r.uniform(.45,1.1,(NR,1)),np.where((kd<.76)[:,None],np.array([.90,.84,.78])*r.uniform(.45,1.,(NR,1))*.8+q_*.2,q_*.22*r.uniform(.4,1.2,(NR,1))+.012)); full=np.zeros((N,3)); full[:NR]=q_*r.uniform(.7,1.15,(NR,1))
own[NR:]=np.where((r.random(NX)<.45)[:,None],np.array([1,.36,.12])*r.uniform(.6,1.05,(NX,1)),np.array([.88,.76,.65])*r.uniform(.55,1.08,(NX,1)))
ember=np.where((r.random(N)<.45)[:,None],np.array([1,.36,.12])*r.uniform(.6,1.05,(N,1)),np.array([.88,.76,.65])*r.uniform(.55,1.08,(N,1)))
WU=[None]
def where(t):
    e=np.zeros(N)
    if t<=LIFT: P=S0.copy(); P[:NR],WU[0],_=flow(t); return P,e
    u=np.clip((t-go)/dur,0,1); e=(sm(u)*.55+.45*(u*u*(3-2*u))); k=e[:,None]; p=(1-k)**2*S0+2*k*(1-k)*MM+k*k*Q; env=np.sin(np.pi*k)**1.2; a=th_[:,None]+5.2*k; p=p+env*rho[:,None]*np.concatenate([np.cos(a),np.sin(a),.8*np.sin(a*1.3+1)],1)+env*.030*np.sin(ph3+np.array([1.1,1.4,.9])*t*1.3+p[:,[1,2,0]]*7)
    kr=e[ring]; kk=sm((kr-.42)/.58)[:,None]; a=ang[ring]+3.9*kr**1.15; ro=rad[ring]*(1+.75*np.sin(np.pi*np.minimum(1,kr*1.25)))+.045*np.sin(np.pi*kr); wv=rho[ring]*np.sin(np.pi*kr)**1.2*.55; zc=GZ+(IC[2]-GZ)*kr; cx_=RC[0]*(1-sm(kr/.8)); cy_=RC[1]+(IC[1]-RC[1])*sm(kr/.8)
    V=np.stack([cx_+ro*np.sin(a)+wv*np.cos(th_[ring]+5*kr),cy_+ro*np.cos(a)+wv*np.sin(th_[ring]+5*kr),zc+wv*np.sin(ph3[ring,0]+4*kr)+S0[ring,2]-GZ],1); p[ring]=V*(1-kk)+(Q[ring]*kk)
    tt=max(0,t-(HITT-1.0)); tt=tt**1.4*1.1 if tt<1.6 else 1.6**1.4*1.1+(tt-1.6)*1.55*(1-.055*(tt-1.6)); p[loose]+=ld[loose]*tt*e[loose][:,None]; return p,e
me=bpy.data.meshes.new('sand'); me.from_pydata(S0.tolist(),[],[]); so=bpy.data.objects.new('sand',me); bpy.context.collection.objects.link(so)
for nm,ty in (('s','FLOAT'),('k','INT'),('rot','FLOAT_VECTOR'),('col','FLOAT_COLOR'),('heat','FLOAT')): me.attributes.new(nm,ty,'POINT')
me.attributes['k'].data.foreach_set('value',r.integers(6,size=N).astype(np.int32))
def linear(id_):
    act=id_.animation_data.action
    for f in (act.fcurves if hasattr(act,'fcurves') else act.layers[0].strips[0].channelbags[0].fcurves):
        for p in f.keyframe_points: p.interpolation='LINEAR'
so.shape_key_add(name='a'); kb=so.shape_key_add(name='b'); ka,kb=so.data.shape_keys.key_blocks; kb.value=0; kb.keyframe_insert('value',frame=0); kb.value=1; kb.keyframe_insert('value',frame=2); linear(so.data.shape_keys)
col=bpy.data.collections.new('gr'); m=bpy.data.materials.new('sandy'); m.use_nodes=True; mt_=m.node_tree; b=mt_.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.42; b.inputs['Specular IOR Level'].default_value=.55
a=mt_.nodes.new('ShaderNodeAttribute'); a.attribute_type='INSTANCER'; a.attribute_name='col'; mt_.links.new(a.outputs['Color'],b.inputs['Base Color']); h=mt_.nodes.new('ShaderNodeAttribute'); h.attribute_type='INSTANCER'; h.attribute_name='heat'; mt_.links.new(a.outputs['Color'],b.inputs['Emission Color']); mt_.links.new(h.outputs['Fac'],b.inputs['Emission Strength'])
for i in range(6): q=shape(60+i,2); [bpy.context.scene.collection.objects.unlink(q) if q.name in bpy.context.scene.collection.objects else None]; q.data.materials.append(m); col.objects.link(q); q.data.polygons.foreach_set('use_smooth',[False]*len(q.data.polygons))
ng=bpy.data.node_groups.new('g','GeometryNodeTree'); ng.interface.new_socket('Geometry',in_out='INPUT',socket_type='NodeSocketGeometry'); ng.interface.new_socket('Geometry',in_out='OUTPUT',socket_type='NodeSocketGeometry'); A_=ng.nodes.new; gi,go_,ip,ci=A_('NodeGroupInput'),A_('NodeGroupOutput'),A_('GeometryNodeInstanceOnPoints'),A_('GeometryNodeCollectionInfo')
ci.inputs['Collection'].default_value=col; ci.inputs['Separate Children'].default_value=True; ci.inputs['Reset Children'].default_value=True; ip.inputs['Pick Instance'].default_value=True; K_=ng.links.new
def at(nm,ty): q=A_('GeometryNodeInputNamedAttribute'); q.data_type=ty; q.inputs['Name'].default_value=nm; return next(z for z in q.outputs if z.enabled and z.name=='Attribute')
K_(gi.outputs[0],ip.inputs['Points']); K_(ci.outputs[0],ip.inputs['Instance']); K_(at('k','INT'),ip.inputs['Instance Index']); K_(at('rot','FLOAT_VECTOR'),ip.inputs['Rotation']); K_(at('s','FLOAT'),ip.inputs['Scale']); K_(ip.outputs[0],go_.inputs[0]); mo=so.modifiers.new('g','NODES'); mo.node_group=ng
def still_():
    q=np.random.default_rng(77); n=int(15000*Q_); rr=q.uniform(.085,.30,n); a=q.uniform(0,6.283,n); air=q.random(n)<.20; z=np.where(air,GZ+.004+.13*q.random(n)**1.7,GZ+.0009); P=np.stack([RC[0]+rr*np.sin(a),RC[1]+rr*np.cos(a),z],1); m2=bpy.data.meshes.new('still'); m2.from_pydata(P.tolist(),[],[]); o=bpy.data.objects.new('still',m2); bpy.context.collection.objects.link(o)
    for nm,ty in (('s','FLOAT'),('k','INT'),('rot','FLOAT_VECTOR'),('col','FLOAT_COLOR'),('heat','FLOAT')): m2.attributes.new(nm,ty,'POINT')
    m2.attributes['k'].data.foreach_set('value',q.integers(6,size=n).astype(np.int32)); m2.attributes['rot'].data.foreach_set('vector',q.uniform(0,6.28,n*3).astype(np.float32)); w=q.random(n)[:,None]; C=np.where(w<.45,np.array([.88,.80,.72])*q.uniform(.4,1,(n,1)),np.where(w<.75,np.array([1,.34,.10])*q.uniform(.4,1,(n,1)),np.array([.16,.13,.12]))); m2.attributes['col'].data.foreach_set('color',np.column_stack([C,np.ones(n)]).astype(np.float32).ravel()); m2.attributes['heat'].data.foreach_set('value',np.full(n,.02,np.float32))
    return m2,o,q.uniform(.0004,.0011,n)*np.where(air,.62,1),P
SM,SO,SZ,SP=still_(); q2=SO.modifiers.new('g','NODES'); q2.node_group=ng
s.render.use_motion_blur=True; s.render.motion_blur_shutter=.5
# the two in front: real grains, with glass in them
KD=[material('you',(1,.62,.36),.90,.13,0,120.,(1,.40,.12)),material('ruby',(.45,.72,1),.90,.13,0,120.,(.26,.60,1))]; HG=[shape(3,5,21,34.),shape(5,5,19,34.)]
for q,k in zip(HG,KD): q.data.materials.append(k); q.scale=[GR]*3; q.rotation_mode='QUATERNION'; e_=k.node_tree.nodes['Principled BSDF']; e_.inputs['Emission Color'].default_value=(*(CO[KD.index(k)]),1)
# ---- camera and lamps
c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(cam); s.camera=cam; c.sensor_width=36; c.sensor_fit='HORIZONTAL'; c.lens=46; c.dof.use_dof=True; c.clip_start=.002; cam.rotation_mode='QUATERNION'
E=lin('#ff5a22'); WM=(1,.86,.74); BL=lin('#4aa6ff')
strip=area('strip',(0,0,3),(0,0,0),.12,5,0,WM); emb=area('emb',(0,0,-3),(0,0,0),.6,5,0,E); fill=area('fill',(0,0,4),(0,0,0),2,2,0,(1,.7,.5)); rim=area('rim',(0,0,1),(0,0,0),.05,.20,0,(1,.90,.80)); sky=area('sky',(0,0,1),(0,0,0),.30,.06,0,(1,.62,.40))
back=area('back',(0,0,1),(0,0,0),.055,.022,0,(1,.80,.62)); amb=area('amb',(0,0,1),(0,0,0),.10,.02,0,E)
for l_ in (strip,emb,fill,sky,rim,back,amb): l_.visible_camera=False; l_.visible_glossy=False
def pt(col): l=bpy.data.lights.new('p','POINT'); l.color=col; l.shadow_soft_size=.004; o=bpy.data.objects.new('p',l); bpy.context.collection.objects.link(o); o.visible_glossy=o.visible_camera=False; return o
LP=[pt((1,.42,.16)),pt((.22,.58,1))]
# beside the one in front: ahead of it, out from the middle, and up. Then what is looked at, the same way
KT=[0,1.2,2.35,3.05,4.1,5.4,6.9,8.4,9.6,10.7,11.6,12.4]
KP=np.array([(.040,-.046,.0145),(.035,-.043,.013),(.028,-.043,.012),(-.006,-.050,.018),(-.070,-.034,.030),(-.092,-.010,.042),(-.012,-.064,.030),(.080,-.030,.026),(.046,-.030,.070),(.082,-.012,.034),(.078,.006,.026),(.066,-.004,.032)])
KA=np.array([(0,.001,.0030),(0,.001,.0030),(0,.004,.0030),(.010,.008,.0020),(.040,.008,-.0040),(.045,.012,-.0080),(-.012,.014,.0000),(-.022,.018,-.0010),(-.004,.018,-.0040),(-.002,.018,.0000),(-.004,.014,.0010),(-.012,.000,.0010)])
CP,CA=Cub(KT,KP,bc_type='natural'),Cub(KT,KA,bc_type='natural')
def rel(t,q): p,T,R=spot(0,t); p=np.array([p[0],p[1],GZ]); v=q(t); return p+T*v[0]+R*v[1]+np.array([0,0,1])*v[2]
HOLD=(np.array([.20,-.02,1.62]),np.array([-.015,.205,0]))                                      # the phone, on an angle, with room round it
def view(t):
    up=np.array([0,0,1.])
    if t<=OFF: P,A=rel(t,CP),rel(t,CA)
    else:
        # it lets them go, and rises: the camera keeps the speed it had and bends up
        d=1/60; P0,A0=rel(OFF,CP),rel(OFF,CA); vP=(P0-rel(OFF-d,CP))/d; vA=(A0-rel(OFF-d,CA))/d; x=t-OFF; k=float(sm(x/3.1)); dec=lambda x,h=.55:h*(1-math.exp(-x/h)); Pa=P0+vP*dec(x)+np.array([0,0,.10])*x*x; Aa=A0+vA*dec(x,.45); h=np.array([.02*math.sin(x*.35),0,-.05*float(ss(2.6,4.4,x))]); P=Pa*(1-k)+(HOLD[0]+h)*k; ka=float(sm(x/1.65)); kb_=float(sm((x-1.25)/2.1)); A=Aa*(1-ka)+(np.array([RC[0],RC[1],0])*(1-kb_)+HOLD[1]*kb_)*ka; w=float(sm((x-.25)/1.7)); up=np.array([0,w,1-w]); up/=np.linalg.norm(up)
    if t>LIFT+.15:
        x=t-LIFT; k=float(sm((x-.15)/3.75)); P=P*(1-k)+np.array([0,.35,3.32])*k; ka=float(sm((x-.15)/3.3)); A=A*(1-ka)+IC*ka; b=float(sm((t-HITT+.35)/3.4)); P[2]+=2.03*b; P[1]-=.15*b; A=A.copy(); A[1]-=.15*b
    # a little shake: from the speed, and from what goes past
    v=abs(float(HEAD[0](t+.02)-HEAD[0](t-.02)))/.04; q=(.00022*min(1,v/.35)*(t<13.4)+.0011*math.exp(-((t-2.42)/.16)**2)+.0005*math.exp(-((t-PASS)/.2)**2)); P=P+q*np.array([math.sin(t*47)+.6*math.sin(t*83+1),math.sin(t*53+2)+.6*math.sin(t*91),.7*math.sin(t*61+4)]); return P,A,up
def rotq(P,A,up): z=Vector(P-A).normalized(); x=Vector(up).cross(z).normalized(); y=z.cross(x); return Matrix((x,y,z)).transposed().to_quaternion()
def key2(o,f0,f1):
    was=None
    for fr_,f in ((0,f0),(2,f1)):
        f(o)
        if was is not None and was.dot(o.rotation_quaternion)<0: o.rotation_quaternion=-o.rotation_quaternion      # the same turn said the other way round would spin it right through
        was=o.rotation_quaternion.copy(); o.keyframe_insert('location',frame=fr_); o.keyframe_insert('rotation_quaternion',frame=fr_)
    linear(o)
def pose(t):
    dt=1/30
    def cm(tt):
        P,A,up=view(tt); q=rotq(P,A,up)
        def f(o): o.location=P; o.rotation_quaternion=q
        return f
    q0=rotq(*view(t-dt)); q1=rotq(*view(t+dt)); key2(cam,cm(max(0,t-dt)),cm(t+dt)); P,A,up=view(t); hp0,T,R=spot(0,t); bp0,TB,RB=spot(1,t)
    foc=hp0 if t<OFF else hp0+(HOLD[1]+np.array([-.10,.15,0])-hp0)*float(sm((t-OFF)/1.6)); foc=foc+(IC-foc)*float(sm((t-LIFT-.2)/3.2)); ax=(A-P)/np.linalg.norm(A-P); d=max(.01,float(np.dot(foc-P,ax))); c.dof.focus_distance=d; ap=min(.0125+.012*float(ss(LIFT,HITT,t)),(.034-.018*float(ss(2.6,4.2,t))+.018*float(ss(12.6,14.5,t)))*d); c.dof.aperture_fstop=c.lens/1000/ap
    # the two in front roll as they go
    for g,q in enumerate(HG):
        def f(tt,g=g):
            p,T_,R_=spot(g,max(0,tt)); an=float(HEAD[g](max(0,tt)))*2*math.pi*RR[1]/GR*.42
            def h(o): o.location=p-np.array([0,0,GR*.12]); o.rotation_quaternion=Quaternion(Vector(R_),-an)@Quaternion((.25,.9,.2),.6)
            return h
        key2(q,f(t-dt),f(t+dt)); k=float(1-ss(14.6,15.6,t)); q.scale=[max(1e-5,GR*k)]*3; q.hide_render=k<.01
        KD[g].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'].default_value=(.02+.07*float(ss(2.4,4.2,t)) if g==0 else .10)
        LP[g].location=spot(g,t)[0]+np.array([0,0,.012])-spot(g,t)[1]*.010; LP[g].data.energy=k*(.0012*float(ss(.6,2.0,t))+.0085*float(ss(2.5,4.4,t)) if g==0 else .026*float(ss(1.2,2.0,t)))
    p,e=where(t); WU[0]=None; ka.data.foreach_set('co',where(max(0,t-dt))[0].astype(np.float32).ravel()); ua=WU[0]; WU[0]=None; kb.data.foreach_set('co',where(t+dt)[0].astype(np.float32).ravel()); ub=WU[0]
    U=np.zeros(N); vis=np.zeros(N); f_=flow(min(t,LIFT)); U[:NR],vis[:NR]=f_[1],f_[2]; fin=float(sm((t-13.4)/2.7)); vis[:NR]*=1 if ua is None or ub is None else (np.abs(ub-ua)<.5)      # one going back to the front would be drawn right across the ring
    lay=float(ss(UI+.75,UI+1.6,t))*(1-float(ss(LIFT-.25,LIFT+.05,t)))          # laid flat, the sand hands over to the app's own ring
    fl=np.clip(e/.13,0,1)**1.5; sz=np.where(ring,szR*(1-e)+szI*e,szI)*np.where(ring,vis*(1-lay),fl)
    if t<=LIFT: sz=sz*np.clip((np.linalg.norm(p-P,axis=1)-.013)/.022,0,1)
    if t>LIFT: dc=np.clip((np.linalg.norm(p-P,axis=1)-.28)/.5,0,1); sz=sz*np.where(e<.02,1,dc)
    if t>HITT+.42: sz=szI*np.where(loose,1.15,0)
    me.attributes['s'].data.foreach_set('value',sz.astype(np.float32)); ro=rot+spin*(np.minimum(np.maximum(t,LIFT),go+dur)[:,None]); ro[:NR]+=spin[:NR]*np.array([float(HEAD[g](min(t,LIFT)))*4 for g in range(5)])[LN][:,None]; me.attributes['rot'].data.foreach_set('vector',ro.astype(np.float32).ravel())
    k1=np.clip(e/.30,0,1)[:,None]; k2=np.clip((e-.55)/.45,0,1)[:,None]**2.2; C=(own*(1-fin*.75)+full*fin*.75 if t<LIFT+3 else own)*(1-k1)+ember*k1; C=C*(1-k2)+CI*k2; me.attributes['col'].data.foreach_set('color',np.column_stack([C,np.ones(N)]).astype(np.float32).ravel())
    hot=float(ss(HITT-.9,HITT,t)); still=float(ss(2.3,3.6,t)); gl=np.where(LN==1,.055,.045)+np.where(LN==1,.42,.34)*np.exp(-U[:NR]*26); gl=gl*(still if t<6 else 1)*(np.array([still,1,1,1,1])[LN]); gl=np.concatenate([gl*(1-fin)+(.55+.55*float(ss(12.9,13.5,t))*(1-float(ss(14.4,15.2,t))))*max(fin,float(ss(12.7,13.6,t)))*(1 if t<LIFT+9 else 1),np.full(NX,.1)]); gl=gl*(1-k1[:,0])+(.10+.12*(1-e))*k1[:,0]; heat=np.where(isM,.10,.55)*hot*(e>.999)+gl*(1-hot)
    me.attributes['heat'].data.foreach_set('value',heat.astype(np.float32)); me.update_tag(); so.update_tag(); nr=np.clip((np.linalg.norm(SP-P,axis=1)-.012)/.03,0,1); SM.attributes['s'].data.foreach_set('value',(SZ*nr*(1-float(ss(13.2,14.3,t)))).astype(np.float32)); SM.update_tag(); SO.update_tag(); SO.hide_render=t>14.35
    # what the glass shows
    ui=float(ss(UI,UI+.8,t))*(1-float(ss(LIFT+.35,LIFT+1.35,t))); i=int(np.clip(math.floor((t-UI-.10)*30+1e-6)+9,9,int(os.environ.get('UIN',69)))); screen(i,1.35*ui,lay if t<LIFT else 1-float(ss(LIFT-.25,LIFT+.05,t)),.30+1.9*float(ss(UI,UI+1.15,t)),(.06+.34*float(ss(2.3,4.5,t)))*(1-ui)*(1-float(ss(LIFT,LIFT+1,t))))
    # lamps: two that travel with it, then the ones over the phone, then the icon's
    race=1-float(ss(12.9,14.4,t)); hp0z=np.array([hp0[0],hp0[1],GZ+.004]); on=float(ss(.25,2.1,t)); vd=hp0z-P; vd[2]=0; vd/=np.linalg.norm(vd); sd=np.array([vd[1],-vd[0],0]); xs=.075-.105*float(ss(.1,2.3,t)); D=max(.075,min(.16,float(np.linalg.norm(P-hp0))*.95)); q=(D/.075)**2
    back.location=hp0z+vd*D+sd*xs*D/.075+np.array([0,0,.034*D/.075]); aimz(back,hp0z); back.data.energy=.18*q*on*race; amb.location=hp0z+vd*D*.8-sd*.05*D/.075+np.array([0,0,.016*D/.075]); aimz(amb,hp0z); amb.data.energy=.055*q*on*race
    sky.location=hp0z-vd*.03+sd*.10+np.array([0,0,.20]); aimz(sky,hp0z); sky.data.energy=.016*on*race*float(ss(1.4,3.4,t)); rim.location=hp0z-sd*.16+vd*.05+np.array([0,0,.07]); aimz(rim,hp0z); rim.data.energy=.060*on*race*float(ss(2.4,4,t))
    over=float(ss(12.6,13.8,t)); bye=1-float(ss(LIFT+.5,LIFT+1.6,t)); strip.location=(-1.7,1.6,1.1); aim(strip,(0,.3,0)); emb.location=(1.8,-.4,.8); aim(emb,(0,.2,0)); w=float(ss(LIFT+.4,LIFT+2.2,t)); finx=float(ss(HITT-2.2,HITT+.2,t)); strip.data.energy=34*over*bye; emb.data.energy=40*over*bye; fill.data.energy=0
    if w>0: strip.location=(-1.9+.5*finx,1.7,2.9); aim(strip,(0,.3,1.6)); strip.data.energy=34*over*bye*(1-w)+w*(95-38*finx); emb.location=(1.5-.3*finx,-1.1,1.0+.9*finx); aim(emb,(0,.3,1.7)); emb.data.energy=40*over*bye*(1-w)+w*(210-85*finx); fill.location=(.9,1.3,3.6); aim(fill,tuple(IC)); fill.data.energy=w*(16-finx)
    s.frame_set(1)
def aimz(o,t): z=(Vector(o.location)-Vector(t)).normalized(); x=Vector((0,0,1)).cross(z).normalized(); y=z.cross(x); o.rotation_mode='QUATERNION'; o.rotation_quaternion=Matrix((x,y,z)).transposed().to_quaternion()
if __name__=='__main__':
    for f in range(F0,F1,ST):
        p=f'{OUT}/{f:04d}.exr'
        if os.path.exists(p): continue
        # loose sand in the dark may be a little smaller, the app never
        t0=time.time(); s.render.resolution_percentage=100 if 392<=f<660 else int(os.environ.get('LOOSE',100)); pose(f/30); s.cycles.seed=f; s.render.filepath=p; bpy.ops.render.render(write_still=True); print('DONE',f,round(time.time()-t0,1),flush=True)
