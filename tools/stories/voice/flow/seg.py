"""python seg.py TEXT.txt take.wav [take.wav ...]   finds each phrase of the text in each take: a listener says roughly when each word is, and the cut is put in the silence nearest to it. Writes take.seg.json"""
import sys,re,json,difflib,numpy as np,soundfile as sf; from scipy.signal import resample_poly; from faster_whisper import WhisperModel
W=WhisperModel('wh',device='cpu',compute_type='int8',cpu_threads=int(__import__('os').environ.get('TH','1'))); nz=lambda s:re.sub(r'[^a-z0-9]','',s.lower()); NUM={'20':'twenty','1':'one'}
txt=re.sub(r'\[[a-z ]+\]','',open(sys.argv[1]).read()); PH=[[nz(w) for w in p.split() if nz(w)] for p in re.split(r'[.?!]+',txt) if p.strip()]; flat=[w for p in PH for w in p]; ends=np.cumsum([len(p) for p in PH])
for f in sys.argv[2:]:
    x,sr=sf.read(f); x=x/np.abs(x).max(); s,_=W.transcribe(resample_poly(x,2,3).astype(np.float32),word_timestamps=True,language='en',condition_on_previous_text=False,initial_prompt='Solva. Get it out of your Notes. Your workouts. Your weights. Your reps. Your sets. Your squat. Going up? Tap it once in Solva.'); hw=[(NUM.get(nz(q.word),nz(q.word)),q.start,q.end) for k in s for q in k.words if nz(q.word)]
    H=240; e=np.array([np.sqrt((x[i:i+2*H]**2).mean()) for i in range(0,len(x)-2*H,H)]); on=20*np.log10(e/e.max()+1e-6)>-36; runs=[];i=0
    while i<len(on):
        j=i
        while j<len(on) and on[j]==on[i]: j+=1
        if not on[i] and j-i>=5: runs.append((i*.01,j*.01))
        i=j
    first=np.argmax(on)*.01; last=(len(on)-np.argmax(on[::-1]))*.01; m=difflib.SequenceMatcher(None,flat,[h[0] for h in hw],autojunk=False); mp={}
    for a,b,n in m.get_matching_blocks():
        for d in range(n): mp[a+d]=b+d
    cuts=[]; bad=0
    for k in range(len(PH)-1):
        ia=max([i for i in mp if i<ends[k]],default=None); ib=min([i for i in mp if i>=ends[k]],default=None)
        if ia is None or ib is None: bad+=1; cuts.append(None); continue
        te,ts=hw[mp[ia]][2],hw[mp[ib]][1]; lo,hi=min(te,ts)-.3,max(te,ts)+.3; c=[r for r in runs if r[1]>lo and r[0]<hi and r[0]>first and r[1]<last]
        if not c: bad+=1; cuts.append(None); continue
        mid=(te+ts)/2; cuts.append(max(c,key=lambda r:(r[1]-r[0])-.6*abs((r[0]+r[1])/2-mid)))
    seg=[]; a=first
    for k in range(len(PH)):
        c=cuts[k] if k<len(cuts) else (last,last)
        if c is None or a is None or c[0]<=a: seg.append(None); a=c[1] if c else None; continue
        heard=[h[0] for h in hw if a-.12<=(h[1]+h[2])/2<=c[0]+.12]; seg.append(dict(a=round(a,2),b=round(c[0],2),heard=heard,ok=heard==PH[k])); a=c[1]
    json.dump(seg,open(f.replace('.wav','.seg.json'),'w')); print(f,'phrases found %d/%d, words right in %d'%(sum(s is not None for s in seg),len(PH),sum(bool(s and s['ok']) for s in seg)),[' '.join(s['heard']) for s in seg if s and not s['ok']],flush=True)
