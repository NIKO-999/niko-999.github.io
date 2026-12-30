"""THE RACE'S OWN MUSIC, made from nothing. A low note and one grain; blue goes by; a pulse that chases, a hundred to the minute; it holds its breath; the pass; it opens; and the biggest hit as the icon lands.   python music.py out.wav"""
from tones import *
GO=2.4; B=.6; PASS=12.0; UI=14.4; CARD=15.0; LIFT=16.8; BIG=21.2; END=28.8
mixd=np.zeros((2,N)); send=np.zeros((2,N)); far=np.zeros((2,N)); add=lambda x,d=1.,w=0.:(mixd.__iadd__(x*d),send.__iadd__(x*w))
hole=1-.92*ss(BIG-.42,BIG-.10,t)*(1-ss(BIG-.005,BIG+.03,t))
# the low note under all of it, D
for m,l,b in ((26,.92,5),(38,.62,8),(45,.26,14)):
    x=pad(m,-.6,27.2,l,m,2.4,1.6,b,.0018); add(x*(.55+.30*ss(3,11,t)-.30*ss(10.7,11.3,t)*(1-ss(PASS,PASS+.05,t))+.25*ss(17,20.8,t))*hole,1,.18)
# dark strings: they climb while it is chasing, hang on one note, and open when it is by
air=np.zeros((2,N))
for m,a,b,l in ((50,.4,11.6,.17),(53,4.6,11.6,.13),(57,6.6,11.7,.13),(58,8.4,11.8,.11),(62,9.6,11.9,.10),(65,10.4,11.9,.085)): air+=pad(m,a,b,l,m+7,2.2,.35,6)
for m,a,b,l in ((50,12.0,20.6,.20),(57,12.0,20.6,.17),(62,12.05,20.6,.15),(66,12.3,20.6,.12),(69,13.0,20.6,.10),(64,17.4,20.6,.10),(74,18.6,20.6,.075)): air+=pad(m,a,b,l,m+51,1.1,.40,7)
op=380*np.exp(np.log(5200/380)*ss(2.4,11.4,t)**1.4)*(1-ss(11.95,12.05,t))+(1500+2600*np.exp(-np.clip(t-PASS,0,None)/1.8)+4600*ss(LIFT,20.7,t)**1.5)*ss(11.95,12.05,t); air=np.stack([sweep(air[0],op),sweep(air[1],op)])*(1.0+2.4*ss(4,11.4,t)-1.7*ss(11.9,13.5,t)+1.5*ss(LIFT,20.6,t))*hole; add(air,1.7,1.2)
# the pulse: short low strings, eight to the bar and leaning on the beat, with a soft drum under them. It stops dead for the last second and a bit before the pass
def pluck(at,m,l,p,br):
    i=int(at*SR); n=int(.42*SR); x=np.arange(n)/SR; f=note(m); y=sum(np.sin(2*np.pi*f*h*x+h*.7)*h**-1.25*np.exp(-x*(5.5+h*1.9)) for h in range(1,int(br))); y+=.35*sum(np.sin(2*np.pi*f*1.004*h*x)*h**-1.3*np.exp(-x*(6+h*2)) for h in range(1,int(br))); y*=(1-np.exp(-x*260))*l; e=min(N-i,n); mixd[0,i:i+e]+=y[:e]*np.sqrt(1-p); mixd[1,i:i+e]+=y[:e]*np.sqrt(p); send[0,i:i+e]+=y[:e]*.35; send[1,i:i+e]+=y[:e]*.35
LINE=(38,38,45,38,38,41,38,45, 36,36,43,36,36,41,36,43, 34,34,41,34,34,38,34,41, 36,36,43,36,37,43,37,45)
n8=0; at=GO+B
while at<10.79:
    g=float(ss(2.6,10.5,at)); acc=(1.25 if n8%4==0 else .8 if n8%2==0 else .62); pluck(at,LINE[n8%32],1.35*(.45+.95*g)*acc,.38 if n8%2 else .62,4+12*g)
    if at>5.9: pluck(at,LINE[n8%32]+12,.70*float(ss(5.9,10.6,at))*acc,.70 if n8%2 else .30,5+12*g)
    n8+=1; at=GO+B+n8*B/2
def kick(at,l,f0=78,dec=9): 
    global mixd,far
    b=boom(at,l,f0,41,dec,.5); mixd+=b*.9; far+=b*.16
k=0; at=GO+B
while at<10.79: kick(at,.50+.55*float(ss(3,10.4,at))); k+=1; at=GO+B+k*B
kick(10.8,.72); kick(11.4,.34,64,7)       # two slow ones, like a heart, while time stretches
# after the pass it breathes: the drum only now and then
for at,l in ((13.2,.34),(UI,.52),(15.6,.30),(LIFT,.62),(18.0,.42),(18.6,.46),(19.2,.50),(19.8,.55),(20.1,.40),(20.4,.60)): kick(at,l)
# the hits
for at,l,f0,d,w in ((GO,.80,96,1.9,.85),(PASS,1.30,118,1.25,1.0),(BIG,1.80,132,.95,1.0)): b=boom(at,l,f0,36.7,d,1.15); mixd+=b*.93; far+=b*w
sub=np.sin(2*np.pi*36.7*t)*(t>=BIG)*np.exp(-np.clip(t-BIG,0,None)*.75)*.42+np.sin(2*np.pi*36.7*t)*(t>=PASS)*np.exp(-np.clip(t-PASS,0,None)*1.3)*.26; mixd+=sub
# the icon: warm, and open. D, A, D, F sharp, A, E
for m,l,d in ((38,.42,0),(45,.30,0),(50,.27,.02),(54,.20,.05),(57,.20,.09),(64,.125,.16),(69,.085,.3),(74,.05,.55)): x=pad(m,BIG-.03+d,BIG+3.6,l,m+31,.30+d*2.2,3.4,7,.0045); add(x,2.9,2.7)
# things going past. Blue from one side to the other, the note of it falling as it goes
def by(at,l,w,a,b,f1,f2):
    f=f1*(f2/f1)**ss(at-w*.5,at+w*.6,t); x=flt(sweep(noise(N),f),'high',180)*np.exp(-np.where(t<at,((t-at)/(w*.8))**2,((t-at)/(w*1.5))**2))*l; p=a+(b-a)*ss(at-w,at+w,t); add(np.stack([x*np.sqrt(1-p),x*np.sqrt(p)]),1,.35)
by(2.38,.80,.22,.05,.95,5200,900); by(4.15,.24,.5,.8,.25,1800,700); by(6.6,.20,.5,.2,.8,2200,800); by(8.7,.26,.45,.85,.2,2600,800); by(10.1,.20,.5,.2,.7,2400,800); by(12.02,.75,.28,.1,.9,6400,1000); by(12.75,.42,.55,.7,.3,3200,500)
# the rush of the sand itself, as loud as it is fast
spd=np.interp(t,[0,2.4,3.2,4.2,6,8,10,10.8,11.4,12,12.5,13.2,14.4,15.6,16.2,30],[0,0,.35,.75,.95,1.,1.,.62,.32,.55,1.,1.,.75,.25,0,0]); spd=flt(spd,'low',3,1); r1=sweep(noise(N),500+3600*spd); r2=sweep(noise(N),450+3300*spd); add(np.stack([flt(r1,'high',240),flt(r2,'high',240)])*.17*spd**1.3,1,.25)
up=ss(LIFT,20.75,t)*(1-ss(20.80,21.08,t)); f=260*np.exp(np.log(5600/260)*ss(LIFT,20.9,t)**1.2); add(np.stack([flt(sweep(noise(N),f),'high',160),flt(sweep(noise(N),f*.8),'high',160)])*.19*up**1.9,1,.35)
den=60+900*np.exp(-((t-2.7)/.5)**2)+3400*spd+7600*ss(LIFT-.1,20.5,t)**1.2*(1-ss(20.85,21.1,t)); lv=.030+.030*spd+.085*ss(LIFT,20.2,t)
g=sand(den,lv,2100,9800,.5+.3*np.sin(t*1.9))+sand(den*.6,lv*1.1,900,4200,.5-.3*np.sin(t*1.9)); add(g,.85,.5)
# glass: the first grain, the card that says who you passed, and the icon
for at,m,l,p in ((.9,81,.030,.4),(1.75,86,.022,.6),(2.45,81,.050,.35),(12.05,86,.060,.5),(12.6,81,.036,.3),(13.2,90,.028,.7),(14.4,78,.034,.4),(CARD,86,.075,.45),(CARD+.15,93,.060,.58),(CARD+.9,81,.026,.6),(BIG+.05,86,.055,.5),(BIG+.75,81,.040,.32),(BIG+1.6,90,.034,.66),(BIG+3.35,86,.040,.45),(BIG+3.95,81,.034,.6)): add(bell(at,m,l,p),.9,3.0)
A,B_=hall(3.0,180,7000,1),hall(3.0,180,7000,2); C,D=hall(6.0,45,2600,3,.035),hall(6.0,45,2600,4,.035)
mixd+=np.stack([wet(send[0],A),wet(send[1],B_)])*.58; mixd+=np.stack([wet(far[0],C),wet(far[1],D)])*.95
y=np.stack([flt(c,'high',27) for c in mixd]); lv=np.sqrt(flt((y**2).mean(0),'low',3.2,1).clip(1e-9)); th=np.percentile(lv[int(21.2*SR):int(24.2*SR)],55); gr=np.where(lv>th,(th/lv)**.30,1); y=y*gr; y=y/np.percentile(np.abs(y),99.96)*1.08; y=np.tanh(y)
y*=ss(0,.35,t)*(1-ss(26.9,28.75,t)); y=y[:,:int(END*SR)]; y*=.89/np.abs(y).max(); w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y.T*32767).astype('<i2').tobytes()); w.close()
e=[round(float(20*np.log10(np.sqrt((y[:,int(i*SR):int((i+.6)*SR)]**2).mean())+1e-6)),1) for i in np.arange(0,28.8,.6)]; print('loudness by the beat',e)
