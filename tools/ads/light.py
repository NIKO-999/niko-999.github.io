"""Light and layers. Everything is added up in linear light: the phone's glass keeps its reflections and the screen shines through it. The words go on last, in ordinary light."""
import json, cv2, numpy as np
SW,SH=402,874; SR=62
def lin(a): a=np.asarray(a,np.float32); return np.where(a<=.04045,a/12.92,((a+.055)/1.055)**2.4)
def srgb(a): a=np.clip(a,0,1); return np.where(a<=.0031308,a*12.92,1.055*np.power(a,1/2.4)-.055)
def shoulder(x,k=.8): return np.where(x<k,x,k+(1-k)*(1-np.exp(-(x-k)/(1-k))))
def bez(a,b,c,d,n=24):
    t=np.linspace(0,1,n)[:,None]; a,b,c,d=map(np.array,(a,b,c,d)); return (1-t)**3*a+3*(1-t)**2*t*b+3*(1-t)*t*t*c+t**3*d
def rounded(w,h,r):
    k=[q*r for q in(1.528665,1.08849296,.86840694,.63149379,.07491139,.37282383,.16905956)]
    c=np.vstack([bez((k[0],0),(k[1],0),(k[2],0),(k[3],k[4])),bez((k[3],k[4]),(k[5],k[6]),(k[6],k[5]),(k[4],k[3])),bez((k[4],k[3]),(0,k[2]),(0,k[1]),(0,k[0]))])
    a=np.stack([w-c[:,0],c[:,1]],1); b=np.stack([w-c[::-1,0],h-c[::-1,1]],1); d=np.stack([c[:,0],h-c[:,1]],1); e=np.stack([c[::-1,0],c[::-1,1]],1); return np.vstack([a,b,d,e])
_m={}
def mask(w,h):
    if (w,h) not in _m:
        s=4; m=np.zeros((h*s,w*s),np.uint8); cv2.fillPoly(m,[np.round(rounded(w*s,h*s,SR/SW*w*s)*16).astype(np.int32)],255,cv2.LINE_AA,4); _m[(w,h)]=cv2.resize(m,(w,h),interpolation=cv2.INTER_AREA).astype(np.float32)/255
    return _m[(w,h)]
def load(p): a=cv2.cvtColor(cv2.imread(p,cv2.IMREAD_UNCHANGED),cv2.COLOR_BGRA2RGBA) if cv2.imread(p,cv2.IMREAD_UNCHANGED).shape[2]==4 else cv2.cvtColor(cv2.imread(p),cv2.COLOR_BGR2RGB); return a.astype(np.float32)/255
def screen(p,bar=None):
    a=load(p)[...,:3] if isinstance(p,str) else p[...,:3].astype(np.float32)
    if bar is not None: b=load(bar) if isinstance(bar,str) else bar; b=cv2.resize(b,(a.shape[1],a.shape[0]),interpolation=cv2.INTER_AREA) if b.shape[:2]!=a.shape[:2] else b; a=a*(1-b[...,3:])+b[...,:3]*b[...,3:]
    h,w=a.shape[:2]; m=mask(w,h)[...,None]; return np.concatenate([lin(a)*m,m],2)
def warp(s,quad,W,H,ss=3):
    """premultiplied linear screen -> frame. Shrunk to about the size it is shown at first, then drawn 3x over and averaged"""
    h,w=s.shape[:2]; q=np.array(quad,np.float32); wide=max(np.linalg.norm(q[1]-q[0]),np.linalg.norm(q[2]-q[3])); k=min(1,wide*ss*1.1/w)
    if k<.98: s=cv2.resize(s,(int(round(w*k)),int(round(h*k))),interpolation=cv2.INTER_AREA); h,w=s.shape[:2]
    x0,y0=np.floor(q.min(0)-2).astype(int); x1,y1=np.ceil(q.max(0)+2).astype(int); x0,y0=max(x0,0),max(y0,0); x1,y1=min(x1,W),min(y1,H); out=np.zeros((H,W,4),np.float32)
    if x1<=x0 or y1<=y0: return out
    M=cv2.getPerspectiveTransform(np.array([[0,0],[w,0],[w,h],[0,h]],np.float32),(q-[x0,y0]).astype(np.float32)*ss); M=np.array([[1,0,-.5],[0,1,-.5],[0,0,1.]])@M@np.array([[1,0,.5],[0,1,.5],[0,0,1.]])
    big=cv2.warpPerspective(s,M,((x1-x0)*ss,(y1-y0)*ss),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_CONSTANT,borderValue=0); out[y0:y1,x0:x1]=cv2.resize(big,(x1-x0,y1-y0),interpolation=cv2.INTER_AREA); return out
def phone(render,screens,quads,gloss=.35,ss=3,expo=1.):
    """RGBA premultiplied, linear. gloss is how much of the studio is left on the lit glass"""
    r=np.load(render+'.npy').astype(np.float32) if isinstance(render,str) else render.copy(); H,W=r.shape[:2]; r[...,:3]*=expo
    for s,q in zip(screens,quads):
        if s is None: continue
        z=warp(s,q,W,H,ss); a=z[...,3:]; r[...,:3]=r[...,:3]*(1-a*(1-gloss))+z[...,:3]*.97; r[...,3:]=np.maximum(r[...,3:],a)
    return r
def over(bg,fg): return fg[...,:3]+bg*(1-fg[...,3:])
def hexl(h): return lin(np.array([int(h[i:i + 2], 16) for i in (1, 3, 5)], np.float32) / 255)
def app(name, face=None):
    face = face or ('dark' if '-dark-' in name else 'light'); return screen(f'raw3/{name}.png', f'bar-{face}.png')
def ramp(w, h, stops):
    """stops: (0 to 1 down the page, colour)"""
    y = np.linspace(0, 1, h); c = np.array([hexl(s[1]) for s in stops]); p = [s[0] for s in stops]
    return np.repeat(np.stack([np.interp(y, p, c[:, i]) for i in range(3)], 1)[:, None], w, 1).astype(np.float32)
def add(bg, p): d, c = p; return bg * (1 - d) + c * d
def shade(layer, dx, dy, blur, k, col):
    """the shadow a layer throws on the page behind it"""
    a = cv2.warpAffine(layer[..., 3], np.array([[1, 0, dx], [0, 1, dy]], np.float32), (layer.shape[1], layer.shape[0])); r = max(1, int(8 / 1))
    s = cv2.resize(a, None, fx=1 / r, fy=1 / r, interpolation=cv2.INTER_AREA); s = cv2.GaussianBlur(s, (0, 0), blur / r); s = np.clip(cv2.resize(s, (a.shape[1], a.shape[0]), interpolation=cv2.INTER_CUBIC), 0, 1) * k
    return s[..., None], hexl(col)
def words(ad, shape, w, h, folder='w'):
    a = load(f'{folder}/{ad}-{shape}.png'); a[..., :3] *= a[..., 3:]; return a if a.shape[:2] == (h, w) else cv2.resize(a, (w, h), interpolation=cv2.INTER_AREA)
def lay(img, t):
    """words go on in ordinary light, so thin letters keep the weight they were drawn with"""
    s = srgb(img); return s * (1 - t[..., 3:]) + t[..., :3]
def grain(s, k=.0042, seed=7): return s + np.random.default_rng(seed).normal(0, k, s.shape[:2])[..., None].astype(np.float32)
def quads(n): return json.load(open(f'3d/{n}.json'))
