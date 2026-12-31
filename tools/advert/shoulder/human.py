"""A man out of MakeHuman's base mesh (makehuman.org; npm makehuman-data 0.0.2, fetched by before.sh and never kept in here): its shape for a fit young man, its own skeleton, and any pose of it. Decimetres, y up, he faces +z."""
import json,os,numpy as np
D=(os.environ.get('MH') or os.environ.get('SCR','scr')+'/mh')+'/'
d=json.load(open(D+'public/data/models/human_full_size.json')); V0=np.array(d['vertices'],float).reshape(-1,3); F=np.array(d['faces']).reshape(-1,10); assert (F[:,0]==11).all()
UV=np.array(d['uvs'][0]).reshape(-1,2); BODY=F[:,5]==0; Q=F[BODY][:,1:5]; QU=F[BODY][:,6:10]
names=sorted(json.load(open(D+'src/json/targets/target-list.json'))['targets']); T=np.memmap(D+'public/data/targets/targets.bin',np.int16,'r').reshape(len(names),-1,3)
def built(w): 
    V=V0.copy()
    for k,a in w.items(): V+=a*1e-3*T[names.index('data/targets/'+k+'.target')]
    return V
MAN={'macrodetails/caucasian-male-young':1.,'macrodetails/universal-male-young-maxmuscle-averageweight':.75,'macrodetails/universal-male-young-averagemuscle-averageweight':.25,'macrodetails/proportions/male-young-maxmuscle-averageweight-idealproportions':.6,'macrodetails/height/male-young-averagemuscle-averageweight-maxheight':.15}
REST=built(MAN); B=d['bones']; NM=[b['name'] for b in B]; PA=[b['parent'] for b in B]; IX={n:i for i,n in enumerate(NM)}
J=d['metadata']['joint_pos_idxs']; joint=lambda n,V=REST:V[J[n]].mean(0)
HEAD=np.array([joint((n if n.endswith('____head') else n+'____head')) if ((n if n.endswith('____head') else n+'____head') in J) else np.zeros(3) for n in NM])
SI=np.array(d['skinIndices']).reshape(-1,4); SW=np.array(d['skinWeights'],float).reshape(-1,4); SW/=np.maximum(SW.sum(1,keepdims=True),1e-9)
def R(ax,deg):
    a=np.asarray(ax,float); a=a/np.linalg.norm(a); t=np.radians(deg); K=np.array([[0,-a[2],a[1]],[a[2],0,-a[0]],[-a[1],a[0],0]]); return np.eye(3)+np.sin(t)*K+(1-np.cos(t))*K@K
def solve(rot):
    """rot: bone -> its turn on top of its parent's, about its own joint, in the axes he stands in at rest"""
    G=[None]*len(NM); P=np.zeros((len(NM),3))
    for i,n in enumerate(NM):
        p=PA[i]; r=rot.get(n[:-8],np.eye(3)) if n.endswith('____head') else np.eye(3)      # the skin hangs on the ____head bones, so that is where a turn goes in
        if p<0: G[i]=r; P[i]=HEAD[i]
        else: G[i]=G[p]@r; P[i]=P[p]+G[p]@(HEAD[i]-HEAD[p])
    return np.array(G),P
def skin(rot,V=REST):
    G,P=solve(rot); T_=P-np.einsum('nij,nj->ni',G,HEAD); O=np.zeros_like(V)
    for k in range(4): O+=SW[:,k:k+1]*(np.einsum('nij,nj->ni',G[SI[:,k]],V)+T_[SI[:,k]])
    return O,G,P
if __name__=='__main__':
    print('R is at x',joint('wrist.R____head'),'L',joint('wrist.L____head')); print({k:joint(k+'____head').round(2).tolist() for k in ('neck01','head','clavicle.R','shoulder01.R','upperarm01.R','lowerarm01.R','wrist.R','finger1-1.R','finger2-1.R','finger2-2.R','finger2-3.R','finger3-1.R','finger5-1.R')}); print(joint('finger2-3.R____tail'))
    print('weights reach',np.unique(SI[SW>0]).size,'heads missing',[n for n,h in zip(NM,HEAD) if not h.any()][:5]); print(REST[np.unique(Q)].min(0),REST[np.unique(Q)].max(0))
