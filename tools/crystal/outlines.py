"""The outlines of the crystal medals: each shape twice, the glass and the light in it.

    pip install shapely
    python3 tools/crystal/outlines.py out.js      then put what it writes in lift/index.html as CR_P

An outline cannot be drawn in from its edge on the phone without tearing at the tips, so it is done here."""
import math,json,sys
OUT=sys.argv[1] if len(sys.argv)>1 else 'outl.js'
from shapely.geometry import Polygon,Point,box,LineString
from shapely.ops import unary_union
from shapely import affinity as AF
import re
FL='M13.6 1.6c.5 3.7 2.3 5.3 4 7.3 1.7 2 2.9 3.9 2.9 6.3 0 4-3.6 6.9-8.4 6.9-5 0-8.6-3-8.6-7.2 0-2.9 1.5-5.1 3.3-7.3.3 1.6.9 2.7 2 3.4C8.4 7.4 9.9 3.9 13.6 1.6z'
def flame(k=14,sc=1):
    out=[];p=(0,0)
    for cmd,arg in re.findall(r'([McCz])([^McCz]*)',FL):
        v=[float(x) for x in re.findall(r'-?(?:\d*\.\d+|\d+)',arg)]
        if cmd=='M':p=(v[0],v[1])
        elif cmd in 'cC':
            for i in range(0,len(v),6):
                q=[(v[i+j],v[i+j+1]) for j in(0,2,4)]
                if cmd=='c':q=[(p[0]+a,p[1]+b) for a,b in q]
                for j in range(1,k+1):
                    t=j/k;u=1-t;out.append(tuple(u**3*p[d]+3*u*u*t*q[0][d]+3*u*t*t*q[1][d]+t**3*q[2][d] for d in(0,1)))
                p=q[2]
    return Polygon([((x-12)*sc/10,(22.1-y)*sc/10) for x,y in out[:-1]]).buffer(0)
def rnd(p,r=.05):return p.buffer(-r).buffer(2*r).buffer(-r)
def star(n,R,r,rot=math.pi/2):return Polygon([((R if i%2==0 else r)*math.cos(rot+math.pi*i/n),(R if i%2==0 else r)*math.sin(rot+math.pi*i/n)) for i in range(2*n)])
def cap(a,b,r):return LineString([a,b]).buffer(r)
def base(p):return AF.translate(p,0,-p.bounds[1])
O={}
def put(n,p,ins=.14,core=None):
    p=max(getattr(p,'geoms',[p]),key=lambda q:q.area);c=core if core is not None else p.buffer(-ins).buffer(-.035).buffer(.035);c=max(getattr(c,'geoms',[c]),key=lambda q:q.area);O[n]=(p,c)
f=rnd(flame(),.05);f=base(f);cf=AF.scale(f,.6,.62,origin=(0,0));put('flame',f,core=AF.translate(cf,0,.13))
put('star',base(rnd(star(5,1.0,.5),.07)),.17)
put('bolt',base(rnd(Polygon([(.34,1.92),(-.72,.82),(-.1,.82),(-.34,0),(.72,1.16),(.1,1.16)]),.05)),.11)
hb=Polygon([(-.62,1.72),(.62,1.72),(.6,1.4),(.1,.9),(.6,.4),(.62,.08),(-.62,.08),(-.6,.4),(-.1,.9),(-.6,1.4)]).buffer(-.07).buffer(.16).buffer(-.06)
put('hour',hb,core=rnd(hb.buffer(-.1).intersection(Polygon([(-2,0),(2,0),(2,.34),(0,.78),(-2,.34)])),.02));put('hour2',hb,core=rnd(hb.buffer(-.1).intersection(box(-2,.99,2,1.36)),.02))
put('weight',rnd(Polygon([(-.88,0),(.88,0),(.62,1.14),(-.62,1.14)]),.13),.14)
P=[(16*math.sin(a)**3,13*math.cos(a)-5*math.cos(2*a)-2*math.cos(3*a)-math.cos(4*a)) for a in [2*math.pi*i/140 for i in range(140)]]
put('heart',base(rnd(AF.scale(Polygon(P).buffer(0),.058,.06,origin=(0,0)),.06)),.2)
put('peak',rnd(Polygon([(-1.0,0),(-.12,1.78),(.2,1.28),(.42,1.5),(1.05,0)]),.06),.16);put('peak2',rnd(Polygon([(-.46,0),(0,.86),(.46,0)]),.05),.11)
put('ray',rnd(Polygon([(-.13,0),(.13,0),(0,.42)]),.03),.045)
def soft(P,k=4):
    for _ in range(k):P=[q for a,b in zip(P,P[1:]+P[:1]) for q in((a[0]*.75+b[0]*.25,a[1]*.75+b[1]*.25),(a[0]*.25+b[0]*.75,a[1]*.25+b[1]*.75))]
    return Polygon(P)
put('lung',soft([(.12,1.0),(.16,1.5),(.42,1.74),(.7,1.42),(.92,.95),(1.06,.3),(.98,-.08),(.68,.04),(.4,.26),(.12,.36)]),.15)
_a=[math.radians(130-i*5) for i in range(57)];_r=LineString([(.64*math.cos(q),.64*math.sin(q)) for q in _a]).buffer(.17,cap_style=1);_p=(.64*math.cos(_a[0]),.64*math.sin(_a[0]));_t=(-math.sin(_a[0]),math.cos(_a[0]));_n=(math.cos(_a[0]),math.sin(_a[0]))
put('ret',base(rnd(unary_union([_r,Polygon([(_p[0]+_t[0]*.56,_p[1]+_t[1]*.56),(_p[0]+_n[0]*.42,_p[1]+_n[1]*.42),(_p[0]-_n[0]*.42,_p[1]-_n[1]*.42)])]),.04)),.085)
put('moon',base(rnd(Point(0,0).buffer(.94,48).difference(Point(.42,.24).buffer(.74,48)),.05)),.13)
put('spark',base(rnd(star(4,.34,.12),.02)),.05);put('compass',base(rnd(star(4,1.0,.32),.04)),.13);put('burst',base(rnd(star(8,1.0,.52),.04)),.17)
put('crown',rnd(Polygon([(-.8,0),(.8,0),(1.02,1.14),(.5,.64),(0,1.44),(-.5,.64),(-1.02,1.14)]),.06),.15)
# a wing, not a fan: an arm that rises to the wrist and out to the tip, and feathers hanging off it, each curved and longer the nearer the tip
def bez(a,b,c,n=26):return [tuple((1-k/n)**2*a[d]+2*(1-k/n)*(k/n)*b[d]+(k/n)**2*c[d] for d in(0,1)) for k in range(n+1)]
def blade(a,b,c,w):
    q=bez(a,b,c);L=[];R=[]
    for k,(x,y) in enumerate(q):
        u=k/(len(q)-1);p0=q[max(0,k-1)];p1=q[min(len(q)-1,k+1)];l=math.hypot(p1[0]-p0[0],p1[1]-p0[1]);nx,ny=-(p1[1]-p0[1])/l,(p1[0]-p0[0])/l
        h=w*(.62+.55*math.sin(math.pi*min(1,u*1.12))**.9)*(1 if u<.72 else math.sqrt(max(0,1-((u-.72)/.28)**2))*.85+.15*(1-u)/.28);L.append((x+nx*h,y+ny*h));R.append((x-nx*h,y-ny*h))
    return rnd(Polygon(L+R[::-1]).buffer(0),.03)
for i,(a,b,c,w) in enumerate([((.50,1.18),(.90,1.52),(1.40,1.80),.135),((.46,1.10),(.92,1.26),(1.42,1.36),.13),((.38,.98),(.82,1.02),(1.26,.96),.125),((.28,.82),(.66,.78),(1.02,.62),.115),((.18,.64),(.46,.55),(.74,.34),.105)]):put('fe%d'%i,blade(a,b,c,w),.062)
put('arm',rnd(Polygon(LineString(bez((.05,.42),(.12,1.02),(.60,1.30))).buffer(.15).exterior.coords),.04),.07)
_s=bez((.86,1.74),(.93,.62),(0,0),30);put('shield',base(rnd(Polygon([(0,1.92)]+[(.45,1.80)]+_s+[(-x,y) for x,y in _s[-2::-1]]+[(-.45,1.80)]),.07)),.19)
col=lambda h:unary_union([box(-.19,.1,.19,h-.1),box(-.29,0,.29,.17),box(-.29,h-.17,.29,h)]);put('col',rnd(col(1.5),.04),.11);put('col2',rnd(col(1.8),.04),.11)
put('sq',rnd(box(-.32,0,.32,.5),.12),.12)
for n,h in(('st1',1.72),('st2',1.16),('st3',.62)):put(n,rnd(box(-.28,0,.28,h),.08),.12)
put('rod',rnd(box(-.13,0,.13,1.5),.1),.075);put('slash',rnd(AF.rotate(box(-1.05,-.12,1.05,.12),24),.09),.07)
put('check',base(rnd(Polygon([(-.95,.78),(-.62,1.1),(-.2,.68),(.66,1.62),(1.0,1.3),(-.18,.02)]),.09)),.14)
put('page',rnd(box(-.9,0,.9,1.62),.17),.5)
put('hex',rnd(Polygon([(.62*math.cos(math.pi/3*i),.62*math.sin(math.pi/3*i)) for i in range(6)]),.08),.16)
out=[];tot=0
def enc(p,tol):
    p=p.simplify(tol);c=list(p.exterior.coords)[:-1]
    if not p.exterior.is_ccw:c=c[::-1]
    return ' '.join('%d %d'%(round(x*400),round(y*400)) for x,y in c),len(c)
for n,(p,c) in O.items():
    a,i=enc(p,.0022);b,j=enc(c,.003);out.append("%s: '%s|%s'"%(n,a,b));tot+=1;print(n,i,j,[round(v,2) for v in p.bounds])
s='{ '+',\n  '.join(out)+' }';open(OUT,'w').write(s);print(len(s))
