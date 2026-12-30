"""3, 2, 1: one unbroken shot. Sand so close you cannot tell what it is, and it is a 3. It blows past you and the new look is behind it. 2. 1. Then it is quiet, and the sand is the icon.
   python count.py W H SPP out first last step"""
import sys,time,os,json,gzip; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.dirname(HERE)); from grains import *
from scipy.interpolate import Akima1DInterpolator as Aki, PchipInterpolator as Pch
from scipy.ndimage import distance_transform_edt as edt
from mathutils import Matrix
from PIL import Image as PI
AD=HERE+'/'
W,H,SPP,OUT,F0,F1,ST=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],*map(int,sys.argv[5:8]); os.makedirs(OUT,exist_ok=True)
s=reset(W,H,SPP); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); sm=lambda u:(lambda u:u*u*u*(u*(u*6-15)+10))(np.clip(u,0,1))
# ---- times: when each number is whole, when it goes, and what is behind it
HIT=[3.0,8.5,14.0]; BLOW=[3.95,9.4,14.8]; LOOKS=[('home',4.10,7.15),('set',9.60,12.45),('run',14.95,17.75)]; LIFT=17.55; BIG=21.0
# ---- the phone, lying on its back
def mt(name,col,me,ro,spec=.5):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*lin(col),1); b.inputs['Metallic'].default_value=me or 0; b.inputs['Roughness'].default_value=ro if ro is not None else .5; b.inputs['Specular IOR Level'].default_value=spec; return m
scr=None; PH=[]
for k,m in enumerate(json.load(gzip.open(AD+'phone.json.gz'))):
    if m['tr'] and m['which']!='screen': continue
    V=np.array(m['p'],np.float32).reshape(-1,3); F=np.array(m['i']).reshape(-1,3)
    if m['which']=='screen': V[:,2]+=.0006
    if m['which']=='island': V[:,2]+=.0012
    me=bpy.data.meshes.new('p%d'%k); me.from_pydata(V.tolist(),[],F.tolist()); me.update(); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.normals_split_custom_set_from_vertices(np.array(m['n'],np.float32).reshape(-1,3).tolist())
    o=bpy.data.objects.new('p%d'%k,me); bpy.context.collection.objects.link(o); PH.append(o)
    if m['which']=='screen': scr=o
    else: me.materials.append(mt('m%d'%k,m['col'] or '#000000',m.get('me'),max(.06,m.get('ro') or .2)))
sc_=bpy.data.materials.new('screen'); sc_.use_nodes=True; nt=sc_.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.002,.002,.002,1); b.inputs['Roughness'].default_value=.09; b.inputs['Specular IOR Level'].default_value=.38
tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Location'].default_value=(.5,.5,0); mp.inputs['Scale'].default_value=(1,1/2.163,1); it=nt.nodes.new('ShaderNodeTexImage'); it.interpolation='Cubic'; it.extension='EXTEND'; nt.links.new(tc.outputs['Object'],mp.inputs['Vector']); nt.links.new(mp.outputs[0],it.inputs[0])
sx=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'],sx.inputs[0]); mx,my,ad,st=(nt.nodes.new('ShaderNodeMath') for _ in range(4)); mx.operation=my.operation=st.operation='MULTIPLY'; ad.operation='ADD'
nt.links.new(sx.outputs[0],mx.inputs[0]); nt.links.new(sx.outputs[1],my.inputs[0]); nt.links.new(mx.outputs[0],ad.inputs[0]); nt.links.new(my.outputs[0],ad.inputs[1])
mr=nt.nodes.new('ShaderNodeMapRange'); mr.interpolation_type='SMOOTHERSTEP'; nt.links.new(ad.outputs[0],mr.inputs['Value']); nt.links.new(mr.outputs['Result'],st.inputs[0]); nt.links.new(it.outputs['Color'],b.inputs['Emission Color']); nt.links.new(st.outputs[0],b.inputs['Emission Strength']); scr.data.materials.append(sc_); IMG={}
def screen(clip,i,gain,ang,edge,soft):
    """which picture, how bright, and where the shadow across it starts"""
    p=f'{AD}scr/{clip}-{i:04d}.webp'
    if p not in IMG:
        for q in list(IMG): bpy.data.images.remove(IMG.pop(q))
        IMG[p]=bpy.data.images.load(p)
    it.image=IMG[p]; a=math.radians(ang); mx.inputs[1].default_value=math.cos(a); my.inputs[1].default_value=math.sin(a); mr.inputs['From Min'].default_value=edge+soft; mr.inputs['From Max'].default_value=edge-soft; mr.inputs['To Min'].default_value=0; mr.inputs['To Max'].default_value=1; st.inputs[1].default_value=gain
# ---- the sand: the same grains all the way through
r=np.random.default_rng(33); Q_=float(os.environ.get('NQ',1)); N=int(66000*Q_)
C0=np.array([0,.02,1.15]); CD=[C0,C0,np.array([0,.06,1.15])]; HGT=.70; TH=.115
def digit(n):
    """a solid number cut out of sand: its face, its sides, and a few crumbs"""
    im=np.asarray(PI.open(f'{AD}lay/d{n}.png').getchannel('A')).astype(np.float32)/255>.5; ys,xs=np.where(im); im=np.pad(im[ys.min():ys.max()+1,xs.min():xs.max()+1],6); h,w=im.shape; k=HGT/(h-12); dt=edt(im); edge=(dt>0)&(dt<=1.5); gy,gx=np.gradient(dt); u=r.random(N); Q=np.zeros((N,3)); side=np.zeros(N)
    def pick(mask,n): j=np.flatnonzero(mask); j=j[r.integers(len(j),size=n)]; y,x=np.divmod(j,w); return y,x
    f=u<.40; y,x=pick(im,int(f.sum())); d=dt[y,x]*k; Q[f]=np.stack([(x+r.random(len(x))-w/2)*k,(h/2-y-r.random(len(x)))*k,TH/2-.012*np.clip(1-d/.016,0,1)**2+r.normal(size=len(x))*.0014],1)
    f=(u>=.40)&(u<.90); y,x=pick(edge,int(f.sum())); z=(r.random(len(x))*2-1)*TH/2; ro=.012*np.clip((np.abs(z)-TH/2+.014)/.014,0,1)**2; Q[f]=np.stack([(x+.5-w/2)*k+gx[y,x]*(ro+r.random(len(x))*.002),(h/2-y-.5)*k-gy[y,x]*(ro+r.random(len(x))*.002),z],1); side[f]=1
    f=(u>=.90)&(u<.975); y,x=pick(im,int(f.sum())); Q[f]=np.stack([(x+r.random(len(x))-w/2)*k,(h/2-y-r.random(len(x)))*k,-TH/2+r.normal(size=len(x))*.0014],1)
    f=u>=.975; y,x=pick(edge,int(f.sum())); g=np.abs(r.normal(size=len(x)))*.011+.003; Q[f]=np.stack([(x+.5-w/2)*k-gx[y,x]*g+r.normal(size=len(x))*.004,(h/2-y-.5)*k+gy[y,x]*g+r.normal(size=len(x))*.004,r.normal(size=len(x))*TH*.5],1); side[f]=2
    return Q,side
DG=[digit(n) for n in '321']
Z=.5; IC=np.array([0,.35,1.9])
def icon():
    im=np.asarray(PI.open(HERE+'/../../../ios-wrapper/assets/icons/AppIcon-Ember.png').convert('RGB').resize((600,600),PI.LANCZOS)).astype(np.float32)/255; n=600; yy,xx=np.mgrid[0:n,0:n]; u=(xx+.5)/n-.5; v=.5-(yy+.5)/n; q=np.maximum(np.abs(np.stack([u,v]))-.275,0); tile=np.hypot(*q)<.225; mark=im.min(2)>.55; dt=edt(tile)/n; dm=edt(mark)/n
    hg=-.035*np.clip(1-dt/.05,0,1)**2+.030*np.sqrt(np.clip(dm/.035,0,1)); L=np.where(im<=.04045,im/12.92,((im+.055)/1.055)**2.4); isM=np.zeros(N,bool); isM[r.permutation(N)[:int(N*.27)]]=True; Q=np.zeros((N,3)); C=np.zeros((N,3))
    for mk,jj in ((tile&~mark,~isM),(mark,isM)): c=np.flatnonzero(mk); k=int(jj.sum()); c=c[r.integers(len(c),size=k)]; y,x=np.divmod(c,n); x=x+r.random(k); y=y+r.random(k); xi=np.clip(x.astype(int),0,n-1); yi=np.clip(y.astype(int),0,n-1); Q[jj]=np.stack([(x/n-.5)*Z,(.5-y/n)*Z,hg[yi,xi]*Z+r.normal(size=k)*.0016],1); C[jj]=L[yi,xi]
    w=r.random(N)[:,None]; Ct=np.clip(C*(.62+.9*w)+.004,0,1); sp=r.random(N)<.035; Ct[sp]=np.array([.72,.55,.42])*r.uniform(.5,1.1,(sp.sum(),1)); Cm=np.array([.86,.78,.70])*(.72+.42*w); sp=r.random(N)<.05; Cm[sp]=np.array([1,.30,.09])*.9; return Q+IC,np.where(isM[:,None],Cm,Ct),isM
QI,CI,isM=icon()
# where each number comes from: what was lit on the glass, and streams out of the dark
def lit(clip,i,y0,y1,x0=0,x1=1,lo=60):
    g=np.asarray(PI.open(f'{AD}scr/{clip}-{i:04d}.webp').convert('RGB')).astype(np.float32).max(2); h,w=g.shape; m=np.zeros_like(g,bool); m[int(h*y0):int(h*y1),int(w*x0):int(w*x1)]=True; j=np.flatnonzero((g>lo)&m); j=j[r.integers(len(j),size=N)]; y,x=np.divmod(j,w); return np.stack([(x+r.random(N))/w-.5,(.5-(y+r.random(N))/h)*2.163,np.full(N,.004)],1)
AR=np.array([(-1.7,-1.3,1.0),(1.65,-1.0,1.3),(1.75,1.5,1.15),(-1.7,1.85,1.5),(-.3,-1.95,1.9),(1.0,2.2,2.0)]); BB=np.array([(.35,-.65,2.05),(.55,.75,2.15),(-.45,1.05,1.7),(-.75,.2,2.1),(-.65,-.05,2.3),(.75,.45,2.3)])
SEG=[]      # for 2, 1 and the icon: start, turning point, when it leaves, how long it takes, off the glass or not
for clip,i,box,hit,share in (('home',77,(.10,.86,0,1,150),HIT[1],.52),('set',77,(.16,.74,0,1,120),HIT[2],.52),('run',77,(.27,.64,0,1,70),BIG,.42)):
    off=r.random(N)<share; a=r.integers(6,size=N); S=np.where(off[:,None],lit(clip,i,*box),AR[a]*np.array([1,1,.75 if hit<BIG else 1])+r.normal(size=(N,3))*.055); big=hit==BIG; gl=S[:,0]*.55+.5
    if big: land=np.where(isM,hit-.12-.55*r.random(N)**1.5-.35*np.abs(QI[:,0])/Z*2,hit-.75-1.2*r.random(N)-.2*(.7-np.hypot(QI[:,0],QI[:,1]-IC[1])/Z)); go=np.where(off,LIFT+.6*gl+.5*r.random(N)**1.3,LIFT+.55+a*.13+.6*r.random(N)**1.4); go=np.minimum(go,land-1.6)
    else: land=hit-.04-.80*r.random(N)**1.25; go=np.where(off,hit-2.35+.55*gl+.35*r.random(N),hit-2.0+a*.09+.45*r.random(N)); go=np.minimum(go,land-1.0)
    M=np.where(off[:,None],S*np.array([1.5,1.2,0])+np.array([-.25 if hit!=HIT[2] else .3,.10,.75]),BB[a]*np.array([1,1,.82 if not big else 1]))+r.normal(size=(N,3))*np.where(off,.05,.03)[:,None]; SEG.append((S,M,go,land-go,off))
th=r.uniform(0,6.28,N); rho=np.abs(r.normal(size=N))*.05+.008; ph=r.uniform(0,6.28,(N,3)); spin=r.normal(size=(N,3))*2.2; rot=r.uniform(0,6.28,(N,3)); loose=r.random(N)<.022; ld=r.normal(size=(N,3))*np.array([.10,.09,.12])+np.array([.05,.07,.06]); late=r.random(N); fast=r.uniform(.75,1.35,N); slow=r.random(N)<.05; nz=r.normal(size=(N,3)); szD=r.uniform(.0017,.0034,N)*np.where(r.random(N)<.04,1.5,1); szI=r.uniform(.0019,.0037,N)
kd=r.random(N)[:,None]; PAL=np.where(kd<.88,np.array([.90,.85,.80])*r.uniform(.42,1.08,(N,1)),np.where(kd<.945,np.array([1,.36,.12])*r.uniform(.55,1.05,(N,1)),np.array([.30,.24,.21])*r.uniform(.4,1.,(N,1))))
WIND=[np.array([-1.15,.15,2.5]),np.array([1.2,-.10,2.5]),np.array([-.2,.55,2.6])]
def whole(k,t):
    """number k standing, turning a little"""
    a=[-.34+.40*float(ss(0,4.6,t)),.30-.40*float(ss(7.6,10.,t)),-.30+.42*float(ss(13.1,15.4,t))][k]; Q=DG[k][0]; c_,s_=math.cos(a),math.sin(a); return np.stack([Q[:,0]*c_+Q[:,2]*s_,Q[:,1],-Q[:,0]*s_+Q[:,2]*c_],1)+CD[k]
DEP=[BLOW[k]+.34*np.clip(.5-np.sign(WIND[k][0])*DG[k][0][:,0]/.55,0,1)+.24*late**1.4 for k in range(3)]
def where(t):
    """where every grain is, how far it has got (0 on its way out of nothing, 1 there), and which it belongs to"""
    P=np.zeros((N,3)); e=np.ones(N); of=np.zeros(N,int); gone=np.zeros(N)
    for k in range(4):
        on=np.ones(N,bool) if k==0 else t>=SEG[k-1][2]
        if not on.any(): break
        Q=whole(k,t) if k<3 else QI
        if k==0: p=Q; E_=np.ones(N)
        else:
            S,M,go,dur,off=SEG[k-1]; u=np.clip((t-go)/dur,0,1); E_=sm(u)*.55+.45*(u*u*(3-2*u)); q=E_[:,None]; p=(1-q)**2*S+2*q*(1-q)*M+q*q*Q; env=np.sin(np.pi*q)**1.2; a=th[:,None]+5.2*q; p=p+env*rho[:,None]*np.concatenate([np.cos(a),np.sin(a),.8*np.sin(a*1.3+1)],1)+env*.03*np.sin(ph+np.array([1.1,1.4,.9])*t*1.3+p[:,[1,2,0]]*7)
        x=np.zeros(N)
        if k<3:
            x=np.clip(t-DEP[k],0,None)*np.where(slow,.32,1)*fast; q=x[:,None]; R=Q-CD[k]; p=p+WIND[k]*(.35*q+3.4*q*q)+R*np.array([2.4,2.4,.8])*(q+1.6*q*q)+.16*q*np.sin(ph+R*9+np.array([2.1,1.7,1.3])*t)+nz*(.05*q+.30*q*q)
        else:
            tt=max(0,t-(BIG-1.0)); tt=tt**1.4*1.1 if tt<1.6 else 1.6**1.4*1.1+(tt-1.6)*1.55*(1-.055*(tt-1.6)); p[loose]+=ld[loose]*tt*E_[loose][:,None]
        P[on]=p[on]; e[on]=E_[on]; of[on]=k; gone[on]=x[on]
    return P,e,of,gone
me=bpy.data.meshes.new('sand'); P0=where(0)[0]; me.from_pydata(P0.tolist(),[],[]); so=bpy.data.objects.new('sand',me); bpy.context.collection.objects.link(so)
for nm,ty in (('s','FLOAT'),('k','INT'),('rot','FLOAT_VECTOR'),('col','FLOAT_COLOR'),('heat','FLOAT')): me.attributes.new(nm,ty,'POINT')
me.attributes['k'].data.foreach_set('value',r.integers(6,size=N).astype(np.int32))
def linear(id_):
    act=id_.animation_data.action
    for f in (act.fcurves if hasattr(act,'fcurves') else act.layers[0].strips[0].channelbags[0].fcurves):
        for p in f.keyframe_points: p.interpolation='LINEAR'
so.shape_key_add(name='a'); kb=so.shape_key_add(name='b'); ka,kb=so.data.shape_keys.key_blocks; kb.value=0; kb.keyframe_insert('value',frame=0); kb.value=1; kb.keyframe_insert('value',frame=2); linear(so.data.shape_keys)
col=bpy.data.collections.new('gr'); m=bpy.data.materials.new('sandy'); m.use_nodes=True; mt_=m.node_tree; b=mt_.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.42; b.inputs['Specular IOR Level'].default_value=.55
a=mt_.nodes.new('ShaderNodeAttribute'); a.attribute_type='INSTANCER'; a.attribute_name='col'; mt_.links.new(a.outputs['Color'],b.inputs['Base Color']); h=mt_.nodes.new('ShaderNodeAttribute'); h.attribute_type='INSTANCER'; h.attribute_name='heat'; mt_.links.new(a.outputs['Color'],b.inputs['Emission Color']); mt_.links.new(h.outputs['Fac'],b.inputs['Emission Strength'])
for i in range(6): q=shape(60+i,3); [bpy.context.scene.collection.objects.unlink(q) if q.name in bpy.context.scene.collection.objects else None]; q.data.materials.append(m); col.objects.link(q)
ng=bpy.data.node_groups.new('g','GeometryNodeTree'); ng.interface.new_socket('Geometry',in_out='INPUT',socket_type='NodeSocketGeometry'); ng.interface.new_socket('Geometry',in_out='OUTPUT',socket_type='NodeSocketGeometry'); A_=ng.nodes.new; gi,go_,ip,ci=A_('NodeGroupInput'),A_('NodeGroupOutput'),A_('GeometryNodeInstanceOnPoints'),A_('GeometryNodeCollectionInfo')
ci.inputs['Collection'].default_value=col; ci.inputs['Separate Children'].default_value=True; ci.inputs['Reset Children'].default_value=True; ip.inputs['Pick Instance'].default_value=True; K_=ng.links.new
def at(nm,ty): q=A_('GeometryNodeInputNamedAttribute'); q.data_type=ty; q.inputs['Name'].default_value=nm; return next(z for z in q.outputs if z.enabled and z.name=='Attribute')
K_(gi.outputs[0],ip.inputs['Points']); K_(ci.outputs[0],ip.inputs['Instance']); K_(at('k','INT'),ip.inputs['Instance Index']); K_(at('rot','FLOAT_VECTOR'),ip.inputs['Rotation']); K_(at('s','FLOAT'),ip.inputs['Scale']); K_(ip.outputs[0],go_.inputs[0]); mo=so.modifiers.new('g','NODES'); mo.node_group=ng
# what hangs in the air the whole time
q=np.random.default_rng(5); NM=int(900*Q_); MP=np.stack([q.uniform(-1.6,1.6,NM),q.uniform(-1.7,2.1,NM),q.uniform(.12,3.4,NM)],1); MV=np.array([.030,.020,.012])+q.normal(size=(NM,3))*.022; MS=q.uniform(.0010,.0036,NM)*np.where(q.random(NM)<.07,1.7,1)
mm=bpy.data.meshes.new('air'); mm.from_pydata(MP.tolist(),[],[]); ao=bpy.data.objects.new('air',mm); bpy.context.collection.objects.link(ao)
for nm,ty in (('s','FLOAT'),('k','INT'),('rot','FLOAT_VECTOR'),('col','FLOAT_COLOR'),('heat','FLOAT')): mm.attributes.new(nm,ty,'POINT')
mm.attributes['k'].data.foreach_set('value',q.integers(6,size=NM).astype(np.int32)); mm.attributes['rot'].data.foreach_set('vector',q.uniform(0,6.28,NM*3).astype(np.float32)); w=q.random(NM)[:,None]; mm.attributes['col'].data.foreach_set('color',np.column_stack([np.where(w<.5,np.array([.88,.80,.72]),np.array([1,.36,.12]))*q.uniform(.4,1,(NM,1)),np.ones(NM)]).astype(np.float32).ravel()); mm.attributes['heat'].data.foreach_set('value',np.full(NM,.05,np.float32)); q2=ao.modifiers.new('g','NODES'); q2.node_group=ng
s.render.use_motion_blur=True; s.render.motion_blur_shutter=.5
# ---- camera and lamps
c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(cam); s.camera=cam; c.sensor_width=36; c.sensor_fit='HORIZONTAL'; c.lens=46; c.dof.use_dof=True; c.clip_start=.002; cam.rotation_mode='QUATERNION'
E=lin('#ff5a22'); WM=(1,.86,.74); strip=area('strip',(0,0,3),(0,0,0),.12,5,0,WM); emb=area('emb',(0,0,-3),(0,0,0),.6,5,0,E); fill=area('fill',(0,0,4),(0,0,0),2,2,0,(1,.7,.5))
key=area('key',(-1.3,.9,1.75),(0,0,1.15),.16,.9,0,(1,.90,.82),spread=math.radians(70)); rim=area('rim',(1.2,-.3,.75),(0,0,1.15),.30,1.1,0,E,spread=math.radians(80)); low=area('low',(.2,-1.2,1.5),(0,0,1.15),.8,.2,0,E,spread=math.radians(80))
for l_ in (strip,emb,fill,key,rim,low): l_.visible_camera=False; l_.visible_glossy=False
#     when     the camera             what it looks at      what is sharp
CK=[(-.6,(-.150,-.215,1.345),(-.075,-.165,1.20),(-.085,-.170,1.21)),
    ( 0.0,(-.105,-.200,1.350),(-.030,-.150,1.20),(-.040,-.155,1.21)),
    ( 1.1,( .060,-.080,1.390),( .085,-.020,1.20),( .080,-.030,1.21)),
    ( 2.05,( .210,-.040,1.780),( .040, .010,1.16),( .050, .010,1.20)),
    ( 3.0,( .300,-.140,2.520),( .000, .020,1.15),( .000, .020,1.20)),
    ( 3.95,( .215,-.085,2.400),( .000, .020,1.15),( .000, .020,1.20)),
    ( 4.75,(-.260,-.260,2.420),( .000, .020, .45),( .000, .100, .40)),
    ( 5.75,(-.980,-.700,1.980),( .010, .010, .00),( .000, .120, .00)),
    ( 7.1,(-.700,-.520,2.060),( .000, .030, .03),( .000, .160, .00)),
    ( 8.5,(-.270,-.110,2.500),( .000, .020,1.15),( .000, .020,1.20)),
    ( 9.4,(-.185,-.060,2.380),( .000, .020,1.15),( .000, .020,1.20)),
    (10.45,(-.470,-.390,1.300),(-.070, .200, .05),( .060, .310, .00)),
    (11.3,(-.440,-.390,1.170),(-.085, .230, .00),( .080, .330, .00)),
    (12.3,(-.330,-.330,1.130),(-.070, .240, .00),( .090, .330, .00)),
    (14.0,( .260,-.030,2.500),( .000, .060,1.15),( .000, .060,1.20)),
    (14.8,( .180, .010,2.380),( .000, .060,1.15),( .000, .060,1.20)),
    (15.85,( .360,-.330,1.330),( .000, .085, .05),( .000, .100, .00)),
    (16.7,( .330,-.300,1.180),( .000, .100, .00),( .000, .100, .00)),
    (17.7,( .220,-.200,1.160),( .000, .120, .02),( .000, .110, .00)),
    (19.3,( .060, .120,2.350),( .000, .280,1.10),( .000, .260,1.10)),
    (21.0,( .000, .350,3.320),tuple(IC),tuple(IC)),(28.,( .000, .350,3.320),tuple(IC),tuple(IC))]
KT=[k[0] for k in CK]; CP,CA,CF=(Aki(KT,np.array([k[i] for k in CK]),method='makima') for i in (1,2,3))
def view(t):
    P,A,F=CP(t),CA(t),CF(t)
    if t>LIFT: k=float(sm((t-LIFT-.2)/3.1)); P=P*(1-k)+np.array([0,.35,3.32])*k; A=A*(1-k)+IC*k; F=F*(1-k)+IC*k
    if t>BIG-.35: b=float(sm((t-BIG+.35)/3.4)); P=np.array([0,.35-.15*b,3.32+2.03*b]); A=IC-np.array([0,.15*b,0]); F=IC.copy()
    q=sum(.0016*(1 if h<BIG else 0)*math.exp(-((t-h-.02)/.14)**2) for h in HIT); return P+q*np.array([math.sin(t*61),math.sin(t*73+2),0]),A,F
def rotq(P,A): z=Vector(P-A).normalized(); x=Vector((0,1,0)).cross(z).normalized(); y=z.cross(x); return Matrix((x,y,z)).transposed().to_quaternion()
def pose(t,f):
    dt=1/30; was=None
    for fr_,tt in ((0,t-dt),(2,t+dt)):
        P,A,_=view(tt); q=rotq(P,A); q=-q if was is not None and was.dot(q)<0 else q; was=q.copy(); cam.location=P; cam.rotation_quaternion=q; cam.keyframe_insert('location',frame=fr_); cam.keyframe_insert('rotation_quaternion',frame=fr_)
    linear(cam); P,A,F=view(t); ax=(A-P)/np.linalg.norm(A-P); d=max(.05,float(np.dot(F-P,ax))); c.dof.focus_distance=d; c.dof.aperture_fstop=c.lens/1000/min(.0135,.032*d)
    p,e,of,x=where(t); a_=where(t-dt); b_=where(t+dt); same=(a_[2]==b_[2]); ka.data.foreach_set('co',np.where(same[:,None],a_[0],p).astype(np.float32).ravel()); kb.data.foreach_set('co',np.where(same[:,None],b_[0],p).astype(np.float32).ravel())
    dc=np.linalg.norm(p-P,axis=1); off=np.zeros(N,bool)
    for k in (1,2,3): off|=(of==k)&SEG[k-1][4]
    sz=np.where(of==3,szI,szD)*np.where((of>0)&(e<1),np.where(off,np.clip(e/.03,0,1),np.clip(e/.13,0,1)**1.5),1); fly=(x>0)|((of>0)&(e<.999)); sz=sz*np.where(fly,np.clip((dc-.16)/.34,0,1),1)*np.clip((2.4-x)/.9,0,1)
    nx=np.full(N,99.)
    for k in range(3): nx=np.where(of==k,SEG[k][2],nx)
    sz=sz*np.where(x>0,np.clip((nx-t)/.35,0,1),1)
    if t>BIG+.42: sz=szI*np.where(loose,1.15,0)
    me.attributes['s'].data.foreach_set('value',sz.astype(np.float32)); me.attributes['rot'].data.foreach_set('vector',(rot+spin*(np.where(x>0,x*2.2,0)+np.where((of>0),e*2.5,0))[:,None]).astype(np.float32).ravel())
    k2=np.where(of==3,np.clip((e-.55)/.45,0,1)**2.2,0)[:,None]; C=PAL*(1-k2)+CI*k2; me.attributes['col'].data.foreach_set('color',np.column_stack([C,np.ones(N)]).astype(np.float32).ravel())
    hot=float(ss(BIG-.9,BIG,t)); pulse=sum(math.exp(-max(0,t-h)*2.6)*float(ss(h-.08,h+.03,t)) for h in HIT); base=np.where(of<3,.004+.03*pulse+.02*np.clip(x*2,0,1),.07+.30*np.clip(1-e*5,0,1)); base=np.where((of>0)&(of<3)&(e<.999),.06+.22*np.clip(1-e*4,0,1),base); heat=np.where(of==3,np.where(isM,.10,.55)*hot*(e>.999)+base*(1-hot),base)
    me.attributes['heat'].data.foreach_set('value',heat.astype(np.float32)); me.update_tag(); so.update_tag(); mp_=MP+MV*t; mm.vertices.foreach_set('co',mp_.astype(np.float32).ravel()); mm.attributes['s'].data.foreach_set('value',(MS*np.clip((np.linalg.norm(mp_-P,axis=1)-.10)/.25,0,1)*float(ss(1.2,2.8,t))).astype(np.float32)); mm.update(); mm.update_tag(); ao.update_tag()
    # what is on the glass
    dig=0.; show=0.
    for k,(clip,a,z) in enumerate(LOOKS):
        if a-.1<=t<=z+.75:
            u=t-a; show=float(ss(0,.60,u))*(1-float(ss(z-.42,z+.35,t))); i=int(np.clip(math.floor((t-a-(.45 if clip!='run' else .30))*30+1e-6),0,77)); ang,e0,e1,so_=((75,-1.2,2.0,.75),(-80,-1.15,.95,.45),(100,-1.3,1.2,.5))[k]; screen(clip,i,(1.40,1.55,1.50)[k]*show,ang,e0+(e1-e0)*float(ss(.05,1.35,u)),so_)
    if show==0: st.inputs[1].default_value=0
    for o in PH: o.hide_render=show<=0 and not any(a-.05<=t<=z+1.0 for _,a,z in LOOKS)
    # lamps: the ones on a number, the ones on the phone, the icon's
    for k,h in enumerate(HIT): dig=max(dig,float(ss(h-(1.9 if k else 9),h-(.5 if k else 8),t))*(1-float(ss(BLOW[k]+.5,BLOW[k]+1.10,t)))) if t<BLOW[k]+1.1 else dig
    sw=float(ss(0,2.6,t)) if t<4 else 1; first=t<HIT[0]+.2; side=(1,-1,1)[0 if t<6 else 1 if t<11.5 else 2]; cz=CD[2 if t>11.5 else 0]
    key.location=(side*(-1.5+(.55*sw-.55 if first else 0)),.35+.75*sw,1.74+.12*pulse); aim(key,tuple(cz)); key.data.energy=dig*(20+17*pulse)*(float(ss(.15,1.5,t)) if t<4 else 1); rim.location=(side*1.15,-.25,.80); aim(rim,tuple(cz)); bl=1-.85*max(float(ss(b_-.05,b_+.35,t))*(t<b_+1.3) for b_ in BLOW); rim.data.energy=dig*bl*(9+12*pulse)*(float(ss(.6,2.8,t)) if t<4 else 1); low.location=(side*.25,-1.1,1.75); aim(low,tuple(cz)); low.data.energy=dig*(.35+.8*pulse)*(float(ss(.0,1.4,t)) if t<4 else 1)
    q=1 if t<9 else -1 if t<14.5 else 1; i_=0 if t<9 else 1 if t<14.5 else 2; u_=float(ss(4.1,7.4,t)); strip.location=((-2.6+1.5*u_,1.3-1.2*u_,.9),(-1.6+2.2*float(ss(9.6,12.5,t)),1.6,.9),(1.7-2.2*float(ss(14.95,17.7,t)),1.7,.9))[i_]; aim(strip,((-.3,0,-.05),(0,.3,0),(0,.3,0))[i_]); emb.location=((2.2,.9-.9*u_,-1.6),(1.8,1.2,1.1),(-1.8,.8,1.1))[i_]; aim(emb,((.2,0,0),(.2,.3,.3),(-.2,.2,.2))[i_]); strip.visible_glossy=emb.visible_glossy=i_==0 and show>0 and t<8; strip.data.energy=show*(110,5,6)[i_]; emb.data.energy=show*(210,26,26)[i_]; fill.data.energy=0
    w=float(ss(LIFT+.3,LIFT+2.0,t)); fin=float(ss(BIG-2.2,BIG+.2,t))
    if w>0: strip.location=(-1.9+.5*fin,1.7,2.9); aim(strip,(0,.3,1.6)); strip.data.energy=w*(95-38*fin); emb.location=(1.5-.3*fin,-1.1,1.0+.9*fin); aim(emb,(0,.3,1.7)); emb.data.energy=w*(210-85*fin); fill.location=(.9,1.3,3.6); aim(fill,tuple(IC)); fill.data.energy=w*(16-fin)
    s.frame_set(1)
if __name__=='__main__':
    for f in ([int(q) for q in os.environ['FRAMES'].split(',')] if os.environ.get('FRAMES') else range(F0,F1,ST)):
        p=f'{OUT}/{f:04d}.exr'
        if os.path.exists(p): continue
        t0=time.time(); t=f/30; app=any(a<=t<=z+.3 for _,a,z in LOOKS); s.render.resolution_percentage=100 if app or t<4.4 or 8.0<t<9.8 or 13.5<t<15.1 else int(os.environ.get('LOOSE',100)); pose(t,f); s.cycles.seed=f; s.render.filepath=p; bpy.ops.render.render(write_still=True); print('DONE',f,round(time.time()-t0,1),flush=True)
