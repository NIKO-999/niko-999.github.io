"""THE SOUND OF THE WIDGETS FILM, MADE BY WHAT IS ON THE SCREEN. "The sound should go with the video ... if an animation's happening, the sound should be reacting to that. It shouldn't just sound like a sound on top."
Every sound here is one thing seen, at the moment it is seen, by the same sums that draw it (screens.html, film.py, cut.py): change one there and change it here. The music is only the air round it: it opens as the camera comes in, and stops when the workout does.   python music.py out.wav"""
import sys,os,re,json,math; HERE=os.path.dirname(os.path.abspath(__file__)); os.environ['SECS']='36.9'; sys.path.insert(0,os.path.join(HERE,'..','sound')); from kit import *
from scipy.interpolate import PchipInterpolator
END,BIG,E0,LIFT=36.3,28.7,21.35,23.2; at=lambda a:np.clip(t-a,0,None); on=lambda a:(t>=a).astype(float); ez=lambda u:1-(1-np.clip(u,0,1))**3; bump=lambda c,w:np.exp(-((t-c)/w)**2); ns=lambda lo,hi:flt(noise(N),'band',(lo,hi)); LF=lambda x:np.gradient(x)*SR
# ---- the camera: how fast it goes, and how near it is
F=open(HERE+'/film.py').read(); SE=1.35*3.2; E_=dict(E0=E0,SE=SE); KEY=eval(F[F.index('KEY=[')+4:F.index(']\nSE=')+1],E_); CAM=PchipInterpolator([k[0] for k in KEY],np.array([[*k[1],*k[2]] for k in KEY],float))
tc=np.arange(0,E0-.4,.02); P=CAM(tc); sp=np.linalg.norm(np.gradient(P[:,:3],.02,axis=0),axis=1); ds=np.linalg.norm(P[:,:3]-P[:,3:],axis=1); push=-np.gradient(ds,.02); side=np.gradient(P[:,0],.02)
q=lambda v,r=0.:np.interp(t,tc,v,right=r); near=np.interp(t,[*tc,22.6,24.2,27.9],[*(1/ds),.95,.35,.35]); near=np.clip((near-.45)/.75,0,1)
spd=q(sp)**1.35; w=np.stack([sweep(noise(N),160+900*np.clip(spd,0,2.2)+500*np.clip(q(push),0,2)) for _ in (0,1)]); pan=np.clip(.5+.30*q(side),.15,.85); add(np.stack([w[0]*np.sqrt(1-pan),w[1]*np.sqrt(pan)])*spd*.27,1,.45)      # the air it goes through
# ---- the air of the place: D, very low, and dark strings that open as the camera comes in. It is let go of when the workout is cut short
alive=1-ss(18.14,18.20,t); back=ss(21.1,22.6,t); br=.35+.65*near
for m,l,b in ((26,.75,5),(38,.46,8),(45,.20,14)): x=pad(m,-1.2,18.6,l,m,1.6,.4,b,.0018); add(x*alive*br*.62,1,.18)
def strings(ms,a,b,l,open_=1.,rise=1.3,fall=1.1):
    x=sum(pad(m,a,b,l*(1-.07*i),m+int(a*10),rise,fall,6) for i,m in enumerate(ms)); o=330*np.exp(np.log(11)*np.clip(near*open_,0,1)); return np.stack([sweep(c,o) for c in x])*(.30+.90*near)
for ms,a,b in (((50,57,65),.4,3.9),((50,57,65),4.1,7.3),((46,53,62,65),7.6,10.7),((45,52,57,64),10.9,13.3),((50,57,65),14.2,17.9)): add(strings(ms,a,b,.17)*alive,1.0,.8)
# ---- 1. THE FLAME: a strike, it catches, and it burns by the same flicker that moves it. Then the 3 rolls to 4
def crack(den,lo,hi): d=np.clip(den/SR,0,.4); return flt((R.random(N)<d)*R.normal(size=N)*R.exponential(1,N),'band',(lo,hi))
fk=1+.6*np.sin(t*9)*.5+.4*np.sin(t*14.3+1)*.5; lit=ss(.88,1.15,t)*(1-ss(3.7,4.25,t)); burn=.55+.45*near
add(crack(900*bump(.86,.05)+260*lit*fk.clip(.2,2),1400,7500)*.42*(bump(.86,.10)*1.6+lit*burn),1,.35,0,.40)
wh=np.stack([sweep(noise(N),140+1500*bump(1.06,.17)+260*lit) for _ in (0,1)]); add(wh*(1.25*np.exp(-((t-1.05)/np.where(t<1.05,.10,.34))**2)+.34*lit*burn*fk.clip(.1,2)),1,.35,.15)
b=boom(1.02,.55,85,44,3.2,.6); add(b,.9,0,.5)
def glass(a,m,l,p=.5,d=1.5):
    n=at(a); f=hz(m); return st((np.sin(2*np.pi*f*n)*np.exp(-n*d)+.38*np.sin(2*np.pi*f*2.003*n)*np.exp(-n*d*1.8)+.16*np.sin(2*np.pi*f*4.12*n)*np.exp(-n*d*4)+.05*np.sin(2*np.pi*f*6.8*n)*np.exp(-n*14))*on(a)*(1-np.exp(-n*160))*l*1.75,p)
def tick(a,l,f=1900,p=.5,body=1.):
    n=at(a); return st((np.sin(2*np.pi*f*n)*np.exp(-n*190)+.6*np.sin(2*np.pi*f*1.71*n)*np.exp(-n*260)+body*.9*np.sin(2*np.pi*f*.31*n)*np.exp(-n*85))*on(a)*(1-np.exp(-n*5000))*l*1.6,p)
for k in range(1,9): u=k/9; add(tick(1.25+.8*(1-(1-u)**(1/3)),.10+.05*u,1500+90*k,.46),1,.25)          # the wheel it rolls on: quick, then slowing, as it does
add(tick(1.92,.30,900,.48),1,.35); add(glass(1.94,74,.17,.48),1,1.5); add(glass(1.94,62,.12,.48,1.1),1,1.0)
# ---- 2. THE RING: a line of light drawn round, and a note for each workout it passes. D, F, A. The fourth is not done, and is not played: it comes at Finished
def trace(a,ln,full,lo,hi,l,p=.5):
    """a point of light being drawn: as loud as it is fast, as high as it is far"""
    e=ez((t-a)/ln); v=np.clip(np.gradient(e)*SR*ln/3,0,1)**.8; f=lo*(hi/lo)**(e*full); ph=2*np.pi*np.cumsum(f)/SR; y=(np.sin(ph)+.5*np.sin(2.01*ph)+.25*np.sin(3.02*ph))*(1+.35*np.sin(2*np.pi*23*t)); l*=1.9; return st(y*v*l+flt(noise(N),'band',(2500,9000))*v*l*.35,p)
ang=np.clip(.5+.33*np.sin(2*np.pi*.75*ez((t-4.35)/1.3)),.1,.9); add(trace(4.35,1.3,.75,293.7,1174,.075,ang),1,.9)
for x,m,l in ((1/3,74,.15),(2/3,77,.17),(.985,81,.21)): add(glass(4.35+1.3*(1-(1-x)**(1/3)),m,l,.5+.33*math.sin(2*math.pi*.75*x)),1,1.6)
hum=ss(5.2,5.8,t)*(1-ss(7.2,7.7,t)); add((np.sin(2*np.pi*440*t)+.4*np.sin(2*np.pi*880*t))*hum*(.72+.28*np.sin(t*4.2))**3*.045*(.5+near),1,1.2)     # its head, glowing
# ---- 3. FRIENDS: four lines at once, each as high as its week is full; and Ella, live, a pulse going out from her every second and a half
for i,(full,m) in enumerate(((.95,77),(.8,74),(.66,70),(.42,65))): a=7.7+i*.13; pp=(.30,.44,.58,.70)[i]; add(trace(a,1.3,full,220,hz(m),.045,pp),1,.8); add(glass(a+.95,m,.085,pp),1,1.3)
for k in range(2):
    a=8.4+1.5*k; n=at(a); l=(.40,.34)[k]; y=(np.sin(2*np.pi*(hz(86)*n+18*(1-np.exp(-n*7))/7))*np.exp(-n*4.2)+.6*np.sin(2*np.pi*hz(74)*n)*np.exp(-n*3.2))*on(a)*(1-np.exp(-n*90)); add(y*l,1,1.4,0,.36); add(boom(a,.20,80,50,7,.4),.9,0,.2)
    for j in (1,2,3): z=np.roll(y,int(j*.25*SR)); z[:int((a+j*.25)*SR)]=0; add(z*l*.42**j,1,1.2,0,(.70,.30,.62)[j-1])          # going out from her
# ---- 4. START: it winds up under the thumb, goes down, comes up, and the light goes across the glass
wind=ss(11.4,12.85,t)*(1-ss(12.86,12.93,t)); add(np.stack([sweep(noise(N),200*np.exp(np.log(18)*ss(11.4,12.9,t))) for _ in (0,1)])*wind**2*.22,1,.3); x=pad(57,11.2,12.80,.10,9,1.3,.1,7)+pad(61,11.6,12.80,.08,10,1.2,.1,7)+pad(64,12.0,12.80,.08,11,.8,.1,7); add(x*wind,1.6,1.0)
add(tick(12.93,.62,1150,.42,1.6),1,.30); add(boom(12.93,.30,140,62,16,.8),1,0,.05); add(tick(13.10,.30,2300,.42,.5),1,.30)
n=at(13.0); blaze=on(13.0)*np.exp(-n*2.7)*(1-np.exp(-n*40)); add(boom(13.0,.72,120,36.7,1.7,1.),.9,0,.8); add(np.stack([sweep(noise(N),300+6500*ez((t-13)/.8)*np.exp(-n*1.6)) for _ in (0,1)])*blaze*.42,1,.6)
for m,l in ((50,.30),(57,.24),(62,.22),(69,.16),(74,.10)): add(pad(m,12.99,13.35,l,m+3,.05,1.1,8),1.5,1.4)
# ---- 5. LOCKED, AND RESTING: the click of the side button, and then the seconds, on the second, as they change
add(tick(13.80,.42,2600,.62,1.2),1,.35); add(tick(13.865,.26,1500,.62,1.5),1,.35)
for k in range(4): a=14.65+k; l=.24+.06*k; add(tick(a,l,(1750,1480)[k%2],.44+.05*(k%2)),1,.55); add(boom(a,.20+.05*k,78,46,6.5,.6),.9,0,.35)
sway=np.clip(.5-.30*np.cos((t-14)*1.05),.1,.9); g=ss(14.4,15.6,t)*alive; add((np.sin(2*np.pi*hz(62)*t)+.5*np.sin(2*np.pi*hz(69)*t+1))*g*.030,1,1.3,0,sway)                                   # the light that drifts across the card
# ---- 6. CUT SHORT: everything that was going stops, and runs down
b=boom(18.18,1.15,150,34.6,1.5,1.3); add(b,.72,0,.75); n=at(18.16); f=hz(50)*2**(-1.9*ss(0,.75,n)); ph=2*np.pi*np.cumsum(f*on(18.16))/SR; add(np.tanh(1.4*sum(np.sin(h*ph)/h for h in (1,2,3,4,5,6)))*on(18.16)*(1-ss(.35,.95,n))*(1-np.exp(-n*200))*.20,1,.5)
red=np.exp(-n*2.0)*on(18.16)*(1-np.exp(-n*60))
for m,p in ((44,.35),(45,.65),(51,.5)): add(sum(np.sin(2*np.pi*h*hz(m)*t+m)*h**-1.2 for h in range(1,8))*red*.10,1,.6,0,p)
add(ns(90,420)*.030*ss(18.6,19.6,t)*(1-ss(20.9,21.5,t)),1,.3); add(crack(1500*np.exp(-n*1.3)*on(18.2)+60*ss(18.4,19,t)*(1-ss(20.8,21.3,t)),2200,8500)*.30,1,.5,0,np.clip(.35+.18*(t-18.2),.3,.85))   # the logo, blowing away
add(glass(19.13,65,.10,.45,1.0),1,1.6); add(glass(19.9,63,.08,.55,.9),1,1.8)
# ---- 7. FINISHED: the fourth note, the one the ring was waiting for
add(glass(21.36,86,.24,.5,1.1),1,2.0); add(glass(21.36,74,.20,.5,.9),1,1.4); add(boom(21.34,.42,90,36.7,2.2,.7),.9,0,.6)
for m,l in ((38,.30),(50,.24),(57,.20),(62,.17),(66,.14),(69,.11)): add(pad(m,21.1,25.6,l,m+5,.7,2.4,6),1.25,1.1)
# ---- 8. THE SAND: as much of it as the picture has moving, frame by frame, from left to right as it leaves the glass
M=np.array(json.load(open(HERE+'/motion.json'))); mv=np.interp(t,(np.arange(len(M))+1)/30,np.convolve(M,np.ones(3)/3,'same'))/13; mv=np.clip(mv,0,1)*ss(LIFT-.05,LIFT+.25,t)*(1-ss(28.30,28.42,t)); side_=np.clip(.22+.5*ss(LIFT,LIFT+1.1,t)-.22*ss(24.6,26.4,t),.1,.9)
for lo,hi,l,o in ((2100,9800,.24,-.12),(900,4200,.21,.12)):
    d=np.clip((60+8200*mv**1.15)*ss(LIFT-.05,LIFT+.2,t)*(t<28.42)/SR,0,.5); add(flt((R.random(N)<d)*R.normal(size=N)*R.exponential(1,N),'band',(lo,hi))*l*(.45+mv),1,.6,0,np.clip(side_+o,.05,.95))
wd=np.stack([sweep(noise(N),220*np.exp(np.log(20)*np.clip(.25*ss(23.2,26,t)+.55*mv+.25*ss(26.5,28.3,t),0,1))) for _ in (0,1)]); add(np.stack([flt(c,'high',130) for c in wd])*(.09*ss(23.2,24.5,t)+.62*mv**1.2+.40*ss(25.6,28.2,t)**1.6)*(1-ss(28.24,28.40,t)),1,.35)
rise=ss(24.4,28.2,t)*(1-ss(28.24,28.40,t))
for m,a in ((38,24.2),(45,24.4),(50,24.8),(57,25.6),(61,26.4),(64,27.0),(69,27.5)): add(np.stack([sweep(c,400*np.exp(np.log(14)*rise)) for c in pad(m,a,28.15,.17,m+70,1.4,.2,6)])*(.7+2.6*rise),1.35,.8)
# ---- 9. THE ICON: it lands, a light is wiped across it, and the name slides out from behind
add(boom(BIG,1.55,132,36.7,.95,1.25),.95,0,.95); add(np.sin(2*np.pi*36.7*t)*np.exp(-at(BIG)*.75)*on(BIG)*.40)
for m,l,d in ((38,.42,0),(45,.30,0),(50,.27,.02),(54,.20,.05),(57,.20,.09),(64,.125,.16),(69,.085,.3),(74,.05,.55)): x=pad(m,BIG-.03+d,END-4,l,m+31,.30+d*2.2,3.4,7,.0045); add(x,2.7,2.5)
u=np.clip((t-BIG-.02)/.55,0,1); add(np.stack([sweep(noise(N),900+9000*u) for _ in (0,1)])*np.sin(np.pi*u)*.16,1,.8,0); [add(glass(BIG+.06+.065*i,m,.07,.35+.07*i,2.2),1,1.6) for i,m in enumerate((74,78,81,86,90))]
g=np.clip((t-BIG-1.75)/1.55,0,1); g=g*g*g*(g*(g*6-15)+10); v=np.gradient(g)*SR; add(np.stack([sweep(noise(N),260+1100*v/1.3) for _ in (0,1)])*v*.075,1,.6); add(trace(BIG+1.9,1.5,1,293.7,587.3,.018,np.clip(.45+.3*g,0,1)),1,1.6); add(glass(BIG+3.0,81,.09,.66),1,2.0)
# ---- THE WORDS: a breath as each line comes up, and the second one, the reason, a note
for i,(a,m) in enumerate(((1.75,69),(5.05,0),(8.85,0),(11.65,69),(15.55,69),(18.75,0),(21.75,81))):
    for d,l in ((0,.026),(.38,.034)): add(ns(700,4200)*np.exp(-((t-a-d-.22)/.20)**2)*l,1,.7)
    if m: add(glass(a+.60,m,.045,.5,1.6),1,1.8)
add(ns(700,4200)*bump(BIG+3.75,.28)*.035,1,.7); add(glass(BIG+3.75,86,.06,.45),1,2.2); add(glass(BIG+4.35,78,.05,.55),1,2.2)
master(sys.argv[1],END,BIG)
