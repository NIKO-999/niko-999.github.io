"""python take.py OUT "the words" ref.flac [seed,seed,...]   the voice in the adverts, picked by the owner over one with a melody drawn for each line ("it changes the tonality, but it doesn't make sense").
   Chatterbox (MIT, free to use), run here: https://huggingface.co/onnx-community/chatterbox-ONNX   put its tokenizer.json in cb/ and speech_encoder, embed_tokens, conditional_decoder and language_model_q4 (.onnx and .onnx_data) in cb/onnx/;  pip install onnxruntime tokenizers soundfile
   ref.flac is eight seconds of our own made voice, never a real person's: use it every time, so every advert has the same voice. About half a minute a take on four cores: make several, have the words read back, and keep one that says Solva.
   All of it in ONE GO and never a line at a time: "it sounds like a robot because it's just like cutting sentences". The words run on, joined up with so and because."""
import numpy as np,onnxruntime as ort,soundfile as sf,sys,time; from tokenizers import Tokenizer
so=ort.SessionOptions(); so.intra_op_num_threads=int(__import__("os").environ.get("TH","4")); S=lambda f:ort.InferenceSession('cb/onnx/'+f,so,providers=['CPUExecutionProvider']); TK=Tokenizer.from_file('cb/tokenizer.json')
enc,emb,lm,dec=S('speech_encoder.onnx'),S('embed_tokens.onnx'),S('language_model_q4.onnx'),S('conditional_decoder.onnx')
def voice(f):
    x,sr=sf.read(f); x=x if x.ndim==1 else x.mean(1); return enc.run(None,{'audio_values':x[None].astype(np.float32)})
def speak(text,ref,ex=.5,temp=.8,seed=0,mx=420,cfg=0):
    r=np.random.default_rng(seed); ids=np.array([TK.encode(text).ids],np.int64); pos=np.where(ids>=6561,0,np.arange(ids.shape[1])[None]-1); E=np.array([ex],np.float32); e=emb.run(None,{'input_ids':ids,'position_ids':pos,'exaggeration':E})[0]; ce,pt,xv,pf=ref; e=np.concatenate((ce,e),1); past={f'past_key_values.{l}.{k}':np.zeros((1,16,0,64),np.float32) for l in range(30) for k in('key','value')}; am=np.ones((1,e.shape[1]),np.int64); G=[6561]
    for i in range(mx):
        o=lm.run(None,dict(inputs_embeds=e,attention_mask=am,**past)); L=o[0][0,-1].astype(np.float64); u=np.unique(G); L[u]=np.where(L[u]<0,L[u]*1.2,L[u]/1.2)
        if temp>0: p=np.exp((L-L.max())/temp); p/=p.sum(); k=np.argsort(-p); c=np.cumsum(p[k]); n=max(1,int((c<.95).sum())+1); k=k[:n]; k=k[p[k]>=.05*p[k[0]]]; q=p[k]/p[k].sum(); t=int(r.choice(k,p=q))
        else: t=int(L.argmax())
        G.append(t)
        if t==6562: break
        past={k:v for k,v in zip(past,o[1:])}; am=np.concatenate([am,np.ones((1,1),np.int64)],1); e=emb.run(None,{'input_ids':np.array([[t]],np.int64),'position_ids':np.array([[i+1]],np.int64),'exaggeration':E})[0]
    g=np.array([[q for q in G[1:] if q<6561]],np.int64); w=dec.run(None,{'speech_tokens':np.concatenate([pt,g],1),'speaker_embeddings':xv,'speaker_features':pf})[0]; return np.squeeze(w)
if __name__=='__main__':
    out,text,ref=sys.argv[1:4]; ref=voice(ref)
    for s in (sys.argv[4] if len(sys.argv)>4 else '11,12,13').split(','): y=speak(text,ref,.45,.7,int(s)); f=f'{out}_{s}.wav'; sf.write(f,y,24000); print(f,'%.1fs'%(len(y)/24000),flush=True)
