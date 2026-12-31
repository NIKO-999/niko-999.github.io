"""OVER HIS SHOULDER, WHAT YOU HEAR. A real orchestra, played a note at a time from recordings of one; and real recordings of a man lifting, breathing, and getting his breath back. Nothing here is made up any more: the owner said of the first one, which was, "it needs to sound real".
   The times are shoulder.py's.   python music.py out.wav       (where SOUNDS is the folder sounds.md says how to fill; without it, the finished sound kept beside this is handed over as it is)"""
import os,sys,glob,json,subprocess,hashlib; HERE=os.path.dirname(os.path.abspath(__file__)); D=os.environ.get('SOUNDS')
if not D: subprocess.run(['ffmpeg','-v','error','-y','-i',HERE+'/sound.m4a','-ar','48000','-ac','2',sys.argv[1]],check=True); print('the finished sound, as it was kept'); sys.exit()
import numpy as np,soundfile as sf,wave; from scipy.signal import resample_poly,butter,sosfilt,sosfiltfilt,fftconvolve; from scipy.ndimage import gaussian_filter1d,maximum_filter1d
SR=48000; END=31.7; N=int((END+.3)*SR); t=np.arange(N)/SR; ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((np.asarray(x,float)-a)/(b-a),0,1)); db=lambda x:10**(x/20)
COUNT=(3.3,4.35,5.4,6.45); LAID=9.55; TAKE=10.75; REPS=(12.0,13.15,14.35,15.70); BACK=16.32; TICK=17.3; BEAT=(26.7-17.3)/16; BIG=26.7
flt=lambda x,k,f,o=2:sosfiltfilt(butter(o,np.array(f)/(SR/2),k,output='sos'),x) if len(x)>60 else x
def smooth(x,s): h=SR//400; n=len(x)//h; k=gaussian_filter1d(x[:n*h].reshape(n,h).mean(1),s*400); return np.interp(np.arange(len(x)),(np.arange(n)+.5)*h,k)          # how loud it is, over about so long
B={k:np.zeros((2,N)) for k in ('low','strings','brass','drums','piano','room','man','iron','foley')}; SEND={k:np.zeros((2,N)) for k in ('hall','gym')}
_c={}
def wav(p):
    if p not in _c:
        q=D+'/as48k/'+hashlib.md5(p.encode()).hexdigest()+'.npy'          # each one is only ever turned to 48,000 once
        if not os.path.exists(q): os.makedirs(D+'/as48k',exist_ok=True); x,sr=sf.read(p,always_2d=True); x=x.T[:2]; x=x if len(x)==2 else np.stack([x[0]]*2); np.save(q,(resample_poly(x,SR,sr,axis=1) if sr!=SR else x).astype('float32'))
        _c[p]=np.load(q,mmap_mode='r')
    return _c[p]
def put(bus,x,at,gain=0.,pan=.5,hall=0.,gym=0.):
    """a piece of sound at a time, so many decibels up or down, and how much of it the hall or the gym gives back"""
    i=int(round(at*SR)); a=max(0,-i); x=x[:,a:]; i=max(0,i); n=min(x.shape[1],N-i)
    if n<=0: return
    y=x[:,:n]*db(gain)*np.array([[np.sqrt(2*(1-pan))],[np.sqrt(2*pan)]]); B[bus][:,i:i+n]+=y
    if hall: SEND['hall'][:,i:i+n]+=y*hall
    if gym: SEND['gym'][:,i:i+n]+=y*gym
def fade(x,a,r): n=x.shape[1]; e=np.ones(n); k=min(n,int(a*SR)); e[:k]*=np.sin(np.linspace(0,np.pi/2,k))**2 if k else 1; k=min(n,int(r*SR)); e[n-k:]*=np.cos(np.linspace(0,np.pi/2,k))**2 if k else 1; return x*e
def speed(x,semi):
    if abs(semi)<.01: return x
    r=2**(semi/12); n=int(x.shape[1]/r); q=np.arange(n)*r; return np.stack([np.interp(q,np.arange(x.shape[1]),c) for c in x])
# ---- the orchestra
TU=json.load(open(HERE+'/tune.json')); O=D+'/'
def pick(inst,m,v,k=0):
    c=TU[inst]; vs=sorted({x[2] for x in c}); v=min(vs,key=lambda q:abs(q-v)); c=[x for x in c if x[2]==v]; d=min(abs(x[1]-m) for x in c); c=[x for x in c if abs(x[1]-m)==d]; x=c[k%len(c)]; return O+x[0],m-x[1]
def held(inst,m,at,dur,g0,g1=None,v=2,bus='strings',pan=.5,hall=.5,a=.25,r=.8,peak=None):
    """a note held as long as is wanted: the recording is taken again before it runs out, one bow over the other. g0 to g1 is how it grows"""
    p,s=pick(inst,m,v); x=speed(wav(p),s); on=np.argmax(np.abs(x).max(0)>.06*np.abs(x).max()); x=x[:,max(0,on-int(.01*SR)):]; body=x[:,int(.3*SR):int(2.*SR)]; x=x/max(1e-6,np.sqrt((body**2).mean()))*.1; L=x.shape[1]/SR; n=int((dur+r)*SR); y=np.zeros((2,n)); q=0.; use=min(L-.25,5.5); first=True
    while q<dur+r-.05:
        seg=fade(x[:,(0 if first else int(.35*SR)):int(use*SR)].copy(),a if first else .7,.7); i=int(q*SR); k=min(seg.shape[1],n-i); y[:,i:i+k]+=seg[:,:k]; q+=seg.shape[1]/SR-.7; first=False
    if m<46: f5=5*440*2**((m-69)/12); y=y-.6*flt(y,'band',(f5*.965,f5*1.035))          # the fifth part of a low note is a major third, and this is in a minor key
    y=fade(y,min(a,.05),r); tt=np.arange(n)/SR/dur; g1=g0 if g1 is None else g1; y=y*db(g0+(g1-g0)*np.clip(tt,0,1)**1.4); put(bus,y,at,0,pan,hall)
def pluck(m,at,g,v=1,k=0,pan=.42): p,s=pick('spic',m,v,k); x=speed(wav(p),s); on=np.argmax(np.abs(x).max(0)>.2*np.abs(x).max()); x=x[:,max(0,on-int(.008*SR)):int(on+.55*SR)]; x=x/np.abs(x).max()*.35; put('strings',fade(x,.002,.2),at,g,pan,.35)
def piano(m,at,g,pan=.5): n=int(np.clip(round((m-21)/2),0,44)); x=speed(wav(glob.glob(O+f'orch*/package/VSCO-2-CE/Keys/Upright Piano/Player_dyn2_rr1_{n:03d}.wav')[0]),m-21-2*n); on=np.argmax(np.abs(x).max(0)>.08*np.abs(x).max()); x=x[:,max(0,on-200):int(on+6*SR)]; put('piano',fade(x/np.abs(x).max()*.3,.002,2.5),at,g,pan,.9)
R=lambda i:wav(glob.glob(O+f'raw/{i}.*')[0]); BR=lambda i:wav(O+f'br/{i}.wav'); PC=O+'orch2/package/VSCO-2-CE/'
cut=lambda x,a,b:x[:,int(a*SR):int(b*SR)].copy(); lev=lambda x,g=1.:x/max(1e-6,np.abs(x).max())*g
def drum(at,g,kind='big',pan=.5):
    if kind in('big','huge'): put('drums',lev(R(577400)),at-.01,g-3,pan,.5); put('drums',lev(wav(PC+'VSCO 1 Percussion/drums/bass/bdrum_fff_1.wav')),at-.004,g-1,pan,.6)
    if kind=='huge': put('drums',lev(R(328448)),at-.01,g-2,.5,.3); put('drums',lev(R(546621)),at-.02,g-4,.5,0)
    if kind=='mid': put('drums',lev(wav(PC+'VSCO 1 Percussion/drums/bass/bdrum_ff_1.wav')),at-.004,g,pan,.6)
    if kind=='soft': put('drums',lev(wav(PC+'VSCO 1 Percussion/drums/bass/bdrum_mp_1.wav')),at-.004,g,pan,.5)
    if kind=='timp': put('drums',lev(speed(wav(PC+'Percussion/Timpani/Timpani1_Hit_v3_rr1_Sum.wav'),-3.5)),at-.004,g,pan,.6)
def orchestra():
    # one, before anything: a held D far down, and three notes of a piano on the beat the count will have
    held('cello',38,.1,3.4,-15,-8,1,a=1.2,pan=.4); held('cello',45,.6,2.9,-19,-11,1,a=1.2,pan=.6); held('violin',74,1.1,2.3,-27,-16,1,a=1.2,pan=.55,hall=.9)
    for m,at,g in ((62,.18,-7),(69,1.23,-7),(65,2.28,-6),(74,2.28,-13)): piano(m,at,g)
    # two, the count: a drum and a deeper chord for each number, and the low strings begin to run
    for k,(at,ch,g) in enumerate(((3.3,(38,45,53),-8),(4.35,(34,46,53),-6),(5.4,(33,45,52),-4))):
        drum(at,(-9,-7,-5)[k],'big'); drum(at,(-9,-7,-5)[k],'timp')
        for m in ch: held('trombone',m+0,at,1.0,g-7,g,2,'brass',.55,.5,.12,.35); held('cello',m+12,at,1.0,g-5,g,3,'strings',.42,.4,.1,.35)
        held('tuba',ch[0]-0,at,1.0,g-4,g,2,'brass',.5,.4,.08,.35)
    for k in range(12): pluck((50,50,53,50)[k%4],3.3+k*.2625,-12+k*.55,1+(k>7),k)
    rise=lev(R(401101)); put('drums',fade(cut(rise,0,2.2),.3,.02),6.45-2.22,-13,.5,.3)
    # and go
    drum(6.45,-1,'huge'); drum(6.45,-3,'timp')
    for i_,m,g,v in (('tuba',26+12,-3,3),('trombone',38,-3,3),('trombone',45,-5,3),('trombone',50,-6,3),('horn',62,-7,3),('horn',57,-8,3)): held(i_,m,6.45,1.5,g+2,g-5,v,'brass',.5,.55,.03,.9)
    for m,g in ((50,-5),(57,-6),(62,-8)): held('cello',m,6.45,1.7,g,g-3,3,a=.03,r=.9)
    for m,g in ((74,-10),(81,-13)): held('violin',m,6.45,1.7,g,g-4,3,a=.05,r=1.,pan=.6)
    for k in range(9): pluck((50,50,53,50,57,53,50,53,50)[k],6.45+k*.2625,-6-max(0,k-4)*2.2,2,k); 
    for k in (2,4): drum(6.45+k*.525,-10-k,'mid')
    # three, the phone is on the bench: the music goes under everything and stays there, one low note and a pulse that is his
    held('cello',38,8.6,9.0,-15,-9,1,a=1.4,r=1.2,pan=.4,hall=.6); held('tuba',38,9.4,7.6,-24,-15,1,'low',.5,.5,1.2,1.); held('violin',69,11.6,5.0,-31,-17,1,a=1.6,r=.8,pan=.6,hall=.9); held('violin',70,14.2,2.4,-32,-18,1,a=1.2,r=.6,pan=.35,hall=.9)
    T_=(TAKE,)+REPS+(BACK,); 
    for k,at in enumerate(REPS): drum(at,-13+k*1.6,'soft'); drum(at,-17+k*1.6,'timp')
    for k,(a,b) in enumerate(zip(T_[1:],T_[2:])): [pluck((38,38,41,38)[j],a+(b-a)*j/4,-19+k*2.1+(j==0)*2,1,j+k) for j in range(4)]
    # four, ticked: sixteen beats that only grow. Dm, B flat, F, C
    bar=lambda k:TICK+k*4*BEAT; CH=((38,50,57,65),(34,53,58,65),(41,53,60,69),(36,55,60,67))
    drum(TICK,-9,'mid'); drum(TICK,-9,'timp')
    for k,ch in enumerate(CH):
        g=-13+k*2.6; at=bar(k); d=4*BEAT; last=k==3
        for j,m in enumerate(ch): held('cello',m if m>=36 else m+12,at,d-(.28 if last else 0),g-(j*1.5),g+2.2-(j*1.5),1 if k<2 else 3,a=.18 if k else .06,r=.10 if last else .45,pan=.38+.06*j)
        for j,m in enumerate(((74,77),(74,77),(77,81),(79,84))[k]): held('violin',m,at,d-(.28 if last else 0),g-3,g+2-(j*2),1 if k<1 else 3,a=.3,r=.10 if last else .5,pan=.62-.12*j,hall=.7)
        held('tuba',ch[0] if ch[0]>=33 else ch[0]+12,at,d-(.28 if last else 0),g-3,g+1,1+k//2,'low',.5,.4,.12,.10 if last else .4)
        if k>1: [held('trombone',m,at,d-(.28 if last else 0),g-6,g+1,2+(k>2),'brass',.56,.5,.15,.10 if last else .4) for m in (ch[1],ch[2])]
    # the horns say it once: up, and up again
    for m,b,l,g in ((62,0,2,-14),(65,2,2,-13),(65,4,3,-11),(67,7,1,-10),(69,8,3,-8),(72,11,1,-7),(67,12,2,-6),(72,14,1.5,-4)): held('horn',m,TICK+b*BEAT,l*BEAT,g,g+1.5,1 if b<6 else 2 if b<11 else 3,'brass',.44,.65,.07,.16)
    P=((50,50,57,50,53,50,57,53),(46,46,53,46,50,46,53,50),(53,53,60,53,57,53,60,57),(48,48,55,48,52,48,55,52))
    for k in range(4):
        n=8 if k<2 else 16
        for j in range(n):
            at=bar(k)+j*4*BEAT/n
            if at<BIG-.32: pluck(P[k][j%8],at,-16+k*3.0+(j%(n//4)==0)*2.2+j/n*1.6,1+(k>1),j,.40+.08*(j%2))
    for b,g,kd in ((4,-9,'mid'),(8,-7,'big'),(10,-10,'mid'),(11,-9,'mid'),(12,-5,'big'),(13,-8,'mid'),(14,-5,'big'),(14.5,-8,'mid'),(15,-4,'big')): drum(TICK+b*BEAT,g,kd,.5+.1*(b%2-.5))
    r=np.random.default_rng(4); q=25.05
    while q<BIG-.30: u=(q-25.05)/(BIG-.3-25.05); drum(q,-25+15*u+r.normal()*.8,'timp'); q+=.085+r.normal()*.004
    put('drums',fade(cut(lev(R(459525)),6.78-4.6,6.78-.20),1.2,.06),BIG-4.6,-9,.5,.2)
    # five, and there it is
    drum(BIG,3,'huge'); drum(BIG,1,'timp'); put('drums',lev(R(264059)),BIG-.62,-3,.5,.2); put('drums',flt(lev(R(156500)),'low',220),BIG-.01,1,.5,.1)
    for i_,m,g,v in (('tuba',38,3,3),('tuba',33,-3,3),('trombone',38,2,3),('trombone',45,1,3),('trombone',50,0,3),('trombone',57,-2,3),('horn',62,0,3),('horn',69,-1,3),('horn',65,-3,3)): held(i_,m,BIG,2.3,g+1,g-7,v,'brass',.5,.7,.015,1.7)
    for m,g in ((38,1),(50,0),(57,-1),(62,-2),(65,-4)): held('cello',m,BIG,3.6,g,g-8,3,a=.02,r=1.4)
    for m,g in ((74,-4),(77,-6),(81,-6),(86,-9)): held('violin',m,BIG,3.9,g,g-9,3,a=.04,r=1.2,pan=.6,hall=.8)
    for m,at,g in ((62,28.35,-4),(69,29.4,-5),(74,30.3,-6)): piano(m,at,g)
MUSIC=('low','strings','brass','drums','piano'); K=os.environ.get('KEEP')          # KEEP=file.npz keeps the orchestra between goes at the rest: it is the slow half
if K and os.path.exists(K): z=np.load(K); [B.__setitem__(k,z[k]) for k in MUSIC]; SEND['hall']=z['hall']
else:
    orchestra()
    if K: np.savez(K,hall=SEND['hall'],**{k:B[k] for k in MUSIC})
# ---- him. One man in a studio, breathing in and pushing out, harder every time; and then only getting his breath back
hp=lambda x,f=110:flt(x,'high',f); M=R(444726)[:,75*SR:]; M=hp(M); 
def breath(a,b,at,g,fi=.05,fo=.08,gym=.35): x=fade(cut(M,a-75,b-75),fi,fo); x=x/max(1e-6,np.sqrt((x**2).mean()))*.1; put('man',x,at,g,.5,0,gym)
calm=hp(cut(R(512741),0,8)); put('man',fade(cut(calm,0,6.6)/max(1e-6,np.abs(cut(calm,0,6.6)).max())*.3,.4,1.6),.15,-10,.52,0,.12)
breath(80.75,81.95,5.25,-7,.25,.10,.2)                                                          # in, before it starts
breath(87.15,88.35,LAID+.12,-3,.18,.12)                                                         # in, before he takes it
breath(86.02,86.62,TAKE-.02,-1,.012,.12)
for k,(at,o0,o1,i0,g) in enumerate(((REPS[0],88.58,89.35,81.35,0),(REPS[1],90.58,91.28,91.75,1.2),(REPS[2],92.72,93.55,97.25,2.4),(REPS[3],95.48,96.05,97.25,3.6))):
    breath(i0,i0+.56,at-.62,g-6,.22,.09); breath(o0,o1,at-.05,g,.012,.12)                      # down with the air in, up with the air out
breath(98.48,99.45,BACK-.10,4,.012,.25)
rest=((17.28,96.92,97.85,-3.),(18.10,78.72,79.55,-3.),(19.02,87.18,88.05,-4.),(19.92,82.50,83.18,-4.),(20.78,84.55,85.55,-6.),(21.80,86.02,86.68,-7.),(22.72,80.35,81.45,-9.),(23.90,78.80,79.55,-12.))     # the same man, in and out, slower and quieter every time
for at,a_i,b_i,g in rest: breath(a_i,b_i,at,g,.16,.20,.3)
# ---- the iron: his own six reps of somebody's, the same second and a quarter apart, a plate taken and a plate let go
def struck(x,at,g,pan=.5,gym=.5,semi=0,low=9000): x=speed(lev(x),semi); x=flt(x,'low',low); x=lev(x); on=np.argmax(np.abs(x).max(0)>.55); put('iron',fade(x,.004,.12),at-on/SR,g,pan,0,gym)
W_=R(418550); L_=R(347680); G_=R(367690); F_=R(595748); ev=[2.86,4.07,5.30,6.52]; thud=flt(cut(F_,4.33,5.2),'low',420)       # plates a few notes down are bigger plates; and under every one of them, the weight of it
struck(cut(W_,1.25,2.6),TAKE,-3,.56,.5,-4); struck(cut(G_,24.80,25.6),TAKE+.14,-10,.42,.4,-2); struck(cut(W_,3.55,4.7),TAKE-.30,-15,.6,.4,-5,5000); struck(thud,TAKE+.01,-6,.5,.3)
for k,at in enumerate(REPS):
    struck(cut(L_,ev[k]-.22,ev[k]+.36),at+.31,-7+k*.9,.54,.5,-3); struck(cut(W_,(5.75,9.45,11.75,12.25)[k],(6.6,10.4,12.2,12.8)[k]),at+.33,-10+k*1.1,.46,.5,-5,7000); struck(cut(G_,(37.05,25.70,38.00,47.10)[k],(37.7,26.4,38.7,47.9)[k]),at+.35,-15+k,.62,.6,-2)
    struck(thud,at+.32,-11+k*1.2,.5,.3)
struck(cut(F_,4.33,6.9),BACK,1.5,.5,.55); struck(cut(W_,9.45,10.5),BACK+.01,-2,.55,.6,-5); struck(cut(R(418532),9.90,10.65),BACK+.09,-8,.45,.5,-3); struck(cut(W_,1.25,2.6),BACK+.05,-7,.6,.6,-6); put('iron',flt(lev(R(546621)),'low',120),BACK-.02,-8,.5,.2)
# ---- everything he touches
cl=R(495390); put('foley',fade(cut(cl,0,.9),.05,.2),8.32,-17,.4,0,.2); put('foley',fade(cut(cl,1.4,2.25),.05,.2),9.02,-15,.65,0,.2); put('foley',fade(cut(cl,2.75,3.5),.05,.2),18.45,-14,.6,0,.2); put('foley',fade(cut(cl,3.95,4.6),.05,.2),16.62,-20,.7,0,.2)
w_=lev(cut(R(320613),2.05,2.75)); put('foley',flt(w_,'low',2600),LAID-.03,-9,.5,0,.3); put('foley',flt(lev(R(503911)),'low',500),LAID-.05,-10,.5,0,.2)       # a phone, face up, on a padded bench
st=R(371017); st=flt(lev(st),'low',1500); k_=np.abs(st).max(0); k_=maximum_filter1d(k_,int(.2*SR)); on=[i for i in range(1,len(k_)) if k_[i]>.25 and k_[i-1]<=.25][:6]
for j,(at,g,p) in enumerate(((9.12,-13,.6),(9.62,-15,.7),(10.12,-18,.8),(16.72,-19,.75),(17.0,-16,.65))): i=on[j%max(1,len(on))] if on else 0; put('foley',fade(st[:,max(0,i-int(.03*SR)):i+int(.38*SR)],.01,.15),at,g,p,0,.35)
a_=flt(cut(R(248247),8,8+END),'low',1400); a_=a_/np.sqrt((a_**2).mean())*.1; put('room',fade(a_,1.2,2.)*ss(0,1,t[:int(END*SR)])*(1-ss(23.9,25.9,t[:int(END*SR)]))*db(5*ss(8.6,10,t[:int(END*SR)])*(1-ss(17,18.5,t[:int(END*SR)]))),0,-26,.5)
# ---- the phone in his hand: only what it does
def buzz(at,g,d=.055,f=176): n=np.arange(int(d*SR))/SR; x=np.sin(2*np.pi*f*n)*np.exp(-n*26)*(1-np.exp(-n*700)); put('foley',np.stack([x,x]),at,g,.5,0,.05)
for at,g in ((2.92,-15),(3.3,-12),(4.35,-12),(5.4,-12),(6.45,-10),(TICK,-13),(TICK+.075,-17)): buzz(at,g)
put('foley',fade(lev(cut(R(422649),.28,.42)),.002,.05),2.90,-24,.5,0,.1)
# ---- the hall and the gym, real ones, and how loud each thing is against the rest
def space(i,secs,lo,hi): x=cut(R(i),0,secs); on=np.argmax(np.abs(x).max(0)>.3*np.abs(x).max()); x=x[:,on+int(.004*SR):]; x=np.stack([flt(c,'band',(lo,hi)) for c in x]); x[1]=np.roll(x[1],int(.0011*SR)); x=fade(x,.002,secs*.5); return x/np.sqrt((x**2).sum(1,keepdims=True))
wet=lambda s,h:np.stack([fftconvolve(s[c],h[c])[:N] for c in (0,1)])
HALL=wet(SEND['hall'],space(579134,4.2,90,7000)); GYM=wet(SEND['gym'],space(579113,1.5,140,6500))
real=B['man']*db(1.5)+B['iron']*db(3)+B['foley']+GYM*db(-9)
env=np.sqrt(smooth((real**2).mean(0),.05)+1e-9); duck=1/(1+(env/.045)**1.3*(.30*ss(9,10.5,t)*(1-ss(17.1,18.6,t)))); under=db(5*ss(8.6,10.2,t)*(1-ss(16.6,17.3,t)))
music=(B['low']*db(1)+B['strings']+B['brass']*db(-1)+B['drums']*db(-1.5)+B['piano']*db(1)+HALL*db(-8))*duck*under
muffle=ss(8.2,9.1,t)*(1-ss(17.05,17.45,t)); lo=np.stack([flt(c,'low',560) for c in music]); music=music*(1-.88*muffle)+lo*1.05*muffle          # it goes down with the phone, and comes back with him
music*=1-.97*ss(BIG-.27,BIG-.17,t)*(1-ss(BIG-.03,BIG-.012,t)); y=music+real+B['room']; 
y=np.stack([flt(c,'high',26) for c in y]); lv=np.sqrt(smooth((y**2).mean(0),.12)+1e-9); th=.115; y*=np.where(lv>th,(th/lv)**.42,1)
if os.environ.get('PARTS'):
    for n,x in (('music',music),('real',real),('man',B['man']),('iron',B['iron']),('foley',B['foley'])): sf.write(f"{os.environ['PARTS']}/{n}.wav",(x[:,:int(END*SR)]*1.5).T.clip(-1,1),SR)
y=y/np.percentile(np.abs(y),99.93)*.76; pk=maximum_filter1d(np.abs(y).max(0),int(.004*SR)); gr=np.minimum(1,.78/np.maximum(pk,1e-6)); y=y*gaussian_filter1d(gr,.0012*SR); y=np.clip(y,-.82,.82)
y*=ss(0,.25,t)*(1-ss(END-1.2,END-.05,t)); y=y[:,:int(END*SR)]; w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y.T*32767).astype('<i2').tobytes()); w.close()
q=SR//2; f=lambda x:' '.join('%d'%round(20*np.log10(np.sqrt((x[:,i*q:(i+1)*q]**2).mean())+1e-6)) for i in range(int(END*2))); print('all  ',f(y)); print('music',f(music)); print('real ',f(real))
