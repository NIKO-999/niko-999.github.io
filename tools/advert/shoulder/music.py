"""OVER HIS SHOULDER, WHAT YOU HEAR, all of it made here from nothing: the room, his breath, the metal, the phone, and one low note that builds under it to the hit. While he lifts there is nothing but this to say so.
   The times are shoulder.py's.   python music.py out.wav"""
import os,sys,math; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','food')); import tones; from tones import *; from scipy.ndimage import gaussian_filter1d
PRESS=2.9; COUNT=(3.3,4.35,5.4,6.45); LAID=9.55; HITS=((10.75,.62),(12.0,.46),(13.15,.50),(14.35,.56),(15.70,.68),(16.32,1.15)); TICK=17.3; READY=23.45; LIFT=23.9; BIG=26.7; END=31.7
mixd=np.zeros((2,N)); send=np.zeros((2,N)); far=np.zeros((2,N)); add=lambda x,d=1.,w=0.:(mixd.__iadd__(x*d),send.__iadd__(x*w)); st=lambda x,p:np.stack([x*np.sqrt(1-p),x*np.sqrt(p)]); hole=1-.95*ss(BIG-.42,BIG-.12,t)*(1-ss(BIG-.005,BIG+.03,t))
def part(a,d): i=int(a*SR); return i,np.arange(min(N-i,int(d*SR)))/SR
# ---- the gym: air in the vents, a long way off, and now and then somebody else's weight
gone=1-ss(24.1,25.7,t); hum=flt(noise(N),'band',(45,210))*.030+flt(noise(N),'band',(260,900))*.0045+.0035*np.sin(2*np.pi*50*t)+.0022*np.sin(2*np.pi*100*t+1); w_=1+.25*np.sin(2*np.pi*.13*t); add(np.stack([hum,np.roll(hum,900)])*w_*ss(-.1,1.3,t)*gone,1,.25)
def iron(at,l,f=1.,dec=1.,seed=0,pan=.5,wt=1.,d=1.):
    """a plate against a plate: a dozen notes that have nothing to do with one another, struck three times in a hurry, because it never lands flat"""
    g=np.random.default_rng(100+seed); i,n=part(at,3.2); y=np.zeros(len(n)); M=np.array([212,389,538,742,1015,1328,1790,2275,2960,3710,4680,5900])*f*(1+g.normal(size=12)*.03); L=np.array([.9,.8,1,.9,.8,.62,.5,.38,.28,.2,.13,.08]); D=np.array([5,6,6.5,7,8,9,10,12,14,17,21,26])*dec
    for k,(o,a) in enumerate(((0,1),(g.uniform(.016,.034),.55),(g.uniform(.055,.10),.34),(g.uniform(.13,.21),.17))):
        m=np.clip(n-o,0,None); on=n>=o
        for f_,l_,d_ in zip(M*(1+.006*k),L,D): y+=a*l_*np.sin(2*np.pi*f_*m+g.uniform(0,6))*np.exp(-m*d_)*on*(1-np.exp(-m*2600))
        y+=a*on*g.normal(size=len(n))*np.exp(-m*190)*1.4
    y=np.tanh(y*.45)*l; o=np.zeros(N); o[i:i+len(n)]=y; add(st(flt(o,'high',150),pan),d,wt)
for at,l,f,p,k in ((1.15,.020,.9,.82,1),(4.9,.016,1.1,.16,2),(9.95,.022,.8,.86,3),(13.75,.014,1.2,.12,4),(20.3,.024,.92,.84,5),(22.6,.018,1.08,.2,6)): iron(at,l,f,.9,k,p,2.6,.25)
# ---- his breath
def breath(a,b,l,out,eff=0.,pan=.46):
    """in: thin and high, and stopped short. out: open, lower, a push at the front of it"""
    i,n=part(a,b-a+.25); d=b-a; x=R.normal(size=len(n)); u=np.clip(n/d,0,1)
    if out: e=(1-np.exp(-n*(26+30*eff)))*np.exp(-n/d*(2.1-.5*eff))*(1-ss(.86,1.12,n/d)); F=((430,260,1.0),(980,420,.85),(1750,600,.50),(2900,900,.26),(5200,1800,.07))
    else: e=ss(0,.62,u)**1.4*(1-ss(.90,1.0,u)); F=((900,500,.40),(1650,600,.80),(2700,900,1.0),(4200,1300,.62),(6800,2200,.22))
    y=sum(k*flt(x,'band',(max(80,f-w/2),f+w/2),1) for f,w,k in F); y*=1+.22*flt(R.normal(size=len(n)),'low',19,1)*18
    if out and eff: ph=2*np.pi*np.cumsum(118-26*u)/SR; v=sum(np.sin(h*ph)/h for h in range(1,14)); y+=eff*.30*(flt(v,'band',(330,620),1)+.5*flt(v,'band',(900,1300),1))*np.exp(-n*7)*(1+.5*flt(R.normal(size=len(n)),'low',60,1)*8)      # the smallest bit of voice in it, where it is hard
    o=np.zeros(N); o[i:i+len(n)]=y*e*l; add(st(flt(o,'high',140),pan),1,.22)
for a,b,l,o,f in ((.35,1.55,.055,0,0),(1.65,2.75,.060,1,0),(5.35,6.35,.085,0,0),(6.62,7.75,.095,1,.1)): breath(a,b,l,o,f)
for k,(h,a) in enumerate(HITS): 
    if k==0: breath(h-.95,h-.30,.055,0,0,.60); continue
    far_=.62; e=.25+.16*k; breath(h-1.02,h-.34,.075+.010*k,0,0,far_); breath(h-.10,h+.40+.05*k,.115+.022*k,1,min(1,e),far_)
for a,b,l,o,f in ((16.72,17.15,.075,0,0),(17.45,18.25,.095,1,.2),(18.32,18.8,.08,0,0),(18.85,19.22,.075,1,.1),(19.25,19.78,.115,0,0),(19.82,20.58,.150,1,.25),(20.62,21.16,.105,0,0),(21.2,22.06,.130,1,.15),(22.12,22.75,.085,0,0),(22.8,23.75,.100,1,.05),(23.9,24.55,.055,0,0),(24.65,25.7,.050,1,0)): breath(a,b,l,o,f)
# ---- the set: taken, five times, and put back
for k,(h,a) in enumerate(HITS):
    iron(h,.20+.30*a,(.94,1.0,.985,1.01,.97,.86)[k],(1,1.15,1.1,1.1,1.0,.62)[k],20+k,.60,.75); b=boom(h,.20+.42*a,92,40,7 if k<5 else 3.2,.8); mixd+=b*.9; far+=b*(.35 if k<5 else .8)
    if k<5: q=np.clip(t-h,0,None); r_=sum(np.exp(-((t-h-o)/.010)**2)*g for o,g in ((.30,.5),(.36,.35),(.44,.2))); add(st(flt(noise(N)*r_,'band',(1800,6500))*.05*a,.6),1,.5)
sl=sum(np.exp(-((t-(h-.62))/.24)**2)*.6+np.exp(-((t-(h-.16))/.13)**2) for h,_ in HITS[1:5]); add(st(flt(noise(N),'band',(240,1300))*sl*.012,.6),1,.5)      # the carriage on its rails
# ---- cloth, steps and the bench
for a,w,l,p in ((.15,.30,.030,.4),(8.45,.32,.075,.5),(8.95,.22,.060,.6),(16.68,.20,.030,.7),(18.25,.22,.045,.6),(18.68,.24,.075,.5),(19.15,.30,.050,.45)): add(st(flt(noise(N),'band',(700,5200))*np.exp(-((t-a)/w)**2)*(1+.6*flt(noise(N),'low',14,1)*20)*l,p),1,.25)
for a,l,p in ((9.72,.16,.66),(10.16,.12,.72),(10.55,.09,.76),(16.56,.12,.72),(16.88,.15,.64)): q=np.clip(t-a,0,None); on=t>=a; add(st((np.sin(2*np.pi*(62+40*np.exp(-q*40))*q)*np.exp(-q*24)+flt(noise(N)*on*np.exp(-q*60),'low',900)*.7)*on*l,p),1,.45)
q=np.clip(t-LAID,0,None); on=t>=LAID; add(st((np.sin(2*np.pi*88*q)*np.exp(-q*28)*.8+flt(noise(N)*on*np.exp(-q*80),'band',(300,3800))*1.1+.4*np.sin(2*np.pi*640*q)*np.exp(-q*70))*on*.24,.5),1,.3)
# ---- the phone: the tap, each number shaking it, the tick, and the rest being over
def tap(at,l): q=np.clip(t-at,0,None); on=t>=at; add(st((np.sin(2*np.pi*165*q)*np.exp(-q*55)+.35*np.sin(2*np.pi*1500*q)*np.exp(-q*170)+.3*flt(noise(N)*on*np.exp(-q*240),'high',1500))*on*l,.5),1,.25)
def buzz(at,l,d=.10): q=t-at; e=ss(0,.008,q)*(1-ss(d,d+.05,q)); add(st(np.tanh(np.sin(2*np.pi*172*q)*1.6)*e*l+flt(noise(N),'band',(900,3000))*e*l*.05,.5),1,.15)
tap(PRESS,.30); tap(TICK,.34); buzz(TICK+.02,.050,.05); buzz(READY,.075,.16); buzz(READY+.26,.075,.16)
for k,at in enumerate(COUNT):
    big=k==3; b=boom(at,(.50,.56,.64,.95)[k],(98,102,108,120)[k],36.7,2.6 if not big else 1.7,.8); mixd+=b*.92; far+=b*.75; buzz(at,.085 if not big else .11,.10 if not big else .22)
grit=sum(np.exp(-np.clip(t-a,0,None)*3.2)*(t>=a)+.7*np.exp(-((t-a+.18)/.16)**2) for a in COUNT[:3]); add(sand(30+2600*np.clip(grit,0,1.4),.030*np.clip(grit,0,1.3),2300,9500,.45)+sand(20+1500*np.clip(grit,0,1.4),.030*np.clip(grit,0,1.3),1000,4200,.55),.9,.5)
chalk=sum(a*np.exp(-np.clip(t-h-.10,0,None)*5.5)*(t>=h+.08) for h,a in HITS); add(sand(10+900*np.clip(chalk,0,1.2),.030*np.clip(chalk,0,1.1),3200,10500,.42),.8,.35)
tk=np.zeros(N); x_=20
u=lambda x:np.clip((x-20)/3.7,0,1); el=121*u(t)**2*(3-2*u(t))+(t-TICK); s_=np.floor(el); ed=np.flatnonzero((np.diff(s_)>0)&(t[1:]>19.7)&(t[1:]<23.8)); last=-1e9
for e_ in ed:
    if e_-last<SR*.045: continue
    last=e_; n=np.arange(int(.03*SR))/SR; tk[e_:e_+len(n)]+=(np.sin(2*np.pi*2350*n)*np.exp(-n*260)+.4*np.sin(2*np.pi*980*n)*np.exp(-n*200))
add(st(tk*.020,.5),1,.5)      # the seconds of the rest, going by faster than they do
# ---- the one low note under it, and what grows out of it at the end
for m,l,b,se in ((26,.85,5,1),(38,.46,7,2)): x=pad(m,-.3,END-1.8,l,m,2.0,1.8,b,.0018); add(x*(.18+.20*ss(3.0,6.4,t)-.22*ss(8.2,9.4,t)+.12*ss(12,15.9,t)+.18*ss(TICK-.1,TICK+.5,t)+.36*ss(22.3,BIG-.5,t))*hole,1,.18)
air=np.zeros((2,N))
for m,a,b,l,up in ((45,3.2,6.5,.10,1.5),(50,4.3,6.5,.09,1.2),(57,5.4,6.6,.08,.8),(50,17.3,20.1,.11,1.0),(57,17.4,20.1,.08,1.4),(45,21.3,26.25,.14,2.0),(50,22.1,26.25,.13,1.8),(57,22.9,26.25,.12,1.6),(62,23.7,26.25,.11,1.3),(66,24.3,26.25,.09,1.2),(69,24.9,26.25,.08,1.0),(74,25.5,26.25,.06,.7)): air+=pad(m,a,b,l,m+int(a*7),up,.5,6)
op=300+700*ss(3.2,6.4,t)*(1-ss(6.5,8,t))+600*np.exp(-((t-18.1)/1.0)**2)+4600*ss(22.2,BIG-.45,t)**1.8; air=np.stack([sweep(air[0],np.clip(op,250,9000)),sweep(air[1],np.clip(op,250,9000))])*(1.4+1.7*ss(22.7,BIG-.45,t)**1.3)*hole; add(air,1.9,1.3)
fl=ss(23.9,24.6,t)*(1-ss(26,26.45,t)); add(sand(40+5200*fl,.050*fl,2000,9600,.4)+sand(30+3000*fl,.055*fl,900,4200,.6),.9,.55)
up2=ss(23.7,BIG-.45,t)*(1-ss(BIG-.42,BIG-.12,t)); f=240*np.exp(np.log(5200/240)*ss(23.7,BIG-.3,t)**1.2); add(np.stack([flt(sweep(noise(N),f),'high',160),flt(sweep(noise(N),f*.8),'high',160)])*.13*up2**2.0,1,.35)
for at,l in ((24.6,.26),(25.3,.32),(25.85,.38)): b=boom(at,l,72,41,6,.5); mixd+=b*.8; far+=b*.35
# ---- the hit
b=boom(BIG,1.6,132,36.7,.95,1.0); mixd+=b*.92; far+=b; mixd+=np.sin(2*np.pi*36.7*t)*(t>=BIG)*np.exp(-np.clip(t-BIG,0,None)*.75)*.42
for m,l,d in ((38,.42,0),(45,.30,0),(50,.27,.02),(54,.20,.05),(57,.20,.09),(64,.125,.16),(69,.085,.3),(74,.05,.55)): x=pad(m,BIG-.03+d,BIG+2.6,l,m+31,.30+d*2.2,2.9,7,.0045); add(x,2.5,2.6)
for at,m,l,pn in ((TICK+.02,74,.050,.5),(TICK+.12,81,.036,.55),(READY+.02,69,.040,.45),(READY+.28,74,.040,.55),(BIG+.02,81,.085,.4),(BIG+.10,85,.060,.6),(BIG+.24,88,.048,.35),(BIG+.5,93,.032,.55),(BIG+1.25,86,.042,.5)): add(bell(at,m,l,pn),1,2.4)
def near(y):
    """what is quiet comes closer, slowly, so his breath and the metal are heard out of a phone too; the hit stays the loudest thing by far"""
    k=int(SR*.02); n=y.shape[1]//k; e=np.sqrt(gaussian_filter1d((y[:,:n*k].reshape(2,n,k)**2).mean((0,2)),18)+1e-10); g=np.clip((-19-20*np.log10(e))*.55,0,9.5); g=np.interp(np.arange(y.shape[1])/k,np.arange(n)+.5,gaussian_filter1d(g,10)); y=y*10**(g/20); return np.where(np.abs(y)>.6,np.sign(y)*(.6+.32*np.tanh((np.abs(y)-.6)/.32)),y)
A,B_=hall(2.4,170,6500,1),hall(2.4,170,6500,2); C,D_=hall(5.6,45,2600,3,.035),hall(5.6,45,2600,4,.035)
mixd+=np.stack([wet(send[0],A),wet(send[1],B_)])*.60; mixd+=np.stack([wet(far[0],C),wet(far[1],D_)])*.90
y=np.stack([flt(c,'high',27) for c in mixd]); lv=np.sqrt(flt((y**2).mean(0),'low',3.2,1).clip(1e-9)); th=np.percentile(lv[int(BIG*SR):int((BIG+3)*SR)],55); gr=np.where(lv>th,(th/lv)**.30,1); y=y*gr; y=y/np.percentile(np.abs(y[:,:int(END*SR)]),99.96)*1.05; y=np.tanh(y)
y*=ss(0,.35,t)*(1-ss(END-1.7,END-.05,t)); y=near(y[:,:int(END*SR)]); y*=.88/np.abs(y).max(); w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y.T*32767).astype('<i2').tobytes()); w.close()
print('loudness by the half second',[round(float(20*np.log10(np.sqrt((y[:,int(i*SR):int((i+.7)*SR)]**2).mean())+1e-6)),1) for i in np.arange(0,END-.7,.7)])
