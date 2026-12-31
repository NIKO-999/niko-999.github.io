"""ten seconds, quiet under a voice: one low note, sand each time it moves, a small landing for 80, a bigger one for 82.5, a tap, and the icon"""
import sys,os,json; src=open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','food','tones.py')).read().replace('T=47.8','T=13.0'); exec(src)
import soundfile as sf; from scipy.signal import resample_poly
k=json.load(open('k.json')); END=k['end']; BIG=k['icon'][1]-.02; U=k['up80'][1]-.10; V=k['to82'][1]-.06; TK=k['tick']; G0,G1=k['gone']
mix=np.zeros((2,N)); snd=np.zeros((2,N)); far=np.zeros((2,N)); st=lambda x,p:np.stack([x*np.sqrt(1-p),x*np.sqrt(p)])
def add(x,d=1.,w=0.): global mix,snd; mix+=x*d; snd+=x*w
for m,l,b in ((26,.62,5),(38,.46,8),(45,.22,14)): add(pad(m,-1.6,BIG-.4,l,m,1.5,.5,b,.0018)*(.55+.45*ss(3.,7.5,t)),1,.2)
air=np.zeros((2,N))
for m,a,b,l,u in ((50,0.,3.0,.10,.6),(57,.1,3.0,.075,.8),(43,3.0,5.8,.13,.5),(55,3.1,5.8,.10,.7),(62,3.9,5.8,.07,.7),(45,5.7,8.6,.14,.5),(57,5.7,8.6,.11,.7),(64,6.0,8.6,.085,.8),(69,6.7,8.6,.06,1.)): air+=pad(m,a-.2,b,l,m+int(a*7),u,.5,6)
op=420+700*ss(3,5,t)+1500*ss(5.8,8.6,t); air=np.stack([sweep(air[0],op),sweep(air[1],op)])*1.7; add(air,1.35,1.2)
for at,l,f0,d,w in ((.02,.42,84,3.2,.6),(k['wake'][0]+.02,.34,80,3.2,.6),(U,.50,92,2.8,.8),(V,.74,104,2.3,.9),(BIG,1.45,128,1.0,1.1)): b=boom(at,l,f0,36.7,d,.9); mix+=b*.9; far+=b*w
mix+=np.sin(2*np.pi*36.7*t)*(t>=BIG)*np.exp(-np.clip(t-BIG,0,None)*.8)*.34
def hump(a,w0,w1): return np.exp(-np.where(t<a,((t-a)/w0)**2,((t-a)/w1)**2))
sw=[((G0+G1)/2+.1,.36,.42,.9,.55),(k['up80'][0]+.42,.30,.34,.75,.4),(k['to82'][0]+.40,.28,.32,.85,.6),(k['icon'][0]+.32,.24,.36,1.15,.5)]
for a,w0,w1,l,p in sw:
    h=hump(a,w0,w1); add(sand(900+9000*h,.10*l*h,2100,9800,p)+sand(600+5200*h,.12*l*h,900,4200,1-p),1,.5); q=sweep(noise(N),420+2900*h); add(st(flt(q,'high',170)*h*.17*l,p),1,.6)
q=np.clip(t-TK,0,None); add(st((np.sin(2*np.pi*1240*q)*np.exp(-q*150)*.5+np.sin(2*np.pi*410*q)*np.exp(-q*64))*(t>=TK)*.34,.55),1,.5)
for at,m,l,p in ((U+.02,74,.030,.4),(V+.02,78,.040,.6),(V+.12,85,.022,.4),(TK+.03,81,.046,.55),(TK+.11,88,.030,.4),(BIG+.02,74,.040,.4),(BIG+.16,81,.030,.6),(BIG+.40,86,.022,.5)): add(bell(at,m,l,p),1,1.2)
for m,l,d in ((38,.40,0),(50,.26,.02),(54,.18,.04),(57,.18,.08),(62,.10,.14),(66,.07,.24)): add(pad(m,BIG-.05+d,BIG+.9,l,m+31,.22+d,1.2,7,.0045),2.0,2.0)
A,B=hall(2.4,180,7000,1),hall(2.4,180,7000,2); C,D=hall(3.6,45,2600,3,.03),hall(3.6,45,2600,4,.03); mix+=np.stack([wet(snd[0],A),wet(snd[1],B)])*.5+np.stack([wet(far[0],C),wet(far[1],D)])*.75
y=np.stack([flt(c,'high',28) for c in mix]); y/=np.percentile(np.abs(y),99.95); 
v,sr=sf.read('v.wav')
# the voice maker leaves a faint steady tone behind it: find it in the gaps, take it out, and let the gaps be quiet
from scipy.signal import iirnotch,filtfilt
ev=np.sqrt(np.convolve(v**2,np.ones(1200)/1200,'same')); qt=v[(ev<np.percentile(ev[ev>1e-5],12))&(ev>1e-5)]; F=np.abs(np.fft.rfft(qt*np.hanning(len(qt)))); fr=np.fft.rfftfreq(len(qt),1/sr); band=(fr>600)&(fr<2000); tone=float(fr[band][F[band].argmax()]); print('tone at %.0f Hz, %.0f dB over what is round it'%(tone,20*np.log10(F[band].max()/np.median(F[band]))))
for h in (1,2,3): v=filtfilt(*iirnotch(tone*h,45,sr),v)
ev=np.sqrt(np.convolve(v**2,np.ones(720)/720,'same')); g=np.clip((ev/ev.max()/.045)**1.2,.05,1); g=np.convolve(g,np.hanning(1201)/np.hanning(1201).sum(),'same'); v=v*g
v=resample_poly(v,2,1); vv=np.zeros(N); vv[:len(v)]=v[:N]; vv=flt(vv,'high',70); vv=vv+.22*flt(vv,'band',(110,230))+.20*flt(vv,'band',(2600,5200)); vv/=np.abs(vv).max()
e=np.sqrt(flt(vv**2,'low',9,1).clip(1e-9)); g=np.where(e>.16,(.16/np.maximum(e,1e-6))**.42,1); vv=np.tanh(vv*g*1.5)*.86
on=np.clip(np.sqrt(flt(vv**2,'low',3.,1).clip(0))/.12,0,1); duck=1-.62*on; room=np.stack([wet(vv,hall(.7,300,5000,8,.012)),wet(vv,hall(.7,300,5000,9,.012))])*.055
out=y*.56*duck+np.stack([vv,vv])*.74+room; out*=(1-ss(END-.45,END-.02,t)); out=out[:,:int(END*SR)]; pk=np.abs(out).max(); out=np.tanh(out*1.02); sf.write('mix.wav',out.T/np.abs(out).max()*.86,SR); print('peak',round(float(pk),2),[round(float(20*np.log10(np.sqrt((out[:,int(i*SR):int((i+.5)*SR)]**2).mean())+1e-6))) for i in np.arange(0,10.5,.5)])
