import re,pickle,sys,numpy as np
sys.argv=['x','60000','x']; src=open('mesh.py').read(); a=src.index('B=np.load'); exec(src[:a])
V,F=stl('skin-FMA7163.stl'); keep=(V[F][:,:,2]>1478+92*np.clip(V[F][:,:,1]/130,-1.2,.1)).all(1); V,F=tidy(V,F[keep]); print(len(F),V.min(0),V.max(0)); V,F=fs.simplify(V,F,1-90000/len(F))
Q=pickle.load(open('seen.pkl','rb')); Q=[q for q in Q if q[1]!='Skin']; P=Q+[('head','Skin',V.astype('f4'),F.astype('i4'))]
allv=np.concatenate([p[2] for p in P]); off=np.cumsum([0]+[len(p[2]) for p in P]); allf=np.concatenate([p[3]+o for p,o in zip(P,off)]); R=RayMeshIntersector(trimesh.Trimesh(allv,allf,process=False)); rng=np.random.default_rng(3)
b=src.index('def sky'); c=src.index('# what nobody'); exec(src[b:c])
s=sky(V,normals(V,F),60)>.05; f=F[s[F].any(1)]; m=trimesh.Trimesh(V,f,process=False); c=max(trimesh.graph.connected_components(m.face_adjacency,nodes=np.arange(len(f))),key=len); f=f[c]; V,f=tidy(V,f); m=trimesh.Trimesh(V,f,process=False); print('kept',len(f),V.min(0),V.max(0),[len(x) for x in trimesh.graph.connected_components(m.face_adjacency)][:8]); pickle.dump(Q+[('head','Skin',V.astype('f4'),f.astype('i4'))],open('seen.pkl','wb'))
