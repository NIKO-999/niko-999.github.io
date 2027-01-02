"""python fit.py HIS.wav OUT.wav take.wav [take.wav ...]   (each take has its take.seg.json from seg.py)
   For each of his phrases, the take of ours that says that phrase most like him is chosen, then set in his time and moved onto his melody:
   it starts when his does, lasts as long, and its pitch follows his line point by point. Our own small movements on each syllable are kept.
   Only when, how long and how high are touched; the sound of the voice stays ours."""
import sys,os,json,numpy as np,soundfile as sf,parselmouth; from parselmouth.praat import call
SR=24000; N=int(os.environ.get('N','12')); LIM=float(os.environ.get('LIM','8')); STR=(.68,1.5)
def load(f): x,sr=sf.read(f); x=x if x.ndim==1 else x.mean(1); assert sr==SR,(f,sr); return x/np.abs(x).max()*.9
def f0of(x):
    p=parselmouth.Sound(x,SR).to_pitch_ac(time_step=.01,pitch_floor=60,pitch_ceiling=380,very_accurate=True,silence_threshold=.03,voicing_threshold=.5,octave_jump_cost=.5); f=p.selected_array['frequency']; f[f==0]=np.nan; return p.xs(),f
def line(t,f,a,b):
    """the pitch line of one phrase: (place 0..1, Hz), with stray jumps taken out"""
    q=(t>=a-.02)&(t<=b+.02)&np.isfinite(f); tv=(t[q]-a)/(b-a); v=f[q].copy(); far=np.abs(12*np.log2(v/np.median(v)))<10; tv,v=tv[far],v[far]; keep=np.ones(len(v),bool)
    for i in range(len(v)):
        w=v[max(0,i-4):i+5]; keep[i]=abs(12*np.log2(v[i]/np.median(w)))<7
    return tv[keep],v[keep]
def anch(tv,v,K):
    A=[]
    for k in range(K):
        m=(tv>=k/K-1e-9)&(tv<(k+1)/K+1e-9); A.append(np.median(12*np.log2(v[m])) if m.sum()>=2 else np.nan)
    A=np.array(A); ok=np.isfinite(A)
    return np.interp(np.arange(K),np.arange(K)[ok],A[ok]) if ok.sum() else None
if sys.argv[1].endswith('.json'):   # a flow sheet: the times, pitch lines and loudness of somebody's phrases, and nothing of their voice
    Fs=json.load(open(sys.argv[1])); P=[tuple(p) for p in Fs['when']][:N]; AH=[np.array(a) for a in Fs['pitch']][:N]; KS=[len(a) for a in AH]; LD=Fs['loud'][:N]
else:
    his=load(sys.argv[1]); th,fh=f0of(his); H=240; e=np.array([np.sqrt((his[i:i+2*H]**2).mean()) for i in range(0,len(his)-2*H,H)]); dbh=20*np.log10(e/e.max()+1e-6); on=dbh>-34; P=[];i=0
    while i<len(on):
        if on[i]:
            j=i
            while j<len(on) and on[j:j+20].any(): j+=1
            while not on[j-1]: j-=1
            if j-i>=8: P.append((i*.01,j*.01))
            i=j
        else: i+=1
    P=P[:N]; KS=[int(np.clip(round((b-a)/.12),5,16)) for a,b in P]; AH=[anch(*line(th,fh,a,b),K) for (a,b),K in zip(P,KS)]; LD=[float(np.percentile(dbh[int(a*100):int(b*100)],90)) for a,b in P]
    if os.environ.get('SHEET'): json.dump(dict(when=[[round(a,2),round(b,2)] for a,b in P],pitch=[[round(float(v),2) for v in a] for a in AH],loud=[round(v,1) for v in LD],note='pitch is in semitones (12*log2 of Hz), at even steps along each phrase'),open(os.environ['SHEET'],'w'))
pool=[[] for _ in P]; cache={}
for f in sys.argv[3:]:
    sj=f.replace('.wav','.seg.json')
    if not os.path.exists(sj): continue
    x=load(f); t,fo=f0of(x); cache[f]=x
    for k,s in enumerate(json.load(open(sj))[:N]):
        if not s or not s['ok'] or s['b']-s['a']<.2: continue
        A=anch(*line(t,fo,s['a'],s['b']),KS[k])
        if A is None: continue
        c=AH[k]-A; r=(P[k][1]-P[k][0])/(s['b']-s['a']); cost=np.abs(c).mean()+.5*np.abs(c).max()+6*abs(np.log2(r))+(20 if not STR[0]<=r<=STR[1] else 0); pool[k].append((cost,f,s['a'],s['b'],c,r))
out=np.zeros(int((P[-1][1]+1.0)*SR)); rep=[]
for k,(ha,hb) in enumerate(P):
    EX=[q.split(':') for q in os.environ.get('EXCL','').split(',') if q]; pool[k]=[q for q in pool[k] if not any(int(e[0])==k+1 and e[1] in q[1] for e in EX)]
    assert pool[k],'no good take of phrase %d'%(k+1); cost,f,oa,ob,c,r=min(pool[k],key=lambda q:q[0]); x=cache[f]; pad=.07; a=max(0,oa-pad); b=min(len(x)/SR,ob+pad); seg=x[int(a*SR):int(b*SR)].copy(); n=int(.035*SR); seg[:n]*=np.linspace(0,1,n); seg[-n:]*=np.linspace(1,0,n)
    man=call(parselmouth.Sound(seg,SR),'To Manipulation',.01,60,380); pt=call(man,'Extract pitch tier'); K=KS[k]; cx=(np.arange(K)+.5)/K; cc=np.clip(c,-LIM,LIM); new=call('Create PitchTier','p',0,b-a)
    for i in range(1,call(pt,'Get number of points')+1):
        t=call(pt,'Get time from index',i); v=call(pt,'Get value at index',i); call(new,'Add point',t,v*2**(float(np.interp(np.clip((t+a-oa)/(ob-oa),0,1),cx,cc))/12))
    rc=float(np.clip(r,*STR)); call([man,new],'Replace pitch tier'); dt=call('Create DurationTier','d',0,b-a); call(dt,'Add point',0,rc); call(dt,'Add point',b-a,rc); call([man,dt],'Replace duration tier'); y=call(man,'Get resynthesis (overlap-add)').values[0].copy(); m=int(.012*SR); y[:m]*=np.linspace(0,1,m); y[-m:]*=np.linspace(1,0,m)
    g=10**((LD[k]+1.8)/20); y=y/(np.percentile(np.abs(y),99.5)+1e-9)*.55*g; s=max(0,int((ha-pad*rc)*SR)); out[s:s+len(y)]+=y[:len(out)-s]
    rep.append(dict(k=k+1,take=os.path.basename(f),his=[ha,hb],ours=[oa,ob],stretch=round(r,2),moved=round(float(np.abs(c).mean()),1),most=round(float(np.abs(c).max()),1),n=len(pool[k]))); print('%2d  %-9s of %2d | his %5.2f-%5.2f | ours %.2fs x%.2f | pitch moved %.1f st on average, %.1f at most%s'%(k+1,os.path.basename(f)[:-4],len(pool[k]),ha,hb,ob-oa,r,rep[-1]['moved'],rep[-1]['most'],'  (held to %g)'%LIM if rep[-1]['most']>LIM else ''))
sf.write(sys.argv[2],out/np.abs(out).max()*.89,SR); json.dump(rep,open(sys.argv[2].replace('.wav','.json'),'w'))
