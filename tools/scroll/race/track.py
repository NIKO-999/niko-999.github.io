"""THE RACE, at dusk: ../track/scene.py's track under one ember glow, five plates, everybody's goal five days. Maya has closed her lap, then Chris 4, Jordan 3, You 2, Riley 1: the same fifths as app.js's Friends screen.
     python3 -m pip install --target lib bpy==5.2.6          # needs Python 3.13
     PYTHONPATH=lib EV=.75 TH=2 python3 track.py -- film/ 720 1280 14 72 73 ... 296        # the frames wanted, by number; two at once share four cores, about half a minute a frame
   X.json (plan.js) says where the scene is on each frame. The owner cut the film to open on frame 72."""
import bpy, sys, math, random, os
from mathutils import Vector, Matrix, Quaternion
A=sys.argv[sys.argv.index('--')+1:] if '--' in sys.argv else sys.argv[1:]
OUT,W,H,SPP=A[0],int(A[1]),int(A[2]),int(A[3]); XS=[float(x) for x in A[4:]]
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
import addon_utils; addon_utils.enable('cycles'); sc.render.engine='CYCLES'
c=sc.cycles; c.device='CPU'; c.samples=SPP; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.max_bounces=5; c.diffuse_bounces=2; c.glossy_bounces=2; c.transparent_max_bounces=6; c.caustics_reflective=c.caustics_refractive=False; c.sample_clamp_indirect=4
r=sc.render; r.resolution_x,r.resolution_y=W,H; r.use_persistent_data=True; r.threads_mode='FIXED'; r.threads=int(os.environ.get('TH','4')); r.image_settings.file_format='PNG'
sc.view_settings.view_transform='AgX'; sc.view_settings.look='AgX - Medium High Contrast'; sc.view_settings.exposure=float(os.environ.get('EV','0'))
random.seed(4)
def mat(name): m=bpy.data.materials.new(name); m.use_nodes=True; return m,m.node_tree,m.node_tree.nodes['Principled BSDF']
def nd(t,k,**v):
    n=t.nodes.new(k)
    for a,b in v.items(): setattr(n,a,b)
    return n
def noise(t,sc_,det=4,co=None,rough=.55):
    n=nd(t,'ShaderNodeTexNoise'); n.inputs['Scale'].default_value=sc_; n.inputs['Detail'].default_value=det; n.inputs['Roughness'].default_value=rough
    if co: t.links.new(co,n.inputs['Vector'])
    return n.outputs['Fac'] if 'Fac' in n.outputs else n.outputs[0]
def ramp(t,f,*st):
    n=nd(t,'ShaderNodeValToRGB'); e=n.color_ramp.elements
    while len(e)<len(st): e.new(.5)
    for q,(p,col) in zip(e,st): q.position=p; q.color=(*col,1)
    t.links.new(f,n.inputs[0]); return n.outputs[0]
def mixc(t,f,a,b,mode='MIX'):
    n=nd(t,'ShaderNodeMix',data_type='RGBA',blend_type=mode)
    for s,v in ((0,f),(6,a),(7,b)):
        if hasattr(v,'links'): t.links.new(v,n.inputs[s])
        else: n.inputs[s].default_value=v if s==0 else (*v,1)
    return n.outputs[2]
def mth(t,op,a,b=None,cl=False):
    n=nd(t,'ShaderNodeMath',operation=op,use_clamp=cl)
    for i,v in enumerate((a,b)):
        if v is None: continue
        if hasattr(v,'links'): t.links.new(v,n.inputs[i])
        else: n.inputs[i].default_value=v
    return n.outputs[0]
def bump(t,b,h,s,d):
    n=nd(t,'ShaderNodeBump'); n.inputs['Strength'].default_value=s; n.inputs['Distance'].default_value=d; t.links.new(h,n.inputs['Height']); t.links.new(n.outputs[0],b.inputs['Normal'])
def obj(name,me,m=None,loc=(0,0,0)):
    o=bpy.data.objects.new(name,me); sc.collection.objects.link(o); o.location=loc
    if m: me.materials.append(m)
    return o
def ring(name,r0,r1,m,z,a0=0,a1=math.tau,n=360,nr=1):
    v=[];f=[]
    for i in range(n+1):
        a=a0+(a1-a0)*i/n
        for j in range(nr+1): q=r0+(r1-r0)*j/nr; v.append((math.sin(a)*q,math.cos(a)*q,z))
    for i in range(n):
        for j in range(nr): k=i*(nr+1)+j; f.append((k,k+1,k+nr+2,k+nr+1))
    me=bpy.data.meshes.new(name); me.from_pydata(v,[],f); me.update(); return obj(name,me,m)
geo=lambda t:nd(t,'ShaderNodeNewGeometry').outputs['Position']
# the running surface: chips of red rubber
def rubber(t,b):
    P=geo(t); v=nd(t,'ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=26; t.links.new(P,v.inputs['Vector'])
    chip=ramp(t,v.outputs['Color'],(0,(.20,.040,.024)),(.5,(.34,.075,.043)),(1,(.46,.13,.08))); big=noise(t,.35,5,P); wear=noise(t,2.2,6,P)
    k=mixc(t,1,chip,ramp(t,big,(.3,(.80,.80,.80)),(.7,(1.12,1.08,1.05))),'MULTIPLY'); k=mixc(t,1,k,ramp(t,wear,(.35,(.86,.86,.86)),(.65,(1.08,1.08,1.08))),'MULTIPLY')
    b.inputs['Roughness'].default_value=.78; hh=mth(t,'ADD',mth(t,'MULTIPLY',v.outputs['Distance'],.8),mth(t,'MULTIPLY',noise(t,60,3,P),.35)); bump(t,b,hh,.55,.03); return P,k
M_tr,t,b=mat('track'); P,k=rubber(t,b); t.links.new(k,b.inputs['Base Color']); ring('track',1.86,12.78,M_tr,0,nr=4)
M_ln,t,b=mat('line'); P,k=rubber(t,b); w=noise(t,14,6,P,.7); t.links.new(mixc(t,mth(t,'MULTIPLY',mth(t,'SUBTRACT',w,.30,),7,True),k,(.80,.79,.76)),b.inputs['Base Color'])
for i in range(6): R=1.94+i*2.152; ring('l',R-.05,R+.05,M_ln,.004)
def bar(a,r0,r1,w): 
    me=bpy.data.meshes.new('b'); me.from_pydata([(-w,r0,.0045),(w,r0,.0045),(w,r1,.0045),(-w,r1,.0045)],[],[(0,1,2,3)]); o=obj('b',me,M_ln); o.rotation_euler[2]=-a
bar(0,1.9,12.75,.07)
for i in range(5):
    for j in range(1,8): R=1.94+i*2.152; bar(j*math.tau/8,R,R+.30,.035)
# concrete kerb each side
M_k,t,b=mat('kerb'); P=geo(t); n1=noise(t,9,8,P); t.links.new(ramp(t,n1,(.3,(.42,.40,.37)),(.7,(.60,.58,.54))),b.inputs['Base Color']); b.inputs['Roughness'].default_value=.85; bump(t,b,n1,.3,.03)
def kerb(r0,r1):
    ring('k',r0,r1,M_k,.09); me=bpy.data.meshes.new('kw'); v=[];f=[]
    for i in range(240):
        a=i/240*math.tau
        for R in (r0,r1): v+=[(math.sin(a)*R,math.cos(a)*R,0),(math.sin(a)*R,math.cos(a)*R,.09)]
    for i in range(240):
        j=(i+1)%240
        for q in (0,2): f.append((i*4+q,j*4+q,j*4+q+1,i*4+q+1))
    me.from_pydata(v,[],f); obj('kw',me,M_k)
kerb(12.80,13.02); kerb(1.66,1.84)
# grass: blades close to, a lawn all the way out
M_g,t,b=mat('lawn'); P=geo(t); mow=nd(t,'ShaderNodeTexWave',wave_type='BANDS',bands_direction='DIAGONAL'); mow.inputs['Scale'].default_value=.11; t.links.new(P,mow.inputs['Vector']); g=mixc(t,noise(t,5,8,P),(.060,.115,.020),(.130,.215,.045)); g=mixc(t,1,g,ramp(t,mow.outputs['Color'],(.45,(.82,.86,.80)),(.55,(1.12,1.10,1.05))),'MULTIPLY'); t.links.new(mixc(t,mth(t,'MULTIPLY',mth(t,'SUBTRACT',noise(t,.12,4,P),.5),1.2,True),g,(.13,.125,.045)),b.inputs['Base Color']); b.inputs['Roughness'].default_value=.95; b.inputs['Specular IOR Level'].default_value=.15; bump(t,b,noise(t,30,6,P),.8,.12)
me=bpy.data.meshes.new('lawn'); me.from_pydata([(-500,-500,-.02),(500,-500,-.02),(500,500,-.02),(-500,500,-.02)],[],[(0,1,2,3)]); obj('lawn',me,M_g)
M_b,t,b=mat('blade'); oi=nd(t,'ShaderNodeObjectInfo'); P=geo(t); hz=nd(t,'ShaderNodeSeparateXYZ'); t.links.new(P,hz.inputs[0]); cg=mixc(t,oi.outputs['Random'],(.075,.155,.022),(.200,.290,.060)); t.links.new(mixc(t,mth(t,'MULTIPLY',hz.outputs[2],5,True),mixc(t,1,cg,(.7,.75,.7),'MULTIPLY'),cg),b.inputs['Base Color']); b.inputs['Roughness'].default_value=.55; b.inputs['Transmission Weight'].default_value=0; b.inputs['Subsurface Weight'].default_value=0
tr=nd(t,'ShaderNodeBsdfTranslucent'); t.links.new(cg,tr.inputs[0]); ms=nd(t,'ShaderNodeMixShader'); ms.inputs[0].default_value=.35; out=t.nodes['Material Output']; t.links.new(b.outputs[0],ms.inputs[1]); t.links.new(tr.outputs[0],ms.inputs[2]); t.links.new(ms.outputs[0],out.inputs[0])
def tuft(k):
    v=[];f=[]
    for _ in range(34):
        x,y=random.gauss(0,.11),random.gauss(0,.11); a=random.random()*6.28; h=random.uniform(.07,.17); w=.008; le=random.uniform(.02,.09); q=random.random()*6.28; dx,dy=math.cos(a)*w,math.sin(a)*w; n=len(v)
        for s,ww in ((0,1),(.55,.8),(1,0)):
            ox,oy=math.cos(q)*le*s*s,math.sin(q)*le*s*s; z=h*s*(1-.12*s)
            v+= [(x+ox-dx*ww,y+oy-dy*ww,z),(x+ox+dx*ww,y+oy+dy*ww,z)] if ww else [(x+ox,y+oy,z)]
        f+=[(n,n+1,n+3,n+2),(n+2,n+3,n+4)]
    me=bpy.data.meshes.new('tuft%d'%k); me.from_pydata(v,[],f); return me
for k in range(6):
    pts=[]
    for _ in range(26000):
        if random.random()<.03: q=1.64*math.sqrt(random.random())
        else: q=13.04+(random.random()**1.45)*30
        a=random.random()*math.tau; pts.append((math.sin(a)*q,math.cos(a)*q,-.01))
    pm=bpy.data.meshes.new('pts'); pm.from_pydata(pts,[],[]); po=obj('pts',pm); tf=obj('tuft',tuft(k),M_b); tf.parent=po; po.instance_type='VERTS'; po.show_instancer_for_render=False
# a white rail, trees far off, lights on poles
M_w,t,b=mat('rail'); b.inputs['Base Color'].default_value=(.78,.77,.74,1); b.inputs['Roughness'].default_value=.35
def torus(R,r_,z,m):
    bpy.ops.mesh.primitive_torus_add(major_radius=R,minor_radius=r_,major_segments=200,minor_segments=10,location=(0,0,z)); o=bpy.context.object; o.data.materials.append(m); bpy.ops.object.shade_smooth()
torus(27,.055,1.75,M_w); torus(27,.035,.95,M_w)
cy=bpy.data.meshes.new('post'); N=10; cy.from_pydata([(math.cos(i/N*6.283)*.05,math.sin(i/N*6.283)*.05,z) for z in (0,1.75) for i in range(N)],[],[(i,(i+1)%N,N+(i+1)%N,N+i) for i in range(N)]); cy.materials.append(M_w)
for i in range(60): a=i/44*math.tau; obj('p',cy,None,(math.sin(a)*27,math.cos(a)*27,0))
M_t,t,b=mat('tree'); oi=nd(t,'ShaderNodeObjectInfo'); t.links.new(mixc(t,oi.outputs['Random'],(.050,.080,.022),(.120,.135,.040)),b.inputs['Base Color']); b.inputs['Roughness'].default_value=1
leaf=[]
for k in range(4):
    v=[];f=[]
    for _ in range(15000):
        cx=random.choice([(0,0,7,3.6),(2,1,5.5,2.6),(-2.2,.5,5.8,2.7),(.4,-1.6,9,2.4),(-.8,1.8,8,2.5)]); d=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized()*cx[3]*random.uniform(.72,1.06); p=Vector(cx[:3])+d; n=len(v); s=random.uniform(.09,.20); q=Quaternion((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized()
        v+=[tuple(p+q@Vector(z)*s) for z in ((-1,-.6,0),(1,-.6,0),(1,.6,0),(-1,.6,0))]; f.append((n,n+1,n+2,n+3))
    n=len(v); v+=[(math.cos(i/8*6.28)*(.35 if z==0 else .2),math.sin(i/8*6.28)*(.35 if z==0 else .2),z) for z in (0,6) for i in range(8)]; f+=[(n+i,n+(i+1)%8,n+8+(i+1)%8,n+8+i) for i in range(8)]
    me=bpy.data.meshes.new('tree'); me.from_pydata(v,[],f); me.materials.append(M_t); leaf.append(me)
for i in range(520):
    a=random.random()*math.tau; q=random.uniform(120,190); o=obj('t',leaf[i%4],None,(math.sin(a)*q,math.cos(a)*q,-.4)); s=random.uniform(.8,1.5); o.scale=(s,s,s*random.uniform(.85,1.2)); o.rotation_euler[2]=random.random()*6
# the plates
C0=[((.80,.045,.22),11.66,1.),((.025,.42,.14),9.48,.8),((.06,.24,.66),7.32,.6),((.86,.17,.025),5.16,.4),((.90,.60,.02),3.0,.2)]; ME=3
def lathe(pr,m,n=96):
    v=[];f=[];k=len(pr)
    for i in range(n):
        a=i/n*math.tau
        for x,q in pr: v.append((x,math.cos(a)*q,math.sin(a)*q))
    for i in range(n):
        j=(i+1)%n
        for u in range(k-1): f.append((i*k+u,i*k+u+1,j*k+u+1,j*k+u))
    me=bpy.data.meshes.new('plate'); me.from_pydata(v,[],f); me.materials.append(m)
    for p in me.polygons: p.use_smooth=True
    me.set_sharp_from_angle(angle=math.radians(32)); return me
BR=.66; T=.13
side=[(T-.012,BR*.0+.075),(T-.012,.30),(T-.030,.312),(T-.044,.33),(T-.044,.50),(T-.030,.515),(T-.004,.53),(T,.545),(T,BR-.03),(T-.010,BR-.010),(T-.035,BR)]
prof=[(-x,q) for x,q in side]+[(x,q) for x,q in side[::-1]]
hub=[(-T-.004,.034),(-T-.004,.115),(-T+.004,.125),(-T+.03,.125)]; hub=hub+[(T-.03,.125),(T-.004,.125),(T+.004,.115),(T+.004,.034),(-T-.004,.034)]
M_s,t,b=mat('steel'); b.inputs['Metallic'].default_value=1; b.inputs['Base Color'].default_value=(.62,.61,.60,1); b.inputs['Roughness'].default_value=.28
M_v,t,b=mat('raised'); b.inputs['Base Color'].default_value=(.80,.79,.76,1); b.inputs['Roughness'].default_value=.5
PL=[]
for i,(col,R,fr) in enumerate(C0):
    m,t,b=mat('plate%d'%i); tc=nd(t,'ShaderNodeTexCoord').outputs['Object']; n1=noise(t,7,7,tc,.65); n2=noise(t,90,3,tc); base=mixc(t,mth(t,'MULTIPLY',mth(t,'SUBTRACT',n1,.52),1.6,True),col,tuple(min(1,q*.6+.20) for q in col)); t.links.new(base,b.inputs['Base Color']); t.links.new(mth(t,'ADD',.38,mth(t,'MULTIPLY',n1,.28)),b.inputs['Roughness']); b.inputs['Specular IOR Level'].default_value=.45; bump(t,b,mth(t,'ADD',mth(t,'MULTIPLY',n2,.4),n1),.18,.012)
    e=bpy.data.objects.new('e',None); sc.collection.objects.link(e); e.rotation_mode='QUATERNION'
    o=obj('plate',lathe(prof,m)); o.parent=e; h=obj('hub',lathe(hub,M_s,64)); h.parent=e
    for s in (1,-1):
        for q,(txt,ang) in enumerate((('20',0),('KG',math.pi))):
            cu=bpy.data.curves.new('tx','FONT'); cu.body=txt; cu.size=.17; cu.extrude=.006; cu.bevel_depth=.002; cu.align_x='CENTER'; cu.align_y='CENTER'; cu.materials.append(M_v); to=bpy.data.objects.new('tx',cu); sc.collection.objects.link(to); to.parent=e
            B=Matrix((( 0,0,1),(1,0,0),(0,1,0))) if s>0 else Matrix(((0,0,-1),(-1,0,0),(0,1,0)))
            to.matrix_local=Matrix.Rotation(ang,4,'X')@Matrix.Translation((s*(T-.042),0,.415))@B.to_4x4()
    PL.append(e)
# the powder each one leaves: thick in the lane, ragged at its edge
CH=[];EV=[]
for i,(col,R,fr) in enumerate(C0):
    m,t,b=mat('chalk%d'%i); P=geo(t); xy=nd(t,'ShaderNodeSeparateXYZ'); t.links.new(P,xy.inputs[0]); rr=mth(t,'SQRT',mth(t,'ADD',mth(t,'MULTIPLY',xy.outputs[0],xy.outputs[0]),mth(t,'MULTIPLY',xy.outputs[1],xy.outputs[1]))); dr=mth(t,'ABSOLUTE',mth(t,'SUBTRACT',rr,R)); th=mth(t,'ARCTAN2',xy.outputs[0],xy.outputs[1]); ev=nd(t,'ShaderNodeValue'); E_=lambda h:mth(t,'MAXIMUM',mth(t,'MAXIMUM',mth(t,'MULTIPLY',h,-1),mth(t,'SUBTRACT',h,ev.outputs[0])),0); ex=mth(t,'MULTIPLY',mth(t,'MINIMUM',E_(th),E_(mth(t,'ADD',th,math.tau))),R); d=mth(t,'DIVIDE',mth(t,'SQRT',mth(t,'ADD',mth(t,'MULTIPLY',dr,dr),mth(t,'MULTIPLY',ex,ex))),.8)
    fine=noise(t,38,5,P,.75); mid=noise(t,5,5,P,.6); dens=mth(t,'ADD',mth(t,'SUBTRACT',1.02,d),mth(t,'ADD',mth(t,'MULTIPLY',mth(t,'SUBTRACT',mid,.5),.42),mth(t,'MULTIPLY',mth(t,'SUBTRACT',fine,.5),1.0)))
    a=mth(t,'MULTIPLY',dens,7,True); cc=tuple(q**.82*.98+.012 for q in col); t.links.new(mixc(t,fine,tuple(q*.72 for q in cc),tuple(min(1,q*1.18+.03) for q in cc)),b.inputs['Base Color']); b.inputs['Roughness'].default_value=1; b.inputs['Specular IOR Level'].default_value=.05; t.links.new(a,b.inputs['Alpha']); bump(t,b,mth(t,'ADD',mid,mth(t,'MULTIPLY',fine,.7)),.7,.05); CH.append(m); EV.append(ev)
# light: a low sun, early
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; t=w.node_tree; s=nd(t,'ShaderNodeTexSky'); s.sky_type='MULTIPLE_SCATTERING'; s.sun_elevation=math.radians(float(os.environ.get('EL','15'))); s.sun_rotation=math.radians(float(os.environ.get('SUN','212'))); s.sun_size=math.radians(1.2); s.sun_intensity=.55; s.altitude=200; s.air_density=1.1; s.aerosol_density=1.6; bg=t.nodes['Background']; t.links.new(s.outputs[0],bg.inputs[0]); bg.inputs[1].default_value=float(os.environ.get('SKY','.11'))

# EMBER NIGHT: black sky, one ember glow low behind whatever is in front, a dark track with a shine on it
for l in list(bg.inputs[0].links): t.links.remove(l)
gd=nd(t,'ShaderNodeTexCoord').outputs['Generated']; sx=nd(t,'ShaderNodeSeparateXYZ'); t.links.new(gd,sx.inputs[0])
GX=nd(t,'ShaderNodeValue'); GY=nd(t,'ShaderNodeValue')
dt=mth(t,'ADD',mth(t,'MULTIPLY',sx.outputs[0],GX.outputs[0]),mth(t,'MULTIPLY',sx.outputs[1],GY.outputs[0]))
az=mth(t,'POWER',mth(t,'MAXIMUM',dt,.0001),float(os.environ.get('AZ','7'))); zz=mth(t,'MULTIPLY',mth(t,'ABSOLUTE',sx.outputs[2]),float(os.environ.get('ZZ','4.6'))); vz=mth(t,'POWER',2.718,mth(t,'MULTIPLY',mth(t,'MULTIPLY',zz,zz),-1.0)); g_=mth(t,'MULTIPLY',az,vz)
t.links.new(mixc(t,g_,(.0009,.0008,.0010),(1.0,.155,.028)),bg.inputs[0]); bg.inputs[1].default_value=float(os.environ.get('SKY','.75'))
def lamp(kind,loc,aim,W_,col,size,ang=60):
    ld=bpy.data.lights.new('l',kind); ld.energy=W_; ld.color=col; lo=bpy.data.objects.new('l',ld); sc.collection.objects.link(lo); lo.location=loc; lo.rotation_mode='QUATERNION'; lo.rotation_quaternion=(Vector(aim)-Vector(loc)).to_track_quat('-Z','Y')
    if kind=='SPOT': ld.spot_size=math.radians(ang); ld.spot_blend=1; ld.shadow_soft_size=size
    return lo
K_=float(os.environ.get('KEY','26'))*1000
lamp('SPOT',(-13,-20,30),(0,0,0),K_,(1,.95,.90),1.6,46).visible_glossy=False
RIM=lamp('SPOT',(0,0,6),(0,0,0),float(os.environ.get('RIM','9'))*1000,(1,.36,.12),1.2,70)
FRONT=lamp('SPOT',(0,0,6),(0,0,0),float(os.environ.get('FRONT','0'))*1000,(1,.96,.92),2.2,60); FRONT.visible_glossy=False
wet=float(os.environ.get('WET','.24'))
for m_,ro in ((M_tr,wet),):
    b=m_.node_tree.nodes['Principled BSDF']
    for l in list(b.inputs['Roughness'].links): m_.node_tree.links.remove(l)
    b.inputs['Roughness'].default_value=ro+.22; b.inputs['Coat Weight'].default_value=.85; b.inputs['Coat Roughness'].default_value=ro
for m_ in CH: b=m_.node_tree.nodes['Principled BSDF']; b.inputs['Coat Weight'].default_value=.45; b.inputs['Coat Roughness'].default_value=ro+.08
# time and camera
clamp=lambda v,a=0,b=1:min(b,max(a,v)); mix=lambda a,b,t:a+(b-a)*t
def seg(x,a,b): q=clamp((x-a)/(b-a)); return q*q*(3-2*q)
def KEY(k,X):
    i=0
    while i<len(k)-2 and X>=k[i+1][0]: i+=1
    f=seg(X,k[i][0],k[i+1][0]); return [mix(a,b,f) for a,b in zip(k[i][1],k[i+1][1])]
J=[0,.05,.1,0,.14]; J2=[0,.03,.05,0,.06]
def go(i,X):
    if i==ME: return mix(0,.02,seg(X,0,.5))+(C0[i][2]-.02)*seg(X,3.05,4.12)
    return mix(-.17-.02*i,.012,seg(X,1.72+i*.06,2.42+i*.05))+(C0[i][2]-.012)*seg(X,2.86+J[i],3.98+J2[i])
cam_=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cam_); sc.collection.objects.link(cam); sc.camera=cam; cam.rotation_mode='QUATERNION'; cam_.sensor_fit='VERTICAL'; cam_.sensor_height=24; cam_.dof.use_dof=True; cam_.clip_end=900
port=clamp((1.15-W/H)/.65); live=[]
def look(eye,aim): return (aim-eye).to_track_quat('-Z','Y')
def frame(X):
    for o in live: bpy.data.objects.remove(o,do_unlink=True)
    live.clear()
    for i,(col,R,fr) in enumerate(C0):
        a=go(i,X)*math.tau; e=PL[i]; e.location=(math.sin(a)*R,math.cos(a)*R,BR); rad=Vector((math.sin(a),math.cos(a),0)); tan=Vector((math.cos(a),-math.sin(a),0)); up=Vector((0,0,1)); lean=.05
        q=Matrix((rad,tan,up)).transposed().to_quaternion() if True else None
        # x of the plate is its axle, along the radius
        m=Matrix.Identity(3); ax=rad; ay=-tan; m.col[0]=ax; m.col[1]=ay; m.col[2]=ax.cross(ay); e.rotation_quaternion=(Matrix.Rotation(lean,3,tan)@m).to_quaternion()@Quaternion((1,0,0),(a*R/BR+.5+i)*(1 if m.col[2].z>0 else -1))
        EV[i].outputs[0].default_value=max(.0001,a)
        if a>.03: live.append(ring('chalk',R-1.25,R+1.25,CH[i],.007+.0008*i,-1.2/R,min(a+1.2/R,math.tau-1.2/R),max(12,int(a*60)),6))
    k=KEY([[0,[1.15,8.2,.3,.95,0,3.6]],[.85,[.95,6.8,.3,.9,0,3.2]],[1.7,[.9,6.4,.3,.9,0,3.0]],[2.45,[2.6,14.5,.6,.45,2.3,3.4]],[2.95,[2.8,15,.6,.45,2.3,3.4]],[3.5,[5.6,18,1.4,2.0,2.4,2.4]],[4.0,[12,19,1.4,0,1.4,1]]],X)
    a=go(ME,X)*math.tau; r0=C0[ME][1]+k[4]; p=Vector((math.sin(a)*r0,math.cos(a)*r0,0)); tan=Vector((math.cos(a),-math.sin(a),0)); eye=p-tan*k[1]*mix(1,1.15,port)+Vector((math.sin(a),math.cos(a),0))*k[5]; eye.z=k[0]; aim=p+tan*k[2]; aim.z=k[3]+mix(.55+k[1]*.20*seg(X,1.7,2.4)*(1-seg(X,3.55,4.0)),1.5,port)
    qa=look(eye,aim); f=seg(X,3.58,4.3); fov=mix(mix(34,44,port),30,seg(X,3.58,4.3)); tn=math.tan(math.radians(15)); vis=mix(31,29/(W/H),1 if W<H else 0); hB=vis/(2*tn); pb=Vector((0,vis*.05,hB)); qb=Quaternion((1,0,0,0))
    # up and over: it keeps looking at the track the whole way, and rolls level as it goes
    g=seg(X,3.52,4.24); at=aim.lerp(Vector((0,vis*.05,0)),g); cam.location=eye.lerp(pb,f**1.25); d=(at-cam.location).normalized(); u=(Vector((0,0,1))*(1-g)+Vector((0,1,0))*g).normalized(); rx=d.cross(u).normalized(); uy=rx.cross(d); m=Matrix((rx,uy,-d)).transposed()
    if X>=4.299: m=Matrix.Identity(3)
    cam.rotation_quaternion=m.to_quaternion(); cam_.lens=12/math.tan(math.radians(fov)/2); foc=(PL[ME].location-cam.location).length; cam_.dof.focus_distance=mix(foc-.3,cam.location.z,f); cam_.dof.aperture_fstop=mix(.085,3,seg(X,3.5,4.05))*(cam_.lens/40); 

_f=frame; RE=RIM.data.energy; FE=FRONT.data.energy
def frame(X):
    _f(X); fw=cam.rotation_quaternion@Vector((0,0,-1)); v=Vector((fw.x,fw.y,0)); 
    e_=seg(X,3.1,3.66); q=Q35 if e_>=1 or v.length<.02 else (v.normalized()*(1-e_)+Q35*e_).normalized()
    GX.outputs[0].default_value=q.x; GY.outputs[0].default_value=q.y
    p=PL[ME].location; FRONT.location=cam.location+Vector((-q.y*4,q.x*4,5)); FRONT.rotation_quaternion=(Vector((p.x,p.y,.4))-FRONT.location).to_track_quat('-Z','Y'); RIM.location=(p.x+q.x*15,p.y+q.y*15,7); RIM.data.energy=RE*(1-float(os.environ.get('FADE','.75'))*seg(X,3.45,4.0)); FRONT.data.energy=FE*(1-seg(X,3.6,4.2)); RIM.rotation_quaternion=(Vector((p.x,p.y,.4))-RIM.location).to_track_quat('-Z','Y')
_f(3.5); _v=cam.rotation_quaternion@Vector((0,0,-1)); Q35=Vector((_v.x,_v.y,0)).normalized(); frame.last=Q35
if __name__=='__main__':
    import time,json
    for i in map(int,XS):
        f='%s%04d.png'%(OUT,i)
        if os.path.exists(f): continue
        T0=time.time(); frame(json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'X.json')))[i]); r.filepath=f[:-4]+'.tmp.png'; bpy.ops.render.render(write_still=True); os.replace(f[:-4]+'.tmp.png',f); print('FRAME',i,round(time.time()-T0,1),flush=True)
