"""THE BODY AS A LIVE 3D MODEL, for the Warm up site. Run after tools/plan-body/prep.py, in its folder:  python mesh.py <triangles> <out.bin>
A corner is 16 bytes: place (3 x int16), muscle and hollow (2 x uint8), normal (3 x int8), pad, along and across the fibres (int16, int16).
Fibres: a muscle runs from one end to the other, so "along" is a heat map between its two ends and "across" is how far off its middle line a point is.
The triangles are told apart by nearness (a walk down the body), so the file squeezes small."""
import numpy as np, re, sys, fast_simplification as fs, struct, gzip
from trimesh.ray.ray_pyembree import RayMeshIntersector
import trimesh, scipy.sparse as sp, scipy.sparse.linalg as sl
GR=['Chest','Shoulders','Triceps','Biceps','Hamstrings','Quads','Glutes','Calves','Abs','Back','Tract','Other','Bone','Skin']
HEAD=r'mandible|occipital|parietal|temporal|frontal|zygomatic|maxilla|digastric|capitis|sternohy|omohy|masseter|mylo|genio|stylo|nasal|vomer|sphenoid|ethmoid|lacrimal|palatine|hyoid|orbicular|buccin|cartilage of larynx|thyro|crico'
WANT=int(sys.argv[1]); OUT=sys.argv[2]
def stl(f):
    b=open(f,'rb').read(); c=int(np.frombuffer(b[80:84],'<u4')[0]); d=np.frombuffer(b[84:84+50*c],np.dtype([('n','<f4',3),('v','<f4',(3,3)),('a','<u2')]))['v'].reshape(-1,3)
    q,i=np.unique(np.round(d*100).astype('i8'),axis=0,return_inverse=True); F=i.reshape(-1,3).astype('i4'); F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]; return (q/100).astype('f4'),F
def tidy(V,F):
    u,i=np.unique(F,return_inverse=True); return V[u],i.reshape(-1,3).astype('i4')
def normals(V,F):
    n=np.cross(V[F[:,1]]-V[F[:,0]],V[F[:,2]]-V[F[:,0]]); N=np.zeros_like(V)
    for k in range(3): np.add.at(N,F[:,k],n)
    return N/np.maximum(np.linalg.norm(N,axis=1,keepdims=True),1e-9)
def fibres(V,F,g):
    c=V-V.mean(0); w,e=np.linalg.eigh(c.T@c); t=c@e[:,2]
    if g in('Bone','Skin') or len(V)<30: return np.full(len(V),.5),np.zeros(len(V))
    if e[2,2]<0: t=-t
    lo,hi=np.quantile(t,.03),np.quantile(t,.97); E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); E=np.concatenate([E,E[:,::-1]]); L=np.linalg.norm(V[E[:,0]]-V[E[:,1]],axis=1); A=sp.coo_matrix((1/np.maximum(L,.05),(E[:,0],E[:,1])),shape=(len(V),)*2).tocsr(); D=sp.diags(np.asarray(A.sum(1)).ravel())-A
    fx=(t<=lo)|(t>=hi); u=np.where(t>=hi,1.,0.); fr=np.where(~fx)[0]; bd=np.where(fx)[0]
    try: u[fr]=sl.spsolve((D[fr][:,fr]+sp.eye(len(fr))*1e-6).tocsc(),-(D[fr][:,bd]@u[bd]))
    except Exception: u=(t-lo)/(hi-lo)
    u=np.clip(np.nan_to_num(u,nan=.5),0,1)
    # the middle line, and the way the muscle is widest across it, a slice at a time
    s=np.zeros(len(V)); K=24; b=np.clip((u*K).astype(int),0,K-1); mid=np.array([V[b==k].mean(0) if (b==k).sum()>3 else [np.nan]*3 for k in range(K)])
    ok=~np.isnan(mid[:,0]); X=np.arange(K)
    if ok.sum()<3: return u,s
    mid=np.stack([np.interp(X,X[ok],mid[ok,j]) for j in range(3)],1); m=np.stack([np.interp(u*K-.5,X,mid[:,j]) for j in range(3)],1); d=V-m; ax=e[:,1]; p=d@ax; wd=np.array([np.quantile(np.abs(p[b==k]),.95) if (b==k).sum()>3 else np.nan for k in range(K)]); ok=~np.isnan(wd); wd=np.interp(X,X[ok],wd[ok]); h=np.maximum(np.interp(u*K-.5,X,wd),.8)
    # each fibre keeps the number it has at the belly: from there it is handed on, corner to corner, along the way the muscle runs
    r=np.abs(u-.5); belly=r<max(.03,np.quantile(r,.04)); s=np.where(belly,d@ax,0.); o=np.argsort(r); I=np.repeat(np.arange(len(V)),np.diff(A.indptr)); J=A.indices; g0=np.maximum(r[I]-r[J],0)*A.data; W3=sp.csr_matrix((g0**3,J,A.indptr),shape=A.shape); sm=np.asarray(W3.sum(1)).ravel()
    for k in o:
        if belly[k] or sm[k]<=0: continue
        a,b=W3.indptr[k],W3.indptr[k+1]; s[k]=W3.data[a:b]@s[W3.indices[a:b]]/sm[k]
    M=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1e-9))@A
    for _ in range(14): s=.4*s+.6*(M@s)
    return u,s          # in millimetres at the belly, so every muscle's fibres are as fine as the next one's
import os
B=np.load('body.npy',allow_pickle=True); P=[]
for n,g,V,F in B:
    if re.search(HEAD,n,re.I): continue
    if g=='Bone' and re.search('vertebra|rib|sacrum|lung|disc',n,re.I) and not re.search('sternum|clavic',n,re.I): pass
    P.append((n,g,V.astype('f4'),F))
HAVE=os.path.exists('seen.pkl')
if not HAVE:
    V,F=stl('skin-FMA7163.stl'); top=V[:,2].max(); keep=(V[F][:,:,2]>1452+0*top).all(1)
    V,F=tidy(V,F[keep]); print('skin',len(F),V.min(0),V.max(0))
    V,F=fs.simplify(V,F,1-60000/len(F)) if len(F)>60000 else (V,F); P.append(('head','Skin',V.astype('f4'),F.astype('i4')))
if HAVE: import pickle; P=[(n,g,V,F) for n,g,V,F in pickle.load(open('seen.pkl','rb'))]
allv=np.concatenate([p[2] for p in P]); off=np.cumsum([0]+[len(p[2]) for p in P]); allf=np.concatenate([p[3]+o for p,o in zip(P,off)]); print('parts',len(P),'tris',len(allf),flush=True)
R=RayMeshIntersector(trimesh.Trimesh(allv,allf,process=False)); rng=np.random.default_rng(3)
def sky(V,N,k,far=None):
    hit=np.zeros(len(V))
    for j in range(k):
        d=rng.normal(size=V.shape); d/=np.linalg.norm(d,axis=1,keepdims=True); d=d+N; d/=np.maximum(np.linalg.norm(d,axis=1,keepdims=True),1e-6); o=V+N*.6
        if far is None: hit+=R.intersects_any(o,d)
        else:
            loc,ri,_=R.intersects_location(o,d,multiple_hits=False); L=np.linalg.norm(loc-o[ri],axis=1); hit[ri]+=np.clip(1-L/far,0,1)
    return 1-hit/k
# what nobody can ever see is thrown away first, then the rest is thinned to fit
Q=P if HAVE else []
for n,g,V,F in ([] if HAVE else P):
    v=sky(V,normals(V,F),48); s=v>.03; f=F[s[F].any(1)]
    if len(f)<40: continue
    V,f=tidy(V,f); Q.append((n,g,V,f))
import pickle; HAVE or pickle.dump(Q,open('seen.pkl','wb')); tot=sum(len(q[3]) for q in Q); print('seen',len(Q),tot,flush=True); r=min(1,WANT/tot); out=[]; ix=[]; o=0; from collections import Counter; C=Counter()
from scipy.spatial import cKDTree
def soften(V,F,k):          # the head is nobody's: its face is smoothed away, like a shop's dummy
    E=np.concatenate([F[:,[0,1]],F[:,[1,2]],F[:,[2,0]]]); E=np.concatenate([E,E[:,::-1]]); A=sp.coo_matrix((np.ones(len(E)),(E[:,0],E[:,1])),shape=(len(V),)*2).tocsr(); A.data[:]=1; M=sp.diags(1/np.maximum(np.asarray(A.sum(1)).ravel(),1))@A; X=V.astype('f8')
    for _ in range(k): X=X+.5*(M@X-X); X=X-.52*(M@X-X)
    return X.astype('f4')
Q=[(n,g,soften(V,F,int(os.environ.get('SOFT','60'))) if g=='Skin' else soften(V,F,{'Glutes':26,'Abs':14,'Back':8,'Chest':6,'Bone':0,'Other':3}.get(g,5)),F) for n,g,V,F in Q]
for n,g,V,F in Q:
    U0,S0=fibres(V,F,g); V0=V; rr=min(1,r*({'Bone':.5,'Other':.5}.get(g,1.35) if WANT>50000 else {'Bone':.45,'Other':.45}.get(g,1.6))) if g!='Skin' else min(1,(9000 if WANT>50000 else 700)/len(F))
    if WANT<50000:          # the small one is seen from far off: corners closer than a centimetre become one
        c=18 if g not in('Bone','Other') else 24
        q=np.round(V/c).astype('i4'); uq,iv=np.unique(q,axis=0,return_inverse=True); iv=iv.ravel(); W0=np.zeros((len(uq),3)); np.add.at(W0,iv,V); W0/=np.bincount(iv)[:,None]; F=iv[F].astype('i4'); F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
        if len(F)<4: continue
        _,k=np.unique(np.sort(F,1),axis=0,return_index=True); V,F=tidy(W0.astype('f4'),F[k])
    elif len(F)>(80 if WANT>50000 else 24) and rr<1: V,F=fs.simplify(V,F,1-rr,agg=5 if WANT>50000 else 10); V,F=tidy(V.astype('f4'),F.astype('i4'))
    N=normals(V,F); a=sky(V,N,96,160); dd,kk=cKDTree(V0).query(V,4); ww=1/(dd+.05); ww/=ww.sum(1,keepdims=True); u=(U0[kk]*ww).sum(1); s=(S0[kk]*ww).sum(1); q=np.stack([V[:,0],V[:,2]-900,-V[:,1]-60],1); nn=np.stack([N[:,0],N[:,2],-N[:,1]],1)
    b=np.zeros(len(V),np.dtype([('p','<i2',3),('g','u1'),('a','u1'),('n','i1',3),('z','i1'),('u','<i2'),('s','<i2')])); b['p']=np.clip(np.round(q*30),-32767,32767); b['g']=GR.index(g); b['a']=np.round(a*255); b['n']=np.round(nn*127); b['u']=np.round(u*30000); b['s']=np.round(np.clip(s*120,-32000,32000)); out.append(b); ix.append(F+o); o+=len(V); C[g]+=len(F)
b=np.concatenate(out); f=np.concatenate(ix).astype('<u4'); print(C); print('corners',len(b),'tris',len(f))
raw=struct.pack('<II',len(b),len(f))+b.tobytes()+f.tobytes(); open(OUT,'wb').write(raw)
# split into planes and written as differences, which is what gzip likes
A=b.view('u1').reshape(-1,16); w=b.view('<i2').reshape(-1,8).astype('i4'); d=np.diff(f.ravel().astype('i8'),prepend=0); z=((d<<1)^(d>>63)).astype('<u4')
pl=[np.diff(w[:,k],prepend=0).astype('<i2').tobytes() for k in (0,1,2)]+[A[:,6].tobytes(),A[:,7].tobytes()]+[np.diff(A[:,k].astype('i2'),prepend=0).astype('u1').tobytes() for k in(8,9,10)]+[np.diff(w[:,k],prepend=0).astype('<i2').tobytes() for k in(6,7)]+[z.view('u1').reshape(-1,4)[:,k].tobytes() for k in range(3)]
pk=struct.pack('<II',len(b),len(f))+b''.join(pl); g=gzip.compress(pk,9,mtime=0); open(OUT+'.gz','wb').write(g); print('raw',len(raw),'packed',len(pk),'gz',len(g))
