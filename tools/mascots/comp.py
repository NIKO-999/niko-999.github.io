import sys; from PIL import Image; import numpy as np
# comp.py dir names cols out [shadow] : lay cut-outs on their own soft backdrop, with the cast shadow let down
BG=dict(oat='#efebee',cocoa='#f0ebe6',stone='#edeef1',heather='#efebf1',clay='#f5eee7',moss='#eef0e8',ink='#e8e6ea',rose='#f5edeb')
def soften(im,k=.42):
    a=np.asarray(im.convert('RGBA')).astype(float); l=a[...,:3].max(-1)/255; al=a[...,3]/255; s=np.clip(1-l/.13,0,1)*(al<.985); a[...,3]=255*al*(1-s*(1-k)); a[...,:3]=np.where(s[...,None]>.5,np.array([52,38,56]),a[...,:3]); return Image.fromarray(a.round().astype('uint8'),'RGBA')
if __name__=='__main__':
    d,names,cols,out=sys.argv[1],sys.argv[2].split(','),int(sys.argv[3]),sys.argv[4]; ims=[]
    for n in names:
        im=soften(Image.open(f'{d}/{n}.png')); b=Image.new('RGBA',im.size,BG[n.split('_')[0]]); b.alpha_composite(im); ims.append(b.convert('RGB'))
    w,h=ims[0].size; W=Image.new('RGB',(cols*w,-(-len(ims)//cols)*h),'white')
    for i,m in enumerate(ims): W.paste(m,((i%cols)*w,(i//cols)*h))
    W.save(out)
