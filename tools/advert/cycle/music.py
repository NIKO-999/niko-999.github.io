"""THE CYCLE FILM'S OWN MUSIC, made from nothing. Two notes that are nearly the same, and beat against each other the way two strings do that are not in tune: that is what shakes the sand. They come together, and stop beating, as
   it becomes one ring. Eight notes go round with the eight symptoms; one of them is picked; the beating comes back for a moment when the weight shivers, and settles with it; a note for each day as they go round; and the biggest hit is the icon.
   python music.py out.wav"""
import os,sys; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','food')); from tones import *
TUNED=7.2; UP=10.9; ROUND=12.5; FRONT=15.2; LAND=16.9; P1,P2=17.3,18.1; OFF=20.8; NUM1=22.5; HIT=24.05; SET=25.25; TICK=26.25; FALL=27.25; BACK=28.5; GO,GONE=28.9,31.4; UP2=31.75; NUM2=33.3; LIFT=35.0; BIG=39.0; END=46.6; TOP=BIG-.5
mixd=np.zeros((2,N)); send=np.zeros((2,N)); far=np.zeros((2,N)); add=lambda x,d=1.,w=0.:(mixd.__iadd__(x*d),send.__iadd__(x*w)); st=lambda x,p:np.stack([x*np.sqrt(1-p),x*np.sqrt(p)])
hole=1-.92*ss(BIG-.44,BIG-.11,t)*(1-ss(BIG-.005,BIG+.03,t))
loud=.10*ss(.1,.6,t)+.30*ss(.6,1.4,t)+.50*ss(1.5,2.5,t)*(1-.45*ss(2.8,3.3,t))+.45*ss(3.4,3.8,t)*(1-.6*ss(4.9,5.3,t))+.55*ss(5.45,5.8,t)*(1-ss(6.3,7.2,t))-.62*ss(5.9,7.2,t); loud=np.clip(loud,0,1.2)
# ---- the plate: a bowed note and another beside it, a little sharp, and less and less so
def bowed(m,off,e,l,p):
    f=note(m); o=np.zeros((2,N))
    for k,(h,a) in enumerate(((1,1.),(2,.42),(3,.20),(4,.12),(5.4,.05))):
        w=1+.0008*np.sin(2*np.pi*.23*t+k); a1=np.sin(2*np.pi*np.cumsum(f*h*w)/SR+k); a2=np.sin(2*np.pi*np.cumsum(f*h*w*(1+off))/SR+k*1.7); o[0]+=a*(a1*.62+a2*.38); o[1]+=a*(a1*.38+a2*.62)
    return o*e*l
off=.030*(1-ss(.8,TUNED,t)**.8)
# and once more at the end, quicker, for the last two figures and the icon
loud2=np.clip(.95*ss(34.85,35.05,t-1.3)*(1-.35*ss(35.45,35.62,t-1.3))+.35*ss(35.58,35.70,t-1.3)*(1-.5*ss(36.3,36.7,t-1.3))-.62*ss(36.65,37.35,t-1.3),0,1.2); off3=.032*(1-ss(35.0,37.15,t-1.3)**.8); e3=loud2*(1-ss(37.15,37.5,t-1.3))
add((bowed(38,off3,e3,.30,.5)+bowed(50,off3,e3,.23,.5)+bowed(57,off3*.9,e3*ss(35.4,35.8,t-1.3),.18,.5)+bowed(62,off3*.8,e3*ss(36.0,36.5,t-1.3),.15,.5)+bowed(69,off3*.8,e3*ss(36.4,36.9,t-1.3),.10,.5))*hole,1,1.0)
add(bowed(38,off,ss(.05,1.1,t)*(1-ss(10.6,12.4,t))*(.35+.65*loud)*(1-.45*ss(7.2,8.4,t)),.36,.5),1,.7)
add(bowed(50,off,(.25+.75*loud)*ss(.4,1.6,t)*(1-ss(9.6,11.4,t))*(1-.45*ss(7.2,8.4,t)),.24,.5),1,1.0)
add(bowed(57,off*.9,loud*ss(3.3,3.9,t)*(1-ss(7.6,9.4,t)),.17,.5),1,1.1)
add(bowed(62,off*.8,ss(5.4,6.4,t)*(1-ss(8.4,10.4,t))*(.5+.5*loud),.12,.5),1,1.2)
# and again for a moment, under the weight
off2=.034*(1-ss(HIT,SET-.03,t)); e2=ss(HIT-.35,HIT+.05,t)*(1-ss(SET+.1,SET+1.5,t)); add(bowed(47,off2,e2,.19,.5)+bowed(54,off2,e2,.14,.5)+bowed(59,off2,e2,.10,.5),1,1.0)
# ---- the low note under all of it, D
for m,l,b in ((26,.92,5),(38,.58,8),(45,.24,14)): x=pad(m,2.0,END-1.6,l,m,3.4,1.6,b,.0018); add(x*(.42+.22*ss(6.6,7.6,t)+.10*ss(21.8,22.8,t)+.26*ss(LIFT-1,TOP,t))*hole,1,.19)
# ---- strings, warm: D as the ring is whole, G while they go round, B minor when one is picked, G and A for the coach, D again for 65
air=np.zeros((2,N))
for m,a,b,l,up in ((50,6.9,11,.17,.9),(57,7.0,11,.15,1.0),(62,7.1,11,.12,1.0),(66,7.3,11,.10,1.1),(69,8.2,11,.07,1.2),(76,9.0,11,.04,1.2),
                (43,11.0,15.2,.18,1.0),(55,11.1,15.2,.15,1.0),(59,11.4,15.2,.12,1.0),(62,11.8,15.2,.11,1.1),(66,12.6,15.2,.08,1.1),(69,13.6,15.2,.055,1.1),
                (47,15.2,18.2,.18,.8),(54,15.3,18.2,.14,.9),(59,15.5,18.2,.12,.9),(62,15.8,18.2,.10,.9),(66,16.8,18.2,.07,.6),
                (43,18.2,21.0,.18,.7),(50,18.2,21.0,.15,.7),(59,18.3,21.0,.12,.8),(66,18.5,21.0,.085,.9),
                (45,21.0,23.8,.18,.8),(57,21.1,23.8,.15,.8),(61,21.3,23.8,.11,.9),(64,21.8,23.8,.10,.8),
                (43,SET-.1,27.5,.19,.5),(50,SET-.05,27.5,.16,.5),(59,SET,27.5,.13,.6),(62,SET+.1,27.5,.11,.7),(66,SET+.3,27.5,.085,.8),
                (40,27.5,31.6,.17,.9),(55,27.6,31.6,.14,1.0),(59,27.9,31.6,.12,1.0),(62,28.7,31.6,.10,1.2),(66,29.7,31.6,.085,1.2),(71,30.5,31.6,.06,.8),
                (45,31.6,33.2,.18,.8),(57,31.7,33.2,.15,.8),(61,32.0,33.2,.12,.8),(64,32.3,33.2,.10,.7),
                (50,NUM2-.05,34.9,.20,.35),(57,NUM2-.05,34.9,.17,.4),(62,NUM2,34.9,.14,.5),(66,NUM2+.05,34.9,.12,.6),(74,NUM2+.3,34.9,.06,.8),
                (45,34.8,38.5,.20,.9),(57,34.8,38.5,.17,.9),(62,34.9,38.5,.14,1.1),(64,35.7,38.5,.12,1.2),(69,36.6,38.5,.105,1.1),(73,37.4,38.5,.085,.9),(76,37.9,38.5,.07,.5)): air+=pad(m,a,b,l,m+int(a*7),up,.6,6)
op=420+1500*ss(6.7,8.2,t)*(1-.35*ss(10.8,12.4,t))+500*np.exp(-((t-13.8)/1.6)**2)-500*ss(15,16,t)*(1-ss(17.9,18.6,t))+900*np.exp(-np.clip(t-SET,0,None)/1.5)*(t>=SET)+700*ss(28.9,31.3,t)*(1-ss(31.5,32.3,t))+1700*np.exp(-np.clip(t-NUM2,0,None)/1.4)*(t>=NUM2)+5600*ss(LIFT,TOP,t)**1.6
air=np.stack([sweep(air[0],np.clip(op,250,9000)),sweep(air[1],np.clip(op,250,9000))])*(1.85+1.7*ss(LIFT,TOP,t)**1.4)*hole; add(air,1.95,1.35)
# ---- the hits: soft ones all the way, and the icon
for at,l,f0,d,w in ((TUNED+.05,.80,92,1.7,.95),(LAND,.55,86,2.1,.7),(P1,.34,80,3.2,.45),(P2,.46,84,2.8,.5),(NUM1,.52,86,2.2,.6),(SET,.95,98,1.7,.95),(TICK,.32,80,3.4,.4),(BACK+.05,.44,84,2.3,.6),(NUM2,1.0,102,1.6,.95),(BIG,1.55,132,.95,1.0)): b=boom(at,l,f0,36.7,d,1.0); mixd+=b*.92; far+=b*w
mixd+=np.sin(2*np.pi*36.7*t)*(t>=BIG)*np.exp(-np.clip(t-BIG,0,None)*.75)*.42
for at,l in ((36.25,.42),(36.95,.46),(37.6,.42),(38.2,.44)): b=boom(at,l,72,41,6,.5); mixd+=b*.8; far+=b*.35
for at,l in ((P1,.17),(P2,.24),(TICK,.22)): q=np.clip(t-at,0,None); add(st((np.sin(2*np.pi*1180*q)*np.exp(-q*140)*.5+np.sin(2*np.pi*395*q)*np.exp(-q*62))*(t>=at)*l,.5),1,.6)
for m,l,d in ((38,.42,0),(45,.30,0),(50,.27,.02),(54,.20,.05),(57,.20,.09),(64,.125,.16),(69,.085,.3),(74,.05,.55)): x=pad(m,BIG-.03+d,BIG+3.4,l,m+31,.30+d*2.2,3.4,7,.0045); add(x,2.5,2.6)
# ---- sand: walking on the plate, and going from one thing to the next
mv=sum(a*np.exp(-((t-c)/w)**2) for c,w,a in ((11.7,.55,1.),(21.65,.55,1.),(24.5,.35,.55),(27.9,.50,1.),(32.5,.52,1.))); up=ss(LIFT-.2,TOP-.1,t)**1.3*(1-ss(BIG-.45,BIG-.15,t))
pr=np.exp(-((t-35.75)/.42)**2); l1=np.clip(loud,0,1)*(1-ss(7.0,8.0,t)); l3=np.clip(loud2,0,1)*(1-ss(38.4,38.75,t)); den=40+5200*l1+4300*mv+7200*pr+6800*l3; lv=.024+.052*l1+.036*mv+.075*pr+.080*l3; add(sand(den,lv,2100,9800,.5+.3*np.sin(t*.9))+sand(den*.6,lv*1.1,900,4200,.5-.3*np.sin(t*.9)),.88,.55)
for a,w,l,p in ((11.6,.65,.17,.4),(16.3,.5,.08,.35),(21.6,.65,.18,.6),(27.85,.55,.16,.4),(32.45,.6,.18,.6)): q=sweep(noise(N),420+2700*np.exp(-((t-a)/w)**2)); add(st(flt(q,'high',200)*np.exp(-np.where(t<a,((t-a)/(w*1.1))**2,((t-a)/(w*.8))**2))*l,p),1,.7)
def pluck(at,m,l,dec=7.):
    i=int(at*SR); n=np.arange(min(N-i,int(1.8*SR)))/SR; f=note(m); y=(np.sin(2*np.pi*f*n)+.28*np.sin(2*np.pi*f*2.003*n)*np.exp(-n*5))*np.exp(-n*dec)*(1-np.exp(-n*260))*l; o=np.zeros(N); o[i:i+len(n)]=y; return o
lit=np.zeros((2,N))
EIGHT=(74,78,81,85,83,81,78,76)                                                    # one for each of them, round and round, like a music box
for i in range(14): a=UP+.55+i*.300; lit+=st(pluck(a,EIGHT[i%8],.040*(1 if i<8 else .8)*(1-.25*(i/14)),4.5),.5+.38*np.sin(i*2*np.pi/8))
D=np.linspace(0,1,2001); eD=D*D*(3-2*D)
for i in range(1,15): a=GO+(GONE-GO)*float(np.interp((i-.5)/14,eD,D)); lit+=st(pluck(a,(62,64,66,69,71,74,76,78,81,83,86,88,90,93)[i-1],.034,7.5),.5+.36*np.sin(2*np.pi*(i+25)/28))      # and one for each day
add(lit,1,2.6)
up2=ss(LIFT,BIG-.45,t)*(1-ss(BIG-.42,BIG-.12,t)); f=250*np.exp(np.log(5400/250)*ss(LIFT,BIG-.3,t)**1.2); add(np.stack([flt(sweep(noise(N),f),'high',160),flt(sweep(noise(N),f*.8),'high',160)])*.095*up2**2.0,1,.35)
# ---- glass
for at,m,l,pn in ((TUNED+.05,81,.045,.45),(TUNED+.35,86,.034,.6),(TUNED+.7,90,.022,.35),(FRONT+.05,78,.040,.5),(LAND+.03,74,.036,.4),(P1+.02,78,.036,.4),(P2+.02,83,.044,.55),(18.45,79,.030,.4),(NUM1+.02,81,.036,.55),(SET,79,.046,.4),(SET+.2,83,.036,.6),(SET+.45,86,.026,.5),(NUM2,81,.050,.45),(NUM2+.16,86,.042,.6),(NUM2+.34,90,.032,.4),(BIG+.02,81,.085,.4),(BIG+.10,85,.060,.6),(BIG+.24,88,.048,.35),(BIG+.5,93,.032,.55),(BIG+1.9,86,.040,.5),(BIG+3.35,81,.036,.45),(BIG+3.95,85,.034,.55)): add(bell(at,m,l,pn),1,2.7)
A,B_=hall(3.4,180,7000,1),hall(3.4,180,7000,2); C,D_=hall(6.0,45,2600,3,.035),hall(6.0,45,2600,4,.035)
mixd+=np.stack([wet(send[0],A),wet(send[1],B_)])*.60; mixd+=np.stack([wet(far[0],C),wet(far[1],D_)])*.95
y=np.stack([flt(c,'high',27) for c in mixd]); lv=np.sqrt(flt((y**2).mean(0),'low',3.2,1).clip(1e-9)); th=np.percentile(lv[int(BIG*SR):int((BIG+3)*SR)],55); gr=np.where(lv>th,(th/lv)**.30,1); y=y*gr; y=y/np.percentile(np.abs(y),99.96)*1.05; y=np.tanh(y)
y*=ss(0,.35,t)*(1-ss(END-1.9,END-.05,t)); y=y[:,:int(END*SR)]; y*=.88/np.abs(y).max(); w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y.T*32767).astype('<i2').tobytes()); w.close()
print('loudness by the half second',[round(float(20*np.log10(np.sqrt((y[:,int(i*SR):int((i+.7)*SR)]**2).mean())+1e-6)),1) for i in np.arange(0,END-.7,.7)])
