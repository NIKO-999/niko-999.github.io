"""THE COUNTDOWN'S OWN MUSIC, made from nothing. One low note; three hits, each bigger and higher than the last, and the wind of the sand after every one; then it climbs, holds its breath, and the biggest hit as the icon lands.   python music.py out.wav"""
from tones import *
HIT=[3.0,8.5,14.0]; BLOW=[3.95,9.4,14.8]; LIFT=17.6; BIG=21.0; END=27.6
mixd=np.zeros((2,N)); send=np.zeros((2,N)); far=np.zeros((2,N)); add=lambda x,d=1.,w=0.:(mixd.__iadd__(x*d),send.__iadd__(x*w))
hole=1-.94*ss(BIG-.46,BIG-.12,t)*(1-ss(BIG-.005,BIG+.03,t))
# the low note under all of it, D
for m,l,b in ((26,.92,5),(38,.62,8),(45,.24,14)):
    x=pad(m,-.6,26.0,l,m,2.4,1.6,b,.0018); add(x*(.62+.12*ss(3,14,t)+.30*ss(17.4,20.6,t))*hole,1,.18)
# dark strings: a chord behind each number, one step up every time, and the climb at the end
air=np.zeros((2,N))
for m,a,b,l in ((50,.2,7.6,.15),(57,.8,7.6,.12),(62,3.0,7.4,.11),(65,3.05,7.4,.10),(69,3.9,7.2,.075),
                (46,8.2,13.0,.17),(53,8.3,13.0,.14),(62,8.5,13.0,.12),(65,8.55,13.0,.10),(70,9.4,12.9,.075),
                (43,13.7,17.6,.18),(55,13.8,17.6,.15),(62,14.0,17.6,.13),(67,14.05,17.6,.11),(70,14.8,17.5,.085),(74,15.4,17.5,.06),
                (45,17.4,20.4,.20),(57,17.4,20.4,.17),(64,17.6,20.4,.14),(69,18.2,20.4,.12),(73,18.9,20.4,.10),(76,19.5,20.4,.09),(81,20.0,20.4,.07)): air+=pad(m,a,b,l,m+int(a*7),1.0 if a>2 else 2.2,.7,7)
op=420+sum(2300*np.exp(-np.clip(t-h,0,None)/1.7)*(t>=h)*(.55+.22*i) for i,h in enumerate(HIT))+700*ss(2,3,t)+5200*ss(LIFT,20.5,t)**1.6
air=np.stack([sweep(air[0],op),sweep(air[1],op)])*(1.05+.35*ss(8,14,t)+2.6*ss(LIFT,20.5,t)**1.5)*hole; add(air,2.9,2.0)
def kick(at,l,f0=78,dec=9):
    global mixd,far
    b=boom(at,l,f0,41,dec,.5); mixd+=b*.9; far+=b*.18
# a pulse of short low strings, first behind the set and quicker behind the ring
def pluck(at,m,l,p,br):
    i=int(at*SR); n=int(.42*SR); x=np.arange(n)/SR; f=note(m); y=sum(np.sin(2*np.pi*f*h*x+h*.7)*h**-1.25*np.exp(-x*(5.5+h*1.9)) for h in range(1,int(br))); y+=.35*sum(np.sin(2*np.pi*f*1.004*h*x)*h**-1.3*np.exp(-x*(6+h*2)) for h in range(1,int(br))); y*=(1-np.exp(-x*260))*l; e=min(N-i,n)
    for c,g in ((0,np.sqrt(1-p)),(1,np.sqrt(p))): mixd[c,i:i+e]+=y[:e]*g; send[c,i:i+e]+=y[:e]*.35
at=10.15; n8=0
while at<12.9: pluck(at,(34,34,41,34,38,34,41,38)[n8%8],.85*(1.2 if n8%4==0 else .75),.38 if n8%2 else .62,9); n8+=1; at=10.15+n8*.30
at=15.35; n8=0
while at<17.65: g=float(ss(15.3,17.6,at)); pluck(at,(31,31,38,31,34,31,38,43)[n8%8],(.8+.6*g)*(1.2 if n8%4==0 else .75),.38 if n8%2 else .62,9+9*g); pluck(at,43+(n8//4)*2,.45*g,.7 if n8%2 else .3,9); n8+=1; at=15.35+n8*.15
for a,l in ((5.2,.36),(6.4,.30),(10.15,.46),(11.35,.42),(12.55,.40),(15.35,.55),(15.95,.50),(16.55,.55),(17.15,.60),(17.75,.62),(18.35,.55),(18.95,.66),(19.40,.70),(19.75,.74),(20.0,.78),(20.2,.82),(20.4,.86)): kick(a,l)
# the hits
for at,l,f0,d,w in ((HIT[0],1.00,104,1.7,.95),(HIT[1],1.20,112,1.5,1.0),(HIT[2],1.42,122,1.3,1.05),(BIG,1.80,132,.95,1.0)): b=boom(at,l,f0,36.7,d,1.15); mixd+=b*.93; far+=b*w
mixd+=sum(np.sin(2*np.pi*36.7*t)*(t>=h)*np.exp(-np.clip(t-h,0,None)*k)*l for h,k,l in ((HIT[0],1.6,.18),(HIT[1],1.5,.22),(HIT[2],1.4,.27),(BIG,.75,.42)))
# the icon: warm, and open. D, A, D, F sharp, A, E
for m,l,d in ((38,.42,0),(45,.30,0),(50,.27,.02),(54,.20,.05),(57,.20,.09),(64,.125,.16),(69,.085,.3),(74,.05,.55)): x=pad(m,BIG-.03+d,BIG+3.2,l,m+31,.30+d*2.2,3.0,7,.0045); add(x,2.9,2.7)
# the wind after each number, from the side it comes off
def by(at,l,w,a,b,f1,f2):
    f=f1*(f2/f1)**ss(at-w*.5,at+w*.6,t); x=flt(sweep(noise(N),f),'high',180)*np.exp(-np.where(t<at,((t-at)/(w*.8))**2,((t-at)/(w*1.5))**2))*l; p=a+(b-a)*ss(at-w,at+w,t); add(np.stack([x*np.sqrt(1-p),x*np.sqrt(p)]),1,.35)
by(4.38,.95,.30,.15,.85,1100,6200); by(9.82,1.0,.30,.85,.15,1100,6200); by(15.2,1.1,.30,.25,.75,1200,6800); by(4.9,.30,.5,.7,.3,2600,600); by(10.35,.30,.5,.3,.7,2600,600); by(15.75,.30,.45,.6,.4,2600,600)
# what gathers it up again before the next one
up=sum(ss(h-1.9,h-.12,t)**2.2*(1-ss(h-.07,h+.0,t))*g for h,g in ((HIT[0],.55),(HIT[1],.85),(HIT[2],1.0))); f=300*np.exp(np.log(4200/300)*np.clip(up,0,1)); add(np.stack([flt(sweep(noise(N),f),'high',160),flt(sweep(noise(N),f*.8),'high',160)])*.17*up,1,.35)
up=ss(LIFT,20.5,t)*(1-ss(20.55,20.86,t)); f=260*np.exp(np.log(5600/260)*ss(LIFT,20.6,t)**1.2); add(np.stack([flt(sweep(noise(N),f),'high',160),flt(sweep(noise(N),f*.8),'high',160)])*.40*up**1.7,1,.35)
# the sand itself
den=140+700*np.exp(-((t-1.4)/1.2)**2)+sum(5200*np.exp(-np.where(t<b,((t-b)/.12)**2,((t-b)/.55)**2)) for b in BLOW)+sum(3200*np.exp(-((t-h+.75)/.55)**2) for h in HIT[1:])+7600*ss(LIFT-.1,20.2,t)**1.2*(1-ss(20.6,20.9,t)); lv=.034+.05*sum(np.exp(-((t-b-.25)/.5)**2) for b in BLOW)+.085*ss(LIFT,20.0,t)
add(sand(den,lv,2100,9800,.5+.3*np.sin(t*1.9))+sand(den*.6,lv*1.1,900,4200,.5-.3*np.sin(t*1.9)),.85,.5)
# glass: the phone waking, the set done, the ring getting there, and the icon
for at,m,l,p in ((.8,81,.028,.4),(1.7,86,.022,.6),(4.75,78,.036,.4),(5.3,86,.030,.6),(10.86,86,.070,.6),(11.0,93,.050,.65),(17.05,88,.060,.45),(17.2,93,.045,.55),(BIG+.05,86,.055,.5),(BIG+.75,81,.040,.32),(BIG+1.6,90,.034,.66),(BIG+3.35,86,.040,.45),(BIG+3.95,81,.036,.6),(BIG+4.1,90,.026,.5)): add(bell(at,m,l,p),.9,3.0)
A,B_=hall(3.0,180,7000,1),hall(3.0,180,7000,2); C,D=hall(6.0,45,2600,3,.035),hall(6.0,45,2600,4,.035)
mixd+=np.stack([wet(send[0],A),wet(send[1],B_)])*.58; mixd+=np.stack([wet(far[0],C),wet(far[1],D)])*.95
y=np.stack([flt(c,'high',27) for c in mixd]); lv=np.sqrt(flt((y**2).mean(0),'low',3.2,1).clip(1e-9)); th=np.percentile(lv[int(21.0*SR):int(24.0*SR)],55); gr=np.where(lv>th,(th/lv)**.30,1); y=y*gr; y=y/np.percentile(np.abs(y),99.96)*1.08; y=np.tanh(y)
y*=ss(0,.35,t)*(1-ss(25.8,27.55,t)); y=y[:,:int(END*SR)]; y*=.89/np.abs(y).max(); w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y.T*32767).astype('<i2').tobytes()); w.close()
e=[round(float(20*np.log10(np.sqrt((y[:,int(i*SR):int((i+.6)*SR)]**2).mean())+1e-6)),1) for i in np.arange(0,27.0,.6)]; print('loudness by the beat',e)
