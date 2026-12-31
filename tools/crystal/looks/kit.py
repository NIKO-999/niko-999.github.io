import bpy, math, random, sys, os
from mathutils import Vector
FT='/usr/share/fonts/opentype/inter/'
TIERS=['c','u','r','e','l','m','h','x']
HEX=dict(c='#c3c9d4',u='#22e07f',r='#3b9dff',e='#8f6bff',l='#ffb52e',m='#ff3d80',h='#d93cf2',x='#ff5a2a')
TX=dict(c='10',u='25',r='50',e='100',l='365',m='1M',h='?',x='25')
def lin(h):
    h=h.lstrip('#');v=[int(h[i:i+2],16)/255 for i in(0,2,4)]
    return tuple((x/12.92 if x<=.04045 else((x+.055)/1.055)**2.4) for x in v)
def mixc(a,b,t): return tuple(x*(1-t)+y*t for x,y in zip(a,b))
def reset(res=560,spp=56):
    bpy.ops.wm.read_factory_settings(use_empty=True);s=bpy.context.scene
    s.render.engine='CYCLES';c=s.cycles;c.device='CPU';c.samples=spp;c.use_denoising=True;c.max_bounces=10;c.transmission_bounces=10;c.transparent_max_bounces=10;c.sample_clamp_indirect=4;c.caustics_reflective=False;c.caustics_refractive=False
    s.render.resolution_x=s.render.resolution_y=res;s.render.film_transparent=True;s.view_settings.view_transform='Standard'
    s.render.image_settings.file_format='PNG';s.render.image_settings.color_mode='RGBA';s.render.threads_mode='FIXED';s.render.threads=int(os.environ.get('TH','2'))
    w=bpy.data.worlds.new('w');s.world=w;w.use_nodes=True;w.node_tree.nodes['Background'].inputs[0].default_value=(.02,.022,.028,1);return s
def aim(o,at=(0,0,0)):
    from mathutils import Matrix
    z=(o.location-Vector(at)).normalized();x=Vector((0,1,0)).cross(z)
    x=x.normalized() if x.length>1e-4 else Vector((1,0,0));y=z.cross(x);o.rotation_euler=Matrix((x,y,z)).transposed().to_euler()
def cam(loc=(1.55,.75,6.2),at=(0,0,0),lens=66):
    d=bpy.data.cameras.new('c');d.lens=lens;o=bpy.data.objects.new('c',d);bpy.context.collection.objects.link(o);o.location=loc;aim(o,at);bpy.context.scene.camera=o
def area(loc,size,col,p,at=(0,0,0),sy=None):
    d=bpy.data.lights.new('a','AREA');d.energy=p;d.color=col;d.size=size
    if sy: d.shape='RECTANGLE';d.size_y=sy
    o=bpy.data.objects.new('a',d);bpy.context.collection.objects.link(o);o.location=loc;aim(o,at);return o
def studio(col,k=1,tint=1):
    area((-3.2,3.6,3.6),2.6,(1,.97,.93),150*k);area((3.8,1.2,2.2),.5,(1,1,1),70*k,sy=4);area((-3.6,-.4,-1.6),.6,col,170*tint,sy=4);area((2.6,-2.8,-2.2),1.6,col,150*tint);area((0,4.5,-1.5),3,(1,1,1),45*k)
def mat(base=(.01,.01,.012),metal=0,rough=.2,coat=0,emi=None,es=0,trans=0,ior=1.45,alpha=1):
    m=bpy.data.materials.new('m');m.use_nodes=True;b=m.node_tree.nodes['Principled BSDF'];I=b.inputs
    I['Base Color'].default_value=(*base,1);I['Metallic'].default_value=metal;I['Roughness'].default_value=rough;I['Coat Weight'].default_value=coat;I['Coat Roughness'].default_value=.04;I['Transmission Weight'].default_value=trans;I['IOR'].default_value=ior;I['Alpha'].default_value=alpha
    if emi: I['Emission Color'].default_value=(*emi,1);I['Emission Strength'].default_value=es
    return m
def light(col,s):
    m=bpy.data.materials.new('l');m.use_nodes=True;n=m.node_tree;n.nodes.clear();e=n.nodes.new('ShaderNodeEmission');e.inputs[0].default_value=(*col,1);e.inputs[1].default_value=s;o=n.nodes.new('ShaderNodeOutputMaterial');n.links.new(e.outputs[0],o.inputs[0]);return m
def ramp_emit(m,col,hot,axis='Y',lo=-1,hi=1,s=3,noise=.5,scale=1.6,seed=0,gam=1.6):
    """light rising from the foot of a thing and drifting off as it goes up, as the app's own light does"""
    n=m.node_tree;N=n.nodes;L=n.links;b=N['Principled BSDF'];tc=N.new('ShaderNodeTexCoord');sp=N.new('ShaderNodeSeparateXYZ');L.new(tc.outputs['Object'],sp.inputs[0])
    nz=N.new('ShaderNodeTexNoise');nz.noise_dimensions='4D';nz.inputs['W'].default_value=seed;nz.inputs['Scale'].default_value=scale;nz.inputs['Detail'].default_value=1.5;L.new(tc.outputs['Object'],nz.inputs['Vector'])
    mr=N.new('ShaderNodeMapRange');mr.inputs[1].default_value=lo;mr.inputs[2].default_value=hi;mr.inputs[3].default_value=1;mr.inputs[4].default_value=0;L.new(sp.outputs[axis],mr.inputs[0])
    a=N.new('ShaderNodeMath');a.operation='MULTIPLY_ADD';L.new(nz.outputs[0],a.inputs[0]);a.inputs[1].default_value=noise*2;a.inputs[2].default_value=-noise
    ad=N.new('ShaderNodeMath');ad.operation='ADD';ad.use_clamp=True;L.new(mr.outputs[0],ad.inputs[0]);L.new(a.outputs[0],ad.inputs[1])
    pw=N.new('ShaderNodeMath');pw.operation='POWER';L.new(ad.outputs[0],pw.inputs[0]);pw.inputs[1].default_value=gam
    cr=N.new('ShaderNodeValToRGB');e=cr.color_ramp.elements;e[0].position=0;e[0].color=(*mixc((0,0,0),col,.35),1);e[1].position=1;e[1].color=(*hot,1);k=cr.color_ramp.elements.new(.6);k.color=(*col,1);L.new(pw.outputs[0],cr.inputs[0])
    L.new(cr.outputs[0],b.inputs['Emission Color']);mu=N.new('ShaderNodeMath');mu.operation='MULTIPLY';L.new(pw.outputs[0],mu.inputs[0]);mu.inputs[1].default_value=s;L.new(mu.outputs[0],b.inputs['Emission Strength']);return m
def shape(pts,depth=.12,bev=.05,m=None,z=0,holes=(),res=6):
    c=bpy.data.curves.new('s','CURVE');c.dimensions='2D';c.fill_mode='BOTH';c.extrude=depth;c.bevel_depth=bev;c.bevel_resolution=res;c.offset=-bev
    for p in (pts,*holes):
        s=c.splines.new('POLY');s.points.add(len(p)-1)
        for i,(x,y) in enumerate(p): s.points[i].co=(x,y,0,1)
        s.use_cyclic_u=True
    o=bpy.data.objects.new('s',c);bpy.context.collection.objects.link(o);o.location.z=z
    if m: c.materials.append(m)
    return o
def squir(r=1,n=5,k=160,sx=1,sy=1):
    out=[]
    for i in range(k):
        a=2*math.pi*i/k;c,s=math.cos(a),math.sin(a);out.append((sx*r*math.copysign(abs(c)**(2/n),c),sy*r*math.copysign(abs(s)**(2/n),s)))
    return out
def poly(n,r=1,rot=0,rd=.16,k=9):
    P=[Vector((r*math.cos(rot+2*math.pi*i/n),r*math.sin(rot+2*math.pi*i/n))) for i in range(n)];out=[]
    for i in range(n):
        a,b,c=P[i-1],P[i],P[(i+1)%n];u=b+(a-b).normalized()*rd*r;v=b+(c-b).normalized()*rd*r
        for j in range(k+1): t=j/k;q=u*(1-t)**2+b*2*t*(1-t)+v*t*t;out.append((q.x,q.y))
    return out
def text(t,size=1,depth=.06,bev=.018,m=None,loc=(0,0,0),font='Inter-Bold.otf',sp=.95):
    c=bpy.data.curves.new('t','FONT');c.body=t;c.font=bpy.data.fonts.load(FT+font,check_existing=True);c.size=size;c.extrude=depth;c.bevel_depth=bev;c.bevel_resolution=4;c.align_x='CENTER';c.align_y='CENTER';c.space_character=sp
    o=bpy.data.objects.new('t',c);bpy.context.collection.objects.link(o)
    if m: c.materials.append(m)
    bpy.context.view_layer.update();bb=[Vector(v) for v in o.bound_box];cx=(min(v.x for v in bb)+max(v.x for v in bb))/2;cy=(min(v.y for v in bb)+max(v.y for v in bb))/2;o.location=(loc[0]-cx,loc[1]-cy,loc[2]);o['w']=max(v.x for v in bb)-min(v.x for v in bb);o['h']=max(v.y for v in bb)-min(v.y for v in bb);return o
def fitn(t): return {1:1.25,2:1.12,3:.8}[len(t)]
def cyl(r,h,y,m,bev=.03,r2=None,seg=128):
    """a turned stand, its axis up the page"""
    r2=r2 or r;pr=[(0,-h/2)];
    for a in range(7): t=math.pi/2*a/6;pr.append((r-bev+bev*math.sin(t),-h/2+bev-bev*math.cos(t)))
    for a in range(7): t=math.pi/2*a/6;pr.append((r2-bev+bev*math.cos(t),h/2-bev+bev*math.sin(t)))
    pr.append((0,h/2));V=[];F=[];n=len(pr)
    for i in range(seg):
        a=2*math.pi*i/seg
        for q,yy in pr: V.append((q*math.cos(a),yy+y,q*math.sin(a)))
    for i in range(seg):
        for j in range(n-1): a=i*n+j;b=((i+1)%seg)*n+j;F.append((a,a+1,b+1,b))
    return mesh(V,F,m,smooth=40)
def mesh(V,F,m=None,smooth=None):
    d=bpy.data.meshes.new('m');d.from_pydata(V,[],F);d.validate();d.update();o=bpy.data.objects.new('m',d);bpy.context.collection.objects.link(o)
    if m: d.materials.append(m)
    if smooth:
        for p in d.polygons: p.use_smooth=True
        d.set_sharp_from_angle(angle=math.radians(smooth))
    return o
def tube(pts,r,m,cyc=False):
    c=bpy.data.curves.new('b','CURVE');c.dimensions='3D';c.bevel_depth=r;c.bevel_resolution=6;c.use_fill_caps=True;s=c.splines.new('POLY');s.points.add(len(pts)-1)
    for i,p in enumerate(pts): s.points[i].co=(*p,1)
    s.use_cyclic_u=cyc;o=bpy.data.objects.new('b',c);bpy.context.collection.objects.link(o);c.materials.append(m);return o
def arc(r,a0,a1,z=0,k=140): return [(r*math.cos(a0+(a1-a0)*i/k),r*math.sin(a0+(a1-a0)*i/k),z) for i in range(k+1)]
def ball(r,loc,m):
    bpy.ops.mesh.primitive_uv_sphere_add(radius=r,location=loc,segments=64,ring_count=32);o=bpy.context.object;bpy.ops.object.shade_smooth();o.data.materials.append(m);return o
def grains(P,r,m):
    """thousands of one grain, drawn as one"""
    if not P: return
    bpy.ops.mesh.primitive_ico_sphere_add(radius=r,subdivisions=1);g=bpy.context.object;g.data.materials.append(m)
    d=bpy.data.meshes.new('p');d.from_pydata(P,[],[]);o=bpy.data.objects.new('p',d);bpy.context.collection.objects.link(o);g.parent=o;o.instance_type='VERTS'
def go(path): s=bpy.context.scene;s.render.filepath=path;bpy.ops.render.render(write_still=True)
