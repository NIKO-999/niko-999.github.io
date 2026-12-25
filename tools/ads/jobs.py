"""Where the phones stand, how they are lit and how they move. python jobs.py   writes 3d/*.j for phone.py and turn.py"""
import json
L=[{"n":"L","at":[-26,4,14],"size":[10,40],"rot":[0,-62,0],"k":5},{"n":"R","at":[26,4,14],"size":[10,40],"rot":[0,62,0],"k":5},{"n":"T","at":[0,30,10],"size":[40,14],"rot":[70,0,0],"k":4}]; ease=lambda x:1-(1-min(1,max(0,x)))**3.3; FPS=30; SH=.5   # half a frame of blur
def seq(D,f): return [{'t0':f(max(0,(i-SH/2)/FPS)),'t1':f((i+SH/2)/FPS)} for i in range(int(round(D*FPS)))]
cam={"dist":62,"lens":112,"y":1.2,"tilt":-1.1}; X=4.08
base={"w":1080,"h":1100,"lights":L,"floor":-7.49,"key":{"w":2600,"size":12,"at":[0,30,-9],"to":[0,-6,2]},"cam":cam}
open_=lambda t:(lambda y:[{"x":-X,"yaw":-y},{"x":X,"yaw":y}])(91-(91-31)*ease(t/1.35))
F=seq(1.35,open_); json.dump(dict(base,scale=.9,samples=64,least=6,noise=.075,threads=2,phones=open_(9),frames=F,border=[.07,.06,.93,.95],outdir='3d/open'),open('3d/open.j','w'))
json.dump(dict(base,out='3d/pair',scale=1.35,samples=48,phones=open_(9)),open('3d/pair.j','w'))
def rise(t): e=ease(t/1.25); return [{"yaw":52+(20-52)*e,"pitch":16+(-6-16)*e,"roll":-19+(-5+19)*e}]
tb={"w":1000,"h":1500,"order":"rz","lights":L,"cam":{"dist":60,"lens":108}}
json.dump(dict(tb,scale=1.13,samples=64,least=6,noise=.075,threads=2,phones=rise(9),frames=seq(1.25,rise),border=[0,.42,1,1],outdir='3d/rise'),open('3d/rise.j','w'))
print(len(F),int(1.25*30))
json.dump(dict(tb,out='3d/ta',scale=1.3,samples=40,phones=rise(9)),open('3d/ta.j','w'))
json.dump({"out":"3d/flat","w":700,"h":1400,"lights":L,"cam":{"dist":150,"lens":335},"phones":[{}],"scale":1.2,"samples":40},open('3d/flat.j','w'))
