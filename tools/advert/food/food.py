"""SOLVA FOOD, COMING SOON: one unbroken shot. A grain falls in the dark and a thread of sand after it, on to the calorie ring: 988 left. The sand lifts, and is the app's ball asking what you ate.
   A dinner is said and checked, and the button is pressed: each food comes up off its line as what it is worth, +336, +251 and +60, and runs down into the ring in turn, which brings the figure down to 341. Then the ring falls apart and lands as a bar for every day
   of the month, stood up off the glass; all of it is the ball again, asked something else; and the answer lifts off as a solid 28, the streak, which winds up and is the icon.
   python food.py W H SPP out first last step"""
import sys,time,os,json,gzip; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.dirname(HERE)); from grains import *
from scipy.interpolate import Akima1DInterpolator as Aki
from scipy.ndimage import distance_transform_edt as edt
from mathutils import Matrix, Quaternion
from PIL import Image as PI
AD=HERE+'/'; SCR=os.environ.get('SCR',AD+'scr'); ICON=os.environ.get('ICON',AD+'icon.png')
W,H,SPP,OUT,FROM,UPTO,ST=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],*map(int,sys.argv[5:8]); os.makedirs(OUT,exist_ok=True)
s=reset(W,H,SPP); ss=lambda a,b,x:(lambda t:t*t*(3-2*t))(np.clip((x-a)/(b-a),0,1)); sm=lambda u:(lambda u:u*u*u*(u*(u*6-15)+10))(np.clip(u,0,1)); fr=lambda v:v-np.floor(v)
# ---- times, the film's own seconds. The app was filmed by the same ones (screens.js), from CLIP on
LAND=2.6; CLIP,CLAST=2.3,1004; RUN1=(2.75,6.1); SWEEP=6.95; ASKED=7.7; BALL=8.1; SAID=11.75; PRESS=14.5; LOG=15.35; BACK=15.6; ADD=((17.75,18.55,336),(18.65,19.25,251),(19.35,19.65,60)); WHOLE=19.85; F1,FULL=982/1970,1629/1970; M0=20.4; MON=21.65; A0=24.65; BALL2=25.75; K0=31.55; NUM=32.95; LIFT=35.2; BIG=39.6
def on_(R,t): u=np.clip((np.asarray(t,float)-R[0])/(R[1]-R[0]),0,1); return .35*u+.65*u*u*(3-2*u)
def head1(t): return F1*on_(RUN1,t)
def head2(t): return F1+sum(on_((a,b),t)*k for a,b,k in ADD)/1970
# ---- the phone, lying on its back
def mt(name,col,me,ro,spec=.5):
    m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*lin(col),1); b.inputs['Metallic'].default_value=me or 0; b.inputs['Roughness'].default_value=ro if ro is not None else .5; b.inputs['Specular IOR Level'].default_value=spec; return m
scr=None
for k,m in enumerate(json.load(gzip.open(AD+'phone.json.gz'))):
    if m['tr'] and m['which']!='screen': continue
    V=np.array(m['p'],np.float32).reshape(-1,3); F=np.array(m['i']).reshape(-1,3)
    if m['which']=='screen': V[:,2]+=.0006
    if m['which']=='island': V[:,2]+=.0012
    me=bpy.data.meshes.new('p%d'%k); me.from_pydata(V.tolist(),[],F.tolist()); me.update(); me.polygons.foreach_set('use_smooth',[True]*len(me.polygons)); me.normals_split_custom_set_from_vertices(np.array(m['n'],np.float32).reshape(-1,3).tolist())
    o=bpy.data.objects.new('p%d'%k,me); bpy.context.collection.objects.link(o)
    if m['which']=='screen': scr=o; GZ=float(V[:,2].max())
    else: me.materials.append(mt('m%d'%k,m['col'] or '#000000',m.get('me'),max(.06,m.get('ro') or .2)))
RC=np.array([0,(.5-304/870)*2.163]); RR=120/402; TOP=np.array([RC[0],RC[1]+RR])                                   # the ring on the glass, where the app has it
sm_=bpy.data.materials.new('screen'); sm_.use_nodes=True; nt=sm_.node_tree; B=nt.nodes['Principled BSDF']; B.inputs['Base Color'].default_value=(.002,.002,.002,1); B.inputs['Roughness'].default_value=.09; B.inputs['Specular IOR Level'].default_value=.38
N_=lambda ty,**k:(lambda n:([setattr(n,a,v) for a,v in k.items()],n)[1])(nt.nodes.new(ty)); L_=nt.links.new
def M_(op,a,b): n=N_('ShaderNodeMath',operation=op); [L_(q,n.inputs[i]) if hasattr(q,'links') else setattr(n.inputs[i],'default_value',q) for i,q in enumerate((a,b))]; return n
tc=N_('ShaderNodeTexCoord'); mp=N_('ShaderNodeMapping'); mp.inputs['Location'].default_value=(.5,.5,0); mp.inputs['Scale'].default_value=(1,1/2.163,1); L_(tc.outputs['Object'],mp.inputs['Vector']); it=N_('ShaderNodeTexImage',interpolation='Cubic',extension='EXTEND'); L_(mp.outputs[0],it.inputs[0])
sx=N_('ShaderNodeSeparateXYZ'); L_(tc.outputs['Object'],sx.inputs[0]); mx=M_('MULTIPLY',sx.outputs[0],1.); my=M_('MULTIPLY',sx.outputs[1],0.); ad=M_('ADD',mx.outputs[0],my.outputs[0])
def ramp(x): n=N_('ShaderNodeMapRange',interpolation_type='SMOOTHERSTEP'); L_(x,n.inputs['Value']); return n
shade=ramp(ad.outputs[0]); cb=N_('ShaderNodeCombineXYZ'); L_(sx.outputs[0],cb.inputs[0]); L_(sx.outputs[1],cb.inputs[1]); dist=N_('ShaderNodeVectorMath',operation='DISTANCE'); L_(cb.outputs[0],dist.inputs[0]); wake=ramp(dist.outputs['Value']); wake.inputs['To Min'].default_value=1; wake.inputs['To Max'].default_value=0
foot=ramp(sx.outputs[1]); st=M_('MULTIPLY',M_('MULTIPLY',M_('MULTIPLY',shade.outputs['Result'],foot.outputs['Result']).outputs[0],wake.outputs['Result']).outputs[0],0.); VAL={}
def V_(nm): n=N_('ShaderNodeValue'); n.outputs[0].default_value=0; VAL[nm]=n.outputs[0]; return n.outputs[0]
dd=M_('DIVIDE',M_('SUBTRACT',dist.outputs['Value'],V_('rr')).outputs[0],V_('rw')); VAL['rw'].default_value=.02; rp=M_('MULTIPLY',M_('EXPONENT',M_('MULTIPLY',M_('MULTIPLY',dd.outputs[0],dd.outputs[0]).outputs[0],-1.).outputs[0],0).outputs[0],V_('rk'))
sc=lambda c,k:(lambda n:(L_(c,n.inputs[0]) if hasattr(c,'links') else setattr(n.inputs[0],'default_value',c),L_(k,n.inputs['Scale']),n.outputs[0])[-1])(N_('ShaderNodeVectorMath',operation='SCALE')); add=N_('ShaderNodeVectorMath',operation='ADD'); L_(sc(it.outputs['Color'],st.outputs[0]),add.inputs[0]); L_(sc((1.,.27,.075),rp.outputs[0]),add.inputs[1]); L_(add.outputs[0],B.inputs['Emission Color']); B.inputs['Emission Strength'].default_value=1; scr.data.materials.append(sm_); IMG={}
from PIL import ImageFilter as PF
def frame(t): f=int(round((t-CLIP)*30)); return np.asarray(PI.open(next(q for q in (f'{SCR}/{f:04d}.webp',f'{SCR}/{f:04d}.jpg') if os.path.exists(q))).convert('RGB')).astype(np.float32).max(2)
def screen(i,gain,ang,edge,soft,floor,woke,ft=-9,mid=(0,0)):
    """which picture, how bright, where the shadow across it starts, and how far from the middle it has woken"""
    p=next(q for q in (f'{SCR}/{i:04d}.webp',f'{SCR}/{i:04d}.jpg') if os.path.exists(q))
    if p not in IMG:
        for q in list(IMG): bpy.data.images.remove(IMG.pop(q))
        IMG[p]=bpy.data.images.load(p)
    it.image=IMG[p]; dist.inputs[1].default_value=(*mid,0); a=math.radians(ang); mx.inputs[1].default_value=math.cos(a); my.inputs[1].default_value=math.sin(a); shade.inputs['From Min'].default_value=edge+soft; shade.inputs['From Max'].default_value=edge-soft; shade.inputs['To Min'].default_value=floor; shade.inputs['To Max'].default_value=1; foot.inputs['From Min'].default_value=ft-.10; foot.inputs['From Max'].default_value=ft+.07; wake.inputs['From Min'].default_value=woke-.34; wake.inputs['From Max'].default_value=woke; st.inputs[1].default_value=gain
# ---- the first grain, and how everything falls: all of it on the one slow pull
HS=.0046; G=2*.42/LAND**2
def hero(t):
    if t<=LAND: return np.array([TOP[0],TOP[1],GZ+HS*.62+.5*G*(LAND**2-max(t,-.6)*abs(t))])
    u=t-LAND; b=.030*4*np.clip(u/.62,0,1)*(1-np.clip(u/.62,0,1))+.006*4*np.clip((u-.62)/.3,0,1)*(1-np.clip((u-.62)/.3,0,1)); return np.array([TOP[0]-.034*min(u,.92)**.8,TOP[1]+.020*min(u,.92)**.8,GZ+HS*.62+b])
def glass(name,base,tint,dens):
    m=material(name,base,.90,.14,0,dens/HS,tint); [setattr(n.inputs['Distance'],'default_value',.08*HS) for n in m.node_tree.nodes if n.type=='BUMP']; return m
ho=shape(3,6,21,34.); ho.scale=(HS,)*3; ho.data.materials.append(glass('amber',(1,.70,.44),(1,.47,.17),1.15)); ho.rotation_mode='AXIS_ANGLE'
# ---- the sand: the same grains from the ring to the icon
r=np.random.default_rng(12); Q_=float(os.environ.get('NQ',1)); NR,NX=int(30000*Q_),int(34000*Q_); N=NR+NX; ring=np.arange(N)<NR
th=np.sort(r.random(NR))*FULL; one=th<=F1; V1,V2=.52,1.7; q1=np.linspace(*RUN1,900); q2=np.linspace(ADD[0][0],ADD[-1][1],900); jt=.10*r.random(NR)
tl=np.where(one,np.interp(th,head1(q1),q1)-th/V1,np.interp(th,head2(q2),q2)-th/V2)-jt; VV=np.where(one,V1,V2)      # when each lands, so that it gets to its place as the ring does
lat=np.clip(r.normal(size=NR)*.50,-1.5,1.5); HWD=.0125; pile=np.clip(1-np.abs(lat)/1.35,0,1)*.0092*np.sqrt(r.random(NR)); spill=r.random(NR)<.028; sp_=r.normal(size=(NR,2))*np.array([.055,.045]); fx=r.normal(size=NR)*.0042; fy=r.normal(size=NR)*.0042; hop=r.random(NR)**5*.011+.001; hf=r.uniform(9,22,NR); hp=r.uniform(0,6.28,NR); FT=.62; ZF=1.75
def polar(a,ro): return np.stack([RC[0]+ro*np.sin(2*np.pi*a),RC[1]+ro*np.cos(2*np.pi*a)],1)
def pour(t):
    """down out of the dark in one thread, on to the top of the ring, and round it to where it lies"""
    a=np.minimum(th,np.clip(t-tl,0,None)*VV); near=np.clip(1-(th-a)/.05,0,1); la=lat*(.55+.45*near); hd=float(head1(t) if t<SWEEP+2 else head2(t)); end=np.sqrt(np.clip(th/.010,0,1))*np.sqrt(np.clip((hd+.004-a)/.012,0,1)); p=polar(a,RR+la*HWD*end)
    go=(th-a)>1e-6; z=GZ+.0009+pile*near*end+(1-near)*(.0095*np.clip(1-np.abs(la),0,1)+hop*np.abs(np.sin(hf*(t-tl)+hp)))*go
    u=np.clip((t-tl+FT)/FT,0,1); f=t<tl; top=TOP; sway=.010*np.sin(t*1.7+ZF*3*(1-u*u)); zf=GZ+.006+ZF*(1-u*u); P=np.column_stack([np.where(f,top[0]+fx*(1.6-u)+sway*(1-u),p[:,0]),np.where(f,top[1]+fy*(1.6-u),p[:,1]),np.where(f,zf,z)])
    k=spill&~f; v=np.clip((t-tl)/.42,0,1); e=1-(1-v)**2; P[k,0]=(top[0]+sp_[:,0]*e)[k]; P[k,1]=(top[1]+sp_[:,1]*e)[k]; P[k,2]=(GZ+.0009+.030*4*v*(1-v)*hop/.006)[k]; return P,np.where(t<tl-FT,0,np.where(f,1,2))
# the ring lifts off the glass and is the ball: each of its grains goes to one that is lit there, over a low dome, and sinks into it
def ball():
    f=int(round((BALL+.55-CLIP)*30)); g=np.asarray(PI.open(next(q for q in (f'{SCR}/{f:04d}.webp',f'{SCR}/{f:04d}.jpg') if os.path.exists(q))).convert('RGB')).astype(np.float32).max(2); h,w=g.shape; g[:int(h*.27)]=0; g[int(h*.73):]=0; j=np.flatnonzero(g>58); j=j[r.integers(len(j),size=NR)]; y,x=np.divmod(j,w); return np.stack([(x+r.random(NR))/w-.5,(.5-(y+r.random(NR))/h)*2.163],1)
BL=ball(); RS=pour(SWEEP)[0]; dome=.20*np.sqrt(np.clip(1-(np.hypot(*BL.T)/.43)**2,0,1))*np.where((np.abs(BL[:,0])<.24)&(np.abs(BL[:,1])<.055),0,1);      # the ones that spell the question lie flat, or it is read twice
BZ=GZ+.004+dome; bg=SWEEP+.50*(1-th/F1)*one+.30*r.random(NR); bd=BALL+.50*r.random(NR)**.8-bg+.05; bm=np.stack([RS[:,0]*.75+.16*np.cos(6.28*th/F1),RC[1]*.62+RS[:,1]*.30+.12*np.sin(6.28*th/F1),GZ+.30+.16*r.random(NR)],1); bw=r.normal(size=(NR,3))*.020
def early(t):
    """everything up to the lift: poured, swept into the ball, back on the ring, and poured on"""
    P,S=pour(t); v=(S>0)*1.
    if t<=SWEEP: v[~one]=0; S[~one]=0; return P,v,S,np.zeros(NR)
    u=np.clip((t-bg)/bd,0,1); e=sm(u)*.5+.5*(u*u*(3-2*u)); k=e[:,None]; Q=np.column_stack([BL,BZ]); p=(1-k)**2*RS+2*k*(1-k)*bm+k*k*Q; tw=1.5*np.sin(np.pi*np.clip(e,0,1))*(1-e); mx_,my_=0.,RC[1]*(1-e); c_,s_=np.cos(tw),np.sin(tw); x,y=p[:,0]-mx_,p[:,1]-my_; p[:,0]=mx_+x*c_+y*s_; p[:,1]=my_-x*s_+y*c_; p+=np.sin(np.pi*k)*bw*(1+np.sin(hp[:,None]+t*3)); sink=np.clip((t-(bg+bd))/.45,0,1); p[:,2]-=dome*sink**1.5
    if t<LOG-.2: P[one]=p[one]; v=np.where(one,1-ss(.45,1.,sink),0.); S=np.where(one&(v>0),3,0); return P,v,S,np.where(one,e,0)
    b=ss(0,1,(t-BACK-.55*th/F1)/.32); P[one,2]-=.004*(1-b[one]); v=np.where(one,b,v); S=np.where(one,(b>0)*4,S); return P,v,S,np.zeros(NR)       # it comes up out of the ring where it lay
Z=.5; IC=np.array([0,.35,1.9])
def icon():
    im=np.asarray(PI.open(ICON).convert('RGB').resize((600,600),PI.LANCZOS)).astype(np.float32)/255; n=600; yy,xx=np.mgrid[0:n,0:n]; u=(xx+.5)/n-.5; v=.5-(yy+.5)/n; q=np.maximum(np.abs(np.stack([u,v]))-.275,0); tile=np.hypot(*q)<.225; mark=im.min(2)>.55; dt=edt(tile)/n; dm=edt(mark)/n
    hg=-.035*np.clip(1-dt/.05,0,1)**2+.030*np.sqrt(np.clip(dm/.035,0,1)); L=np.where(im<=.04045,im/12.92,((im+.055)/1.055)**2.4); isM=np.zeros(N,bool); isM[r.permutation(N)[:int(N*.30)]]=True; Q=np.zeros((N,3)); C=np.zeros((N,3))
    for mk,jj in ((tile&~mark,~isM),(mark,isM)): c=np.flatnonzero(mk); k=int(jj.sum()); c=c[r.integers(len(c),size=k)]; y,x=np.divmod(c,n); x=x+r.random(k); y=y+r.random(k); xi=np.clip(x.astype(int),0,n-1); yi=np.clip(y.astype(int),0,n-1); Q[jj]=np.stack([(x/n-.5)*Z,(.5-y/n)*Z,hg[yi,xi]*Z+r.normal(size=k)*.0016],1); C[jj]=L[yi,xi]
    w=r.random(N)[:,None]; Ct=np.clip(C*(.62+.9*w)+.004,0,1); sp=r.random(N)<.035; Ct[sp]=np.array([.72,.55,.42])*r.uniform(.5,1.1,(sp.sum(),1)); Cm=np.array([.86,.78,.70])*(.72+.42*w); sp=r.random(N)<.05; Cm[sp]=np.array([1,.30,.09])*.9; return Q+IC,np.where(isM[:,None],Cm,Ct),isM
QI,CI,isM=icon()
# ---- the four that come after the ring is whole. The same thirty thousand grains go through all of them
def leg(A,B,t,s_,d_,mid,turn=0,c=(0,0),nz=None):
    """from one place to another, up through a point between, turning a little about c as they go"""
    u=np.clip((t-s_)/d_,0,1); e=sm(u)*.5+.5*(u*u*(3-2*u)); k=e[:,None]; p=(1-k)**2*A+2*k*(1-k)*mid+k*k*B
    if turn: w=turn*np.sin(np.pi*e)*(1-e*.5); c_,s2=np.cos(w),np.sin(w); x,y=p[:,0]-c[0],p[:,1]-c[1]; p=np.column_stack([c[0]+x*c_+y*s2,c[1]-x*s2+y*c_,p[:,2]])
    return (p if nz is None else p+np.sin(np.pi*k)*nz),e
g4=np.random.default_rng(44); RING=pour(M0)[0]; nz4=g4.normal(size=(NR,3))*.024
# the month: a bar for every day, as tall as the app draws it, then stood up out of the glass on its foot
XB=(54.5+11.667*np.arange(28))/402-.5; YB=(.5-428/870)*2.163; im_=frame(21.65+.2); hh_,ww_=im_.shape
def top(b): c=int((54.5+11.667*b)/402*ww_); w=im_[int(hh_*250/870):int(hh_*425/870),c-2:c+3].max(1); return int(np.argmax(w>110))/hh_*870+250
HB=np.array([(428-top(b))/870*2.163 for b in range(28)]); BAR=g4.choice(28,size=NR,p=HB/HB.sum()); fb=g4.random(NR)**.9; xb=XB[BAR]+g4.normal(size=NR)*.0036; zb=g4.normal(size=NR)*.0036
def bars(t): a=math.radians(50)*float(sm((t-21.45)/1.7)); L=fb*HB[BAR]*(1-.10*float(sm((t-21.45)/1.7))); return np.column_stack([xb,YB+L*math.cos(a)-zb*math.sin(a),GZ+.004+L*math.sin(a)+np.abs(zb)*math.cos(a)])
l1=21.4+.95*BAR/27+.22*g4.random(NR); d1_=g4.uniform(.80,1.15,NR); s1=np.maximum(l1-d1_,M0+.02+.25*g4.random(NR)); d1_=l1-s1; m1=np.column_stack([RING[:,0]*.5+xb*.6,RING[:,1]*.5+.12+g4.normal(size=NR)*.05,GZ+.62+.20*g4.random(NR)])
# the question: all of them into the ball again
def lit_(t,y0,y1,lo=58): g=frame(t).copy(); h,w=g.shape; g[:int(h*y0)]=0; g[int(h*y1):]=0; j=np.flatnonzero(g>lo); j=j[g4.integers(len(j),size=NR)]; y,x=np.divmod(j,w); return np.stack([(x+g4.random(NR))/w-.5,(.5-(y+g4.random(NR))/h)*2.163],1)
B2=lit_(BALL2+.5,.27,.73); dm2=.20*np.sqrt(np.clip(1-(np.hypot(*B2.T)/.43)**2,0,1)); s3=A0+.42*g4.random(NR)+.18*BAR/27; l3=BALL2+.10+.45*g4.random(NR)**.8; B1=bars(A0); m3=np.column_stack([B1[:,0]*.45,(B1[:,1]-.2)*.35+.10,GZ+.42+.16*g4.random(NR)]); SK2=np.clip(ss(.05,-.36,B2[:,1]),0,1)*.85
# the streak: what the ball had in it, up into a solid 28
B3=lit_(31.2,.13,.50); T3=np.column_stack([B3,np.full(NR,GZ+.003)])
def solid(p,HG,TH,NR=NR):
    im=np.asarray(PI.open(p).getchannel('A')).astype(np.float32)/255>.5; ys,xs=np.where(im); im=np.pad(im[ys.min():ys.max()+1,xs.min():xs.max()+1],6); h,w=im.shape; k=HG/(h-12); dt=edt(im); edge=(dt>0)&(dt<=1.5); gy,gx=np.gradient(dt); u=g4.random(NR); Q=np.zeros((NR,3))
    def pick(mask,n): j=np.flatnonzero(mask); j=j[g4.integers(len(j),size=n)]; y,x=np.divmod(j,w); return y,x
    f=u<.46; y,x=pick(im,int(f.sum())); d=dt[y,x]*k; Q[f]=np.stack([(x+g4.random(len(x))-w/2)*k,(h/2-y-g4.random(len(x)))*k,TH/2-.008*np.clip(1-d/.010,0,1)**2+g4.normal(size=len(x))*.0010],1)
    f=(u>=.46)&(u<.96); y,x=pick(edge,int(f.sum())); z=(g4.random(len(x))*2-1)*TH/2; Q[f]=np.stack([(x+.5-w/2)*k+gx[y,x]*g4.random(len(x))*.0015,(h/2-y-.5)*k-gy[y,x]*g4.random(len(x))*.0015,z],1)
    f=u>=.96; y,x=pick(edge,int(f.sum())); g_=np.abs(g4.normal(size=len(x)))*.009+.002; Q[f]=np.stack([(x+.5-w/2)*k-gx[y,x]*g_,(h/2-y-.5)*k+gy[y,x]*g_,g4.normal(size=len(x))*TH*.4],1); return Q
D28=solid(HERE+'/lay/n28.png',.315,.075); N28=np.array([0,.082,GZ+.110])
def streak(t): a=-.34+.62*float(ss(NUM-1.3,LIFT+.9,t)); c_,s_=math.cos(a),math.sin(a); return np.column_stack([D28[:,0]*c_+D28[:,2]*s_,D28[:,1],-D28[:,0]*s_+D28[:,2]*c_])+N28
s4=K0+.10+.55*g4.random(NR); l4=NUM+.05-.55*g4.random(NR)**1.3; m4=np.column_stack([T3[:,0]*1.25,T3[:,1]*.7+.06,GZ+.40+.14*g4.random(NR)])
SPV=[0]
def late(t):
    """from the ring to the streak"""
    if t<K0-.05:
        P,e1=leg(RING,bars(t),t,s1,d1_,m1,0,(0,0),nz4); e=e1; SPV[0]=1+e1
        v=np.ones(NR)
        if t>=A0-.05: Q,e3=leg(bars(t),np.column_stack([B2,GZ+.004+dm2]),t,s3,l3-s3,m3,1.6,(0,.05),nz4*.8); P=np.where((e3>0)[:,None],Q,P); e=e3; SPV[0]=SPV[0]+e3; sink=np.clip((t-l3)/.45,0,1); P[:,2]-=dm2*sink**1.5; v=1-ss(.45,1.,sink)
        return P,v,np.where(v>0,5,0),e
    P,e=leg(T3,streak(t),t,s4,l4-s4,m4,-1.1,(0,.2),nz4*.8); SPV[0]=e; v=ss(0,.35,t-K0-.25*hp/6.28); return P,v,np.where(v>0,6,0),e
# the dinner, logged: each food comes up off its own line on the list and is what it was worth, in solid sand over the ring, and then runs down into it
SH=np.cumsum([0]+[k for _,_,k in ADD])/1970+F1; b2=np.flatnonzero(~one); EX=[int(q*Q_) for q in (7600,8200,7600)]; ID=np.concatenate([b2,NR+np.arange(sum(EX))]); BK=np.concatenate([np.clip(np.searchsorted(SH,th[b2])-1,0,2),np.repeat([0,1,2],EX)]); FT2=.55; nI=len(ID); isR=ID<NR
TL2=np.concatenate([tl[b2],np.zeros(sum(EX))]); LOC=np.zeros((nI,3)); ROWZ=np.zeros((nI,3)); im_=frame(PRESS-.1); hh_,ww_=im_.shape
for k_,(nm,y0,y1) in enumerate((('n336',216,262),('n251',277,323),('n60',338,384))):
    j=np.flatnonzero(BK==k_); w=TL2[j[isR[j]]]; lo,hi=np.percentile(w,2),np.percentile(w,97); x_=j[~isR[j]]; TL2[x_]=lo+(hi-lo)*(np.arange(len(x_))+g4.random(len(x_)))/len(x_); q=solid(f'{HERE}/lay/{nm}.png',.135,.034,len(j)); q=q[np.argsort(q[:,1]+g4.normal(size=len(q))*.012)]; LOC[j[np.argsort(TL2[j])]]=q
    g=im_[int(hh_*y0/870):int(hh_*y1/870)]; c_=np.flatnonzero(g>120); c_=c_[g4.integers(len(c_),size=len(j))]; y,x=np.divmod(c_,ww_); ROWZ[j]=np.column_stack([(x+g4.random(len(j)))/ww_-.5,(.5-(y+g4.random(len(j))+int(hh_*y0/870))/hh_)*2.163,np.full(len(j),GZ+.002)])
UPV=np.array([0,math.sin(math.radians(50)),math.cos(math.radians(50))]); NOV=np.array([0,-UPV[2],UPV[1]]); LAST=[float(np.percentile(TL2[BK==k_],98))-FT2 for k_ in range(3)]; TOP3=np.array([TOP[0],TOP[1],GZ])
ls_=PRESS+.16+.20*BK+.24*g4.random(nI); la_=ls_+.80+.28*g4.random(nI); fn=g4.normal(size=(nI,2))*.0042; wb=g4.normal(size=(nI,3))*.030
def num_(tt):
    """where each grain of the three numbers is at its own time: they come down one place as the one below runs out"""
    sl=np.zeros(nI)
    for j in range(2): sl+=(BK>j)*(1-ss(LAST[j]-.30,LAST[j]+.22,tt))
    a=-.20+.16*np.sin((tt-15.4)*.55+BK*.5); x=LOC[:,0]*np.cos(a)+LOC[:,2]*np.sin(a); z=-LOC[:,0]*np.sin(a)+LOC[:,2]*np.cos(a); return TOP3+np.outer(.205+.182*sl+.006*np.sin(tt*1.5+BK)+LOC[:,1],UPV)+np.outer(z,NOV)+np.outer(x,[1,0,0])
def logged(t,P,v,S):
    if not PRESS<t<=M0: return
    t0=TL2-FT2; e=sm((t-ls_)/(la_-ls_))[:,None]; T_=num_(np.minimum(t,t0)); md=np.column_stack([ROWZ[:,0]*.35+wb[:,0]*3.4,ROWZ[:,1]*.55+.30+wb[:,1]*1.6,GZ+.36+wb[:,2]*2.2]); p=(1-e)**2*ROWZ+2*e*(1-e)*md+e*e*T_+np.sin(np.pi*e)*wb
    u=np.clip((t-t0)/FT2,0,1); k=(1-(1-np.clip(u*1.25,0,1))**2.4)[:,None]; f=t>t0; q=np.column_stack([T_[:,0:1]*(1-k)+(TOP[0]+fn[:,0:1])*k,T_[:,1:2]*(1-k)+(TOP[1]+fn[:,1:2])*k,T_[:,2]+(GZ+.006-T_[:,2])*(.25*u+.75*u*u)]); p=np.where(f[:,None],q,p)
    on=np.where(isR,t<TL2,True); i=ID[on]; P[i]=p[on]; v[i]=(ss(-.10,.04,t-ls_)*np.where(isR,1,1-ss(-.02,.07,t-TL2)))[on]; S[i]=7
S0=np.zeros((N,3)); S0[:NR]=late(LIFT)[0]
sa=r.integers(5,size=N); A=np.array([(-1.7,-1.3,1.0),(1.65,-1.0,1.3),(1.75,1.5,1.15),(-1.7,1.85,1.5),(-.3,-1.95,1.9)]); BB=np.array([(.35,-.65,2.25),(.55,.75,2.35),(-.45,1.05,1.7),(-.75,.2,2.3),(-.65,-.05,2.55)]); S0[~ring]=A[sa][~ring]+r.normal(size=((~ring).sum(),3))*np.array([.055,.055,.06])
MM=BB[sa]+r.normal(size=(N,3))*.022; MM[:NR]=S0[:NR]*np.array([1.5,1.2,1.])+np.array([-.28,.06,.85])+r.normal(size=(NR,3))*.05
ed=np.hypot(QI[:,0]-IC[0],QI[:,1]-IC[1])/Z; land=np.where(isM,BIG-.12-.55*r.random(N)**1.5-.35*np.abs(QI[:,0]-IC[0])/Z*2,BIG-.75-1.2*r.random(N)-.2*(.7-ed)); go=np.where(ring,LIFT+.05+.75*(S0[:,0]/.55+.5)+.60*r.random(N)**1.3,np.maximum(land-r.uniform(2.2,2.8,N),LIFT+1.3+sa*.16+.7*r.random(N)**1.4)); go=np.minimum(go,land-1.8); dur=land-go
loose=r.random(N)<.022; t_=r.uniform(0,6.28,N); rho=np.abs(r.normal(size=N))*.045+.008; ph=r.uniform(0,6.28,(N,3)); spin=r.normal(size=(N,3))*2.2; rot=r.uniform(0,6.28,(N,3)); ld=r.normal(size=(N,3))*np.array([.10,.09,.12])+np.array([.05,.07,.06])
SK=np.clip(ss(.05,-.36,BL[:,1]),0,1)*.85
szR=r.uniform(.0009,.0021,N)*np.where(r.random(N)<.06,1.45,1); szI=r.uniform(.0019,.0037,N)
kd=r.random(N)[:,None]; OWN=np.where(kd<.72,np.array([.95,.86,.71])*r.uniform(.40,1.10,(N,1)),np.where(kd<.92,np.array([1,.38,.13])*r.uniform(.5,1.1,(N,1)),np.array([.34,.16,.08])*r.uniform(.4,1.,(N,1))))
def where(t):
    e=np.zeros(N)
    if t<=LIFT: P=S0.copy(); P[:NR],v,S,k=(early if t<=M0 else late)(t); vis=np.zeros(N); vis[:NR]=v; st_=np.zeros(N,int); st_[:NR]=S; e[:NR]=k; logged(t,P,vis,st_); return P,e,vis,st_
    u=np.clip((t-go)/dur,0,1); e=sm(u)*.55+.45*(u*u*(3-2*u)); k=e[:,None]; p=(1-k)**2*S0+2*k*(1-k)*MM+k*k*QI; env=np.sin(np.pi*k)**1.2; a=t_[:,None]+5.2*k; p=p+env*rho[:,None]*np.concatenate([np.cos(a),np.sin(a),.8*np.sin(a*1.3+1)],1)+env*.030*np.sin(ph+np.array([1.1,1.4,.9])*t*1.3+p[:,[1,2,0]]*7)
    tt=max(0,t-(BIG-1.0)); tt=tt**1.4*1.1 if tt<1.6 else 1.6**1.4*1.1+(tt-1.6)*1.55*(1-.055*(tt-1.6)); p[loose]+=ld[loose]*tt*e[loose][:,None]; return p,e,np.where(ring,1,np.clip(e/.13,0,1)**1.5),np.full(N,9)
def linear(id_):
    act=id_.animation_data.action
    for f in (act.fcurves if hasattr(act,'fcurves') else act.layers[0].strips[0].channelbags[0].fcurves):
        for p in f.keyframe_points: p.interpolation='LINEAR'
col=bpy.data.collections.new('gr'); m=bpy.data.materials.new('sandy'); m.use_nodes=True; mt_=m.node_tree; b=mt_.nodes['Principled BSDF']; b.inputs['Roughness'].default_value=.40; b.inputs['Specular IOR Level'].default_value=.60
a=mt_.nodes.new('ShaderNodeAttribute'); a.attribute_type='INSTANCER'; a.attribute_name='col'; mt_.links.new(a.outputs['Color'],b.inputs['Base Color']); h=mt_.nodes.new('ShaderNodeAttribute'); h.attribute_type='INSTANCER'; h.attribute_name='heat'; mt_.links.new(a.outputs['Color'],b.inputs['Emission Color']); mt_.links.new(h.outputs['Fac'],b.inputs['Emission Strength'])
for i in range(6): q=shape(60+i,3); [bpy.context.scene.collection.objects.unlink(q) if q.name in bpy.context.scene.collection.objects else None]; q.data.materials.append(m); col.objects.link(q)
ng=bpy.data.node_groups.new('g','GeometryNodeTree'); ng.interface.new_socket('Geometry',in_out='INPUT',socket_type='NodeSocketGeometry'); ng.interface.new_socket('Geometry',in_out='OUTPUT',socket_type='NodeSocketGeometry'); A_=ng.nodes.new; gi,go_,ip,ci=A_('NodeGroupInput'),A_('NodeGroupOutput'),A_('GeometryNodeInstanceOnPoints'),A_('GeometryNodeCollectionInfo')
ci.inputs['Collection'].default_value=col; ci.inputs['Separate Children'].default_value=True; ci.inputs['Reset Children'].default_value=True; ip.inputs['Pick Instance'].default_value=True; K_=ng.links.new
def at(nm,ty): q=A_('GeometryNodeInputNamedAttribute'); q.data_type=ty; q.inputs['Name'].default_value=nm; return next(z for z in q.outputs if z.enabled and z.name=='Attribute')
K_(gi.outputs[0],ip.inputs['Points']); K_(ci.outputs[0],ip.inputs['Instance']); K_(at('k','INT'),ip.inputs['Instance Index']); K_(at('rot','FLOAT_VECTOR'),ip.inputs['Rotation']); K_(at('s','FLOAT'),ip.inputs['Scale']); K_(ip.outputs[0],go_.inputs[0])
def cloud(name,P,C,seed):
    """points that are each a grain, moved between two moments so the film blurs them"""
    n=len(P); g=np.random.default_rng(seed); me=bpy.data.meshes.new(name); me.from_pydata(P.tolist(),[],[]); o=bpy.data.objects.new(name,me); bpy.context.collection.objects.link(o)
    for nm,ty in (('s','FLOAT'),('k','INT'),('rot','FLOAT_VECTOR'),('col','FLOAT_COLOR'),('heat','FLOAT')): me.attributes.new(nm,ty,'POINT')
    me.attributes['k'].data.foreach_set('value',g.integers(6,size=n).astype(np.int32)); me.attributes['col'].data.foreach_set('color',np.column_stack([C,np.ones(n)]).astype(np.float32).ravel()); me.attributes['rot'].data.foreach_set('vector',g.uniform(0,6.28,n*3).astype(np.float32))
    o.shape_key_add(name='a'); kb=o.shape_key_add(name='b'); ka,kb=o.data.shape_keys.key_blocks; kb.value=0; kb.keyframe_insert('value',frame=0); kb.value=1; kb.keyframe_insert('value',frame=2); linear(o.data.shape_keys); mo=o.modifiers.new('g','NODES'); mo.node_group=ng
    def put(a,b,s,**kw):
        ka.data.foreach_set('co',a.astype(np.float32).ravel()); kb.data.foreach_set('co',b.astype(np.float32).ravel()); me.attributes['s'].data.foreach_set('value',s.astype(np.float32))
        for nm,(f,v) in dict(col=('color',kw.get('col')),heat=('value',kw.get('heat')),rot=('vector',kw.get('rot'))).items():
            if v is not None: me.attributes[nm].data.foreach_set(f,v.astype(np.float32).ravel())
        me.update_tag(); o.update_tag()
    return o,put
SAND,sand=cloud('sand',S0,OWN,1)
# the ones that come after the first: the same fall, a little later each, over where the ball will be
g=np.random.default_rng(8); NF=int(1500*Q_); TT=LAND+.05+1.15*g.random(NF)**1.2; ra=np.where(g.random(NF)<.72,np.abs(g.normal(size=NF))*.045+.004,.36*np.sqrt(g.random(NF))); aa=g.uniform(0,6.28,NF); FX=TOP+np.stack([ra*np.cos(aa),ra*np.sin(aa)],1); FS=g.uniform(.0013,.0030,NF); w=g.random(NF)[:,None]; FC=np.where(w<.6,np.array([.92,.84,.76]),np.array([1,.38,.13]))*g.uniform(.5,1.1,(NF,1)); FO,fall=cloud('fall',np.column_stack([FX,np.ones(NF)]),FC,2)
def falling(t): return np.column_stack([FX,np.maximum(GZ,GZ+.5*G*(TT**2-max(t,-.6)*abs(t)))])
# what hangs in the air: some of it close round the first grain, so there is something to fall past
NM,NN=int(800*Q_),int(520*Q_); MP=np.vstack([np.stack([g.uniform(-1.6,1.6,NM),g.uniform(-1.7,2.1,NM),g.uniform(.12,3.4,NM)],1),np.stack([TOP[0]+g.normal(size=NN)*.055,TOP[1]+g.uniform(-.02,.30,NN),g.uniform(0,.62,NN)],1)]); q=np.hypot(MP[NM:,0]-TOP[0],MP[NM:,1]-TOP[1])<.012; MP[NM:][q,1]+=.03; MV=np.array([.020,.014,.010])+g.normal(size=(NM+NN,3))*.012; MS=np.concatenate([g.uniform(.0010,.0036,NM),g.uniform(.0006,.0022,NN)]); w=g.random(NM+NN)[:,None]; AIR,air=cloud('air',MP,np.where(w<.5,np.array([.88,.80,.72]),np.array([1,.36,.12]))*g.uniform(.4,1,(NM+NN,1)),3)
s.render.use_motion_blur=True; s.render.motion_blur_shutter=.5
# ---- camera and lamps
c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(cam); s.camera=cam; c.sensor_width=36; c.sensor_fit='HORIZONTAL'; c.lens=46; c.dof.use_dof=True; c.clip_start=.002; cam.rotation_mode='QUATERNION'
E=lin('#ff5a22'); WM=(1,.86,.74); strip=area('strip',(0,0,3),(0,0,0),.12,5,0,WM); emb=area('emb',(0,0,-3),(0,0,0),.6,5,0,E); fill=area('fill',(0,0,4),(0,0,0),2,2,0,(1,.7,.5))
kh=HS; back=area('back',(0,1,0),(0,0,0),1.4*kh,16*kh,0,E); halo=area('halo',(0,1,0),(0,0,0),.35*kh,14*kh,0,(1,.80,.62)); rim=area('rim',(0,1,0),(0,0,0),.4*kh,9*kh,0,(1,.9,.82)); key=area('key',(0,1,0),(0,0,0),1.2*kh,5*kh,0,(1,.86,.74)); hit_=area('hit',(0,0,.05),(0,0,0),.10,.10,0,(1,.72,.48)); side=area('side',(1,1,1),(0,0,0),.25,1.2,0,(1,.95,.87)); low=area('low',(-1,0,.4),(0,0,0),.5,.5,0,(1,.62,.36))
for l_ in (strip,emb,fill,back,halo,rim,key,hit_,side,low): l_.visible_camera=False
for l_ in (fill,hit_,side,low,back,halo): l_.visible_glossy=False     # nothing long and bright is seen lying in the glass
#     when    looks at            how far  up   round
CK=[(-.6,( .000, .624, .000), .0235, 3,-30),
    ( 0.0,( .000, .624, .000), .0250, 3,-26),
    ( 0.9,( .000, .624, .000), .0345, 5,-12),
    ( 1.6,( .000, .624, .000), .0850, 9,  0),
    ( 2.2,( .000, .612, .020), .3000,16,  8),
    ( 2.6,( .004, .590, .030), .5400,22, 12),
    ( 3.5,( .030, .450, .025), .8200,31, 17),
    ( 4.7,( .040, .330, .010), .7800,36,  9),
    ( 5.7,( .000, .290, .000), .9900,55, -4),
    ( 6.5,( .000, .290, .000),1.2200,72, -2),
    ( 7.2,( .000, .220, .010),1.3200,68,  2),
    ( 8.1,( .000, .070, .010),1.4400,62,  4),
    ( 9.9,( .000, .015, .000),1.4200,61,  2),
    (11.6,( .000, .030, .000),1.2500,68, -5),
    (12.6,( .000, .330, .000),1.4000,69, -7),
    (13.4,( .000, .200, .000),1.6200,69, -5),
    (14.3,( .000, .030, .000),1.9000,71, -2),
    (15.1,( .000, .090, .030),1.8800,65,  2),
    (15.8,( .000, .310, .080),1.6600,55,  4),
    (16.7,( .000, .480, .120),1.3600,50,  2),
    (18.3,( .000, .460, .090),1.2900,50, -3),
    (19.4,( .000, .385, .040),1.2600,59, -3),
    (20.0,( .000, .325, .000),1.1900,71, -1),
    (20.5,( .000, .325, .000),1.1500,76,  0),
    (21.8,( .000, .260, .050),1.3200,56,-15),
    (23.2,( .012, .260, .060),1.3300,51, -4),
    (24.5,( .012, .240, .040),1.3700,55,  5),
    (25.8,( .004, .080, .015),1.4300,61,  2),
    (28.5,( .000, .030, .000),1.2800,67, -2),
    (29.9,( .000, .140, .000),1.4000,70,  0),
    (31.3,( .000, .170, .000),1.3400,70,  3),
    (33,( .000, .085, .060),1.3000,54, 11),
    (34.4,( .000, .090, .070),1.2200,51, -3),
    (35.5,( .000, .110, .080),1.2200,54, -9),(36.6,(0,.14,.09),1.22,56,-9)]
KT=[k[0] for k in CK]; CA=Aki(KT,np.array([k[1] for k in CK]),method='makima'); CD=Aki(KT,np.log([k[2] for k in CK]),method='makima'); CE=Aki(KT,np.array([k[3:] for k in CK],float),method='makima')
HITS=(LAND,PRESS,WHOLE,NUM)
def view(t):
    q=min(t,LIFT+1.0); A=np.array(CA(q)); d=math.exp(float(CD(q))); el,az=np.radians(CE(q)); hw=1-float(ss(1.9,2.6,t)); hz=hero(min(t,LAND)); A=hz*hw+(A+np.array([0,0,GZ]))*(1-hw); P=A+d*np.array([math.sin(az)*math.cos(el),-math.cos(az)*math.cos(el),math.sin(el)]); F=A.copy()
    if t<LAND+.5: F=F*(1-hw)+hz*hw
    if t>LIFT: k=float(sm((t-LIFT-.25)/3.6)); P=P*(1-k)+np.array([0,.35,3.32])*k; A=A*(1-k)+IC*k; F=F*(1-k)+IC*k
    if t>BIG-.35: b=float(sm((t-BIG+.35)/3.4)); P=np.array([0,.35-.15*b,3.32+3.51*b]); A=IC-np.array([0,.15*b,0]); F=IC.copy()
    q=sum(.0014*min(1,d)*math.exp(-((t-h-.02)/.14)**2) for h in HITS); return P+q*np.array([math.sin(t*61),math.sin(t*73+2),0]),A,F,d
def rotq(P,A): z=Vector(P-A).normalized(); x=Vector((0,1,1)).cross(z).normalized(); y=z.cross(x); return Matrix((x,y,z)).transposed().to_quaternion()
def GLOW(t,e):
    """how much light of their own they have while they are being the ball, the month and the 28"""
    if t>=LIFT: return 0
    if t<=M0: return (.05*np.clip(e*3,0,1)+.30*np.clip((e-.9)*10,0,1))*(t<LOG)
    o=np.zeros(N)
    if t<A0-.05: o[:NR]=.34*fb**3.5*np.clip((e[:NR]-.9)*10,0,1)
    elif t<K0-.05: o[:NR]=.34*fb**3.5*(1-np.clip(e[:NR]*3,0,1))+.05*np.clip(e[:NR]*3,0,1)+.30*np.clip((e[:NR]-.9)*10,0,1)
    else: o[:NR]=.05*np.sin(np.pi*np.clip(e[:NR],0,1))+.16*math.exp(-max(0,t-NUM)*2.4)*float(ss(NUM-.1,NUM+.05,t))
    return o
def pose(t,f):
    dt=1/30; was=None
    for fr_,tt in ((0,t-dt),(2,t+dt)):
        P,A,_,_=view(tt); q=rotq(P,A); q=-q if was is not None and was.dot(q)<0 else q; was=q.copy(); cam.location=P; cam.rotation_quaternion=q; cam.keyframe_insert('location',frame=fr_); cam.keyframe_insert('rotation_quaternion',frame=fr_); ho.location=hero(tt); ho.rotation_axis_angle=(.50*tt+2.0+(3.2*(min(tt,LAND+.9)-LAND) if tt>LAND else 0),.25,.9,.2); ho.keyframe_insert('location',frame=fr_); ho.keyframe_insert('rotation_axis_angle',frame=fr_)
    linear(cam); linear(ho); P,A,F,d_=view(t); ax=(A-P)/np.linalg.norm(A-P); d=max(.02,float(np.dot(F-P,ax))); read_=ss(8.4,9.0,t)*(1-ss(15.9,16.5,t))+ss(21.1,21.8,t)*(1-ss(31.6,32.2,t)); c.dof.focus_distance=d; c.dof.aperture_fstop=c.lens/1000/min(.0135-.006*float(read_),.030*d)
    ho.hide_render=t>LAND+1.15; ho.scale=(HS*(1-.98*float(ss(LAND+.75,LAND+1.12,t))),)*3
    p,e,vis,sn=where(t); sp=e.copy(); sp[:NR]=SPV[0] if M0<t<=LIFT else e[:NR]; a_,_,_,sa_=where(t-dt); b_,_,_,sb_=where(t+dt); bad=(sa_!=sb_)|(sa_==0); a_=np.where(bad[:,None],p,a_); b_=np.where(bad[:,None],p,b_); dc=np.linalg.norm(p-P,axis=1)
    if t<=LIFT: sz=szR*vis*(1+.55*np.sin(np.pi*np.clip(e,0,1)))*(1+.30*float(ss(K0,K0+.4,t)))
    else: k=np.where(ring,np.clip(e/.55,0,1),1); sz=(szR*1.30*(1-k)+szI*k)*vis*np.where(ring&(e<.05),1,np.clip((dc-.28)/.50,0,1))
    if t>BIG+.42: sz=szI*np.where(loose,1.15,0)
    kc=(np.clip((e-.55)/.45,0,1)**2.2)[:,None]; hot=float(ss(BIG-.9,BIG,t)); pu=math.exp(-max(0,t-WHOLE)*2.4)*float(ss(WHOLE-.1,WHOLE+.05,t)); base=np.where(ring|(t<=LIFT),.012+.07*pu+.20*np.sin(np.pi*np.clip(e*1.6,0,1))*(t>LIFT)+GLOW(t,e),.07+.30*np.clip(1-e*5,0,1)); fl=np.zeros(N); fl[:NR]=(sn[:NR]==1)*.12; heat=np.where(isM,.10,.55)*hot*(e>.999)+(base+fl)*(1-hot)
    C=OWN*(1-kc)+CI*kc
    if M0<t<=LIFT: C=OWN.copy(); w=(.80*fb**1.5*np.clip((np.clip(sp[:NR]-1,0,1)-.6)/.4,0,1)*(1-np.clip(np.clip(sp[:NR]-2,0,1)*2.5,0,1)))[:,None]; C[:NR]=OWN[:NR]*(1-w)+np.array([1,.36,.11])*(.55+.65*kd[:NR])*w      # the bars go to ember at their tops, as the app's do
    if t<LOG: C=OWN.copy(); w=(np.clip(e[:NR],0,1)**2*SK)[:,None]; C[:NR]=OWN[:NR]*(1-w)+np.array([1,.42,.15])*(.6+.6*kd[:NR])*w
    if A0<t<K0-.05: w=(np.clip(e[:NR],0,1)**2*SK2)[:,None]; C[:NR]=C[:NR]*(1-w)+np.array([1,.42,.15])*(.6+.6*kd[:NR])*w
    SAND.hide_render=bool(t<RUN1[0]-FT-.2 or BALL+1.2<t<PRESS or BALL2+1.2<t<K0-.02); sand(a_,b_,sz,col=np.column_stack([C,np.ones(N)]),heat=heat,rot=rot+spin*(np.where(ring|(t<=LIFT),np.clip(t-LIFT,0,None)+(sp*1.5 if t<LIFT else 1.5*(1-np.clip((t-LIFT)*2,0,1))),t))[:,None])
    FO.hide_render=bool(t>TT.max()+.3 or t<.3)
    if not FO.hide_render: q=falling(t); dc=np.linalg.norm(q-P,axis=1); fall(falling(t-dt),falling(t+dt),FS*np.clip((dc-.05)/.12,0,1)*(1-np.clip((t-TT)/.10,0,1))*float(ss(.4,1.5,t)),heat=np.full(NF,.05)+.07*np.exp(-((q[:,2]-GZ)/.02)**2))
    q=MP+MV*t; air(MP+MV*(t-dt),MP+MV*(t+dt),MS*np.clip((np.linalg.norm(q-P,axis=1)-.010)/.02,0,1)*np.where(np.arange(len(MS))<NM,float(ss(1.2,2.4,t)),1-float(ss(2.7,4.0,t))),heat=np.full(len(MS),.03))
    # ---- what is on the glass
    i=int(np.clip(math.floor((t-CLIP)*30+1e-6),0,CLAST)); on_off=lambda a,b,c,d:float(ss(a,b,t))*(1-float(ss(c,d,t))); lit=on_off(LAND,LAND+.30,SWEEP-.05,SWEEP+.40) if t<ASKED else on_off(BALL-.10,BALL+.60,LOG-.22,LOG+.03) if t<LOG+.04 else on_off(LOG+.12,LOG+.70,M0+.05,M0+.50) if t<20.93 else on_off(21.15,21.9,24.35,24.8) if t<24.83 else on_off(25.65,26.3,31.4,31.9) if t<31.93 else on_off(32.4,33.2,LIFT+.4,LIFT+1.6); ft=-9; mid=(0,0); woke=9
    if t<ASKED: mid=tuple(TOP); woke=float(np.interp(t,[LAND,LAND+.5,LAND+1.6,LAND+2.9],[.04,.30,.85,2.6])); a,e_,so,fo,ga=90,.60+.36*float(ss(5.2,6.4,t)),.42,.06,1.45; ft=-1.3+1.33*(1-float(ss(5.0,6.3,t)))      # the ring, as far as today has got
    elif t<SAID+.10: a,e_,so,fo,ga=78,2.4,.6,.10,1.55; woke=float(np.interp(t,[BALL-.1,BALL+.5,BALL+1.1],[.12,.50,2.2]))      # the ball
    elif t<LOG+.04: mid=(0,(.5-755/870)*2.163); a,e_,so,fo,ga=78,-.95+1.65*float(ss(SAID+.15,SAID+1.55,t)),.60,.10,1.45                                          # the list
    elif t>=20.93:      # the month, the ball and its answer, and the streak: each lit where there is something to read
        a,e_,so,fo,ga=90,1.8,.4,.10,1.45; ft=-.11 if t<24.83 else -.62 if t<31.93 else -.36
        if 24.83<=t<31.93: a,ga=78,1.55; e_=2.4; so=.6; woke=float(np.interp(t,[BALL2-.1,BALL2+.5,BALL2+1.1],[.12,.50,2.2]))
        if t>=31.93: e_,so,ga=.66,.22,1.30
    else: k=float(ss(LOG,LOG+.7,t)); a,e_,so,fo,ga=78+12*k,.70-.10*k+.40*float(ss(18.2,19.7,t)),.60-.18*k,.10-.04*k,1.45; ft=-1.3+1.33*float(ss(16.1,16.9,t))*(1-float(ss(18.9,19.9,t)))      # the shadow comes round, it never jumps
    screen(i,ga*lit,a,e_,so,fo,woke,ft,mid)
    u=max(0,t-LAND) if t<PRESS else t-PRESS; VAL['rr'].default_value=.02+.62*(1-math.exp(-u*1.9)); VAL['rw'].default_value=.0035+.017*u; VAL['rk'].default_value=.40*math.exp(-u*4.2)*float(ss(LAND-.02,LAND+.03,t))*(1 if t<PRESS else 1.3*float(ss(-.01,.04,u))*(t<LOG+.04))
    # ---- lamps: on the first grain, on the phone, on the ring, on the icon
    hz=hero(t); u=float(ss(-.6,3.1,t)); X=(-9+17*u)*kh; on=float(ss(.10,1.2,t)); out=1-float(ss(2.3,LAND+.08,t)); hh=math.exp(-((t-1.3)/.42)**2); y0=10*kh
    for l_,p_,w_ in ((back,(X,y0,(3.2-2.4*u)*kh),(90+3000*on+2400*hh)*out),(halo,(X*.8,.75*y0,(3-2.2*u)*kh),(60+520*on+760*hh)*out),(rim,(X*.35+4.2*kh,3.2*kh,5.2*kh),(110+170*on)*out),(key,(-8*kh,-7*kh,6*kh),(6+70*float(ss(.9,2.1,t)))*out)): l_.location=hz+np.array(p_); aim(l_,tuple(hz)); l_.data.energy=w_*kh*kh*1.25; l_.hide_render=out<=0
    rim.visible_glossy=key.visible_glossy=bool(t<1.8)
    hit_.location=(TOP[0],TOP[1],GZ+.055); aim(hit_,(TOP[0],TOP[1],0)); hit_.data.energy=.16*math.exp(-max(0,t-LAND)*5.5)*float(ss(LAND-.03,LAND+.02,t))
    k1=float(ss(5.5,6.6,t)); glos=bool(5.5<=t<15.3 or 24.9<=t<32.1); k3=float(ss(24.9,25.8,t))*(1-float(ss(31.4,32,t))); strip.visible_glossy=emb.visible_glossy=glos
    strip.location=(-2.9+1.5*k1,1.5-1.0*k1,.9); aim(strip,(-.3,0,-.05)); strip.data.energy=(k1*(1-.35*float(ss(10.9,12.4,t)))*(1-float(ss(LOG,LOG+.7,t)))+.8*k3)*95; emb.location=(2.2,1.1-.7*k1,-1.6); aim(emb,(.2,0,0)); emb.data.energy=(k1*(1-.35*float(ss(10.9,12.4,t)))*(1-float(ss(LOG,LOG+.7,t)))+.8*k3)*150
    d1=float(ss(1.3,2.7,t))*(1-float(ss(BALL-.3,BALL+.6,t))) if t<11 else float(ss(PRESS,PRESS+.6,t))*(1-float(ss(LIFT+.4,LIFT+2.0,t)))*(1-.6*float(ss(BALL2,BALL2+.8,t))*(1-float(ss(K0,K0+.6,t)))); side.location=(-.95,1.55,.85); aim(side,(0,.42,.04)); side.data.energy=d1*(56+34*pu); low.location=(1.0,-.15,.38); aim(low,(0,.33,.04)); up_=.75*float(ss(14.6,15.4,t))*(1-float(ss(18.9,19.7,t)))+float(ss(21.5,22.5,t))*(1-float(ss(24.4,25.1,t)))+float(ss(32.2,33,t))*(1-float(ss(LIFT+.3,LIFT+1.6,t))); low.location=(1.0-.75*up_,-.15-.75*up_,.38+.42*up_); aim(low,(0,.33-.18*up_,.04+.05*up_)); low.data.energy=d1*(2.2+17*up_)
    fill.data.energy=0; w=float(ss(LIFT+.3,LIFT+2.0,t)); fin=float(ss(BIG-2.2,BIG+.2,t))
    if w>0: strip.location=(-1.9+.5*fin,1.7,2.9); aim(strip,(0,.3,1.6)); strip.data.energy=w*(150-93*fin); emb.location=(1.5-.3*fin,-1.1,1.0+.9*fin); aim(emb,(0,.3,1.7)); emb.data.energy=w*(62+63*fin); fill.location=(.9,1.3,3.6); aim(fill,tuple(IC)); fill.data.energy=w*(24-9*fin)
    s.frame_set(1)
if __name__=='__main__':
    for f in ([int(q) for q in os.environ['FRAMES'].split(',')] if os.environ.get('FRAMES') else range(FROM,UPTO,ST)):
        p=f'{OUT}/{f:04d}.exr'
        if os.path.exists(p): continue
        t0=time.time(); pose(f/30,f); s.cycles.seed=f; s.render.filepath=p; bpy.ops.render.render(write_still=True); print('DONE',f,round(time.time()-t0,1),flush=True)
