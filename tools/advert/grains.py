"""Grains of real sand for Blender: rounded, glassy, soft-faceted. Eight shapes, four materials."""
import bpy, math, numpy as np
from mathutils import noise, Vector
def lin(h):
    c=[int(h[i:i+2],16)/255 for i in (1,3,5)]; return tuple(((x+.055)/1.055)**2.4 if x>.04045 else x/12.92 for x in c)
def shape(seed, sub=4, NP=17, k=26.):
    r=np.random.default_rng(seed); bpy.ops.mesh.primitive_ico_sphere_add(subdivisions=sub, radius=1); o=bpy.context.object; m=o.data
    v=np.empty(len(m.vertices)*3,np.float32); m.vertices.foreach_get('co',v); v=v.reshape(-1,3); v/=np.linalg.norm(v,axis=1,keepdims=True)
    P=r.normal(size=(NP,3)); P/=np.linalg.norm(P,axis=1,keepdims=True); d=r.uniform(.64,.95,NP)
    # how far out each direction gets before a soft plane stops it
    c=v@P.T; t=np.where(c>.05,d/np.maximum(c,.05),4.); t=np.minimum(t,1.16); rad=-np.log(np.exp(-k*t).sum(1)+math.exp(-k*1.12))/k
    n=np.array([noise.fractal(Vector(p*2.1+seed*7.3),.9,2.1,4) for p in v]); f=np.array([noise.noise(Vector(p*9+seed)) for p in v])
    g=np.array([noise.fractal(Vector(p*13+seed*3.1),1.,2.,5) for p in v]) if sub>4 else 0
    rad=rad*(1+.035*n+.008*f+.010*g); v=v*rad[:,None]*np.array([1,r.uniform(.72,.95),r.uniform(.66,.9)])
    m.vertices.foreach_set('co',v.astype(np.float32).ravel()); m.update(); m.polygons.foreach_set('use_smooth',[True]*len(m.polygons)); o.name='grain%d'%seed; return o
def material(name, base, trans=.75, rough=.22, sub=.0, dens=1.6, tint=None):
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']
    b.inputs['Base Color'].default_value=(*base,1); b.inputs['Roughness'].default_value=rough; b.inputs['Transmission Weight'].default_value=trans; b.inputs['IOR'].default_value=1.46
    if sub: b.inputs['Subsurface Weight'].default_value=sub; b.inputs['Subsurface Radius'].default_value=(.6,.3,.16); b.inputs['Subsurface Scale'].default_value=.35
    # tiny pits, so it is worn and never a marble
    tc=nt.nodes.new('ShaderNodeTexCoord'); ns=nt.nodes.new('ShaderNodeTexNoise'); ns.inputs['Scale'].default_value=7; ns.inputs['Detail'].default_value=9; bp=nt.nodes.new('ShaderNodeBump'); bp.inputs['Strength'].default_value=.32; bp.inputs['Distance'].default_value=.08
    nt.links.new(tc.outputs['Object'],ns.inputs['Vector']); nt.links.new(ns.outputs['Fac'],bp.inputs['Height']); nt.links.new(bp.outputs['Normal'],b.inputs['Normal'])
    rr=nt.nodes.new('ShaderNodeMapRange'); rr.inputs[3].default_value=rough*.45; rr.inputs[4].default_value=min(1,rough*2.1); nt.links.new(ns.outputs['Fac'],rr.inputs[0]); nt.links.new(rr.outputs[0],b.inputs['Roughness'])
    if tint:
        va=nt.nodes.new('ShaderNodeVolumeAbsorption'); va.inputs['Color'].default_value=(*tint,1); va.inputs['Density'].default_value=dens; nt.links.new(va.outputs[0],nt.nodes['Material Output'].inputs['Volume'])
    return m
def kinds():
    return [material('quartz',(.93,.90,.86),.86,.16,0,.35,(.96,.84,.72)), material('milk',(.86,.76,.67),.30,.34), material('amber',(1,.70,.44),.90,.14,0,1.15,(1,.47,.17)), material('ember',(1,.42,.16),.80,.22,0,1.7,(1,.33,.09))]
def reset(w,h,spp,scale=100,seed=0):
    bpy.ops.wm.read_factory_settings(use_empty=True); s=bpy.context.scene; s.render.engine='CYCLES'; c=s.cycles; c.device='CPU'; c.samples=spp; c.use_adaptive_sampling=True; c.adaptive_threshold=.05; c.adaptive_min_samples=6
    c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_prefilter='FAST'; c.denoising_quality='BALANCED'; c.filter_width=1.2; c.max_bounces=5; c.transmission_bounces=5; c.diffuse_bounces=1; c.glossy_bounces=2; c.volume_bounces=0; c.use_light_tree=False; c.min_light_bounces=0; c.min_transparent_bounces=0; c.light_sampling_threshold=.02; c.caustics_reflective=False; c.caustics_refractive=False; c.sample_clamp_indirect=6; c.blur_glossy=.6; c.seed=seed
    s.render.resolution_x=w; s.render.resolution_y=h; s.render.resolution_percentage=scale; s.render.film_transparent=False; s.render.use_persistent_data=True; s.render.threads_mode='AUTO'
    s.view_settings.view_transform='Raw' if False else 'Standard'; s.render.image_settings.file_format='OPEN_EXR'; s.render.image_settings.color_depth='16'; s.render.image_settings.exr_codec='DWAA'
    wd=bpy.data.worlds.new('w'); s.world=wd; wd.use_nodes=True; wd.node_tree.nodes['Background'].inputs[0].default_value=(0,0,0,1); return s
def area(name,loc,target,size,sizey,power,col,shape='RECTANGLE',spread=math.pi):
    l=bpy.data.lights.new(name,'AREA'); l.shape=shape; l.size=size; l.size_y=sizey; l.energy=power; l.color=col; l.spread=spread; o=bpy.data.objects.new(name,l); bpy.context.collection.objects.link(o); o.location=loc; aim(o,target); return o
def aim(o,t):   # level with the ground, always: y is up
    z=(Vector(o.location)-Vector(t)).normalized(); u=Vector((0,1,0)) if abs(z.y)<.995 else Vector((0,0,1)); x=u.cross(z).normalized(); y=z.cross(x); from mathutils import Matrix
    o.rotation_mode='QUATERNION'; o.rotation_quaternion=Matrix((x,y,z)).transposed().to_quaternion()
