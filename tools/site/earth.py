# The site's night Earth (solva/earth.webp). Needs cities/c.json (GeoNames, off the npm package all-the-cities) and cities/l.json (Natural Earth land, off world-atlas) beside it.
# the Earth at night: land in red, its real cities as light in green, one picture
import json,numpy as np
from PIL import Image,ImageDraw,ImageFilter
D='cities/';W,H=4096,2048
im=Image.new('L',(W,H));d=ImageDraw.Draw(im);X=lambda lo:(lo+180)/360*W;Y=lambda la:(90-la)/180*H
for p in json.load(open(D+'l.json')):
    d.polygon([(X(a),Y(b)) for a,b in p[0]],fill=255)
    for h in p[1:]: d.polygon([(X(a),Y(b)) for a,b in h],fill=0)
land=im.filter(ImageFilter.GaussianBlur(.8))
L=np.zeros((H,W),np.float32);rng=np.random.default_rng(4)
for lo,la,n in json.load(open(D+'c.json')):
    # a city is a scatter of points round its middle, wider the bigger it is, squeezed for the map
    k=int(min(160,1+(n/9000)**.62));s=.018+.055*(n/1e6)**.38;c=max(.15,np.cos(np.radians(la)))
    a=X(lo+rng.normal(0,s,k)/c);b=Y(la+rng.normal(0,s,k));np.add.at(L,(np.clip(b,0,H-1).astype(int),a.astype(int)%W),.55+min(1.2,n/2e6))
def f(r):
    n=int(r*3+1);k=np.exp(-.5*(np.arange(-n,n+1)/r)**2);k/=k.sum();o=np.zeros_like(L)
    for i,q in enumerate(k): o+=np.roll(L,i-n,1)*q
    p=np.zeros_like(L)
    for i,q in enumerate(k): p+=np.roll(o,i-n,0)*q
    return p
G=L*.5+f(.8)*1.3+f(3)*1.6;G=1-np.exp(-G*1.15)
halo=1-np.exp(-f(11)*3.2)
Image.merge('RGB',[land,Image.fromarray((G*255).astype('uint8')),Image.fromarray((halo*255).astype('uint8'))]).save('n10/earth.webp',quality=82,method=6)
Image.open('n10/earth.webp').resize((1600,800)).save('p1.png')
