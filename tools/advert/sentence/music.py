"""THE SPLITS FILM'S OWN MUSIC, made from nothing. Four heavy, slow landings, a letter each, then the rest of the sentence as fast as somebody types; a tap; everything pours; seven landings going up, one for each day; a small note for each exercise as it
   is written; and seven slabs sliding shut, a breath, and the icon.   python music.py out.wav"""
import os,sys,math; sys.path.insert(0,os.path.join(os.path.dirname(os.path.abspath(__file__)),'..','food')); from tones import *
SINK=8.0; PRESS=10.75; RISE=11.0; ROW0,ROWS=12.0,.24; OPEN=17.45; LINE=(17.95,.13,.55); SHUT=20.35; SAVE=21.75; GROW=21.95; SHUTUP=23.35; MET=25.55; BIG=26.2; END=33.8; TOP=BIG-.45
# when each key lands: the same sum as in say.py
KEY=[]
for i,l in enumerate(('push pull legs,','6 days a week,','full growth')):
    a=(1.50,4.72,6.02)[i]; dk=(.135,.090,.080)[i]
    for j,ch in enumerate(l):
        if ch!=' ': KEY.append((a,i,j))
        a+=(.47,.43,.40,.33)[j] if i==0 and j<4 else dk*(.62 if ch==' ' else 1.32 if ch==',' else 1+.16*math.sin(j*2.3+i))
mixd=np.zeros((2,N)); send=np.zeros((2,N)); far=np.zeros((2,N)); add=lambda x,d=1.,w=0.:(mixd.__iadd__(x*d),send.__iadd__(x*w)); st=lambda x,p:np.stack([x*np.sqrt(1-p),x*np.sqrt(p)])
hole=1-.92*ss(BIG-.40,BIG-.11,t)*(1-ss(BIG-.005,BIG+.03,t))
for m,l,b in ((26,.92,5),(38,.60,8),(45,.26,14)): x=pad(m,-.4,END-1.6,l,m,2.2,1.6,b,.0018); add(x*(.44+.16*ss(4.2,7.2,t)-.14*ss(8.2,9.4,t)+.24*ss(11.4,13.6,t)-.16*ss(15.6,17.2,t)+.28*ss(22.2,TOP,t))*hole,1,.19)
air=np.zeros((2,N))
for m,a,b,l,up in ((50,.2,4.2,.12,1.8),(57,2.2,4.4,.09,1.4),
                (43,4.3,8.4,.18,1.0),(55,4.5,8.4,.15,1.2),(59,5.2,8.4,.12,1.2),(62,6.0,8.4,.11,1.0),(66,6.9,8.4,.085,.8),
                (47,8.3,11.2,.15,1.0),(54,8.5,11.2,.11,1.0),(62,8.8,11.2,.09,1.0),
                (43,11.2,14.6,.20,.8),(50,11.3,14.6,.17,.8),(59,11.8,14.6,.14,.9),(62,12.4,14.6,.12,.9),(66,13.0,14.6,.10,.8),(71,13.6,14.6,.07,.6),
                (50,14.4,17.2,.19,.6),(57,14.5,17.2,.15,.8),(66,14.7,17.2,.11,.9),(69,15.2,17.2,.075,.9),
                (47,17.0,20.4,.16,.9),(54,17.1,20.4,.13,.9),(62,17.4,20.4,.10,.9),(69,18.4,20.4,.06,1.0),
                (43,20.3,22.2,.18,.8),(55,20.4,22.2,.15,.8),(59,20.6,22.2,.12,.8),(66,20.9,22.2,.09,.8),
                (45,22.0,25.75,.20,.9),(57,22.0,25.75,.17,.9),(62,22.2,25.75,.14,1.1),(64,22.9,25.75,.12,1.2),(69,23.6,25.75,.105,1.1),(73,24.4,25.75,.085,.9),(76,25.0,25.75,.07,.5)): air+=pad(m,a,b,l,m+int(a*7),up,.55,6)
op=330+900*ss(4.0,7.2,t)*(1-.6*ss(8.2,9.6,t))+2300*np.exp(-((t-12.3)/1.0)**2)+1100*ss(13.6,14.6,t)*(1-ss(16.4,17.4,t))+500*ss(18,19.6,t)*(1-ss(20.2,20.8,t))+900*np.exp(-((t-21.3)/.7)**2)+5200*ss(22.3,TOP,t)**1.6
air=np.stack([sweep(air[0],np.clip(op,250,9000)),sweep(air[1],np.clip(op,250,9000))])*(1.75+1.7*ss(22.2,TOP,t)**1.4)*hole; add(air,1.95,1.35)
# ---- the letters
for n,(at,i,j) in enumerate(KEY):
    big=i==0 and j<4; l=(.74,.70,.72,.80)[j] if big else .20+.03*((n*5)%4); b=boom(at,l,96 if big else 120+6*(n%5),36.7 if big else 55,2.0 if big else 7.5,1.15); mixd+=b*.92; far+=b*(.9 if big else .22)
    q=np.clip(t-at,0,None); add(st(flt(noise(N)*np.exp(-q*(26 if big else 60))*(t>=at),'band',(500,5200))*(.16 if big else .055),.35+.3*((n*7)%10)/10),1,.7)
scat=np.zeros(N)
for at,i,j in KEY: q=np.clip(t-at,0,None); scat+=(t>=at)*np.exp(-q*(3.4 if i==0 and j<4 else 7))*(1. if i==0 and j<4 else .35)
# ---- the hits
for at,l,f0,d,w in ((PRESS,.62,86,2.2,.8),(OPEN,.42,84,2.6,.6),(SAVE,.42,84,2.6,.6),(MET,.86,98,2.6,.9),(BIG,1.55,132,.95,1.0)): b=boom(at,l,f0,36.7,d,1.0); mixd+=b*.92; far+=b*w
for d in range(7): at=ROW0+d*ROWS+.42; b=boom(at,.46+.03*d,88+5*d,(36.7,41.2,43.7,49,55,61.7,73.4)[d],2.8,1.0); mixd+=b*.9; far+=b*.7
mixd+=np.sin(2*np.pi*36.7*t)*(t>=BIG)*np.exp(-np.clip(t-BIG,0,None)*.75)*.42
for at,l in ((23.5,.28),(24.3,.34),(24.95,.40)): b=boom(at,l,72,41,6,.5); mixd+=b*.8; far+=b*.35
for at,l in ((PRESS,.26),(OPEN,.20),(SHUT,.15),(SAVE,.22)): q=np.clip(t-at,0,None); add(st((np.sin(2*np.pi*1180*q)*np.exp(-q*140)*.5+np.sin(2*np.pi*395*q)*np.exp(-q*62))*(t>=at)*l,.5),1,.6)
for m,l,d in ((38,.42,0),(45,.30,0),(50,.27,.02),(54,.20,.05),(57,.20,.09),(64,.125,.16),(69,.085,.3),(74,.05,.55)): x=pad(m,BIG-.03+d,BIG+3.4,l,m+31,.30+d*2.2,3.4,7,.0045); add(x,2.5,2.6)
# ---- sand
wave_=np.exp(-((t-11.75)/.62)**2); rows=ss(12.0,12.5,t)*(1-ss(14.0,14.9,t)); wipe=ss(12.9,13.3,t)*(1-ss(14.7,15.2,t)); wr=ss(17.8,18.2,t)*(1-ss(19.3,19.9,t)); gr_=np.exp(-((t-22.6)/.42)**2); sl=ss(23.3,24.4,t)*(1-ss(MET-.05,MET+.1,t)); go=np.exp(-((t-8.7)/.55)**2)
den=30+2600*np.clip(scat,0,1.6)+9000*wave_+4600*rows+2600*wr+4200*gr_+5200*sl+1500*go; lv=.022+.050*np.clip(scat,0,1.4)+.115*wave_+.040*rows+.026*wr+.036*gr_+.052*sl+.018*go; add(sand(den,lv,2100,9800,.5+.3*np.sin(t*.9))+sand(den*.6,lv*1.1,900,4200,.5-.3*np.sin(t*.9)),.88,.55)
for a,w,l,p in ((8.75,.55,.09,.4),(11.7,.75,.34,.5),(13.4,.8,.13,.4),(22.55,.5,.15,.6)): q=sweep(noise(N),380+3000*np.exp(-((t-a)/w)**2)); add(st(flt(q,'high',160)*np.exp(-np.where(t<a,((t-a)/(w*.9))**2,((t-a)/(w*1.0))**2))*l,p),1,.7)
# seven slabs, sliding on glass
sld=sweep(noise(N),240+900*ss(23.3,MET,t)); add(st(flt(sld,'band',(90,1500))*sl*.20*(.75+.25*np.sin(2*np.pi*7*t)),.5),1,.5)
def pluck(at,m,l,dec=7.):
    i=int(at*SR); n=np.arange(min(N-i,int(1.8*SR)))/SR; f=note(m); y=(np.sin(2*np.pi*f*n)+.28*np.sin(2*np.pi*f*2.003*n)*np.exp(-n*5))*np.exp(-n*dec)*(1-np.exp(-n*260))*l; o=np.zeros(N); o[i:i+len(n)]=y; return o
lit=np.zeros((2,N))
for n,(at,i,j) in enumerate(KEY):
    if i or j>3: lit+=st(pluck(at,(62,66,69,71,74,69,66,71,74,78)[n%10]+(12 if i==2 else 0),.017,9),.3+.4*((n*3)%7)/7)
for d in range(7): lit+=st(pluck(ROW0+d*ROWS+.44,(62,66,69,74,78,81,86)[d],.052,4.2),.25+.5*d/6)+st(pluck(ROW0+d*ROWS+1.35,(74,78,81,86,90,93,98)[d],.018,8),.75-.5*d/6)
for j in range(9): lit+=st(pluck(LINE[0]+LINE[1]*j,(71,74,78,81,83,78,81,86,90)[j],.030,6.5),.3+.4*j/8)
add(lit,1,2.6)
up2=ss(23.0,BIG-.45,t)*(1-ss(BIG-.42,BIG-.12,t)); f=250*np.exp(np.log(5000/250)*ss(23.0,BIG-.3,t)**1.2); add(np.stack([flt(sweep(noise(N),f),'high',160),flt(sweep(noise(N),f*.8),'high',160)])*.13*up2**2.0,1,.35)
for at,m,l,pn in ((.62,81,.024,.4),(1.34,86,.026,.6),(1.5,62,.040,.4),(2.8,69,.040,.6),(7.05,78,.040,.4),(7.25,85,.030,.6),(PRESS+.02,74,.044,.45),(PRESS+.3,81,.034,.6),(14.55,78,.044,.4),(14.75,85,.036,.6),(15.0,90,.024,.5),(OPEN+.02,74,.036,.4),(21.3,79,.036,.4),(21.5,86,.028,.6),(MET,74,.050,.5),(BIG+.02,81,.085,.4),(BIG+.10,85,.060,.6),(BIG+.24,88,.048,.35),(BIG+.5,93,.032,.55),(BIG+1.9,86,.040,.5),(BIG+3.35,81,.036,.45),(BIG+3.95,85,.034,.55)): add(bell(at,m,l,pn),1,2.7)
A,B_=hall(3.4,180,7000,1),hall(3.4,180,7000,2); C,D_=hall(6.0,45,2600,3,.035),hall(6.0,45,2600,4,.035)
mixd+=np.stack([wet(send[0],A),wet(send[1],B_)])*.60; mixd+=np.stack([wet(far[0],C),wet(far[1],D_)])*.95
y=np.stack([flt(c,'high',27) for c in mixd]); lv=np.sqrt(flt((y**2).mean(0),'low',3.2,1).clip(1e-9)); th=np.percentile(lv[int(BIG*SR):int((BIG+3)*SR)],55); gr=np.where(lv>th,(th/lv)**.30,1); y=y*gr; y=y/np.percentile(np.abs(y),99.96)*1.05; y=np.tanh(y)
y*=ss(0,.35,t)*(1-ss(END-1.9,END-.05,t)); y=y[:,:int(END*SR)]; y*=.88/np.abs(y).max(); w=wave.open(sys.argv[1],'wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((y.T*32767).astype('<i2').tobytes()); w.close()
print('loudness by the half second',[round(float(20*np.log10(np.sqrt((y[:,int(i*SR):int((i+.7)*SR)]**2).mean())+1e-6)),1) for i in np.arange(0,END-.7,.7)])
