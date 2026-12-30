import numpy as np,cv2,sys
a=np.load(sys.argv[1],mmap_mode="r") if __name__=="__main__" else None;M=cv2.imread('fmark.png',0)/255.
# ember only: dark red, ember, pale ember, near white. no yellow
KX=[0,.08,.30,.62,.98,1.35];KC=np.array([[0,0,0],[.05,.004,.0015],[.55,.045,.012],[1.7,.21,.045],[2.9,.72,.24],[4.2,2.2,1.35]])
def col(T): T=T.astype(np.float32); return np.stack([np.interp(T,KX,KC[:,i]) for i in range(3)],-1).astype(np.float32)
def tone(c): y=1-np.exp(-c*1.1);return np.where(y<.0031308,12.92*y,1.055*np.clip(y,1e-6,1)**(1/2.4)-.055)
if __name__=='__main__':
    r=[]
    for i in map(int,sys.argv[2:]):
        c=col(a[i]);c=c+.25*cv2.GaussianBlur(c,(0,0),10)+.18*cv2.GaussianBlur(c,(0,0),40)
        k=M[...,None]*min(1,i/14);c=c*(1-k)+k*np.array([1,.94,.97])*3
        r.append((tone(c)[...,::-1]*255).astype(np.uint8))
    cv2.imwrite('see.png',cv2.resize(np.hstack(r),None,fx=.75 if len(r)<5 else .5,fy=.75 if len(r)<5 else .5,interpolation=cv2.INTER_AREA))
