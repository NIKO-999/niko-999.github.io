"""THE FIRST ADVERT'S SOUND, WITH OTHER MUSIC IN IT. The same voices, drum, sand, glass and rooms, the same quiet before the icon; what changes is the notes, where they go, and what they come home to.
   python deep.py NAME film/cues.json out.wav      NAME: first tide road heart"""
import numpy as np, sys, wave, json
from scipy.signal import butter, sosfilt, fftconvolve
NAME,CUES,OUT=sys.argv[1:4]; C=json.load(open(CUES)); SR=48000; OFF=C['big']-19.2; T=C['T']+.6; N=int(SR*T); t=np.arange(N)/SR-OFF; R=np.random.default_rng(11)      # the clock is the first advert's: the icon is at 19.2
HIT=[h-OFF for h in C['hits']]; BIG=19.2; FX=C.get('sfx',()); TAP=[e[1]-OFF for e in FX if e[0]=='tap']; AIR=[e[1]-OFF for e in FX if e[0]=='air']; A0=-OFF; END=C['T']-OFF
f1=lambda m:440*2**((m-69)/12)
# low: the deep note from each hit on, one for each and the last for the icon. chord: the strings, the same way. home: the icon's chord. top: a high line, a note a hit. glass: the small far notes
S=dict(
 # the first advert's own: D all the way, and home to D major
 first=dict(low=(26,)*6,chord=((50,57),(50,57,53),(50,57,53,62),(50,57,53,62,64),(50,57,53,62,64,69)),home=(38,45,50,54,57,64,69,74),top=(),glass=(81,74,77,81,76,81),after=(86,81,90,86,81)),
 # TIDE. It hangs on C, dark and wide, and the icon lifts it a fourth, to F: like a door opening
 tide=dict(low=(24,24,24,24,24,29),chord=((48,55),(48,55,63),(48,56,60,63),(48,56,60,65),(48,55,58,64,70)),home=(41,48,53,57,60,64,67,72),top=(),glass=(79,72,74,75,77,76),after=(84,81,88,84,81)),
 # ROAD. The deep note walks: A, F, C, G, F, and home to C. The saddest at the start and the widest at the end
 road=dict(low=(33,29,24,31,29,24),chord=((52,57,60),(53,57,60,64),(55,60,64),(55,59,62,67),(53,57,60,65,69)),home=(36,43,48,55,59,62,64,72),top=(),glass=(76,72,81,76,79,81),after=(84,79,88,83,79)),
 # HEART. E, and under it a heart, two soft beats and a rest, that quickens; over it one line of strings that climbs a step at every hit
 heart=dict(low=(28,)*6,chord=((52,59),(52,59,55),(52,59,55),(52,59,60),(52,59,57,64)),home=(40,47,52,56,59,66,71,76),top=(67,69,71,72,75),glass=(79,76,78,83,84,83),after=(88,83,92,88,83),beat=1),
)[NAME]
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
mixd=np.zeros((2,N)); send=np.zeros((2,N)); far=np.zeros((2,N)); CUT=[A0-1.2]+HIT[1:]+[18.62]
quiet=1-.90*ss(18.75,19.10,t)*(1-ss(19.195,19.23,t))
# the deep note. The octaves are there because a phone's speaker cannot play the bottom one
low=S['low']; i=0
while i<6:
    j=i
    while j+1<6 and low[j+1]==low[i]: j+=1
    a=A0-1.2 if i==0 else (HIT+[BIG])[i]-(.5 if i<5 else .02); b=END-1.9 if j==5 else (HIT+[BIG])[j+1]-(.4 if j<4 else .15)
    for o,l,br in ((0,.92,5),(12,.66,8),(19,.30,14),(24,.15,14)):
        m=low[i]+o; x=pad(m,a,b,l,m+i,2.6 if i==0 else .9 if i<5 else .10,1.6 if j==5 else .9,br,.0018); x*=(.60+.40*ss(6,18.6,t))*quiet; mixd+=x; send+=x*.20
    i=j+1
# a slow breath of dark strings that opens all the way to the icon: a note that stays is held, never struck again
air=np.zeros((2,N)); ch=S['chord']; lv={0:.20,1:.17,2:.15,3:.12,4:.10,5:.085}
for m in sorted({m for c in ch for m in c}):
    k=0
    while k<5:
        if m not in ch[k]: k+=1; continue
        e=k
        while e+1<5 and m in ch[e+1]: e+=1
        air+=pad(m,A0+.3 if k==0 else HIT[k]-.35,18.62 if e==4 else HIT[e+1]-.35,lv[min(5,ch[k].index(m))]*(1.1 if m<60 else .95),m+7+k,3.4 if k==0 else 2.0,.40 if e==4 else 1.7,6); k=e+1
for z,m in enumerate(S['top']): air+=pad(m,HIT[z]-.1,18.62 if z==4 else HIT[z+1],.10,m+50,1.6,.4 if z==4 else 1.0,6)
op=420*np.exp(np.log(7000/420)*ss(2,18.9,t)**1.5+sum(.26*np.exp(-((t-h-.9)/.9)**2) for h in HIT[:3])); air=np.stack([sweep(air[0],op),sweep(air[1],op)]); air*=(1.0+2.75*ss(5,18.5,t)**1.3); mixd+=air*1.7; send+=air*1.15
# the icon: the chord it was all leading to, warm and open
for m,l,d in zip(S['home'],(.42,.30,.27,.20,.20,.125,.085,.05),(0,0,.02,.05,.09,.16,.3,.55)): x=pad(m,BIG-.03+d,END-4,l,m+31,.30+d*2.2,3.4,7,.0045); mixd+=x*2.9; send+=x*2.7
# the hits: a big soft drum in a very big room
def boom(at,lvl,f0,f1,dec,body=1.):
    n=np.clip(t-at,0,None); on=(t>=at); f=f1+(f0-f1)*np.exp(-n*9); ph=2*np.pi*np.cumsum(np.where(on,f,0))/SR; y=np.sin(ph)*np.exp(-n*dec)*on*(1-np.exp(-n*900)); y=np.tanh(y*1.7)
    k=np.sin(ph*2.01)*np.exp(-n*dec*2.6)*on*.5+np.sin(ph*3.1)*np.exp(-n*dec*5)*on*.22; c=flt(noise(N)*np.exp(-n*34)*on,'band',(70,820))*.9; return (y+k*body+c*body)*lvl
for at,l,m in zip(HIT,(.70,.72,.86,1.0,1.05),low): b=boom(at,l,96,f1(m) if f1(m)>32 else 36.7,1.75); mixd+=b*.9; far+=b*.80
g0=f1(low[5]) if f1(low[5])>32 else 36.7; b=boom(BIG,1.75,132,g0,.95,1.25); mixd+=b*.95; far+=b*.95
if S.get('beat'):
    at=HIT[0]+1.5; gap=1.62
    while at<18.2:
        near=min(abs(at-h) for h in HIT); q=(.10+.17*float(ss(HIT[1],18,at)))*(near>.45)
        for d,k in ((0,1.),(.27,.72)): b=boom(at+d,q*k,74,41.2,5.2,.7); mixd+=b*.9; far+=b*.5
        at+=gap; gap=max(.86,gap*.955)
for TP in TAP: tp=np.clip(t-TP,0,None); tap=(np.sin(2*np.pi*(1250*tp))*np.exp(-tp*150)*.5+np.sin(2*np.pi*410*tp)*np.exp(-tp*70))*(t>=TP)*.16; mixd+=tap; send+=tap*.5
sub=np.sin(2*np.pi*g0*t)*ss(BIG,BIG+.02,t)*np.exp(-np.clip(t-BIG,0,None)*.75)*(t>=BIG)*.42; mixd+=sub
# sand: thousands of tiny clicks, thin at first and pouring at the end, moving across from left to right
def sand(den,lvl,lo,hi,pan):
    p=np.clip(den/SR,0,.5); L=(R.random(N)<p)*R.normal(size=N)*R.exponential(1,N); L=flt(L,'band',(lo,hi)); L=L*lvl; return np.stack([L*np.sqrt(1-pan),L*np.sqrt(pan)])
den=70+160*np.exp(-((t-HIT[0])/1.0)**2)+7200*ss(13.6,18.4,t)**1.4*(1-ss(18.70,19.00,t)); lv=.034+.085*ss(13.7,17.2,t)
g=sand(den,lv,2100,9800,.25+.5*ss(A0,17,t)+.12*np.sin(t*.7))+sand(den*.6,lv*1.1,900,4200,.7-.4*ss(0,17,t)); mixd+=g*.9; send+=g*.6
# the wind of it, rising to the icon, and a hole of quiet just before it lands
wd=noise(N); f=260*np.exp(np.log(5200/260)*ss(13.8,18.95,t)**1.25); w=sweep(wd,f); w=flt(w,'high',160)*(.0+.17*ss(13.8,18.8,t)**2.1)*(1-ss(18.75,19.06,t)); w2=sweep(noise(N),f*.8)*(.14*ss(13.8,18.8,t)**2.1)*(1-ss(18.75,19.06,t)); mixd+=np.stack([w,w2]); send+=np.stack([w,w2])*.35
for q in AIR: wh=flt(noise(N),'band',(300,2600)); mixd+=np.stack([wh*np.sqrt(1-ss(q-.9,q+.9,t)),wh*np.sqrt(ss(q-.9,q+.9,t))])*.034*np.exp(-((t-q)/.5)**2)
# a few high, far-off notes, glass more than piano
def bell(at,m,l,p):
    n=np.clip(t-at,0,None); on=t>=at; f=note(m); y=(np.sin(2*np.pi*f*n)*np.exp(-n*1.5)+.35*np.sin(2*np.pi*f*2.003*n)*np.exp(-n*2.6)+.10*np.sin(2*np.pi*f*4.1*n)*np.exp(-n*5))*on*(1-np.exp(-n*70))*l; return np.stack([y*np.sqrt(1-p),y*np.sqrt(p)])
G=S['glass']; A=S['after']
for at,m,l,p in [(HIT[0]+.05,G[0],.050,.35),(HIT[0]+.75,G[1],.034,.6),((HIT[0]+HIT[1])/2,G[2],.044,.6),(HIT[1]+.02,G[3],.046,.4),(HIT[1]+.72,G[1],.030,.65),(HIT[2],G[3],.050,.35),(HIT[3],G[4],.046,.4),(HIT[3]+1.9,G[4],.036,.62),(HIT[4],G[5],.050,.45),(19.25,A[0],.055,.5),(19.95,A[1],.040,.32),(20.8,A[2],.034,.66),(22.55,A[3],.040,.45),(23.15,A[4],.034,.6)]: x=bell(at,m,l,p); mixd+=x*.9; send+=x*3.0
A,B=hall(3.4,180,7000,1),hall(3.4,180,7000,2); F1,F2=hall(6.0,45,2600,3,.035),hall(6.0,45,2600,4,.035)
mixd+=np.stack([wet(send[0],A),wet(send[1],B)])*.62; mixd+=np.stack([wet(far[0],F1),wet(far[1],F2)])*.95
# a little weight taken off underneath, held together, and faded
y=np.stack([flt(c,'high',27) for c in mixd]); lv=np.sqrt(flt((y**2).mean(0),'low',3.2,1).clip(1e-9)); th=np.percentile(lv[int((OFF+19.2)*SR):int((OFF+22.2)*SR)],60); gr=np.where(lv>th,(th/lv)**.25,1); y=y*gr; y=y/np.percentile(np.abs(y),99.97)*1.05; y=np.tanh(y)
y*=ss(A0,A0+.35,t)*(1-ss(END-1.9,END-.05,t)); y=y[:,:int(C['T']*SR)]; y*=.89/np.abs(y).max(); w=wave.open(OUT,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y.T*32767).astype('<i2').tobytes()); w.close(); print(NAME,'ok')
