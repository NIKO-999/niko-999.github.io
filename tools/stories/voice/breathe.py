"""the chosen take with a breath put in where something has to be seen.  python breathe.py take.wav  -> v.wav, t.json"""
import sys,json,re,numpy as np,soundfile as sf; from scipy.signal import resample_poly; from faster_whisper import WhisperModel
LEAD=.25; x,sr=sf.read(sys.argv[1]); W=WhisperModel('wh',device='cpu',compute_type='int8'); s,_=W.transcribe(resample_poly(x,2,3).astype(np.float32),word_timestamps=True,language='en'); w=[[re.sub(r'[^a-z0-9]','',q.word.lower()),q.start,q.end] for k in s for q in k.words]
e=np.sqrt(np.convolve(x**2,np.ones(480)/480,'same')); n=lambda k,i=0:[q for q in w if q[0]==k][i]
GAP=[(n('well'),.35),([q for q in w if q[0]=='tap'][1],.40),([q for q in w if q[0]=='and' and q[1]>n('squat',1)[1]][0],.35),([q for q in w if q[0]=='you' and q[1]>n('there')[1]][0],.55)]
out=[np.zeros(int(LEAD*sr))]; last=0; add=[]
for q,g in GAP:
    a=int((q[1]-.22)*sr); b=int((q[1]+.06)*sr); c=a+int(e[a:b].argmin()); p=x[last:c].copy(); f=240; p[-f:]*=np.linspace(1,0,f); 
    if last: p[:f]*=np.linspace(0,1,f)
    out+=[p,np.zeros(int(g*sr))]; last=c; add.append((c/sr,g)); print('breath at %.2f, level %.4f'%(c/sr,e[c]))
p=x[last:].copy(); p[:240]*=np.linspace(0,1,240); out+=[p,np.zeros(sr)]; y=np.concatenate(out); sf.write('v.wav',y*.9/np.abs(y).max(),sr)
sh=lambda t:round(float(t+LEAD+sum(g for c,g in add if t>=c-.03)),2); T=[[a,sh(b),sh(c)] for a,b,c in w]; json.dump(T,open('t.json','w')); print(' '.join(f'{a}@{b}' for a,b,_ in T),'| ends',T[-1][2])
