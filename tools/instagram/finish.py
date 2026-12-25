"""The stills: drawn at twice the size and brought down, with a grain too fine to see so the dark violet has no steps in it, then saved the way Instagram likes them."""
import sys,glob,os; import numpy as np; from PIL import Image
src,dst,W,H=sys.argv[1],sys.argv[2],int(sys.argv[3]),int(sys.argv[4]); os.makedirs(dst,exist_ok=True); rng=np.random.default_rng(7)
for f in sorted(glob.glob(src+'/*.png')):
    i=Image.open(f).convert('RGB').resize((W,H),Image.LANCZOS); a=np.asarray(i).astype(np.float32)
    a+=(rng.random((H,W,1))-rng.random((H,W,1)))*1.15          # the same grain on all three colours, so it never tints
    Image.fromarray(np.clip(a+.5,0,255).astype(np.uint8)).save(dst+'/'+os.path.basename(f)[:-4]+'.jpg',quality=94,subsampling=0,optimize=True)
fs=sorted(glob.glob(dst+'/*.jpg')); print(len(fs),'files',sum(os.path.getsize(f) for f in fs)//1000,'KB')
