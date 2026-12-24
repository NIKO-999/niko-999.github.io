# python anat.py <view,...> <size> <samples>
import bpy, sys, os, math, re, numpy as np
from mathutils import Matrix, Vector
A=sys.argv[:]
def mat(name, base, rough, metal, coat=0, coatr=.1, spec=.5, bump=None, extra=None, glow=0):
    m = bpy.data.materials.new(name); m.use_nodes = True; nt = m.node_tree; b = nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value = (base, base, base, 1); b.inputs['Roughness'].default_value = rough; b.inputs['Metallic'].default_value = metal
    b.inputs['Coat Weight'].default_value = coat; b.inputs['Coat Roughness'].default_value = coatr; b.inputs['Specular IOR Level'].default_value = spec
    if glow: b.inputs['Emission Color'].default_value = (1, 1, 1, 1); b.inputs['Emission Strength'].default_value = glow
    if bump:   # a fine surface, so the light breaks up a little instead of sliding over plastic
        n = nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value = bump[0]; n.inputs['Detail'].default_value = 3
        c = nt.nodes.new('ShaderNodeTexCoord'); u = nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value = bump[1]; u.inputs['Distance'].default_value = .01
        nt.links.new(c.outputs['Object'], n.inputs['Vector']); nt.links.new(n.outputs['Fac'], u.inputs['Height']); nt.links.new(u.outputs['Normal'], b.inputs['Normal'])
    if extra: extra(nt, b)
    return m
def panel(pos, w, h, e, soft=1.6):
    # a softbox: bright in the middle and gone by its edge, which is what gives a highlight a tail
    me = bpy.data.meshes.new('p'); me.from_pydata([(-w/2, -h/2, 0), (w/2, -h/2, 0), (w/2, h/2, 0), (-w/2, h/2, 0)], [], [(0, 1, 2, 3)]); u = me.uv_layers.new(); u.data.foreach_set('uv', [0, 0, 1, 0, 1, 1, 0, 1])
    o = bpy.data.objects.new('p', me); bpy.context.scene.collection.objects.link(o); o.matrix_world = Matrix.Translation(pos) @ (-Vector(pos)).to_track_quat('Z', 'Y').to_matrix().to_4x4(); o.visible_camera = False
    m = bpy.data.materials.new('l'); m.use_nodes = True; nt = m.node_tree; nt.nodes.clear(); out = nt.nodes.new('ShaderNodeOutputMaterial'); em = nt.nodes.new('ShaderNodeEmission'); uv = nt.nodes.new('ShaderNodeUVMap'); sx = nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(uv.outputs[0], sx.inputs[0])
    def bell(s):
        a = nt.nodes.new('ShaderNodeMath'); a.operation = 'MULTIPLY'; a.inputs[1].default_value = math.pi; nt.links.new(s, a.inputs[0]); b = nt.nodes.new('ShaderNodeMath'); b.operation = 'SINE'; nt.links.new(a.outputs[0], b.inputs[0]); c = nt.nodes.new('ShaderNodeMath'); c.operation = 'POWER'; c.inputs[1].default_value = soft; nt.links.new(b.outputs[0], c.inputs[0]); return c.outputs[0]
    k = nt.nodes.new('ShaderNodeMath'); k.operation = 'MULTIPLY'; nt.links.new(bell(sx.outputs[0]), k.inputs[0]); nt.links.new(bell(sx.outputs[1]), k.inputs[1]); g = nt.nodes.new('ShaderNodeMath'); g.operation = 'MULTIPLY'; g.inputs[1].default_value = e; nt.links.new(k.outputs[0], g.inputs[0]); nt.links.new(g.outputs[0], em.inputs['Strength']); nt.links.new(em.outputs[0], out.inputs[0]); me.materials.append(m)
GR=['Chest','Shoulders','Triceps','Biceps','Hamstrings','Quads','Glutes','Calves','Abs','Back','Tract','Other','Bone']
VIEW={'back':((0,3000,1330),(0,-60,1255),15.2),'front':((0,-3300,1290),(0,-60,1215),13.2),'legf':((900,-4100,640),(0,-60,600),15),'legb':((-700,4100,640),(0,-60,600),15),'fullf':((0,-6000,860),(0,-60,800),15.6),'fullb':((0,6000,860),(0,-60,800),15.6)}
B=np.load('body.npy',allow_pickle=True)
HEAD=r'mandible|occipital|parietal|temporal|frontal|zygomatic|maxilla|digastric|capitis|sternohy|omohy|masseter'
def scene():
    bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene; ob=[]
    def fib(nt,b):   # muscle runs in fibres, so the surface is brushed along its length
        t=nt.nodes.new('ShaderNodeTexCoord'); mp=nt.nodes.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(.9,.9,.10); n=nt.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=.55; n.inputs['Detail'].default_value=4; u=nt.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=.5; u.inputs['Distance'].default_value=1.6
        nt.links.new(t.outputs['Object'],mp.inputs[0]); nt.links.new(mp.outputs[0],n.inputs['Vector']); nt.links.new(n.outputs[0],u.inputs['Height']); nt.links.new(u.outputs['Normal'],b.inputs['Normal'])
    ms=mat('mus',.13,.36,0,.25,.25,.5,extra=fib); mt=mat('ten',.2,.42,0,.2,.3,.5,extra=fib); bn=mat('bone',.12,.5,0)
    for n,g,V,F in B:
        if re.search(HEAD,n): continue
        me=bpy.data.meshes.new(n); me.vertices.add(len(V)); me.vertices.foreach_set('co',(V*.01).ravel()); me.loops.add(len(F)*3); me.loops.foreach_set('vertex_index',F.ravel()); me.polygons.add(len(F)); me.polygons.foreach_set('loop_start',np.arange(len(F),dtype='i4')*3); me.polygons.foreach_set('use_smooth',np.ones(len(F),bool)); me.update(calc_edges=True); me.materials.append(bn if g=='Bone' else mt if g=='Tract' else ms); o=bpy.data.objects.new(n,me); o['g']=GR.index(g); sc.collection.objects.link(o); ob.append(o)
    return sc,ob
def render(sc,ob,v,size,smp):
    from mathutils import Matrix,Vector
    c,t,fov=VIEW[v]; c=Vector(c)*.01; t=Vector(t)*.01
    for o in [o for o in sc.objects if o.type=='CAMERA' or o.name.startswith('p') and 'g' not in o]: bpy.data.objects.remove(o)
    cd=bpy.data.cameras.new('c'); cd.angle=math.radians(fov); co=bpy.data.objects.new('c',cd); fr=(c-t).normalized(); rt=Vector((0,0,1)).cross(fr).normalized(); up=fr.cross(rt); co.matrix_world=Matrix(((rt.x,up.x,fr.x,c.x),(rt.y,up.y,fr.y,c.y),(rt.z,up.z,fr.z,c.z),(0,0,0,1))); sc.collection.objects.link(co); sc.camera=co
    s=(c-t).length*math.tan(math.radians(fov/2)); keep={o.name for o in sc.objects}
    for x,y,z,w,h,e in LT: panel(tuple((rt*x+up*y+fr*z)*s),w*s,h*s,e,1.3)
    for o in sc.objects:
        if o.name not in keep: o.matrix_world=Matrix.Translation(t)@o.matrix_world
    if not sc.world: w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(0,0,0,1)
    r=sc.render; r.engine='CYCLES'; r.resolution_x=r.resolution_y=size; r.film_transparent=True; r.image_settings.file_format='OPEN_EXR'; r.image_settings.color_depth='32'; r.threads_mode='FIXED'; r.threads=int(os.environ.get('TH','4'))
    def go(nm,n,dn):
        sc.cycles.samples=n; sc.cycles.use_denoising=dn; r.filepath=os.path.abspath(nm+'.exr'); bpy.ops.render.render(write_still=True); im=bpy.data.images.load(r.filepath); a=np.empty(size*size*4,'f'); im.pixels.foreach_get(a); np.save(nm+'.npy',a.reshape(size,size,4)[::-1]); bpy.data.images.remove(im)
    sc.cycles.max_bounces=3; go('a-'+v,smp,True)
    old=[o.data.materials[0] for o in ob]; em=[]
    for i in range(len(GR)):
        m=bpy.data.materials.new('e%d'%i); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); o=nt.nodes.new('ShaderNodeOutputMaterial'); e=nt.nodes.new('ShaderNodeEmission'); e.inputs[1].default_value=i+1; nt.links.new(e.outputs[0],o.inputs[0]); em.append(m)
    for o in ob: o.data.materials[0]=em[o['g']]
    f=sc.cycles.pixel_filter_type; sc.cycles.pixel_filter_type='BOX'; go('i-'+v,1,False); sc.cycles.pixel_filter_type=f
    for o,m in zip(ob,old): o.data.materials[0]=m
LT=[(-2.4,1.0,-.7,1.0,3.6,17),(2.5,1.2,-.9,.9,3.6,16),(0,3.0,.9,2.6,.8,13),(-1.4,2.4,3.0,1.2,1.2,1.5)]
if __name__=='__main__':
    sc,ob=scene()
    for v in A[1].split(','): render(sc,ob,v,int(A[2]),int(A[3])); print('done',v,flush=True)
