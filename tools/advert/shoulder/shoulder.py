"""OVER HIS SHOULDER: he presses Start, 3, 2, 1, puts the phone down on the bench and is gone; you hear the set and see it in the chalk. His hand comes back and ticks it, and over his shoulder again the rest runs down, until the sand comes off the glass and is the icon.
   Decimetres, y up, he faces +z.   python shoulder.py W H SPP out first last step"""
import sys,time,os,json,gzip; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[os.path.dirname(HERE),HERE]; from grains import *
from pose import *; from grip import place; import hands
from mathutils import Matrix,Quaternion,noise; from scipy.interpolate import Akima1DInterpolator as Aki
SCR=os.environ.get('SCR',HERE+'/scr'); W,H,SPP,OUT,FROM,UPTO,ST=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],*map(int,sys.argv[5:8]); os.makedirs(OUT,exist_ok=True); FPS=30
s=reset(W,H,SPP); s.cycles.use_light_tree=True; s.cycles.sampling_pattern='BLUE_NOISE'; s.cycles.max_bounces=4; s.cycles.transparent_max_bounces=8
ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); sm=lambda u:(lambda u:u*u*u*(u*(u*6-15)+10))(np.clip(u,0,1))
# ---- times, the film's own seconds (screens.js filmed the app by the same ones, music.py plays by them)
PRESS=2.9; COUNT=(3.3,4.35,5.4,6.45); DOWN=8.15; WIPE1=8.95; LAID=9.55; TICK=17.3; WIPE2=19.0; LIFT=23.9; BIG=26.7; END=31.7; LATE=1.3      # LATE: from the bench on, the app was filmed this much later than the film shows it
# ---- him
def mat(n,col,ro=.5,me=0,spec=.5):
    m=bpy.data.materials.new(n); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=ro; b.inputs['Metallic'].default_value=me; b.inputs['Specular IOR Level'].default_value=spec; return m
def mesh(n,V,F_,m,sub=0,uv=None):
    me=bpy.data.meshes.new(n); me.from_pydata(np.asarray(V).tolist(),[],np.asarray(F_).tolist()); me.update(); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); o=bpy.data.objects.new(n,me); bpy.context.collection.objects.link(o); me.materials.append(m)
    if uv is not None: l=me.uv_layers.new(name='u'); l.data.foreach_set('uv',np.asarray(uv,np.float32).ravel())
    if sub: q=o.modifiers.new('s','SUBSURF'); q.levels=0; q.render_levels=sub
    return o
def some(F_,keep): """the part of a mesh that is kept, and where its points were"""; idx,inv=np.unique(F_[keep],return_inverse=True); return idx,inv.reshape(-1,F_.shape[1])
cen=REST[Q].mean(1); up=np.array([0,0,0.]); wt=lambda names:(SW*np.isin(SI,[IX[k+'____head'] for k in names])).sum(1)
SKF=(cen[:,1]>1.5)&~((cen[:,0]>3.2))&~(hands.AF&(hands.down[Q].min(1)>1.26)); sk_i,sk_f=some(Q,SKF); skin_m=mat('skin',(.42,.24,.165),.46); nt=skin_m.node_tree; b=nt.nodes['Principled BSDF']
im=nt.nodes.new('ShaderNodeTexImage'); im.image=bpy.data.images.load(D+'public/data/skins/young_caucasian_male/textures/young_lightskinned_male_diffuse.png'); hs=nt.nodes.new('ShaderNodeHueSaturation'); hs.inputs['Value'].default_value=.80; hs.inputs['Saturation'].default_value=1.05; nt.links.new(im.outputs[0],hs.inputs['Color']); n2=nt.nodes.new('ShaderNodeTexNoise'); n2.inputs['Scale'].default_value=2.6; n2.inputs['Detail'].default_value=5; n2.inputs['Roughness'].default_value=.62; ob_=nt.nodes.new('ShaderNodeTexCoord'); nt.links.new(ob_.outputs['Object'],n2.inputs['Vector']); rp=nt.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position=.36; rp.color_ramp.elements[0].color=(.62,.50,.46,1); rp.color_ramp.elements[1].position=.66; rp.color_ramp.elements[1].color=(1,1,1,1); nt.links.new(n2.outputs[0],rp.inputs[0]); mx=nt.nodes.new('ShaderNodeVectorMath'); mx.operation='MULTIPLY'; nt.links.new(hs.outputs[0],mx.inputs[0]); nt.links.new(rp.outputs[0],mx.inputs[1]); nt.links.new(mx.outputs[0],b.inputs['Base Color'])
b.inputs['Subsurface Weight'].default_value=.12; b.inputs['Subsurface Radius'].default_value=(.10,.035,.018); b.inputs['Subsurface Scale'].default_value=.10
tc=nt.nodes.new('ShaderNodeTexCoord'); ns=nt.nodes.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value=55; ns.inputs['Detail'].default_value=6; bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.20; bp.inputs['Distance'].default_value=.012; nt.links.new(tc.outputs['UV'],ns.inputs['Vector']); ns.inputs['Scale'].default_value=900; nt.links.new(ns.outputs['Fac'],bp.inputs['Height']); nt.links.new(bp.outputs['Normal'],b.inputs['Normal'])
MANO=mesh('man',REST[sk_i],sk_f,skin_m,2,UV[QU[SKF]])
# a plain dark t-shirt: his own shape, let go of the muscles, and a little bigger than him
arm_t=np.clip(((REST-HEAD[IX['upperarm01.R']])@nz(HEAD[IX['lowerarm01.R']]-HEAD[IX['upperarm01.R']])),0,9); arm_l=np.clip(((REST-HEAD[IX['upperarm01.L']])@nz(HEAD[IX['lowerarm01.L']]-HEAD[IX['upperarm01.L']])),0,9); isarm=wt(['upperarm01.R','upperarm02.R','lowerarm01.R','lowerarm02.R','wrist.R'])>.5; isarmL=wt(['upperarm01.L','upperarm02.L','lowerarm01.L','lowerarm02.L','wrist.L'])>.5
neck=np.hypot(REST[:,0]/1.02,(REST[:,2]-.10)/.92); vs=(REST[:,1]>1.2)&(REST[:,1]<7.9-.0*neck)&~((neck<.92)&(REST[:,1]>6.9))&(REST[:,1]<8.0)&~(isarm&(arm_t>1.55))&~(isarmL&(arm_l>1.55))&(np.abs(REST[:,0])<3.6); SHF=vs[Q].all(1); sh_i,sh_f=some(Q,SHF)
def relax(V,F_,n):
    A={}; 
    for f in F_:
        for a,b_ in ((f[0],f[1]),(f[1],f[2]),(f[2],f[3]),(f[3],f[0])): A.setdefault(int(a),set()).add(int(b_)); A.setdefault(int(b_),set()).add(int(a))
    k=np.array([len(A[i]) for i in range(len(V))]); I=np.concatenate([np.full(len(A[i]),i) for i in range(len(V))]); Jn=np.concatenate([list(A[i]) for i in range(len(V))]); V=V.copy()
    for _ in range(n):
        M=np.zeros_like(V); np.add.at(M,I,V[Jn]); V=V*.45+M/k[:,None]*.55
    return V
def normals(V,F_): n=cr(V[F_[:,2]]-V[F_[:,0]],V[F_[:,3]]-V[F_[:,1]]); O=np.zeros_like(V); [np.add.at(O,F_[:,k],n) for k in range(4)]; return O/np.maximum(np.linalg.norm(O,axis=1,keepdims=True),1e-9)
S0=REST[sh_i]; n0=normals(S0,sh_f); S1=relax(S0,sh_f,14); d_=((S0-S1)*n0).sum(1); SHV=S0+n0*(np.maximum(0,-d_)*.8+.075+.05*np.clip((5.5-S0[:,1])/4,0,1))[:,None]
cloth=mat('cloth',(.020,.020,.022),.86,0,.25); nt=cloth.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Sheen Weight'].default_value=.35; b.inputs['Sheen Roughness'].default_value=.45; tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.1,.55,1.1); n1=nt.nodes.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=1.5; n1.inputs['Detail'].default_value=3; n1.inputs['Distortion'].default_value=.8; bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.55; bp.inputs['Distance'].default_value=.35; nt.links.new(tc.outputs['Object'],mp.inputs[0]); nt.links.new(mp.outputs[0],n1.inputs['Vector']); nt.links.new(n1.outputs['Fac'],bp.inputs['Height']); nt.links.new(bp.outputs[0],b.inputs['Normal'])
SHO=mesh('shirt',SHV,sh_f,cloth,2); q=SHO.modifiers.new('t','SOLIDIFY'); q.thickness=.035; q.offset=0
# short hair, on a scalp that nobody sees
hd=HEAD[IX['head']]; r_=REST-np.array([0,9.35,.45]); hb=(REST[:,1]>8.60)&(wt(['head'])>.5)&~((REST[:,2]>1.35)&(REST[:,1]<9.95))&~((REST[:,2]>.66)&(REST[:,1]<9.30))&~((REST[:,2]>.24)&(REST[:,1]<8.96))&~((np.abs(REST[:,0])>.5)&(((REST[:,2]-.50)/.25)**2+((REST[:,1]-9.07)/.37)**2<1)); HRA=hb[Q].all(1); ha_i,ha_f=some(Q,HRA); from scipy.spatial import cKDTree
_c=np.unique(Q[HRA]); _o=np.setdiff1d(np.unique(Q[SKF]),_c); INL=np.full(len(REST),0.); INL[_c]=cKDTree(REST[_o]).query(REST[_c])[0]      # how far inside the hairline
HRF=HRA&(INL[Q].min(1)>.34); hr_i,hr_f=some(Q,HRF); hair_m=mat('hair',(.012,.008,.006),.45,0,.4)
nh=normals(REST[hr_i],hr_f); HRV=REST[hr_i]+nh*(.030+.02*np.array([noise.noise(Vector(p*3.1)) for p in REST[hr_i]]))[:,None]; HRO=mesh('hair',HRV,hr_f,hair_m,2); hb_=hair_m.node_tree; n1=hb_.nodes.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=38; n1.inputs['Detail'].default_value=4; bp=hb_.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=1; bp.inputs['Distance'].default_value=.08; tc=hb_.nodes.new('ShaderNodeTexCoord'); hb_.links.new(tc.outputs['Object'],n1.inputs['Vector']); hb_.links.new(n1.outputs[0],bp.inputs['Height']); hb_.links.new(bp.outputs[0],hb_.nodes['Principled BSDF'].inputs['Normal'])
def haircut(n=26000):
    g=np.random.default_rng(21); F_=ha_f; V=REST[ha_i]; X=V[F_]; ar=np.linalg.norm(cr(X[:,2]-X[:,0],X[:,3]-X[:,1]),axis=1); d=INL[ha_i][F_].mean(1); p=ar*(.12+.88*np.clip(d/.45,0,1)); k=g.choice(len(F_),n,p=p/p.sum()); u,v=g.random((2,n)); w=np.stack([(1-u)*(1-v),u*(1-v),u*v,(1-u)*v],1)
    root=(X[k]*w[...,None]).sum(1); di=(INL[ha_i][F_[k]]*w).sum(1); up=np.clip((root[:,1]-9.0)/1.4,0,1); L=(.030+.10*np.clip(di/.8,0,1)+.24*up**1.5)*g.uniform(.7,1.2,n)
    N=nz2(cr(X[k][:,2]-X[k][:,0],X[k][:,3]-X[k][:,1])); N*=np.sign((N*(root-np.array([0,9.35,.35]))).sum(1,keepdims=True)); fall=np.array([0,-1.,0])*(1-up)[:,None]+np.array([.15,.1,1.])*up[:,None]; go=nz2(fall-N*(fall*N).sum(1,keepdims=True)+g.normal(size=(n,3))*.22); return k,w,N,go,L,g.uniform(.35,.8,n)
nz2=lambda v:v/np.maximum(np.linalg.norm(v,axis=1,keepdims=True),1e-9)
def _tri(X): e=nz2(X[:,1]-X[:,0]); m=nz2(cr(e,X[:,3]-X[:,0])); return np.stack([e,m,cr(e,m)],1)
CK,CW,CN,CG,CL,CU=haircut(); _T=_tri(REST[ha_i][ha_f][CK]); _cn,_cg=[np.einsum('nij,nj->ni',_T,q) for q in (CN,CG)]
def locks(rot,p=5):
    X=shaped(rot,REST[ha_i],ha_i)[ha_f][CK]; T_=_tri(X); n,g=[np.einsum('nji,nj->ni',T_,q) for q in (_cn,_cg)]; t=np.linspace(0,1,p)[None,:,None]; root=(X*CW[...,None]).sum(1); return root[:,None]+CL[:,None,None]*(n[:,None]*(CU[:,None,None]*t*(1.2-.7*t))+g[:,None]*t*(.4+.6*t))
def growth(X,r0,m,name):
    n,p=X.shape[:2]; h=bpy.data.hair_curves.new(name); h.add_curves([p]*n); h.position_data.foreach_set('vector',X.astype(np.float32).ravel()); a=h.attributes.get('radius') or h.attributes.new('radius','FLOAT','POINT'); a.data.foreach_set('value',np.tile(np.linspace(r0,r0*.35,p),n).astype(np.float32)); h.materials.append(m); o=bpy.data.objects.new(name,h); bpy.context.collection.objects.link(o); return o
ARM=hands.make(hands.C0); HAIRS=hands.hairs(hands.C0); LOCKS=None       # his right arm, two hundred times finer than the rest of him
for o_ in (MANO,ARM): o_.shape_key_add(name='a'); o_.shape_key_add(name='b')
def linear(id_):
    act=id_.animation_data.action
    for f in (act.fcurves if hasattr(act,'fcurves') else act.layers[0].strips[0].channelbags[0].fcurves):
        for p in f.keyframe_points: p.interpolation='LINEAR'
def slide(o):
    ka,kb=o.data.shape_keys.key_blocks; kb.value=0; kb.keyframe_insert('value',frame=0); kb.value=1; kb.keyframe_insert('value',frame=2); linear(o.data.shape_keys); return ka,kb
MK=slide(MANO); AK=slide(ARM)
def shaped(rot,V,idx):
    G,P=solve(rot); T_=P-np.einsum('nij,nj->ni',G,HEAD); O=np.zeros_like(V); w_,i_=SW[idx],SI[idx]
    for k in range(4): O+=w_[:,k:k+1]*(np.einsum('nij,nj->ni',G[i_[:,k]],V)+T_[i_[:,k]])
    return O
def move(o,a,b):
    for f,v in ((0,a),(2,b)): o.location=v; o.keyframe_insert('location',frame=f)
    linear(o)
LOCKS=growth(locks({}),.0011,mat('hairs',(.016,.010,.007),.36,0,.5),'his hair')
def poseman(ra,rb,a=np.zeros(3),b=None):
    """between two moments, so that the film blurs what moves"""
    for k,q in zip(MK,(ra,rb)): k.data.foreach_set('co',shaped(q,REST[sk_i],sk_i).astype(np.float32).ravel())
    MANO.data.update_tag(); A=[shaped(q,hands.C0,hands.ai) for q in (ra,rb)]
    for k,q in zip(AK,A): k.data.foreach_set('co',hands.fine(q).astype(np.float32).ravel())
    ARM.data.update_tag(); far=0 if b is None else np.abs(np.asarray(b)-np.asarray(a)).max(); quick=max(np.abs(A[1]-A[0]).max(),far)/2; HAIRS.hide_render=bool(quick>.05)
    if not LOCKS.hide_render: LOCKS.data.position_data.foreach_set('vector',locks(ra).astype(np.float32).ravel()); LOCKS.data.update_tag()
    if not HAIRS.hide_render: HAIRS.data.position_data.foreach_set('vector',hands.strands((A[0]+A[1])/2).astype(np.float32).ravel()); HAIRS.data.update_tag()
    for o,V,idx in ((SHO,SHV,sh_i),(HRO,HRV,hr_i)): o.data.vertices.foreach_set('co',shaped(ra,V,idx).astype(np.float32).ravel()); o.data.update()
    b=a if b is None else b; [move(o,a,b) for o in (MANO,ARM,HAIRS,LOCKS,SHO,HRO)]
# ---- the phone, the gold standard one, and what is on its glass
PM=[m for m in json.load(gzip.open(HERE+'/../food/phone.json.gz')) if not (m['tr'] and m['which']!='screen')]; A_=np.concatenate([np.array(m['p']).reshape(-1,3) for m in PM]); KP=PW/(A_[:,0].max()-A_[:,0].min()); GZ=max(np.array(m['p']).reshape(-1,3)[:,2].max() for m in PM if m['which']=='screen')
PHO=bpy.data.objects.new('phone',None); bpy.context.collection.objects.link(PHO); scr=None
for k,m in enumerate(PM):
    V=np.array(m['p'],np.float32).reshape(-1,3); V[:,2]-=GZ; V[:,2]+=.0006 if m['which']=='screen' else .0012 if m['which']=='island' else 0; F_=np.array(m['i']).reshape(-1,3)
    me=bpy.data.meshes.new('p%d'%k); me.from_pydata(V.tolist(),[],F_.tolist()); me.update(); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.normals_split_custom_set_from_vertices(np.array(m['n'],np.float32).reshape(-1,3).tolist()); o=bpy.data.objects.new('p%d'%k,me); bpy.context.collection.objects.link(o); o.parent=PHO
    if m['which']=='screen': scr=o
    else: me.materials.append(mat('m%d'%k,lin(m['col'] or '#000000'),max(.06,m.get('ro') or .2),m.get('me') or 0))
def PIC(i): return next(q for j in range(i,-1,-1) for q in (f'{SCR}/{j:04d}.jpg',) if os.path.exists(q))
sm_=bpy.data.materials.new('screen'); sm_.use_nodes=True; nt=sm_.node_tree; B=nt.nodes['Principled BSDF']; B.inputs['Base Color'].default_value=(.002,.002,.002,1); B.inputs['Roughness'].default_value=.10; B.inputs['Specular IOR Level'].default_value=.40; tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Location'].default_value=(.5,.5,0); mp.inputs['Scale'].default_value=(1,1/2.163,1); it=nt.nodes.new('ShaderNodeTexImage'); it.interpolation='Cubic'; it.extension='EXTEND'; nt.links.new(tc.outputs['Object'],mp.inputs['Vector']); nt.links.new(mp.outputs[0],it.inputs[0]); nt.links.new(it.outputs['Color'],B.inputs['Emission Color']); scr.data.materials.append(sm_); IMG={}
def screen(i,gain):
    p=PIC(max(0,i))
    if p not in IMG:
        for q in list(IMG): bpy.data.images.remove(IMG.pop(q))
        IMG[p]=bpy.data.images.load(p)
    it.image=IMG[p]; B.inputs['Emission Strength'].default_value=gain
PXY=lambda x,y:np.array([(x/402-.5)*KP,(.5-y/870)*2.163*KP,0])      # a place on the app's page, on the phone
def putphone(ca,Fa,cb,Fb):
    PHO.rotation_mode='QUATERNION'; PHO.scale=(KP,)*3; was=None
    for f,c_,F_ in ((0,ca,Fa),(2,cb,Fb)):
        q=Matrix(F_.tolist()).to_quaternion(); q=-q if was is not None and was.dot(q)<0 else q; was=q.copy(); PHO.location=c_; PHO.rotation_quaternion=q; PHO.keyframe_insert('location',frame=f); PHO.keyframe_insert('rotation_quaternion',frame=f)
    linear(PHO)
# ---- the gym: a dark floor, and lamps a long way off that are only ever seen soft
floor=mat('floor',(.012,.012,.013),.42,0,.4); fl=mesh('floor',[(-90,-8.2,-40),(90,-8.2,-40),(90,-8.2,140),(-90,-8.2,140)],[(3,2,1,0)],floor)
LAMPS=[]
def lamp(p,r,col,e):
    m=bpy.data.materials.new('l'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(0,0,0,1); b.inputs['Emission Color'].default_value=(*col,1); b.inputs['Emission Strength'].default_value=e; bpy.ops.mesh.primitive_uv_sphere_add(segments=16,ring_count=10,radius=r,location=p); o=bpy.context.object; o.data.materials.append(m); m.cycles.emission_sampling='NONE'; LAMPS.append(o); return o
g=np.random.default_rng(5); OR=(1.,.30,.085); WM=(1.,.80,.60)
# ---- his pose over the shoulder: the phone in his hand, the arm that brings it there, and his breath
GR={k:np.array(v) for k,v in json.load(open(HERE+'/grip.json')).items()}
def yup(n): x=nz(cr(np.array([0,1,0]),n)); return np.stack([x,cr(n,x),n],1)
def him(ph,Fp,th,br=0.,lean=0.,look=0.,sway=0.):
    """br: how full his chest is, 0 to 1; lean: how far he bends"""
    base={'spine03':R((1,0,0),lean*.4),'spine02':R((1,0,0),lean*.35-1.6*br),'spine01':R((1,0,0),4+lean*.25-1.2*br)@R((0,0,1),sway),'neck01':R((1,0,0),13+1.8*br),'neck02':R((1,0,0),11),'head':R((1,0,0),12+look)@R((0,1,0),-4),
          'clavicle.R':R((0,0,1),-5.5*br)@R((0,1,0),4),'clavicle.L':R((0,0,1),5.5*br),'shoulder01.R':R((0,0,1),-2.5*br),'shoulder01.L':R((0,0,1),2.5*br),'upperarm01.L':R((0,0,1),-28),'lowerarm01.L':R((1,0,0),-18)}
    M,w,rot=place(th); return {**arm(base,ph+Fp@w,Fp@M,(-4.9,2.6,-.4)),**rot}
# ---- the camera
c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(cam); s.camera=cam; c.sensor_width=36; c.sensor_fit='HORIZONTAL'; c.lens=50; c.dof.use_dof=True; c.clip_start=.05; c.clip_end=400; cam.rotation_mode='QUATERNION'
def look(P,A,roll=0): z=Vector(np.asarray(P)-np.asarray(A)).normalized(); x=Vector((0,1,0)).cross(z).normalized(); y=z.cross(x); return Matrix((x,y,z)).transposed().to_quaternion()@Quaternion((0,0,1),math.radians(roll))
RIM=area('rim',(5,12,14),(0,7.5,1),5,9,0,OR); RIM2=area('rim2',(-9,10,9),(-2,7,1),2,8,0,(1,.62,.40)); TOP=area('top',(0,20,2),(0,7,1),9,9,0,(1,.80,.64)); GLOW=area('glow',(0,6,4),(0,8,1),KP*.96,KP*2.1,0,(1,.55,.35)); LOW=area('low',(0,0,0),(0,0,1),1,1,0,(1,.78,.58))
for l_ in (RIM,RIM2,TOP,GLOW,LOW): l_.visible_camera=False
GLOW.visible_glossy=False; RIM.visible_glossy=True
# ---- the bench, in a place of its own, and the chalk lying on it
O2=np.array([80.,0,0]); pad=mat('pad',(.016,.015,.015),.52,0,.42); nt=pad.node_tree; b=nt.nodes['Principled BSDF']; tc=nt.nodes.new('ShaderNodeTexCoord'); v1=nt.nodes.new('ShaderNodeTexVoronoi'); v1.inputs['Scale'].default_value=26; n1=nt.nodes.new('ShaderNodeTexNoise'); n1.inputs['Scale'].default_value=1.4; n1.inputs['Detail'].default_value=5; bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.30; bp.inputs['Distance'].default_value=.012; rr=nt.nodes.new('ShaderNodeMapRange'); rr.inputs[3].default_value=.36; rr.inputs[4].default_value=.66; nt.links.new(tc.outputs['Object'],v1.inputs['Vector']); nt.links.new(tc.outputs['Object'],n1.inputs['Vector']); nt.links.new(v1.outputs['Distance'],bp.inputs['Height']); nt.links.new(bp.outputs[0],b.inputs['Normal']); nt.links.new(n1.outputs[0],rr.inputs[0]); nt.links.new(rr.outputs[0],b.inputs['Roughness'])
bpy.ops.mesh.primitive_cube_add(size=1,location=tuple(O2+np.array([0,-.45,3.2]))); PAD=bpy.context.object; PAD.scale=(3.0,.9,12.5); bpy.ops.object.transform_apply(location=False,rotation=False,scale=True); q=PAD.modifiers.new('b','BEVEL'); q.width=.28; q.segments=6; PAD.data.materials.append(pad); PAD.data.polygons.foreach_set('use_smooth',[True]*len(PAD.data.polygons))
col=bpy.data.collections.new('gr'); m=bpy.data.materials.new('sandy'); m.use_nodes=True; mt_=m.node_tree; b=mt_.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.45; b.inputs['Specular IOR Level'].default_value=.5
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
    o.shape_key_add(name='a'); o.shape_key_add(name='b'); ka,kb=slide(o); mo=o.modifiers.new('g','NODES'); mo.node_group=ng
    def put(a,b,s,**kw):
        ka.data.foreach_set('co',a.astype(np.float32).ravel()); kb.data.foreach_set('co',b.astype(np.float32).ravel()); me.attributes['s'].data.foreach_set('value',s.astype(np.float32))
        for nm,(f,v) in dict(col=('color',kw.get('col')),heat=('value',kw.get('heat')),rot=('vector',kw.get('rot'))).items():
            if v is not None: me.attributes[nm].data.foreach_set(f,v.astype(np.float32).ravel())
        me.update_tag(); o.update_tag()
    return o,put
# ---- when each thing is heard and seen: the weight taken, four reps, and put back
HITS=((LAID,.45),(10.75,.75),(12.0,.62),(13.15,.70),(14.35,.80),(15.70,.95),(16.32,1.35))
BREATH=np.array([(0,.2),(.4,.15),(1.6,.75),(2.8,.15),(5.3,.25),(6.5,.95),(7.8,.2),(9,.3),(19,.2),(19.2,.1),(19.8,1),(20.6,.1),(21.2,.95),(22.1,.12),(22.8,.85),(23.8,.15),(24.6,.6),(25.7,.2),(31.7,.2)])
def breath(t): i=int(np.clip(np.searchsorted(BREATH[:,0],t)-1,0,len(BREATH)-2)); (a,x),(b_,y)=BREATH[i],BREATH[i+1]; return x+(y-x)*float(ss(a,b_,t))
Aim=lambda K:(lambda T_,f:(lambda t:f(np.clip(t,T_[0],T_[-1]))))([k[0] for k in K],Aki([k[0] for k in K],np.array([np.concatenate([np.atleast_1d(q).astype(float) for q in k[1:]]) for k in K]),method='makima'))
EYE=np.array([-.15,8.6,1.9]); HP=np.array([-.55,6.3,4.0])
#       when    stands at           looks, from the middle of the phone    lens
C1=Aim([(0.0,(-2.12,9.98,-3.10),(.06,.02,0),104),(2.9,(-2.00,9.80,-2.62),(.04,.0,0),120),(4.6,(-1.94,9.70,-2.40),(.05,-.04,0),134),(6.45,(-1.90,9.62,-2.25),(.05,-.07,0),149),(7.9,(-1.89,9.60,-2.20),(.05,-.08,0),151),(8.35,(-1.82,9.05,-1.95),(.0,-.30,0),140),(8.75,(-1.70,7.35,-1.95),(.0,-.8,0),100),(9.05,(-1.60,6.35,-1.85),(.0,-1.0,0),80)])
C2=Aim([(8.95,(.62,1.95,-2.75),(0,.04,0),50),(10.7,(.54,1.52,-2.36),(0,.05,0),50),(13.0,(.36,1.06,-1.88),(.03,.10,0),52),(15.6,(.16,.95,-1.34),(.10,.17,0),55),(17.1,(.04,.92,-.98),(.13,.18,0),56),(18.0,(.03,.93,-1.00),(.12,.12,0),56),(19.1,(.04,.98,-1.06),(.10,.05,0),56)])
C3=Aim([(18.9,(-1.55,6.30,-1.90),(0,0,0),80),(19.25,(-1.70,7.65,-2.05),(0,0,0),92),(19.9,(-1.90,9.45,-2.35),(.03,-.02,0),116),(21.1,(-1.92,9.62,-2.25),(.03,-.04,0),130),(22.7,(-1.88,9.56,-2.12),(.04,-.14,0),146),(24,(-1.85,9.50,-2.00),(.02,-.20,0),160),(25.1,(-1.84,9.49,-1.98),(.02,-.20,0),161),(25.7,(-1.84,9.49,-1.98),(.02,-.20,0),161)])
def held(t):
    """the phone in his hand: where it is, and how it is turned"""
    ph=HP+np.array([.012*math.sin(t*1.1),.014*math.sin(t*.83+1)+.030*(breath(t)-.4),.010*math.sin(t*.7)]); d=float(sm((t-DOWN)/1.1)) if t<12 else 1-float(sm((t-18.7)/1.35)); ph=ph+np.array([.25,-2.9,.9])*d
    n=nz(EYE-ph+np.array([.10*math.sin(t*.9),.10*math.sin(t*.67),0]))*(1-d)+np.array([0,.93,-.36])*d; return ph,yup(nz(n)),d
def thumbs(t):
    a,u,p=GR['rest'],GR['start_up'],GR['start']; k1=float(sm((t-2.05)/.62)); k2=float(ss(PRESS-.16,PRESS,t))*(1-float(ss(PRESS+.10,PRESS+.30,t))); k3=float(sm((t-PRESS-.25)/.6)); return (a*(1-k1)+u*k1)*(1-k2)+p*k2 if t<PRESS+.12 else ((u*(1-k2)+p*k2)*(1-k3)+a*k3)
def manat(t): ph,Fp,d=held(t); return him(ph,Fp,thumbs(t),breath(t),14*d,6*d,.5*math.sin(t*.6))
def shake(t,k): return k*np.array([math.sin(t*2.3)+.5*math.sin(t*5.1+1),math.sin(t*1.9+2)+.5*math.sin(t*4.3),.6*math.sin(t*1.7+4)])
# the bench: the phone lies on its back with its foot towards us
F2=np.array([[-1.,0,0],[0,0,1],[0,1,0]]); PC=O2+np.array([0,.128,.05]); at2=lambda x,y,h=0:PC+F2@(PXY(x,y)+np.array([0,0,h])); TK_=at2(354,308.2)
g=np.random.default_rng(6); ND=5200; u_=g.random(ND)<.45; DP=np.column_stack([np.where(u_,g.normal(size=ND)*.42+.55,g.uniform(-1.32,1.32,ND)),np.full(ND,.004),np.where(u_,g.normal(size=ND)*.55-.55,g.uniform(-1.5,4.2,ND)**1.0)]); inn=(np.abs(DP[:,0])<PW/2+.015)&(np.abs(DP[:,2]-.05)<PH/2+.015); on=inn&(g.random(ND)<.035); DP=DP[~inn|on]; on=on[~inn|on]; DP[on,1]=.1325; keep=np.abs(DP[:,0])<1.34; DP=DP[keep]; on=on[keep]; ND=len(DP); DP=DP+O2
w=g.random(ND)[:,None]; DC=np.where(w<.80,np.array([.86,.82,.76]),np.array([1,.42,.16]))*g.uniform(.45,1.,(ND,1)); DS=g.uniform(.0050,.0125,ND)*np.where(g.random(ND)<.05,1.6,1)*np.where(on,.45,1); DV=g.random(ND)**1.7; DA=g.uniform(0,6.28,ND)
def chalk(t):
    P=DP.copy()
    for tk,a in HITS:
        u=t-tk
        if u<0: continue
        near=np.exp(-np.hypot(DP[:,0]-O2[0],DP[:,2]-.05)/.75) if tk==LAID else 1.; e=a*near*(.13+DV); T_=.12+.50*np.sqrt(e); q=np.clip(u/T_,0,1); P[:,1]+=e*1.15*4*q*(1-q); m_=e*.10*(1-(1-q)**2); P[:,0]+=m_*np.cos(DA+tk); P[:,2]+=m_*np.sin(DA+tk)
    return P
DUST,dust=cloud('chalk',DP,DC,5)
MOTE=np.column_stack([g.uniform(-3,3,420),g.uniform(.2,4,420),g.uniform(-2,8,420)])+O2; AIR,air=cloud('air',MOTE,np.where(g.random(420)[:,None]<.6,np.array([.9,.8,.7]),np.array([1,.4,.15]))*g.uniform(.4,1,(420,1)),7); MS=g.uniform(.0025,.007,420); MV=np.array([.05,.03,-.02])+g.normal(size=(420,3))*.03
# his hand coming back: one finger, and the tick
def point(tip,cl):
    d=nz(np.array([.52,-.50,.69])); n=nz(np.array([.10,-1.,-.35])-d*(np.array([.10,-1.,-.35])@d)); st=nz(cr(d,n))*-1; st=nz(cr(n,d)); H_=np.stack([d,st,n],1); M=H_@HR.T
    from grip import finger,thumb,handonly,tips
    rot=thumb([-18,-22,0,28,34]); [rot.update(finger(i,a)) for i,a in {2:(16+cl,20+cl*.6,2),3:(58,62,0),4:(66,68,-2),5:(68,66,-4)}.items()]; g_,p_=handonly(M,np.zeros(3),rot); w=tip-tips(g_,p_)[2]; return {**arm({'spine02':R((1,0,0),20),'upperarm01.L':R((0,0,1),-28)},w,M,(-5.6,3.2,-2.4)),**rot}
OM=O2+np.array([-.70,-2.7,-4.1])
def tipat(t):
    up=TK_+np.array([-.10,.62,-.42]); far=TK_+np.array([-1.5,1.9,-1.9]); hv=TK_+np.array([-.30,.55,-.62]); dn=TK_+np.array([-.01,.070,-.045]); k=float(sm((t-16.45)/.62)); a=far*(1-k)+up*k; q=float(ss(TICK-.20,TICK,t))*(1-float(ss(TICK+.12,TICK+.36,t))); b_=float(sm((t-TICK-.1)/.7)); a=a*(1-b_)+hv*b_; a=a*(1-q)+dn*q
    e=float(sm((t-18.14)/.72)); return a*(1-e)+(PC+np.array([-.10,-.12,-.36]))*e+np.array([.35,.45,.25])*math.sin(math.pi*e)      # then it comes right across us, and it is dark
# ---- the lamps
g=np.random.default_rng(5)
for i in range(20): lamp((g.uniform(-30,24),g.uniform(-4,12),g.uniform(34,85)),g.uniform(.22,.62),OR if i%4 else WM,g.uniform(5,15))
for i in range(22): lamp((80+g.uniform(-16,16),g.uniform(-1.5,9),g.uniform(26,70)),g.uniform(.20,.55),OR if i%4 else WM,g.uniform(4,13))
def ahead(k,ph,Fp,n,sd,off=np.zeros(3)):
    g=np.random.default_rng(sd); q=np.array(look(k[:3],ph+Fp@k[3:6]).to_matrix()); hw=18/k[6]
    for i in range(n): u,v,D_=g.uniform(-.95,.95),g.uniform(.62,1.72),g.uniform(38,80); d_=-q[:,2]+q[:,0]*u*hw+q[:,1]*v*hw; lamp(tuple(k[:3]+off+d_*D_),D_*hw*g.uniform(.018,.040),OR if i%4 else WM,g.uniform(2.5,8))
ahead(C1(5.0),HP,yup(nz(EYE-HP)),15,3); ahead(C3(22.3),HP,yup(nz(EYE-HP)),9,8)
LE=[o.data.materials[0].node_tree.nodes['Principled BSDF'].inputs['Emission Strength'] for o in LAMPS]; LE0=[q.default_value for q in LE]
# ---- the sand that comes off the glass and is the icon, right in front of where we stand at the end
END3=25.1; k_=C3(END3); PE=k_[:3]; ph_,Fp_,_=held(END3); AE=ph_+Fp_@k_[3:6]; QE=look(PE,AE); BE=np.array(QE.to_matrix()); D0=2.4; IS=486/1080*2*D0*18/float(k_[6]); IC=PE-BE[:,2]*D0; N=52000
r=np.random.default_rng(12)
def icon():
    from PIL import Image as PI; from scipy.ndimage import distance_transform_edt as edt
    im=np.asarray(PI.open(HERE+'/../../../ios-wrapper/assets/icons/AppIcon-Ember.png').convert('RGB').resize((600,600),PI.LANCZOS)).astype(np.float32)/255; n=600; yy,xx=np.mgrid[0:n,0:n]; u=(xx+.5)/n-.5; v=.5-(yy+.5)/n; q=np.maximum(np.abs(np.stack([u,v]))-.275,0); tile=np.hypot(*q)<.225; mark=im.min(2)>.55; dt=edt(tile)/n; dm=edt(mark)/n
    hg=-.035*np.clip(1-dt/.05,0,1)**2+.030*np.sqrt(np.clip(dm/.035,0,1)); L=np.where(im<=.04045,im/12.92,((im+.055)/1.055)**2.4); isM=np.zeros(N,bool); isM[r.permutation(N)[:int(N*.30)]]=True; Q_=np.zeros((N,3)); C=np.zeros((N,3))
    for mk,jj in ((tile&~mark,~isM),(mark,isM)): c_=np.flatnonzero(mk); k=int(jj.sum()); c_=c_[r.integers(len(c_),size=k)]; y,x=np.divmod(c_,n); x=x+r.random(k); y=y+r.random(k); xi=np.clip(x.astype(int),0,n-1); yi=np.clip(y.astype(int),0,n-1); Q_[jj]=np.stack([x/n-.5,.5-y/n,hg[yi,xi]+r.normal(size=k)*.0032],1); C[jj]=L[yi,xi]
    w=r.random(N)[:,None]; Ct=np.clip(C*(.62+.9*w)+.004,0,1); sp=r.random(N)<.035; Ct[sp]=np.array([.72,.55,.42])*r.uniform(.5,1.1,(sp.sum(),1)); Cm=np.array([.86,.78,.70])*(.72+.42*w); sp=r.random(N)<.05; Cm[sp]=np.array([1,.30,.09])*.9; return Q_,np.where(isM[:,None],Cm,Ct),isM
QI,CI,isM=icon(); TOI=IC+(QI*IS)@BE.T
def lit(t):
    from PIL import Image as PI
    a=np.asarray(PI.open(PIC(int((t+LATE)*30))).convert('RGB').resize((804,1740))).astype(np.float32); l=a.max(2); l[:560]*=.45; l=np.where(l>70,l,0); l[1540:]*=1.35; l[1545:1640,50:215]*=3.0; p=(l/255)**1.4; j=np.searchsorted(np.cumsum(p.ravel())/p.sum(),r.random(N)); y,x=np.divmod(np.clip(j,0,p.size-1),804); return x/2+r.random(N)/2,y/2+r.random(N)/2,a[y,x]/255
LX,LY,LC=lit(LIFT); LXY=np.stack([PXY(x,y) for x,y in zip(LX,LY)])+np.array([0,0,.012]); o=np.argsort(LX+r.normal(size=N)*60); o2=np.argsort(QI[:,0]+r.normal(size=N)*.10); mm=np.empty(N,int); mm[o]=o2; TOI,CI,isM,QI=TOI[mm],CI[mm],isM[mm],QI[mm]
kd=r.random(N)[:,None]; OWN=np.where(kd<.70,np.array([.95,.86,.71])*r.uniform(.40,1.10,(N,1)),np.where(kd<.92,np.array([1,.38,.13])*r.uniform(.5,1.1,(N,1)),np.array([.34,.16,.08])*r.uniform(.4,1.,(N,1)))); szI=r.uniform(.0019,.0036,N)*IS/.5*1.12; rot0=r.uniform(0,6.28,(N,3)); spin=r.normal(size=(N,3))*2.4; loose=r.random(N)<.030; ld=(r.normal(size=(N,3))*np.array([.10,.09,.05])+np.array([.03,.04,.10]))*IS/.5
S_=LIFT+.95*np.clip((870-LY)/870,0,1)**.8+.35*r.random(N); DD=1.30+.35*r.random(N); DD=np.minimum(DD,BIG-.30-S_); wob=r.normal(size=(N,3))*np.array([.10,.07,.09]); side=np.where(r.random(N)<.5,1,-1)*r.uniform(.10,.42,N); SAND,sand=cloud('sand',TOI,OWN,1)
def flying(t):
    ph,Fp,_=held(min(t,END3)); A=ph+LXY@Fp.T; u=np.clip((t-S_)/DD,0,1); e=sm(u)*.6+.4*(u*u*(3-2*u)); k=e[:,None]; mid=(A+TOI)/2+BE[:,0]*side[:,None]+BE[:,1]*(.10+.18*np.abs(side))[:,None]+BE[:,2]*.22+wob; p=(1-k)**2*A+2*k*(1-k)*mid+k*k*TOI
    x=max(0,t-BIG); p[loose]+=(ld[loose]@BE.T)*(x*1.5*(1-.09*x)); return p,e
SHOW1=[MANO,ARM,HAIRS,LOCKS,SHO,HRO,fl]; SHOW2=[PAD]
def pose_(t,f):
    dt=1/30; sh=1 if t<8.98 else 2 if t<WIPE2 else 3; dk=1-float(ss(24.3,25.45,t)) if sh==3 else 1.; C=(C1,C2,C3)[sh-1]; m0,m1=t-dt,t+dt
    if sh==2: m0=max(m0,8.98)
    was=None; hit=lambda x:sum(a*math.exp(-((x-tk)*9))*(x>=tk) for tk,a in HITS)
    for fr_,tt in ((0,m0),(2,m1)):
        k=C(min(tt,END3)); ph,Fp,_=held(min(tt,END3)) if sh!=2 else (PC,F2,0); P=k[:3]+(O2+np.array([0,.128,.05]) if sh==2 else 0); A=ph+Fp@k[3:6]; j=shake(tt,.011 if sh!=2 else .0035)*(1-float(ss(24.3,END3,tt)) if sh==3 else 1)+(hit(tt)*.012*np.array([math.sin(tt*88),math.sin(tt*97+1),0]) if sh==2 else 0)
        if sh==3 and tt>=END3: b_=float(sm((tt-BIG+.35)/3.4)); P=PE+BE[:,2]*D0*(2.03/1.42)*b_; q=QE.copy()
        else: q=look(P+j,A+j*.4)
        q=-q if was is not None and was.dot(q)<0 else q; was=q.copy(); cam.location=P+j; cam.rotation_quaternion=q; cam.keyframe_insert('location',frame=fr_); cam.keyframe_insert('rotation_quaternion',frame=fr_)
    linear(cam); k=C(min(t,END3)); P=np.array(k[:3])+(O2+np.array([0,.128,.05]) if sh==2 else 0); c.lens=float(k[6]); man=dk>0
    for o_ in SHOW1: o_.hide_render=not man
    for o_ in SHOW2: o_.hide_render=sh!=2
    for o_ in PHO.children: o_.hide_render=not man
    DUST.hide_render=AIR.hide_render=sh!=2; SAND.hide_render=t<LIFT
    for q_,e0 in zip(LE,LE0): q_.default_value=e0*dk**2
    i=int(math.floor((t+(LATE if t>9 else 0))*30+1e-6)); pic=PIC(i); gain=1.45
    if sh==1: gain*=float(ss(-.2,1.1,t))
    if sh==3: gain*=1-float(ss(LIFT+.35,LIFT+1.5,t))
    screen(i,gain)
    from PIL import Image as PI
    av=(np.asarray(PI.open(pic).convert('RGB').resize((8,16),PI.BOX)).astype(np.float32)/255)**2.2; av=av.mean((0,1)); lum=float(av.max()); GLOW.data.color=tuple((av/max(lum,1e-4)*.75+.25*np.array([1,.8,.7])).tolist())
    if sh!=2:
        ph,Fp,d=held(min(t,END3)); 
        if man: p0,F0,_=held(min(m0,END3)); p1,F1_,_=held(min(m1,END3)); poseman(manat(min(m0,END3)),manat(min(m1,END3))); putphone(p0,F0,p1,F1_)
        fd=np.linalg.norm(P-ph); c.dof.aperture_fstop=c.lens*1e-3/(2*(.062 if t<LIFT else .062-.030*float(ss(LIFT,LIFT+.9,t)))); fo=fd-0.0; 
        if sh==3 and t>LIFT: fp,fe=flying(t); go_n=(fe>0)&~loose; fo=float(np.mean((P-fp[go_n if go_n.sum()>50 else slice(None)])@BE[:,2])) if t<BIG-.2 else D0*(1+2.03/1.42*float(sm((t-BIG+.35)/3.4))); q_=float(ss(LIFT+.05,LIFT+.55,t)); fo=fd*(1-q_)+fo*q_
        c.dof.focus_distance=fo; ap=float(ss(-.1,1.6,t)) if sh==1 else 1.
        RIM.location=(5,12,14); aim(RIM,(0,7.5,1)); RIM.data.energy=1350*dk*ap; RIM2.location=(-9,10,9); aim(RIM2,(-2,7,1)); RIM2.data.energy=620*dk*ap; TOP.location=(0,20,2); aim(TOP,(0,7,1)); TOP.data.energy=70*dk*ap; LOW.data.energy=0; SKIM.location=tuple(ph+np.array(SKP)); aim(SKIM,tuple(ph+np.array([-.35,-.1,-.25]))); SKIM.data.energy=SKE*dk*ap
        GLOW.matrix_world=Matrix(np.block([[Fp@np.diag([1,-1,-1.]),(ph+Fp@np.array([0,0,.13]))[:,None]],[np.zeros((1,3)),np.ones((1,1))]]).tolist()); GLOW.data.energy=gain*lum*22*dk
    else:
        jump=lambda x:sum(a*.020*math.exp(-(x-tk)*16)*abs(math.sin((x-tk)*46))*(x>=tk) for tk,a in HITS[1:]); dr=lambda x:.55*(1-float(ss(8.98,LAID,x)))**1.6
        putphone(PC+np.array([0,jump(m0)+dr(m0),0]),F2,PC+np.array([0,jump(m1)+dr(m1),0]),F2); back=t<16.2
        if back: rb=RB2; u=lambda x:float(sm((x-9.02)/1.05)); w0=O2+np.array([-.25,-7.35,-3.45]); go=lambda x:w0+np.array([-3.4,-.6,-1.2])*0+np.array([-9.5,.2,2.6])*u(x); poseman(rb,rb,go(m0),go(m1)); [setattr(o_,'hide_render',t>10.4) for o_ in (MANO,ARM,LOCKS,SHO,HRO)]; HAIRS.hide_render=True
        else: cl=0; poseman(point(tipat(m0)-OM,cl),point(tipat(m1)-OM,cl),OM); SHO.hide_render=HRO.hide_render=LOCKS.hide_render=True
        dust(chalk(m0),chalk(m1),DS,heat=np.full(ND,.010)); air(MOTE+MV*m0,MOTE+MV*m1,MS,heat=np.full(420,.03)); fk=float(ss(14.4,16.9,t)); F_=(PC+F2@PXY(201,470))*(1-fk)+(TK_+np.array([.05,0,0]))*fk; ax=np.array(Quaternion(was).to_matrix())[:,2]; c.dof.focus_distance=float(np.dot(P-F_,ax)); c.dof.aperture_fstop=c.lens*1e-3/(2*(.046-.031*fk))
        RIM.location=tuple(O2+np.array([3.2,3.4,9.])); aim(RIM,tuple(O2+np.array([.3,0,.8]))); RIM.data.energy=330; RIM2.location=tuple(O2+np.array([-5.,3.2,5.])); aim(RIM2,tuple(O2+np.array([-.2,.1,0]))); RIM2.data.energy=90; TOP.location=tuple(O2+np.array([.5,9,1])); aim(TOP,tuple(O2)); TOP.data.energy=16
        LOW.location=tuple(O2+np.array([2.4,.62,-.2])); aim(LOW,tuple(O2+np.array([0,0,0]))); LOW.data.energy=17; GLOW.matrix_world=Matrix(np.block([[F2@np.diag([1,-1,-1.]),(PC+np.array([0,.10,0]))[:,None]],[np.zeros((1,3)),np.ones((1,1))]]).tolist()); GLOW.data.energy=gain*lum*16
    if t>=LIFT:
        a_,_=flying(m0); b1,_=flying(m1); _,e=flying(t); kc=ss(.55,1.,e)[:,None]; C_=OWN*(1-kc)+CI*kc; hot=float(ss(BIG-.9,BIG,t)); heat=(.45*(1-ss(0,.35,e))+.05+.22*np.sin(np.pi*np.clip(e,0,1)))*(1-hot)+np.where(isM,.10,.55)*hot; siz=szI*ss(-.02,.10,t-S_)*(.62+.38*e)
        if t>BIG+.42: siz=szI*np.where(loose,1.15,0)
        sand(a_,b1,siz,col=np.column_stack([C_,np.ones(N)]),heat=heat,rot=rot0+spin*(e*1.3)[:,None])
        lam=IS/.5; w=float(ss(25.25,26.15,t)); fin=float(ss(BIG-1.4,BIG+.2,t)); up3=lambda v:tuple(IC+BE@(np.array(v)*lam)); LS=((K1,(-1.9+.5*fin,1.35,1.0),(0,-.05,-.3),w*(150-93*fin)),(K2,(1.5-.3*fin,-1.45,.1),(0,-.05,-.2),w*(62+63*fin)),(K3,(.9,.95,1.7),(0,0,0),w*(24-9*fin)))
        for l_,p,q_,en in LS: l_.location=up3(p); aim(l_,up3(q_)); l_.data.energy=en*lam*lam
    else: K1.data.energy=K2.data.energy=K3.data.energy=0
    s.render.motion_blur_shutter=.5; s.frame_set(1)
lam=IS/.5; K1=area('k1',(0,0,0),(0,0,1),.12*lam,5*lam,0,(1,.86,.74)); K2=area('k2',(0,0,0),(0,0,1),.6*lam,5*lam,0,lin('#ff5a22')); K3=area('k3',(0,0,0),(0,0,1),2*lam,2*lam,0,(1,.7,.5))
for l_ in (K1,K2,K3): l_.visible_camera=False
SKIM=area('skim',(0,0,0),(0,0,1),.30,.30,0,(1,.56,.30)); SKIM.visible_camera=False      # a small light that skims his hand, so that the skin on it can be seen
noglass=bpy.data.collections.new('noglass'); noglass.objects.link(scr); noglass.collection_objects[0].light_linking.link_state='EXCLUDE'
for l_ in (RIM,RIM2,LOW,TOP,SKIM): l_.light_linking.receiver_collection=noglass
s.render.use_motion_blur=True; RB2=him(HP+np.array([.3,-2.4,.6]),yup(nz(np.array([0,.9,-.4]))),GR['rest'],.4,6)
SKP=[float(q) for q in os.environ.get('SKP','-1.9,.5,.2').split(',')]; SKE=float(os.environ.get('SKE','14'))
LP=np.array([o.location for o in LAMPS]); LR=np.array([o.dimensions[0]/2 for o in LAMPS])
def balls():
    """where each lamp's round blur is in this picture: x and y across half the width, how wide, for cut.py to smooth"""
    m=np.array(cam.matrix_world); v=(LP-m[:3,3])@m[:3,:3]; d=-v[:,2]; k=c.lens/18; fd=c.dof.focus_distance; ra=c.lens*1e-3/(2*c.dof.aperture_fstop); d=np.where(d>1,d,1e9)
    r=(ra*np.abs(d-fd)/d/fd+LR/d)*k; x,y=v[:,0]/d*k,v[:,1]/d*k; return [[round(float(q),4) for q in w] for w in np.stack([x,y,r],1) if w[2]>.02 and abs(w[0])<1+w[2] and abs(w[1])<16/9+w[2] and (abs(w[0])+abs(w[1])>1e-6)]
if __name__=='__main__':
    os.makedirs(OUT+'.l',exist_ok=True)
    if os.environ.get('PART'): x0,x1,y0,y1=map(float,os.environ['PART'].split(',')); s.render.use_border=True; s.render.border_min_x,s.render.border_max_x,s.render.border_min_y,s.render.border_max_y=x0,x1,1-y1,1-y0      # only a part of the picture, to look at something close
    for f in ([int(q) for q in os.environ['FRAMES'].split(',')] if os.environ.get('FRAMES') else range(FROM,UPTO,ST)):
        p=f'{OUT}/{f:04d}.exr'
        if os.path.exists(p): continue
        t0=time.time(); pose_(f/30,f); s.cycles.seed=f; s.render.filepath=p; t1=time.time(); bpy.ops.render.render(write_still=True); json.dump(balls(),open(f'{OUT}.l/{f:04d}.json','w')); print('DONE',f,round(t1-t0,1),round(time.time()-t1,1),flush=True)
