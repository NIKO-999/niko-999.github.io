"""OVER HIS SHOULDER, PUT TOGETHER: the shot, the icon and the name drawn on, the film look, and the frames.   python cut.py DIR OUT W first last step"""
import sys,os,json; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path.insert(0,os.path.dirname(HERE)); from grade import *
FPS=30; T=31.7; BIG=26.7; EXP=1.16
DIR,OUT,W,F0,F1,ST=sys.argv[1],sys.argv[2],int(sys.argv[3]),*map(int,sys.argv[4:7]); H=W*16//9; os.makedirs(OUT,exist_ok=True); U=W/1080
ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(min(1,max(0,(x-a)/(b-a)))); sm=lambda u:(lambda u:u*u*u*(u*(u*6-15)+10))(min(1,max(0,u)))
def shot(f): p=f'{DIR}/{f:04d}.exr'; return calm(read(p),f) if os.path.exists(p) else None
def calm(a,f):
    """few samples leave a lamp's round blur speckled, and speckle boils once it moves: smoothed inside each round alone, never over an edge"""
    q=f'{DIR}.l/{f:04d}.json'
    for x,y,r in (json.load(open(q)) if os.path.exists(q) else []):
        cx,cy,R=(x+1)*W/2,H/2-y*W/2,r*W/2+6*U; x0,x1,y0,y1=max(0,int(cx-R)),min(W,int(cx+R)+1),max(0,int(cy-R)),min(H,int(cy+R)+1)
        if x1-x0<8 or y1-y0<8: continue
        b=a[y0:y1,x0:x1].copy(); l=b.max(2); C=float(np.percentile(l,85)); Y,X=np.mgrid[y0:y1,x0:x1]; g=np.clip((R-np.hypot(X-cx,Y-cy))/(5*U),0,1)[...,None]
        if C<.02: continue
        o=b
        for k,(n,st) in enumerate(((9,3),(12,4))):
            n,st=max(1,round(n*U)),max(1,round(st*U)); pad=((n,n),(n,n)); po=np.pad(o,pad+((0,0),),'edge'); pl=np.pad(gaussian_filter(o.max(2),1.2*U),pad,'edge'); c0=pl[n:-n,n:-n]; S=np.zeros_like(o); Z=np.zeros(c0.shape,np.float32); hh,ww=c0.shape
            for dy in range(-n,n+1,st):
                for dx in range(-n,n+1,st):
                    v=pl[n+dy:n+dy+hh,n+dx:n+dx+ww]; w=np.exp(-((v-c0)/(.30*C))**2-(dx*dx+dy*dy)/(.55*n*n)); S+=po[n+dy:n+dy+hh,n+dx:n+dx+ww]*w[...,None]; Z+=w
            o=S/Z[...,None]
        a[y0:y1,x0:x1]=b*(1-g)+o*g
    return a
def layer(p): a=np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)/255; a[...,:3]*=a[...,3:]; return [Image.fromarray(a[...,c]) for c in range(4)]
IC=layer(HERE+'/../../../ios-wrapper/assets/icons/AppIcon-Ember.png'); NM=layer(HERE+'/lay/name.png')
yy,xx=np.mgrid[0:H,0:W].astype(np.float32); xx=(xx+.5)/U; yy=(yy+.5)/U               # everything below is said at 1080 wide
def place(L,cx,cy,w):
    """a layer with its middle at cx,cy and w wide, to a fraction of a pixel"""
    sw,sh=L[0].size; k=w*U/sw; h=sh*k; x0,y0=cx*U-w*U/2,cy*U-h/2; X0,Y0=int(np.floor(x0))-1,int(np.floor(y0))-1; X1,Y1=int(np.ceil(x0+w*U))+1,int(np.ceil(y0+h))+1; o=np.zeros((H,W,4),np.float32); m=max(2,int(4/k))
    pad=[Image.new('F',(sw+2*m,sh+2*m)) for _ in L]; [q.paste(a,(m,m)) for q,a in zip(pad,L)]; b=((X0-x0)/k+m,(Y0-y0)/k+m,(X1-x0)/k+m,(Y1-y0)/k+m)
    M=int(max(0,-b[0],-b[1],b[2]-sw-2*m,b[3]-sh-2*m))+2; pad=[(lambda g:(g.paste(q,(M,M)),g)[1])(Image.new('F',(q.width+2*M,q.height+2*M))) for q in pad]; b=tuple(v+M for v in b)
    r=np.stack([np.asarray(q.resize((X1-X0,Y1-Y0),Image.LANCZOS,box=b)) for q in pad],2); a0,b0,a1,b1=max(0,X0),max(0,Y0),min(W,X1),min(H,Y1); o[b0:b1,a0:a1]=np.clip(r[b0-Y0:b1-Y0,a0-X0:a1-X0],0,1); return o
def squircle(cx,cy,s,soft=1.2): q=np.maximum(np.abs(np.stack([xx-cx,yy-cy]))-s*(.5-.2237),0); return np.clip((s*.2237-np.hypot(q[0],q[1]))/soft+.5,0,1)
def soft(a,s): return gaussian_filter(a,s*U) if s*U>.25 else a
EM=np.array([1.,.36,.13],np.float32)
def end(o,t):
    """from the moment the sand is the icon"""
    u=t-BIG
    if u<-.02: return o
    b=sm((u+.35)/3.4); px=486/(1+2.03/1.42*b); cy=960                    # where the sand icon is, by the same camera (shoulder.py: D0, IS)
    g=sm((u-1.05)/1.45); nw=px*2.352; full=px+px*.224+nw; cx=540+(-(full-px)/2)*g; al=ss(0,.10,u)
    # a light that lands with it and stays, low
    hit=np.exp(-max(0,u)*1.5)*ss(-.02,.07,u); gl=np.exp(-(((xx-540)/(430+260*g))**2+((yy-cy-20)/(330-70*g))**2)*1.25); gl2=np.exp(-(((xx-cx)/(px*.8))**2+((yy-cy)/(px*.8))**2)*1.1); L=(gl*(.085+.30*hit)+gl2*(.10+.42*hit))[...,None]*EM*al
    o=1-(1-o)*(1-np.clip(L**.80,0,1))
    # the sand turns smooth, from the bottom left up, as if the light had wiped it
    wipe=np.clip(((u-.02)/.42)*1.9-((xx-cx)/px+.5+.5-(yy-cy)/px)*.5,0,1); wipe=wipe*wipe*(3-2*wipe); k=place(IC,cx,cy,px); mk=squircle(cx,cy,px)*wipe
    # the name comes out from behind it
    if g>0:
        x1=cx+px/2+px*.224+nw/2; nx=x1-(1-g)*(nw+px*.42); n=place(NM,nx,cy-px*.006,(NM[0].size[0]/2)*px/200); lim=np.clip((xx-(cx+px*.16))/(px*.42),0,1)*ss(0,.25,g); a=n[...,3]*lim; gn=(soft(a,9)*.30+soft(a,30)*.42)[...,None]*EM; o=1-(1-o)*(1-np.clip(gn*ss(.15,1,g),0,1)); o=o*(1-a[...,None])+n[...,:3]*lim[...,None]*.97
    sh=soft(mk,16)*.35*g; o=o*(1-mk[...,None])+k[...,:3]*mk[...,None]; flash=(mk*np.exp(-max(0,u)*4.2)*.55)[...,None]*np.array([1,.74,.52]); return 1-(1-o)*(1-flash)
if __name__=='__main__':
    for f in range(F0,min(F1,round(T*FPS)),ST):
        p=f'{OUT}/{f:04d}.jpg'
        if os.path.exists(p): continue
        t=f/FPS; a=shot(f)
        if a is None: continue
        g=grade(a*EXP,seed=f,grain=0,raw=True); g=end(g,t); g*=ss(0,.45,t+.10)*(1-ss(30.45,31.45,t))*(1 if t<8.6 else ss(8.95,9.42,t)); g=finish(g,f,.005); Image.fromarray(g).save(p,quality=98,subsampling=0)
    print('ok')
