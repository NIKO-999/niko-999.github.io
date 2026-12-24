import numpy as np, re, sys, fast_simplification as fs
from concurrent.futures import ProcessPoolExecutor
G=[('Chest','pectoralis'),('Shoulders','deltoid'),('Triceps','triceps|anconeus'),('Biceps','biceps brachii|brachialis|coracobrach'),('Hamstrings','biceps femoris|semitend|semimemb'),('Quads','rectus femoris|vastus|sartorius'),('Glutes','gluteus|tensor fasc'),('Calves','gastroc|soleus|calcaneal tendon'),('Abs','rectus abd|external oblique|serratus anterior'),('Back','latissimus|trapezius|rhomboid|infraspin|teres|iliocost|longissimus|spinalis|supraspin'),('Tract','iliotib')]
def one(l):
    i,n,k=l.split('\t')
    try:
        b=open(f'stl/{i}.stl','rb').read(); c=int(np.frombuffer(b[80:84],'<u4')[0]); d=np.frombuffer(b[84:84+50*c],np.dtype([('n','<f4',3),('v','<f4',(3,3)),('a','<u2')]))['v'].reshape(-1,3)
    except Exception as e: return None
    q,idx=np.unique(np.round(d*200).astype('i8'),axis=0,return_inverse=True); V=(q/200).astype('f4'); F=idx.reshape(-1,3).astype('i4'); F=F[(F[:,0]!=F[:,1])&(F[:,1]!=F[:,2])&(F[:,0]!=F[:,2])]
    t=30000 if k=='m' else 6000
    if len(F)>t: V,F=fs.simplify(V,F,1-t/len(F))
    g='Bone' if k=='b' else next((a for a,r in G if re.search(r,n,re.I) and not re.search('pronator|pelvi',n)),'Other'); return n,g,V.astype('f4'),F.astype('i4')
if __name__=='__main__':
    L=[l for l in open('parts.tsv').read().split('\n') if l and not re.search('artery|vein|colliculus|platysma',l)]
    with ProcessPoolExecutor(4) as p: R=[r for r in p.map(one,L,chunksize=6) if r]
    np.save('body.npy',np.array(R,dtype=object),allow_pickle=True); A=np.concatenate([r[2] for r in R]); print(len(R),A.min(0),A.max(0),sum(len(r[3]) for r in R))
