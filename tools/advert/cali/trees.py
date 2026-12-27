"""The outlines of five trees, black over nothing, for park3d.js to stand round the park: python3 trees.py OUT_FOLDER (bpy, as park.py)"""
import bpy, sys, math, random, os
from mathutils import Vector, Quaternion
OUT=sys.argv[1]; random.seed(int(os.environ.get('SEED',7))); bpy.ops.wm.read_factory_settings(use_empty=True); sc=bpy.context.scene
import addon_utils; addon_utils.enable('cycles'); sc.render.engine='CYCLES'; sc.cycles.samples=24; sc.cycles.use_denoising=False; sc.cycles.max_bounces=1
r=sc.render; r.film_transparent=True; r.resolution_x=r.resolution_y=1024; r.image_settings.color_mode='RGBA'
m=bpy.data.materials.new('k'); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(0,0,0,1); b.inputs['Specular IOR Level'].default_value=0
cam=bpy.data.objects.new('c',bpy.data.cameras.new('c')); cam.data.type='ORTHO'; cam.data.ortho_scale=12; cam.location=(0,-40,5.95); cam.rotation_euler=(math.pi/2,0,0); sc.collection.objects.link(cam); sc.camera=cam
for k in range(5):
    v=[];f=[]; g=lambda: max(-2.6,min(2.6,random.gauss(0,1.5))); blobs=[((g(),g(),random.uniform(3.6,9.2)),random.uniform(1.0,2.0)) for _ in range(15)]
    for _ in range(17000):
        cc,rr=random.choice(blobs); d=Vector((random.gauss(0,1),random.gauss(0,1),random.gauss(0,.8))).normalized()*rr*random.uniform(.45,1.1); p=Vector(cc)+d; n=len(v); s=random.uniform(.045,.095); q=Quaternion([random.gauss(0,1) for _ in range(4)]).normalized()
        v+=[tuple(p+q@Vector(z)*s) for z in ((-1,-.6,0),(1,-.6,0),(1,.6,0),(-1,.6,0))]; f.append((n,n+1,n+2,n+3))
    def limb(p,q,a,b_):
        n=len(v); d=(Vector(q)-Vector(p)).to_track_quat('Z','Y')
        for pt,rd in ((p,a),(q,b_)):
            for i in range(7): v.append(tuple(Vector(pt)+d@Vector((math.cos(i/7*6.283)*rd,math.sin(i/7*6.283)*rd,0))))
        f.extend([(n+i,n+(i+1)%7,n+7+(i+1)%7,n+7+i) for i in range(7)])
    limb((0,0,-.3),(.1,0,4.2),.22,.15)
    for cc,rr in blobs[:9]: limb((.1,0,random.uniform(2.6,4.2)),cc,.09,.03)
    me=bpy.data.meshes.new('t'); me.from_pydata(v,[],f); me.materials.append(m); o=bpy.data.objects.new('t',me); sc.collection.objects.link(o); r.filepath=f'{OUT}/tree-{k}.png'; bpy.ops.render.render(write_still=True); bpy.data.objects.remove(o)
