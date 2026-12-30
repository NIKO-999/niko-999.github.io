"""THE FOOD FILM'S OWN MUSIC, made from nothing. A grain falls and a glass note falls with it; it lands, and a note climbs as the ring fills, the way a glass does, and stops half way: 988 left. It is swept
   up into a warm chord as the ball asks; a small note for every word said; one tap; the climbing note goes on from where it stopped to the top. Then
   the three that come after it, each on its own chord: a bar for every day, the ball asked and answering, and the 28 landing. It winds up, holds its breath, and the biggest hit is the icon.   python music.py out.wav"""
from tones import *
LAND=2.6; RUN1=(2.75,6.1); SWEEP=6.95; BALL=8.15; WORDS=(9.90,10.16,10.32,10.60,10.78); LIST=12.25; LOG=14.5; RUN2=(15.9,18.4); DONE=18.8; M0=19.3; A0=23.55; BALL2=24.7; WORDS2=tuple(25.25+.235*i for i in range(8)); ANSWER=28.25; K0=30.45; NUM=31.9; LIFT=34.2; BIG=38.5; END=45.7; UP=BIG-.5
mixd=np.zeros((2,N)); send=np.zeros((2,N)); far=np.zeros((2,N)); add=lambda x,d=1.,w=0.:(mixd.__iadd__(x*d),send.__iadd__(x*w))
hole=1-.92*ss(BIG-.44,BIG-.11,t)*(1-ss(BIG-.005,BIG+.03,t)); st=lambda x,p:np.stack([x*np.sqrt(1-p),x*np.sqrt(p)])
# the low note under all of it, D
for m,l,b in ((26,.92,5),(38,.64,8),(45,.28,14),(50,.12,14)):
    x=pad(m,-.6,END-1.6,l,m,2.6,1.6,b,.0018); add(x*(.56+.12*ss(2.4,3.4,t)+.14*ss(15.9,18.5,t)+.24*ss(LIFT-2,UP,t))*hole,1,.19)
# strings: dark while it falls, G under the ring, warm when the ball asks (D, A, F sharp, C sharp), B minor on the list, G again as the ring runs on, and all of it opening to the icon
air=np.zeros((2,N))
for m,a,b,l,up in ((50,.3,2.5,.14,1.6),(57,1.2,2.5,.09,1.1),
                (43,2.6,7.2,.17,.9),(55,2.65,7.2,.14,1.0),(59,3.3,7.2,.11,1.4),(62,4.3,7.2,.095,1.4),(66,5.4,7.2,.07,1.2),
                (50,7.4,14.3,.17,1.0),(57,7.5,14.3,.15,1.0),(66,7.9,11.9,.115,.9),(69,8.2,11.9,.085,1.2),(73,8.8,11.8,.055,1.1),
                (47,11.8,14.5,.15,1.0),(62,11.9,14.5,.12,1.0),(66,12.1,14.5,.09,1.1),
                (43,14.6,18.6,.19,.9),(55,14.7,18.6,.16,1.0),(59,15.2,18.6,.13,1.2),(62,15.9,18.6,.115,1.2),(66,16.7,18.6,.09,1.0),(71,17.5,18.6,.065,.8),
                (47,18.7,23.5,.18,.9),(54,18.8,23.5,.13,1.0),(62,19.0,23.5,.125,1.0),(66,20.2,23.5,.10,1.1),(69,21.2,23.5,.07,1.2),
                (43,23.5,30.4,.17,1.0),(50,23.8,30.4,.15,1.0),(59,24.2,28.2,.11,1.0),(66,24.8,30.4,.085,1.2),(57,ANSWER-.4,30.4,.11,.8),(73,ANSWER-.3,30.4,.07,.7),(78,ANSWER,30.4,.05,.7),
                (40,30.4,33.9,.19,.9),(55,30.6,33.9,.15,1.0),(59,30.9,33.9,.125,1.0),(62,31.5,33.9,.11,.8),(66,31.9,33.9,.09,.7),
                (45,34.0,38.0,.20,.9),(57,34.0,38.0,.17,.9),(62,34.1,38.0,.14,1.1),(64,35.1,38.0,.12,1.2),(69,36.0,38.0,.105,1.1),(73,36.9,38.0,.085,.9),(76,37.4,38.0,.07,.6)): air+=pad(m,a,b,l,m+int(a*7),up,.55,6)
op=360+700*ss(2.6,6.1,t)*(1-.4*ss(6.9,7.3,t))+1500*ss(7.3,8.5,t)*(1-.55*ss(11.7,14.1,t))+900*ss(14.6,18.4,t)+1300*np.exp(-np.clip(t-DONE,0,None)/1.4)*(t>=DONE)+650*np.exp(-((t-21.6)/1.3)**2)+900*ss(ANSWER-.3,ANSWER+.5,t)*(1-ss(30.1,31.1,t))+1500*np.exp(-np.clip(t-NUM,0,None)/1.3)*(t>=NUM)+5600*ss(LIFT,UP,t)**1.6
air=np.stack([sweep(air[0],op),sweep(air[1],op)])*(1.0+.55*ss(2.6,5.0,t)+.35*ss(14.9,18.5,t)+2.3*ss(LIFT,UP,t)**1.4)*hole; add(air,1.95,1.35)
# the fall: a thin glass note coming down with the grain
f=note(86)*(note(74)/note(86))**(np.clip(t/LAND,0,1)**1.6); p=2*np.pi*np.cumsum(f)/SR; x=(np.sin(p)+.32*np.sin(2.004*p)+.12*np.sin(3.01*p))*ss(.1,1.3,t)*(1-ss(LAND-.02,LAND+.05,t))*(.75+.25*np.sin(2*np.pi*.9*t))*.026; add(st(x,.4+.2*np.sin(t)),1,3.2)
# the hits: it lands, the ring is whole, and the icon. The tap is small
for at,l,f0,d,w in ((LAND,1.02,104,1.6,.95),(BALL,.62,88,2.0,.75),(LOG,.46,84,2.4,.55),(DONE,.98,100,1.7,.95),(20.65,.50,86,2.2,.6),(BALL2,.52,86,2.1,.65),(NUM,.98,102,1.6,.95),(BIG,1.80,132,.95,1.0)): b=boom(at,l,f0,36.7,d,1.1); mixd+=b*.92; far+=b*w
sub=np.sin(2*np.pi*36.7*t)*(t>=BIG)*np.exp(-np.clip(t-BIG,0,None)*.75)*.42; mixd+=sub
for at,l in ((35.4,.26),(36.4,.32),(37.2,.38),(37.8,.46)): b=boom(at,l,72,41,6,.5); mixd+=b*.8; far+=b*.35
tp=np.clip(t-LOG,0,None); tap=(np.sin(2*np.pi*1180*tp)*np.exp(-tp*140)*.5+np.sin(2*np.pi*395*tp)*np.exp(-tp*62))*(t>=LOG)*.20; add(st(tap,.5),1,.6)
# the icon: warm, and open. D, A, D, F sharp, A, E
for m,l,d in ((38,.42,0),(45,.30,0),(50,.27,.02),(54,.20,.05),(57,.20,.09),(64,.125,.16),(69,.085,.3),(74,.05,.55)): x=pad(m,BIG-.03+d,BIG+3.4,l,m+31,.30+d*2.2,3.4,7,.0045); add(x,2.9,2.7)
# the ring filling: air in a glass, its note climbing with the sand, and one clear tone in the middle of it
go=lambda R:(lambda u:.35*u+.65*u*u*(3-2*u))(np.clip((t-R[0])/(R[1]-R[0]),0,1)); k=np.where(t<11,.603*go(RUN1),.603+.397*go(RUN2)); on=ss(RUN1[0]-.15,RUN1[0]+.6,t)*(1-ss(RUN1[1]+.1,SWEEP+.3,t))+ss(RUN2[0]-.45,RUN2[0]+.3,t)*(1-ss(RUN2[1]+.05,DONE+.05,t)); f=note(62)*2**(k*19/12); q=2*np.pi*np.cumsum(f)/SR
x=(np.sin(q)+.45*np.sin(2*q+1)+.16*np.sin(3.01*q))*on*(.35+.65*k)*.050; add(st(x,.5+.28*np.sin(2*np.pi*k*.83)),1,2.1)
n1=noise(N);
F=note(62)*2**(np.linspace(0,1,9)*19/12)*2; bands=np.array([flt(n1,'band',(fq*.90,fq*1.12)) for fq in F]); pos=np.clip(k*8,0,7.999); i=pos.astype(int); w=pos-i; j=np.arange(N); y=bands[i,j]*(1-w)+bands[np.minimum(i+1,8),j]*w; add(st(y*on*(.4+.6*k)*.34,.5+.28*np.sin(2*np.pi*k*.83)),1,.9)
# sand: hundreds falling, a thread of it pouring on to the glass, and all of it at the end
rain=np.exp(-((t-2.7)/.7)**2); run=ss(RUN1[0]-.25,RUN1[0]+.1,t)*(1-ss(RUN1[1]-1.1,RUN1[1]+.1,t))+ss(RUN2[0]-.6,RUN2[0]-.2,t)*(1-ss(RUN2[1]-.7,RUN2[1]+.1,t)); sweep_=np.exp(-((t-7.75)/.48)**2); up=ss(LIFT-.2,UP-.1,t)**1.3*(1-ss(BIG-.45,BIG-.15,t)); mv=sum(np.exp(-((t-a)/w)**2) for a,w in ((20.05,.50),(24.25,.55),(31.25,.52)))
den=50+1500*rain+5200*run+5600*sweep_+4300*mv+7600*up; lv=.030+.022*rain+.030*run+.050*sweep_+.036*mv+.088*ss(LIFT-.2,BIG-1.2,t); g=sand(den,lv,2100,9800,.5+.3*np.sin(t*.9))+sand(den*.6,lv*1.1,900,4200,.5-.3*np.sin(t*.9)); add(g,.88,.55)
h1=flt(noise(N),'band',(1800,7800)); add(st(h1*run*.030,.5),1,.4)
# a breath as it lands, going out with the ripple, and the wind of the ring going up
rp=flt(sweep(noise(N),900+5200*np.exp(-np.clip(t-LAND,0,None)*2.2)),'high',220)*(t>=LAND)*np.exp(-np.clip(t-LAND,0,None)*2.6)*(1-np.exp(-np.clip(t-LAND,0,None)*30))*.20; add(st(rp,.5),1,.8)
# the ring swept up into the ball
sw=sweep(noise(N),500+3400*np.exp(-((t-7.85)/.5)**2)); add(st(flt(sw,'high',200)*np.exp(-np.where(t<7.85,((t-7.85)/.55)**2,((t-7.85)/.42)**2))*.23,.35+.3*ss(7,8.6,t)),1,.7)
for a,w,l,p in ((20.0,.55,.17,.3),(24.2,.6,.19,.65),(31.2,.6,.19,.4)):       # and so is each of the three, on its way to the next
    q=sweep(noise(N),450+2900*np.exp(-((t-a)/w)**2)); add(st(flt(q,'high',200)*np.exp(-np.where(t<a,((t-a)/(w*1.1))**2,((t-a)/(w*.8))**2))*l,p),1,.7)
def pluck(at,m,l,p,dec=7.):
    i=int(at*SR); n=np.arange(min(N-i,int(1.4*SR)))/SR; f=note(m); y=(np.sin(2*np.pi*f*n)+.28*np.sin(2*np.pi*f*2.003*n)*np.exp(-n*5))*np.exp(-n*dec)*(1-np.exp(-n*260))*l; o=np.zeros(N); o[i:i+len(n)]=y; return o
lit=np.zeros((2,N))
for i in range(28): lit+=st(pluck(20.35+.95*i/27,(62,66,69,71,74,78,81)[i%7]+(12 if i>13 else 0),.017,0,11.),.2+.6*i/27)      # the month: a bar for a day
add(lit,1,2.4)
up2=ss(LIFT,BIG-.45,t)*(1-ss(BIG-.42,BIG-.12,t)); f=250*np.exp(np.log(5400/250)*ss(LIFT,BIG-.3,t)**1.2); add(np.stack([flt(sweep(noise(N),f),'high',160),flt(sweep(noise(N),f*.8),'high',160)])*.185*up2**2.0,1,.35)
# glass: one for each word, the list, the ring whole, and the icon
for at,m,l,pn in ((.6,81,.026,.4),(BALL+.05,78,.042,.4),(BALL+.22,85,.030,.6),(LAND+.03,81,.050,.45),(LAND+.55,86,.030,.6))+tuple((a,m,.040,pn) for a,m,pn in zip(WORDS,(74,78,81,78,85),(.35,.45,.55,.6,.5)))+tuple((a,m,.034,pn) for a,m,pn in zip(WORDS2,(74,78,76,81,78,83,81,85),(.3,.4,.5,.6,.65,.55,.45,.4)))+((BALL2+.05,78,.036,.4),(ANSWER,81,.050,.45),(ANSWER+.16,85,.040,.6),(ANSWER+.34,90,.032,.5),(NUM,79,.052,.45),(NUM+.2,86,.038,.6))+((LIST+.15,83,.030,.4),(LIST+.38,78,.026,.5),(LIST+.61,86,.026,.6),(DONE,81,.055,.45),(DONE+.18,90,.036,.6),(BIG+.05,86,.055,.5),(BIG+.75,81,.040,.32),(BIG+1.6,90,.034,.66),(BIG+3.35,86,.040,.45),(BIG+3.95,81,.034,.6)): add(bell(at,m,l,pn),.9,3.0)
A,B_=hall(3.4,180,7000,1),hall(3.4,180,7000,2); C,D=hall(6.0,45,2600,3,.035),hall(6.0,45,2600,4,.035)
mixd+=np.stack([wet(send[0],A),wet(send[1],B_)])*.60; mixd+=np.stack([wet(far[0],C),wet(far[1],D)])*.95
y=np.stack([flt(c,'high',27) for c in mixd]); lv=np.sqrt(flt((y**2).mean(0),'low',3.2,1).clip(1e-9)); th=np.percentile(lv[int(BIG*SR):int((BIG+3)*SR)],55); gr=np.where(lv>th,(th/lv)**.30,1); y=y*gr; y=y/np.percentile(np.abs(y),99.96)*1.05; y=np.tanh(y)
y*=ss(0,.35,t)*(1-ss(END-1.9,END-.05,t)); y=y[:,:int(END*SR)]; y*=.88/np.abs(y).max(); w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y.T*32767).astype('<i2').tobytes()); w.close()
print('loudness by the half second',[round(float(20*np.log10(np.sqrt((y[:,int(i*SR):int((i+.7)*SR)]**2).mean())+1e-6)),1) for i in np.arange(0,END,.7)])
