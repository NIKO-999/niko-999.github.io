from groom import *
def frm(p0,d,up=(0,0,1)):
    d=nrm(A(*d)); u=A(*up); u=u-(u@d)*d
    if np.linalg.norm(u)<1e-4: u=A(1,0,0)-d[0]*d
    u=nrm(u); return A(*p0),d,u,np.cross(d,u)
def fillet(P,r,n=6):
    """round the corners of a profile"""
    P=[A(*p) for p in P]; out=[P[0]]; r=r if hasattr(r,'__len__') else [r]*len(P)
    for i in range(1,len(P)-1):
        a,b,c=P[i-1],P[i],P[i+1]; k=min(r[i],.48*np.linalg.norm(a-b),.48*np.linalg.norm(c-b)); s=b+nrm(a-b)*k; e=b+nrm(c-b)*k
        for t in np.linspace(0,1,n+1): out.append((1-t)**2*s+2*t*(1-t)*b+t*t*e)
    out.append(P[-1]); return np.array(out)
def lathe(prof,p0,d,mat,seg=96,name='lathe'):
    """turn a profile of (radius, height) about a line"""
    o,dv,u,w=frm(p0,d); a=np.linspace(0,math.tau,seg,endpoint=False); prof=np.array(prof); V=np.array([o+dv*h+r*(math.cos(t)*u+math.sin(t)*w) for r,h in prof for t in a]); F=[(i*seg+j,i*seg+(j+1)%seg,(i+1)*seg+(j+1)%seg,(i+1)*seg+j) for i in range(len(prof)-1) for j in range(seg)]; return toobj(V,np.array(F),name,mat)
def rod(p0,p1,r,mat,rnd=.012):
    p0=A(*p0); p1=A(*p1); h=np.linalg.norm(p1-p0); return lathe(fillet([(1e-4,0),(r,0),(r,h),(1e-4,h)],rnd),p0,p1-p0,mat)
def slab(w,h,dep,rad,mat,c,right=(1,0,0),up=(0,0,1),rnd=.012,n=10,uv=False):
    """a soft-cornered block: a phone, a table top"""
    R=nrm(A(*right)); U=A(*up); U=nrm(U-(U@R)*R); N=np.cross(R,U); out=[]
    for cx,cy,a0 in ((w/2-rad,h/2-rad,0),(-w/2+rad,h/2-rad,90),(-w/2+rad,-h/2+rad,180),(w/2-rad,-h/2+rad,270)):
        for t in np.linspace(0,90,n): a=math.radians(a0+t); out.append((cx,cy,math.cos(a),math.sin(a)))
    prof=[(-dep/2,-rnd-.0001)]+[(-dep/2+rnd-rnd*math.cos(t),-rnd+rnd*math.sin(t)) for t in np.linspace(0,math.pi/2,6)]+[(dep/2-rnd+rnd*math.sin(t),-rnd+rnd*math.cos(t)) for t in np.linspace(0,math.pi/2,6)]+[(dep/2,-rnd-.0001)]
    V=[]; m=len(out); 
    for z,off in prof:
        for x,y,cx,cy in out: V.append(A(*c)+R*(x+cx*(rad+off))+U*(y+cy*(rad+off))+N*z)
    F=[(i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j) for i in range(len(prof)-1) for j in range(m)]
    o=toobj(np.array(V),np.array(F),'slab',mat); 
    for i in (0,len(prof)-1):
        me=bpy.data.meshes.new('cap'); vs=[tuple(v) for v in V[i*m:(i+1)*m]]; me.from_pydata(vs,[],[tuple(range(m))]); q=bpy.data.objects.new('cap',me); bpy.context.scene.collection.objects.link(q); me.materials.append(mat)
    return N
IRON=lambda c='#4a4650': pmat('iron',c,.5,spec=.4,bump=(260,.12))
STEEL=lambda: pmat('steel','#c4c1c6',.28,metal=1)
def dumbbell(c,d,s=1,col='#4b4552',accent='#8a6aa0'):
    c=A(*c); d=nrm(A(*d)); m=IRON(col); a=pmat('ring',accent,.45,spec=.4); st=STEEL(); rod(c-d*.2*s,c+d*.2*s,.032*s,st)
    for q in (-1,1):
        e=d*q; b=c+e*.135*s; lathe(fillet([(1e-4,0),(.12*s,0),(.172*s,.035*s),(.172*s,.135*s),(.135*s,.17*s),(1e-4,.17*s)],.02*s),b,e,m); lathe(fillet([(1e-4,.168*s),(.1*s,.168*s),(.1*s,.176*s),(1e-4,.176*s)],.004*s),b,e,a); rod(c+e*.115*s,c+e*.14*s,.055*s,st,.008)
def barbell(c,d,half=1.22,plates=((.36,.1),(.28,.07)),grip=.72,col='#4b4552',accent='#d9cdbd',tilt=0):
    c=A(*c); d=nrm(A(*d)); st=STEEL(); m=IRON(col); a=pmat('ring',accent,.5); rod(c-d*grip,c+d*grip,.026,st)
    for q in (-1,1):
        e=d*q; rod(c+e*grip,c+e*(grip+.03),.062,st); rod(c+e*(grip+.03),c+e*half,.041,st); x=grip+.035
        for i,(r,w) in enumerate(plates):
            lathe(fillet([(.05,0),(r*.36,0),(r*.4,.014),(r*.74,.014),(r*.8,0),(r,0),(r,w),(r*.8,w),(r*.74,w-.014),(r*.4,w-.014),(r*.36,w),(.05,w)],.012),c+e*x,e,m)
            for zz in (-.0005,w+.0005): lathe([(r*.86,zz),(r*.885,zz)],c+e*x,e,a)
            x+=w+.006
        rod(c+e*x,c+e*(x+.05),.066,pmat('col','#2f2b33',.45),.012)
def kettlebell(c,s=1,col='#4b4552',accent='#c9704e',yaw=0):
    c=A(*c); R=.27*s; m=IRON(col); prof=[(1e-4,0),(.17*s,0)]+[(R*math.cos(t),R*.93+R*math.sin(t)) for t in np.linspace(-.93,1.45,26)]+[(1e-4,R*1.93)]; lathe(fillet(prof[:2]+prof[2:3],.01).tolist()+[list(p) for p in prof[3:]],c,(0,0,1),m)
    y=math.radians(yaw); dx=A(math.cos(y),math.sin(y),0); P=[(-.13,.42),(-.185,.56),(-.165,.72),(-.06,.785),(.06,.785),(.165,.72),(.185,.56),(.13,.42)]; tube([Vector(c+dx*x*s+A(0,0,z*s)) for x,z in P],.047*s,m,radii=[1.25,1.05,.95,.92,.92,.95,1.05,1.25])
    a=pmat('band',accent,.5)
    for q in (-1,1): tube([Vector(c+dx*q*x*s+A(0,0,z*s)) for x,z in ((.176,.535),(.187,.575),(.187,.615))],.0535*s,a)
    return c+A(0,0,.785*s)
def bottle(c,d=(0,0,1),s=1,col='#6d5282',lid='#ece4da'):
    m=pmat('bottle',col,.55,spec=.35,bump=(420,.1)); l=pmat('lid',lid,.45); d=nrm(A(*d)); c=A(*c); lathe(fillet([(1e-4,0),(.118,0),(.118,.40),(.075,.47),(.075,.50),(1e-4,.50)],[.0,.03,.05,.04,.01,0])*s,c,d,m); lathe(fillet([(1e-4,.485),(.083,.485),(.083,.565),(1e-4,.565)],.014)*s,c,d,l)
    o,dv,u,w=frm(c,d,(0,-1,0)); tube([Vector(o+dv*h*s+w*x*s) for x,h in ((-.055,.56),(-.06,.62),(0,.655),(.06,.62),(.055,.56))],.013*s,l); lathe([(.1185,.10),(.1185,.112)],c,d,pmat('line',lid,.5))
def ribbon(path,wid,th,n=60,k=14,wob=0):
    """a strip of cloth along points of (position, outward, across)"""
    P=catmull(np.array([p for p,_,_ in path],float),np.linspace(0,1,n)); O=nrm(catmull(np.array([o for _,o,_ in path],float),np.linspace(0,1,n))); C=nrm(catmull(np.array([c for _,_,c in path],float),np.linspace(0,1,n))); V=[]; ang=np.linspace(0,math.tau,k*2,endpoint=False)
    for i in range(n):
        for a in ang:
            ca,sa=math.cos(a),math.sin(a); x=wid/2*np.sign(ca)*abs(ca)**.35; y=th/2*np.sign(sa)*abs(sa)**.6; f=1 if 0<i<n-1 else .96; V.append(P[i]+C[i]*x*f+O[i]*(y+wob*math.sin(i*.55+x*9)*th))
    m=len(ang); F=[(i*m+j,i*m+(j+1)%m,(i+1)*m+(j+1)%m,(i+1)*m+j) for i in range(n-1) for j in range(m)]+[(0,j+1,j+1,j) if 0 else (m-1-j if j<m//2 else j,)*0 or (0,0,0,0) for j in range(0)]
    return np.array(V),np.array(F)
def terry(V,F,mat_under,fmat,length=.014,count=70000,seed=9,pose=True,r0=.0021):
    q=Surf(V,F); c=np.zeros(3); 
    toobj(posed(V) if pose else V,np.array(F),'cloth',mat_under); keep=POSE[:]
    if not pose: POSE.clear()
    k=coat(q,count=count,length=length,lift=(74,42),clump=.5,tuft=9,r0=r0,curl=.004,seed=seed,swirl=2.4,speck=.5); POSE[:]=keep; addcoat(k,fmat,'terry')
def outward(V,F,c):
    N=vnormals(V,np.vstack([F[:,:3],F[:,[0,2,3]]])); return F if ((V-c)*N).sum()>0 else F[:,::-1]
def headband(b,z,h,col,dark,light,th=.034,drop=.05,lift=.012):
    am=b.isarm(b.V)>.5; bv=BVHTree.FromPolygons([Vector(v) for v in b.V],[tuple(int(i) for i in q) for q in b.F[~am[b.F].any(1)]]); M=110; K=22; V=[]
    for i in range(M):
        a=i/M*math.tau; dr=A(math.sin(a),-math.cos(a),0); zz=z+drop*(1-math.cos(a))*-.5; p,n,_,_=bv.ray_cast(Vector(dr*3+A(0,0,zz)),Vector(-dr)); p=A(*p); n=A(*n); 
        if n@dr<0: n=-n
        u=nrm(A(0,0,1)-n[2]*n)
        for j in range(K): t=j/K*math.tau; c,s=math.cos(t),math.sin(t); V.append(p+n*(lift+th*.5*np.sign(s)*abs(s)**.7)+u*(h/2*np.sign(c)*abs(c)**.45))
    V=np.array(V).reshape(M,K,3); 
    for _ in range(4): V=.5*V+.25*(np.roll(V,1,0)+np.roll(V,-1,0))
    V=V.reshape(-1,3); F=np.array([(i*K+j,((i+1)%M)*K+j,((i+1)%M)*K+(j+1)%K,i*K+(j+1)%K) for i in range(M) for j in range(K)]); N=vnormals(V,np.vstack([F[:,:3],F[:,[0,2,3]]])); cc=V.reshape(M,K,3).mean(1).repeat(K,0)
    if ((V-cc)*N).sum()<0: F=F[:,::-1]
    terry(V,F,pmat('bandu',dark,.9),furmat('bandf',dark,col,light,.1,.8),length=.013,count=62000)
    return lambda P,Q:1-(1-b.isarm(P))*np.exp(-((P[:,2]-(z+drop*(-.5)*(1+P[:,1]/np.maximum(np.linalg.norm(P[:,:2],axis=1),1e-6))))/(h*.62))**6)
def leaf(p,l,w,rot,col='#7f9a5e',curl=.22):
    N=18; R=[]
    for i in range(N+1):
        u=i/N; ww=w*math.sin(math.pi*min(1,u**.75))*(1-.12*u)+.0008; R.append([(q*ww,-curl*l*u*u+abs(q)*.28*ww,l*u) for q in np.linspace(-1,1,9)])
    V=np.array(R).reshape(-1,3); M=rotm(rot); V=V@M.T+A(*p); F=np.array([(i*9+j,i*9+j+1,(i+1)*9+j+1,(i+1)*9+j) for i in range(N) for j in range(8)]); o=toobj(V,F,'leaf',pmat('leaf',col,.5,sss=.1)); s=o.modifiers.new('s','SOLIDIFY'); s.thickness=.008; return o
def apple(c,s=1,a='#a8322b',b='#d9a04a'):
    P=[]; 
    for t in np.linspace(-math.pi/2+.0001,math.pi/2-.0001,60):
        r=.19*math.cos(t)*(1+.10*math.sin(t)); z=.175*math.sin(t); z-=.075*math.exp(-(r/.055)**2)*(1 if t>0 else -.75); P.append((max(r,1e-4),z))
    o=lathe(np.array(P)*s,c,(0,0,1),pmat('apple',a,.28,sss=.08,coat=.25)); m=o.data.materials[0]; t=m.node_tree; N=t.nodes; L=t.links; tc=N.new('ShaderNodeTexCoord'); n=N.new('ShaderNodeTexNoise'); n.inputs['Scale'].default_value=2.2; n.inputs['Detail'].default_value=5; mp=N.new('ShaderNodeMapping'); mp.inputs['Scale'].default_value=(3.4,3.4,.55); L.new(tc.outputs['Object'],mp.inputs[0]); L.new(mp.outputs[0],n.inputs['Vector']); r=N.new('ShaderNodeValToRGB'); r.color_ramp.elements[0].position=.24; r.color_ramp.elements[0].color=lin(b); r.color_ramp.elements[1].position=.5; r.color_ramp.elements[1].color=lin(a); L.new(n.outputs[0],r.inputs[0]); L.new(r.outputs[0],N['Principled BSDF'].inputs['Base Color'])
    c=A(*c); tube([Vector(c+A(0,0,.10)*s),Vector(c+A(.01,0,.17)*s),Vector(c+A(.035,0,.235)*s)],.011*s,pmat('stem','#5a4432',.7)); leaf(c+A(.012,0,.17)*s,.17*s,.05*s,(10,58,0),'#7d9657')
def phone(c,right,up,img,s=1):
    n=slab(.33*s,.68*s,.036*s,.055*s,pmat('phone','#2c2930',.35,metal=.4),c,right,up,.012*s); R=nrm(A(*right)); U=A(*up); U=nrm(U-(U@R)*R); f=n if n[1]<0 else -n; w,h,r=.305*s,.655*s,.044*s; P=[]
    for cx,cy,a0 in ((w/2-r,h/2-r,0),(-w/2+r,h/2-r,90),(-w/2+r,-h/2+r,180),(w/2-r,-h/2+r,270)):
        for t in np.linspace(0,90,10): a=math.radians(a0+t); P.append((cx+r*math.cos(a),cy+r*math.sin(a)))
    me=bpy.data.meshes.new('scr'); o0=A(*c)+f*(.0185*s); me.from_pydata([tuple(o0+R*x+U*y) for x,y in P],[],[tuple(range(len(P)))]); uv=me.uv_layers.new(); 
    for i,(x,y) in enumerate(P): uv.data[i].uv=(x/w+.5,y/h+.5)
    m=bpy.data.materials.new('screen'); m.use_nodes=True; t=m.node_tree; tx=t.nodes.new('ShaderNodeTexImage'); tx.image=bpy.data.images.load(os.path.abspath(img)); b=t.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(0,0,0,1); b.inputs['Roughness'].default_value=.15; t.links.new(tx.outputs[0],b.inputs['Emission Color']); b.inputs['Emission Strength'].default_value=.95; q=bpy.data.objects.new('scr',me); bpy.context.scene.collection.objects.link(q); me.materials.append(m)
def bowl(c,s=1,col='#f0e7db',inner='#d9b79a',empty=False):
    c=A(*c); out=[(1e-4,0),(.13,0),(.135,.02),(.21,.07),(.275,.15),(.3,.235),(.306,.262),(.296,.268),(.284,.262),(.262,.16),(.2,.09),(1e-4,.06)]; lathe(fillet(out,.018)*s,c,(0,0,1),pmat('bowl',col,.38,coat=.25,bump=(60,.04)))
    if empty: return
    rg=np.random.default_rng(4); rice=pmat('rice','#f3ead9',.6,sss=.2)
    lathe(np.array([(1e-4,.235),(.12,.23),(.2,.215),(.262,.19)])*s,c,(0,0,1),rice)
    for _ in range(150): a=rg.uniform(0,6.28); r=.24*math.sqrt(rg.random()); sphere(c+A(r*math.cos(a),r*math.sin(a),.232-.12*r*r/.06*.3)*s,(.021*s,.0095*s,.0095*s),rice,(0,rg.uniform(-.5,.5),rg.uniform(0,3.1)),12)
    # half an egg, tomatoes, salmon, avocado and leaves
    e=c+A(-.10,-.10,.262)*s; sphere(e,(.082*s,.062*s,.052*s),pmat('white','#fbf6ec',.35,sss=.25),(math.radians(28),0,math.radians(-14))); sphere(e+A(.004,-.038,.028)*s,(.041*s,.026*s,.034*s),pmat('yolk','#e79a33',.35,sss=.3),(math.radians(28),0,0))
    for x,y,z in ((.09,-.13,.262),(.16,-.05,.262),(.055,-.05,.275)): sphere(c+A(x,y,z)*s,.046*s,pmat('tom','#c4452f',.2,sss=.15,coat=.4))
    for i,(x,y) in enumerate(((.02,.09),(.1,.08),(.17,.06))): sphere(c+A(x,y,.275)*s,(.05*s,.04*s,.036*s),pmat('sal','#e58a62',.4,sss=.3),(0,0,i*.6))
    for i in range(5): t=pmat('avo','#b9c46f',.45,sss=.2); tube([Vector(c+A(-.2+i*.032,.0+.03*math.sin(i),.235)*s),Vector(c+A(-.185+i*.032,-.01,.292)*s),Vector(c+A(-.15+i*.032,.03,.30)*s),Vector(c+A(-.13+i*.032,.09,.25)*s)],.0135*s,t)
    for a,l,rx,ry in ((.04,.17,18,34),(-.02,.15,-10,8),(.12,.16,24,62)): leaf(c+A(a,.1,.25)*s,l*s,.045*s,(rx,ry,0),'#7c9458')
def spoon(p,tip,s=1,mat=None):
    m=mat or STEEL(); p=A(*p); q=A(*tip); d=nrm(q-p); side=nrm(np.cross(d,A(0,1,0))); up=np.cross(side,d); L=np.linalg.norm(q-p); tube([Vector(p),Vector(p+d*L*.4+up*.015),Vector(p+d*L*.8),Vector(q)],.0125*s,m,radii=[1.35,1.0,.75,.7]); from mathutils import Matrix; M=Matrix(((side[0],d[0],up[0]),(side[1],d[1],up[1]),(side[2],d[2],up[2]))); sphere(q+d*.055*s,(.045*s,.068*s,.014*s),m,M.to_euler())
