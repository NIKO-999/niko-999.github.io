"""python act.py   the lines acted, so no two have the same tune. "I want the tonality to change so it doesn't just seem like a robot": said one at a time by say.py, all six lines started, peaked and ended on nearly the same notes.
   The sound of the voice is one half of its numbers and the delivery is the other, so the delivery is borrowed from a livelier voice (P) and the sound is not touched. Then each line gets its own melody, in semitones round 100 Hz.
   Writes v.wav and prints where each line starts, peaks and ends. pip install praat-parselmouth. Have the words read back: "Solva" said with too much of a borrowed delivery comes out as "Solve it"."""
import numpy as np,soundfile as sf,parselmouth as pm,say; from parselmouth.praat import call; from scipy.interpolate import PchipInterpolator
K,V=say.K,say.V; D=V['deep']; M=100.
def mel(x,sr=24000): return pm.Sound(x.astype(np.float64),sr).to_pitch_ac(time_step=.01,pitch_floor=60,pitch_ceiling=400).selected_array['frequency']
def go(s,p,k,sp):
    v=D.copy(); v[...,128:]=D[...,128:]*(1-k)+V[p][...,128:]*k; q=K.tokenizer.phonemize(s,'en-us').replace('lv\u025a','lv\u0259'); x,_=K.create(q,voice=v.astype(np.float32),speed=sp,lang='en-us',is_phonemes=True); e=np.where(np.abs(x)>.014)[0]; return x[max(0,e[0]-360):e[-1]+1300]
def draw(x,P,st=1.,keep=.45):
    """P: [(time, semitones)]; keep: how much of his own small movements stay on top"""
    snd=pm.Sound(x.astype(np.float64),24000); f=mel(x); t=np.arange(len(f))*.01+snd.to_pitch_ac(time_step=.01,pitch_floor=60,pitch_ceiling=400).xs()[0]; v=np.where(f>0)[0]; h=12*np.log2(f[v]/M); med=np.median(h); g=np.abs(h-med)<12; v,h=v[g],h[g]
    k=np.arange(-14,15); w=np.exp(-(k/6.)**2); sm=np.array([np.average(h[np.clip(np.arange(i-14,i+15),0,len(h)-1)],weights=w) for i in range(len(h))]); tt=t[v]; T=np.array([p[0] for p in P]); S=np.array([p[1] for p in P],float); from scipy.interpolate import PchipInterpolator
    new=PchipInterpolator(T,S)(np.clip(tt,T[0],T[-1]))+(h-sm)*keep
    m=call(snd,'To Manipulation',.01,60,400); pt=call('Create PitchTier','p',0,snd.duration); [call(pt,'Add point',float(a),float(M*2**(b/12))) for a,b in zip(tt,new)]; call([m,pt],'Replace pitch tier')
    if st!=1.: d=call('Create DurationTier','d',0,snd.duration); call(d,'Add point',0,st); call([m,d],'Replace duration tier')
    return call(m,'Get resynthesis (overlap-add)').values[0]

#  words, whose delivery and how much of it, speed / melody (second, semitones), how much of his own small movement stays, how long, how loud, where he leans
LINES=[('What did you lift last week?','am_michael',1.,1.,[(0,2.5),(.12,1.2),(.28,.6),(.42,5.8),(.60,2.2),(.80,1.0),(.98,.8),(1.18,3.6),(1.40,4.8)],.45,1.0,0.,[(.45,2.2)]),
("You don't know.",'am_michael',.6,.92,[(0,-1.0),(.12,-.6),(.26,1.6),(.42,-1.2),(.62,-3.4),(.97,-5.2)],.30,1.08,-2.2,[]),
('Solva does.','am_michael',.4,.95,[(0,3.6),(.16,6.6),(.36,2.8),(.46,2.0),(.60,4.8),(.78,.8),(1.03,-2.8)],.45,1.0,.4,[(.14,2.0)]),
('Last time, eighty.','am_puck',.6,1.,[(0,.2),(.10,.4),(.24,3.0),(.44,1.4),(.60,2.2),(.72,2.4),(.86,.4),(1.02,.9)],.40,1.04,-.8,[]),
('Today, eighty two and a half!','am_michael',.6,1.,[(0,2.2),(.08,2.4),(.20,7.0),(.42,4.0),(.56,3.8),(.72,8.0),(.92,4.4),(1.08,3.8),(1.22,6.4),(1.40,2.4),(1.63,.2)],.45,1.0,1.0,[(.72,1.8),(1.24,1.6)]),
('Go and beat it!','am_puck',.6,.94,[(0,4.6),(.10,5.0),(.24,1.8),(.37,6.6),(.50,3.0),(.64,-2.0),(.97,-6.0)],.40,1.08,1.6,[(.37,2.6)])]
START=(.12,1.883,3.05,4.416,5.88,7.796)   # the film's own seconds, the same as in scene.js
if __name__=='__main__':
    y=np.zeros(24000*10+1200)
    for at,(s,p,k,sp,P,keep,st,g,lean) in zip(START,LINES):
        z=draw(go(s,p,k,sp),P,st,keep); t=np.arange(len(z))/24000/st; q=np.full(len(z),g,float)
        for a,d in lean: q+=d*np.exp(-((t-a)/.11)**2)
        z=z*10**(q/20); z[:120]*=np.linspace(0,1,120); z[-600:]*=np.linspace(1,0,600); i=int(at*24000); y[i:i+len(z)]+=z; f=mel(z); f=12*np.log2(f[f>0]/M); n=max(3,len(f)//6); print(s,'starts %.1f, peaks %.1f, ends %.1f'%(np.median(f[:n]),np.percentile(f,97),np.median(f[-n:])))
    sf.write('v.wav',y*.9/np.abs(y).max(),24000)
