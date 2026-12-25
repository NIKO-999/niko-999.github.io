"""The phones on the move, one 3D frame at a time, each blurred the way a camera would blur it.
   python turn.py <job.json> <every> <offset>     job: a phone.py job plus frames:[{t0:[phones],t1:[phones]}], outdir"""
import sys, json, time, os
from phone import *
J=json.load(open(sys.argv[1])); n,k=int(sys.argv[2]),int(sys.argv[3]); os.makedirs(J['outdir'],exist_ok=True); S,cam,roots=scene(J); rz=J.get('order')=='rz'
def at(P):
    for o,p in zip(roots,P): pose(o,p,rz)
    bpy.context.view_layer.update()
def mixp(a,b,u): return [{q:a[i].get(q,0)*(1-u)+b[i].get(q,0)*u for q in set(a[i])|set(b[i])} for i in range(len(a))]
order=list(enumerate(J['frames'])); order=order[::-1] if len(sys.argv)>4 else order   # any fourth word: from the last frame back, so two can share a job
for i,f in order:
    if i%n!=k or os.path.exists('%s/%03d.json'%(J['outdir'],i)): continue
    t=time.time(); A,B=f['t0'],f['t1']; Q=[]
    for o in roots: o.animation_data_clear()
    for u in(0,.25,.5,.75,1): at(mixp(A,B,u)); Q.append(corners(S,cam,roots,J))
    still=A==B; S.render.use_motion_blur=not still
    if still: at(A); S.frame_set(10)
    else:
        S.render.motion_blur_shutter=1; S.render.motion_blur_position='CENTER' if hasattr(S.render,'motion_blur_position') else S.cycles.motion_blur_position
        for fr,P in((9.5,A),(10.5,B)):
            at(P)
            for o in roots: o.keyframe_insert('rotation_euler',frame=fr); o.keyframe_insert('location',frame=fr)
        for o in roots:
            ac=o.animation_data.action
            try: cs=ac.fcurves
            except AttributeError: cs=[c for l in ac.layers for st in l.strips for b in st.channelbags for c in b.fcurves]
            for c in cs:
                for kp in c.keyframe_points: kp.interpolation='LINEAR'
        S.frame_set(10)
    shoot(S,'%s/%03d'%(J['outdir'],i),Q); print('F',i,'%.1fs'%(time.time()-t),flush=True)
print('ALL',flush=True)
