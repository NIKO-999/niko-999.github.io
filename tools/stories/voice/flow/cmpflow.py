"""python cmpflow.py HIS.wav OURS.wav   his flow beside ours, phrase by phrase: when it starts, how long, the pause after, and the pitch line in Hz at five places"""
import sys,numpy as np,soundfile as sf,parselmouth
SR=24000
def load(f): x,sr=sf.read(f); x=x if x.ndim==1 else x.mean(1); return x/np.abs(x).max()*.9
def f0of(x):
    p=parselmouth.Sound(x,SR).to_pitch_ac(time_step=.01,pitch_floor=60,pitch_ceiling=380,very_accurate=True,silence_threshold=.03,voicing_threshold=.5,octave_jump_cost=.5); f=p.selected_array['frequency']; f[f==0]=np.nan; return p.xs(),f
def phr(x):
    H=240; e=np.array([np.sqrt((x[i:i+2*H]**2).mean()) for i in range(0,len(x)-2*H,H)]); db=20*np.log10(e/e.max()+1e-6); on=db>-34; P=[];i=0
    while i<len(on):
        if on[i]:
            j=i
            while j<len(on) and on[j:j+20].any(): j+=1
            while not on[j-1]: j-=1
            if j-i>=8: P.append((i*.01,j*.01))
            i=j
        else: i+=1
    return P,db
def five(t,f,a,b):
    q=(t>=a)&(t<=b)&np.isfinite(f); tv=(t[q]-a)/(b-a); v=f[q]; v2=v[np.abs(12*np.log2(v/np.median(v)))<10]; tv=tv[np.abs(12*np.log2(v/np.median(v)))<10]; o=[]
    for k in range(5):
        m=(tv>=k/5)&(tv<=(k+1)/5); o.append(np.median(v2[m]) if m.sum()>1 else np.nan)
    o=np.array(o); ok=np.isfinite(o); return np.interp(np.arange(5),np.arange(5)[ok],o[ok])
A=load(sys.argv[1]); B=load(sys.argv[2]); ta,fa=f0of(A); tb,fb=f0of(B); PA,da=phr(A); PB,db_=phr(B); n=min(len(PA),len(PB)); print('phrases: his %d, ours %d'%(len(PA),len(PB))); D=[];S=[];L=[]
for k in range(n):
    (a0,a1),(b0,b1)=PA[k],PB[k]; ha=five(ta,fa,a0,a1); hb=five(tb,fb,b0,b1); d=12*np.log2(hb/ha); D+=list(d); S.append(b0-a0); L.append((b1-b0)-(a1-a0))
    print('%2d start %5.2f / %5.2f  length %.2f / %.2f  | his Hz %s | ours %s | apart %s st'%(k+1,a0,b0,a1-a0,b1-b0,' '.join('%3d'%v for v in ha),' '.join('%3d'%v for v in hb),' '.join('%+.0f'%v for v in d)))
D=np.array(D); print('starts apart: %.0f ms on average, %.0f at most | lengths apart: %.0f ms on average, %.0f at most'%(1e3*np.mean(np.abs(S)),1e3*np.max(np.abs(S)),1e3*np.mean(np.abs(L)),1e3*np.max(np.abs(L))))
print('pitch line apart: %.1f st on average, %.1f at most | middle his %.0f Hz ours %.0f Hz | range (5-95) his %.1f ours %.1f st'%(np.mean(np.abs(D)),np.max(np.abs(D)),np.nanmedian(fa),np.nanmedian(fb),12*np.log2(np.nanpercentile(fa,95)/np.nanpercentile(fa,5)),12*np.log2(np.nanpercentile(fb,95)/np.nanpercentile(fb,5))))
