# Chocolate's phone screens for the site, out of Gold's: the same shots, with the two browns the app itself uses (LF_SKN) in place of the gold.
# A fill takes the fill brown and, chocolate being dark, its words turn white as they do in the app; anything drawn small (words, lines) takes the paler one.
import os,numpy as np
from PIL import Image,ImageDraw
I=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../solva/img/')
FILL,WORD,GOLD=np.array([152,92,70.]),np.array([181,138,123.]),211.
PILL={'session':[(501,146,592,189),(456,1176,592,1252)],'rest':[(501,146,592,189),(510,365,559,414),(510,436,559,485)]}   # buttons with words in them
DOT={'home':[(396,545,448,570)],'session':[(28,156,50,182)],'rest':[(360,262,435,292)],'trend':[(5,415,45,452)]}
for n in ('home','session','rest','trend'):
    A=np.asarray(Image.open(I+'gold-%s.webp'%n).convert('RGBA'));a=A[...,:3].astype(float);M=a.max(2);s=np.clip(((M-a.min(2))/np.maximum(M,1)-.06)/.25,0,1)[...,None];v=np.clip(M/GOLD,0,1)[...,None]
    def mask(boxes,inset):
        m=Image.new('L',(A.shape[1]*4,A.shape[0]*4));d=ImageDraw.Draw(m)
        for x,y,X,Y in boxes:d.rounded_rectangle([(x+inset)*4,(y+inset)*4,(X-inset)*4,(Y-inset)*4],(min(X-x,Y-y)/2-inset)*4,fill=255)
        return np.asarray(m.resize(A.shape[1::-1],Image.LANCZOS)).astype(float)[...,None]/255
    fill=mask(PILL.get(n,[]),0)>0;fill|=mask(DOT[n],0)>0
    o=a*(1-s)+np.where(fill,FILL,WORD)*v*s
    p=mask(PILL.get(n,[]),2.5);o=o*(1-p)+(FILL*v+255*(1-v))*p
    Image.fromarray(np.dstack([np.clip(o,0,255).astype('uint8'),A[...,3]]),'RGBA').save(I+'chocolate-%s.webp'%n,quality=88,method=6)
Image.open(I+'../../ios-wrapper/assets/icons/AppIcon-Chocolate.png').convert('RGB').resize((440,440),Image.LANCZOS).save(I+'icon-chocolate.webp',quality=90,method=6)
