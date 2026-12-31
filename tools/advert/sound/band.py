"""THE BAND: recorded instruments (the MuseScore General sounds, open licence, free in an advert) played by fluidsynth, a few made ones beside them, two rooms, and a last pass that sets the loudness.
Needs: apt-get install fluidsynth musescore-general-soundfont-lossless"""
import numpy as np, struct, subprocess, tempfile, wave, os, glob
from scipy.signal import butter, sosfilt, sosfiltfilt, fftconvolve
SR=48000; SF=next(iter(glob.glob('/usr/share/sounds/sf2/MuseScore_General_Full.sf2')),None)
ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(np.clip((np.asarray(x,float)-a)/(b-a),0,1)); hz=lambda m:440*2**((m-69)/12)
def flt(x,k,f,o=2): return sosfilt(butter(o,np.array(f)/(SR/2),k,output='sos'),x)

class Clock:
    """beats to seconds. Beat 0 is the icon; every cue falls on a beat, by a change of speed too small to hear"""
    def __init__(s,C,lo,hi,step=1.):
        H=np.array(C['hits']); B=C['big']; best=None
        for bpm in np.arange(lo,hi,.25):
            b=60/bpm*step; k=np.round((B-H)/b); q=np.concatenate([H,[B]]); n=np.concatenate([-k,[0]])
            if (np.diff(n)<=0).any(): continue
            e=np.abs(np.diff(q)/(np.diff(n)*b)-1).max()
            if best is None or e<best[0]: best=(e,bpm,n*step,q)
        s.err,s.bpm,s.n,s.q=best; s.b=60/s.bpm; s.cue=[float(v) for v in s.n[:-1]]
    def __call__(s,b):
        b=np.asarray(b,float); y=np.interp(b,s.n,s.q); y=np.where(b<s.n[0],s.q[0]+(b-s.n[0])*s.b,y); return np.where(b>0,s.q[-1]+b*s.b,y)
    def first(s): return int(np.floor(s.n[0]-s.q[0]/s.b))

def vl(n):
    o=[n&127]; n>>=7
    while n: o.append(n&127|128); n>>=7
    return bytes(o[::-1])
class Mix:
    def __init__(s,C,seed=1):
        s.C=C; s.T=C['T']; s.N=int((s.T+3)*SR); s.t=np.arange(s.N)/SR; s.R=np.random.default_rng(seed); s.dry=np.zeros((2,s.N)); s.near=np.zeros((2,s.N)); s.far=np.zeros((2,s.N))
        s.hole=1-.97*ss(C['big']-.44,C['big']-.14,s.t)*(1-ss(C['big']-.03,C['big']-.005,s.t))        # the breath before the icon
    def add(s,x,g=1.,near=.0,far=.0,pan=.5,hole=True):
        x=np.asarray(x); x=np.stack([x,x]) if x.ndim==1 else x; x=x[:,:s.N]; x=np.pad(x,((0,0),(0,s.N-x.shape[1])))*g*np.array([[min(1,2*(1-pan))],[min(1,2*pan)]])
        if hole: x=x*s.hole
        s.dry+=x; s.near+=x*near; s.far+=x*far
    def play(s,bank,prog,notes,g=1.,near=.25,far=.15,pan=.5,swell=None,eq=None,loose=.007,hole=True,wide=1.):
        """notes: (seconds, length, pitch, how hard 0 to 1). swell: how loud, by the second"""
        ev=[]
        for a,d,m,v in notes:
            a=max(0,a+s.R.normal()*loose); v=int(np.clip(v*127*(1+s.R.normal()*.05),1,127)); ev+=[(int(a*1000),1,bytes([0x90 if bank!=128 else 0x99,int(m),v])),(int((a+d)*1000),0,bytes([0x80 if bank!=128 else 0x89,int(m),0]))]
        if not ev: return
        c=0 if bank!=128 else 9
        if swell is not None: ev+=[(int(x*1000),0,bytes([0xB0|c,11,int(np.clip(swell(x)*127,0,127))])) for x in np.arange(0,s.T,.04)]
        ev.sort(key=lambda e:(e[0],e[1])); tr=vl(0)+b'\xff\x51\x03'+(500000).to_bytes(3,'big')
        for b in ([] if bank==128 else [bytes([0xB0,0,bank]),bytes([0xB0,32,0])])+[bytes([0xC0|c,prog]),bytes([0xB0|c,7,110]),bytes([0xB0|c,91,0]),bytes([0xB0|c,93,0])]: tr+=vl(0)+b
        p=0
        for w,_,b in ev: tr+=vl(w-p)+b; p=w
        tr+=vl(3000)+b'\xff\x2f\x00'; d=tempfile.mkdtemp(); open(d+'/a.mid','wb').write(b'MThd'+struct.pack('>IHHH',6,0,1,500)+b'MTrk'+struct.pack('>I',len(tr))+tr)
        subprocess.run(['fluidsynth','-ni','-q','-g','.6','-R','0','-C','0','-r',str(SR),'-o','synth.midi-bank-select=gs','-o','synth.polyphony=512','-O','s16','-F',d+'/a.wav',SF,d+'/a.mid'],check=True,stdout=subprocess.DEVNULL,stderr=subprocess.DEVNULL)
        w=wave.open(d+'/a.wav'); x=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2).T/32768
        assert np.abs(x).max()>1e-4,('silent',bank,prog)
        if eq: x=eq(x)
        k=flt(x.mean(0),'high',110); q=np.sqrt(np.convolve(k**2,np.ones(SR//10)/(SR//10),'same')[::SR//10].clip(0)); q=np.sqrt(np.convolve(q**2,np.ones(8)/8,'same').max()); x=x*(10**(g/20)/q); g=1       # nobody here can hear it, so each is set by measuring: its loudest moment, in dB
        if wide!=1: m=(x[0]+x[1])/2; q=(x[0]-x[1])/2*wide; x=np.stack([m+q,m-q])
        s.add(x,g,near,far,pan,hole)
    # ---- made ones
    def sub(s,at,f0,f1,dec,g,far=.3,drive=1.6):
        """a very big soft drum"""
        n=np.clip(s.t-at,0,None); on=s.t>=at; ph=2*np.pi*np.cumsum((f1+(f0-f1)*np.exp(-n*10))*on)/SR; y=np.tanh(np.sin(ph)*np.exp(-n*dec)*(1-np.exp(-n*700))*drive)+.4*np.sin(ph*2.01)*np.exp(-n*dec*2.5); s.add(y*on*g,1,.0,far,hole=False)
    def horn(s,at,m,ln,g,bite=1.,near=.2,far=.5,hole=True):
        """the great low brass blast of a trailer: saws an octave apart, pushed hard, the mouth opening and shutting"""
        n=np.clip(s.t-at,0,None); on=(s.t>=at)&(s.t<at+ln+2.5); o=np.zeros((2,s.N)); i=np.where(on)[0]; n=n[i]; e=ss(0,.045,n)*(1-ss(ln*.35,ln+1.8,n)); mouth=(.25+.75*np.exp(-((n-.16)/.30)**2)+.25*np.exp(-n*1.2))*bite
        for q,p,a in ((0,.5,1.),(-12,.5,.9),(7,.35,.35),(.06,.15,.7),(-.07,.85,.7),(12,.65,.30)):
            f=hz(m+q)*(1+.0015*np.sin(2*np.pi*4.3*n+p*9)); ph=2*np.pi*np.cumsum(f)/SR; y=sum(np.sin(h*ph)/h*np.exp(-h*f[0]/(260+3400*mouth)) for h in range(1,min(60,int(9000/f[0])))); y=y*a; o[0,i]+=y*(1-p)*1.4; o[1,i]+=y*p*1.4
        y=np.tanh(o[:,i]*.85)*e; o[:]=0; o[:,i]=y; s.add(o,g,near,far,hole=hole)
    def rise(s,a,b,g,lo=300,hi=7000,seed=3):
        """wind that climbs to a moment and stops"""
        r=np.random.default_rng(seed); x=r.normal(size=(2,s.N)); F=np.geomspace(lo,hi,9); p=np.clip((s.t-a)/(b-a),0,1)**1.4*7.999; i=p.astype(int); k=p-i; B=np.array([[flt(c,'band',(q*.6,min(q*1.5,20000))) for c in x] for q in F]); n=np.arange(s.N); y=np.stack([B[i,c,n]*(1-k)+B[i+1,c,n]*k for c in (0,1)]); s.add(y*(ss(a,b,s.t)**2.2)*(s.t<b)*g,1,.3,.1)
    def tick(s,at,g,f=2100,pan=.5,near=.25):
        i=int(at*SR); n=np.arange(int(.12*SR))/SR; y=(np.sin(2*np.pi*f*n)*np.exp(-n*170)+.6*np.sin(2*np.pi*f*2.76*n)*np.exp(-n*260)+.25*s.R.normal(size=len(n))*np.exp(-n*500))*(1-np.exp(-n*6000)); x=np.zeros(s.N); 
        if 0<=i<s.N-len(n): x[i:i+len(n)]=y*g; s.add(x,1,near,.05,pan)
    def reverse(s,to,ln,g,m,seed=5):
        """a chord played backwards into a moment"""
        n=np.clip(to-s.t,0,None); on=s.t<to; o=np.zeros((2,s.N)); r=np.random.default_rng(seed)
        for q in m:
            for v in range(3): f=hz(q)*(1+r.normal()*.002); p=r.uniform(.2,.8); y=np.sin(2*np.pi*f*s.t+r.uniform(0,6))+.4*np.sin(4*np.pi*f*s.t); o+=np.stack([y*(1-p),y*p])
        s.add(o*np.exp(-n*3.2/ln*1.6)*on*ss(to-ln,to-ln*.3,s.t)*g/len(m),1,.5,.4)
    # ---- what the film itself makes: quiet, under the music
    def film(s):
        r=np.random.default_rng(9); t=s.t; m=np.sqrt(np.convolve((s.dry**2).mean(0)[::480],np.ones(200)/200,'same').clip(0)); gap=np.clip(np.interp(t,np.arange(len(m))*.01,m)/.05,.22,1)        # quieter where the music is
        for e in s.C.get('sfx',()):
            k,a=e[0],e[1]
            if k=='flame': n=np.clip(t-a,0,None); y=flt(r.normal(size=s.N),'band',(180,1500))*(np.exp(-((t-a-.10)/.13)**2)*.9+np.exp(-n*2.0)*(t>=a)*.22*(1+.5*np.sin(37*n)*np.sin(23*n))); s.add(y*gap,.16,.3,.3,hole=False)
            if k=='tap': n=np.clip(t-a,0,None); s.add(gap*(np.sin(2*np.pi*1250*n)*np.exp(-n*150)*.5+np.sin(2*np.pi*410*n)*np.exp(-n*70))*(t>=a),.13,.4,hole=False)
            if k=='air':  s.add(flt(r.normal(size=(2,s.N)),'band',(300,2600))*np.exp(-((t-a)/.42)**2)*gap,.030,.3,.1,hole=False)
            if k=='sand':
                b=e[2]; d=np.clip((250+7000*ss(a+.4,b-.3,t)**1.4)*ss(a,a+.3,t)*(1-ss(b-.05,b+.15,t))/SR,0,.5)
                for p in (.3,.7): y=(r.random(s.N)<d)*r.normal(size=s.N)*r.exponential(1,s.N); s.add(flt(y,'band',(1800,9500))*gap,.055+.03*(p>.5),.5,.1,p)
    def out(s,path,lufs=-16.0,room=(2.6,5.2),wet=(.5,.6),dark=2600):
        def hall(sec,lo,hi,seed,pre):
            r=np.random.default_rng(seed); n=int(sec*SR); x=r.normal(size=n)*np.exp(-6.9*np.arange(n)/n); k=np.linspace(0,1,n)**.6; y=flt(flt(x,'low',hi)*(1-k)+flt(x,'low',1100)*k*1.3,'high',lo); y[:int(.05*SR)]*=np.linspace(.2,1,int(.05*SR)); y=np.concatenate([np.zeros(int(pre*SR)),y]); return y/np.sqrt((y**2).sum())
        y=s.dry.copy()
        for c in (0,1): y[c]+=fftconvolve(s.near[c],hall(room[0],220,7500,1+c,.018))[:s.N]*wet[0]*1.0+fftconvolve(s.far[c],hall(room[1],60,dark,3+c,.035))[:s.N]*wet[1]
        C=s.C; y=np.stack([flt(c,'high',28) for c in y]); m=y[0]+y[1]; d=flt(y[0]-y[1],'high',110); y=np.stack([(m+d)/2,(m-d)/2])                        # nothing low is wide
        y*=ss(-.02,.12,s.t)*(1-ss(*C['out'],s.t)); y=y[:,:int(C['T']*SR)]
        def loud(z):
            open(path+'.raw','wb').write((np.clip(z,-4,4).T.astype('<f4')).tobytes()); r=subprocess.run(['ffmpeg','-hide_banner','-nostats','-f','f32le','-ar',str(SR),'-ac','2','-i',path+'.raw','-af','ebur128=peak=true','-f','null','-'],capture_output=True,text=True).stderr; r=r[r.rindex('Summary'):]; os.remove(path+'.raw'); g=lambda k:float(r.split(k)[1].split()[0]); return g('I:'),g('Peak:')
        def held(z,top=.86):
            """a limiter that looks a little ahead"""
            from scipy.ndimage import minimum_filter1d,uniform_filter1d
            p=np.abs(z).max(0); g=np.minimum(1,top/np.maximum(p,1e-9)); g=uniform_filter1d(minimum_filter1d(g,int(.012*SR)),int(.010*SR)); return z*g
        k=10**((lufs-loud(y)[0])/20)
        for _ in range(4): z=held(y*k); i,p=loud(z); k*=10**((lufs-i)/20)
        z=held(y*k); i,p=loud(z); z*=min(1,10**((-1.0-p)/20)); w=wave.open(path,'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((np.clip(z,-1,1).T*32767).astype('<i2').tobytes()); w.close(); print(os.path.basename(path),'loudness',i,'peak',p,flush=True)
