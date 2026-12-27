"""HIM ON HIS OWN, over nothing, by the park's own camera and its own sun: laid over the park's pictures by cali.js, so the park does not have to be rendered again.
     MH=.../makehuman/data PYTHONPATH=lib python3 reps.py out/ 864 1536 24 0 .0333 ...      each number is a second of the opening shot; bpy as in park.py
   The posts and the bar are cut out of him where they stand in front. He has no shadow on the ground: the sun is so low that it falls behind the camera."""
import os, sys, math, time
HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,HERE); SRC=open(HERE+'/park.py').read(); __file__=HERE+'/park.py'
cut=lambda a,b:SRC[SRC.index(a):SRC.index(b)]
exec(SRC[:SRC.index('# the rest of the park, behind')]); bars=[o for o in sc.objects if o.type=='MESH']
SUNX=E('SUNX',.05); exec(cut('# ── the light: a low sun','# ── the other shots, each asked for'))
import man, bmesh, numpy as np
for o in bars: o.is_holdout=True
r.film_transparent=True; r.image_settings.color_mode='RGBA'; r.image_settings.color_depth='8'; c.use_denoising=True; c.sample_clamp_direct=2.5; c.sample_clamp_indirect=1; c.max_bounces=2
def cloth(n,col,ro,sp=.3): m,t,b=mat(n); b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=ro; b.inputs['Specular IOR Level'].default_value=sp; return m
SKINC=(.013,.0075,.005); SKIN,SHORT,SHOE,HAIR_=cloth('skin',SKINC,.40,.5),cloth('short',(.005,.004,.004),.8,.1),cloth('shoe',(.007,.006,.006),.5),cloth('hair',(.004,.003,.003),.55,.4)
# the muscles of his back, in relief: the poster's own back (BACK, which him.py makes) laid on him where it will light up, as a bump and nothing more
def soft(f):      # the shape of each muscle and not its fibres, which are cracks on a skin
    from PIL import Image, ImageFilter; import tempfile; p=os.path.join(tempfile.mkdtemp(),'b.png'); im=Image.open(f).convert('L').resize((700,843)); im.filter(ImageFilter.GaussianBlur(float(os.environ.get('SOFT',3)))).save(p); return p
def relief(m,o,V):
    f=os.environ.get('BACK'); 
    if not f: return
    X=V*np.array([1,1,1]); u=.5+X[:,0]/him.PWM; v=(him.TOPV-(X[:,2]-him.TOPZ)/him.PWM-.4281)/1.2043; uv=o.data.uv_layers.new(name='back'); li=np.array([l.vertex_index for l in o.data.loops]); uv.data.foreach_set('uv',np.stack([u[li],1-v[li]],1).astype(np.float32).ravel())
    on=np.array([man.WT[i,[k for k,b in enumerate(man.ORDER) if b.startswith(('spine','clavicle','shoulder','neck01'))]].sum()+.8*man.WT[i,[k for k,b in enumerate(man.ORDER) if b.startswith('upperarm01')]].sum() for i in used]); n=man.to_world(man.normals(man.B,man.GR['body'])*np.array([-1,1,1]))[used]; on=np.clip(on,0,1)*np.clip(-n[:,1]*2.2,0,1)
    at=o.data.attributes.new('on','FLOAT','POINT'); at.data.foreach_set('value',on.astype(np.float32))
    t=m.node_tree; b=t.nodes['Principled BSDF']; im=nd(t,'ShaderNodeTexImage'); im.image=bpy.data.images.load(soft(f)); im.extension='CLIP'; um=nd(t,'ShaderNodeUVMap'); um.uv_map='back'; t.links.new(um.outputs[0],im.inputs[0]); g=nd(t,'ShaderNodeRGBToBW'); t.links.new(im.outputs[0],g.inputs[0]); a=nd(t,'ShaderNodeAttribute'); a.attribute_name='on'
    bp=nd(t,'ShaderNodeBump'); bp.inputs['Strength'].default_value=1; bp.inputs['Distance'].default_value=E('RELIEF',.034); t.links.new(mth(t,'MULTIPLY',mth(t,'POWER',g.outputs[0],.6),a.outputs['Fac']),bp.inputs['Height']); t.links.new(bp.outputs[0],b.inputs['Normal'])
def scalp(m,o):      # and the skin of his head goes dark under his hair, by as much as there is of it
    at=o.data.attributes.new('hair','FLOAT','POINT'); at.data.foreach_set('value',np.array([float(man.sm(-.42,.0,man.crown(man.B[i]))) if man.B[i,1]>man.HD('head')[1]+.01 else 0. for i in used],np.float32))
    t=m.node_tree; b=t.nodes['Principled BSDF']; a=nd(t,'ShaderNodeAttribute'); a.attribute_name='hair'; q=mth(t,'SUBTRACT',1.,a.outputs['Fac']); on=nd(t,'ShaderNodeAttribute'); on.attribute_name='on'; t.links.new(mth(t,'MULTIPLY',q,mth(t,'ADD',mth(t,'MULTIPLY',on.outputs['Fac'],.38),.12)),b.inputs['Specular IOR Level'])      # it shines on his back alone: on the undersides of his arms, half way up, it was two pale patches
    x=nd(t,'ShaderNodeMixRGB'); x.inputs[1].default_value=(.0025,.002,.002,1); x.inputs[2].default_value=(*SKINC,1); t.links.new(q,x.inputs[0]); t.links.new(x.outputs[0],b.inputs['Base Color'])
used=sorted({i for f in man.FACES for i in f}); mp={v:i for i,v in enumerate(used)}
def make(X,F,m,sub=1):
    me=bpy.data.meshes.new('him'); me.from_pydata(X.tolist(),[],F); me.update()
    for p in me.polygons: p.use_smooth=True
    o=obj('him',me,m); o.shape_key_add(name='a'); k=o.shape_key_add(name='b'); k.value=0
    if sub: q=o.modifiers.new('s','SUBSURF'); q.levels=q.render_levels=sub
    return o,k
def hull(X):
    b=bmesh.new(); vs=[b.verts.new(v) for v in X]; b.verts.index_update(); bmesh.ops.convex_hull(b,input=vs); return [[v.index for v in f.verts] for f in b.faces]
# ── when: lift() and push() in him.py, in beats. He comes up from under the picture and has the bar on 1
sys.argv=['']; import him; from him import lift, push; assert abs(him.REACH-man.REACH)<.002, man.REACH
def state(X):
    n=X*2; k=lift(n); v=(lift(n+.05)-lift(n-.05))/.1; tau=max(0,.5-X); drop=tau*.55+4.9*tau*tau*1.05
    g=max(0,X-.5); swing=3.4*math.exp(-g*1.1)*math.sin(g*4.6) if X>.5 else 0; catch=.032*math.exp(-g*7)*math.sin(g*17) if X>.5 else 0
    # nobody is the same on both sides, or quite still: he leans and turns a degree or so, his legs come after him, and he shakes a little when it is hard
    hard=math.exp(-((k-.80)/.14)**2)*(1 if v>.02 else .35); shake=math.sin(X*61)*.6+math.sin(X*43+1)*.4
    return dict(k=max(0,k-.0035*hard*(1+shake)),sway=swing-v*2.4+1.1*math.sin(X*1.9+.4),knee=25+5*k+2.5*math.sin(X*2.3),look=mix(5,-7,k),drop=catch,lean=.75*math.sin(X*1.35+.6)+.9*hard,turn=1.3*math.sin(X*1.05+2.2)),drop
def verts(X):
    kw,drop=state(X); B_,S_,F_=man.whole(**kw); return [q-np.array([0,0,drop]) for q in (B_[used],S_,*F_)]
OBS=None
def him_(X,h):
    global OBS
    a,b_=verts(X-h),verts(X+h)
    if OBS is None: hf=[hull(q) for q in a[2:4]]; OBS=[make(a[0],[[mp[i] for i in f] for f in man.FACES],SKIN),make(a[1],man.SH_F,SHORT),make(a[2],hf[0],SHOE,0),make(a[3],hf[1],SHOE,0),make(a[4],man.HAIR_F,HAIR_,0)]; [o.data.set_sharp_from_angle(angle=.8) for o,_ in OBS[2:4]]; relief(SKIN,OBS[0][0],man.whole(1.0)[0][used]); scalp(SKIN,OBS[0][0])
    for (o,k),p,q in zip(OBS,a,b_):
        o.data.shape_keys.key_blocks[0].data.foreach_set('co',p.astype(np.float32).ravel()); k.data.foreach_set('co',q.astype(np.float32).ravel())
        if not k.id_data.animation_data: k.value=0; k.keyframe_insert('value',frame=0); k.value=1; k.keyframe_insert('value',frame=2); [setattr(kp,'interpolation','LINEAR') for fc in curves(k.id_data) for kp in fc.keyframe_points]
        o.data.update()
def curves(d):
    a=d.animation_data.action
    try: return list(a.fcurves)
    except AttributeError: return [f for l in a.layers for s in l.strips for cb in s.channelbags for f in cb.fcurves]
# light along both his edges, from behind him, so that he has a shape and is not cut out of paper. Only he is there to be lit by it
for q in (-1,1):
    l=bpy.data.lights.new('edge','AREA'); l.shape='RECTANGLE'; l.size=.5; l.size_y=2.4; l.color=(1,.27,.065); l.energy=E('EDGE',22); o=bpy.data.objects.new('edge',l); sc.collection.objects.link(o); o.location=(q*2.1,1.5,2.2); o.rotation_euler=(Vector((q*.12,-.15,1.85))-o.location).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False
for q in (-1,1):      # and a very little across his back, to show there is muscle on it
    l=bpy.data.lights.new('side','AREA'); l.shape='RECTANGLE'; l.size=.4; l.size_y=1.6; l.color=(1,.30,.08); l.energy=E('SIDE',12)*(1 if q<0 else .7); o=bpy.data.objects.new('side',l); sc.collection.objects.link(o); o.location=(q*2.3,-1.0,2.9); o.rotation_euler=(Vector((0,-.25,2.05))-o.location).to_track_quat('-Z','Y').to_euler(); o.visible_camera=False
H_=.36/30; W_=r.resolution_x
for X in XS:
    f='%s%07.4f.png'%(OUT,X)
    if os.path.exists(f): continue
    T0=time.time(); blur=X<4.15; r.use_motion_blur=blur; cam.animation_data_clear()
    for fr,x in ((0,X-H_),(2,X+H_),(1,X)) if blur else ((1,X),):
        pose(x)
        if fr!=1:
            for q in ('location','rotation_quaternion'): cam.keyframe_insert(q,frame=fr)
    him_(X,H_ if blur else 0); fl.energy*=E('FILL',.10); bg.inputs[1].default_value*=E('AMB',.2); sl.energy*=E('RIM',2.6); cam_.dof.aperture_fstop*=5
    x,y,z,bx,by,_=push(X*2); px,py=bx+(540-x)/z,by+(960-y)/z; cam_.lens*=z; cam_.shift_x=z*(px-540)/1920; cam_.shift_y=-z*(py-960)/1920      # as near as the camera is by then, so that he is as sharp at the end as at the start
    sc.frame_set(1); r.filepath=f; bpy.ops.render.render(write_still=True); print('HIM',X,round(time.time()-T0,1),flush=True)
