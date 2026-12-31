"""THE FIVE, PUT TOGETHER: the shot, the lines said over it, the end drawn on, the first close-up coming up under it, the film look, and the frames.   python cut.py DIR OUT W first last step"""
import sys,os; HERE=os.path.dirname(os.path.abspath(__file__)); sys.path[:0]=[os.path.dirname(HERE),HERE]; from grade import *; from times import *
EXP=1.12
DIR,OUT,W,F0,F1,ST=sys.argv[1],sys.argv[2],int(sys.argv[3]),*map(int,sys.argv[4:7]); H=W*16//9; os.makedirs(OUT,exist_ok=True); U=W/1080
ss=lambda a,b,x:(lambda u:u*u*(3-2*u))(min(1,max(0,(x-a)/(b-a)))); sm=lambda u:(lambda u:u*u*u*(u*(u*6-15)+10))(min(1,max(0,u)))
def size(a):
    if a.shape[1]==W: return a
    return np.maximum(np.stack([np.asarray(Image.fromarray(a[...,c]).resize((W,H),Image.BICUBIC if a.shape[1]<W else Image.LANCZOS)) for c in range(3)],2),0)
def shot(f):
    p=f'{DIR}/{f:04d}.exr'; return size(read(p))*EXP if os.path.exists(p) else None
def layer(p): a=np.asarray(Image.open(p).convert('RGBA')).astype(np.float32)/255; a[...,:3]*=a[...,3:]; return [Image.fromarray(a[...,c]) for c in range(4)]
IC=layer(HERE+'/../../../ios-wrapper/assets/icons/AppIcon-Ember.png'); NM=layer(f'{HERE}/lay/name.png'); SAID=[(layer(f'{HERE}/lay/a{i}.png'),layer(f'{HERE}/lay/b{i}.png')) for i in range(5)]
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
    b=sm((u+.35)/3.0); D=1.42+2.03*b; px=.5/(2*D*18/46)*1080; cy=960-.15*b/(2*D*18/46)*1080                    # where the sand icon is, by the same camera
    g=sm((u-NAME)/1.5); nw=px*2.352; full=px+px*.224+nw; cx=540+(-(full-px)/2)*g; al=ss(0,.10,u)
    # a light that lands with it and stays, low
    hit=np.exp(-max(0,u)*1.5)*ss(-.02,.07,u); gl=np.exp(-(((xx-540)/(430+260*g))**2+((yy-cy-20)/(330-70*g))**2)*1.25); gl2=np.exp(-(((xx-cx)/(px*.8))**2+((yy-cy)/(px*.8))**2)*1.1); L=(gl*(.085+.30*hit)+gl2*(.10+.42*hit))[...,None]*EM*al
    o=1-(1-o)*(1-np.clip(L**.80,0,1))
    # the sand turns smooth, from the bottom left up, as if the light had wiped it
    wipe=np.clip(((u-.02)/.42)*1.9-((xx-cx)/px+.5+.5-(yy-cy)/px)*.5*1.0+.0,0,1); wipe=wipe*wipe*(3-2*wipe); k=place(IC,cx,cy,px); mk=squircle(cx,cy,px)*wipe
    # the name comes out from behind it
    if g>0:
        x1=cx+px/2+px*.224+nw/2; nx=x1-(1-g)*(nw+px*.42); n=place(NM,nx+px*.0,cy-px*.006,(NM[0].size[0]/2)*px/200); lim=np.clip((xx-(cx+px*.16))/(px*.42),0,1)*ss(0,.25,g); a=n[...,3]*lim; gn=(soft(a,9)*.30+soft(a,30)*.42)[...,None]*EM; o=1-(1-o)*(1-np.clip(gn*ss(.15,1,g),0,1)); o=o*(1-a[...,None])+n[...,:3]*lim[...,None]*.97
    sh=soft(mk,16)*.35*g; o=o*(1-mk[...,None])+k[...,:3]*mk[...,None]; flash=(mk*np.exp(-max(0,u)*4.2)*.55)[...,None]*np.array([1,.74,.52]); o=1-(1-o)*(1-flash)
    # and the last of the light goes once round its edge
    v=ss(.18,.5,u)*(1-ss(1.75,2.25,u))
    if v>0:
        q=np.maximum(np.abs(np.stack([xx-cx,yy-cy]))-px*(.5-.2237),0); sd=np.hypot(q[0],q[1])-px*.2237+np.minimum(np.maximum(np.abs(xx-cx),np.abs(yy-cy))-px*(.5-.2237),0); an=np.arctan2(xx-cx,-(yy-cy)); w=-2.2+6.9*sm((u-.12)/2.0); d=(an-w+np.pi)%(2*np.pi)-np.pi; run=np.exp(-(np.where(d>0,d/.16,d/.75))**2)*v
        e=(np.exp(-(sd/1.15)**2)*1.0)[...,None]*np.array([1,.93,.86])+(np.exp(-np.maximum(sd,0)/16)*(sd>-1.5)*.42)[...,None]*EM; o=1-(1-o)*(1-np.clip(e*run[...,None],0,1))
    return o
TOPY=316; STEP=104
def says(o,t):
    """one line, and then its answer in the app's colour under it. The top of the picture is let go dark behind them, and they come and go softly. Over the friend's page it is dark further down, or its own title (Ruby is training) stands in the words"""
    for (a,b,z),(la,lb) in zip(WORDS,SAID):
        if not a-.05<t<z+.6: continue
        out=ss(z,z+.45,t); k=ss(a,a+.55,t)*(1-out); x_=170*ss(b-.05,b+.45,t) if la is SAID[4][0] else 0; v_=np.clip((yy-330-x_)/(330-x_),0,1); sh=1-.93*k*(1-v_*v_*(3-2*v_)); o=o*np.clip(sh,0,1)[...,None]
        for L,at,y in ((la,a,TOPY),(lb,b,TOPY+STEP)):
            e=ss(at,at+.60,t)*(1-out)
            if e<=0: continue
            w=place(L,540,y+15*(1-ss(at,at+.75,t))**2-10*out,L[0].size[0]/2); bl=10*(1-ss(at,at+.60,t))**1.5+9*out; w=np.stack([soft(w[...,c],bl) for c in range(4)],2)*e; gl=soft(w[...,3],24)[...,None]*(EM*.16 if L is lb else .05); o=1-(1-o)*(1-gl); o=o*(1-w[...,3:])+w[...,:3]*.97
    return o
if __name__=='__main__':
    for f in range(F0,min(F1,round(T*FPS)),ST):
        p=f'{OUT}/{f:04d}.jpg'
        if os.path.exists(p): continue
        t=f/FPS; a=shot(f)
        if a is None: continue
        g=grade(a,seed=f,grain=0,raw=True)
        if t>=LOOP-1e-6: k=ss(LOOP,T-.02,t); g=g*k; o=end(np.zeros_like(g),t)*(1-k); g=1-(1-g)*(1-o)      # the first close-up comes up as the name goes
        else: g=says(end(g*(1-ss(LOOP-.8,LOOP-.03,t)),t),t)      # the last sparks go before the close-up comes, never in one frame
        Image.fromarray(finish(g,f,.005)).save(p,quality=98,subsampling=0)
    print('ok')
