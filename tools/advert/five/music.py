"""THE SOUND OF THE FIVE, MADE BY WHAT IS ON THE SCREEN. "The sound should go with the video ... if an animation's happening, the sound should be reacting to that. It shouldn't just sound like a sound on top."
Every sound is one thing seen, at the moment it is seen: times.py is the drawing's own clock, and the camera's path is read out of draw.py. Under it is only a low D and strings that open as the camera comes near. No instruments, nothing recorded: it is the first film's own voices, drum, sand and glass (../sound/kit.py).   python music.py out.wav"""
import sys,os,math; HERE=os.path.dirname(os.path.abspath(__file__)); os.environ['SECS']='44.8'; sys.path[:0]=[HERE,os.path.join(HERE,'..','sound')]; import times as M; END=M.T; from kit import *
from times import SWAP,RAIN,WAKE1,TICK,LIFT1,SAY0,SAY1,POUR,ROW0,ROWS,LIFT2,RING,WAKE3,LIFT3,WAKE4,TAP1,TAP2,LIFT4,WAKE5,TURN,LIFT5,STEP0,STEP1,LIFT6,RINGS,LTAP,JOIN,N3,N2,N1,LIFT8,BIG,NAME,LOOP,WORDS
from scipy.interpolate import Akima1DInterpolator as Aki
at=lambda a:np.clip(t-a,0,None); on=lambda a:(t>=a).astype(float); ez=lambda u:1-(1-np.clip(u,0,1))**3; bump=lambda c,w:np.exp(-((t-c)/w)**2); ns=lambda lo,hi:flt(noise(N),'band',(lo,hi)); io=lambda a,b,c,d:ss(a,b,t)*(1-ss(c,d,t))
# ---- the camera: how near it is, and how fast it goes
F=open(HERE+'/draw.py').read(); CK=eval(F[F.index('CK=[')+3:F.index('\nKT=')]); KT=[k[0] for k in CK]; tc=np.arange(2.5,38.4,.02); CA=Aki(KT,np.array([k[1] for k in CK]),method='makima')(tc); CA=np.column_stack([CA,np.zeros(len(CA))]); D_=np.exp(Aki(KT,np.log([k[2] for k in CK]),method='makima')(tc)); EL,AZ=np.radians(Aki(KT,np.array([k[3:] for k in CK],float),method='makima')(tc)).T
P=CA+np.stack([D_*np.sin(AZ)*np.cos(EL),-D_*np.cos(AZ)*np.cos(EL),D_*np.sin(EL)],1); sp=np.linalg.norm(np.gradient(P,.02,axis=0),axis=1); side=np.gradient(P[:,0],.02); q=lambda v,l=0.,r=0.:np.interp(t,tc,v,left=l,right=r); near=np.clip((q(1/D_,1.4,.7)-.45)/1.5,0,1)
def air(e,lo,hi,l,pan=.5,s=.4): w=np.stack([sweep(noise(N),lo*np.exp(np.log(hi/lo)*np.clip(e,0,1))) for _ in (0,1)]); pan=np.asarray(pan)*np.ones(N); add(np.stack([w[0]*np.sqrt(1-pan),w[1]*np.sqrt(pan)])*1.41*np.clip(e,0,None)*l,1,s)
air(np.clip(q(sp)/2.4,0,1)**1.3,170,1500,.26,np.clip(.5+.25*q(side),.15,.85))
def crack(den,lo,hi): d=np.clip(den/SR,0,.45); return flt((R.random(N)<d)*R.normal(size=N)*R.exponential(1,N),'band',(lo,hi))
def grains(e,l,pan=.5,den=6500): e=np.clip(e,0,1); add(crack(60*(e>.01)+den*e**1.2,2100,9800)*l*(.35+e)*(e>.01),1,.55,0,np.clip(np.asarray(pan)-.12,.05,.95)); add(crack(40*(e>.01)+den*.6*e**1.2,900,4200)*l*.9*(.35+e)*(e>.01),1,.55,0,np.clip(np.asarray(pan)+.12,.05,.95))
def glass(a,m,l,p=.5,d=1.5):
    n=at(a); f=note(m); return st((np.sin(2*np.pi*f*n)*np.exp(-n*d)+.38*np.sin(2*np.pi*f*2.003*n)*np.exp(-n*d*1.8)+.16*np.sin(2*np.pi*f*4.12*n)*np.exp(-n*d*4)+.05*np.sin(2*np.pi*f*6.8*n)*np.exp(-n*14))*on(a)*(1-np.exp(-n*160))*l*1.75,p)
def tap(a,l,f=1500,p=.5,body=1.4):
    n=at(a); return st((np.sin(2*np.pi*f*n)*np.exp(-n*190)+.6*np.sin(2*np.pi*f*1.71*n)*np.exp(-n*260)+body*.9*np.sin(2*np.pi*f*.31*n)*np.exp(-n*85))*on(a)*(1-np.exp(-n*5000))*l*1.6,p)
def trace(a,ln,full,lo,hi,l,p=.5,e=None):
    """a point of light being drawn: as loud as it is fast, as high as it is far"""
    e=np.clip((t-a)/ln,0,1) if e is None else e; v=np.clip(np.gradient(e)*SR*ln,0,1.6)**.8*io(a,a+.05,a+ln*.93,a+ln*1.05); f=lo*(hi/lo)**(e*full); ph=2*np.pi*np.cumsum(f)/SR; y=(np.sin(ph)+.5*np.sin(2.01*ph)+.25*np.sin(3.02*ph))*(1+.35*np.sin(2*np.pi*23*t)); l*=1.9; return st(y*v*l+flt(noise(N),'band',(2500,9000))*v*l*.35,p)
def ripple(a,m,l,p=.5):
    """the ring that goes out from where it was pressed"""
    n=at(a); y=(np.sin(2*np.pi*(note(m)*n+18*(1-np.exp(-n*7))/7))*np.exp(-n*4.2)+.6*np.sin(2*np.pi*note(m-12)*n)*np.exp(-n*3.2))*on(a)*(1-np.exp(-n*90)); add(y*l,1,1.4,0,p)
# ---- the place it happens in: a low D that is there from the black on, and strings that say where we are. They get out of the way of the black before the icon
hush=(1-.96*ss(LIFT8+.15,BIG-.42,t))*(1-ss(BIG-.42,BIG-.30,t))*(t<BIG); grow=.55+.45*ss(9,24,t)+.55*ss(25.5,36.5,t)
for m,l,b in ((26,.80,5),(38,.50,8),(45,.22,14)): add(pad(m,2.2,BIG-1.2,l,m,1.8,.8,b,.0018)*(.42+.58*near)*hush*(.62+.25*grow),1,.18)
def strings(ms,a,b,l=.17,rise=1.1,fall=.9):
    x=sum(pad(m,a,b,l*(1-.07*i),m+int(a*10),rise,fall,6) for i,m in enumerate(ms)); o=300*np.exp(np.log(10)*np.clip(.15+.55*near+.25*(grow-.55),0,1)); add(np.stack([sweep(c,o) for c in x])*(.35+.65*near)*grow*hush,1.05,.85)
strings((50,57),3.0,TICK-.1,.15,1.6,.3); strings((50,57,62,66),TICK,9.2,.20,.10,1.0); strings((43,50,59,62,66),9.7,POUR,.16); strings((43,50,59,62,69),POUR+.3,16.0,.17); strings((47,54,62,66),16.6,19.0,.16); strings((46,53,62,65),19.8,TURN-.1,.17); strings((45,52,57,64),TURN,25.1,.18,.4,.8); strings((43,50,59,62),25.8,STEP1-.2,.16,.8,.4); strings((42,50,57,62,66),STEP1-.05,29.9,.20,.12,.9); strings((43,50,59,62,66),30.5,32.8,.17); strings((45,52,57,61,64),LTAP,JOIN+.4,.17,.6,.6); strings((45,57,61,64,69),JOIN+.5,LIFT8+.1,.17,.8,.5)
# a pulse under it, from the steps on: it is the film getting quicker
b_=.62; k=0; a=STEP0
while a<JOIN-.1: add(boom(a,.13+.010*k,74,44,7.5,.55)*hush,.9,0,.3); a+=b_; k+=1
# ---- 0. a light going behind glass: a tone as bright as it is, from right to left; then the grains fall
lum=lambda u:(np.exp(-((u-1.0)/.55)**2)*.75+.25)*(1-ss(1.85,2.58,u))*ss(-.5,.0,u+.3)
for off in (0,END): u=t-off; e=lum(u)*(u>-.55)*(u<2.7); p=np.clip(.80-.24*(u+.5),.1,.9); [add(np.sin(2*np.pi*note(m)*t+j)*e**1.4*l*(1+.25*np.sin(2*np.pi*(.7+.3*j)*t)),1,1.5,0,np.clip(p+.1*(j-1),.05,.95)) for j,(m,l) in enumerate(((62,.055),(69,.040),(74,.030),(81,.016)))]; add(ns(3000,9500)*e**2*.018,1,.8,0,p)
add(glass(.95,86,.05,.52,1.2),1,2.0); add(glass(1.12,81,.05,.42,1.2),1,2.0); add(pad(38,-.6,2.1,.34,5,.3,.6,6),1,.3); grains(io(1.7,2.35,2.5,2.62)*.55,.20,.45)
# ---- 1. TRAINING. It rains down, lies as figures, and the glass comes on; the tick, and the colour
grains(io(RAIN+.35,RAIN+.95,WAKE1-.45,WAKE1+.25)*.85,.24,np.clip(.35+.12*(t-3),.2,.7)); air(bump(3.15,.42),300,3200,.20,.4); add(glass(WAKE1+.25,69,.05,.4,1.2),1,1.8)
add(tap(TICK,.66,1250,.62,1.7),1,.35); add(boom(TICK,.95,130,36.7,1.7,1.15),.95,0,.85); ripple(TICK,86,.30,.62); air(ez((t-TICK)/.7)*np.exp(-at(TICK)*2.2)*on(TICK),400,7000,.42,.5,.6)
for m,l,d in ((38,.34,0),(50,.24,0),(57,.20,.03),(62,.18,.05),(66,.15,.08),(69,.10,.12)): add(pad(m,TICK-.02+d,TICK+.7,l,m+3,.06+d,1.6,7),1.7,1.5)
for j in range(26): a=TICK+.10+1.5*(j/26)**1.4; add(tap(a,.085*np.exp(-j*.07),(3100,2600,3700,2900)[j%4],.18+.25*((j*7)%10)/10,.2),1,.7)       # the paper that is thrown up, on the left
add(glass(TICK+.05,81,.15,.60),1,1.7); add(glass(TICK+.15,86,.11,.35),1,1.9)
# ---- 2. SPLITS. Lifted; a small weight for every letter that lands; poured into seven days, and each of them is a note
air(bump(LIFT1+.55,.40),260,3400,.34,.5); grains(np.maximum(bump(LIFT1+.5,.42)*.9,io(SAY0-.4,SAY0+.2,SAY1-.2,SAY1+.2)*.55),.22,.5)
for j in range(36):
    a=SAY0+(SAY1-SAY0)*(j/35)**.92; big=j in (0,5,10,14,16,21,23,28,31); add(boom(a,.30 if big else .13,100 if big else 128,48 if big else 62,5.5 if big else 9,1.),.9,0,.35 if big else .12); add(tap(a,.10,1900+120*(j%5),.30+.4*((j*3)%12)/12,.8),1,.5); add(glass(a,(62,66,69,71,74,69,66,71,74,78)[j%10],.020,.3+.4*((j*7)%10)/10,5),1,1.6)
air(bump(POUR+.55,.45),300,4600,.40,np.clip(.35+.25*(t-POUR),.2,.8)); grains(io(POUR,POUR+.35,ROW0+6*ROWS+.2,ROW0+6*ROWS+.8),.26,np.clip(.65-.15*(t-POUR),.3,.7))
for d in range(7): a=ROW0+d*ROWS+.30; add(boom(a,.34+.03*d,92+6*d,(36.7,41.2,43.7,49,55,61.7,73.4)[d],3.2,1.),.9,0,.55); add(glass(a+.02,(62,66,69,71,74,78,81)[d],.095,.28+.44*d/6,2.4),1,1.5)
add(glass(WORDS[1][1]+.65,86,.045,.55,1.4),1,2.0)
# ---- 3. THE CYCLE. A ring is drawn round, and a note goes round with it; what she feels; and the weight comes down
air(bump(LIFT2+.45,.38),240,3000,.32,.5); grains(bump(LIFT2+.45,.42),.24,.5); ang=.5+.36*np.sin(2*np.pi*np.clip((t-RING)/.72,0,1)); add(trace(RING,.72,1,220,587.3,.080,ang),1,1.1); grains(io(RING,RING+.1,RING+.62,RING+.85)*.8,.22,ang); add(glass(RING+.74,74,.16,.5,1.1),1,1.9); add(glass(WAKE3+.25,69,.07,.45,1.),1,1.8)
air(bump(LIFT3+.42,.34),240,2600,.24,.5); grains(bump(LIFT3+.45,.40)*.7,.20,ang*0+.5)
for j in range(8): add(tap(WAKE4-.30+.055*j,.07,1500+90*(j%4),.24+.16*(j%4),1.2),1,.6)
add(tap(TAP1,.52,1100,.33,1.8),1,.4); ripple(TAP1,77,.20,.33); add(boom(TAP1,.34,92,46.2,4,.8),.9,0,.35); add(tap(TAP2,.60,980,.33,1.9),1,.4); ripple(TAP2,74,.24,.33); add(boom(TAP2,.62,96,46.2*.75,2.4,1.),.95,0,.7)
for m,l in ((46,.16),(53,.13),(56,.11)): add(pad(m,TAP2,TAP2+.5,l,m+7,.08,1.0,7),1.4,1.3)       # it hurts: a third too low
air(bump(LIFT4+.42,.36),220,2400,.26,.5); grains(bump(LIFT4+.45,.42)*.75,.20,.45); add(tap(WAKE5+.1,.10,1400,.5,1.2),1,.6)
u=np.clip((t-TURN)/.47,0,1); w=u*u*(3-2*u); pn=.12+.76*w; v=np.sin(np.pi*u)*(t>TURN)*(t<TURN+.47); add(ns(1800,9000)*v*.10,1,.8,0,pn); add(trace(TURN,.47,1,659.3,440,.050,pn,e=w),1,1.2)          # a line of light from left to right, and lower as it goes
add(glass(TURN+.20,76,.10,.45,1.4),1,1.8); add(glass(TURN+.32,73,.10,.60,1.4),1,1.8); add(glass(TURN+.50,69,.17,.5,1.0),1,1.9); add(boom(TURN+.48,.30,86,55,4,.7),.9,0,.4)
# ---- 4. PROGRESS. Six weights, six steps, each higher than the last
air(bump(LIFT5+.5,.40),240,2600,.26,.45); hd=np.clip((t-STEP0)/(STEP1-STEP0),0,1); grains(np.maximum(bump(LIFT5+.5,.45)*.6,io(STEP0-.1,STEP0+.15,STEP1-.05,STEP1+.25)*.85),.24,.22+.56*hd)
for j,(x,m) in enumerate(zip((24,87,150,212,275,316),(62,66,69,71,74,78))): a=STEP0+(STEP1-STEP0)*np.clip((x/402-.5+.44)/.86,0,1)+.03; add(boom(a,.34+.08*j,(86+7*j),(36.7,46.2,55,61.7,73.4,73.4)[j],3.0,1.),.9,0,.5+.05*j); add(glass(a,m,.11+.014*j,.22+.11*j,1.9),1,1.6); add(tap(a,.16,1500+150*j,.22+.11*j,1.3),1,.4)
add(glass(STEP1+.05,81,.20,.78,.9),1,2.1); add(glass(STEP1+.12,86,.13,.70,.9),1,2.2); add(boom(STEP1+.03,.62,112,36.7,1.9,1.),.95,0,.8); air(ez((t-STEP1)/.8)*np.exp(-at(STEP1)*2.4)*on(STEP1),500,6500,.26,.6,.6)
# ---- 5. FRIENDS. Five rings at once, each as high as its week is full; Ruby, who is training, calling; and in
air(bump(LIFT6+.5,.38),260,4200,.40,.5); grains(bump(LIFT6+.52,.45),.25,.5); an=.5+.34*np.sin(2*np.pi*np.clip((t-RINGS)/.8,0,1))
for j,(full,m) in enumerate(((.8,81),(.8,78),(.6,74),(.5,69),(.33,62))): add(trace(RINGS+.06*j,1.05,1,196,note(m),.040,np.clip(an+.05*(j-2),.1,.9)),1,.9); add(glass(RINGS+.75+.075*j,m,.075,.34+.08*j,1.7),1,1.4)
for a,l in ((31.85,.20),(32.45,.26)): ripple(a,86,l,.36); add(boom(a,.16,80,50,7,.4),.9,0,.2)
add(tap(LTAP,.56,1150,.38,1.7),1,.35); ripple(LTAP,81,.24,.38); add(boom(LTAP,.42,104,49,3.4,.9),.9,0,.4); air(bump(LTAP+.22,.18),300,2600,.20,.5)
add(tap(JOIN,.70,1100,.5,2.),1,.35); ripple(JOIN,78,.30,.5); add(boom(JOIN,.72,122,41.2,2.4,1.1),.95,0,.7); air(bump(JOIN+.5,.32),260,5200,.44,.5); grains(bump(JOIN+.5,.34),.26,.5)
# ---- three, two, one, each heavier; and then it is all pulled in, and there is nothing
for j,(a,f) in enumerate(((N3,41.2),(N2,43.7),(N1,49.0))): add(boom(a,1.0+.18*j,124+10*j,f,1.9,1.25),.95,0,.85+.1*j); add(glass(a+.01,(69,71,73)[j],.13+.03*j,.5,1.6),1,1.9); add(tap(a,.40,1000+100*j,.5,2.),1,.4); grains(bump(a-.05,.13)*.95,.30,.5); air(np.exp(-at(a)*3.4)*on(a),300,4200,.20,.5,.7)
for a in (N2-.30,N1-.28): grains(bump(a+.05,.16)*.6,.22,.5)
r_=ss(LIFT8-.3,BIG-.45,t)*(1-ss(BIG-.43,BIG-.33,t)); air(r_**1.6,240,7600,.50,.5,.35); grains(bump(LIFT8+.35,.30)*.9,.26,.5)
for m in (45,57,61,64,69): add(np.stack([sweep(c,400*np.exp(np.log(13)*r_)) for c in pad(m,LIFT8-.5,BIG-.6,.15,m+70,.8,.2,6)])*(.4+2.3*r_)*(1-ss(BIG-.43,BIG-.33,t)),1.3,.8)
# ---- THE ICON: it lands, a light is wiped across it, a light goes round its edge, and the name slides out from behind
add(boom(BIG,1.60,132,36.7,.95,1.25),.95,0,.95); add(np.sin(2*np.pi*36.7*t)*np.exp(-at(BIG)*.75)*on(BIG)*.42)
for m,l,d in ((38,.42,0),(45,.30,0),(50,.27,.02),(54,.20,.05),(57,.20,.09),(64,.125,.16),(69,.085,.3),(74,.05,.55)): add(pad(m,BIG-.03+d,END-3.4,l,m+31,.30+d*2.2,3.0,7,.0045),2.7,2.5)
u=np.clip((t-BIG-.02)/.55,0,1); add(np.stack([sweep(noise(N),900+9000*u) for _ in (0,1)])*np.sin(np.pi*u)*.16,1,.8,0); [add(glass(BIG+.06+.065*i,m,.07,.35+.07*i,2.2),1,1.6) for i,m in enumerate((74,78,81,86,90))]
u=np.clip((t-BIG-.12)/2.0,0,1); w=u*u*u*(u*(u*6-15)+10); an=.5+.34*np.sin(-2.2+6.9*w); add((np.sin(2*np.pi*note(86)*t)+.4*np.sin(2*np.pi*note(93)*t))*io(BIG+.18,BIG+.5,BIG+1.75,BIG+2.25)*.014*(1+.3*np.sin(2*np.pi*9*t)),1,1.6,0,an)
g=np.clip((t-BIG-NAME)/1.5,0,1); g=g*g*g*(g*(g*6-15)+10); v=np.gradient(g)*SR; add(np.stack([sweep(noise(N),260+1100*v/1.3) for _ in (0,1)])*v*.075,1,.6); add(glass(BIG+NAME+1.25,81,.09,.66),1,2.0); add(glass(BIG+NAME+1.45,86,.06,.56),1,2.1)
# ---- THE LINES: a breath as each comes up, and a small note for the answer
for i,(a,b,z) in enumerate(WORDS): add(ns(700,4200)*bump(a+.25,.20)*.024,1,.7); add(ns(700,4200)*bump(b+.25,.20)*.030,1,.7); add(glass(b+.35,(78,81,76,86,81)[i],.035,.5,1.6),1,1.9)
master(sys.argv[1],END,BIG)
