"""python flow.py voice.wav [out.json]   the flow of a voice: each phrase, how long, how fast, how high, which way it moves, how loud, and the gap after it"""
import sys,json,numpy as np,soundfile as sf,parselmouth
f=sys.argv[1]; snd=parselmouth.Sound(f); x,sr=sf.read(f); x=x if x.ndim==1 else x.mean(1)
pit=snd.to_pitch_ac(time_step=.01,pitch_floor=60,pitch_ceiling=350,very_accurate=True,silence_threshold=.03,voicing_threshold=.5,octave_jump_cost=.5); f0=pit.selected_array['frequency']; tt=pit.xs(); f0[f0==0]=np.nan
H=int(sr*.01); e=np.array([np.sqrt((x[i:i+2*H]**2).mean()) for i in range(0,len(x)-2*H,H)]); db=20*np.log10(e/np.nanmax(e)+1e-6); on=db>float(sys.argv[3] if len(sys.argv)>3 else -34)
# phrases: sound, broken by gaps of 0.22 s or more
seg=[];i=0
while i<len(on):
    if on[i]:
        j=i
        while j<len(on) and (on[j] or not on[j:j+22].any()==False and on[j:j+22].any()): j+=1
        seg.append([i,j]); i=j
    else: i+=1
seg=[s for s in seg if s[1]-s[0]>=8]; m=[]
for s in seg:
    if m and s[0]-m[-1][1]<22: m[-1][1]=s[1]
    else: m.append(s)
med=np.nanmedian(f0); st=lambda h:12*np.log2(h/med); out=[]
for k,(a,b) in enumerate(m):
    t0,t1=a*.01,b*.01; q=(tt>=t0)&(tt<=t1); p=f0[q]; v=p[np.isfinite(p)]
    if len(v)<4: continue
    n=len(v); third=max(2,n//3); head,mid,tail=np.median(v[:third]),np.median(v[third:n-third]) if n>2*third else np.median(v),np.median(v[-third:])
    pk=t0+np.nanargmax(np.where(q,np.nan_to_num(np.interp(tt,np.arange(len(db))*.01,db),nan=-99),-99)[q])*.01
    out.append(dict(t0=round(t0,2),t1=round(t1,2),dur=round(t1-t0,2),gap=round((m[k+1][0]*.01-t1) if k+1<len(m) else 0,2),mid=round(float(st(np.median(v))),1),lo=round(float(st(np.percentile(v,5))),1),hi=round(float(st(np.percentile(v,95))),1),start=round(float(st(head)),1),end=round(float(st(tail)),1),last=round(float(st(np.median(v[-max(2,n//6):]))),1),loud=round(float(np.percentile(db[a:b],90)),1)))
print(f,'middle %.0f Hz, whole range %.1f semitones (5th to 95th), phrases %d'%(med,st(np.nanpercentile(f0,95))-st(np.nanpercentile(f0,5)),len(out)))
for o in out: print('%5.2f-%5.2f  %4.2fs  gap %4.2f | pitch mid %+5.1f  from %+5.1f to %+5.1f (last bit %+5.1f)  range %4.1f | loud %5.1f'%(o['t0'],o['t1'],o['dur'],o['gap'],o['mid'],o['start'],o['end'],o['last'],o['hi']-o['lo'],o['loud']))
if len(sys.argv)>2 and sys.argv[2]!='-': json.dump(dict(med=float(med),ph=out),open(sys.argv[2],'w'))
