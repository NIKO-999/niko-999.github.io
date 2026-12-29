import numpy as np, os; from PIL import Image
os.makedirs('scr/sandx',exist_ok=True); LIFT=1.85
for i in range(18,126):
    a=np.asarray(Image.open(f'scr/sand/{i:04d}.jpg')).astype(np.float32); H,W=a.shape[:2]; t=(i-18)/30; x=(np.arange(W)+.5)/W-.5; g=LIFT+.75*(x+.30)/.6; k=np.clip(1-(t-g)/.42,0,1)[None,:,None]; y0,y1=int(H*.625),int(H*.79); a[y0:y1]*=k; v=(np.arange(H)+.5)/H; sh=lambda a_,b_:(lambda u:u*u*(3-2*u))(np.clip((v-a_)/(b_-a_),0,1)); a*=((.10+.90*sh(.50,.65))*(1-.93*sh(.835,.905)))[:,None,None]; Image.fromarray(a.astype(np.uint8)).save(f'scr/sandx/{i:04d}.jpg',quality=94)
