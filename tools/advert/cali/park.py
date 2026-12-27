"""THE PARK, as a real scene (Blender, Cycles): a pull-up bar at a calisthenics park with the sun going down behind the trees.
The two posts and the bar stand as wide and as tall as the iPhone is, so the phone can light up inside them (HOLE, below).
     python3 -m pip install --target lib bpy==5.2.6          # needs Python 3.13
     PYTHONPATH=lib python3 park.py out/ 1080 1920 16 0 .5 1 ...      # each number is a second of the shot
   A frame already there is skipped, so it can be stopped and started."""
import bpy, sys, math, random, os, json
from mathutils import Vector, Matrix, Quaternion
A=sys.argv[1:]; OUT,W,H,SPP=A[0],int(A[1]),int(A[2]),int(A[3]); XS=[float(x) for x in A[4:]]
E=lambda k,d:float(os.environ.get(k,d))
bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
import addon_utils; addon_utils.enable('cycles'); sc.render.engine='CYCLES'
c=sc.cycles; c.device='CPU'; c.samples=SPP; c.use_adaptive_sampling=True; c.adaptive_threshold=.03; c.use_denoising=True; c.max_bounces=5; c.diffuse_bounces=2; c.glossy_bounces=3; c.transparent_max_bounces=6; c.caustics_reflective=c.caustics_refractive=False; c.sample_clamp_indirect=4; c.sample_clamp_direct=12
r=sc.render; r.resolution_x,r.resolution_y=W,H; r.use_persistent_data=True; r.threads_mode='FIXED'; r.threads=int(E('TH',4)); r.image_settings.file_format='PNG'
sc.view_settings.view_transform='Khronos PBR Neutral'
random.seed(7)
# the tools of the running track's scene
src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','..','scroll','track','scene.py')).read()
exec(src[src.index('def mat(name)'):src.index('# the running surface')])
BW,BH=.56,2.42     # half the gap between the posts, and the underside of the bar: the iPhone's own shape
PR=.045            # a post's radius
def cyl(p,q,rad,m,n=40,cap=True,sm=True):
    p,q=Vector(p),Vector(q); d=(q-p); L=d.length; rot=d.to_track_quat('Z','Y'); v=[];f=[]
    for z in (0,L):
        for i in range(n): a=i/n*math.tau; v.append(tuple(p+rot@Vector((math.cos(a)*rad,math.sin(a)*rad,z))))
    f=[(i,(i+1)%n,n+(i+1)%n,n+i) for i in range(n)]
    if cap: f+=[tuple(range(n))[::-1],tuple(range(n,2*n))]
    me=bpy.data.meshes.new('cyl'); me.from_pydata(v,[],f); me.update()
    if sm:
        for k in me.polygons[:n]: k.use_smooth=True
    return obj('cyl',me,m)
def lath(pr,m,loc,ax='Z',n=48):
    v=[];f=[];k=len(pr)
    for i in range(n):
        a=i/n*math.tau
        for x,q in pr: v.append({'Z':(math.cos(a)*q,math.sin(a)*q,x),'X':(x,math.cos(a)*q,math.sin(a)*q),'Y':(math.cos(a)*q,x,math.sin(a)*q)}[ax])
    for i in range(n):
        j=(i+1)%n
        for u in range(k-1): f.append((i*k+u,i*k+u+1,j*k+u+1,j*k+u))
    me=bpy.data.meshes.new('l'); me.from_pydata(v,[],f)
    for p in me.polygons: p.use_smooth=True
    me.update(); me.set_sharp_from_angle(angle=math.radians(35)); return obj('l',me,m,loc)
# ── what it is made of
M_post,t,b=mat('post'); tc=nd(t,'ShaderNodeTexCoord').outputs['Object']; P=geo(t); n1=noise(t,3.2,6,P,.6); n2=noise(t,240,2,P)
b.inputs['Base Color'].default_value=(.018,.018,.020,1); t.links.new(mth(t,'ADD',.30,mth(t,'MULTIPLY',n1,.24)),b.inputs['Roughness']); b.inputs['Specular IOR Level'].default_value=.5; bump(t,b,n2,.10,.002)
M_or,t,b=mat('orange'); P=geo(t); n1=noise(t,6,6,P,.6); t.links.new(mixc(t,mth(t,'MULTIPLY',mth(t,'SUBTRACT',n1,.56),2.4,True),(.86,.135,.018),(.62,.115,.03)),b.inputs['Base Color']); b.inputs['Roughness'].default_value=.36; bump(t,b,noise(t,240,2,P),.10,.002)
# the bar: bare steel, rubbed bright where hands go, with chalk left on it
M_bar,t,b=mat('bar'); P=geo(t); xy=nd(t,'ShaderNodeSeparateXYZ'); t.links.new(P,xy.inputs[0]); X_,Y_,Z_=xy.outputs
mp=nd(t,'ShaderNodeMapping'); mp.inputs['Scale'].default_value=(1.2,26,26); t.links.new(P,mp.inputs[0]); brush=noise(t,16,5,mp.outputs[0],.7); fine=noise(t,210,4,P,.7); mid=noise(t,28,6,P,.7); big=noise(t,6,4,P)
hand=mth(t,'SUBTRACT',1,mth(t,'DIVIDE',mth(t,'ABSOLUTE',mth(t,'SUBTRACT',mth(t,'ABSOLUTE',X_),.30)),.125),True)       # two hands, shoulder width
ch=mth(t,'ADD',mth(t,'MULTIPLY',hand,.95),mth(t,'ADD',mth(t,'MULTIPLY',mth(t,'SUBTRACT',mid,.5),1.7),mth(t,'MULTIPLY',mth(t,'SUBTRACT',fine,.5),1.5)))
ch=mth(t,'MULTIPLY',mth(t,'SUBTRACT',ch,.42),3.4,True); st=mixc(t,brush,(.30,.29,.285),(.62,.60,.58))
t.links.new(mixc(t,ch,st,(.86,.84,.80)),b.inputs['Base Color']); t.links.new(mth(t,'SUBTRACT',1,ch),b.inputs['Metallic']); t.links.new(mth(t,'ADD',mth(t,'ADD',.24,mth(t,'MULTIPLY',brush,.20)),mth(t,'MULTIPLY',ch,.5)),b.inputs['Roughness']); bump(t,b,mth(t,'ADD',mth(t,'MULTIPLY',ch,.8),mth(t,'MULTIPLY',brush,.25)),.35,.0016)
M_st,t,b=mat('zinc'); b.inputs['Metallic'].default_value=1; b.inputs['Base Color'].default_value=(.58,.57,.56,1); b.inputs['Roughness'].default_value=.34
# ── the bar itself, and the clamps that hold it
def station(x0,y0,w,h,hero=False,m=None,rot=0):
    e=[]; m=m or M_post
    for s in (-1,1):
        e.append(cyl((s*(w+PR),0,0),(s*(w+PR),0,h+.16),PR,m,64 if hero else 24)); e.append(lath([(h+.155,PR+.003),(h+.17,PR+.003),(h+.182,PR-.004),(h+.188,PR-.02),(h+.189,0)],M_or if hero else m,(s*(w+PR),0,0)))
    e.append(cyl((-w-.03,0,h+.0165),(w+.03,0,h+.0165),.0165,M_bar if hero else M_st,64 if hero else 20,False))
    if hero:
        for s in (-1,1):
            cz=h+.0165; e.append(lath([(cz-.052,PR+.001),(cz-.052,PR+.010),(cz-.047,PR+.0125),(cz+.047,PR+.0125),(cz+.052,PR+.010),(cz+.052,PR+.001)],M_or,(s*(w+PR),0,0)))
            e.append(lath([(0,.031),(s*.030,.031),(s*.036,.028),(s*.037,.0168)],M_or,(s*(w-.032)-s*.004,0,cz),'X'))
            for zz in (-.034,.034):
                for yy in (-1,): e.append(lath([(0,.0095),(-.007,.0095),(-.0085,.008),(-.0085,0)],M_st,(s*(w+PR),-(PR+.0125),cz+zz),'Y',6)); e.append(lath([(0,.013),(-.0018,.013),(-.0018,0)],M_st,(s*(w+PR),-(PR+.0120),cz+zz),'Y',28))
    p=bpy.data.objects.new('st',None); sc.collection.objects.link(p)
    for o in e: o.parent=p
    p.location=(x0,y0,0); p.rotation_euler[2]=rot; return p
station(0,0,BW,BH,True)
# the rest of the park, behind: bars that go up in steps, dip bars, a ladder across
def steps(x,y,rot):
    p=bpy.data.objects.new('steps',None); sc.collection.objects.link(p); L=[]
    hs=[1.35,1.75,2.15,2.55]; w=1.15
    for i in range(5): h=max(hs[max(0,i-1)],hs[min(3,i)])+.14; L.append(cyl((i*w,0,0),(i*w,0,h),.045,M_post,20))
    for i,h in enumerate(hs): L.append(cyl((i*w,0,h),((i+1)*w,0,h),.018,M_or,16,False))
    for o in L: o.parent=p
    p.location=(x,y,0); p.rotation_euler[2]=rot
def dips(x,y,rot):
    p=bpy.data.objects.new('dips',None); sc.collection.objects.link(p); L=[]
    for s in (-.27,.27):
        for q in (-.55,.55): L.append(cyl((s,q,0),(s,q,1.28),.035,M_post,20))
        L.append(cyl((s,-.72,1.30),(s,.72,1.30),.021,M_or,16))
    for o in L: o.parent=p
    p.location=(x,y,0); p.rotation_euler[2]=rot
def monkey(x,y,rot):
    p=bpy.data.objects.new('mk',None); sc.collection.objects.link(p); L=[]
    for s in (-.55,.55):
        for q in (0,3.4): L.append(cyl((s,q,0),(s,q,2.55),.045,M_post,20))
        L.append(cyl((s,0,2.40),(s,3.4,2.40),.024,M_post,16))
    for i in range(1,10): L.append(cyl((-.55,i*.34,2.40),(.55,i*.34,2.40),.016,M_or,14,False))
    for o in L: o.parent=p
    p.location=(x,y,0); p.rotation_euler[2]=rot
steps(-6.5,5.2,.10); dips(2.35,3.6,.5); monkey(3.3,7.2,-.35)
# ── the ground: poured rubber, its kerb, the lawn
def rubber2(t,b):
    P=geo(t); v=nd(t,'ShaderNodeTexVoronoi'); v.inputs['Scale'].default_value=190; t.links.new(P,v.inputs['Vector']); sep=nd(t,'ShaderNodeSeparateColor'); t.links.new(v.outputs['Color'],sep.inputs[0])
    chip=ramp(t,sep.outputs[0],(0,(.020,.020,.022)),(.55,(.040,.039,.040)),(.90,(.085,.080,.078)),(.93,(.46,.095,.022)),(1,(.60,.135,.03))); n=noise(t,.8,6,P); w=noise(t,4.5,6,P,.7)
    k=mixc(t,1,chip,ramp(t,n,(.3,(.42,.42,.42)),(.7,(.72,.71,.70))),'MULTIPLY'); k=mixc(t,1,k,ramp(t,w,(.35,(.8,.8,.8)),(.65,(1.15,1.14,1.12))),'MULTIPLY'); t.links.new(k,b.inputs['Base Color'])
    t.links.new(mth(t,'ADD',.52,mth(t,'MULTIPLY',n,.3)),b.inputs['Roughness']); bump(t,b,mth(t,'ADD',mth(t,'MULTIPLY',v.outputs['Distance'],.8),mth(t,'MULTIPLY',w,.5)),.6,.006)
M_ru,t,b=mat('rubber'); rubber2(t,b)
RX,RY0,RY1=5.6,-4.2,9.6
me=bpy.data.meshes.new('floor'); me.from_pydata([(-RX-3,RY0,.03),(RX+1.5,RY0,.03),(RX+1.5,RY1,.03),(-RX-3,RY1,.03)],[],[(0,1,2,3)]); obj('floor',me,M_ru)
M_k,t,b=mat('kerb'); P=geo(t); n1=noise(t,9,8,P); t.links.new(ramp(t,n1,(.3,(.30,.29,.27)),(.7,(.46,.44,.41))),b.inputs['Base Color']); b.inputs['Roughness'].default_value=.85; bump(t,b,n1,.3,.03)
def box(x0,x1,y0,y1,z,m):
    v=[(x,y,q) for q in (-.05,z) for x,y in ((x0,y0),(x1,y0),(x1,y1),(x0,y1))]; me=bpy.data.meshes.new('b'); me.from_pydata(v,[],[(4,5,6,7),(0,1,5,4),(1,2,6,5),(2,3,7,6),(3,0,4,7)]); return obj('b',me,m)
for q in ((-RX-3.1,RX+1.6,RY1,RY1+.10),(-RX-3.1,RX+1.6,RY0-.10,RY0),(-RX-3.1,-RX-3,RY0,RY1),(RX+1.5,RX+1.6,RY0,RY1)): box(*q,.055,M_k)
G=src[src.index("M_g,t,b=mat('lawn')"):src.index('for k in range(6):\n    pts=[]')]
for a,b_ in (('(.060,.115,.020),(.130,.215,.045)','(.014,.012,.006),(.030,.022,.010)'),('(.13,.125,.045)','(.030,.022,.010)'),('(.075,.155,.022),(.200,.290,.060)','(.018,.017,.007),(.045,.034,.012)')): assert a in G; G=G.replace(a,b_)
exec(G)
inr=lambda x,y:-RX-3.12<x<RX+1.62 and RY0-.12<y<RY1+.12
for k in range(6):
    pts=[]
    while len(pts)<9000:
        x=random.uniform(-16,16); y=random.uniform(-8,30)
        if not inr(x,y): pts.append((x,y,-.01))
    pm=bpy.data.meshes.new('pts'); pm.from_pydata(pts,[],[]); po=obj('pts',pm); tf=obj('tuft',tuft(k),M_b); tf.parent=po; po.instance_type='VERTS'; po.show_instancer_for_render=False
# ── trees, with light coming through the leaves
M_t,t,b=mat('leaf'); oi=nd(t,'ShaderNodeObjectInfo'); cg=mixc(t,oi.outputs['Random'],(.010,.007,.005),(.020,.013,.008)); t.links.new(cg,b.inputs['Base Color']); b.inputs['Roughness'].default_value=.6; tr=nd(t,'ShaderNodeBsdfTranslucent'); t.links.new(mixc(t,.5,cg,(.10,.030,.006)),tr.inputs[0]); ms=nd(t,'ShaderNodeMixShader'); ms.inputs[0].default_value=.30; out=t.nodes['Material Output']; t.links.new(b.outputs[0],ms.inputs[1]); t.links.new(tr.outputs[0],ms.inputs[2]); t.links.new(ms.outputs[0],out.inputs[0])
M_tk,t,b=mat('trunk'); b.inputs['Base Color'].default_value=(.040,.028,.020,1); b.inputs['Roughness'].default_value=.95
leaf=[]
for k in range(5):
    v=[];f=[]; blobs=[((random.gauss(0,1.5),random.gauss(0,1.5),random.uniform(3.6,9.2)),random.uniform(1.0,2.0)) for _ in range(15)]
    for _ in range(15000):
        cc,rr=random.choice(blobs); d=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,.8))).normalized()*rr*random.uniform(.45,1.1); p=Vector(cc)+d; n=len(v); s=random.uniform(.045,.095); q=Quaternion((random.gauss(0,1),random.gauss(0,1),random.gauss(0,1),random.gauss(0,1))).normalized()
        v+=[tuple(p+q@Vector(z)*s) for z in ((-1,-.6,0),(1,-.6,0),(1,.6,0),(-1,.6,0))]; f.append((n,n+1,n+2,n+3))
    nl=len(f)
    def limb(p,q,a,b_):
        n=len(v); d=(Vector(q)-Vector(p)).to_track_quat('Z','Y')
        for pt,rd in ((p,a),(q,b_)):
            for i in range(7): v.append(tuple(Vector(pt)+d@Vector((math.cos(i/7*6.283)*rd,math.sin(i/7*6.283)*rd,0))))
        f.extend([(n+i,n+(i+1)%7,n+7+(i+1)%7,n+7+i) for i in range(7)])
    limb((0,0,-.3),(.1,0,4.2),.22,.15)
    for cc,rr in blobs[:9]: limb((.1,0,random.uniform(2.6,4.2)),cc,.09,.03)
    me=bpy.data.meshes.new('tree'); me.from_pydata(v,[],f); me.materials.append(M_t); me.materials.append(M_tk)
    for i,p in enumerate(me.polygons): p.material_index=0 if i<nl else 1
    leaf.append(me)
LX=14.0     # where the ladder of bars stands, off to the right; the trees are parted there too, towards the sun
def tree(x,y,s):
    if abs(x-LX-.05*y)<4.6 and 8<y<130: random.randrange(5),random.uniform(.9,1.15),random.uniform(.9,1.15),random.random(); return
    o=obj('t',leaf[random.randrange(5)],None,(x,y,-.05)); o.scale=(s*random.uniform(.9,1.15),s*random.uniform(.9,1.15),s); o.rotation_euler[2]=random.random()*6.28
SUNX=E('SUNX',.05)     # where the sun goes down: a little right of the bar. The trees are lower there, so it is seen through them
for _ in range(150):
    a=random.uniform(-1.25,1.25); d=random.uniform(34,75); gap=math.exp(-((a-SUNX)/E("GAP",.20))**2); s=random.uniform(.75,1.25)*(1-E("GD",.8)*gap)
    tree(math.sin(a)*d,math.cos(a)*d,s)
for _ in range(130):
    a=random.uniform(-1.2,1.2); d=random.uniform(30,46)
    if abs(a-SUNX)<E('GAP',.20)*.8: continue
    o=obj('bush',leaf[random.randrange(5)],None,(math.sin(a)*d,math.cos(a)*d,-1.9)); q=random.uniform(.42,.62); o.scale=(q*random.uniform(1.2,1.9),q*random.uniform(1.2,1.9),q); o.rotation_euler[2]=random.random()*6.28
for _ in range(230):     # and the far side of the park
    a=random.uniform(-.9,.9); d=random.uniform(140,260); tree(math.sin(a)*d,math.cos(a)*d,random.uniform(.55,1.0))
for x,y,s in ((-13,17,.95),(-9.5,23,1.1),(13.5,16,1.0),(17,24,1.2),(-19,13,1.1)): tree(x,y,s)
# ── THE LADDER: two posts and six bars. RUNG[i] is how lit each is. Six frames one behind another were tried, and their posts stood as a wall down each side
LE=(LX,-3.2,1.1); LP=12.0; LFOV=46; RW=.60; RUNG=[]; RPOS=[]
def rung_z(i):
    s=.79-.092*i; d=3.2; e=math.radians(LP)+math.atan((.5-s)*2*math.tan(math.radians(LFOV/2))); return LE[2]+d*math.tan(e)
for i in range(6):
    y=0; z=rung_z(i); m,t,b=mat('rung%d'%i); b.inputs['Base Color'].default_value=(.10,.030,.010,1); b.inputs['Metallic'].default_value=.6; b.inputs['Roughness'].default_value=.35; b.inputs['Emission Color'].default_value=(1,.52,.24,1); b.inputs['Emission Strength'].default_value=0; RUNG.append(b.inputs['Emission Strength']); RPOS.append((y,z))
    cyl((LX-RW-.02,y,z),(LX+RW+.02,y,z),.021,m,40,False)
    for q in (-1,1): lath([(0,.030),(-q*.026,.030),(-q*.031,.027),(-q*.032,.0215)],M_or,(LX+q*(RW+.004),y,z),'X')
ZT=rung_z(5)+.17
for q in (-1,1): cyl((LX+q*(RW+.045),0,0),(LX+q*(RW+.045),0,ZT),.045,M_post,56); lath([(ZT-.005,.048),(ZT+.010,.048),(ZT+.022,.041),(ZT+.028,.025),(ZT+.029,0)],M_or,(LX+q*(RW+.045),0,0))
me=bpy.data.meshes.new('floor2'); me.from_pydata([(LX-4.2,-6,.025),(LX+5,-6,.025),(LX+5,8,.025),(LX-4.2,8,.025)],[],[(0,1,2,3)]); obj('floor2',me,M_ru)
# ── the light: a low sun going down
# THE SKY IS ORANGE AND THE TREES ARE BLACK, on request ("orange background and black trees just like the race track one"): gold along the ground, orange over the bar, and going down to near black at the top, where the words are
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; t=w.node_tree; bg=t.nodes['Background']
g=nd(t,'ShaderNodeNewGeometry').outputs['Incoming']; vm=nd(t,'ShaderNodeVectorMath',operation='SCALE'); vm.inputs[3].default_value=-1; t.links.new(g,vm.inputs[0]); D=nd(t,'ShaderNodeSeparateXYZ'); t.links.new(vm.outputs[0],D.inputs[0])
elv=mth(t,'DIVIDE',mth(t,'MULTIPLY',mth(t,'ARCSINE',D.outputs[2]),180/math.pi),60,True)
base=ramp(t,elv,(0,(1.0,.36,.095)),(.10,(1.0,.205,.042)),(.24,(.76,.098,.016)),(.40,(.30,.032,.007)),(.60,(.075,.009,.004)),(1,(.012,.003,.002)))
SD=nd(t,'ShaderNodeVectorMath',operation='DOT_PRODUCT'); t.links.new(vm.outputs[0],SD.inputs[0]); ang=mth(t,'MULTIPLY',mth(t,'ARCCOSINE',mth(t,'MINIMUM',SD.outputs['Value'],1)),180/math.pi)
halo=lambda wd,k:mth(t,'MULTIPLY',mth(t,'POWER',2.718,mth(t,'MULTIPLY',mth(t,'DIVIDE',ang,wd),-1)),k)
disc=mth(t,'MULTIPLY',mth(t,'SUBTRACT',1,mth(t,'DIVIDE',mth(t,'SUBTRACT',ang,.75),.12),True),E('DISC',6))
add=lambda a,b:mixc(t,1,a,b,'ADD')
def tint(f,c): return mixc(t,1,c,f,'MULTIPLY')
def gray(f): q=nd(t,'ShaderNodeCombineColor'); [t.links.new(f,q.inputs[i]) for i in range(3)]; return q.outputs[0]
col=add(add(base,tint(gray(halo(9,.55)),(1,.36,.10))),tint(gray(halo(2.4,.9)),(1,.55,.22))); col=add(col,tint(gray(disc),(1,.72,.36)))
zz=mth(t,'MAXIMUM',D.outputs[2],.02); cb=nd(t,'ShaderNodeCombineXYZ'); t.links.new(mth(t,'DIVIDE',D.outputs[0],mth(t,'ADD',zz,.12)),cb.inputs[0]); t.links.new(mth(t,'MULTIPLY',mth(t,'DIVIDE',D.outputs[1],mth(t,'ADD',zz,.12)),2.6),cb.inputs[1]); drift=nd(t,'ShaderNodeVectorMath',operation='ADD'); t.links.new(cb.outputs[0],drift.inputs[0]); cl=noise(t,.85,8,drift.outputs[0],.58)
cm=mth(t,'MULTIPLY',mth(t,'SUBTRACT',cl,.50),E('CL',4),True); cm=mth(t,'MULTIPLY',cm,mth(t,'MULTIPLY',D.outputs[2],4,True))
t.links.new(mixc(t,mth(t,'MULTIPLY',cm,.6),col,mixc(t,1,col,(1.7,1.55,1.4),'MULTIPLY')),bg.inputs[0])
sl=bpy.data.lights.new('sun','SUN'); sl.angle=math.radians(1.4); sl.color=(1,.31,.08); sun=bpy.data.objects.new('sun',sl); sc.collection.objects.link(sun)
# what the phone gives off, standing in the posts: seen only by what it falls on
pl=bpy.data.lights.new('scr','AREA'); pl.shape='RECTANGLE'; pl.size=BW*2-.06; pl.size_y=BH-.12; pl.color=(1,.42,.16); scr=bpy.data.objects.new('scr',pl); sc.collection.objects.link(scr); scr.location=(0,-.02,BH/2+.02); scr.rotation_euler=(math.radians(90),0,0); scr.visible_camera=False
fl=bpy.data.lights.new('fill','AREA'); fl.shape='RECTANGLE'; fl.size=9; fl.size_y=5; fl.color=(1,.55,.30); fill=bpy.data.objects.new('fill',fl); sc.collection.objects.link(fill); fill.location=(-5.5,-9,5.5); fill.rotation_euler=(Vector((0,0,1.3))-Vector((-5.5,-9,5.5))).to_track_quat('-Z','Y').to_euler(); fill.visible_camera=False
# ── time and camera
clamp=lambda v,a=0,b=1:min(b,max(a,v)); mix=lambda a,b,t:a+(b-a)*t
ss=lambda q:q*q*q*(q*(q*6-15)+10)
def seg(x,a,b): return ss(clamp((x-a)/(b-a)))
cam_=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cam_); sc.collection.objects.link(cam); sc.camera=cam; cam.rotation_mode='QUATERNION'; cam_.sensor_fit='VERTICAL'; cam_.sensor_height=24; cam_.dof.use_dof=True; cam_.clip_end=2000; cam_.dof.aperture_blades=0
# eye, aim, field of view (upright), how far past the bar it is in focus (metres), f-stop, lean
K=json.loads(os.environ.get('KEYS','null')) or [
 [0,[-.16,-1.30,2.10, -.05,0,2.36, 46, 0, .62, -5]],
 [1.2,[-.10,-1.48,2.08, -.02,0,2.33, 46, 0, .62, -3.6]],
 [4.0,[0,-5.7,1.30, 0,0,1.86, 46, 0, .5, 0]]]
def KEY(X):     # one slow curve through all of them, with no stop at any
    n=len(K); i=0
    while i<n-2 and X>=K[i+1][0]: i+=1
    X=clamp(X,K[0][0],K[-1][0]); q=[]
    for j in range(len(K[0][1])):
        sl=[(K[k+1][1][j]-K[k][1][j])/(K[k+1][0]-K[k][0]) for k in range(n-1)]; m=[0]+[0 if sl[k-1]*sl[k]<=0 else 2*sl[k-1]*sl[k]/(sl[k-1]+sl[k]) for k in range(1,n-1)]+[0]
        h=K[i+1][0]-K[i][0]; u=(X-K[i][0])/h; q.append((2*u**3-3*u*u+1)*K[i][1][j]+(u**3-2*u*u+u)*h*m[i]+(-2*u**3+3*u*u)*K[i+1][1][j]+(u**3-u*u)*h*m[i+1])
    return q
SUN0,SUN1=E('EL0',6),E('EL1',2.5); EV0,EV1=E('EV0',0),E('EV1',0); T1=K[-1][0]
r.motion_blur_shutter=1; r.motion_blur_position='CENTER'
def pose(X):
    f=clamp(X/T1); k=KEY(X); eye,aim=Vector(k[:3]),Vector(k[3:6]); cam.location=eye; cam.rotation_quaternion=(aim-eye).to_track_quat('-Z','Y')@Quaternion((0,0,1),math.radians(k[9])); cam_.lens=12/math.tan(math.radians(k[6])/2)
    fwd=(aim-eye).normalized(); foc=(Vector((aim.x,0,BH))-eye).dot(fwd)+k[7]; cam_.dof.focus_distance=foc; cam_.dof.aperture_fstop=k[8]*(cam_.lens/40)
    el=math.radians(mix(SUN0,SUN1,f)); sd=Vector((math.sin(SUNX)*math.cos(el),math.cos(SUNX)*math.cos(el),math.sin(el))); SD.inputs[1].default_value=sd; sun.rotation_euler=sd.to_track_quat('Z','Y').to_euler(); sl.energy=E('SUNW',3.6); bg.inputs[1].default_value=mix(E('SKY0',1),E('SKY1',.9),f); sc.view_settings.exposure=mix(EV0,EV1,f); pl.energy=E('SCR',0); fl.energy=mix(E('FL0',95),E('FL1',80),f); drift.inputs[1].default_value=(X*.05,X*.02,0)
def seen(p):    # where a point stands in the picture, 0 to 1 across and down
    from bpy_extras.object_utils import world_to_camera_view as wv
    bpy.context.view_layer.update(); q=wv(sc,cam,Vector(p)); return [q.x,1-q.y]
# ── the other shots, each asked for with SHOT. X means something else in each
SHOT=os.environ.get('SHOT','open'); pose0=pose
A1=K[-1][1]
def put(eye,aim,fov,foc,fst,roll=0):
    eye,aim=Vector(eye),Vector(aim); cam.location=eye; cam.rotation_quaternion=(aim-eye).to_track_quat('-Z','Y')@Quaternion((0,0,1),math.radians(roll)); cam_.lens=12/math.tan(math.radians(fov)/2); cam_.dof.focus_distance=foc; cam_.dof.aperture_fstop=fst*(cam_.lens/40)
AIMB=(LE[0],LE[1]+math.cos(math.radians(LP)),LE[2]+math.sin(math.radians(LP)))
def pose_focus(X):      # 0: as the opening ends; 1: all of it soft, for a phone to stand in front of
    pose0(T1); q=X**.8; cam_.dof.focus_distance=mix(5.7,1.7,q); cam_.dof.aperture_fstop=mix(.5,.34,q)*(cam_.lens/40)
def pose_whip(X):       # the camera leaves the one and comes to rest on the other: along, and turning into it as it goes
    pose0(T1); q=ss(clamp(X)); e0,a0=Vector(A1[:3]),Vector(A1[3:6]); d0=(a0-e0).normalized(); d1=(Vector(AIMB)-Vector(LE)).normalized(); d=d0.lerp(d1,q); yaw=math.radians(-34)*math.sin(math.pi*q)
    d=Matrix.Rotation(yaw,3,'Z')@d; e=e0.lerp(Vector(LE),q); put(e,e+d,LFOV,mix(1.7,4.4,seg(X,.35,1)),mix(.34,.62,q),2.2*math.sin(math.pi*q)); bg.inputs[1].default_value=mix(.9,E('NIGHT',.84),q); sl.energy=mix(3.6,2.4,q)
NIGHT=E('NIGHT',.84)      # the sun is lower by the time the camera is here
def pose_rungs(X):      # X of the six are lit
    pose0(T1); put(LE,AIMB,LFOV,4.4,.62); bg.inputs[1].default_value=NIGHT; sl.energy=2.4
    for i in range(6): RUNG[i].default_value=E('LIT',3.4)*clamp(X-i)
if SHOT!='open': pose=globals()['pose_'+SHOT]
if SHOT=='whip': HB=.55/30/E('WHIP',.62)
def frame(X):
    h={'open':.55/30,'whip':globals().get('HB',0)}.get(SHOT,0)
    r.use_motion_blur=h>0
    if not h: cam.animation_data_clear(); sc.frame_set(1); pose(X); return
    for fr,x in ((0,X-h),(2,X+h),(1,X)):
        pose(x)
        if fr!=1:
            for q in ('location','rotation_quaternion'): cam.keyframe_insert(q,frame=fr)
    sc.frame_set(1)
if __name__=='__main__':
    import time
    for X in XS:
        f='%s%07.4f.png'%(OUT,X)
        if os.path.exists(f): continue
        T0=time.time(); frame(X); r.filepath=f; bpy.ops.render.render(write_still=True); print('FRAME',X,round(time.time()-T0,1),[[round(v,4) for v in seen(p)] for p in (((-BW,0,BH),(BW,0,BH),(BW,0,.03),(-BW,0,.03)) if SHOT!='rungs' else [(LX+q*RW,y,z) for y,z in RPOS for q in (-1,1)])],flush=True)
