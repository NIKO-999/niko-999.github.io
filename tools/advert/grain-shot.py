"""SHOT A: one grain in the dark, a light goes through it, and there are hundreds.   python grain-shot.py W H SPP out first last step"""
import sys,time,os; sys.path.insert(0,os.path.dirname(__file__)); from grains import *
W,H,SPP,OUT,F0,F1,ST=int(sys.argv[1]),int(sys.argv[2]),int(sys.argv[3]),sys.argv[4],*map(int,sys.argv[5:8]); os.makedirs(OUT,exist_ok=True)
s=reset(W,H,SPP); K=kinds(); r=np.random.default_rng(4); G=[shape(3,6,21,34.)]+[shape(i+1,4) for i in range(1,9)]
for g in G: g.data.materials.append(K[0]); g.hide_render=True
D=[]
def add(i,kind,p,sc,v,w,rot):
    o=bpy.data.objects.new('d',G[i].data); bpy.context.collection.objects.link(o); o.material_slots[0].link='OBJECT'; o.material_slots[0].material=K[kind]; o.scale=[sc]*3; o.rotation_mode='AXIS_ANGLE'; D.append((o,np.array(p,float),np.array(v,float),w,rot)); return o
hero=add(0,2,(0,0,0),1.,(0,0,0),(.25,.9,.2),.34)
N=0
while N<300:
    z=r.uniform(-30,13.5); half=(18-z)*.30; x,y=r.uniform(-1.35,1.35)*half,r.uniform(-1.2,1.2)*half*1.78; sc=float(r.uniform(.40,1.0)); R=math.hypot(x,y)
    if z>-1.5 and R<2.3+sc+max(0,z)*.045: continue          # the way the camera comes back is kept clear
    if -9<z<=-1.5 and R<2.6: continue
    if z>9 and r.random()<.5: continue
    a=r.normal(size=3); N+=1; add(int(r.integers(1,9)),int(r.choice(4,p=[.38,.22,.27,.13])),(x,y,z),sc,(-.15+r.normal()*.09,-.10+r.normal()*.07,r.normal()*.05),tuple(a/np.linalg.norm(a)),float(r.uniform(.12,.55)))
c=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',c); bpy.context.collection.objects.link(cam); s.camera=cam; c.sensor_width=36; c.sensor_fit='HORIZONTAL'; c.lens=60; c.dof.use_dof=True; c.dof.aperture_blades=0
E=lin('#ff5a22'); WM=(1,.80,.62)
back=area('back',(0,0,-9),(0,0,0),1.4,16,0,E); halo=area('halo',(0,0,-9),(0,0,0),.35,14,0,WM); rim=area('rim',(0,0,0),(0,0,0),.4,9,0,(1,.9,.82)); key=area('key',(-8,6,7),(0,0,0),1.2,5,0,(1,.86,.74))
ss=lambda a,b,x: (lambda t:t*t*(3-2*t))(min(1,max(0,(x-a)/(b-a))))
def pose(f):
    t=f/30; go=t+1.5*max(0,t-3.5)**2
    for o,p,v,w,rot in D:
        q=p+v*go+(np.array([1.5,.5,.3])*max(0,t-3.5)**2*1.3 if o is not hero else np.array([.5,.15,.3])*max(0,t-3.8)**2); o.location=q; o.rotation_axis_angle=(rot*t+2.1,*w)
    # it holds on the one grain, then comes back and there are hundreds
    e=ss(.7,5.6,t); d=5.0+13.2*e**1.25; an=.34-.42*ss(0,5,t); cam.location=(math.sin(an)*d,.35*d*.16*(1-2*e)*1.2,math.cos(an)*d); aim(cam,(0,.05*d*e,0)); L=(Vector(cam.location)-hero.location).length; c.dof.focus_distance=L-.62; c.dof.aperture_fstop=.09-.055*ss(.8,3.2,t)
    # one light, coming up behind it and crossing
    u=ss(-.6,5.0,t); X=-9+17*u; back.location=(X,3.2-2.4*u,-10); aim(back,(X*.10,0,0)); halo.location=(X*.8,3-2.2*u,-7.5); aim(halo,(0,0,0))
    on=ss(.25,2.3,t); hit=math.exp(-((t-2.45)/.5)**2); out=1-ss(4.0,4.75,t)
    back.data.energy=(60+3300*on+2600*hit)*out; halo.data.energy=(40+560*on+800*hit)*out; rim.location=(X*.35+4.2,5.2,-3.2); aim(rim,(0,0,0)); rim.data.energy=(95+170*ss(.8,2.4,t))*out*ss(-.25,.35,t); key.data.energy=(5+75*ss(1.6,3.2,t))*out
if __name__=='__main__':
    for f in range(F0,F1,ST):
        p=f'{OUT}/{f:04d}.exr'
        if os.path.exists(p): continue
        t=time.time(); pose(f); s.cycles.seed=f; s.render.filepath=p; bpy.ops.render.render(write_still=True); print('DONE',f,round(time.time()-t,1),flush=True)
