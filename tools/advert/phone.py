"""THE GLIMPSES: the gold standard iPhone in the dark with the real app on it, and sand in the air.   python phone.py shot W H SPP out first last step"""
import sys,time,os,json; sys.path.insert(0,os.path.dirname(__file__)); from grains import *
AD=os.getcwd()+'/'     # the working folder: everything made is put there, nothing in the project
SH,W,H,SPP,OUT,F0,F1,ST=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5],*map(int,sys.argv[6:9]); SCR=os.environ.get('SCR',AD+'scr'); os.makedirs(OUT,exist_ok=True)
s=reset(W,H,SPP); ss=lambda a,b,x: (lambda t:t*t*(3-2*t))(min(1,max(0,(x-a)/(b-a)))); mix=lambda a,b,k:[x+(y-x)*k for x,y in zip(a,b)]
def mt(name,col,me,ro,spec=.5):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*lin(col),1); b.inputs['Metallic'].default_value=me or 0; b.inputs['Roughness'].default_value=ro if ro is not None else .5; b.inputs['Specular IOR Level'].default_value=spec; return m
root=bpy.data.objects.new('phone',None); bpy.context.collection.objects.link(root); scr=None
for k,m in enumerate(json.load(open(AD+'phone.json'))):
    if m['tr'] and m['which']!='screen': continue                          # the additive glass is only for a browser
    V=np.array(m['p'],np.float32).reshape(-1,3); F=np.array(m['i']).reshape(-1,3)
    if m['which']=='screen': V[:,2]+=.0006
    if m['which']=='island': V[:,2]+=.0012
    me=bpy.data.meshes.new('p%d'%k); me.from_pydata(V.tolist(),[],F.tolist()); me.update(); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.normals_split_custom_set_from_vertices(np.array(m['n'],np.float32).reshape(-1,3).tolist())
    o=bpy.data.objects.new('p%d'%k,me); o.parent=root; bpy.context.collection.objects.link(o)
    if m['which']=='screen': scr=o
    else: me.materials.append(mt('m%d'%k,m['col'] or '#000000',m.get('me'),max(.06,m.get('ro') or .2)))
# the screen gives its own light, under a sheet of clear glass
sm=bpy.data.materials.new('screen'); sm.use_nodes=True; nt=sm.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(.002,.002,.002,1); b.inputs['Roughness'].default_value=.07; b.inputs['Specular IOR Level'].default_value=.35
tc=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Location'].default_value=(.5,.5,0); mp.inputs['Scale'].default_value=(1,1/2.163,1); it=nt.nodes.new('ShaderNodeTexImage'); it.interpolation='Cubic'; it.extension='EXTEND'
nt.links.new(tc.outputs['Object'],mp.inputs['Vector']); nt.links.new(mp.outputs[0],it.inputs[0])
# half in shadow: a soft edge that moves across it
sx=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['Object'],sx.inputs[0]); mx=nt.nodes.new('ShaderNodeMath'); mx.operation='MULTIPLY'; my=nt.nodes.new('ShaderNodeMath'); my.operation='MULTIPLY'; ad=nt.nodes.new('ShaderNodeMath'); ad.operation='ADD'
nt.links.new(sx.outputs[0],mx.inputs[0]); nt.links.new(sx.outputs[1],my.inputs[0]); nt.links.new(mx.outputs[0],ad.inputs[0]); nt.links.new(my.outputs[0],ad.inputs[1])
mr=nt.nodes.new('ShaderNodeMapRange'); mr.interpolation_type='SMOOTHERSTEP'; nt.links.new(ad.outputs[0],mr.inputs['Value']); st=nt.nodes.new('ShaderNodeMath'); st.operation='MULTIPLY'; nt.links.new(mr.outputs['Result'],st.inputs[0]); nt.links.new(it.outputs['Color'],b.inputs['Emission Color']); nt.links.new(st.outputs[0],b.inputs['Emission Strength'])
scr.data.materials.append(sm); IMG={}
def screen(clip,i,gain,ang=0,edge=9,soft=.7,floor=0):
    """which picture, how bright, and where the shadow starts (along ang, in degrees)"""
    p=f'{SCR}/{clip}/{i:04d}.jpg'
    if p not in IMG:
        for q in list(IMG): bpy.data.images.remove(IMG.pop(q))
        IMG[p]=bpy.data.images.load(p)
    it.image=IMG[p]; a=math.radians(ang); mx.inputs[1].default_value=math.cos(a); my.inputs[1].default_value=math.sin(a); mr.inputs['From Min'].default_value=edge+soft; mr.inputs['From Max'].default_value=edge-soft; mr.inputs['To Min'].default_value=floor; mr.inputs['To Max'].default_value=1; st.inputs[1].default_value=gain
c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(cam); s.camera=cam; c.sensor_width=36; c.sensor_fit='HORIZONTAL'; c.lens=60; c.dof.use_dof=True; c.clip_start=.01
def look(p,t,roll=0,focus=None,stop=2.8,lens=60):
    cam.location=p; aim(cam,t); cam.rotation_quaternion=cam.rotation_quaternion@__import__('mathutils').Quaternion((0,0,1),math.radians(roll)); c.lens=lens; c.dof.focus_distance=(Vector(focus or t)-Vector(p)).length; c.dof.aperture_fstop=stop
def turn(x,y,r): root.rotation_euler=(math.radians(x),math.radians(y),math.radians(r))
def world(p): bpy.context.view_layer.update(); return root.matrix_world@Vector(p)
K=kinds(); G=[shape(i+1,3) for i in range(1,8)]
for g in G: g.data.materials.append(K[0]); g.hide_render=True
D=[]
def dust(n,seed,vol,size,keep=lambda p:True,vel=(-.05,.03,.02),spread=.03):
    r=np.random.default_rng(seed)
    while n:
        p=np.array([r.uniform(*a) for a in vol])
        if not keep(p): continue
        n-=1; o=bpy.data.objects.new('d',G[int(r.integers(len(G)))].data); bpy.context.collection.objects.link(o); o.material_slots[0].link='OBJECT'; o.material_slots[0].material=K[int(r.choice(4,p=[.34,.2,.3,.16]))]; o.scale=[r.uniform(*size)]*3; o.rotation_mode='AXIS_ANGLE'; w=r.normal(size=3); D.append((o,p,np.array(vel)+r.normal(size=3)*spread,w/np.linalg.norm(w),r.uniform(.3,1.6)))
def drift(t,push=0):
    for o,p,v,w,rot in D: o.location=p+v*(t+push); o.rotation_axis_angle=(rot*t+p[0]*9,*w)
E=lin('#ff5a22'); WM=(1,.86,.74)
strip=area('strip',(0,0,3),(0,0,0),.12,5,0,WM); emb=area('emb',(0,0,-3),(0,0,0),.6,5,0,E); fill=area('fill',(0,0,4),(0,0,0),2,2,0,(1,.7,.5))
exec(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'shots.py')).read()); SETUP,POSE=SHOTS[SH]; SETUP()
for f in range(F0,F1,ST):
    p=f'{OUT}/{f:04d}.exr'
    if os.path.exists(p): continue
    t=time.time(); POSE(f/30,f); s.cycles.seed=f; s.render.filepath=p; bpy.ops.render.render(write_still=True); print('DONE',f,round(time.time()-t,1),flush=True)
