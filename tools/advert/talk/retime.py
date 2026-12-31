"""the film's seconds, off the words: python retime.py take.wav   writes scene.js, k.json and v.wav where it is run; the one beside this is the film it starts from  (a: the wording that starts "You can't even remember")"""
import sys,json,re,os; import numpy as np,soundfile as sf; from scipy.signal import resample_poly; from faster_whisper import WhisperModel   # a listener that says when each word is
HERE=os.path.dirname(os.path.abspath(__file__)); W=WhisperModel('base.en',device='cpu',compute_type='int8')
LEAD=.10; f=sys.argv[1]; x,_=sf.read(f); y=resample_poly(x,16000,24000).astype(np.float32); s,_=W.transcribe(y,word_timestamps=True,language='en',initial_prompt="Solva is a gym app. You can't even remember what you lifted last week, can you? Well, Solva can. You did eighty, so today you're going for eighty two and a half."); w=[(q.word.strip().lower().strip('.,?!'),round(q.start+LEAD,2),round(q.end+LEAD,2)) for k in s for q in k.words]; print(' '.join(f'{a}@{b}' for a,b,_ in w))
def at(k,n=0,after=-1): return [q for q in w if q[0].startswith(k) and q[1]>after][n]
rem=at('remember'); what=at('what'); wk=at('week'); can=at('can',0,wk[1]); well=at('well'); sol=at('solv',0,well[1]-.01) if any(q[0].startswith('solv') for q in w) else w[[q[0] for q in w].index('well')+1]; did=[q for q in w if q[0]=='you' and q[1]>sol[2]][0]; e80=[q for q in w if q[0] in('80','eighty') and q[1]>did[1]][0]; so=at('so',0,e80[1]); e82=[q for q in w if q[0][:2] in('82','ei') and q[1]>so[1]][0]
env=np.abs(x); last=np.where(env>.02)[0][-1]/24000+LEAD; r=lambda v:round(float(v),2)
KT=dict(gone=[r(can[1]-.12),r(can[1]+.98)],wake=[r(sol[1]-.12),r(sol[1]+.55)],up80=[r(e80[1]-.62),r(e80[1]+.26)],to82=[r(e82[1]-.50),r(e82[1]+.36)],tick=r(last-.10)); KT['icon']=[r(last+.34),r(last+1.00)]; KT['smooth']=[r(last+.94),r(last+1.2)]; KT['name']=[r(last+1.06),r(last+1.62)]; KT['end']=r(last+2.55); KT['say']=r(last)
C=[[.02,what[1]-.03,["You can’t even","remember"]],[what[1]-.02,can[1]-.05,["what you lifted","last week,"]],[can[1]-.04,well[1]-.03,["can you?"]],[well[1]-.02,did[1]-.03,["Well, Solva can."]],[did[1]-.02,so[1]-.03,["You did 80,"]],[so[1]-.02,last+.55,["so today you’re","going for 82.5."]]]; C=[[r(a),r(b),l] for a,b,l in C]
s=open(HERE+'/scene.js').read()
s,n=re.subn(r"K=window\.KT=\{.*?\};",lambda m:"K=window.KT="+json.dumps(KT)+";",s,count=1); assert n==1
s,n=re.subn(r"const CAP=\[.*?\]\];",lambda m:"const CAP="+json.dumps(C,ensure_ascii=False)+";",s,count=1); assert n==1
g,wk0,u,ic,nm=KT['gone'],KT['wake'],KT['up80'],KT['icon'],KT['name']
s,n=re.subn(r"const cp=\[\[0,.*?\]\]\];",lambda m:f"const cp=[[0,[.0,.52,6.9],[0,.23,0]],[{r(g[0]+.4)},[.0,.62,6.6],[0,.18,0]],[{r(u[0])},[.0,1.05,6.5],[0,.08,0]],[{r(KT['tick']+.2)},[.0,1.25,6.15],[0,.06,0]],[{r(ic[1]+.15)},[.0,.62,6.3],[0,.24,0]],[{r(ic[1]+3)},[.0,.60,6.2],[0,.24,0]]];",s,count=1); assert n==1
def q(a,b):
    global s
    assert s.count(a)==1,(s.count(a),a); s=s.replace(a,b)
q("ss(10.5,10.7,t)",f"ss({r(KT['end']-.2)},{KT['end']},t)"); q(".05*ss(3,8.5,t)",f".05*ss({wk0[0]},{KT['tick']},t)"); q("ss(-.5,2.6,t)",f"ss(-.5,{g[0]+.6:.2f},t)"); q("ss(4.4,6.4,t)",f"ss({u[0]},{KT['to82'][1]},t)"); q("ss(6.1,8.8,t)",f"ss({KT['to82'][0]},{ic[0]},t)")
open('scene.js','w').write(s); json.dump(KT,open('k.json','w')); v=np.concatenate([np.zeros(int(LEAD*24000)),x,np.zeros(24000)]); sf.write('v.wav',v*.9/np.abs(v).max(),24000); print(KT); print(C); print('frames',round(KT['end']*30))
