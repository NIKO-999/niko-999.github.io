"""THE FIRST ADVERT'S OWN MUSIC with nine and a half seconds more in front, so its hits fall on this one: the flame, Training now, Start, Cut short, the sand coming off the glass, and the icon. Its clock starts at -9.5.   python music.py out.wav"""
import numpy as np, sys, wave
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; T=36.9; N=int(SR*T); t=np.arange(N)/SR-9.5; R=np.random.default_rng(11)
HIT=[-8.55,-1.0,3.5,8.7,13.7]; BIG=19.2; WAKE=-5.2; TAP=3.45            # one on the grain, one on the phone, one on the number, and the icon
ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((x-a)/(b-a),0,1))
def flt(x,k,f,o=2): return sosfilt(butter(o,np.array(f)/(SR/2),k,output='sos'),x)
def noise(n): return R.normal(size=n)
def sweep(x,f):   # a low pass that opens: blended between fixed ones, so it never clicks
    F=np.geomspace(90,9000,12); B=[flt(x,'low',q) for q in F]; p=np.clip(np.interp(np.log(f),np.log(F),np.arange(12)),0,10.999); i=p.astype(int); k=p-i; B=np.array(B); n=np.arange(len(x)); return B[i,n]*(1-k)+B[i+1,n]*k
def hall(sec,lo,hi,seed,pre=.02):
    r=np.random.default_rng(seed); n=int(sec*SR); e=np.exp(-6.9*np.arange(n)/n); x=r.normal(size=n); a=flt(x,'low',hi); b=flt(x,'low',1100); k=np.linspace(0,1,n)**.6; y=(a*(1-k)+b*k*1.3)*e; y=flt(y,'high',lo); y=np.concatenate([np.zeros(int(pre*SR)),y]); y[:int(.05*SR)]*=np.linspace(.2,1,int(.05*SR)); return y/np.sqrt((y**2).sum())
def wet(x,ir): return fftconvolve(x,ir)[:N]
note=lambda m:440*2**((m-69)/12)
def pad(m,a,b,lvl,seed,rise=2.2,fall=3.,bright=5,det=.0035):
    """one held note: seven soft voices, each a hair out of tune and drifting"""
    r=np.random.default_rng(seed); L=np.zeros(N); Q=np.zeros(N); f=note(m)
    for v in range(7):
        d=1+det*r.normal(); w=1+.0011*np.sin(2*np.pi*r.uniform(.07,.21)*t+r.uniform(0,6)); ph=2*np.pi*np.cumsum(f*d*w)/SR+r.uniform(0,6); y=sum(np.sin(h*ph)*h**-1.75*np.exp(-h/bright) for h in range(1,13)); p=r.uniform(.15,.85); L+=y*np.sqrt(1-p); Q+=y*np.sqrt(p)
    e=ss(a,a+rise,t)*(1-ss(b,b+fall,t))*lvl/4; return np.stack([L*e,Q*e])
mixd=np.zeros((2,N)); send=np.zeros((2,N)); far=np.zeros((2,N))
# the low note, D. The octaves are there because a phone's speaker cannot play the bottom one
for m,l,b in ((26,.92,5),(38,.66,8),(45,.30,14),(50,.15,14)):
    x=pad(m,-10.7,25.4,l,m,2.6,1.6,b,.0018); g=(.60+.40*ss(6,18.6,t))*(1-.90*ss(18.75,19.10,t)*(1-ss(19.195,19.23,t))); mixd+=x*g; send+=x*g*.20
# a slow breath of dark strings that opens all the way to the icon
air=np.zeros((2,N))
for m,a,l in ((50,.4,.20),(57,3.4,.17),(53,6.2,.18),(62,9.0,.12),(64,11.6,.10),(69,13.6,.085)): air+=pad(m,a,18.62,l,m+7,3.4,.40,6)
for m,l in ((50,.16),(57,.13),(62,.085)): air+=pad(m,-6.6,WAKE+.25,l,m+91,1.5,3.0,7)     # the phone waking
op=420*np.exp(np.log(7000/420)*ss(2,18.9,t)**1.5+.22*np.exp(-((t-WAKE)/.9)**2)); air=np.stack([sweep(air[0],op),sweep(air[1],op)]); air*=(.85+2.9*ss(5,18.5,t)**1.3); mixd+=air*1.7; send+=air*1.15
# the icon: the chord it was all leading to. D, A, D, F sharp, A, E: warm, and open
for m,l,d in ((38,.42,0),(45,.30,0),(50,.27,.02),(54,.20,.05),(57,.20,.09),(64,.125,.16),(69,.085,.3),(74,.05,.55)): x=pad(m,BIG-.03+d,22.8,l,m+31,.30+d*2.2,3.4,7,.0045); mixd+=x*2.9; send+=x*2.7
# the hits: a big soft drum in a very big room
def boom(at,lvl,f0,f1,dec,body=1.):
    n=np.clip(t-at,0,None); on=(t>=at); f=f1+(f0-f1)*np.exp(-n*9); ph=2*np.pi*np.cumsum(np.where(on,f,0))/SR; y=np.sin(ph)*np.exp(-n*dec)*on*(1-np.exp(-n*900)); y=np.tanh(y*1.7)
    k=np.sin(ph*2.01)*np.exp(-n*dec*2.6)*on*.5+np.sin(ph*3.1)*np.exp(-n*dec*5)*on*.22; c=flt(noise(N)*np.exp(-n*34)*on,'band',(70,820))*.9; return (y+k*body+c*body)*lvl
for at,l in zip(HIT,(.70,.72,.86,1.0,1.05)): b=boom(at,l,96,36.7,1.75); mixd+=b*.9; far+=b*.80
b=boom(BIG,1.75,132,36.7,.95,1.25); mixd+=b*.95; far+=b*.95
tp=np.clip(t-TAP,0,None); tap=(np.sin(2*np.pi*(1250*tp))*np.exp(-tp*150)*.5+np.sin(2*np.pi*410*tp)*np.exp(-tp*70))*(t>=TAP)*.16; mixd+=tap; send+=tap*.5      # the set, ticked
sub=np.sin(2*np.pi*36.7*t)*ss(BIG,BIG+.02,t)*np.exp(-np.clip(t-BIG,0,None)*.75)*(t>=BIG)*.42; mixd+=sub
# sand: thousands of tiny clicks, thin at first and pouring at the end, moving across from left to right
def sand(den,lvl,lo,hi,pan):
    p=np.clip(den/SR,0,.5); L=(R.random(N)<p)*R.normal(size=N)*R.exponential(1,N); L=flt(L,'band',(lo,hi)); L=L*lvl; return np.stack([L*np.sqrt(1-pan),L*np.sqrt(pan)])
den=70+160*np.exp(-((t+8.5)/1.0)**2)+500*ss(3.6,4.6,t)*(1-ss(4.8,5.8,t))+7200*ss(13.6,18.4,t)**1.4*(1-ss(18.70,19.00,t)); lv=.034+.028*ss(3.2,4.7,t)*(1-ss(4.8,6.0,t))+.085*ss(13.7,17.2,t)
g=sand(den,lv,2100,9800,.25+.5*ss(-9.5,17,t)+.12*np.sin(t*.7))+sand(den*.6,lv*1.1,900,4200,.7-.4*ss(0,17,t)); mixd+=g*.9; send+=g*.6
# the wind of it, rising to the icon, and a hole of quiet just before it lands
wd=noise(N); f=260*np.exp(np.log(5200/260)*ss(13.8,18.95,t)**1.25); w=sweep(wd,f); w=flt(w,'high',160)*(.0+.17*ss(13.8,18.8,t)**2.1)*(1-ss(18.75,19.06,t)); w2=sweep(noise(N),f*.8)*(.14*ss(13.8,18.8,t)**2.1)*(1-ss(18.75,19.06,t)); mixd+=np.stack([w,w2]); send+=np.stack([w,w2])*.35
wh=flt(noise(N),'band',(300,2600)); mixd+=np.stack([wh*np.sqrt(np.clip(1-ss(3.6,5.6,t),0,1)),wh*np.sqrt(ss(3.6,5.6,t))])*.05*np.exp(-((t-4.6)/.5)**2)      # sand going past
# a few high, far-off notes, glass more than piano
def bell(at,m,l,p):
    n=np.clip(t-at,0,None); on=t>=at; f=note(m); y=(np.sin(2*np.pi*f*n)*np.exp(-n*1.5)+.35*np.sin(2*np.pi*f*2.003*n)*np.exp(-n*2.6)+.10*np.sin(2*np.pi*f*4.1*n)*np.exp(-n*5))*on*(1-np.exp(-n*70))*l; return np.stack([y*np.sqrt(1-p),y*np.sqrt(p)])
for at,m,l,p in ((-8.5,81,.050,.35),(-7.8,74,.034,.6),(-4.9,77,.044,.6),(-1.0,81,.046,.4),(-.3,74,.030,.65),(2.5,81,.050,.35),(WAKE,77,.044,.65),(8.22,81,.046,.4),(10.6,76,.040,.62),(13.7,81,.050,.45),(19.25,86,.055,.5),(19.95,81,.040,.32),(20.8,90,.034,.66),(22.55,86,.040,.45),(23.15,81,.034,.6)): x=bell(at,m,l,p); mixd+=x*.9; send+=x*3.0
A,B=hall(3.4,180,7000,1),hall(3.4,180,7000,2); C,D=hall(6.0,45,2600,3,.035),hall(6.0,45,2600,4,.035)
mixd+=np.stack([wet(send[0],A),wet(send[1],B)])*.62; mixd+=np.stack([wet(far[0],C),wet(far[1],D)])*.95
# a little weight taken off underneath, held together, and faded
y=np.stack([flt(c,'high',27) for c in mixd]); lv=np.sqrt(flt((y**2).mean(0),'low',3.2,1).clip(1e-9)); th=np.percentile(lv[int(28.7*SR):int(31.7*SR)],60); gr=np.where(lv>th,(th/lv)**.25,1); y=y*gr; y=y/np.percentile(np.abs(y),99.97)*1.05; y=np.tanh(y)
y*=ss(-9.5,-9.15,t)*(1-ss(24.9,26.75,t)); y=y[:,:int(36.3*SR)]; y*=.89/np.abs(y).max(); w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y.T*32767).astype('<i2').tobytes()); w.close(); print('ok',y.shape)
