"""THREE SCORES IN THE FIRST ADVERT'S WORLD, deep and dark and made from nothing, that nobody could mix up: what you hear first in each is something the others do not have.
   python scores.py NAME film/cues.json out.wav      NAME: chase (it never stops moving) letter (a tune, on one low string) titan (almost nothing, and then enormous)"""
import numpy as np, sys, wave, json
from scipy.signal import butter, sosfilt, fftconvolve
NAME,CUES,OUT=sys.argv[1:4]; CU=json.load(open(CUES)); SR=48000; T=CU['T']+.6; N=int(SR*T); t=np.arange(N)/SR; R=np.random.default_rng(11); HIT=CU['hits']; BIG=CU['big']; END=CU['T']; FX=CU.get('sfx',())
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
def boom(at,lvl,f0,f1,dec,body=1.):
    n=np.clip(t-at,0,None); on=(t>=at); f=f1+(f0-f1)*np.exp(-n*9); ph=2*np.pi*np.cumsum(np.where(on,f,0))/SR; y=np.sin(ph)*np.exp(-n*dec)*on*(1-np.exp(-n*900)); y=np.tanh(y*1.7)
    k=np.sin(ph*2.01)*np.exp(-n*dec*2.6)*on*.5+np.sin(ph*3.1)*np.exp(-n*dec*5)*on*.22; c=flt(noise(N)*np.exp(-n*34)*on,'band',(70,820))*.9; return (y+k*body+c*body)*lvl
def bell(at,m,l,p):
    n=np.clip(t-at,0,None); on=t>=at; f=note(m); y=(np.sin(2*np.pi*f*n)*np.exp(-n*1.5)+.35*np.sin(2*np.pi*f*2.003*n)*np.exp(-n*2.6)+.10*np.sin(2*np.pi*f*4.1*n)*np.exp(-n*5))*on*(1-np.exp(-n*70))*l; return np.stack([y*np.sqrt(1-p),y*np.sqrt(p)])
def sand(den,lvl,lo,hi,pan):
    p=np.clip(den/SR,0,.5); L=(R.random(N)<p)*R.normal(size=N)*R.exponential(1,N); L=flt(L,'band',(lo,hi)); L=L*lvl; return np.stack([L*np.sqrt(1-pan),L*np.sqrt(pan)])
hz=note; mixd=np.zeros((2,N)); send=np.zeros((2,N)); far=np.zeros((2,N))
def add(x,d=1.,s=0.,f=0.,p=.5):
    x=np.stack([x*np.sqrt(1-p),x*np.sqrt(p)])*1.41 if x.ndim==1 else x; mixd.__iadd__(x*d); send.__iadd__(x*s); far.__iadd__(x*f)
quiet=1-.97*ss(BIG-.46,BIG-.12,t)*(1-ss(BIG-.03,BIG-.005,t))                     # the breath before the icon
def put(o,at,y,p=.5):
    i=int(at*SR); n=min(len(y),N-i)
    if i>=0 and n>0: o[0,i:i+n]+=y[:n]*np.sqrt(1-p)*1.41; o[1,i:i+n]+=y[:n]*np.sqrt(p)*1.41
def dig(m,ln,v,br,seed):
    """a bow dug into a low string: short, dark, with some wood in it"""
    r=np.random.default_rng(seed); n=np.arange(int(ln*SR))/SR; f=hz(m); y=0
    for d in (-.0018,.0013,.0031): y=y+sum(np.sin(2*np.pi*h*f*(1+d)*n+r.uniform(0,6))*h**-1.05*np.exp(-h*f/br) for h in range(1,max(3,min(40,int(6000/f)))))
    e=(1-np.exp(-n*130))*(.25+.75*np.exp(-n*9))*np.clip((ln-n)/.05,0,1); return (y*e+flt(r.normal(size=len(n)),'band',(180,1100))*np.exp(-n*60)*.9)*v
def bow(notes,lvl,seed,br=1500):
    """one string played long: it slides a little from note to note, and shakes only once a note has settled.  notes: (start, end, pitch)"""
    r=np.random.default_rng(seed); o=np.zeros((2,N)); f=np.zeros(N); e=np.zeros(N); v=np.zeros(N); f[:]=hz(notes[0][2])
    for a,b,m in notes: f=f*(1-ss(a-.05,a+.07,t))+hz(m)*ss(a-.05,a+.07,t); e=np.maximum(e,ss(a-.06,a+.32,t)*(1-ss(b-.10,b+.22,t))*(.72+.28*np.sin(np.pi*np.clip((t-a)/(b-a),0,1)))); v+=ss(a+.35,a+1.0,t)*(1-ss(b-.1,b,t))
    for k,d in enumerate((-.0016,0,.0019)):
        ph=2*np.pi*np.cumsum(f*(1+d+.0052*np.clip(v,0,1)*np.sin(2*np.pi*(5.1+.17*k)*t+k)))/SR; b=br*(.55+.75*e); y=sum(np.sin(h*ph)*h**-1.0*np.exp(-h*f/b) for h in range(1,15)); y=y+.55*flt(y,'band',(230,330))+.45*flt(y,'band',(420,620))+.03*flt(r.normal(size=N),'band',(900,3500)); p=(.42,.5,.58)[k]; o+=np.stack([y*np.sqrt(1-p),y*np.sqrt(p)])
    return o*e*lvl
def growl(at,m,ln,g,bend=0.,open_=1.):
    """something very large, waking: low voices close together, pushed hard, the mouth opening and shutting"""
    i=np.where((t>=at)&(t<at+ln+2.2))[0]; n=t[i]-at; e=ss(0,.05,n)*(1-ss(ln*.3,ln+1.9,n)); mouth=.18+open_*(np.exp(-((n-.22)/.34)**2)+.25*np.exp(-n*1.1)); o=np.zeros((2,N))
    for q,p,a in ((0,.5,1.),(12,.35,.8),(12.09,.68,.7),(19,.6,.40),(23.9,.3,.30),(24.1,.7,.30)):
        f=hz(m+q)*2**(-bend/12*ss(ln*.35,ln,n)); ph=2*np.pi*np.cumsum(f)/SR+q; y=sum(np.sin(h*ph)/h*np.exp(-h*f/(170+2600*mouth)) for h in range(1,min(50,int(7000/f[0])))); o[0,i]+=y*a*np.sqrt(1-p)*1.4; o[1,i]+=y*a*np.sqrt(p)*1.4
    y=np.tanh(o[:,i]*.62)*e*g; o[:]=0; o[:,i]=y; return o
def suck(to,ln,g,seed):
    """air pulled in, up to a moment, and cut"""
    r=np.random.default_rng(seed); a=to-ln; u=np.clip((t-a)/ln,0,1); x=np.stack([sweep(r.normal(size=N),180*np.exp(np.log(26)*u**1.6)) for _ in (0,1)]); return np.stack([flt(c,'high',140) for c in x])*u**2.6*(t<to)*np.clip((to-t)/.012,0,1)*g
def chord(ms,a,b,lvl,seed,rise=.3,fall=2.6,br=7):
    o=np.zeros((2,N))
    for k,m in enumerate(ms): o+=pad(m,a+k*.03*(rise<1),b,lvl*(1-.075*k),seed+m,rise+(k*.12 if rise<1 else 0),fall,br,.004)
    return o
def pour(g):
    for e in FX:
        if e[0]=='sand':
            a,b=e[1],e[2]; den=(120+7200*ss(a+.4,b-.2,t)**1.4)*ss(a,a+.3,t)*(1-ss(b-.05,b+.2,t)); x=sand(den,.08,2100,9800,.3)+sand(den*.6,.09,900,4200,.65); add(x,g,g*.6)
        if e[0]=='tap': n=np.clip(t-e[1],0,None); add((np.sin(2*np.pi*1250*n)*np.exp(-n*150)*.5+np.sin(2*np.pi*410*n)*np.exp(-n*70))*(t>=e[1])*.16,1,.5)

def chase():
    """G minor. A low string dug eight to the bar from the first second, a second one an answer above it, a drum on the bar; it climbs, stops dead, and lands in B flat with the string still going"""
    best=min(((max(abs(((BIG-h)/(30/b))-round((BIG-h)/(30/b)))*(30/b) for h in HIT),b) for b in np.arange(116,134,.25)),key=lambda q:q[0]); b8=30/best[1]; H=[round((BIG-h)/b8) for h in HIT]; X=np.array([-k for k in H]+[0.]); Y=np.array(HIT+[BIG]); B=lambda k: float(np.interp(k,X,Y)) if X[0]<=k<=0 else (HIT[0]+(k-X[0])*b8 if k<0 else BIG+k*b8)
    ro=(31,31,27,29); lo=np.zeros((2,N)); hi=np.zeros((2,N)); top=np.zeros((2,N)); n0=int(np.ceil((0.05-HIT[0])/b8+X[0]))
    for k in range(n0,24):
        if -1<=k<0: continue
        bar=(k//16)%4 if k<0 else 0; q=k%8; r=ro[bar] if k<0 else 34; pr=float(np.clip((k-X[0])/(-X[0]),0,1)) if k<0 else 1; fade=1 if k<0 else np.exp(-k*.10); ac=1.35 if q in(0,3,6) else .8
        put(lo,B(k),dig(r+(12 if q in(3,6) else 0),.34,(.30+.42*pr)*ac*fade,220+950*pr**1.5,k&1023),.42+.16*(k%2))
        if k>=X[1] or k>=0:
            tri=((43,46,50,53),(43,46,50,55),(39,43,46,51),(41,45,48,53))[bar] if k<0 else (46,50,53,58)
            put(hi,B(k),dig(tri[(0,2,1,3,2,1,3,2)[q]]+12,.26,(.12+.20*pr)*ac*fade,600+2300*pr**1.4,k+3000),.26 if k%2 else .74)
        if (k>=X[3] or k>=0): put(top,B(k+.5),dig(((43,46,50,53),(43,46,50,55),(39,43,46,51),(41,45,48,53))[bar][(3,2,1,2)[k%4]]+24 if k<0 else (70,74,77,74)[k%4],.2,(.08+.10*pr)*fade,2600,k+6000),.5+.3*(-1)**k)
        if k%8==0 and X[1]<=k<-1: b=boom(B(k),.30+.30*pr,92,hz(r) if hz(r)>32 else 49,3.4); add(b,.9,0,.5)
        if k%8 in(5,) and X[3]<=k<-1: b=boom(B(k),.22,110,60,6); add(b,.9,0,.4)
    add(lo*quiet,.62,.25,.05); add(hi*quiet,.62,.40,.10); add(top*quiet,.62,.5,.1)
    air=np.zeros((2,N))
    for m,a in ((55,HIT[2]),(58,HIT[2]),(62,HIT[3]),(67,HIT[4]),(70,HIT[4]+2.4)): air+=pad(m,a,BIG-.62,.11,m,2.2,.3,7)
    op=600*np.exp(np.log(12)*ss(HIT[2],BIG-.4,t)); add(np.stack([sweep(c,op) for c in air])*(1+1.5*ss(HIT[3],BIG,t)),1.5,.9)
    for at,l in zip(HIT,(.45,.6,.7,.85,.9)): add(boom(at,l,100,49,2.2),.9,0,.7)
    add(suck(BIG-.42,2.6,.34,4),1,.3); add(chord((34,46,53,58,62,65,70,74),BIG-.02,END-3.6,.34,31),1.25,1.1); add(boom(BIG,1.6,132,43.65,1.1,1.2),.95,0,.9); pour(.7)

def letter():
    """D flat, the warm one. One low string sings the whole way over held chords that turn under it; no drum at all until the icon"""
    a=.35; W=[a]+[HIT[1],HIT[2],HIT[3],HIT[4],BIG-.5]; mid=lambda i,u: W[i]+(W[i+1]-W[i])*u
    ch=[((34,41,49,53),(30,42,49,53)),((37,44,49,53),),((32,44,48,51),),((30,42,46,53),(34,41,49,56)),((30,42,49,54),(32,44,51,54))]                      # B flat minor, G flat; D flat; A flat; G flat, B flat minor; G flat, A flat
    for i,c in enumerate(ch):
        for k,ms in enumerate(c):
            x0,x1=mid(i,k/len(c)),mid(i,(k+1)/len(c)); x=chord(ms,x0-.35,x1-.25,.20,60+i*7+k,1.3 if i or k else 1.0,1.3 if x1<BIG-1 else .3,6); op=420+(i/4)**1.5*2600+k*200; add(np.stack([flt(c_,'low',op,1) for c_ in x])*quiet,1.0+.30*i,.55)
    tune=[[(0,.22,53),(.22,.36,56),(.36,.62,58),(.62,.80,56),(.80,1.,53)],[(0,.42,56),(.42,.62,61),(.62,1.,60)],[(0,.36,60),(.36,.62,58),(.62,1.,56)],[(0,.30,58),(.30,.52,61),(.52,1.,65)],[(0,.26,66),(.26,.50,65),(.50,.72,63),(.72,1.,68)]]
    line=[(mid(i,p)+.25*(i==0 and k==0),mid(i,q),m) for i,s in enumerate(tune) for k,(p,q,m) in enumerate(s)]; add(bow([(a_,b_,m-12) for a_,b_,m in line],.105,5)*quiet*(1+.15*ss(HIT[3],BIG,t)),1.0,.85)
    add(bow([(a_,b_,m) for a_,b_,m in line if a_>=HIT[3]-.1],.060,6,2400)*quiet,1.0,1.0)
    for at,m,l,p in ((HIT[1],80,.045,.4),(HIT[2],84,.040,.6),(HIT[3],77,.045,.35),(HIT[4],82,.05,.6),(BIG+.05,89,.05,.5),(BIG+1.6,85,.04,.35),(BIG+3.4,92,.03,.65)): x=bell(at,m,l,p); add(x,.8,2.6)
    fin=[(BIG,BIG+2.4,65),(BIG+2.4,BIG+3.6,68),(BIG+3.6,END-1.2,65)]; add(bow(fin,.10,7,2200),1.0,1.0); add(bow([(p,q,m-12) for p,q,m in fin],.085,8),1.0,.8)
    add(chord((25,37,44,49,53,56,60,63),BIG-.03,END-3.4,.36,31),1.5,1.5); add(boom(BIG,1.1,110,34.6,1.0,1.),.9,0,1.0); add(suck(BIG-.42,3.2,.16,4),1,.4); pour(.6)

def titan():
    """E. Nothing holds it together but the room: a hush, a breath pulled in, something enormous, and its tail falling away, five times, each closer and larger; then the sun comes up"""
    hush=np.stack([flt(R.normal(size=N),'band',(70,420)) for _ in (0,1)])*.032*(1+.5*np.sin(.9*t)); add(hush*quiet,1,.5)
    for i,h in enumerate(HIT):
        g=(.50,.55,.66,.80,.85)[i]; m=(28,28,27,31,28)[i]; add(suck(h-.02,(.75,2.6,2.0,2.2,2.2)[i],.20+.05*i,20+i),1,.3); add(growl(h,m,1.7+.15*i,.34*g/.6,1.0 if i%2==0 else 0.,.55+.13*i),1,.25,.65); add(boom(h,1.25*g/.6*.8,150,hz(m) if hz(m)>38 else 38.9,1.35,1.2),.95,0,1.0)
        n=np.clip(t-h,0,None); y=sum(a*np.sin(2*np.pi*f*n+k)*np.exp(-n*d) for k,(f,a,d) in enumerate(((207,1,.9),(311,.8,1.1),(493,.6,1.5),(782,.4,2.1),(1240,.25,3.))))*(1-np.exp(-n*500))*(t>=h); add(y,.018*g/.6,.10,.10,.35+.3*(i%2))
        if i<4: add(boom(h+(HIT[i+1]-h)*.52,.42*g,95,41.2,2.2,.9),.9,0,.9)                                                     # it answers itself, further off
    for j in range(9): u=j/8; at=HIT[4]+1.5+(BIG-.62-HIT[4]-1.5)*(1-(1-u)**1.6); add(boom(at,.22+.42*u,100,46,4.2,.9),.9,0,.55)                    # and then it runs
    add(suck(BIG-.42,3.0,.40,5),1,.3); add(growl(BIG,28,2.6,.62,0.,1.25),1,.3,.7); add(boom(BIG,2.0,170,41.2,.8,1.3),.95,0,1.1); add(boom(BIG+2.6,.7,110,41.2,1.2),.9,0,1.0)
    add(chord((40,47,52,59,64,66,71,76),BIG+.10,END-3.2,.36,31,.9),1.35,1.5); pour(.9)

dict(chase=chase,letter=letter,titan=titan)[NAME]()
A,B_=hall(3.4,180,7000,1),hall(3.4,180,7000,2); F1,F2=hall(6.0,45,2600,3,.035),hall(6.0,45,2600,4,.035)
mixd+=np.stack([wet(send[0],A),wet(send[1],B_)])*.62; mixd+=np.stack([wet(far[0],F1),wet(far[1],F2)])*.95
y=np.stack([flt(c,'high',27) for c in mixd]); lv=np.sqrt(flt((y**2).mean(0),'low',3.2,1).clip(1e-9)); th=np.percentile(lv[int(BIG*SR):int((BIG+3)*SR)],60); y=y*np.where(lv>th,(th/lv)**.25,1); y=np.tanh(y/np.percentile(np.abs(y),99.97)*1.05)
y*=ss(0,.2,t)*(1-ss(END-1.9,END-.05,t)); y=y[:,:int(CU['T']*SR)]; y*=.89/np.abs(y).max(); w=wave.open(OUT,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y.T*32767).astype('<i2').tobytes()); w.close(); print(NAME,'ok')
