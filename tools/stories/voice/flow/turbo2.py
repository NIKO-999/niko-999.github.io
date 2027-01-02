"""python turbo2.py OUT text STYLE.wav VOICE.wav seeds   the words are said in the manner of STYLE (its pace and melody lead the writing of the speech) and sounded in VOICE (whose sound the decoder draws)"""
import numpy as np,onnxruntime as ort,soundfile as sf,sys,os; from tokenizers import Tokenizer
so=ort.SessionOptions(); so.intra_op_num_threads=int(os.environ.get('TH','2')); S=lambda f:ort.InferenceSession('tb/onnx/'+f+'.onnx',so,providers=['CPUExecutionProvider']); TK=Tokenizer.from_file('tb/tokenizer.json')
enc,emb,lm,dec=S('speech_encoder_fp16'),S('embed_tokens_fp16'),S('language_model_q4'),S('conditional_decoder_fp16'); KV=[i for i in lm.get_inputs() if i.name.startswith('past')]; HD=KV[0].shape[1],KV[0].shape[3]
rd=lambda f:(lambda x,sr:(x if x.ndim==1 else x.mean(1)))(*sf.read(f)); ce=enc.run(None,{'audio_values':rd(sys.argv[3])[None].astype(np.float32)})[0]; _,pt,xv,pf=enc.run(None,{'audio_values':rd(sys.argv[4])[None].astype(np.float32)})
def speak(text,temp,seed,mx=800):
    r=np.random.default_rng(seed); e=emb.run(None,{'input_ids':np.array([TK.encode(text).ids],np.int64)})[0]; s=emb.run(None,{'input_ids':np.array([[6561]],np.int64)})[0] if 0 else None; e=np.concatenate((ce,e),1).astype(np.float32); past={i.name:np.zeros((1,HD[0],0,HD[1]),np.float32) for i in KV}; n=e.shape[1]; pos=np.arange(n)[None].astype(np.int64); G=[6561]
    for i in range(mx):
        o=lm.run(None,dict(inputs_embeds=e,attention_mask=np.ones((1,n),np.int64),position_ids=pos,**past)); L=o[0][0,-1].astype(np.float64); u=np.unique(G); L[u]=np.where(L[u]<0,L[u]*1.2,L[u]/1.2); p=np.exp((L-L.max())/temp); p/=p.sum(); k=np.argsort(-p)[:1000]; c=np.cumsum(p[k]); k=k[:max(1,int((c<.95).sum())+1)]; q=p[k]/p[k].sum(); t=int(r.choice(k,p=q)); G.append(t)
        if t==6562: break
        past={k.name:v for k,v in zip(KV,o[1:])}; e=emb.run(None,{'input_ids':np.array([[t]],np.int64)})[0].astype(np.float32); pos=np.array([[n]],np.int64); n+=1
    g=np.array([[q for q in G[1:] if q<6561]+[4299]*3],np.int64); return np.squeeze(dec.run(None,{'speech_tokens':np.concatenate([pt,g],1),'speaker_embeddings':xv,'speaker_features':pf})[0]),len(G)
for s in sys.argv[5].split(','): y,n=speak(sys.argv[2],.8,int(s)); f=f'{sys.argv[1]}_{s}.wav'; sf.write(f,y,24000); print(f,'%.1fs'%(len(y)/24000),n,flush=True)
