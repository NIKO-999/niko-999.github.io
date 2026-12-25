"""Soft plush characters, built from smooth shapes and groomed strand by strand.
Shapes are signed distances blended together, so a body has no seams; the coat is
real curves laid along a flow, so it can lie flat the way short plush does."""
import bpy, math, os, sys, tempfile, time
import numpy as np
from mathutils import Vector
from mathutils.bvhtree import BVHTree
from scipy.spatial import cKDTree
from skimage.measure import marching_cubes
import addon_utils

A=lambda *v: np.array(v,float)
class Surf:
    parts=None; face=None; floor=False
    def __init__(s,V,F): s.V=np.array(V,float); s.F=np.array(F); T=s.F if s.F.shape[1]==3 else np.vstack([s.F[:,:3],s.F[:,[0,2,3]]]); s.T=T; s.F=T; s.Q=np.array(F); s.N=vnormals(s.V,T)
def nrm(v,eps=1e-9): return v/np.maximum(np.linalg.norm(v,axis=-1,keepdims=True),eps)
def smin(a,b,k):
    h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)

# ── shapes ──
class Ell:
    def __init__(s,c,r,rot=None,name='body',flow=None): s.c=A(*c); s.r=A(*r); s.R=rotm(rot) if rot else None; s.name=name; s.flow=flow
    def d(s,p):
        q=p-s.c
        if s.R is not None: q=q@s.R
        k0=np.linalg.norm(q/s.r,axis=-1); k1=np.linalg.norm(q/(s.r**2),axis=-1); return k0*(k0-1)/np.maximum(k1,1e-6)
    def tangent(s,p): return None if s.flow is None else np.broadcast_to(nrm(A(*s.flow)),p.shape)
def rotm(e):
    x,y,z=[math.radians(a) for a in e]; cx,sx,cy,sy,cz,sz=math.cos(x),math.sin(x),math.cos(y),math.sin(y),math.cos(z),math.sin(z)
    return A(1,0,0,0,cx,-sx,0,sx,cx).reshape(3,3).T@A(cy,0,sy,0,1,0,-sy,0,cy).reshape(3,3).T@A(cz,-sz,0,sz,cz,0,0,0,1).reshape(3,3).T
class Limb:
    """a run of spheres along a smooth curve: arms, legs, ears, a curl of hair"""
    def __init__(s,pts,radii,name='limb',n=22,sy=1.0,flow=True):
        P=np.array(pts,float); T=np.linspace(0,1,len(P)); t=np.linspace(0,1,n+1)
        s.P=catmull(P,t); s.r=np.interp(t,T,np.array(radii,float)) if len(P)<4 else np.clip(catmull(np.array(radii,float)[:,None],t)[:,0],.004,None); s.name=name; s.sy=sy; s.useflow=flow
        s.T=nrm(np.gradient(s.P,axis=0))
    def _near(s,p):
        q=p.reshape(-1,3)*A(1,1/s.sy,1); P=s.P*A(1,1/s.sy,1); best=np.full(len(q),1e9); idx=np.zeros(len(q),int); tt=np.zeros(len(q))
        for i in range(len(P)-1):
            a,b=P[i],P[i+1]; ab=b-a; t=np.clip((q-a)@ab/max(ab@ab,1e-12),0,1); d=np.linalg.norm(q-(a+t[:,None]*ab),axis=1)-(s.r[i]+t*(s.r[i+1]-s.r[i]))
            m=d<best; best[m]=d[m]; idx[m]=i; tt[m]=t[m]
        return best.reshape(p.shape[:-1]),idx,tt
    def d(s,p):
        q=p.reshape(-1,3); lo=(s.P-s.r[:,None]).min(0); hi=(s.P+s.r[:,None]).max(0); o=np.linalg.norm(np.maximum(np.maximum(lo-q,q-hi),0),axis=1); m=o<.17
        if m.any(): o[m]=s._near(q[m])[0]
        return o.reshape(p.shape[:-1])
    def tangent(s,p):
        if not s.useflow: return None
        _,i,_=s._near(p.reshape(-1,3)); return s.T[i]
def catmull(P,t):
    n=len(P)-1; Q=np.vstack([2*P[0]-P[1],P,2*P[-1]-P[-2]]); u=np.clip(t*n,0,n-1e-9); i=u.astype(int); f=(u-i)[:,None]
    a,b,c,d=Q[i],Q[i+1],Q[i+2],Q[i+3]; return .5*((2*b)+(-a+c)*f+(2*a-5*b+4*c-d)*f**2+(-a+3*b-3*c+d)*f**3)

class Body:
    """parts: (shape, blend). Blend is how softly it melts into what came before."""
    def __init__(s,parts,face=None,floor=True,res=.0165):
        s.parts=parts; s.face=face; s.floor=floor; s.res=res
    def field(s,p):
        d=None
        for sh,k in s.parts:
            e=sh.d(p); d=e if d is None else smin(d,e,k)
        return d
    def isarm(s,p):
        w=s.which(p); return np.isin(w,[i for i,(sh,_) in enumerate(s.parts) if sh.name.startswith('arm')]).astype(float)
    def which(s,p): return np.argmin(np.stack([sh.d(p) for sh,_ in s.parts]),axis=0)
    def facer(s,p):
        """how far out from the middle of the face, 1 at its edge; big behind"""
        f=s.face; x=(p[...,0]-f['c'][0]); z=(p[...,2]-f['c'][1]); a=f['a']*(1+f.get('egg',.06)*-z/f['b']); n=f.get('n',2.7)
        r=(np.abs(x/a)**n+np.abs(z/f['b'])**n)**(1/n); return np.where(p[...,1]<f.get('y',.0),r,9.)
    def mesh(s):
        import hashlib, pickle
        C=os.path.join(tempfile.gettempdir(),'mascots',''); os.makedirs(C,exist_ok=True); key=C+hashlib.md5(pickle.dumps([[(sh.__class__.__name__,{k:(v.tolist() if hasattr(v,'tolist') else v) for k,v in sh.__dict__.items()},b) for sh,b in s.parts],s.face,s.floor,s.res])).hexdigest()+'.npz'
        if os.path.exists(key): z=np.load(key); s.V,s.F,s.N=z['V'],z['F'],z['N']; return s
        lo=np.min([ (sh.c-sh.r if isinstance(sh,Ell) else (sh.P-sh.r[:,None]).min(0)) for sh,_ in s.parts],axis=0)-.12; hi=np.max([(sh.c+sh.r if isinstance(sh,Ell) else (sh.P+sh.r[:,None]).max(0)) for sh,_ in s.parts],axis=0)+.12
        n=np.ceil((hi-lo)/s.res).astype(int)+1; g=np.stack(np.meshgrid(*[lo[i]+np.arange(n[i])*s.res for i in range(3)],indexing='ij'),-1)
        st=4; gc=g[::st,::st,::st]; Dc=s.field(gc); from scipy.ndimage import map_coordinates
        ix=np.stack(np.meshgrid(*[np.minimum(np.arange(n[i])/st,Dc.shape[i]-1) for i in range(3)],indexing='ij')); D=map_coordinates(Dc,ix,order=1); m=np.abs(D)<.13; D[m]=s.field(g[m])
        if s.floor: D=np.maximum(D,-(g[...,2]-.004))
        if s.face:      # a soft raised hood round the face and a shallow bed for the panel
            r=np.concatenate([s.facer(b) for b in np.array_split(g,8,axis=0)],0); D=D-.026*np.exp(-((r-1.13)/.1)**2)+.03*np.clip((1.0-r)/.08,0,1)
        v,f,_,_=marching_cubes(D,0,spacing=(s.res,)*3); v=v+lo; s.V=v; s.F=f; s.N=vnormals(s.V,s.F)
        if ((s.V-s.V.mean(0))*s.N).sum(1).mean()<0: s.F=f[:,::-1]; s.N=-s.N
        np.savez(key,V=s.V,F=s.F,N=s.N); return s
def vnormals(V,F):
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); N=np.zeros_like(V)
    for i in range(3): np.add.at(N,F[:,i],n)
    return nrm(N)
def toobj(V,F,name,mat,smooth=True):
    me=bpy.data.meshes.new(name); me.vertices.add(len(V)); me.vertices.foreach_set('co',V.astype('f').ravel()); me.loops.add(F.size); me.loops.foreach_set('vertex_index',F.astype('i').ravel())
    me.polygons.add(len(F)); k=F.shape[1]; me.polygons.foreach_set('loop_start',np.arange(0,F.size,k,dtype='i')); me.polygons.foreach_set('loop_total',np.full(len(F),k,'i')); me.update(calc_edges=True); me.validate()
    if smooth: me.shade_smooth()
    o=bpy.data.objects.new(name,me); bpy.context.scene.collection.objects.link(o); me.materials.append(mat); return o

POSE=[]
def smooth01(x): x=np.clip(x,0,1); return x*x*(3-2*x)
def posed(P,hold=None):
    P=np.array(P,float); shp=P.shape; Q=P.reshape(-1,3); h=np.zeros(len(Q)) if hold is None else np.broadcast_to(np.asarray(hold,float).reshape(-1),(len(Q),))
    for z0,w,rot,arms in POSE:
        v=np.radians(np.array(rot,float)); a=np.linalg.norm(v); 
        if a<1e-6: continue
        k=v/a; t=a*smooth01((Q[:,2]-z0)/w+.5)*(1 if arms else (1-h)); c=A(0,0,z0); q=Q-c; ct=np.cos(t)[:,None]; st=np.sin(t)[:,None]; Q=c+q*ct+np.cross(np.broadcast_to(k,q.shape),q)*st+k*(q@k)[:,None]*(1-ct)
    return Q.reshape(shp)
def frame(p,n):
    from mathutils import Matrix
    p=np.array(p); n=np.array(n); e=.004; q=posed(np.stack([p,p+n*e,p+A(0,0,1)*e])); nn=nrm(q[1]-q[0]); up=q[2]-q[0]; up=nrm(up-(up@nn)*nn); r=np.cross(nn,up); M=Matrix(((r[0],-nn[0],up[0]),(r[1],-nn[1],up[1]),(r[2],-nn[2],up[2]))); return Vector(q[0]),Vector(nn),M.to_euler()

# ── the coat ──
def noise(p,scale,seed,n=7):
    rg=np.random.default_rng(seed); k=rg.normal(size=(n,3)); k=k/np.linalg.norm(k,axis=1,keepdims=True)*scale*rg.uniform(.6,1.5,(n,1)); ph=rg.uniform(0,6.28,n); return np.sin(p@k.T+ph).sum(1)/math.sqrt(n/2)/1.8
def coat(b,count=330000,length=.04,lift=(58,14),clump=.55,tuft=17,r0=.0021,curl=0,seed=3,mask=None,lenmap=None,swirl=.32,K=5,rim=.13,comb=None,speck=.8):
    rg=np.random.default_rng(seed); V,F,N=b.V,b.F,b.N; tri=V[F]; ar=np.linalg.norm(np.cross(tri[:,1]-tri[:,0],tri[:,2]-tri[:,0]),axis=1)/2
    def sample(n):
        i=rg.choice(len(F),n,p=ar/ar.sum()); u,v=rg.random(n),rg.random(n); m=u+v>1; u[m]=1-u[m]; v[m]=1-v[m]; w=np.stack([1-u-v,u,v],1)
        P=(tri[i]*w[...,None]).sum(1); Q=nrm((N[F[i]]*w[...,None]).sum(1)); return P,Q
    def flowat(P,Q):
        part=b.which(P) if b.parts else np.zeros(len(P),int); dn=np.tile(A(0,0,-1),(len(P),1)); f=dn-(dn*Q).sum(1,keepdims=True)*Q
        # the crown: where downhill has no direction, fall away from the middle
        ax=P-A(0,.1,0); ax[:,2]=0; f+=nrm(ax-(ax*Q).sum(1,keepdims=True)*Q)*np.clip(1-np.linalg.norm(f,axis=1,keepdims=True)*2.2,0,1)
        for j,(sh,_) in enumerate(b.parts or []):
            m=part==j
            if m.any():
                t=sh.tangent(P[m])
                if t is not None: q=Q[m]; f[m]=t-(t*q).sum(1,keepdims=True)*q+.12*f[m]
        if b.face is not None:
            r=b.facer(P); w=np.clip(1-(r-1)/(rim/b.face['b']),0,1)[:,None]; c=A(b.face['c'][0],0,b.face['c'][1]); o=P-c; o[:,1]=0; o=o-(o*Q).sum(1,keepdims=True)*Q; f=nrm(f)*(1-w)+nrm(o)*w
        if comb is not None: f=comb(P,Q,nrm(f))
        f=nrm(f-(f*Q).sum(1,keepdims=True)*Q); s=np.cross(Q,f); a=swirl*noise(P,5.5,seed+11); return nrm(f*np.cos(a)[:,None]+s*np.sin(a)[:,None])
    def strands(P,Q,L,da,dl):
        f=flowat(P,Q); s=np.cross(Q,f); f=f*np.cos(da)[:,None]+s*np.sin(da)[:,None]; out=[P]; p=P
        for i in range(K-1):
            t=(i+.5)/(K-1); th=np.radians(np.clip(lift[0]+(lift[1]-lift[0])*t**.8+dl,3,88))[:,None]; p=p+(L/(K-1))[:,None]*(np.cos(th)*f+np.sin(th)*Q); out.append(p)
        return np.stack(out,1)
    P,Q=sample(int(count*1.25)); keep=np.ones(len(P)); extra=None
    if b.parts and b.face is not None:
        E,G0=sample(int(count*.9)); top=np.array([0,.05,b.V[b.which(b.V)==0][:,2].max()]); w=np.exp(-(np.linalg.norm(E-top,axis=1)/.26)**2)
        for sh,_ in b.parts:
            if sh.name.startswith('arm'): w=np.maximum(w,np.exp(-(np.linalg.norm(E-sh.P[int(len(sh.P)*.16)],axis=1)/.25)**2))
        m=rg.random(len(E))<w; P=np.vstack([P[:int(count*1.12)],E[m]]); Q=np.vstack([Q[:int(count*1.12)],G0[m]]); keep=np.ones(len(P))
    if b.face is not None: keep*=np.clip((b.facer(P)-.985)/.03,0,1)
    if b.floor: keep*=(P[:,2]>.012)
    if mask is not None: keep*=mask(P,Q)
    m=rg.random(len(P))<keep; P,Q=P[m],Q[m]; n=len(P)
    C,D=sample(max(400,int(count/tuft))); cn=len(C); tree=cKDTree(C); _,ci=tree.query(P)
    lm=(lambda q:np.ones(len(q))) if lenmap is None else lenmap
    cl=length*rg.uniform(.82,1.2,cn)*lm(C); G=strands(C,D,cl,rg.normal(0,.3,cn),rg.normal(0,9,cn))
    L=length*rg.uniform(.72,1.16,n)*lm(P)*(1+.1*noise(P,9,seed+5)); S=strands(P,Q,L,rg.normal(0,.16,n),rg.normal(0,7,n))
    t=np.linspace(0,1,K); w=(clump*rg.uniform(.55,1.25,n))[:,None]*t[None]**1.15
    S=S*(1-w[...,None])+(G[ci]+(P-C[ci])[:,None,:]*(1-.55*t)[None,:,None])*w[...,None]
    if curl:
        ph=rg.uniform(0,6.28,cn)[ci]; u=nrm(np.cross(Q,flowat(P,Q))); wv=np.sin(ph[:,None]+t[None]*9.4)*curl*t[None]; S=S+u[:,None,:]*wv[...,None]+Q[:,None,:]*(np.cos(ph[:,None]+t[None]*9.4)*curl*.6*t[None])[...,None]
    tone=.52+speck*(.2*noise(C,60,seed+2)[ci]+rg.normal(0,.1,cn)[ci]+rg.normal(0,.1,n)+.12*noise(P,4,seed+8))
    hold=None if not b.parts else b.isarm(P); S=posed(S,None if hold is None else np.repeat(hold,K)); return dict(P=S,r=(r0*(1-t**1.6*.82))[None]*rg.uniform(.8,1.2,(n,1)),tone=np.clip(tone,0,1),root=P)
def addcoat(c,mat,name='coat'):
    S=c['P']; n,K,_=S.shape; cu=bpy.data.hair_curves.new(name); cu.add_curves([K]*n); cu.attributes['position'].data.foreach_set('vector',S.astype('f').ravel())
    ra=cu.attributes.get('radius') or cu.attributes.new('radius','FLOAT','POINT'); ra.data.foreach_set('value',np.broadcast_to(c['r'],(n,K)).astype('f').ravel())
    ta=cu.attributes.new('tone','FLOAT','CURVE'); ta.data.foreach_set('value',c['tone'].astype('f'))
    cu.materials.append(mat); o=bpy.data.objects.new(name,cu); bpy.context.scene.collection.objects.link(o); return o

# ── materials ──
def lin(h):
    h=h.lstrip('#'); c=[int(h[i:i+2],16)/255 for i in (0,2,4)]; return tuple((x/12.92 if x<=.04045 else ((x+.055)/1.055)**2.4) for x in c)+(1,)
def pmat(name,col,rough=.5,metal=0,sss=0,coat=0,sheen=0,bump=None,spec=.5):
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; b=t.nodes['Principled BSDF']; I=b.inputs; I['Base Color'].default_value=lin(col); I['Roughness'].default_value=rough; I['Metallic'].default_value=metal
    I['Subsurface Weight'].default_value=sss; I['Subsurface Scale'].default_value=.06; I['Coat Weight'].default_value=coat; I['Sheen Weight'].default_value=sheen; I['Specular IOR Level'].default_value=spec
    if bump:
        n=t.nodes.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=bump[0]; n.inputs['Detail'].default_value=4; tc=t.nodes.new('ShaderNodeTexCoord'); t.links.new(tc.outputs['Object'],n.inputs['Vector']); u=t.nodes.new('ShaderNodeBump'); u.inputs['Strength'].default_value=bump[1]; u.inputs['Distance'].default_value=.01; t.links.new(n.outputs[0],u.inputs['Height']); t.links.new(u.outputs[0],I['Normal'])
    return m
def furmat(name,dark,mid,light,translucent=.22,rough=.62,sheen=.35):
    """three wool colours: the shade between tufts, the coat, and the tips that catch the light"""
    m=bpy.data.materials.new(name); m.use_nodes=True; t=m.node_tree; N=t.nodes; L=t.links; b=N['Principled BSDF']; out=N['Material Output']
    at=N.new('ShaderNodeAttribute'); at.attribute_name='tone'; r=N.new('ShaderNodeValToRGB'); e=r.color_ramp.elements; e[0].position=.12; e[0].color=lin(dark); e[1].position=.92; e[1].color=lin(light); x=e.new(.5); x.color=lin(mid); L.new(at.outputs['Fac'],r.inputs[0])
    h=N.new('ShaderNodeHairInfo'); mr=N.new('ShaderNodeMapRange'); mr.inputs[3].default_value=.86; mr.inputs[4].default_value=1.1; L.new(h.outputs['Intercept'],mr.inputs[0]); hs=N.new('ShaderNodeHueSaturation'); L.new(mr.outputs[0],hs.inputs['Value']); L.new(r.outputs[0],hs.inputs['Color'])
    L.new(hs.outputs[0],b.inputs['Base Color']); b.inputs['Roughness'].default_value=rough; b.inputs['Sheen Weight'].default_value=sheen; b.inputs['Sheen Roughness'].default_value=.5; b.inputs['Specular IOR Level'].default_value=.25
    tr=N.new('ShaderNodeBsdfTranslucent'); L.new(hs.outputs[0],tr.inputs['Color']); mx=N.new('ShaderNodeMixShader'); mx.inputs[0].default_value=translucent; L.new(b.outputs[0],mx.inputs[1]); L.new(tr.outputs[0],mx.inputs[2]); L.new(mx.outputs[0],out.inputs['Surface']); return m

# ── the face: a smooth panel set into the coat ──
def panel(b,col,blush='#d98f84',amount=.55,lip=None,bulge=.034):
    f=b.face; bv=BVHTree.FromPolygons([Vector(v) for v in b.V],[tuple(int(i) for i in q) for q in b.F]); n=f.get('n',2.7); R=46; M=150; rows=[]
    for i in range(R+1):
        r=(i/R)**.85; row=[]
        for j in range(M):
            a=j/M*math.tau; ca,sa=math.cos(a),math.sin(a); k=(abs(ca)**n+abs(sa)**n)**(-1/n); z=r*k*sa*f['b']; x=r*k*ca*f['a']*(1+f.get('egg',.06)*-z/f['b']); row.append((f['c'][0]+x,f['c'][1]+z,r))
        rows.append(row)
    V=[]; 
    for row in rows:
        for x,z,r in row:
            p,nn,_,_=bv.ray_cast(Vector((x,-6,z)),Vector((0,1,0))); 
            if p is None: p=Vector((x,-.3,z)); nn=Vector((0,-1,0))
            V.append((x,p.y,z,r))
    V=np.array(V); Y=V[:,1].reshape(R+1,M)
    # the bed is smoothed so the panel is one clean curve, then it swells and tucks in at the edge
    for _ in range(30): Y[1:-1]=.5*Y[1:-1]+.125*(Y[:-2]+Y[2:]+np.roll(Y[1:-1],1,1)+np.roll(Y[1:-1],-1,1)); Y[0]=Y[1].mean()
    rr=V[:,3]; V[:,1]=Y.ravel()-bulge*np.clip(1-rr**7,0,1)-.003*np.exp(-((rr-.94)/.04)**2)
    F=[]
    for i in range(R):
        for j in range(M): F.append((i*M+j,(i+1)*M+j,(i+1)*M+(j+1)%M,i*M+(j+1)%M))
    m=pmat('face',col,.5,sss=.22,spec=.35); t=m.node_tree; N=t.nodes; L=t.links; B=N['Principled BSDF']; g=N.new('ShaderNodeNewGeometry'); src=None
    base=N.new('ShaderNodeRGB'); base.outputs[0].default_value=lin(col); src=base.outputs[0]
    for sx in (-1,1):
        s=N.new('ShaderNodeVectorMath'); s.operation='SUBTRACT'; L.new(g.outputs['Position'],s.inputs[0]); s.inputs[1].default_value=(f['c'][0]+sx*f['cheek'][0],0,f['c'][1]+f['cheek'][1]); d=N.new('ShaderNodeVectorMath'); d.operation='MULTIPLY'; L.new(s.outputs[0],d.inputs[0]); q=f['cheek'][2]; d.inputs[1].default_value=(1/q,0,1/(q*.82))
        l=N.new('ShaderNodeVectorMath'); l.operation='LENGTH'; L.new(d.outputs[0],l.inputs[0]); k=N.new('ShaderNodeMapRange'); k.interpolation_type='SMOOTHERSTEP'; k.inputs[1].default_value=0; k.inputs[2].default_value=1; k.inputs[3].default_value=amount; k.inputs[4].default_value=0; L.new(l.outputs['Value'],k.inputs[0])
        x=N.new('ShaderNodeMix'); x.data_type='RGBA'; L.new(k.outputs[0],x.inputs[0]); L.new(src,x.inputs[6]); x.inputs[7].default_value=lin(blush); src=x.outputs[2]
    L.new(src,B.inputs['Base Color']); o=toobj(posed(V[:,:3]),np.array(F),'face',m); b.pv=BVHTree.FromPolygons([Vector(v) for v in V[:,:3]],F); return o
def onface(b,x,z):
    p,n,_,_=b.pv.ray_cast(Vector((b.face['c'][0]+x,-6,b.face['c'][1]+z)),Vector((0,1,0))); return p,(n if n.y<0 else -n)
def sphere(c,r,mat,rot=None,seg=48):
    bpy.ops.mesh.primitive_uv_sphere_add(segments=seg,ring_count=seg//2,radius=1,location=c); o=bpy.context.object; o.scale=r if hasattr(r,'__len__') else (r,r,r); bpy.ops.object.shade_smooth(); o.data.materials.append(mat)
    if rot is not None: o.rotation_euler=rot
    return o
def tube(pts,r,mat,cyc=False,res=24,caps=True,radii=None):
    cu=bpy.data.curves.new('tube','CURVE'); cu.dimensions='3D'; cu.bevel_depth=r; cu.bevel_resolution=8; cu.use_fill_caps=caps; cu.resolution_u=res; s=cu.splines.new('BEZIER'); s.bezier_points.add(len(pts)-1); s.use_cyclic_u=cyc
    for i,(p,q) in enumerate(zip(s.bezier_points,pts)): p.co=q; p.handle_left_type=p.handle_right_type='AUTO'; p.radius=1 if radii is None else radii[i]
    o=bpy.data.objects.new('tube',cu); bpy.context.scene.collection.objects.link(o); cu.materials.append(mat); return o
def eyes(b,x=.21,z=0,r=.047,tall=1.1,col='#120d0e',mouth=(-.128,.052,.017),mcol='#4b3a37',smile=1.0,closed=False):
    k=pmat('eye',col,.07,spec=.34)
    for s in (-1,1):
        p,n=onface(b,s*x,z)
        if closed:
            P=[]
            for u in (-1,-.5,0,.5,1): q,m=onface(b,s*x+u*r*1.25,z-(1-u*u)*r*.55); P.append(q+m*.004)
            tube([Vector(v) for v in posed([list(q) for q in P])],.0085,pmat('lid',mcol,.6))
        else:
            q,m,e=frame(p,n); sphere(q+m*r*.1,(r,r*.6,r*tall),k,e)
    P=[]
    for u in np.linspace(-1,1,7): q,m=onface(b,u*mouth[1],mouth[0]-mouth[2]*smile*(1-u*u)); P.append(q+m*.0025)
    tube([Vector(v) for v in posed([list(q) for q in P])],.0082,pmat('mouth',mcol,.6))

# ── studio ──
def reset():
    bpy.ops.wm.read_factory_settings(use_empty=True); addon_utils.enable('cycles',default_set=True)
def area(p,size,e,col=(1,1,1),aim=(0,0,1.1),sy=None):
    l=bpy.data.lights.new('l','AREA'); l.size=size; l.energy=e; l.color=col; l.shape='DISK'
    if sy: l.shape='RECTANGLE'; l.size_y=sy
    o=bpy.data.objects.new('l',l); bpy.context.scene.collection.objects.link(o); o.location=p; o.rotation_euler=(Vector(aim)-Vector(p)).to_track_quat('-Z','Y').to_euler(); return o
def studio(w,h,samples,az=-16,el=5,dist=8.2,aim=(0,0,1.02),lens=85,back=None,threads=4,exposure=0,fstop=None,look=None,key=1.0,world=.62,crop=None):
    sc=bpy.context.scene; sc.render.engine='CYCLES'; c=sc.cycles; c.device='CPU'; c.samples=samples; c.use_adaptive_sampling=True; c.adaptive_threshold=.018; c.use_denoising=True; c.denoiser='OPENIMAGEDENOISE'; c.denoising_input_passes='RGB_ALBEDO_NORMAL'; c.denoising_prefilter='ACCURATE'
    c.max_bounces=6; c.diffuse_bounces=3; c.glossy_bounces=2; c.transmission_bounces=4; c.transparent_max_bounces=8; c.caustics_reflective=c.caustics_refractive=False; c.sample_clamp_indirect=6; sc.cycles_curves.shape='RIBBONS'; sc.cycles_curves.subdivisions=2
    r=sc.render; r.resolution_x=w; r.resolution_y=h; r.threads_mode='FIXED'; r.threads=threads; r.image_settings.file_format='PNG'; r.film_transparent=back is None; r.image_settings.color_mode='RGBA' if back is None else 'RGB'
    if crop: r.use_border=True; r.use_crop_to_border=True; r.border_min_x,r.border_max_x,r.border_min_y,r.border_max_y=crop
    v=sc.view_settings; v.view_transform='AgX' if look is None else look[0]; 
    if look is None or look[1]: v.look='AgX - Medium High Contrast' if look is None else look[1]
    v.exposure=exposure
    W=bpy.data.worlds.new('w'); sc.world=W; W.use_nodes=True; t=W.node_tree; bg=t.nodes['Background']; tc=t.nodes.new('ShaderNodeTexCoord'); sp=t.nodes.new('ShaderNodeSeparateXYZ'); t.links.new(tc.outputs['Generated'],sp.inputs[0]); rp=t.nodes.new('ShaderNodeValToRGB'); rp.color_ramp.elements[0].position=.3; rp.color_ramp.elements[0].color=(.62,.6,.62,1); rp.color_ramp.elements[1].position=.95; rp.color_ramp.elements[1].color=(1,.99,.98,1); mp=t.nodes.new('ShaderNodeMapRange'); mp.inputs[1].default_value=-1; t.links.new(sp.outputs['Z'],mp.inputs[0]); t.links.new(mp.outputs[0],rp.inputs[0]); t.links.new(rp.outputs[0],bg.inputs[0]); lp=t.nodes.new('ShaderNodeLightPath'); mr=t.nodes.new('ShaderNodeMapRange'); mr.inputs[3].default_value=world; mr.inputs[4].default_value=world*.12; t.links.new(lp.outputs['Is Glossy Ray'],mr.inputs[0]); t.links.new(mr.outputs[0],bg.inputs[1])
    a=math.radians(az); rot=lambda p:(p[0]*math.cos(a)-p[1]*math.sin(a),p[0]*math.sin(a)+p[1]*math.cos(a),p[2])
    area(rot((-3.4,-4.2,4.4)),2.6,330*key,(1,.965,.92)); area(rot((4.4,-3.0,2.4)),3.6,70*key,(.93,.95,1)); area(rot((1.8,3.8,3.6)),2.4,150*key,(1,.98,.97)); area(rot((-.6,-1,5.6)),3.0,75*key,(1,.99,.98))
    if back is None:
        bpy.ops.mesh.primitive_plane_add(size=40); bpy.context.object.is_shadow_catcher=True
    else:   # a paper sweep, so light bounces off a real backdrop
        prof=[(-14,0),(3.2,0)]+[(3.2+2.2*math.sin(t),2.2-2.2*math.cos(t)) for t in np.linspace(0,math.pi/2,16)[1:]]+[(5.4,14)]; X=np.array([-16,16]); V=[(x,y,z) for y,z in prof for x in X]; V=np.array([rot(v) for v in V]); F=[(2*i,2*i+1,2*i+3,2*i+2) for i in range(len(prof)-1)]; toobj(V,np.array(F),'sweep',pmat('sweep',back,.85,spec=.2))
    ca=bpy.data.cameras.new('c'); ca.lens=lens; ca.sensor_width=36; ca.sensor_fit='VERTICAL' if h>=w else 'HORIZONTAL'; ca.sensor_height=36; o=bpy.data.objects.new('cam',ca); sc.collection.objects.link(o); e=math.radians(el); o.location=Vector(aim)+Vector(rot((0,-dist*math.cos(e),dist*math.sin(e)))); o.rotation_euler=(Vector(aim)-o.location).to_track_quat('-Z','Y').to_euler(); sc.camera=o
    if fstop: ca.dof.use_dof=True; ca.dof.aperture_fstop=fstop; ca.dof.focus_distance=dist-.45
def shoot(path): bpy.context.scene.render.filepath=path; bpy.ops.render.render(write_still=True)
