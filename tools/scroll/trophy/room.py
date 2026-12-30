"""THE TROPHY ROOM (Blender, Cycles): a black hall, a stone plinth each side, and the app's own medals on them (export.js), each under one light.
     M=<export.js's folder> PYTHONPATH=lib python3 room.py out/ 720 1280 24 hall ...      the named pictures in SHOTS
     ... room.py film/ 648 1152 12 0 1 2 ...      the walk down the hall, by frame, 30 a second. A frame already there is skipped, so it can be stopped and started, and two can share it"""
import bpy, sys, math, random, os, json, base64, tempfile, time
import numpy as np
from mathutils import Vector, Matrix
A=sys.argv[1:]; OUT,W,H,SPP=A[0],int(A[1]),int(A[2]),int(A[3]); WANT=A[4:]; DIR=os.environ['M']; TMP=tempfile.mkdtemp()
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
import addon_utils; addon_utils.enable('cycles'); sc.render.engine='CYCLES'
c=sc.cycles; c.device='CPU'; c.samples=SPP; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.max_bounces=6; c.diffuse_bounces=2; c.glossy_bounces=4; c.transparent_max_bounces=8; c.caustics_reflective=c.caustics_refractive=False; c.sample_clamp_indirect=3; c.sample_clamp_direct=12
r=sc.render; r.resolution_x,r.resolution_y=W,H; r.use_persistent_data=True; r.threads_mode='FIXED'; r.threads=int(os.environ.get('TH','4')); r.image_settings.file_format='PNG'
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=float(os.environ.get('EV','0'))
random.seed(5)
def mat(n): m=bpy.data.materials.new(n); m.use_nodes=True; return m,m.node_tree,m.node_tree.nodes['Principled BSDF']
def nd(t,k,**v):
    n=t.nodes.new(k)
    for a,b in v.items(): setattr(n,a,b)
    return n
def link(o,to=None): (to or sc.collection).objects.link(o); return o
# ── the medals
def image(p,data=False):
    if p['png'] not in image.d:
        f=TMP+'/%d.png'%len(image.d); open(f,'wb').write(base64.b64decode(p['png'].split(',')[1])); im=bpy.data.images.load(f); im.colorspace_settings.name='Non-Color' if data else 'sRGB'; image.d[p['png']]=im
    return image.d[p['png']]
image.d={}
def tex(t,p,data=False):
    n=nd(t,'ShaderNodeTexImage'); n.image=image(p,data); mp=nd(t,'ShaderNodeMapping'); uv=nd(t,'ShaderNodeUVMap'); uv.uv_map='uv'; f=1 if p['flip'] else -1
    mp.inputs['Scale'].default_value=(p['rep'][0],p['rep'][1]*f,1); mp.inputs['Location'].default_value=(p['off'][0],p['off'][1] if f>0 else 1-p['off'][1],0); t.links.new(uv.outputs[0],mp.inputs[0]); t.links.new(mp.outputs[0],n.inputs[0]); return n.outputs[0]
def material(id,k,m):
    m={**dict.fromkeys('c metal rough coat coatR em emI op tr vc flat map emMap nMap nS u uo'.split()),**m}
    M,t,b=mat('%s-%d'%(id,k)); col=[max(0,min(1,x)) for x in (m['c'] or m['u'] or (1,1,1))]; src=None
    if m['type']=='ShaderMaterial':      # the flame, or glass
        if id=='st52':
            g=nd(t,'ShaderNodeNewGeometry'); s=nd(t,'ShaderNodeSeparateXYZ'); tc=nd(t,'ShaderNodeTexCoord'); t.links.new(tc.outputs['Object'],s.inputs[0]); rg=nd(t,'ShaderNodeMapRange'); rg.inputs[1].default_value=-.45; rg.inputs[2].default_value=1.05; t.links.new(s.outputs[2],rg.inputs[0]); lw=nd(t,'ShaderNodeLayerWeight'); lw.inputs[0].default_value=.35; ad=nd(t,'ShaderNodeMath',operation='ADD'); t.links.new(rg.outputs[0],ad.inputs[0]); t.links.new(lw.outputs['Facing'],ad.inputs[1]); mu=nd(t,'ShaderNodeMath',operation='MULTIPLY'); mu.inputs[1].default_value=.62; t.links.new(ad.outputs[0],mu.inputs[0])
            cr=nd(t,'ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].color=(1,.50,.07,1); e[1].color=(.62,.045,.003,1); x=e.new(.42); x.color=(.95,.13,.008,1); t.links.new(mu.outputs[0],cr.inputs[0]); em=nd(t,'ShaderNodeEmission'); em.inputs[1].default_value=1.5; t.links.new(cr.outputs[0],em.inputs[0]); t.links.new(em.outputs[0],t.nodes['Material Output'].inputs[0]); return M
        b.inputs['Base Color'].default_value=(*col,1); b.inputs['Alpha'].default_value=.12; b.inputs['Roughness'].default_value=.05; return M
    if m['map']: src=tex(t,m['map'])
    if m['vc']:
        a=nd(t,'ShaderNodeVertexColor'); a.layer_name='col'
        if src: x=nd(t,'ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY'); x.inputs[0].default_value=1; t.links.new(src,x.inputs[6]); t.links.new(a.outputs[0],x.inputs[7]); src=x.outputs[2]
        else: src=a.outputs[0]
    if src and min(col)<.995: x=nd(t,'ShaderNodeMix',data_type='RGBA',blend_type='MULTIPLY'); x.inputs[0].default_value=1; t.links.new(src,x.inputs[6]); x.inputs[7].default_value=(*col,1); src=x.outputs[2]
    if src: t.links.new(src,b.inputs['Base Color'])
    else: b.inputs['Base Color'].default_value=(*col,1)
    if m['type']=='MeshBasicMaterial':
        b.inputs['Emission Strength'].default_value=1.2
        if src: t.links.new(src,b.inputs['Emission Color'])
        else: b.inputs['Emission Color'].default_value=(*col,1)
    b.inputs['Metallic'].default_value=m['metal'] or 0; b.inputs['Roughness'].default_value=max(.12,m['rough'] if m['rough'] is not None else .5); b.inputs['Coat Weight'].default_value=(m['coat'] or 0); b.inputs['Coat Roughness'].default_value=max(.05,m['coatR'] or 0)
    if m['em'] and max(m['em'])>0 and m['type']!='MeshBasicMaterial':
        b.inputs['Emission Strength'].default_value=(m['emI'] or 1)*.8
        if m['emMap']: t.links.new(tex(t,m['emMap']),b.inputs['Emission Color'])
        else: b.inputs['Emission Color'].default_value=(*[min(1,x) for x in m['em']],1)
    if m['nMap']: n=nd(t,'ShaderNodeNormalMap'); n.uv_map='uv'; n.inputs[0].default_value=(m['nS'] or 1)*.8; t.links.new(tex(t,m['nMap'],True),n.inputs[1]); t.links.new(n.outputs[0],b.inputs['Normal'])
    if m['tr'] and m['op'] is not None and m['op']<1: b.inputs['Alpha'].default_value=m['op']
    return M
def medal(id):
    J=json.load(open('%s/%s.json'%(DIR,id))); B=open('%s/%s.bin'%(DIR,id),'rb').read(); e=link(bpy.data.objects.new(id,None)); Ms=[material(id,k,m) for k,m in enumerate(J['mats'])]; lo,hi=np.full(3,9e9),np.full(3,-9e9)
    get=lambda a,ty,w:np.frombuffer(B,ty,a[1],a[0]).reshape(-1,w)
    for p in J['parts']:
        P=get(p['pos'],np.float32,3); I=get(p['idx'],np.uint32,3).astype(np.int32)
        if P[I[:,0],2].min()<-6: I=I[P[I[:,0],2]>-6]      # things the app keeps out of sight behind its camera
        if not len(I): continue
        us=np.unique(I); q=P[us]; lo=np.minimum(lo,q.min(0)); hi=np.maximum(hi,q.max(0)); mp=np.zeros(len(P),np.int32); mp[us]=np.arange(len(us)); I=mp[I]
        me=bpy.data.meshes.new(id); me.vertices.add(len(us)); me.vertices.foreach_set('co',np.stack([q[:,0],-q[:,2],q[:,1]],1).ravel()); me.loops.add(I.size); me.loops.foreach_set('vertex_index',I.ravel()); me.polygons.add(len(I)); me.polygons.foreach_set('loop_start',np.arange(0,I.size,3)); me.polygons.foreach_set('loop_total',np.full(len(I),3)); me.update(calc_edges=True)
        if p['uv']: l=me.uv_layers.new(name='uv'); l.data.foreach_set('uv',get(p['uv'],np.float32,2)[us][I.ravel()].ravel())
        if p['vc']: v=get(p['vc'],np.float32,3)[us]; a=me.color_attributes.new('col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.concatenate([v,np.ones((len(v),1),np.float32)],1).ravel())
        if p['nor'] and not J['mats'][p['m']].get('flat'): n=get(p['nor'],np.float32,3)[us]; me.polygons.foreach_set('use_smooth',np.ones(len(I),bool)); me.normals_split_custom_set_from_vertices(np.stack([n[:,0],-n[:,2],n[:,1]],1))
        me.materials.append(Ms[p['m']]); o=link(bpy.data.objects.new(id,me)); o.parent=e
    e['lo']=float(lo[1]); e['h']=float(hi[1]-lo[1]); e['w']=float(hi[0]-lo[0]); return e
# ── the hall
def noise(t,s,d=5,ro=.6):
    n=nd(t,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=s; n.inputs['Detail'].default_value=d; n.inputs['Roughness'].default_value=ro; g=nd(t,'ShaderNodeNewGeometry'); t.links.new(g.outputs['Position'],n.inputs['Vector']); return n.outputs[0]
def rng(t,v,a,b,lo=.35,hi=.65):
    n=nd(t,'ShaderNodeMapRange'); n.inputs[1].default_value=lo; n.inputs[2].default_value=hi; n.inputs[3].default_value=a; n.inputs[4].default_value=b; t.links.new(v,n.inputs[0]); return n.outputs[0]
M_f,t,b=mat('floor'); b.inputs['Base Color'].default_value=(.010,.009,.009,1); t.links.new(rng(t,noise(t,1.1),.07,.20),b.inputs['Roughness']); b.inputs['Specular IOR Level'].default_value=.6
M_s,t,b=mat('stone'); v=noise(t,.75,6,.55); cr=nd(t,'ShaderNodeValToRGB'); e=cr.color_ramp.elements; e[0].position=.488; e[0].color=(.009,.0085,.0085,1); e[1].position=.512; e[1].color=(.009,.0085,.0085,1); x=e.new(.50); x.color=(.055,.044,.036,1); t.links.new(v,cr.inputs[0]); t.links.new(cr.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=.22; b.inputs['Coat Weight'].default_value=.6; b.inputs['Coat Roughness'].default_value=.08
M_g,t,b=mat('gold'); b.inputs['Base Color'].default_value=(1,.55,.17,1); b.inputs['Metallic'].default_value=1; b.inputs['Roughness'].default_value=.24
M_w,t,b=mat('wall'); b.inputs['Base Color'].default_value=(.020,.017,.016,1); b.inputs['Roughness'].default_value=.55
M_e,t,b=mat('ember'); b.inputs['Base Color'].default_value=(0,0,0,1); b.inputs['Emission Color'].default_value=(1,.17,.032,1); GLOW=b.inputs['Emission Strength']; GLOW.default_value=5
M_l,t,b=mat('lamp'); b.inputs['Base Color'].default_value=(.01,.01,.01,1); b.inputs['Roughness'].default_value=.4
def box(m,sx,sy,sz,x,y,z,bv=.0):
    bpy.ops.mesh.primitive_cube_add(size=1,location=(x,y,z)); o=bpy.context.object; o.scale=(sx,sy,sz); bpy.ops.object.transform_apply(scale=True); o.data.materials.append(m)
    if bv: q=o.modifiers.new('b','BEVEL'); q.width=bv; q.segments=3
    return o
L=64; X=2.2; PH=2.15; GAP=4.3; WX=4.5; HT=11
box(M_f,30,L*2,.2,0,L*.5,-.1)
for s in (-1,1):
    box(M_w,.3,L*2,HT*2,s*(WX+.15),L*.5,HT)
    for i in range(60): box(M_w,.16,.24,HT*2,s*(WX-.04),-6+i*1.3,HT,.05)       # ribs, so a light has something to run down
END=GAP*6+8; box(M_w,20,.3,HT*2,0,END,HT); 
DW=4.4; DH=DW*2.163; DR=DW*.14; DZ=.55
def door():
    """the light at the end: the outline of the phone's screen, 1 to 2.163, corners and all"""
    pts=[]
    for cx,cy,a0 in ((1,1,0),(-1,1,90),(-1,-1,180),(1,-1,270)): pts+=[(cx*(DW/2-DR)+math.cos(math.radians(a0+k*7.5))*DR,DZ+DH/2+cy*(DH/2-DR)+math.sin(math.radians(a0+k*7.5))*DR) for k in range(13)]
    cu=bpy.data.curves.new('door','CURVE'); cu.dimensions='3D'; cu.bevel_depth=.045; sp=cu.splines.new('POLY'); sp.points.add(len(pts)-1); sp.use_cyclic_u=True
    for q,(x,z) in zip(sp.points,pts): q.co=(x,END-.32,z,1)
    cu.materials.append(M_e); link(bpy.data.objects.new('door',cu))
door()
def beam(x,y,z0,z1,r0,r1):
    """the light in the air under a lamp: a soft shell, brightest near the lamp and gone at its edge"""
    v=[];f=[];n=64
    for k,(z,q) in enumerate(((z1,r1),(z0,r0))): v+=[(math.cos(i/n*math.tau)*q,math.sin(i/n*math.tau)*q,z) for i in range(n)]
    f=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]; me=bpy.data.meshes.new('beam'); me.from_pydata(v,[],f)
    for p in me.polygons: p.use_smooth=True
    m=bpy.data.materials.new('beam'); m.use_nodes=True; t=m.node_tree; t.nodes.clear(); o_=nd(t,'ShaderNodeOutputMaterial'); em=nd(t,'ShaderNodeEmission'); em.inputs[0].default_value=(1,.78,.58,1); tr=nd(t,'ShaderNodeBsdfTransparent'); ad=nd(t,'ShaderNodeAddShader'); t.links.new(em.outputs[0],ad.inputs[0]); t.links.new(tr.outputs[0],ad.inputs[1]); t.links.new(ad.outputs[0],o_.inputs[0])
    lw=nd(t,'ShaderNodeLayerWeight'); lw.inputs[0].default_value=.5; iv=nd(t,'ShaderNodeMath',operation='SUBTRACT'); iv.inputs[0].default_value=1; t.links.new(lw.outputs['Facing'],iv.inputs[1]); pw=nd(t,'ShaderNodeMath',operation='POWER'); pw.inputs[1].default_value=2.6; t.links.new(iv.outputs[0],pw.inputs[0]); tc=nd(t,'ShaderNodeTexCoord'); s=nd(t,'ShaderNodeSeparateXYZ'); t.links.new(tc.outputs['Object'],s.inputs[0]); mr=nd(t,'ShaderNodeMapRange'); mr.inputs[1].default_value=z0; mr.inputs[2].default_value=z1; t.links.new(s.outputs[2],mr.inputs[0]); p2=nd(t,'ShaderNodeMath',operation='POWER'); p2.inputs[1].default_value=1.7; t.links.new(mr.outputs[0],p2.inputs[0]); mu=nd(t,'ShaderNodeMath',operation='MULTIPLY'); t.links.new(pw.outputs[0],mu.inputs[0]); t.links.new(p2.outputs[0],mu.inputs[1]); k=nd(t,'ShaderNodeMath',operation='MULTIPLY'); t.links.new(mu.outputs[0],k.inputs[0]); t.links.new(k.outputs[0],em.inputs[1])
    me.materials.append(m); o=link(bpy.data.objects.new('beam',me)); o.location=(x,y,0); o.visible_shadow=False; o.visible_diffuse=False; return k.inputs[1]
def spot(loc,aim,W_,col,ang,size,blend=.7):
    ld=bpy.data.lights.new('s','SPOT'); ld.energy=W_; ld.color=col; ld.spot_size=math.radians(ang); ld.spot_blend=blend; ld.shadow_soft_size=size; o=link(bpy.data.objects.new('s',ld)); o.location=loc; o.rotation_euler=(Vector(aim)-Vector(loc)).to_track_quat('-Z','Y').to_euler(); return ld
ST=[]
def stand(i,id,x=None,y=None):
    s=-1 if i%2==0 else 1; x=s*X if x is None else x; y=i//2*GAP+(GAP/2 if i%2 else 0) if y is None else y
    box(M_s,1.5,1.5,PH-.12,x,y,PH/2-.06,.03); box(M_g,1.44,1.44,.05,x,y,PH-.095); box(M_s,1.62,1.62,.09,x,y,PH-.025,.02); box(M_s,1.66,1.66,.16,x,y,.08,.03); top=PH+.02
    if id: e=medal(id); k=1.78/max(e['w']*.86,e['h']*.98); e.scale=(k,k,k); e.location=(x,y,top-e['lo']*k); e.rotation_euler[2]=math.radians(-s*24); 
    else: e=None
    bpy.ops.mesh.primitive_cylinder_add(radius=.16,depth=.42,location=(x,y-.5,HT-1.1)); bpy.context.object.data.materials.append(M_l)
    key=spot((x-s*.35,y-1.5,HT-1.4),(x,y,PH+.5),1,(1,.89,.76),17,.10); fill=spot((x-s*2.6,y-4.2,PH+2.1),(x,y,PH+.75),1,(1,.93,.86),26,.55,1); rim=spot((x+s*1.5,y+2.0,PH+2.4),(x,y,PH+.9),1,(1,.40,.13),44,.22,1)
    bm=beam(x-s*.12,y-.5,PH+.1,HT-1.3,1.05,.17); fill_=fill
    def on(v):
        key.energy=13500*v; fill.energy=1150*v; rim.energy=900*v; bm.default_value=.060*v
    on(0); ST.append({'x':x,'y':y,'s':s,'on':on,'e':e}); return ST[-1]
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.0012,.0010,.0010,1)
cam_=bpy.data.cameras.new('c'); cam=link(bpy.data.objects.new('c',cam_)); sc.camera=cam; cam_.sensor_fit='VERTICAL'; cam_.sensor_height=24; cam_.dof.use_dof=True; cam_.clip_end=200
def look(eye,aim,fov,foc=None,f=.9):
    cam.location=eye; cam.rotation_euler=(Vector(aim)-Vector(eye)).to_track_quat('-Z','Y').to_euler(); cam_.lens=12/math.tan(math.radians(fov)/2); cam_.dof.focus_distance=foc or (Vector(aim)-Vector(eye)).length; cam_.dof.aperture_fstop=f*cam_.lens/40
if __name__=='__main__':
    ROW=os.environ.get('ROW','sq5,oh7,st52,v1m,sq11,leviathan,v10m,fb7,ouroboros,v5m,rp500k,drakefire').split(',')
    for i,k in enumerate(ROW): stand(i,k if k!='-' else None)
    def at(i): return ST[i]
    SHOTS={'hall':lambda:(look((0,-11.4,5.3),(0,8,3.95),46,17,2.2),[s['on'](1) for s in ST]),
      'first':lambda:(look((-.35,-9.4,3.35),(-1.25,0,4.15),42,9.6,1.2),[s['on'](1 if n==0 else 0) for n,s in enumerate(ST)])}
    for i in range(len(ST)): SHOTS['near%d'%i]=lambda i=i:(look((ST[i]['x']-ST[i]['s']*1.9,ST[i]['y']-7.4,3.35),(ST[i]['x']-ST[i]['s']*.12,ST[i]['y'],3.75),34,7.5,.55),[s['on'](1) for s in ST])
    # ── THE WALK: one light, the hall, the rare ones, the doorway that is the phone. One move from start to end
    LEN=12.0
    def pose(i,d=0): s=ST[i]; return [s['x']-s['s']*1.9,s['y']-7.4+d,3.35, s['x']-s['s']*.12,s['y'],3.75, 34, 7.5-d]
    dy=END-.32; cz=DZ+DH/2; DD=DH/(505*2.163/1920)/2/math.tan(math.radians(23))     # stop where the doorway is as big as the phone will be: 505 across of 1080
    WALK=[(0,[-.35,-9.9,3.35,-1.25,0,4.15,42,9.9]),(2.3,[-.35,-9.3,3.40,-1.2,0,4.2,42,9.4]),(3.7,[0,-12.6,5.4,0,8,4.05,47,15.5]),(4.7,[0,-11.9,5.35,0,8,4.05,47,15]),
      (5.9,pose(4,-.25)),(6.9,pose(4,.35)),(7.7,pose(6,-.25)),(8.7,pose(6,.35)),(9.4,pose(8,-.25)),(10.3,pose(8,.30)),(12.0,[0,dy-DD,cz,0,dy,cz,46,DD])]
    def path(t):
        """through every pose without stopping short or running past it"""
        T=[k[0] for k in WALK]; i=0
        while i<len(T)-2 and t>=T[i+1]: i+=1
        h=[T[k+1]-T[k] for k in range(len(T)-1)]; u=max(0,min(1,(t-T[i])/h[i])); out=[]
        for c_ in range(8):
            V=[k[1][c_] for k in WALK]; d=[(V[k+1]-V[k])/h[k] for k in range(len(h))]
            m=lambda k:0 if k in(0,len(T)-1) or d[k-1]*d[k]<=0 else 3*(h[k-1]+h[k])/((2*h[k]+h[k-1])/d[k-1]+(h[k]+2*h[k-1])/d[k])
            out.append((2*u**3-3*u*u+1)*V[i]+(u**3-2*u*u+u)*h[i]*m(i)+(-2*u**3+3*u*u)*V[i+1]+(u**3-u*u)*h[i]*m(i+1))
        return out
    def strike(t,t0):
        """a lamp struck: it catches, dips, and settles"""
        x=t-t0
        if x<=0: return 0
        return .75*min(1,x/.04) if x<.07 else .18 if x<.13 else 1+.35*math.exp(-(x-.13)*6)
    ss=lambda x,a,b:(lambda q:q*q*(3-2*q))(max(0,min(1,(x-a)/(b-a))))
    LIT=[.55]+[2.75+.13*k for k in range(11)]; R0=[s['e'].rotation_euler[2] if s['e'] else 0 for s in ST]
    def walk(t):
        k=path(t); look(k[0:3],k[3:6],k[6],k[7],1.5-.95*ss(t,4.7,5.9)+1.6*ss(t,10.5,11.8)); GLOW.default_value=5*ss(t,.05,.9)*(1-.5*ss(t,11.0,11.9))
        for n,s in enumerate(ST):
            s['on'](strike(t,LIT[n])*(1-ss(t,10.55+.05*n,10.95+.05*n)))
            if s['e']: s['e'].rotation_euler[2]=R0[n]+math.radians(9*math.sin((t-7+n*.4)*.5))
    if WANT and WANT[0].isdigit():
        for q in map(int,WANT):
            f='%s%04d.png'%(OUT,q)
            if os.path.exists(f): continue
            T0=time.time(); walk(q/30); r.filepath=f[:-4]+'.tmp.png'; bpy.ops.render.render(write_still=True); os.replace(f[:-4]+'.tmp.png',f); print('FRAME',q,round(time.time()-T0,1),flush=True)
        sys.exit()
    for n in WANT:
        for s in ST: s['on'](0)
        T0=time.time(); SHOTS[n](); r.filepath=OUT+n+'.png'; bpy.ops.render.render(write_still=True); print('SHOT',n,round(time.time()-T0,1),flush=True)
