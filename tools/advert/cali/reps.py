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
r.film_transparent=True; r.image_settings.color_mode='RGBA'; r.image_settings.color_depth='8'; c.use_denoising=False; c.sample_clamp_direct=2.5; c.sample_clamp_indirect=1; c.max_bounces=2
def cloth(n,col,ro,sp=.3): m,t,b=mat(n); b.inputs['Base Color'].default_value=(*col,1); b.inputs['Roughness'].default_value=ro; b.inputs['Specular IOR Level'].default_value=sp; return m
SKIN,SHORT,SHOE=cloth('skin',(.011,.0065,.0045),.42,.5),cloth('short',(.005,.004,.004),.8,.1),cloth('shoe',(.007,.006,.006),.5)
used=sorted({i for f in man.FACES for i in f}); mp={v:i for i,v in enumerate(used)}
def make(X,F,m,sub=1):
    me=bpy.data.meshes.new('him'); me.from_pydata(X.tolist(),[],F); me.update()
    for p in me.polygons: p.use_smooth=True
    o=obj('him',me,m); o.shape_key_add(name='a'); k=o.shape_key_add(name='b'); k.value=0
    if sub: q=o.modifiers.new('s','SUBSURF'); q.levels=q.render_levels=sub
    return o,k
def hull(X):
    b=bmesh.new(); vs=[b.verts.new(v) for v in X]; b.verts.index_update(); bmesh.ops.convex_hull(b,input=vs); return [[v.index for v in f.verts] for f in b.faces]
# ── when: in beats, two to the second. He comes up from under the picture and has the bar on 1. He hangs from it while the words land, then two strict ones, his chin over it a little past 4 and on 7, a moment held at the top and let down slower than he went up;
# and he is on his way down, all of him between the posts, as the light takes him on 8. On 3 the camera is still so near that his head is in the words
KS=[(1.0,0),(2.95,0),(4.2,1),(4.48,1),(5.8,0),(5.9,0),(7.0,1),(7.2,1),(8.6,0),(9,0)]
def lift(n):
    for (a,x),(b_,y) in zip(KS,KS[1:]):
        if a<=n<=b_:
            u=(n-a)/(b_-a); u=u*u*(3-2*u); return x+(y-x)*u
    return 0
def state(X):
    n=X*2; k=lift(n); v=(lift(n+.05)-lift(n-.05))/.1; tau=max(0,.5-X); drop=tau*.55+4.9*tau*tau*1.05
    g=max(0,X-.5); swing=2.6*math.exp(-g*2.2)*math.sin(g*5.6) if X>.5 else 0; catch=.030*math.exp(-g*7)*math.sin(g*17) if X>.5 else 0
    return dict(k=k,sway=swing-v*.7,look=-6*k,drop=catch),drop
def verts(X):
    kw,drop=state(X); B_,S_,F_=man.whole(**kw); return [q-np.array([0,0,drop]) for q in (B_[used],S_,*F_)]
OBS=None
def him(X,h):
    global OBS
    a,b_=verts(X-h),verts(X+h)
    if OBS is None: hf=[hull(q) for q in a[2:]]; OBS=[make(a[0],[[mp[i] for i in f] for f in man.FACES],SKIN),make(a[1],man.SH_F,SHORT),make(a[2],hf[0],SHOE,0),make(a[3],hf[1],SHOE,0)]; [o.data.set_sharp_from_angle(angle=.8) for o,_ in OBS[2:]]
    for (o,k),p,q in zip(OBS,a,b_):
        o.data.shape_keys.key_blocks[0].data.foreach_set('co',p.astype(np.float32).ravel()); k.data.foreach_set('co',q.astype(np.float32).ravel())
        if not k.id_data.animation_data: k.value=0; k.keyframe_insert('value',frame=0); k.value=1; k.keyframe_insert('value',frame=2); [setattr(kp,'interpolation','LINEAR') for fc in curves(k.id_data) for kp in fc.keyframe_points]
        o.data.update()
def curves(d):
    a=d.animation_data.action
    try: return list(a.fcurves)
    except AttributeError: return [f for l in a.layers for s in l.strips for cb in s.channelbags for f in cb.fcurves]
H_=.55/30
if os.environ.get('STILL'):      # him at the top of the second one, four times as large, for the camera to go in to his back: STILL=1 ... reps.py out/ 1600 3760 16 3.5
    X=XS[0]; pose(X); bx,by=[v*q for v,q in zip(seen((0,-.2,2.09)),(1080,1920))]; r.use_motion_blur=False; him(X,0); fl.energy*=E('FILL',.10); bg.inputs[1].default_value*=E('AMB',.2); sl.energy*=E('RIM',2.6); cam_.dof.aperture_fstop*=6
    w0,h0=400,940; cx,cy=bx,by-330+h0/2; cam_.lens*=1920/h0; cam_.shift_x=(cx-540)/h0; cam_.shift_y=-(cy-960)/h0      # a window on the picture, w0 by h0 of its points
    r.filepath='%sstill.png'%OUT; bpy.ops.render.render(write_still=True); XS=[]
for X in XS:
    f='%s%07.4f.png'%(OUT,X)
    if os.path.exists(f): continue
    T0=time.time(); r.use_motion_blur=True
    for fr,x in ((0,X-H_),(2,X+H_),(1,X)):
        pose(x)
        if fr!=1:
            for q in ('location','rotation_quaternion'): cam.keyframe_insert(q,frame=fr)
    him(X,H_); fl.energy*=E('FILL',.10); bg.inputs[1].default_value*=E('AMB',.16); sl.energy*=E('RIM',2.6); cam_.dof.aperture_fstop*=2.6; sc.frame_set(1); r.filepath=f; bpy.ops.render.render(write_still=True); print('HIM',X,round(time.time()-T0,1),flush=True)
