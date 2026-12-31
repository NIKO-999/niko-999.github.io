"""THE MUSIC, made from Cathedral in ../sound (an organ going round in threes, voices, a bell on each cue), laid round this film: held back until the light leaves, climbing as the line is drawn, a breath, the hit where it turns real, a breath, and the biggest one as it is the icon.
   python score.py out.wav      (needs fluidsynth; see ../sound). What it makes is kept as sound.m4a, since the machines that join the film have no instruments"""
import os,sys; H=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[H,os.path.join(H,'..','sound')]; import scores; from scores import *; from times import HIT,TICK,BREAK,BIG,LOOP,LINE0,LINE1; from times import T as END
# eight beats from the first hit to the icon, so everything else falls on one too
C=dict(T=END,hits=[BIG-k*(BIG-HIT)/8 for k in (19,14,11,8,5)],big=BIG,out=[LOOP-.25,END-.04],sfx=[['air',2.45],['sand',LINE0,6.0],['air',4.4],['flame',HIT],['air',HIT+.25],['tap',TICK],['air',BREAK+.45],['sand',BREAK,BIG-.1],['air',BIG+1.6]])
class Two(scores.Mix):
    """the same room with a second breath in it, before the first hit"""
    def __init__(s,C,seed=1): super().__init__(C,seed); s.hole=s.hole*(1-.90*ss(HIT-.46,HIT-.14,s.t)*(1-ss(HIT-.03,HIT-.005,s.t)))
    def play(s,bank,prog,notes,*a,**k):          # the first two bells are far off: at full strength they were a church
        if (bank,prog)==(0,14) and len(notes)>4: notes=[(q,l,m,v*(.34 if q<LINE0-.5 else .5 if q<HIT-.5 else 1)) for q,l,m,v in notes]
        super().play(bank,prog,notes,*a,**k)
scores.Mix=Two; s,K,k=scores.choir(C); print('bpm',K.bpm,'bent by',round(K.err*100,1),'%')
s.reverse(HIT-.24,2.2,.46,(55,62,67,70,74)); s.sub(HIT,128,38.9,1.5,.40,.62); s.play(128,48,[(HIT,3,36,.85),(HIT+.004,3,35,.8)],-19,.3,.6,hole=False); s.play(0,14,[(HIT,5,55,.85),(HIT+.01,5,67,.6)],-22,.4,.7,hole=False); s.horn(HIT,31,2.2,.13,.7,hole=False)
s.sub(TICK,92,55,4.5,.12,.3); s.rise(BREAK-.1,BIG-.33,.26,350,9000)
s.play(0,14,[(BIG+2.1,4,82,.35),(BIG+2.35,4,89,.25)],-28,.5,.7); up=1+(3.2-1.3*ss(2.8,5.2,s.t))*(1-ss(HIT-.5,HIT-.12,s.t))
for q in (s.dry,s.near,s.far): q*=up          # a phone's speaker has to be able to say the quiet part
s.out(sys.argv[1],**k)
