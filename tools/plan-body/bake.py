# the body, once a view, and which muscles each plan lights: python bake.py <plans.json> <out dir>
import sys, json, os, numpy as np
from PIL import Image, ImageFilter
GR=['Chest','Shoulders','Triceps','Biceps','Hamstrings','Quads','Glutes','Calves','Abs','Back','Tract','Other','Bone']
AL={'Lower back':'Back','Core':'Abs','Legs':'Quads'}
VIEW={'ul4':'front','sb4':'front','la4':'back','pu5':'back','qd5':'legf','gf5':'legb','bs5':'front','cd5':'front','wb5':'back','pp6':'back','qp6':'legf','gb6':'legb','as6':'front','sd7':'front','dl7':'back','cal':'back'}
# what a plan is FOR, where its name says so; the rest are lit by the sets they give each muscle
FOR={'cd5':{'Chest':1,'Shoulders':1,'Triceps':.6},'wb5':{'Back':1},'qd5':{'Quads':1},'qp6':{'Quads':1,'Calves':.6},'gf5':{'Glutes':1,'Hamstrings':.6},'gb6':{'Glutes':1,'Hamstrings':.6},'bs5':{'Chest':1,'Biceps':.9},'as6':{'Chest':1,'Shoulders':.9,'Biceps':.7,'Triceps':.7},'cal':{'Back':1,'Triceps':.7,'Shoulders':.6}}
P={p['id']:p for p in json.load(open(sys.argv[1]))}; OUT=sys.argv[2]; os.makedirs(OUT,exist_ok=True); ID={}
for v in ('front','back','legf','legb'):
    a=np.load(f'a-{v}.npy'); L=a[...,:3].mean(2); T=np.clip(1-np.exp(-L*1.7),0,1)**(1/2.2); ID[v]=np.rint(np.load(f'i-{v}.npy')[...,0]).astype(int)-1; al=a[...,3]
    g=np.clip(T**1.12*.78,0,1); im=np.stack([g,g,g,al],-1); Image.fromarray((im*255).astype('uint8'),'RGBA').resize((960,960),Image.LANCZOS).save(f'{OUT}/{v}.webp',quality=80,alpha_quality=80,method=6)
    # the same body lit: half grey is the app colour exactly, above it the colour goes a little pale (the page lays the colour over it with "overlay")
    l=np.clip(T**.85*1.62,0,1); b=np.where(l<.6,l/.6*.5,.5+(l-.6)/.4*.22); Image.fromarray((b*255).astype('uint8')).convert('RGB').resize((960,960),Image.LANCZOS).save(f'{OUT}/{v}-lit.webp',quality=80,method=6)
for p,v in VIEW.items():
    W=FOR.get(p)
    if not W:
        W={}
        for k,n in P[p]['m'].items(): k=AL.get(k,k); W[k]=W.get(k,0)+n
        m=max(W.values()); W={k:n/m for k,n in W.items()}
    m=np.zeros(ID[v].shape)
    for g,w in W.items():
        if g in GR and w>=.3: m[ID[v]==GR.index(g)]=.45+.55*(w-.3)/.7
    m=Image.fromarray((m*255).astype('uint8')).filter(ImageFilter.GaussianBlur(1.1)).resize((720,720),Image.LANCZOS); z=Image.new('RGBA',m.size,(0,0,0,0)); z.putalpha(m); z.save(f'{OUT}/m-{p}.webp',quality=50,alpha_quality=70,method=6)
