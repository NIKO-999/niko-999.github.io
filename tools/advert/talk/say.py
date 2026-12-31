"""python say.py   the voice: Kokoro 82M (Apache 2.0, free to use), run here. Makes v.wav and t.json, when each line starts and ends. Put its files in k/ first:
   https://huggingface.co/onnx-community/Kokoro-82M-v1.0-ONNX   onnx/model.onnx and voices/am_michael.bin, am_onyx.bin, am_fenrir.bin, bm_george.bin;  pip install kokoro-onnx soundfile
   Solva is said by its sounds: left to itself it says Solver."""
import numpy as np,soundfile as sf,sys,glob,os
from kokoro_onnx import Kokoro
V={os.path.basename(f)[:-4]:np.fromfile(f,np.float32).reshape(-1,1,256) for f in glob.glob('k/*.bin')}
V['deep']=(V['am_michael']*.55+V['am_onyx']*.45).astype(np.float32); V['warm']=(V['am_michael']*.5+V['bm_george']*.5).astype(np.float32); V['push']=(V['am_fenrir']*.6+V['am_michael']*.4).astype(np.float32)
np.savez('k/voices.npz',**V); K=Kokoro('k/model.onnx','k/voices.npz')
L=[('What did you lift last week?',.17),("You don't know.",.27),('Solva does.',.30),('Last time, eighty.',.24),('Today, eighty two and a half.',.25),('Go and beat it.',.4)]
def trim(x):
    e=np.abs(x); k=np.where(e>.012)[0]; return x[max(0,k[0]-500):k[-1]+1400]
def make(v,sp=1.,lang='en-us'):
    o=[np.zeros(int(24000*.25))]; T=[]; t=.25
    for s,g in L:
        p=K.tokenizer.phonemize(s,lang); p=p.replace('lvɚ','lvə').replace('lvəɹ','lvə').replace('lvəɹ ','lvə '); x,sr=K.create(p,voice=v,speed=sp,lang=lang,is_phonemes=True); x=trim(x); T.append((round(t,3),round(t+len(x)/sr,3),s)); o+=[x,np.zeros(int(sr*g))]; t+=len(x)/sr+int(sr*g)/sr
    return np.concatenate(o),T
def f0(x,sr=24000):
    r=[]
    for i in range(0,len(x)-1200,600):
        w=x[i:i+1200]*np.hanning(1200)
        if np.sqrt((w**2).mean())<.02: continue
        a=np.correlate(w,w,'full')[1199:]; lo,hi=sr//220,sr//65; k=lo+np.argmax(a[lo:hi]); 
        if a[k]>.35*a[0]: r.append(sr/k)
    return np.median(r),np.percentile(r,10),np.percentile(r,90)
if __name__=='__main__':
    import json; x,T=make('deep',1.,'en-us'); c=int(.13*24000); sf.write('v.wav',x[c:],24000); json.dump([(round(a-.13,3),round(b-.13,3),q) for a,b,q in T],open('t.json','w')); print(T)
