"""What the music is made with: soft voices, a big drum, sand, glass and two rooms."""
import numpy as np, sys, wave
from scipy.signal import butter, sosfilt, fftconvolve
SR=48000; T=46.7; N=int(SR*T); t=np.arange(N)/SR; R=np.random.default_rng(11)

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
def sand(den,lvl,lo,hi,pan):
    p=np.clip(den/SR,0,.5); L=(R.random(N)<p)*R.normal(size=N)*R.exponential(1,N); L=flt(L,'band',(lo,hi)); L=L*lvl; return np.stack([L*np.sqrt(1-pan),L*np.sqrt(pan)])
def bell(at,m,l,p):
    n=np.clip(t-at,0,None); on=t>=at; f=note(m); y=(np.sin(2*np.pi*f*n)*np.exp(-n*1.5)+.35*np.sin(2*np.pi*f*2.003*n)*np.exp(-n*2.6)+.10*np.sin(2*np.pi*f*4.1*n)*np.exp(-n*5))*on*(1-np.exp(-n*70))*l; return np.stack([y*np.sqrt(1-p),y*np.sqrt(p)])
