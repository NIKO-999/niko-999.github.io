"""one pose a frame, camera and all, blurred over half a frame. python swing.py job every offset [frames]"""
import sys,json,time,os,math; from phone import *
J=json.load(open(sys.argv[1])); n,k=int(sys.argv[2]),int(sys.argv[3]); only=set(map(int,sys.argv[4:])); os.makedirs(J['outdir'],exist_ok=True); S,cam,roots=scene(J); o=roots[0]
def at(P,key=None):
    pose(o,P,True); cam.location=(0,0,P['dist']); cam.data.lens=108*P['dist']/60; bpy.context.view_layer.update()
    if key is not None: o.keyframe_insert('rotation_euler',frame=key); cam.keyframe_insert('location',frame=key); cam.data.keyframe_insert('lens',frame=key)
for i,f in enumerate(J['frames']):
    F=f['f']
    if (only and F not in only) or (not only and i%n!=k) or os.path.exists('%s/%03d.json'%(J['outdir'],F)): continue
    t=time.time(); A,B=f['a'],f['b']; Q=[]
    for d in (o,cam,cam.data): d.animation_data_clear()
    for u in(0,.5,1): at({q:A[q]*(1-u)+B[q]*u for q in A}); Q.append(corners(S,cam,roots,J))
    moving=max(abs(A[q]-B[q]) for q in('yaw','pitch','roll'))>.12; S.render.use_motion_blur=moving
    if moving: S.render.motion_blur_shutter=1; at(A,9.5); at(B,10.5)
    else: at({q:(A[q]+B[q])/2 for q in A})
    S.frame_set(10); shoot(S,'%s/%03d'%(J['outdir'],F),{'Q':Q,'P':{q:(A[q]+B[q])/2 for q in A}}); print('F',F,'%.1fs'%(time.time()-t),flush=True)
print('ALL',flush=True)
