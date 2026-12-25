from props import *
def trunk(z=(.52,.98,1.52),r=(.60,.585,.525),sy=.9): return [(Limb([(0,0,k) for k in z],list(r),'body',sy=sy,flow=False),.1)]
def feet(dx=.28,y=-.24,r=(.22,.30,.155),z=.13): return [(Ell((s*dx,y,z),r,name='foot',flow=(0,-1,-.2)),.06) for s in (-1,1)]
def arm(side,*pts,r=(.17,.19,.18,.155),k=.07): return [(Limb([(side*x,y,z) for x,y,z in pts],list(r),'arm%d'%side),k)]
def nubs(fn): return [(fn(s),.05) for s in (-1,1)]
def face(z=1.44,a=.405,b=.325,**k): return dict(dict(c=(0,z),a=a,b=b,cheek=(.25*a/.405,-.12*b/.325,.125)),**k)
def dress(b,under,fur,skin,blush='#d58a7e',amount=.5,coatk=None,eyek=None,mask=None,two=None):
    hold=b.isarm(b.V); toobj(posed(b.V,hold),b.F,'body',pmat('under',under,.9)); panel(b,skin,blush,amount); eyes(b,**dict(dict(x=.205*b.face['a']/.405),**(eyek or {})))
    k=dict(count=430000,length=.036,tuft=10,clump=.42,speck=.45,r0=.0018); k.update(coatk or {}); c=coat(b,mask=mask,**k)
    if b.tonemap is not None: c['tone']=np.clip(c['tone']+b.tonemap(c['root']),0,1)
    addcoat(c,furmat('fur',*fur))
    if two: names,k2,fur2=two; q=coat(b,mask=lambda P,Q:np.isin(b.which(P),names).astype(float)*(P[:,2]>1.99),**dict(k,**k2)); addcoat(q,furmat('fur2',*fur2))
Body.tonemap=None
def drape(b,pts,off):
    bv=BVHTree.FromPolygons([Vector(v) for v in b.V],[tuple(int(i) for i in q) for q in b.F]); out=[]
    for p in pts:
        q,n,_,_=bv.find_nearest(Vector(p)); n=A(*n); d=A(*p)-A(0,0,p[2]); n=n if n@d>0 else -n; out.append((A(*q)+n*off,n))
    return out

def towel(b):
    P=[(-.27,-.62,.60),(-.33,-.60,.80),(-.42,-.50,.98),(-.56,-.24,1.10),(-.52,.22,1.17),(0,.6,1.17),(.52,.22,1.17),(.56,-.24,1.10),(.42,-.50,.98),(.33,-.60,.80),(.27,-.62,.66)]
    D=drape(b,P,.05); path=[]; pp=[d[0] for d in D]
    for i,(p,n) in enumerate(D): t=nrm(pp[min(i+1,len(pp)-1)]-pp[max(i-1,0)]); path.append((p,n,nrm(np.cross(n,t))))
    V,F=ribbon(path,.21,.045,n=90,wob=.25); F=outward(V,F,V.mean(0)); c=V.reshape(90,-1,3).mean(1).repeat(28,0); N=vnormals(V,np.vstack([F[:,:3],F[:,[0,2,3]]])); F=F if ((V-c)*N).sum()>0 else F[:,::-1]
    tw=cKDTree(V); mask=lambda P,Q:np.clip((tw.query(P)[0]-.035)/.03,0,1)
    return V,F,mask
def oat():
    POSE[:]=[(1.2,.5,(1,-3,4),False)]
    ear=lambda s:Limb([(s*.29,.05,1.93),(s*.38,.05,2.06),(s*.43,.05,2.14)],[.135,.135,.12],'ear%d'%s)
    b=Body(trunk((.52,1.0,1.6),(.60,.585,.525))+arm(-1,(.40,0,1.14),(.62,-.03,.93),(.68,-.22,.74),(.60,-.58,.86))+arm(1,(.40,0,1.14),(.61,-.04,.93),(.69,-.13,.71),(.61,-.28,.51))+feet()+nubs(ear),face(1.46)).mesh()
    m=headband(b,1.905,.12,'#6f5487','#4b3760','#8c74a4'); dress(b,'#d9c7b3',('#ccb59e','#e9d8c5','#f9efe2'),'#ecccb4',mask=m)
    dumbbell((-.60,-.66,.88),(1,-.18,.06),1.0,accent='#8a6fa3'); return dict(back='#f1edf0',aim=(-.04,0,1.08))
def cocoa():
    POSE[:]=[(1.15,.5,(2,3,-3),False)]
    ear=lambda s:Ell((s*.41,.05,1.93),(.165,.105,.16),name='ear%d'%s,flow=(s*.5,0,1))
    b=Body(trunk((.54,1.0,1.53),(.62,.60,.535))+sum([arm(s,(.42,0,1.12),(.64,-.10,.94),(.66,-.38,.75),(.45,-.66,.66),r=(.18,.195,.185,.16)) for s in (-1,1)],[])+feet(.30)+nubs(ear),face(1.44,.40,.315)).mesh()
    dress(b,'#9a7b67',('#876b59','#a98b77','#cbb09c'),'#ebcbb1','#c9766a',.55); barbell((0,-.70,.63),(1,0,0),half=.98,plates=((.315,.10),(.25,.07)),grip=.66,accent='#d9cdbd'); return dict(back='#f2ebe5',aim=(0,0,1.0),lens=78,az=13)
def stone():
    POSE[:]=[(1.05,.5,(2,-2.5,5),False)]
    b=Body(trunk((.52,.95,1.42),(.69,.665,.56),.88)+arm(-1,(.50,0,1.10),(.80,-.08,1.04),(.93,-.28,.96),(.88,-.44,.80),r=(.2,.215,.195,.165))+arm(1,(.50,0,1.10),(.76,-.05,.88),(.84,-.17,.64),(.73,-.33,.45),r=(.2,.215,.2,.17))+feet(.33,-.26,(.25,.32,.165)),face(1.33,.40,.30)).mesh()
    dress(b,'#adacb0',('#9d9ca1','#bfbdc1','#dddbde'),'#ecd0bf','#cf857c',.55); kettlebell((-.88,-.46,0),.98,accent='#c9704e',yaw=-10); return dict(back='#eff0f3',aim=(-.1,0,.98),lens=82)
def heather():
    POSE[:]=[(1.2,.5,(4,5,3),False)]
    ear=lambda s:Limb([(s*.28,.05,1.93),(s*.47,.02,1.97),(s*.645,-.03,1.78),(s*.68,-.08,1.47)],[.085,.115,.135,.10],'ear%d'%s)
    b=Body(trunk((.52,.98,1.54),(.60,.585,.525))+arm(-1,(.40,0,1.12),(.61,-.04,.92),(.68,-.14,.70),(.58,-.30,.50))+arm(1,(.40,0,1.12),(.62,-.08,.94),(.74,-.40,.78),(.60,-.82,.66))+feet()+nubs(ear),face(1.44)).mesh()
    V,F,mask=towel(b)
    dress(b,'#a897ab',('#94849a','#b6a6ba','#d6cad8'),'#eed0c4','#cc8089',.58,eyek=dict(closed=True),mask=mask); terry(V,F,pmat('tw','#e3d8cb',.9),furmat('twf','#ddd0c1','#f1e8dc','#fdf8f0',.12,.8),length=.014,count=95000,pose=False)
    bottle((.545,-.70,.38),(-.03,-.02,1),1.05,col='#5f4579',lid='#ece4da'); return dict(back='#f2eef4',aim=(.02,0,1.05),az=14)
def clay():
    POSE[:]=[(1.15,.5,(5,4,3),False)]
    b=Body(trunk((.56,1.0,1.52),(.60,.585,.525))+arm(-1,(.40,0,1.14),(.66,-.12,.96),(.74,-.50,.82),(.46,-.86,.80))+arm(1,(.40,0,1.14),(.66,-.10,.97),(.78,-.44,.82),(.64,-.80,.88))+[(Limb([(.02,.02,1.98),(.055,.01,2.10),(.05,.0,2.22),(-.03,-.01,2.33),(.02,-.01,2.46)],[.085,.118,.105,.06,.012],'tuft'),.035),(Limb([(-.05,.02,1.99),(-.115,.01,2.09),(-.10,.0,2.19),(-.135,.0,2.27)],[.06,.07,.045,.01],'tuft2'),.02)],face(1.44)).mesh()
    b.tonemap=lambda P:.6*np.clip((P[:,2]-2.03)/.2,0,1)
    dress(b,'#e3ad86',('#d2946c','#e9b58f','#fbdcbc'),'#efcdb2','#d9796a',.55,mask=lambda P,Q:1-np.isin(b.which(P),[3,4]).astype(float)*(P[:,2]>2.0),two=([3,4],dict(count=900000,seed=8),('#e2a24a','#f2c274','#fde6b4'))); slab(16,5.2,.1,.1,pmat('oak','#efe6dc',.5,spec=.3),(0,-2.9,.572),(1,0,0),(0,1,0),.03)
    bowl((-.03,-.92,.622),.98); spoon((.67,-.86,.74),(.60,-.93,1.23),1.35); return dict(back='#f6eee8',aim=(0,-.2,1.40),lens=98,el=8)
def moss():
    POSE[:]=[(1.15,.5,(5,-4,-3),False)]
    b=Body(trunk((.55,1.0,1.5),(.63,.605,.55))+sum([arm(s,(.42,0,1.10),(.65,-.12,.92),(.64,-.46,.72),(.29,-.72,.66)) for s in (-1,1)],[])+feet(.29),face(1.41,.395,.31)).mesh()
    lm=lambda P:.42+.58*np.clip(np.linalg.norm(P-A(0,-.75,.62),axis=1)/.5-.25,0,1)*np.clip((P[:,2])/.35,.35,1)*np.where((P[:,1]<-.1)&(P[:,2]<1.42)&(np.abs(P[:,0])<.5),.72,1)
    # the coat falls: downhill everywhere, so a fringe hangs over the top of the face
    dress(b,'#8f9a7c',('#7f8a6c','#a2ab8e','#c8ceb5'),'#eed6bb','#cf8a72',.5,coatk=dict(length=.105,clump=.52,tuft=30,lenmap=lm,rim=.03,lift=(50,6),count=430000,r0=.0017,swirl=.5,speck=.6)); apple((0,-.86,.70),1.0); return dict(back='#f1f2ea',aim=(0,0,1.02),az=11)
def ink():
    POSE[:]=[(1.15,.5,(2,-4,-4),False)]
    ear=lambda s:Limb([(s*.30,.05,1.87),(s*.38,.04,1.97),(s*.42,.035,2.06)],[.15,.12,.075],'ear%d'%s)
    b=Body(trunk()+arm(-1,(.40,0,1.12),(.61,-.05,.92),(.67,-.16,.70),(.56,-.33,.52))+arm(1,(.40,0,1.12),(.64,-.10,.95),(.74,-.38,.74),(.60,-.74,.74))+feet()+nubs(ear),face(1.44)).mesh()
    dress(b,'#4b474d',('#3b383d','#575358','#827c82'),'#ecd2c0','#cf857c',.5); a=math.radians(15); r=(math.cos(a),math.sin(a),.05); phone((.61,-.80,1.03),r,(.05,.12,1),'screen.jpg',1.08); return dict(back='#eceaee',aim=(.03,0,1.05),az=15)
def rose():
    POSE[:]=[(.95,1.1,(0,15,0),True),(1.3,.5,(2,4,0),True)]
    ear=lambda s:Ell((s*.37,.05,1.96),(.13,.09,.125),name='ear%d'%s,flow=(s*.5,0,1))
    b=Body(trunk((.52,.98,1.52),(.61,.59,.53))+arm(-1,(.42,.02,1.14),(.70,.02,1.40),(.68,.0,1.84),(.30,-.02,2.23),r=(.17,.175,.165,.15))+arm(1,(.41,0,1.10),(.66,-.04,.92),(.72,-.16,.70),(.55,-.34,.56))+feet(.31)+nubs(ear)[1:],face(1.44)).mesh()
    dress(b,'#dcb8b2',('#cba39d','#e8c5bf','#f9e4df'),'#f3d7c6','#d07f7c',.55); slab(2.3,1.35,.045,.12,pmat('mat','#8d7a93',.85,bump=(180,.25)),(0,-.1,.0),(1,0,0),(0,1,0),.018); return dict(back='#f8efed',aim=(.10,0,1.1),lens=78,az=-11)
# ── the cream one through the app: the same body, doing what the screen is about ──
OATFUR=(('#ccb59e','#e9d8c5','#f9efe2'),'#ecccb4'); PLUM=('#6f5487','#4b3760','#8c74a4'); GOLD=('#d9a552','#a97733','#efc987')
def oatears(dz=0): return nubs(lambda s:Limb([(s*.29,.05,1.93+dz),(s*.38,.05,2.06+dz),(s*.43,.05,2.14+dz)],[.135,.135,.12],'ear%d'%s))
def oat_rest():
    POSE[:]=[(1.05,.5,(5,-4,3),False)]; dz=-.19
    b=Body(trunk((.55,.92,1.41),(.64,.59,.525))+sum([arm(s,(.40,0,.98),(.63,-.10,.80),(.62,-.42,.62),(.19,-.72,.60)) for s in (-1,1)],[])+[(Limb([(s*.27,-.18,.25),(s*.42,-.52,.235),(s*.50,-.80,.245)],[.25,.235,.23],'leg%d'%s),.08) for s in (-1,1)]+oatears(dz),face(1.27)).mesh()
    m=headband(b,1.905+dz,.12,*PLUM); dress(b,'#d9c7b3',*OATFUR,eyek=dict(closed=True),mask=m); bottle((0,-.80,.34),(0,-.03,1),1.0,col='#5f4579',lid='#ece4da'); return dict(back='#f1edf0',aim=(0,0,.92),lens=88,el=7)
def oat_five():
    POSE[:]=[(1.2,.5,(-1,4,2),False)]
    b=Body(trunk((.52,1.0,1.6),(.60,.585,.525))+arm(-1,(.40,0,1.14),(.61,-.04,.93),(.68,-.14,.71),(.58,-.30,.51))+arm(1,(.41,0,1.14),(.70,-.10,1.03),(.88,-.30,1.20),(.80,-.42,1.60),r=(.17,.185,.175,.165))+feet()+oatears(),face(1.46)).mesh()
    m=headband(b,1.905,.12,*PLUM); V,F,tm=towel(b); dress(b,'#d9c7b3',*OATFUR,mask=lambda P,Q:m(P,Q)*tm(P,Q),eyek=dict(mouth=(-.128,.062,.026))); terry(V,F,pmat('tw','#8d76a6',.9),furmat('twf','#7f6798','#a08abb','#c6b5da',.12,.8),length=.014,count=95000,pose=False); return dict(back='#f1edf0',aim=(.04,0,1.08),az=-12)
def oat_wait():
    POSE[:]=[(1.15,.5,(8,5,-4),False)]
    b=Body(trunk((.56,1.0,1.6),(.60,.585,.525))+arm(-1,(.40,0,1.14),(.66,-.12,.96),(.74,-.50,.82),(.44,-.84,.79))+arm(1,(.40,0,1.14),(.66,-.12,.96),(.74,-.50,.82),(.44,-.84,.79))+oatears(),face(1.46)).mesh()
    m=headband(b,1.905,.12,*GOLD); dress(b,'#d9c7b3',*OATFUR,mask=m); bowl((0,-.98,.622),.98,empty=True); return dict(back='#f6eee8',aim=(0,-.2,1.36),lens=98,el=8,az=-10)
def hero_solva():
    k=oat(); k.update(back='#ebe2ef',aim=(-.02,0,1.23),lens=104,az=-15); return k
def hero_food():
    k=oat_eat(); k.update(back='#f4e6d8',aim=(0,-.2,1.33),lens=106); return k
def oat_eat():
    POSE[:]=[(1.15,.5,(6,-4,3),False)]
    b=Body(trunk((.56,1.0,1.6),(.60,.585,.525))+arm(-1,(.40,0,1.14),(.66,-.12,.96),(.74,-.50,.82),(.46,-.86,.80))+arm(1,(.40,0,1.14),(.66,-.10,.97),(.78,-.44,.82),(.64,-.80,.88))+oatears(),face(1.46)).mesh()
    m=headband(b,1.905,.12,*GOLD); dress(b,'#d9c7b3',*OATFUR,mask=m); slab(16,5.2,.1,.1,pmat('oak','#efe6dc',.5,spec=.3),(0,-2.9,.572),(1,0,0),(0,1,0),.03)
    bowl((-.03,-.92,.622),.98); spoon((.67,-.86,.74),(.60,-.93,1.23),1.35); return dict(back='#f6eee8',aim=(0,-.2,1.36),lens=98,el=8)
def oat_lift():
    POSE[:]=[(1.2,.5,(-3,3,0),False)]
    b=Body(trunk((.52,1.0,1.6),(.60,.585,.525))+sum([arm(s,(.42,.0,1.16),(.70,.02,1.40),(.80,-.04,1.86),(.62,-.12,2.40),r=(.17,.18,.165,.15)) for s in (-1,1)],[])+feet(.30)+oatears(),face(1.46)).mesh()
    m=headband(b,1.905,.12,*PLUM); dress(b,'#d9c7b3',*OATFUR,mask=m,eyek=dict(mouth=(-.128,.066,.03))); barbell((0,-.14,2.45),(1,0,.0),half=1.06,plates=((.33,.10),(.26,.07)),grip=.74,accent='#8a6fa3'); return dict(back='#f1edf0',aim=(0,0,1.36),lens=70,az=-9)
ALL=dict(oat_five=oat_five,oat_wait=oat_wait,hero_solva=hero_solva,hero_food=hero_food,oat_rest=oat_rest,oat_eat=oat_eat,oat_lift=oat_lift,oat=oat,cocoa=cocoa,stone=stone,heather=heather,clay=clay,moss=moss,ink=ink,rose=rose)
if __name__=='__main__':
    # figs.py names width height samples outdir cut(0/1)
    names,w,h,sm,out,cut=sys.argv[1].split(','),int(sys.argv[2]),int(sys.argv[3]),int(sys.argv[4]),sys.argv[5],sys.argv[6]=='1'; os.makedirs(out,exist_ok=True)
    for n in names:
        t0=time.time(); reset(); k=ALL[n](); 
        if cut and not n.startswith('hero'): k.pop('back',None); k['back']=None
        if n.startswith('hero'): w,h=960,900
        studio(w,h,sm,threads=int(os.environ.get('T','4')),**dict(dict(exposure=.42),**k)); 
        if os.environ.get('SAVE'): bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(f'{out}/{n}.blend'),compress=True)
        shoot(os.path.abspath(f'{out}/{n}.png')); print('DONE',n,round(time.time()-t0),flush=True)
