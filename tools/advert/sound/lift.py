"""python lift.py in.wav out.wav   the quiet parts brought up so a phone speaker plays them. Slow, so a hit is still a hit and a black is still silent"""
import wave,numpy as np,sys
from scipy.ndimage import uniform_filter1d as uf
from scipy.signal import butter,sosfiltfilt
w=wave.open(sys.argv[1]); sr=w.getframerate(); y=np.frombuffer(w.readframes(w.getnframes()),'<i2').reshape(-1,2).T/32768
def ph(z): s=butter(4,250,'high',fs=sr,output='sos'); return sosfiltfilt(s,z)
def lift(y,amt=.42,ref=-17,mx=7,win=1.2):
    r=10*np.log10(uf((y**2).mean(0),int(win*sr))+1e-7); g=np.clip((ref-r)*amt,-2.5,mx); g*=np.clip((r+58)/14,0,1); g=uf(g,int(.5*sr)); return y*10**(g/20)
z=lift(y); z=np.tanh(z*1.0)/1.0; p=abs(z).max(); z=z*(10**(-1.2/20)/p)
o=wave.open(sys.argv[2],'w'); o.setnchannels(2); o.setsampwidth(2); o.setframerate(sr); o.writeframes((z.T*32767).astype('<i2').tobytes())
