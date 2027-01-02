"""python sep.py in.wav out_voice.wav   lifts a voice off the music under it (an open MDX-Net model, run here)"""
import sys,numpy as np,onnxruntime as ort,soundfile as sf
so=ort.SessionOptions(); so.intra_op_num_threads=4; M=ort.InferenceSession('sep/voc.onnx',so,providers=['CPUExecutionProvider']); I=M.get_inputs()[0]; print(I.name,I.shape)
F,T=I.shape[2],I.shape[3]; NF=7680 if F==3072 else 6144; HOP=1024; NB=NF//2+1; CH=HOP*(T-1); TR=NF//2; GEN=CH-2*TR; win=np.hanning(NF+1)[:-1]
def stft(x):
    xp=np.pad(x,((0,0),(TR,TR)),mode='reflect'); idx=np.arange(NF)[None]+HOP*np.arange(T)[:,None]; return np.fft.rfft(xp[:,idx]*win,axis=-1).transpose(0,2,1)
def istft(S):
    fr=np.fft.irfft(S.transpose(0,2,1),n=NF,axis=-1)*win; n=NF+HOP*(T-1); o=np.zeros((2,n)); w=np.zeros(n)
    for t in range(T): o[:,t*HOP:t*HOP+NF]+=fr[:,t]; w[t*HOP:t*HOP+NF]+=win**2
    return (o/np.maximum(w,1e-8))[:,TR:TR+CH]
x,sr=sf.read(sys.argv[1]); assert sr==44100; x=x.T if x.ndim==2 else np.stack([x,x]); n=x.shape[1]; pad=GEN-n%GEN; xp=np.concatenate([np.zeros((2,TR)),x,np.zeros((2,pad)),np.zeros((2,TR))],1); out=[]
for i in range(0,n+pad,GEN):
    S=stft(xp[:,i:i+CH]); a=np.stack([S[0].real,S[0].imag,S[1].real,S[1].imag])[None,:,:F].astype(np.float32); p=M.run(None,{I.name:a})[0][0]; Z=np.zeros((2,NB,T),complex); Z[0,:F]=p[0]+1j*p[1]; Z[1,:F]=p[2]+1j*p[3]; out.append(istft(Z)[:,TR:-TR])
y=np.concatenate(out,1)[:,:n]*1.009; sf.write(sys.argv[2],y.T,sr); sf.write(sys.argv[2].replace('.wav','_music.wav'),(x-y).T,sr); print('voice %.1f dB, music %.1f dB'%(10*np.log10((y**2).mean()),10*np.log10(((x-y)**2).mean())))
