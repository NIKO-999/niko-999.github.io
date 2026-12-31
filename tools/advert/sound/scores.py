"""FIVE SCORES, none of them like another, each written round a film's own moments (its cues.json).   python scores.py NAME film/cues.json out.wav      NAME: piano clock drums choir night
Beat 0 is the icon. Bars are counted back from it, so whatever the film, the last chord before it is the one that wants to go home."""
import sys,json; from band import *
def bars(K,n):
    """the bars before the icon, the first of them cut short by the start: (first beat, how many bars from the end)"""
    a=K.first(); o=[]; b=-n; i=1
    while b+n>a: o.append((b,i)); b-=n; i+=1
    return o[::-1]
lerp=lambda x,a,b,p,q:p+(q-p)*float(np.clip((x-a)/(b-a),0,1))

def piano(C):
    """FIRST LIGHT. A piano by itself in a quiet room, then a cello, then everybody. E flat, warm, about 76. No drum until the icon."""
    s=Mix(C,2); K=Clock(C,68,86); c=K.cue; L=[(43,51,55,58,63),(36,48,51,55,60),(32,48,51,56,60),(41,48,53,56,60),(46,50,53,58,62)]; order=[1,2,3,4]       # E flat; C minor, A flat, F minor, B flat
    lh=[];rh=[];ce=[];va=[];vi=[];ba=[];ho=[]; tune={1:(67,65,63,62),2:(63,60,63,67),3:(68,67,65,60),4:(65,62,70,74)}
    for a,i in bars(K,4):
        k=order[(-i)%4]; ch=L[k]; x=lerp(a,c[0],-4,0,1); pat=(0,2,3,4,3,2,3,2)
        for j,p in enumerate(pat):
            b=a+j*.5
            if b<c[0] or b>-.6: continue
            m=ch[p]; lh.append((K(b),(2.2 if j==0 else 1.1)*K.b,m,.40+.20*x+(.07 if j==0 else 0)))
            if j==0: lh.append((K(b),3.8*K.b,m-12 if m>40 else m,.24+.28*x))
        for j,m in enumerate(tune[k]):
            b=a+j
            if b<c[0]+(0 if j==0 else 4) or b>-.6: continue
            if a<c[1]-1 and j in(1,3): continue
            rh.append((K(b)+.012,1.9*K.b,m+12,.48+.20*x+(.06 if j==0 else 0)))
            if a>=c[3]-1: rh.append((K(b)+.02,1.9*K.b,m+24,.22+.26*x))
        e=min(a+4.15,-.55)
        if e>c[1]: ce.append((K(max(a,c[1])),K(e)-K(max(a,c[1])),{1:55,2:51,3:56,4:58}[k],.5+.3*x))
        if e>c[2]:
            q=max(a,c[2]); va+=[(K(q),K(e)-K(q),m,.45+.3*x) for m in ch[1:4]]; ba.append((K(q),K(e)-K(q),ch[0]-(12 if ch[0]>40 else 0),.5+.3*x))
        if e>c[3]:
            q=max(a,c[3]); vi+=[(K(q),K(e)-K(q),m+12,.45+.35*x) for m in ch[2:]]+[(K(q),K(e)-K(q),tune[k][0]+24,.5+.3*x)]
        if e>c[4]: q=max(a,c[4]); ho+=[(K(q),K(e)-K(q),m,.5+.3*x) for m in (ch[1],ch[3])]
    B=C['big']; end=C['out'][1]-B+1
    ha=[(K(-2.0+j*.125),1.5,m,.35+.03*j) for j,m in enumerate((46,53,58,62,65,70,74,77,82,86,89,94))]
    lh+=[(B,6,m,.80) for m in (27,39,46,51)]; rh+=[(B+.01,5,m,.82) for m in (58,63,67,70,75,79)]
    for j,(b,m) in enumerate(((2,82),(3,79),(4,75),(6,74),(7,70),(8,75))): rh.append((K(b),3,m,.42-.04*j)); 
    lh+=[(K(4),4,m,.36) for m in (32,44,51)]+[(K(8),4,m,.32) for m in (27,39,46)]
    for n,o in ((va,(51,55,58,63)),(vi,(70,75,79,87)),(ba,(27,39)),(ho,(51,58,63,67)),(ce,(39,46,58))): n+=[(B-.02,end,m,.8) for m in o]
    up=lambda x:np.interp(x,[C['hits'][1],C['hits'][3],C['big']-.7,B,B+2,B+5,C['T']],[.55,.66,.98,1,.82,.6,.4])
    s.play(0,0,lh,-19,.42,.10,.46,eq=lambda x:np.stack([flt(q,'low',5200,1) for q in x])); s.play(0,0,rh,-16,.50,.14,.55,eq=lambda x:np.stack([flt(q,'low',6500,1) for q in x]))
    s.play(40,49,ce,-18.5,.4,.25,.60,up); s.play(30,49,va,-23,.4,.3,.55,up); s.play(20,49,vi,-20,.4,.35,.40,up); s.play(50,49,ba,-20,.3,.2,.6,up); s.play(0,60,ho,-24,.3,.5,.42,up); s.play(0,46,ha,-24,.6,.2,.35)
    s.play(0,47,[(B,3,39,.75)],-21,.2,.6,hole=False); s.sub(B,95,38.9,1.1,.26,.5); s.film(); return s,K,dict(lufs=-17,room=(2.2,4.6),wet=(.55,.55),dark=4200)

def clock(C):
    """RUNNING OUT. A clock, and strings that never stop: each cue puts another row of the orchestra on top. C minor, 119, and it lands in C major."""
    s=Mix(C,3); K=Clock(C,112,126); c=K.cue; ch=[(48,51,55,60),(44,51,56,60),(41,53,56,60),(43,50,55,59)]; B=C['big']; end=C['out'][1]-B+1   # C minor, A flat, F minor, G
    vla=[];cel=[];vio=[];bas=[];bow=[];brs=[];trp=[];tim=[]; a0=K.first()
    for j in range(int(-a0*2)+1):
        b=a0+j*.5
        if K(b)>.15 and b<-.5: s.tick(float(K(b)),.20 if j%2==0 else .12,(2350,1800)[j%2],.42+.16*(j%2))
    for b in (1,2,3,4,5,6,7,8,9,10,11,12): s.tick(float(K(b)),.16*np.exp(-b*.12),(2350,1800)[b%2],.5)
    for a,i in bars(K,8):
        h=ch[(-i)%4]; x=lerp(a,c[0],-8,0,1)
        for j in range(32):
            b=a+j*.25
            if b<c[0] or b>-.8: continue
            m=h[(0,2,1,2,3,2,1,2)[j%8]]; ac=.18 if j%8 in(0,3,6) else 0
            vla.append((K(b),.15,m+12,.34+.30*x+ac))
            if b>=c[2]: vio.append((K(b),.14,h[(3,2,3,1,3,2,3,2)[j%8]]+24,.32+.34*x+ac))
            if b>=c[3] and j%2==0: vio.append((K(b),.2,h[(3,2,1,2)[j//2%4]]+36-(12 if h[(3,2,1,2)[j//2%4]]>58 else 0),.40+.3*x))
        for j in range(16):
            b=a+j*.5
            if c[1]<=b<-.8: cel.append((K(b),.22,h[0]-(12 if j%4 else 0),.50+.32*x+(.12 if j%4==0 else 0)))
        q=max(a,c[0]); e=min(a+8.1,-.8)
        if e>q: bas.append((K(q),K(e)-K(q),h[0]-12,.55+.3*x))
        q=max(a,c[2])
        if e>q: bow+=[(K(q),K(e)-K(q),m+12,.5+.3*x) for m in h[1:]]
        q=max(a,c[3])
        if e>q: brs+=[(K(q),K(e)-K(q),m,.55+.3*x) for m in (h[0],h[2],h[3])]
        if a>=c[4]-4: trp+=[(K(a+d),K(a+d+l)-K(a+d),m,.62) for d,l,m in ((0,3,h[3]+12),(3,1,h[2]+12),(4,3.2,h[1]+24 if h[1]<56 else h[1]+12)) if a+d+l<-.7]
    for j in range(28): b=-7.9+j*.25; tim.append((K(b),.3,43,.25+.55*j/28))
    for z,q in enumerate(C['hits']): 
        s.play(0,58,[(q,1.6,36,.8),(q,1.6,43,.7),(q,1.6,24,.8)],-24+1.6*z,.2,.5,.55,hole=False)
    end_=[(B-.02,end,m,.95) for m in (48,55,60,64)]; brs+=end_; trp+=[(B,end*.7,m,.8) for m in (67,72,76)]; bow+=[(B-.02,end,m,.9) for m in (72,76,79,84)]; bas+=[(B-.02,end,m,.95) for m in (24,36)]; tim+=[(B,4,36,1.)]
    for j in range(36): b=j*.25; vla.append((K(b)+.001,.15,(72,79,76,79,84,79,76,79)[j%8]-12,.62*np.exp(-j*.055)+.05))
    up=lambda x:np.interp(x,[0,C['hits'][2],B-.8,B,B+1.5,B+5,C['T']],[.45,.62,1,1,.8,.55,.35]); spic=lambda x:x*1.0
    s.play(30,48,vla,-18,.35,.12,.58); s.play(20,48,vio,-19,.35,.14,.36); s.play(40,48,cel,-17,.3,.14,.64); s.play(50,49,bas,-20,.25,.2,.58,up); s.play(20,49,bow,-22,.35,.3,.42,up)
    s.play(0,57,brs,-18,.25,.42,.56,up); s.play(0,60,trp,-18.5,.25,.5,.40,up); s.play(0,47,tim,-21,.25,.5,.5); s.play(128,48,[(B,4,57,.9),(B,4,36,1.)],-18,.3,.4,hole=False); s.sub(B,125,32.7,1.0,.42,.55); s.film()
    return s,K,dict(lufs=-15.5,room=(1.9,3.8),wet=(.42,.5),dark=3600)

def drums(C):
    """THE PACK. Big hand drums in a big room, a blast of low brass on every cue, a scrape of metal. E minor, 92, twelve to the bar. The heaviest of them."""
    s=Mix(C,4); K=Clock(C,84,102); c=K.cue; B=C['big']; end=C['out'][1]-B+1; tk=[];lo=[];tm=[];st=[];hi=[]; sixth=1/3
    A=[(0,1.),(1,.55),(1+sixth*2,.6),(2,.95),(3,.5),(3+sixth,.55),(3+sixth*2,.7)]; F=[(j*sixth,.35+.25*(j%3==0)) for j in range(12)]
    for a,i in bars(K,4):
        x=lerp(a,c[1],-4,.40,.72)
        for d,v in A:
            b=a+d
            if c[1]<=b<-.7: tk.append((K(b),.8,(45,45,48,43,45,48,50)[[q[0] for q in A].index(d)],v*x)); 
            if c[1]<=b<-.7 and v>.9: lo.append((K(b),1.2,36,v*x))
        for d,v in F:
            b=a+d
            if c[3]<=b<-.7: tm.append((K(b),.5,(43,47,50,47)[int(d*3)%4],v*x*1.15))
            if c[4]<=b<-.7: tk.append((K(b),.4,57,v*x*.9))
        if c[0]<=a<c[1]: lo+=[(K(a),1.5,36,.55),(K(a+1),1.5,36,.32)]
    for j in range(9): b=-3+j*sixth; lo.append((K(b),.5,36,.5+.055*j)) if b<-.5 else None
    # strings shaking, and climbing a step at each cue
    N=[52,55,59,62,64]
    for z,q in enumerate(c):
        e=c[z+1] if z<4 else -.55; st+=[(K(q),K(e)-K(q)+.1,m,.5+.09*z) for m in (N[z],N[z]+12)]
        if z>=2: hi+=[(K(q),K(e)-K(q)+.1,m,.45+.08*z) for m in (N[z]+24,N[z]+17 if z!=3 else N[z]+16)]
    if 1:
        q=c[4]; e=-.55; w=(e-q)/4
        for j,m in enumerate((76,78,79,81)): hi.append((K(q+j*w),K(q+(j+1)*w)-K(q+j*w)+.05,m+7 if j<3 else m+7,.8))
    for z,q in enumerate(C['hits']): s.horn(q,(28,28,31,24,28)[z],1.5+.12*z,.20+.045*z,.75+.12*z); s.sub(q,110,41.2,2.2,.16+.04*z,.4)
    s.horn(B,28,3.2,.42,1.25,hole=False); s.sub(B,140,41.2,1.0,.55,.6); s.rise(C['hits'][4]+.4,B-.30,.30)
    # metal
    for q in C['hits'][1:]+[B]:
        n=np.clip(s.t-q,0,None); y=sum(a*np.sin(2*np.pi*f*n+i)*np.exp(-n*d) for i,(f,a,d) in enumerate(((311,1,1.6),(467,.8,1.9),(733,.7,2.3),(1187,.5,3.1),(1913,.35,4.2),(2741,.25,6.))))*(1-np.exp(-n*900))*(s.t>=q); s.add(y,.035 if q!=B else .06,.3,.8,.62,hole=False)
    lo+=[(B,3,36,1.),(B+.004,3,35,1.),(K(4),3,36,.6),(K(4+2*sixth),3,36,.35),(K(8),3,36,.4)]; tk+=[(B,3,43,1.),(B+.01,3,45,1.),(K(4),2,43,.55),(K(8),2,43,.35)]
    st+=[(B-.02,end,m,.85) for m in (40,52,59)]; up=lambda x:np.interp(x,[0,2,C['hits'][2],B-.6,B,B+2,C['T']],[.45,.50,.65,1,1,.7,.4])
    s.play(0,116,tk,-12,.30,.42,.45); s.play(128,48,lo,-14,.25,.55,.5); s.play(0,117,tm,-17,.3,.4,.62); s.play(40,44,st,-21,.3,.3,.58,up); s.play(20,44,hi,-20,.35,.35,.40,up); s.play(40,49,[(B-.02,end,m,.9) for m in (40,47,52)],-20,.3,.4,.55,up); s.play(0,52,[(B,end,m,.9) for m in (52,59,64,71)],-20,.3,.7,.5,up); s.play(128,48,[(B,5,57,1.),(B,5,49,.9)],-18,.3,.5,.45); s.film()
    return s,K,dict(lufs=-15,room=(1.6,4.6),wet=(.45,.62),dark=3000)

def choir(C):
    """CATHEDRAL. A pipe organ going round in threes, voices with no words, one bell on each cue. G minor, 100, and up into B flat. It swells; it never hits until the icon."""
    s=Mix(C,5); K=Clock(C,92,112); c=K.cue; B=C['big']; end=C['out'][1]-B+1; ch=[(43,50,55,58,62),(39,51,55,58,63),(48,51,55,60,63),(41,53,57,60,65)]      # G minor, E flat, C minor, F
    org=[];ped=[];oo=[];aa=[];hi=[];stg=[];bl=[]
    for a,i in bars(K,6):
        h=ch[(-i)%4]; x=lerp(a,c[0],-6,0,1)
        for j in range(12):
            b=a+j*.5
            if b<c[0]-3 or b>-.7: continue
            org.append((K(b),.62*K.b,h[(1,3,4,2,3,4)[j%6]]+12,.7)); 
            if b>=c[2]: org.append((K(b),.62*K.b,h[(4,2,3,4,3,2)[j%6]]+24,.7))
        e=min(a+6.05,-.6); on=lambda z:max(a,z)
        if e>on(c[0]): ped.append((K(on(c[0])),K(e)-K(on(c[0])),h[0]-(12 if h[0]>40 else 0),.8))
        for z,l,o in ((c[1],oo,(h[1],h[2],h[4])),(c[2],stg,(h[0],h[1],h[2],h[3])),(c[3],aa,(h[1],h[2],h[3],h[4])),(c[3],hi,(h[3]+12,h[4]+12))):
            q=on(z)
            if e>q+.5: l+=[(K(q)-.05,K(e)-K(q)+.25,m,.55+.35*x) for m in o]
    for z,q in enumerate(C['hits']): bl.append((q,5,[m for a,i in bars(K,6) if a<=c[z]+.1 for m in ch[(-i)%4]][-1 if z%2 else -2]+(12 if z>3 else 0),.46+.08*z))       # a note of whatever chord it falls on
    s.reverse(B-.30,2.6,.55,(58,65,70,74,77))
    fin=(46,53,58,62,65); org+=[(B,end,m,.8) for m in (58,65,70,74,77,82)]; ped+=[(B,end,m,1.) for m in (22,34)]; aa+=[(B-.05,end,m,1.) for m in fin]; hi+=[(B-.05,end,m,1.) for m in (70,74,77,82)]; stg+=[(B-.05,end,m,.95) for m in (34,46,53,58,62)]; bl+=[(B,6,70,.95),(K(6),5,77,.4),(K(9),5,82,.3)]
    sw=lambda x:np.interp(x,[0,1.0,C['hits'][1],C['hits'][3],B-.7,B,B+2.5,B+5,C['T']],[.60,.64,.66,.74,1,1,.85,.6,.35]); so=lambda lo:(lambda x:np.stack([flt(q,'low',lo,1) for q in x]))
    s.play(0,19,org,-20,.45,.35,.5,sw,eq=so(3600)); s.play(0,19,ped,-22,.3,.3,.5,sw,eq=so(900)); s.play(0,53,oo,-21,.4,.5,.42,sw); s.play(0,52,aa,-16,.4,.6,.56,sw); s.play(0,52,hi,-19,.4,.7,.42,sw); s.play(0,49,stg,-20,.35,.4,.5,sw); s.play(0,14,bl,-20,.4,.7,.6)
    s.play(0,47,[(K(-4+j*.125),.3,41,.12+.62*j/27) for j in range(27)]+[(B,4,34,1.)],-20,.25,.6,.5); s.sub(B,110,29.1,.9,.34,.7); s.film()
    return s,K,dict(lufs=-16.5,room=(3.2,7.0),wet=(.5,.72),dark=4200)

def night(C):
    """NIGHT DRIVE. No orchestra at all: a warm synth bass, a plucked line that opens up, and a kick that everything ducks under. F sharp minor, 112, and up into A as the icon drops."""
    s=Mix(C,6); K=Clock(C,104,118); c=K.cue; B=C['big']; r=s.R; ch=[(42,(66,69,73,76)),(38,(66,69,74,76)),(45,(64,69,73,76)),(40,(64,68,71,76))]       # F sharp minor, D, A, E
    def put(o,at,y,p):
        i=int(at*SR); n=min(len(y),s.N-i)
        if n>0 and i>=0: o[0,i:i+n]+=y[:n]*min(1,2*(1-p)); o[1,i:i+n]+=y[:n]*min(1,2*p)
    def saw(f,ln,cut,dec,ph=0.):
        n=np.arange(int(ln*SR))/SR; H=max(2,min(70,int(11000/f))); return sum(np.sin(2*np.pi*h*f*n+ph*h)/h*np.exp(-h*f/cut*(1+n*dec)) for h in range(1,H))*(1-np.exp(-n*600))*np.minimum(1,(ln-n)/.02)
    kicks=[]; a0=K.first()
    for b in range(a0,0):
        if c[1]<=b<-.7: kicks.append(float(K(b)))
    kicks+=[float(K(b)) for b in (0,2,4,6,8)]
    duck=np.ones(s.N)
    for k in kicks: n=s.t-k; duck*=np.where(n>=0,1-.72*np.exp(-np.clip(n,0,None)*7.5),1)
    arp=np.zeros((2,s.N)); bass=np.zeros((2,s.N)); pad=np.zeros((2,s.N)); lead=np.zeros((2,s.N))
    def bed(h,q,e,cut,g,wide=(.0,.003,-.003,.0065,-.0065)):
        L=float(K(e)-K(q)); n=np.arange(int((L+.5)*SR))/SR; ev=ss(0,.35,n)*(1-ss(L-.05,L+.45,n))
        for m in h:
            for j,d in enumerate(wide): y=saw(hz(m)*(1+d),L+.5,cut,0,r.uniform(0,6))*ev*g; put(pad,float(K(q)),y,.5+(.42 if j%2 else -.42)*(j>0))
    for a,i in bars(K,4):
        ro,h=ch[(-i)%4]; x=lerp(a,c[0],-4,0,1); q=max(a,c[0]); e=min(a+4,-.55)
        if e>q: bed([m-12 for m in h],q,e,500+3600*x**1.6,.05)
        for j in range(16):
            b=a+j*.25
            if not c[0]<=b<-.55: continue
            m=h[(0,2,1,3,2,0,3,1)[j%8]]+(12 if j%16 in(6,13) else 0); put(arp,float(K(b)),saw(hz(m),.42,700+5200*x**1.4+900*(j%4==0),9)*np.exp(-np.arange(int(.42*SR))/SR*6),.30+.4*((j*5)%8)/7)
            if b>=c[2] and j%2==0: n=np.arange(int(.26*SR))/SR; put(bass,float(K(b)),(np.sin(2*np.pi*hz(ro-(12 if ro>40 else 0))*n)+.55*saw(hz(ro),.26,520+500*x,6))*np.minimum(1,(.26-n)/.03)*(1-np.exp(-n*400)),.5)
        if c[0]<=a<c[2] or a<c[2]<a+4:
            q=max(a,c[0]); e=min(a+4,c[2]); n=np.arange(int((float(K(e)-K(q)))*SR))/SR
            if len(n)>4000: put(bass,float(K(q)),np.sin(2*np.pi*hz(ro-(12 if ro>40 else 0))*n)*ss(0,.1,n)*(1-ss(n[-1]-.1,n[-1],n))*.8,.5)
    # the drop: A, wide open
    n=np.arange(int(8.4*SR))/SR
    for m,g in ((57,.9),(64,.8),(69,1.),(71,.55),(73,.9),(76,.8),(81,.5)):
        for j,d in enumerate((0,.0035,-.0035,.008,-.008)): put(pad,B,saw(hz(m)*(1+d),8.4,5200,.45,r.uniform(0,6))*np.exp(-n*.24)*.105*g,.5+(.45 if j%2 else -.45)*(j>0))
    put(bass,B,(np.sin(2*np.pi*55*n)+.35*np.sin(2*np.pi*110*n))*np.exp(-n*.5)*1.1,.5)
    for j in range(32):
        m=(76,81,85,88,85,81,83,81)[j%8]; put(arp,float(K(j*.25)),saw(hz(m),.42,5200*np.exp(-j*.05)+600,9)*np.exp(-np.arange(int(.42*SR))/SR*6)*np.exp(-j*.045),.3+.4*((j*5)%8)/7)
    late=np.zeros_like(arp); d=int(.75*K.b*SR)
    for j in range(1,5): z=np.roll(arp if j%2 else arp[::-1],d*j,1)*.42**j; z[:,:d*j]=0; late+=z                                                # an echo that crosses from side to side
    ride=np.interp(s.t,[0,C['hits'][1],C['hits'][3],B-.5,B-.02,B],[.62,.66,.74,.84,.84,1.]); arp*=ride; late*=ride; bass*=ride; pad*=ride
    s.add(arp*(.55+.45*duck),.16,.25,.12); s.add(late*duck,.15,.3,.2); s.add(pad*duck,1.05,.25,.25); s.add(np.stack([flt(q,'low',1500) for q in bass])*duck,.30)
    for k in kicks:
        w=np.clip(s.t-k,0,None); i=slice(int(k*SR),min(s.N,int((k+.6)*SR))); w=w[i]; y=np.zeros(s.N); y[i]=np.tanh(np.sin(2*np.pi*(48*w+(170-48)/32*(1-np.exp(-w*32))))*np.exp(-w*6.5)*2.0)+.35*np.exp(-w*300); s.add(y,.27 if k<B else .42 if k<B+.1 else .24,.02,.03,hole=k<B)
    for b in range(a0,9):
        if (c[3]<=b<-.7 or b>0) and (b%2==1 if b<0 else b%4==2): q=int(K(b)*SR); w=np.arange(int(.3*SR))/SR; y=np.zeros((2,s.N)); z=flt(r.normal(size=(2,len(w))),'band',(900,7500))*(np.exp(-w*22)+.7*np.exp(-((w-.012)/.004)**2)); y[:,q:q+len(w)]=z[:,:max(0,s.N-q)]; s.add(y,.16,.5,.15)
    for j in range(int(-c[2]*4)):
        b=c[2]+j*.25
        if b<-.6 and j%4!=0: q=int(K(b)*SR); w=np.arange(int(.05*SR))/SR; y=np.zeros(s.N); y[q:q+len(w)]=flt(r.normal(size=len(w)),'high',7500)*np.exp(-w*90)*(1. if j%4==2 else .5); s.add(y,.10,.08,0,.62)
    for z,q in enumerate(C['hits']): s.sub(q,80,46.2,3.0,.14,.35)
    s.rise(C['hits'][4]+.6,B-.32,.34,500,11000); s.sub(B,150,55,1.2,.5,.4)
    w=np.clip(s.t-B,0,None); s.add(flt(r.normal(size=(2,s.N)),'high',3000)*np.exp(-w*1.8)*(s.t>=B),.10,.4,.3,hole=False); s.film()
    return s,K,dict(lufs=-14.5,room=(1.5,3.0),wet=(.4,.45),dark=5000)

SCORES=dict(piano=piano,clock=clock,drums=drums,choir=choir,night=night)
if __name__=='__main__':
    n,q,o=sys.argv[1:4]; C=json.load(open(q)); s,K,k=SCORES[n](C); print(n,'bpm',K.bpm,'bent by',round(K.err*100,1),'%'); s.out(o,**k)
