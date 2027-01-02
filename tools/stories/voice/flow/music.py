"""THE SOUND OF THE NOTES OR SOLVA VIDEO ON A REEL'S BEAT (versus-flow.js): quiet under a voice, and made by what is on the screen when it is on the screen ("the sound should go with the video").   python music.py WORK   reads WORK/v.wav, writes WORK/mix.wav
   the voices are the first advert's own (tools/advert/food/tones.py), and the cleaning of the voice is tools/advert/talk/music.py's"""
import sys,os; H=os.path.dirname(os.path.abspath(__file__)); D=sys.argv[1]+'/'; exec(open(H+'/../../../advert/food/tones.py').read().replace('T=47.8','T=27.0'))
import soundfile as sf; from scipy.signal import resample_poly,iirnotch,filtfilt
# the film's seconds: versus-voice.js
TYPE=[5.15+.115*i for i in range(10)]; UP=[7.45+i*.09 for i in range(8)]; LAND=[9.47+i*.08 for i in range(8)]; SH=8.35; TAP=[8.0+2.5,8.0+3.62]; CH=13.1; PTS=[CH+1.05+x for x in (.0,.42,.62,.86,1.07,1.30,1.72)]; END=19.95; BIG=END+1.50;   # the hit lands as the icon is whole, just after the name is said, never on it
LEN=24.6
mix=np.zeros((2,N)); snd=np.zeros((2,N)); far=np.zeros((2,N)); st=lambda x,p:np.stack([x*np.sqrt(1-p),x*np.sqrt(p)])
def add(x,d=1.,w=0.):
    global mix,snd
    mix+=x*d; snd+=x*w
def hump(a,w0,w1): return np.exp(-np.where(t<a,((t-a)/w0)**2,((t-a)/w1)**2))
# underneath: one low note while it is Notes, warmer once it is Solva, opening as the line climbs
for m,l,b in ((26,.60,5),(38,.44,8),(45,.20,14)): add(pad(m,-1.4,BIG-.4,l,m,1.3,.5,b,.0018)*(.5+.5*ss(SH-.3,CH+2,t)),1,.2)
air=np.zeros((2,N))
for m,a,b,l,u in ((50,0.,SH-.25,.085,.6),(53,.2,SH-.25,.060,.8),(43,SH-.2,CH-.6,.13,.5),(55,SH,CH-.6,.10,.7),(59,SH+.6,CH-.6,.07,.7),(45,CH-.2,END+.9,.15,.5),(57,CH,END+.9,.12,.7),(62,CH+1.2,END+.9,.09,.8),(66,CH+2.4,END+.9,.07,1.)): air+=pad(m,a-.2,b,l,m+int(a*7),u,.5,6)
op=380+700*ss(SH-.4,SH+2,t)+1700*ss(CH,CH+3,t); add(np.stack([sweep(air[0],op),sweep(air[1],op)])*1.7,1.3,1.1)
for at,l,f0,d,w in ((.02,.40,84,3.2,.6),(SH+.15,.46,92,2.8,.8),(PTS[6],.62,104,2.4,.9),(BIG,1.45,128,1.0,1.1)): b=boom(at,l,f0,36.7,d,.9); mix+=b*.9; far+=b*w
mix+=np.sin(2*np.pi*36.7*t)*(t>=BIG)*np.exp(-np.clip(t-BIG,0,None)*.8)*.34
# a thumb going through the notes, then the keys
for a,l in ((2.4,.07),(4.15,.085),(4.8,.07)): h=hump(a,.22,.34); q=sweep(noise(N),500+1700*h); add(st(flt(q,'high',260)*h*l,.3),1,.4)
def click(at,f,l,p): q=np.clip(t-at,0,None); return st((np.sin(2*np.pi*f*q)*np.exp(-q*170)*.5+np.sin(2*np.pi*f*.34*q)*np.exp(-q*80))*(t>=at)*l,p)
for i,a in enumerate(TYPE): add(click(a,1500+90*((i*37)%7),.10+.02*(i%3),.28+.03*(i%4)),1,.25)
# each note off the page, then all of them over to Solva, each landing a step higher
for i,a in enumerate(UP): h=hump(a+.16,.10,.26); q=sweep(noise(N),420+2600*h); add(st(flt(q,'high',240)*h*.085,.2+.6*(i%2)),1,.5); add(click(a,520+30*i,.07,.3),1,.3)
h=hump(SH+.75,.42,.50); q=sweep(noise(N),420+2900*h); add(st(flt(q,'high',170)*h*.15,.55),1,.6); add(sand(800+7000*h,.06*h,2100,9000,.6),1,.5)
for i,a in enumerate(LAND): add(click(a,760,.10,.66),1,.3); add(bell(a,[62,64,66,69,71,74,76,78][i],.016,.66),1,1.1)
for a in TAP: add(click(a,1240,.15,.6),1,.5)   # quiet: both taps fall on a word; h=hump(a+.24,.12,.26); q=sweep(noise(N),380+1700*h); add(st(flt(q,'high',200)*h*.07,.6),1,.5)
h=hump(12.6,.35,.45); q=sweep(noise(N),420+1500*h); add(st(flt(q,'high',220)*h*.06,.6),1,.4)
# the line: a note a weight, as high as the weight is
for i,(a,m) in enumerate(zip(PTS,(62,64,64,69,71,74,78))): add(bell(a,m,.050 if i<6 else .085,.2+.1*i),1,1.3)
add(bell(PTS[6]+.10,85,.036,.7),1,1.2)
# into sand, and the icon
for a,w0,w1,l,p in ((END+.72,.46,.50,1.15,.5),):
    h=hump(a,w0,w1); add(sand(900+9000*h,.10*l*h,2100,9800,p)+sand(600+5200*h,.12*l*h,900,4200,1-p),1,.5); q=sweep(noise(N),420+2900*h); add(st(flt(q,'high',170)*h*.17*l,p),1,.6)
for at,m,l,p in ((BIG+.02,74,.040,.4),(BIG+.16,81,.030,.6),(BIG+.40,86,.022,.5)): add(bell(at,m,l,p),1,1.2)
for m,l,d in ((38,.40,0),(50,.26,.02),(54,.18,.04),(57,.18,.08),(62,.10,.14),(66,.07,.24)): add(pad(m,BIG-.05+d,BIG+1.5,l,m+31,.22+d,1.4,7,.0045),2.0,2.0)
A,B=hall(2.4,180,7000,1),hall(2.4,180,7000,2); C,E=hall(3.6,45,2600,3,.03),hall(3.6,45,2600,4,.03); mix+=np.stack([wet(snd[0],A),wet(snd[1],B)])*.5+np.stack([wet(far[0],C),wet(far[1],E)])*.75
y=np.stack([flt(c,'high',28) for c in mix]); y/=np.percentile(np.abs(y),99.95)
# the voice: the faint steady tone the maker leaves comes out, the gaps are quiet, a little body and a small room
v,sr=sf.read(D+'v.wav'); ev=np.sqrt(np.convolve(v**2,np.ones(1200)/1200,'same')); qt=v[(ev<np.percentile(ev[ev>1e-5],12))&(ev>1e-5)]; F=np.abs(np.fft.rfft(qt*np.hanning(len(qt)))); fr=np.fft.rfftfreq(len(qt),1/sr); band=(fr>600)&(fr<2000); tone=float(fr[band][F[band].argmax()]); print('tone at %.0f Hz, %.0f dB over what is round it'%(tone,20*np.log10(F[band].max()/np.median(F[band]))))
for h in (1,2,3): v=filtfilt(*iirnotch(tone*h,45,sr),v)
ev=np.sqrt(np.convolve(v**2,np.ones(720)/720,'same')); g=np.clip((ev/ev.max()/.045)**1.2,.05,1); g=np.convolve(g,np.hanning(1201)/np.hanning(1201).sum(),'same'); v=v*g
v=resample_poly(v,2,1); vv=np.zeros(N); vv[:min(N,len(v))]=v[:N]; vv=flt(vv,'high',70); vv=vv+.22*flt(vv,'band',(110,230))+.20*flt(vv,'band',(2600,5200)); vv/=np.abs(vv).max()
e=np.sqrt(flt(vv**2,'low',9,1).clip(1e-9)); g=np.where(e>.16,(.16/np.maximum(e,1e-6))**.42,1); vv=np.tanh(vv*g*1.5)*.86
on=np.clip(np.sqrt(flt(vv**2,'low',3.,1).clip(0))/.12,0,1); duck=1-float(os.environ.get('DUCK','.45'))*on; room=np.stack([wet(vv,hall(.7,300,5000,8,.012)),wet(vv,hall(.7,300,5000,9,.012))])*.055
NAME=[(10.15,10.8),(20.8,21.45)]; dip=1-.5*sum(ss(a-.12,a,t)*(1-ss(b,b+.15,t)) for a,b in NAME)   # the bed steps back a little more while the name is said
bed=y*float(os.environ.get('BED','.8'))*duck*dip; say=np.stack([vv,vv])*.74+room; out=(bed+say)*(1-ss(LEN-.7,LEN-.03,t)); out=out[:,:int(LEN*SR)]; out=np.tanh(out*1.02); sf.write(D+'mix.wav',out.T/np.abs(out).max()*.86,SR)
k=vv[:int(21.6*SR)]; tk=np.sqrt(flt(k**2,'low',6,1).clip(0))>.08; rms=lambda x:20*np.log10(np.sqrt((x**2).mean())+1e-9); print('voice over the music while it talks: %.0f dB'%(rms(say[0][:len(k)][tk])-rms(bed[0][:len(k)][tk])))
