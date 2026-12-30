"""THE FOOD FILM'S OWN MUSIC, made from nothing. A grain falls and a glass note falls with it; it lands; a warm chord wakes with the ball; a small note for every word said; one tap; then a note that climbs
   as the ring fills, the way a glass does; and it winds up, holds its breath, and the biggest hit is the icon.   python music.py out.wav"""
from tones import *
LAND=3.6; WORDS=(4.60,4.86,5.02,5.30,5.48); LIST=6.95; LOG=9.35; RUN=(10.25,14.45); DONE=14.9; LIFT=15.5; BIG=20.4; END=28.0
mixd=np.zeros((2,N)); send=np.zeros((2,N)); far=np.zeros((2,N)); add=lambda x,d=1.,w=0.:(mixd.__iadd__(x*d),send.__iadd__(x*w))
hole=1-.92*ss(BIG-.44,BIG-.11,t)*(1-ss(BIG-.005,BIG+.03,t)); st=lambda x,p:np.stack([x*np.sqrt(1-p),x*np.sqrt(p)])
# the low note under all of it, D
for m,l,b in ((26,.92,5),(38,.64,8),(45,.28,14),(50,.12,14)):
    x=pad(m,-.6,26.4,l,m,2.6,1.6,b,.0018); add(x*(.56+.12*ss(3.4,4.4,t)+.34*ss(12,19.8,t))*hole,1,.19)
# strings: dark while it falls, warm when the ball wakes (D, A, F sharp, C sharp), a turn to B minor on the list, G under the ring, and all of it opening to the icon
air=np.zeros((2,N))
for m,a,b,l,up in ((50,.4,3.5,.15,2.4),(57,1.6,3.5,.10,1.6),
                (50,3.6,9.0,.17,.9),(57,3.62,9.0,.15,.9),(66,3.7,6.6,.115,1.3),(69,4.1,6.6,.085,1.4),(73,4.6,6.5,.055,1.2),
                (47,6.5,9.3,.15,1.0),(62,6.6,9.3,.12,1.0),(66,6.8,9.3,.09,1.2),
                (43,9.4,14.7,.19,1.0),(55,9.5,14.7,.16,1.2),(59,10.2,14.7,.13,1.6),(62,11.4,14.7,.115,1.6),(66,12.7,14.7,.09,1.3),(71,13.6,14.7,.065,1.0),
                (45,14.8,19.9,.20,.9),(57,14.8,19.9,.17,.9),(62,14.9,19.9,.14,1.1),(64,16.4,19.9,.12,1.4),(69,17.6,19.9,.105,1.3),(73,18.6,19.9,.085,1.0),(76,19.3,19.9,.07,.6)): air+=pad(m,a,b,l,m+int(a*7),up,.55,6)
op=360+1500*ss(3.55,4.3,t)*(1-.55*ss(6.6,9.2,t))+900*ss(9.4,14.6,t)+1300*np.exp(-np.clip(t-DONE,0,None)/1.4)*(t>=DONE)+5600*ss(LIFT,19.9,t)**1.6
air=np.stack([sweep(air[0],op),sweep(air[1],op)])*(1.0+.55*ss(3.6,4.4,t)+.35*ss(10,14.6,t)+2.3*ss(LIFT,19.9,t)**1.4)*hole; add(air,1.95,1.35)
# the fall: a thin glass note coming down with the grain
f=note(86)*(note(74)/note(86))**(np.clip(t/LAND,0,1)**1.6); p=2*np.pi*np.cumsum(f)/SR; x=(np.sin(p)+.32*np.sin(2.004*p)+.12*np.sin(3.01*p))*ss(.2,1.9,t)*(1-ss(LAND-.02,LAND+.05,t))*(.75+.25*np.sin(2*np.pi*.9*t))*.026; add(st(x,.4+.2*np.sin(t)),1,3.2)
# the hits: it lands, the ring is whole, and the icon. The tap is small
for at,l,f0,d,w in ((LAND,1.02,104,1.6,.95),(LOG,.50,84,2.4,.55),(DONE,.98,100,1.7,.95),(BIG,1.80,132,.95,1.0)): b=boom(at,l,f0,36.7,d,1.1); mixd+=b*.92; far+=b*w
sub=np.sin(2*np.pi*36.7*t)*(t>=BIG)*np.exp(-np.clip(t-BIG,0,None)*.75)*.42; mixd+=sub
for at,l in ((17.3,.26),(18.3,.32),(19.1,.38),(19.7,.46)): b=boom(at,l,72,41,6,.5); mixd+=b*.8; far+=b*.35
tp=np.clip(t-LOG,0,None); tap=(np.sin(2*np.pi*1180*tp)*np.exp(-tp*140)*.5+np.sin(2*np.pi*395*tp)*np.exp(-tp*62))*(t>=LOG)*.20; add(st(tap,.5),1,.6)
# the icon: warm, and open. D, A, D, F sharp, A, E
for m,l,d in ((38,.42,0),(45,.30,0),(50,.27,.02),(54,.20,.05),(57,.20,.09),(64,.125,.16),(69,.085,.3),(74,.05,.55)): x=pad(m,BIG-.03+d,BIG+3.7,l,m+31,.30+d*2.2,3.4,7,.0045); add(x,2.9,2.7)
# the ring filling: air in a glass, its note climbing with the sand, and one clear tone in the middle of it
u=np.clip((t-RUN[0])/(RUN[1]-RUN[0]),0,1); k=.35*u+.65*u*u*(3-2*u); on=ss(RUN[0]-.15,RUN[0]+.7,t)*(1-ss(RUN[1]+.05,DONE+.05,t)); f=note(62)*2**(k*19/12); q=2*np.pi*np.cumsum(f)/SR
x=(np.sin(q)+.45*np.sin(2*q+1)+.16*np.sin(3.01*q))*on*(.35+.65*k)*.050; add(st(x,.5+.28*np.sin(2*np.pi*k*.83)),1,2.1)
n1=noise(N);
F=note(62)*2**(np.linspace(0,1,9)*19/12)*2; bands=np.array([flt(n1,'band',(fq*.90,fq*1.12)) for fq in F]); pos=np.clip(k*8,0,7.999); i=pos.astype(int); w=pos-i; j=np.arange(N); y=bands[i,j]*(1-w)+bands[np.minimum(i+1,8),j]*w; add(st(y*on*(.4+.6*k)*.34,.5+.28*np.sin(2*np.pi*k*.83)),1,.9)
# sand: hundreds falling, a thread of it pouring on to the glass, and all of it at the end
rain=np.exp(-((t-3.9)/1.0)**2); run=ss(RUN[0]-.35,RUN[0]+.1,t)*(1-ss(RUN[1]-1.4,RUN[1]+.1,t)); up=ss(LIFT-.2,19.8,t)**1.3*(1-ss(19.95,20.25,t))
den=50+1500*rain+5200*run+7600*up; lv=.030+.022*rain+.030*run+.088*ss(LIFT-.2,19.2,t); g=sand(den,lv,2100,9800,.5+.3*np.sin(t*.9))+sand(den*.6,lv*1.1,900,4200,.5-.3*np.sin(t*.9)); add(g,.88,.55)
h1=flt(noise(N),'band',(1800,7800)); add(st(h1*run*.030,.5),1,.4)
# a breath as it lands, going out with the ripple, and the wind of the ring going up
rp=flt(sweep(noise(N),900+5200*np.exp(-np.clip(t-LAND,0,None)*2.2)),'high',220)*(t>=LAND)*np.exp(-np.clip(t-LAND,0,None)*2.6)*(1-np.exp(-np.clip(t-LAND,0,None)*30))*.20; add(st(rp,.5),1,.8)
up2=ss(LIFT,19.95,t)*(1-ss(19.98,20.28,t)); f=250*np.exp(np.log(5400/250)*ss(LIFT,20.1,t)**1.2); add(np.stack([flt(sweep(noise(N),f),'high',160),flt(sweep(noise(N),f*.8),'high',160)])*.185*up2**2.0,1,.35)
# glass: one for each word, the list, the ring whole, and the icon
for at,m,l,pn in ((.8,81,.026,.4),(LAND+.03,81,.050,.45),(LAND+.55,86,.030,.6))+tuple((a,m,.040,pn) for a,m,pn in zip(WORDS,(74,78,81,78,85),(.35,.45,.55,.6,.5)))+((LIST+.1,83,.030,.4),(LIST+.32,78,.026,.5),(LIST+.54,86,.026,.6),(DONE,81,.055,.45),(DONE+.18,90,.036,.6),(BIG+.05,86,.055,.5),(BIG+.75,81,.040,.32),(BIG+1.6,90,.034,.66),(BIG+3.35,86,.040,.45),(BIG+3.95,81,.034,.6)): add(bell(at,m,l,pn),.9,3.0)
A,B_=hall(3.4,180,7000,1),hall(3.4,180,7000,2); C,D=hall(6.0,45,2600,3,.035),hall(6.0,45,2600,4,.035)
mixd+=np.stack([wet(send[0],A),wet(send[1],B_)])*.60; mixd+=np.stack([wet(far[0],C),wet(far[1],D)])*.95
y=np.stack([flt(c,'high',27) for c in mixd]); lv=np.sqrt(flt((y**2).mean(0),'low',3.2,1).clip(1e-9)); th=np.percentile(lv[int(20.4*SR):int(23.4*SR)],55); gr=np.where(lv>th,(th/lv)**.30,1); y=y*gr; y=y/np.percentile(np.abs(y),99.96)*1.05; y=np.tanh(y)
y*=ss(0,.35,t)*(1-ss(26.1,27.95,t)); y=y[:,:int(END*SR)]; y*=.88/np.abs(y).max(); w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y.T*32767).astype('<i2').tobytes()); w.close()
print('loudness by the half second',[round(float(20*np.log10(np.sqrt((y[:,int(i*SR):int((i+.7)*SR)]**2).mean())+1e-6)),1) for i in np.arange(0,28,.7)])
