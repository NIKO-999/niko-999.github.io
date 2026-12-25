"""A real 3D iPhone, lit like a studio picture, with its glass left black. The app's screen is laid on afterwards (comp.py), so its words stay sharp.
   python phone.py '<json>'   json: out, w, h, scale, samples, cam{dist,lens,z,sx,sy}, phones[{x,y,z,yaw,pitch,roll}], floor, look, lights[{n,at,size,rot,k,col}]"""
import bpy, math, sys, json, os, time
import numpy as np
from mathutils import Vector, Matrix, Euler
MM=.1; PW,PH,PD,PR=71.5,149.6,8.25,12.7; SW,SH,SR=66.57,144.72,10.27; HD=PD/2
def bez(a,b,c,d,n):
    t=np.linspace(0,1,n,endpoint=False)[:,None]; a,b,c,d=map(np.array,(a,b,c,d)); return (1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d
def corner(r,n=16):
    k=[1.528665,1.08849296,.86840694,.63149379,.07491139,.37282383,.16905956]; k=[q*r for q in k]
    return np.vstack([bez((k[0],0),(k[1],0),(k[2],0),(k[3],k[4]),n),bez((k[3],k[4]),(k[5],k[6]),(k[6],k[5]),(k[4],k[3]),n),bez((k[4],k[3]),(0,k[2]),(0,k[1]),(0,k[0]),n),[[0,k[0]]]])
def outline(w,h,r):
    c=corner(r); X=w/2-c[:,0]; Y=h/2-c[:,1]; q=np.stack([X,Y],1)               # top edge to right edge
    return np.vstack([q, np.stack([q[::-1,0],-q[::-1,1]],1), -q, np.stack([-q[::-1,0],q[::-1,1]],1)])  # clockwise seen from the front
def mesh(name,rings,mat,cap0=False,cap1=False,smooth=True,flat_caps=True):
    n=len(rings[0]); V=np.vstack(rings)*MM; F=[]
    for k in range(len(rings)-1):
        for i in range(n): j=(i+1)%n; F.append((k*n+i,(k+1)*n+i,(k+1)*n+j,k*n+j))
    if cap0: F.append(tuple(range(n)))
    if cap1: F.append(tuple(reversed(range((len(rings)-1)*n,len(rings)*n))))
    m=bpy.data.meshes.new(name); m.from_pydata(V.tolist(),[],F); m.materials.append(mat); m.update()
    for p in m.polygons: p.use_smooth=smooth and len(p.vertices)==4
    o=bpy.data.objects.new(name,m); bpy.context.collection.objects.link(o); return o
def ring(ins,z,w=PW,h=PH,r=PR): o=outline(w-2*ins,h-2*ins,max(.3,r-ins)); return np.column_stack([o,np.full(len(o),z)])
def mat(name,**k):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']
    for a,v in k.items(): b.inputs[a.replace('_',' ')].default_value=v
    return m
def build(look):
    metal={'silver':(.80,.795,.785,1),'natural':(.60,.565,.52,1),'black':(.055,.055,.06,1),'graphite':(.235,.235,.25,1)}[look]
    M=dict(frame=mat('frame',Base_Color=metal,Metallic=1,Roughness=.24),gap=mat('gap',Base_Color=(.01,.01,.01,1),Roughness=.9),
      glass=mat('glass',Base_Color=(.002,.002,.0025,1),Roughness=.035,IOR=1.5),band=mat('band',Base_Color=tuple(c*.72 for c in metal[:3])+(1,),Metallic=.2,Roughness=.45),back=mat('back',Base_Color=tuple(c*.9 for c in metal[:3])+(1,),Metallic=.3,Roughness=.45))
    R=1.15; q=[(R-R*math.sin(t),HD-.08-R+R*math.cos(t)) for t in np.linspace(0,math.pi/2,14)]
    prof=[(R+.05,HD-.7)]+[(R+.05,HD-.12)]+q+[(i,-z) for i,z in reversed(q)]
    parts=[mesh('frame',[ring(i,z) for i,z in prof],M['frame'],cap1=False)]
    parts.append(mesh('back',[ring(R,-HD+.08),ring(R+.6,-HD+.02)],M['back'],cap1=True))
    parts.append(mesh('gap',[ring(R-.02,HD-.62),ring(R+.4,HD-.62)],M['gap'],cap1=True))
    g=.22; gp=[(R+.13,HD-.6)]+[(R+.13+g-g*math.sin(t),HD-g+g*math.cos(t)) for t in np.linspace(math.pi/2,0,7)]
    parts.append(mesh('glass',[ring(i,z) for i,z in gp],M['glass'],cap1=True))
    def button(side,y,L,T=2.5,out=.42):
        def rr(ins,x): o=outline(T-2*ins,L-2*ins,T/2*.62-ins); return np.column_stack([np.full(len(o),x),o[:,1]+y,o[:,0]*(-side)])
        s=side; parts.append(mesh('btn',[rr(-.12,s*(PW/2-.05)),rr(-.12,s*(PW/2+.004)),rr(0,s*(PW/2+.004)),rr(0,s*(PW/2+out-.14)),rr(.05,s*(PW/2+out-.05)),rr(.16,s*(PW/2+out))],M['frame'],cap1=True))
    for y,L in((43.5,6.4),(29.4,10.6),(15.6,10.6)): button(-1,y,L)
    button(1,24.2,17.4)
    def band(side,y,b=.95):
        P=[(s,z) for s,z in q]+[(i,-z) for i,z in reversed(q)]; e=.012
        r=[np.array([[side*(PW/2-i+e),y+d,z+(e if z>0 else -e)*(abs(z)>HD-1.2)] for d in(0,b)]) for i,z in P]
        V=np.vstack(r)*MM; F=[(2*k,2*k+1,2*k+3,2*k+2) for k in range(len(r)-1)]
        m=bpy.data.meshes.new('band'); m.from_pydata(V.tolist(),[],F); m.materials.append(M['band']); m.update()
        for p in m.polygons:p.use_smooth=True
        o=bpy.data.objects.new('band',m); bpy.context.collection.objects.link(o); parts.append(o)
    for s in(-1,1): band(s,PH/2-19.6); band(s,-PH/2+18.6)
    def bandt(side,x,b=.95):
        P=[(s,z) for s,z in q]+[(i,-z) for i,z in reversed(q)]; e=.012
        r=[np.array([[x+d,side*(PH/2-i+e),z+(e if z>0 else -e)*(abs(z)>HD-1.2)] for d in(0,b)]) for i,z in P]
        V=np.vstack(r)*MM; F=[(2*k,2*k+1,2*k+3,2*k+2) for k in range(len(r)-1)]
        m=bpy.data.meshes.new('band'); m.from_pydata(V.tolist(),[],F); m.materials.append(M['band']); m.update()
        for p in m.polygons:p.use_smooth=True
        o=bpy.data.objects.new('band',m); bpy.context.collection.objects.link(o); parts.append(o)
    bandt(1,-PW/2+15.4)
    root=bpy.data.objects.new('phone',None); bpy.context.collection.objects.link(root)
    for p in parts: p.parent=root
    return root
def emit(name,loc,size,rot,strength,col=(1,1,1)):
    bpy.ops.mesh.primitive_plane_add(size=1,location=loc,rotation=rot); o=bpy.context.object; o.name=name; o.scale=(size[0],size[1],1)
    m=bpy.data.materials.new(name); m.use_nodes=True; nt=m.node_tree; nt.nodes.clear(); e=nt.nodes.new('ShaderNodeEmission'); e.inputs[0].default_value=(*col,1); e.inputs[1].default_value=strength
    u=nt.nodes.new('ShaderNodeOutputMaterial'); nt.links.new(e.outputs[0],u.inputs[0])
    tc=nt.nodes.new('ShaderNodeTexCoord'); sx=nt.nodes.new('ShaderNodeSeparateXYZ'); nt.links.new(tc.outputs['UV'],sx.inputs[0])
    def op(k,a,b):
        n=nt.nodes.new('ShaderNodeMath'); n.operation=k
        for i,v in enumerate((a,b)):
            if isinstance(v,(int,float)): n.inputs[i].default_value=v
            else: nt.links.new(v,n.inputs[i])
        return n.outputs[0]
    def fall(o): d=op('MULTIPLY',op('SUBTRACT',o,.5),2.); q=op('SUBTRACT',1.,op('MULTIPLY',d,d)); return op('MULTIPLY',q,q)
    nt.links.new(op('MULTIPLY',op('MULTIPLY',fall(sx.outputs[0]),fall(sx.outputs[1])),strength*2.2),e.inputs[1]); o.data.materials.append(m); o.visible_camera=False; o.visible_shadow=False; return o
def pose(o,P,rz=False):
    o.rotation_mode='XYZ' if rz else 'ZXY'; o.location=(P.get('x',0),P.get('y',0),P.get('z',0)); o.rotation_euler=[math.radians(P.get(a,0)) for a in('pitch','yaw','roll')]
def scene(J):
    bpy.ops.wm.read_factory_settings(use_empty=True); S=bpy.context.scene
    S.render.engine='CYCLES'; C=S.cycles; C.device='CPU'; C.samples=J.get('samples',32); C.use_adaptive_sampling=True; C.adaptive_threshold=J.get('noise',.015); C.adaptive_min_samples=J.get('least',0); C.use_denoising=True; C.denoiser='OPENIMAGEDENOISE'; C.max_bounces=6; C.caustics_reflective=False; C.caustics_refractive=False
    if J.get('threads'): S.render.threads_mode='FIXED'; S.render.threads=J['threads']
    S.render.use_persistent_data=True; S.render.resolution_x=J['w']; S.render.resolution_y=J['h']; S.render.resolution_percentage=int(round(100*J.get('scale',1))); S.render.film_transparent=True
    S.view_settings.view_transform='Raw'; S.render.image_settings.file_format='OPEN_EXR'; S.render.image_settings.color_mode='RGBA'; S.render.image_settings.color_depth='16'
    W=bpy.data.worlds.new('w'); S.world=W; W.use_nodes=True; bg=W.node_tree.nodes['Background']; bg.inputs[0].default_value=(*J.get('world',(.82,.83,.86)),1); bg.inputs[1].default_value=J.get('worldk',.55)
    for L in J.get('lights',[]): emit(L['n'],L['at'],L['size'],[math.radians(a) for a in L['rot']],L['k'],L.get('col',(1,1,1)))
    roots=[build(P.get('look',J.get('look','silver'))) for P in J['phones']]
    for o,P in zip(roots,J['phones']): pose(o,P,J.get('order')=='rz')
    if J.get('floor') is not None:
        bpy.ops.mesh.primitive_plane_add(size=200,location=(0,J['floor'],0),rotation=(-math.pi/2,0,0)); f=bpy.context.object; f.is_shadow_catcher=True; f.data.materials.append(mat('floor',Base_Color=(.8,.8,.8,1),Roughness=1))
    c=J['cam']; cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); S.collection.objects.link(cam); S.camera=cam; cd.lens=c.get('lens',85); cd.sensor_fit='VERTICAL'; cd.sensor_height=36; cd.shift_x=c.get('sx',0); cd.shift_y=c.get('sy',0)
    cam.location=(c.get('x',0),c.get('y',0),c['dist']); cam.rotation_euler=(math.radians(c.get('tilt',0)),0,0)
    if J.get('key'):
        l=bpy.data.lights.new('key','AREA'); l.energy=J['key']['w']; l.size=J['key']['size']; o=bpy.data.objects.new('key',l); S.collection.objects.link(o); o.location=J['key']['at']; d=Vector(J['key'].get('to',(0,0,0)))-Vector(J['key']['at']); o.rotation_euler=d.to_track_quat('-Z','Y').to_euler()
    if J.get('border'): S.render.use_border=True; S.render.use_crop_to_border=False; S.render.border_min_x,S.render.border_min_y,S.render.border_max_x,S.render.border_max_y=J['border']
    bpy.context.view_layer.update(); return S,cam,roots
def corners(S,cam,roots,J):
    from bpy_extras.object_utils import world_to_camera_view as w2c
    k=J.get('scale',1); Q=[]
    for o in roots:
        q=[]
        for x,y in((-1,1),(1,1),(1,-1),(-1,-1)): v=w2c(S,cam,o.matrix_world@Vector((x*SW/2*MM,y*SH/2*MM,HD*MM))); q.append([v.x*J['w']*k,(1-v.y)*J['h']*k])
        n=o.matrix_world.to_3x3()@Vector((0,0,1)); front=n.dot(cam.location-o.matrix_world@Vector((0,0,HD*MM)))>0; Q.append(q if front else None)
    return Q
def shoot(S,out,extra):
    S.render.filepath=out+'.exr'; bpy.ops.render.render(write_still=True)
    im=bpy.data.images.load(out+'.exr'); im.colorspace_settings.name='Non-Color'; a=np.empty(im.size[0]*im.size[1]*4,np.float32); im.pixels.foreach_get(a)
    np.save(out+'.npy',a.reshape(im.size[1],im.size[0],4)[::-1].astype(np.float16)); bpy.data.images.remove(im); os.remove(out+'.exr'); json.dump(extra,open(out+'.json','w'))
def render(J):
    t0=time.time(); S,cam,roots=scene(J); shoot(S,J['out'],corners(S,cam,roots,J)); print('DONE',J['out'],'%.1fs'%(time.time()-t0),flush=True)
if __name__=='__main__':
    for a in sys.argv[1:]:
        J=json.load(open(a)) if os.path.exists(a) else json.loads(a)
        for j in (J if isinstance(J,list) else [J]): render(j)
