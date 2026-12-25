"""The Samsung ads' pictures, ray traced: real reflections, soft lamps, a polished floor. The app's screens and the words go on afterwards, so they stay sharp.
   DIR=work [SCALE=2] [SPP=64] python render.py 1-coming ...     needs work/phone.json (dump.js), work/list.json, work/screens; out goes to work/rt/<name>.npy and .json"""
import bpy, json, math, os, sys, time
import numpy as np
from mathutils import Matrix, Vector
D=os.environ['DIR']; SC=float(os.environ.get('SCALE','2')); SPP=int(os.environ.get('SPP','64')); U=.01   # one unit is 100 px of the 1080 x 1920 page
LIST=json.load(open(D+'/list.json')); GEO=json.load(open(D+'/phone.json')); FL=LIST['floor']; os.makedirs(D+'/rt',exist_ok=True)
SW,SH,SR,LIFT=1,2.163,.046,1.0815+.021
def nodes(m): m.use_nodes=True; return m.node_tree
def pbr(name,col,**k):
    m=bpy.data.materials.new(name); b=nodes(m).nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*col,1)
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m
def grain(m,scale,amt):          # a very fine tooth, so satin metal and frosted glass break the light up a little
    t=m.node_tree; b=t.nodes['Principled BSDF']; n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=scale; n.inputs['Detail'].default_value=2; c=t.nodes.new('ShaderNodeTexCoord'); t.links.new(c.outputs['Object'],n.inputs['Vector'])
    u=t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=amt; u.inputs['Distance'].default_value=.002; t.links.new(n.outputs[0],u.inputs['Height']); t.links.new(u.outputs[0],b.inputs['Normal']); return m
def clear(name):                 # a pane with no thickness: see through it, and catch the lamps on it
    m=bpy.data.materials.new(name); t=nodes(m); t.nodes.clear(); a=t.nodes.new('ShaderNodeBsdfTransparent'); g=t.nodes.new('ShaderNodeBsdfGlossy'); g.inputs['Roughness'].default_value=.01; g.inputs['Color'].default_value=(.24,.30,.50,1)
    f=t.nodes.new('ShaderNodeFresnel'); f.inputs[0].default_value=1.45; x=t.nodes.new('ShaderNodeMixShader'); o=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(f.outputs[0],x.inputs[0]); t.links.new(a.outputs[0],x.inputs[1]); t.links.new(g.outputs[0],x.inputs[2]); t.links.new(x.outputs[0],o.inputs[0]); return m
def glow(name,img=None,k=1.,col=(1,1,1),soft=False):
    m=bpy.data.materials.new(name); t=nodes(m); t.nodes.clear(); e=t.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(*col,1); e.inputs[1].default_value=k; o=t.nodes.new('ShaderNodeOutputMaterial'); t.links.new(e.outputs[0],o.inputs[0])
    if img: i=t.nodes.new('ShaderNodeTexImage'); i.image=bpy.data.images.load(img); i.extension='CLIP'; t.links.new(i.outputs[0],e.inputs[0])
    if soft:                     # brightest in the middle, nothing at the edge
        c=t.nodes.new('ShaderNodeTexCoord'); s=t.nodes.new('ShaderNodeVectorMath'); s.operation='SUBTRACT'; s.inputs[1].default_value=(.5,.5,0); l=t.nodes.new('ShaderNodeVectorMath'); l.operation='LENGTH'; r=t.nodes.new('ShaderNodeMapRange'); r.interpolation_type='SMOOTHERSTEP'
        r.inputs[1].default_value=0; r.inputs[2].default_value=.5; r.inputs[3].default_value=k; r.inputs[4].default_value=0; t.links.new(c.outputs['UV'],s.inputs[0]); t.links.new(s.outputs[0],l.inputs[0]); t.links.new(l.outputs['Value'],r.inputs[0]); t.links.new(r.outputs[0],e.inputs[1])
    return m
def plane(name,at,size,mat,to=None,cam=False):
    m=bpy.data.meshes.new(name); w,h=size[0]/2,size[1]/2; m.from_pydata([(-w,-h,0),(w,-h,0),(w,h,0),(-w,h,0)],[],[(0,1,2,3)]); u=m.uv_layers.new(); u.data.foreach_set('uv',[0,0,1,0,1,1,0,1]); m.materials.append(mat); o=bpy.data.objects.new(name,m); bpy.context.collection.objects.link(o); o.location=at
    if to is not None: o.rotation_euler=(Vector(to)-Vector(at)).to_track_quat('Z','Y').to_euler()
    o.visible_camera=cam; o.visible_shadow=False; return o
def go(q):
    t0=time.time(); bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene; S.render.engine='CYCLES'; C=S.cycles; C.device='CPU'; C.samples=SPP; C.use_adaptive_sampling=True; C.adaptive_threshold=.012; C.use_denoising=True; C.denoiser='OPENIMAGEDENOISE'; C.max_bounces=10; C.sample_clamp_indirect=6; C.caustics_reflective=False
    S.render.resolution_x,S.render.resolution_y=1080,1920; S.render.resolution_percentage=int(100*SC); S.view_settings.view_transform='Raw'; S.render.image_settings.file_format='OPEN_EXR'; S.render.image_settings.color_mode='RGBA'; S.render.image_settings.color_depth='16'
    W=bpy.data.worlds.new('w'); S.world=W; b=nodes(W).nodes.get('Background') or W.node_tree.nodes.new('ShaderNodeBackground'); b.inputs[0].default_value=(.8,.86,1,1); b.inputs[1].default_value=0
    M=dict(metal=grain(pbr('metal',(.30,.30,.31),Metallic=1,Roughness=.30),900,.10),edge=pbr('edge',(.62,.62,.64),Metallic=1,Roughness=.16),edge2=pbr('edge2',(.30,.30,.32),Metallic=1,Roughness=.2),shine=pbr('shine',(.3,.3,.32),Metallic=1,Roughness=.2),
      ant=pbr('ant',(.035,.035,.037),Roughness=.5),front=pbr('front',(.0012,.0012,.0015),Roughness=.02),back=grain(pbr('back',(.085,.085,.09),Metallic=.35,Roughness=.40,Coat_Weight=.25,Coat_Roughness=.28),1400,.06),dark=pbr('dark',(.002,.002,.002),Roughness=.7),barrel=pbr('barrel',(.012,.012,.013),Roughness=.35),
      lens=pbr('lens',(.0015,.0015,.002),Roughness=.015,Specular_IOR_Level=.16),deep=pbr('deep',(.004,.004,.005),Roughness=.22),coat=pbr('coat',(.004,.010,.055),Roughness=.03,Coat_Weight=1,Coat_Tint=(.35,.5,1,1),Specular_IOR_Level=1),
      lamp=pbr('lamp',(.95,.86,.66),Roughness=.25,Coat_Weight=1,Emission_Color=(1,.86,.62,1),Emission_Strength=.22),phos=pbr('phos',(.95,.72,.28),Roughness=.5,Emission_Color=(1,.72,.3,1),Emission_Strength=.3),cover=clear('cover'),pen=grain(pbr('pen',(.21,.21,.22),Metallic=.4,Roughness=.36),900,.08))
    fy=(960-FL)*U
    # the lamps: a big soft one up to the left, a tall strip each side for the frame, one overhead, and the Ember behind everything
    plane('key',(-9,9,17),(13,13),glow('key',k=2.4,soft=True),(0,0,0)); plane('wash',(-13,5,12),(15,13),glow('wash',k=4.6,col=(.96,.98,1),soft=True),(0,0,0)); plane('washr',(13,6,12),(13,8),glow('washr',k=.7,soft=True),(0,0,0))
    plane('riml',(-13,1,-9),(5,18),glow('riml',k=5,col=(.93,.96,1),soft=True),(0,0,0)); plane('rimr',(13,1,-9),(5,18),glow('rimr',k=5,col=(1,.97,.94),soft=True),(0,0,0))
    plane('top',(0,15,-1),(16,6),glow('top',k=6,soft=True),(0,0,0)); plane('dot',(-3.4,7.4,22),(2.2,2.2),glow('dot',k=26),(0,1,0)); plane('low',(-6,-3,10),(5,3),glow('low',k=1.1,col=(1,.30,.10),soft=True),(0,-3,0))
    plane('ember',(0,-1.1,-13),(23,13.4),glow('ember',k=.135,col=(1,.135,.028),soft=True),cam=True)
    F=pbr('floor',(.003,.003,.003),Roughness=.2,Specular_IOR_Level=.38); o=plane('floor',(0,fy,0),(80,80),grain(F,1.6,.05),cam=True); o.rotation_euler=(-math.pi/2,0,0); o.visible_shadow=True
    cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); S.collection.objects.link(cam); S.camera=cam; cd.sensor_fit='VERTICAL'; cd.sensor_height=36; cd.lens=18*3400/960; cam.location=(0,0,34); cd.clip_end=500
    J=[]
    for x in q['p']:
        k=x['k']*U; X=Matrix.Translation((x.get('x',0)*U,fy+LIFT*k+.004,x.get('z',0)*U))@Matrix.Rotation(math.radians(x['r']),4,'Y')@Matrix.Scale(k,4)
        for g in GEO:
            if g['n']=='pen' and not x.get('pen'): continue
            v=np.array(g['p']).reshape(-1,3); f=np.array(g['i']).reshape(-1,3); m=bpy.data.meshes.new(g['n']); m.from_pydata(v.tolist(),[],f.tolist()); m.materials.append(M[g['n']]); m.polygons.foreach_set('use_smooth',[True]*len(m.polygons)); m.normals_split_custom_set_from_vertices(np.array(g['v']).reshape(-1,3).tolist()); m.update()
            o=bpy.data.objects.new(g['n'],m); S.collection.objects.link(o); o.matrix_world=X
            if g['n']=='cover': o.visible_shadow=False
        front=math.cos(math.radians(x['r']))>0
        s=plane('scr',(0,0,0),(SW,SH),glow('scr'+x['s'],D+'/screens/'+x['s']+'.png',k=.4)); s.matrix_world=X@Matrix.Translation((0,0,.0006))   # lights the floor and its neighbour, not the lens: comp.py lays the sharp one on
        if front:
            Q=[]
            for a,b2 in((-1,1),(1,1),(1,-1),(-1,-1)): p=X@Vector((a*SW/2,b2*SH/2,0)); d=34/(34-p.z)/U; Q.append([(540+p.x*d)*SC,(960-p.y*d)*SC])
            J.append({'s':x['s'],'q':Q})
    out=D+'/rt/'+q['n']; S.render.filepath=out+'.exr'; bpy.ops.render.render(write_still=True); im=bpy.data.images.load(out+'.exr'); im.colorspace_settings.name='Non-Color'; a=np.empty(im.size[0]*im.size[1]*4,np.float32); im.pixels.foreach_get(a)
    np.save(out+'.npy',a.reshape(im.size[1],im.size[0],4)[::-1,:,:3].astype(np.float16)); os.remove(out+'.exr'); json.dump(J,open(out+'.json','w')); print('DONE',q['n'],'%.0fs'%(time.time()-t0),flush=True)
for q in LIST['list']:
    if not sys.argv[1:] or q['n'] in sys.argv[1:]: go(q)
