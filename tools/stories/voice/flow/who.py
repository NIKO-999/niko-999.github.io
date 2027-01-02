"""python who.py OURS.flac HIS.wav file...   how alike two voices sound (1 = same voice), by a voice-print model: each file against our own made voice and against the one whose flow was copied.
   It is there to show the copy is of the flow and not of the person: the result should sound like OURS, not like HIS."""
import sys,numpy as np,onnxruntime as ort,soundfile as sf
so=ort.SessionOptions(); so.intra_op_num_threads=2; enc=ort.InferenceSession('cb/onnx/speech_encoder.onnx',so,providers=['CPUExecutionProvider'])
def rd(f):
    x,_=sf.read(f); x=x if x.ndim==1 else x.mean(1); e=np.array([np.sqrt((x[i:i+480]**2).mean()) for i in range(0,len(x)-480,480)]); k=np.repeat(e>.02*e.max()*3,480); return x[:len(k)][k][:240000]
E=lambda x:enc.run(None,{'audio_values':x[None].astype(np.float32)})[2][0]; c=lambda a,b:float(a@b/np.linalg.norm(a)/np.linalg.norm(b)); R=E(rd(sys.argv[1])); H=E(rd(sys.argv[2]))
print('his voice against our made voice: %.2f'%c(R,H))
for f in sys.argv[3:]: v=E(rd(f)); print(f,'against ours %.2f, against his %.2f'%(c(v,R),c(v,H)))
