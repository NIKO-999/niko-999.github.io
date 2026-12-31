"""THE WIDGETS: one shot round the gold standard iPhone, never cut.   python film.py W H SPP out first last step      SCR=the screens, by screens.js
The phone, its light and its sand are the first advert's own (phone.py, shots.py); what is here is the camera and what is on the glass when."""
import sys,os,gzip,tempfile; HERE=os.path.dirname(os.path.abspath(__file__)); UP=os.path.dirname(HERE); sys.path.insert(0,UP)
from PIL import Image as PI0; TMP=tempfile.mkdtemp()+'/'; open(TMP+'phone.json','wb').write(gzip.open(UP+'/countdown/phone.json.gz').read())
PI0.open(HERE+'/../../../ios-wrapper/assets/icons/AppIcon-Ember.png').convert('RGB').resize((600,600),PI0.LANCZOS).save(TMP+'icon.png')
A_=sys.argv; sys.argv=[A_[0],'e']+A_[1:]
def sub(t,*p):
    for a,b in p: assert t.count(a)>=1,a; t=t.replace(a,b)
    return t
P_=open(UP+'/phone.py').read(); P_=P_[:P_.index("exec(open(")]
exec(sub(P_,("AD=os.getcwd()+'/'","AD=TMP"),("sys.path.insert(0,os.path.dirname(__file__));",""),("{SCR}/{clip}/{i:04d}.jpg","{SCR}/{i:04d}.jpg")))
E0=21.35
exec(sub(open(UP+'/shots.py').read(),("PI.open(f'{SCR}/sand/0070.jpg')","PI.open(f'{SCR}/mask.jpg')"),("g[:int(H_*.63)]=0; g[int(H_*.775):]=0;",""),("lambda p: math.hypot(p[0],p[1]-.35)>.36","lambda p: math.hypot(p[0],p[1]-.35)>.36 and abs(p[0])>.62"),
    ("(-.30+.10*K0,-1.02+.06*K0,.80)","(-.30+.10*K0,-1.10+.06*K0,1.06)"),("zip((.02,-.40,0),tuple(IC))","zip((.0,-.43,0),tuple(IC))"),("on=ss(0,.45,t); lit=","on=1; lit="),
    ("screen('sandx',min(125,int(18+t*30)),1.45*on*lit,60,-1.0+1.5*ss(-.2,1.1,t),.5,.03)","screen('',min(767,F_),1.45*on*lit)")))
from scipy.interpolate import PchipInterpolator
# close in the dark, out, and then a push in on each, on request ("zoom in effect")
#    t      camera              looks at          roll  sharp at          stop
KEY=[(-.6,(-.475,.62,.36),(-.345,.745,0),-12,(-.343,.75,0),2.2),(0,(-.47,.61,.39),(-.342,.742,0),-11,(-.343,.75,0),2.2),(2.5,(-.43,.41,.92),(-.225,.655,0),-6,(-.24,.69,0),3.0),(3.7,(-.34,.34,1.10),(-.15,.63,0),-4,(-.2,.68,0),3.0),
     (4.6,(.02,.16,1.62),(.12,.58,0),1,(.2,.67,0),3.0),(6.9,(.13,.43,.88),(.214,.650,0),3,(.23,.67,0),3.0),
     (8.1,(.34,-.26,1.82),(.04,.16,0),6,(.05,.17,0),3.2),(10.4,(.10,-.07,1.14),(.0,.155,0),3,(.05,.17,0),3.2),
     (11.4,(-.30,-.80,1.55),(-.17,-.33,0),0,(-.23,-.34,0),3.0),(12.9,(-.09,-.62,.86),(-.226,-.365,0),2,(-.23,-.40,0),3.0),(13.4,(-.07,-.62,.86),(-.220,-.37,0),2,(-.23,-.40,0),3.0),
     (15.0,(.62,-.72,2.35),(.0,-.16,0),7,(0,-.3,0),3.2),(17.6,(.17,-1.03,1.13),(0,-.45,0),4,(0,-.44,0),3.2),(18.4,(.12,-1.03,1.09),(0,-.45,0),3,(0,-.44,0),3.2),(20.2,(-.17,-1.07,1.04),(0,-.44,0),-4,(0,-.44,0),3.2),(E0-.4,(-.30,-1.10,1.06),(0,-.43,0),-7,(.02,-.445,0),None),(E0+.4,(-.30,-1.10,1.06),(0,-.43,0),-7,(.02,-.445,0),None)]
SE=(1.35)*(1+2.2); T_K=[k[0] for k in KEY]; V_K=np.array([[*k[1],*k[2],k[3],*k[4],k[5] or SE] for k in KEY]); CAM=PchipInterpolator(T_K,V_K); RED=lin('#ff1420')
e0(); dust(70,5,((-1.4,1.4),(-1.4,1.3),(-.5,1.1)),(.003,.010),lambda p: abs(p[0])>.66)
D.pop(22)[0].hide_render=True   # this one goes a hand's breadth from the lens at 14.5 s, a great soft ball over the phone
# THE METAL HAS TO SEE A LAMP or the phone has no edge, and the glass must not: so these two stand behind it
rl=area('rl',(-2.3,1.3,-.9),(-.4,.2,0),.5,3.2,0,WM); rr=area('rr',(2.3,-.9,-1.0),(.4,-.2,0),.5,3.2,0,E)
for q in (rl,rr): q.visible_camera=False
def rims(t): w=ss(.9,3.2,t)*(1-ss(E0+2.2,E0+4,t)); rl.data.energy=240*w; rr.data.energy=320*w
def front(t,f):
    s.frame_set(1); v=CAM(t); look(tuple(v[0:3]),tuple(v[3:6]),float(v[6]),tuple(v[7:10]),float(v[10]),46); drift(t-E0); w=ss(0,.75,t); screen('',f,1.45*w)
    strip.location=(-1.9,1.7,2.9); aim(strip,(0,.3,1.6)); strip.data.energy=5; fill.data.energy=0
    r=ss(18.1,18.3,t)*(1-ss(21.0,21.5,t)); emb.location=(1.5,float(v[1])-.3,1.0); aim(emb,(0,.3,1.7)); emb.data.color=[a+(b-a)*r for a,b in zip(E,RED)]; emb.data.energy=18*w*(1+2.2*math.exp(-max(0,t-13)*3)*(t>=13)+2.0*r*math.exp(-max(0,t-18.2)*1.2))
    ex['o'].hide_render=True
for f in range(F0,F1,ST):
    p=f'{OUT}/{f:04d}.exr'
    if os.path.exists(p): continue
    a=time.time(); t=f/30; F_=f; s.cycles.samples=SPP if t<29.2 else 4
    rims(t)
    if t<E0-.4: front(t,f)
    else: ex['o'].hide_render=t<E0+1.6; emb.data.color=E; e1(t-E0,f)
    s.cycles.seed=f; s.render.filepath=p; bpy.ops.render.render(write_still=True); print('DONE',f,round(time.time()-a,1),flush=True)
