from kit import *
import re
FL='M13.6 1.6c.5 3.7 2.3 5.3 4 7.3 1.7 2 2.9 3.9 2.9 6.3 0 4-3.6 6.9-8.4 6.9-5 0-8.6-3-8.6-7.2 0-2.9 1.5-5.1 3.3-7.3.3 1.6.9 2.7 2 3.4C8.4 7.4 9.9 3.9 13.6 1.6z'
def flame(k=16,sc=1):
    out=[];p=(0,0)
    for cmd,arg in re.findall(r'([McCz])([^McCz]*)',FL):
        v=[float(x) for x in re.findall(r'-?(?:\d*\.\d+|\d+)',arg)]
        if cmd=='M': p=(v[0],v[1])
        elif cmd in 'cC':
            for i in range(0,len(v),6):
                q=[(v[i+j],v[i+j+1]) for j in(0,2,4)]
                if cmd=='c': q=[(p[0]+a,p[1]+b) for a,b in q]
                for j in range(1,k+1):
                    t=j/k;u=1-t;out.append(tuple(u**3*p[d]+3*u*u*t*q[0][d]+3*u*t*t*q[1][d]+t**3*q[2][d] for d in(0,1)))
                p=q[2]
    return [((x-12)*sc/10,(12.2-y)*sc/10) for x,y in out[:-1]]
BLK=(.006,.006,.008)
def edge(t,col):
    """what a tier's rim is made of: iron, steel, then its own metal"""
    if t=='c': return mat((.22,.23,.26),1,.34)
    if t=='l': return mat(lin('#ffc04a'),1,.16)
    return mat(mixc((.55,.57,.62),col,{'u':.45,'r':.5,'e':.6,'m':.72,'h':.55,'x':.75}[t]),1,.18)
K=dict(c=.0,u=.2,r=.4,e=.6,l=.8,m=1,h=.55,x=.9)

def glass():
    m=mat((1,1,1),0,.03);n=m.node_tree;N=n.nodes;tr=N.new('ShaderNodeBsdfTransparent');gl=N.new('ShaderNodeBsdfGlossy');gl.inputs['Roughness'].default_value=.04;fr=N.new('ShaderNodeFresnel');fr.inputs[0].default_value=1.4;mx=N.new('ShaderNodeMixShader');n.links.new(fr.outputs[0],mx.inputs[0]);n.links.new(tr.outputs[0],mx.inputs[1]);n.links.new(gl.outputs[0],mx.inputs[2]);n.links.new(mx.outputs[0],N['Material Output'].inputs[0]);return m
def A(t):   # lit glass: the icon's own shape
    col=lin(HEX[t]);k=K[t];g=col if t!='c' else lin('#8f98a8');cam();studio(g,1,.45+.8*k)
    shape(squir(1.36,4.6),.17,.09,mat(BLK,0,.13,1));shape(squir(1.3,4.6),.02,.03,edge(t,col),.25,holes=[squir(1.2,4.6)[::-1]])
    m=mat((0,0,0),0,.4);ramp_emit(m,g,mixc(g,(1,1,1),.12+.2*k),lo=-1.25,hi=-.15+1.5*k,s=.75+1.0*k,noise=.3,scale=.95,seed=TIERS.index(t)*1.7)
    shape(squir(1.2,4.6),.001,.0,m,.263);shape(squir(1.2,4.6),.012,.0,glass(),.29)
    if t in 'elmx': tube(arc_sq(1.1,4.6),.008+.006*k,light(mixc(g,(1,1,1),.35),1.5),True).location.z=.31
    if t=='m':
        tube(arc_sq(1.5,4.6),.02,light(g,2.2),True).location.z=-.1
    n=TX[t];o=text(n,fitn(n)*1.02,.05,.022,mat((.95,.95,.97) if t not in 'l' else (1,.93,.78),.0 if t!='l' else .3,.2,1,(1,1,1),.3),(0,-.02,.4));return
def arc_sq(r,n): return [(x,y,0) for x,y in squir(r,n)]

def B(t):   # eclipse
    col=lin(HEX[t]);k=K[t];g=col if t!='c' else lin('#aab4c6');cam((1.0,.55,6.4),(0,0,0),57 if t in 'mx' else 62);area((-2.5,3.5,4),2.4,(1,1,1),45);area((3.4,-.5,-2),1,g,190*(.3+k),sy=4);area((-3.4,-2,-2),1,g,150*(.2+k),sy=3)
    o=ball(1.2,(0,0,0),mat(BLK,0,.16,1));o.scale=(1,1,.34)
    fr=dict(c=.2,u=.36,r=.55,e=.76,l=1,m=1,h=.12,x=1)[t];mid=math.radians(238 if t!='h' else 70);w=math.pi*2*fr
    hot=mixc(g,(1,1,1),.3)
    if fr<1:
        for i,(rr,s,z) in enumerate([(.03+.02*k,1.9,0),(.055+.02*k,.8,-.03)]):   # it thins to nothing at both ends
            P=arc(1.27,mid-w/2,mid+w/2,z);b=tube(P,rr,light(hot if i==0 else g,s));sp=b.data.splines[0];n=len(sp.points)
            for j,q in enumerate(sp.points): q.radius=math.sin(math.pi*j/(n-1))**.6+.02
    else: tube(arc(1.27,0,2*math.pi)[:-1],.045,light(hot,1.9),True);tube(arc(1.27,0,2*math.pi)[:-1],.075,light(g,.8),True).location.z=-.05
    if t in 'xm':
        random.seed(3);nr=16 if t=='x' else 72
        for i in range(nr):
            a=2*math.pi*i/nr+.1;L=(.18 if i%2 else .34) if t=='x' else .08+.34*random.random()**2+.1*abs(math.sin(a*2+.6));tube([(1.4*math.cos(a),1.4*math.sin(a),0),((1.4+L)*math.cos(a),(1.4+L)*math.sin(a),0)],.014 if t=='x' else .009,light(hot,1.6))
    if t=='l':
        for i in range(1):
            q=tube(arc(1.62+.13*i,0,2*math.pi)[:-1],.016,light(hot,1.6),True);q.rotation_euler=(math.radians(68-40*i),math.radians(24+90*i),0)
            a=.9+2.6*i;p=q.rotation_euler.to_matrix()@Vector(((1.62+.13*i)*math.cos(a),(1.62+.13*i)*math.sin(a),0));ball(.075,p,mat(mixc(g,(1,1,1),.3),0,.2,1,hot,1.6))
    n=TX[t];text(n,fitn(n)*.92,.035,.018,mat((.95,.95,.97),.0,.22,1,(1,1,1),.42),(0,0,.52))

def C(t):   # sand in glass
    from PIL import Image,ImageDraw,ImageFont
    random.seed(4+TIERS.index(t));col=lin(HEX[t]);k=K[t];g=col if t!='c' else lin('#aeb6c4');cam((1.5,.8,6.4),(0,-.05,0));studio(g,.85,.6+.5*k)
    n=TX[t];f=ImageFont.truetype(FT+'Inter-ExtraBold.otf',300);im=Image.new('L',(900,420));d=ImageDraw.Draw(im);d.text((450,210),n,font=f,fill=255,anchor='mm');bb=im.getbbox();im=im.crop(bb);W,H=im.size;sc=min(1.42/W,.98/H);px=im.load()
    P=[[],[]];share=.1+.8*k
    while len(P[0])+len(P[1])<13500:
        x,y=random.random()*W,random.random()*H
        if px[int(x),int(y)]<128: continue
        up=1-y/H;P[1 if random.random()<share*(1.25-.75*up) else 0].append(((x-W/2)*sc,(H/2-y)*sc+.03,random.uniform(-.2,.2)))
    fy=-.83
    for _ in range(2600):   # what has fallen lies along the foot of the glass
        x=random.gauss(0,.42);z=random.gauss(0,.17)
        if abs(x)<.92 and abs(z)<.36: P[1 if random.random()<share else 0].append((x,fy+abs(random.gauss(0,.055))*math.exp(-x*x*2.2)*1.9,z))
    for _ in range(int(60+260*k)): P[1].append((random.uniform(-.85,.85),random.uniform(-.8,.9),random.uniform(-.3,.3)))
    grains(P[0],.0135,mat(lin('#e9dcc4'),0,.6,emi=lin('#e9dcc4'),es=.06));grains(P[1],.0145,mat(g,0,.45,emi=mixc(g,(1,1,1),.15),es=.45+.55*k))
    gl=mat((1,1,1),0,.0,0,trans=1,ior=1.13);gl.node_tree.nodes['Principled BSDF'].inputs['Coat Weight'].default_value=.5
    if t in 'mx':
        ball(1.3,(0,0,0),gl)
    else:
        P2={'c':squir(1.16,5),'h':squir(1.16,5),'u':poly(6,1.32,0,.18),'r':arch(1.12,1.2,-1.12),'e':poly(8,1.27,math.pi/8,.16),'l':poly(5,1.42,math.pi/2,.2)}[t];shape(P2,.4,.1,gl)
        if t in 'l': cyl
    low={'c':-1.16,'h':-1.16,'u':-1.14,'r':-1.12,'e':-1.17,'l':-1.15,'m':-1.2,'x':-1.2}[t]
    cyl(.95,.2,low-.1,mat(BLK,0,.16,1),.05,.9);cyl(.965,.03,low-.175,edge(t,col),.012);tube([(.905*math.cos(a/70*math.pi),low+.004,.905*math.sin(a/70*math.pi)) for a in range(140)],.012,light(mixc(g,(1,1,1),.3),1.5+4*k),True)
def arch(w,top,bot,k=60): return [(-w+.12,bot),(w-.12,bot),(w-.035,bot+.035),(w,bot+.12)]+[(w*math.cos(math.pi*i/k),top-w+w*math.sin(math.pi*i/k)) for i in range(k+1)]+[(-w,bot+.12),(-w+.035,bot+.035)]

HOT=dict(c=('#3a1206','#5a1c0a',.35,-.75),u=('#c02c08','#ff5014',1.1,-.3),r=('#ff3206','#ff8a2a',1.35,.05),e=('#ff4a0c','#ffb03a',1.45,.5),l=('#ff7a08','#ffd870',1.25,.7),m=('#3d6dff','#e6efff',1.35,.95),h=('#7a16c8','#f08bff',1.3,-.05),x=('#ff2410','#ffc27a',1.5,.75))
def D(t):   # forged: the number itself, out of the fire
    a,b,s,hi=HOT[t];A_,B_=lin(a),lin(b);k=K[t];cam((1.75,1.0,6.1),(0,-.3,0),80);area((-3,3.8,3.4),2.2,(1,.96,.9),190);area((3.8,1.4,1.8),.4,(1,1,1),90,sy=4);area((0,3,-3),2,(.8,.88,1),90)
    n=TX[t];m=mat((.035,.034,.036),.85,.42);N=m.node_tree.nodes;L=m.node_tree.links;nz=N.new('ShaderNodeTexNoise');nz.inputs['Scale'].default_value=9;nz.inputs['Detail'].default_value=8;bp=N.new('ShaderNodeBump');bp.inputs['Strength'].default_value=.22;bp.inputs['Distance'].default_value=.05;tc=N.new('ShaderNodeTexCoord');L.new(tc.outputs['Object'],nz.inputs['Vector']);L.new(nz.outputs[0],bp.inputs['Height']);L.new(bp.outputs[0],N['Principled BSDF'].inputs['Normal'])
    o=text(n,{1:2.35,2:1.95,3:1.36}[len(n)],.24,.045,m,(0,0,0),'Inter-ExtraBold.otf',1.06);h=o['h'];o.location.y+=-.86+h/2
    y0=-o.location.y-.86;ramp_emit(m,A_,B_,lo=y0-.1,hi=y0+.25+max(.05,(hi+.8)*h*.62),s=s,noise=.3,scale=2.1,seed=TIERS.index(t),gam=1.25)
    lw=N.new('ShaderNodeLayerWeight');lw.inputs[0].default_value=.42;cr=N.new('ShaderNodeMapRange');cr.inputs[1].default_value=.12;cr.inputs[2].default_value=.75;cr.inputs[3].default_value=1;cr.inputs[4].default_value=.16;L.new(lw.outputs['Facing'],cr.inputs[0]);es=N['Principled BSDF'].inputs['Emission Strength'];old=es.links[0].from_socket;mm=N.new('ShaderNodeMath');mm.operation='MULTIPLY';L.new(old,mm.inputs[0]);L.new(cr.outputs[0],mm.inputs[1]);L.new(mm.outputs[0],es)
    area((0,-.7,.9),.5,B_,14*k+1,(0,-1,0));sl=mat((.02,.02,.022),0,.5,.35);shape(squir(1,7,sx=1.24,sy=.15),.4,.05,sl).location.y=-1.06
    q=shape(squir(1,7,sx=1.25,sy=.02),.42,.01,edge(t if t!='c' else 'c',lin(HEX[t])));q.location.y=-1.2
    random.seed(9)
    grains([(random.gauss(0,.85),-.8+abs(random.gauss(0,.8))*(.3+k),random.choice([-.5,.5])+random.uniform(-.1,.1)) for _ in range(int(8+44*k))],.012,light(B_,7))

def Eo(t):  # the streak's flame, cut in crystal
    col=lin(HEX[t]);k=K[t];g=col if t!='c' else lin('#9aa6ba');cam((1.3,.9,6.4),(0,-.2,0),74);studio(g,.9,.6+.5*k)
    z=dict(c=.62,u=.7,r=.78,e=.86,l=.93,m=1,h=.78,x=.93)[t];fy=-.88+1.0*z
    def one(sc,x,zz,rot=0,inner=1):
        gm=mat(mixc(g,(1,1,1),.35),0,.02,.6,trans=1,ior=1.3);o=shape(flame(14,sc),.17*sc,.1*sc,gm,zz,res=4);o.location=(x,-.88+.99*sc,zz);o.rotation_euler.z=rot
        cm=mat((0,0,0),0,.5);ramp_emit(cm,g,mixc(g,(1,1,1),.75),lo=-.95*sc*.62,hi=.95*sc*.62,s=(.8+1.0*k)*inner,noise=.25,scale=1.4/sc,seed=x);q=shape(flame(14,sc*.6),.03*sc,.07*sc,cm,zz);q.location=(x,-.88+.70*sc,zz);q.rotation_euler.z=rot
    one(z,0,0)
    if t in 'lmx':
        one(z*.6,-.66*z-.12,-.18,.16,.8);one(z*.6,.66*z+.12,-.18,-.16,.8)
    if t=='m': one(z*.42,-1.06,.12,.24,.8);one(z*.42,1.06,.12,-.24,.8)
    R={'c':.86,'u':.92,'r':.98,'e':1.04}.get(t,1.22);b=mat(BLK,0,.14,1);cyl(R,.46,-1.14,b,.07,R*.94);cyl(R+.012,.035,-1.34,edge(t,col),.014);cyl(R*.94,.03,-.9,edge(t,col),.012)
    n=TX[t]
    # its number, lit in the front of the stand
    o=text(n,.4,.012,.004,light(mixc(g,(1,1,1),.7),1.0+.4*k),(0,-1.12,R+.0),'Inter-Bold.otf',1)

def Fo(t):  # lines of light standing in black glass, as Home's week does
    col=lin(HEX[t]);k=K[t];g=col if t!='c' else lin('#aab4c6');cam((1.6,.7,6.3));studio(g,.8,.4+.5*k)
    cnt=dict(c=1,u=2,r=3,e=4,l=5,m=7,h=1,x=6)[t];w=1.0;H=1.36
    shape(squir(1,6,sx=w,sy=H),.17,.09,mat(BLK,0,.11,1));shape(squir(1,6,sx=w-.03,sy=H-.03),.015,.02,edge(t,col),.235,holes=[squir(1,6,sx=w-.085,sy=H-.085)[::-1]])
    hs=dict(c=[.5],u=[.45,.72],r=[.4,.6,.82],e=[.42,.7,.56,.9],l=[.4,.6,.78,.92,1],m=[.45,.62,.8,1,.8,.62,.45],h=[1],x=[.5,.8,1,1,.8,.5])[t]
    st=1.5/max(cnt,4) if cnt>1 else 0
    for i,q in enumerate(hs):
        x=(i-(cnt-1)/2)*min(st,.3);y0=-.36;y1=y0+1.42*q;hot=mixc(g,(1,1,1),.55)
        for rr,s in ((.02+.008*k,9+6*k),):
            b=tube([(x,y0+(y1-y0)*j/40,.27) for j in range(41)],rr,light(hot,1.7));sp=b.data.splines[0]
            for j,p in enumerate(sp.points): p.radius=min(1,(j/40)*6+.03,(1-j/40)*9+.05)
        mm=mat((0,0,0),0,.5);nm=mm.node_tree;N=nm.nodes;tc=N.new('ShaderNodeTexCoord');mp=N.new('ShaderNodeMapping');mp.inputs['Scale'].default_value=(7.5,1.7/q,0);mp.inputs['Location'].default_value=(-x*7.5,-((y0+y1)/2)*1.7/q,0);gr=N.new('ShaderNodeTexGradient');gr.gradient_type='SPHERICAL';nm.links.new(tc.outputs['Object'],mp.inputs[0]);nm.links.new(mp.outputs[0],gr.inputs[0]);ml=N.new('ShaderNodeMath');ml.operation='MULTIPLY';ml.inputs[1].default_value=1.1+1.6*k;nm.links.new(gr.outputs[0],ml.inputs[0]);b=N['Principled BSDF'];b.inputs['Emission Color'].default_value=(*g,1);nm.links.new(ml.outputs[0],b.inputs['Emission Strength']);tr=N.new('ShaderNodeBsdfTransparent');ad=N.new('ShaderNodeAddShader');em=N.new('ShaderNodeEmission');em.inputs[0].default_value=(*g,1);nm.links.new(ml.outputs[0],em.inputs[1]);nm.links.new(tr.outputs[0],ad.inputs[0]);nm.links.new(em.outputs[0],ad.inputs[1]);nm.links.new(ad.outputs[0],N['Material Output'].inputs[0])
        shape(squir(1,6,sx=.88,sy=1.24),0,0,mm,.262+.0006*i)
    n=TX[t];text(n,{1:.62,2:.6,3:.5}[len(n)],.02,.01,mat((.93,.93,.95),0,.2,1,(1,1,1),.25),(0,-.82,.29))
F={'A':A,'B':B,'C':C,'D':D,'E':Eo,'F':Fo}
if __name__=='__main__':
    out,res,spp=sys.argv[1],int(sys.argv[2]),int(sys.argv[3]);os.makedirs(out,exist_ok=True)
    for j in sys.argv[4:]:
        try: reset(res,spp);F[j[0]](j[1]);go(f'{out}/{j}.png')
        except Exception as e: import traceback;traceback.print_exc()
