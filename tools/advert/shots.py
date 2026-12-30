def edge_light(u,power,y=0,z=1.4):   # one light sliding down the metal
    strip.location=(mix((-3.2,),(3.2,),u)[0],y,z); aim(strip,(0,0,0)); strip.data.energy=power
def quiet(): strip.visible_glossy=emb.visible_glossy=False   # no lamps seen in the glass, close up
# B: the phone wakes, with room round it
def b0(): dust(150,3,((-2.4,2.4),(-3.6,3.6),(-3,2.9)),(.010,.034),lambda p: not(abs(p[0])<.95 and abs(p[1])<1.5 and -.7<p[2]<2.2))
def b1(t,f):
    k=ss(-.4,3.7,t); turn(-9+4*k,34-17*k,3.5-2*k); drift(t); look((-.12+.2*k,-.16+.12*k,4.25-.45*k),(0,.02,0),0,world((.0,.35,0)),1.7)
    on=ss(.55,1.7,t); out=1-ss(2.80,3.22,t); screen('home',min(89,f),1.35*on*out,75,-1.2+3.2*ss(.45,1.9,t),.75)
    strip.location=(-3.4+2.2*k,1.2-1.6*k,1.0); aim(strip,(-.4,0,-.05)); strip.data.energy=150*ss(0,.5,t)*out; emb.location=(2.2,1.4-.9*k,-2.4); aim(emb,(.2,0,0)); emb.data.energy=(130+120*on)*out; fill.data.energy=0
# C: a set, done
def c0(): quiet(); dust(70,5,((-1.3,1.3),(-1.2,1.6),(.12,1.5)),(.005,.016))
def c1(t,f):
    k=ss(-.3,2.9,t); turn(0,0,0); drift(t); look((-.56+.24*k,-.50+.14*k,1.14-.05*k),(-.045+.035*k,.215+.02*k,0),-9+4*k,(.12,.325,0),1.9,46)
    out=ss(0,.45,t)*(1-ss(2.0,2.4,t)); screen('set',min(89,f),1.55*out,-80,-1.15+1.27*ss(-.15,1.15,t),.42,.012)
    strip.location=(-1.6+2.2*k,1.6,.9); aim(strip,(0,.3,0)); strip.data.energy=5*out; emb.location=(1.8,1.2,1.1); aim(emb,(.2,.3,.3)); emb.data.energy=26*out; fill.data.energy=0
# D: everybody's week
def d0(): quiet(); dust(70,8,((-1.3,1.3),(-1.1,1.6),(.12,1.5)),(.005,.016),vel=(.05,.02,.02))
def d1(t,f):
    k=ss(-.3,3.2,t); turn(0,0,0); drift(t); look((.60-.24*k,-.22+.12*k,1.06-.06*k),(-.115-.03*k,.36,0),9-4*k,(-.10,.455,0),1.75,46)
    out=ss(0,.45,t)*(1-ss(2.34,2.76,t)); screen('ring',min(89,f),1.42*out,-104,-1.15+1.30*ss(-.15,1.15,t),.42,.012)
    strip.location=(1.7-2.2*k,1.7,.9); aim(strip,(0,.4,0)); strip.data.energy=5*out; emb.location=(-1.8,1.2,1.1); aim(emb,(-.2,.4,.3)); emb.data.energy=26*out; fill.data.energy=0
SHOTS={'b':(b0,b1),'c':(c0,c1),'d':(d0,d1)}
# E: the number lifts off the glass and becomes the icon. One shot, one move.
from PIL import Image as PI
from scipy.ndimage import distance_transform_edt as edt, gaussian_filter as gf
Z=.5; IC=np.array([0,.35,1.9]); LIFT=1.85; HITT=7.35; ex={}
def smooth(u): u=np.clip(u,0,1); return u*u*u*(u*(u*6-15)+10)
def e0():
    quiet()
    for l_ in (strip,emb,fill): l_.visible_camera=l_.visible_glossy=False
    r=np.random.default_rng(21); im=np.asarray(PI.open(AD+'icon.png').convert('RGB').resize((600,600),PI.LANCZOS)).astype(np.float32)/255; n=600
    yy,xx=np.mgrid[0:n,0:n]; u=(xx+.5)/n-.5; v=.5-(yy+.5)/n; rd=.225; q=np.maximum(np.abs(np.stack([u,v]))-(.5-rd),0); tile=np.hypot(*q)<rd; mark=(im.min(2)>.55); dt=edt(tile)/n; dm=edt(mark)/n
    hgt=-.035*np.clip(1-dt/.05,0,1)**2+.030*np.sqrt(np.clip(dm/.035,0,1)); L=np.where(im<=.04045,im/12.92,((im+.055)/1.055)**2.4)
    def pick(mask,k): j=np.flatnonzero(mask); j=j[r.integers(len(j),size=k)]; y,x=np.divmod(j,n); x=x+r.random(k); y=y+r.random(k); xi=np.clip(x.astype(int),0,n-1); yi=np.clip(y.astype(int),0,n-1); return np.stack([(x/n-.5)*Z,(.5-y/n)*Z,hgt[yi,xi]*Z+r.normal(size=k)*.0016],1),L[yi,xi]
    NT,NM=int(os.environ.get('NT',46000)),int(os.environ.get('NM',17000)); Qt,Ct=pick(tile&~mark,NT); Qm,Cm=pick(mark,NM); w=r.random(NT)[:,None]; Ct=np.clip(Ct*(.62+.9*w)+.004,0,1); sp=r.random(NT)<.035; Ct[sp]=np.array([.72,.55,.42])*r.uniform(.5,1.1,(sp.sum(),1))
    w=r.random(NM)[:,None]; Cm=np.array([.86,.78,.70])*(.72+.42*w); sp=r.random(NM)<.05; Cm[sp]=np.array([1,.30,.09])*.9; Q=np.vstack([Qt,Qm])+IC; C=np.vstack([Ct,Cm]); N=len(Q); isM=np.arange(N)>=NT
    # where they come from: the number on the glass, and streams out of the dark
    g=np.asarray(PI.open(f'{SCR}/sand/0070.jpg').convert('L')).astype(np.float32); H_,W_=g.shape; g[:int(H_*.63)]=0; g[int(H_*.775):]=0; j=np.flatnonzero(gf(g,1.5)>48); NN=min(15000,N//3); num=np.zeros(N,bool); num[r.permutation(N)[:NN]]=True
    y,x=np.divmod(j[r.integers(len(j),size=NN)],W_); S0=np.zeros((N,3)); S0[num]=np.stack([x/W_-.5,(.5-y/H_)*2.163,np.full(NN,.004)],1)
    st=r.integers(6,size=N); A=np.array([(-1.7,-1.5,1.0),(1.65,-1.15,1.3),(1.75,1.5,1.15),(-1.7,1.85,1.5),(-.6,-1.95,2.0),(1.0,2.2,2.0)]); B=np.array([(.35,-.65,2.25),(.55,.75,2.35),(-.45,1.05,1.7),(-.75,.2,2.3),(-.65,-.05,2.55),(.75,.45,2.5)])
    M=B[st].copy(); S0[~num]=A[st][~num]+r.normal(size=((~num).sum(),3))*np.array([.055,.055,.06]); M[num]=np.array([-.40,.02,1.32])+S0[num]*np.array([-.4,.2,0]); M+=r.normal(size=(N,3))*np.where(num,.05,.022)[:,None]
    # when each sets off, and how long it takes: the tile first, the white mark last
    ed=np.hypot(Q[:,0]-IC[0],Q[:,1]-IC[1])/Z; dur=np.where(num,r.uniform(3.0,3.7,N),r.uniform(2.3,2.9,N)); land=np.where(isM,HITT-.12-.55*r.random(N)**1.5-.35*np.abs(Q[:,0]-IC[0])/Z*2,HITT-.75-1.35*r.random(N)-.2*(.7-ed)); go=land-dur
    lo=LIFT+.75*(S0[:,0]+.30)/.6+1.05*r.random(N)**1.25; go=np.where(num,np.minimum(lo,land-1.9),np.maximum(go,LIFT+.75+st*.20+.9*r.random(N)**1.4)); dur=land-go
    loose=(r.random(N)<.022); ex.update(N=N,Q=Q,S=S0,M=M,go=go,dur=dur,num=num,isM=isM,th=r.uniform(0,6.28,N),rho=np.abs(r.normal(size=N))*np.where(num,.062,.045)+.010,ph=r.uniform(0,6.28,(N,3)),spin=r.normal(size=(N,3))*2.2,rot=r.uniform(0,6.28,(N,3)),sz=r.uniform(.0019,.0037,N)*np.where(num,.86,1),C=C,P=np.where((r.random(N)<.30)[:,None],np.array([1,.36,.12])*r.uniform(.6,1.05,(N,1)),np.array([.88,.76,.65])*r.uniform(.55,1.08,(N,1))),loose=loose,ld=r.normal(size=(N,3))*np.array([.10,.09,.12])+np.array([.05,.07,.06]))
    me=bpy.data.meshes.new('sand'); me.from_pydata(S0.tolist(),[],[]); o=bpy.data.objects.new('sand',me); bpy.context.collection.objects.link(o); ex['o']=o
    for nm,ty in (('s','FLOAT'),('k','INT'),('rot','FLOAT_VECTOR'),('col','FLOAT_COLOR'),('heat','FLOAT')): me.attributes.new(nm,ty,'POINT')
    me.attributes['k'].data.foreach_set('value',r.integers(6,size=N).astype(np.int32)); me.attributes['col'].data.foreach_set('color',np.column_stack([C,np.ones(N)]).astype(np.float32).ravel())
    o.shape_key_add(name='a'); kb=o.shape_key_add(name='b'); ex['ka'],ex['kb']=o.data.shape_keys.key_blocks; kb.value=0; kb.keyframe_insert('value',frame=0); kb.value=1; kb.keyframe_insert('value',frame=2)
    act=o.data.shape_keys.animation_data.action; fc=act.fcurves if hasattr(act,'fcurves') else act.layers[0].strips[0].channelbags[0].fcurves
    for f in fc:
        for p in f.keyframe_points: p.interpolation='LINEAR'
    col=bpy.data.collections.new('gr'); m=bpy.data.materials.new('sandy'); m.use_nodes=True; nt=m.node_tree; b=nt.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.42; b.inputs['Specular IOR Level'].default_value=.55
    a=nt.nodes.new('ShaderNodeAttribute'); a.attribute_type='INSTANCER'; a.attribute_name='col'; nt.links.new(a.outputs['Color'],b.inputs['Base Color']); h=nt.nodes.new('ShaderNodeAttribute'); h.attribute_type='INSTANCER'; h.attribute_name='heat'; nt.links.new(a.outputs['Color'],b.inputs['Emission Color']); nt.links.new(h.outputs['Fac'],b.inputs['Emission Strength'])
    for i in range(6): q=shape(60+i,2); [bpy.context.scene.collection.objects.unlink(q) if q.name in bpy.context.scene.collection.objects else None]; q.data.materials.append(m); col.objects.link(q); q.data.polygons.foreach_set('use_smooth',[False]*len(q.data.polygons))
    ng=bpy.data.node_groups.new('g','GeometryNodeTree'); ng.interface.new_socket('Geometry',in_out='INPUT',socket_type='NodeSocketGeometry'); ng.interface.new_socket('Geometry',in_out='OUTPUT',socket_type='NodeSocketGeometry'); A_=ng.nodes.new; gi,gout,ip,ci=A_('NodeGroupInput'),A_('NodeGroupOutput'),A_('GeometryNodeInstanceOnPoints'),A_('GeometryNodeCollectionInfo')
    ci.inputs['Collection'].default_value=col; ci.inputs['Separate Children'].default_value=True; ci.inputs['Reset Children'].default_value=True; ip.inputs['Pick Instance'].default_value=True; K_=ng.links.new
    def at(nm,ty): q=A_('GeometryNodeInputNamedAttribute'); q.data_type=ty; q.inputs['Name'].default_value=nm; return next(z for z in q.outputs if z.enabled and z.name=='Attribute')
    K_(gi.outputs[0],ip.inputs['Points']); K_(ci.outputs[0],ip.inputs['Instance']); K_(at('k','INT'),ip.inputs['Instance Index']); K_(at('rot','FLOAT_VECTOR'),ip.inputs['Rotation']); K_(at('s','FLOAT'),ip.inputs['Scale']); K_(ip.outputs[0],gout.inputs[0]); mo=o.modifiers.new('g','NODES'); mo.node_group=ng
    s.render.use_motion_blur=True; s.render.motion_blur_shutter=.5; dust(110,31,((-1.7,1.7),(-2.0,2.6),(.6,4.6)),(.004,.012),lambda p: math.hypot(p[0],p[1]-.35)>.36,vel=(.02,.05,.02))
def where(t):
    e_=ex; u=np.clip((t-e_['go'])/e_['dur'],0,1); e=smooth(u)*.55+.45*(u*u*(3-2*u)); e=e[:,None]; p=(1-e)**2*e_['S']+2*e*(1-e)*e_['M']+e*e*e_['Q']; env=np.sin(np.pi*np.clip(e,0,1))**1.2; a=e_['th'][:,None]+5.2*e
    p=p+env*e_['rho'][:,None]*np.concatenate([np.cos(a),np.sin(a),.8*np.sin(a*1.3+1)],1); p=p+env*.030*np.sin(e_['ph']+np.array([1.1,1.4,.9])*t*1.3+p[:,[1,2,0]]*7)
    l=e_['loose']; tt=np.maximum(0,t-(HITT-1.0)); tt=np.where(tt<1.6,tt**1.4*1.1,1.6**1.4*1.1+(tt-1.6)*1.55*(1-.055*(tt-1.6))); p[l]=p[l]+e_['ld'][l]*tt*e[l]; return p,e[:,0]
def e1(t,f):
    s.frame_set(1); q=t-.70; k=float(smooth(np.array((q-.75)/5.0))); K0=ss(-.4,2.2,t)
    P=[a+(b-a)*k for a,b in zip((-.30+.10*K0,-1.02+.06*K0,.80),(0,.35,3.32))]; P[0]+=-.34*math.sin(math.pi*k); T_=[a+(b-a)*k for a,b in zip((.02,-.40,0),tuple(IC))]; fo=[a+(b-a)*float(smooth(np.array((q-1.0)/3.6))) for a,b in zip((.02,-.445,0),tuple(IC))]
    back_=float(smooth(np.array((t-HITT+.35)/3.4))); P[2]+=2.03*back_; P[1]-=.15*back_; T_=list(T_); T_[1]-=.15*back_
    look(P,T_,-7*(1-k),fo,(1.35+.8*k)*(1+2.2*(1-ss(2.1,3.2,t))),46); on=ss(0,.45,t); lit=1-ss(1.55,2.7,q); screen('sandx',min(125,int(18+t*30)),1.45*on*lit,60,-1.0+1.5*ss(-.2,1.1,t),.5,.03)
    drift(t); p,e=where(t); me=ex['o'].data; ex['ka'].data.foreach_set('co',where(t-1/30)[0].astype(np.float32).ravel()); ex['kb'].data.foreach_set('co',where(t+1/30)[0].astype(np.float32).ravel())
    kc=np.clip((e-.55)/.45,0,1)[:,None]**2.2; me.attributes['col'].data.foreach_set('color',np.column_stack([ex['P']*(1-kc)+ex['C']*kc,np.ones(ex['N'])]).astype(np.float32).ravel())
    vis=np.where(ex['num'],np.clip((t-ex['go']+.10)/.12,0,1),np.clip(e/.13,0,1)**1.5); dc=np.linalg.norm(p-np.array(P),axis=1); dc=np.clip((dc-.28)/.50,0,1); vis=vis*np.where(ex['num']&(e<.02),1,dc); me.attributes['s'].data.foreach_set('value',(ex['sz']*vis).astype(np.float32)); me.attributes['rot'].data.foreach_set('vector',(ex['rot']+ex['spin']*np.minimum(t,ex['go']+ex['dur'])[:,None]).astype(np.float32).ravel())
    if t>HITT+.42: me.attributes['s'].data.foreach_set('value',(ex['sz']*np.where(ex['loose'],1.15,0)).astype(np.float32))
    hot=ss(HITT-.9,HITT,t); me.attributes['heat'].data.foreach_set('value',(np.where(ex['isM'],.10,.55)*hot*(e>.999)+(.07+.30*np.clip(1-e*5,0,1)*(~ex['isM']*0+1))*(1-hot)).astype(np.float32)); me.update_tag(); ex['o'].update_tag()
    w=ss(1.0,3.0,q); wh=ss(.70,1.6,q); fin=ss(4.4,6.5,q); strip.location=(-1.9+.5*fin,1.7,2.9); aim(strip,(0,.3,1.6)); strip.data.energy=5*on*lit+wh*(95-38*fin); emb.location=(1.5-.3*fin,-1.1,1.0+.9*fin); aim(emb,(0,.3,1.7)); emb.data.energy=(18-12*wh)*on+w*(210-85*fin); fill.location=(.9,1.3,3.6); aim(fill,tuple(IC)); fill.data.energy=wh*(16-1*fin)
SHOTS['e']=(e0,e1)
