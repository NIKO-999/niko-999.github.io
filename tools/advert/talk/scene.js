window.SCENE=async function({W,H,scr,icon}){const T=THREE,cl=x=>Math.min(1,Math.max(0,x)),ss=(a,b,x)=>{x=cl((x-a)/(b-a));return x*x*(3-2*x)},io=x=>x<.5?4*x*x*x:1-Math.pow(-2*x+2,3)/2,mix=(a,b,t)=>a+(b-a)*t;
/* the film's own seconds, off the voice */
const K=window.KT={"gone": [2.0, 3.07], "wake": [2.98, 3.64], "up80": [4.2, 5.1], "to82": [5.76, 6.58], "tick": 8.02, "icon": [8.4, 9.05], "smooth": [8.99, 9.25], "name": [9.11, 9.67], "end": 10.0};
const C=document.getElementById('c'),G=new T.WebGLRenderer({canvas:C,antialias:true,preserveDrawingBuffer:true});G.setPixelRatio(1);G.setSize(W,H);G.outputEncoding=T.sRGBEncoding;G.toneMapping=T.ACESFilmicToneMapping;G.toneMappingExposure=1.05;G.autoClear=false;
const load=s=>new Promise(r=>{const i=new Image();i.onload=()=>r(i);i.src=s}),im=await Promise.all(scr.map(load)),ic=await load(icon);
const tex=im.map(i=>{const t=new T.Texture(i);t.encoding=T.sRGBEncoding;t.anisotropy=8;t.needsUpdate=true;return t});
const S=new T.Scene(),cam=new T.PerspectiveCamera(27,W/H,.1,60);
/* behind everything: black, with the app's colour as light, and the glass floor holding some of it */
const back=new T.Mesh(new T.PlaneBufferGeometry(2,2),new T.ShaderMaterial({depthTest:false,depthWrite:false,uniforms:{t:{value:0},k:{value:1},e:{value:0},hz:{value:.45}},vertexShader:'varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,.999,1.);}',fragmentShader:`varying vec2 v;uniform float t,k,e,hz;float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){vec2 p=vec2((v.x-.5)*.5625,v.y-hz);float sway=.045*sin(t*.55);vec2 q=p-vec2(sway,.115);float up=p.y>0.?1.:0.;float r=length(q*vec2(1.25,1.));float g=exp(-pow(r/.235,2.))*.95+exp(-pow(r/.12,2.))*.35;
vec2 m=vec2(p.x-sway,-p.y*1.35-.115);float rr=length(m*vec2(1.35,1.));float fl=(exp(-pow(rr/.21,2.))*.30)*exp(p.y*5.);float edge=smoothstep(-.004,.03,p.y);float a=mix(fl,g,edge);
vec3 c=mix(vec3(.80,.16,.02),vec3(1.,.46,.17),smoothstep(.25,1.15,a))*a;vec2 q2=vec2((v.x-.5)*.5625,v.y-.555);float g2=exp(-pow(length(q2*vec2(.9,1.25))/.21,2.));c=mix(c,vec3(.9,.23,.04)*g2*.42,e);c*=k;gl_FragColor=vec4(c+(h(v*1000.+t)-.5)*.012,1.);}`}));back.renderOrder=-10;back.frustumCulled=false;S.add(back);
/* the phone, lying back on the glass */
const ph=PHONE3D(G),rig=new T.Group();ph.setAccent('#ff7a33');ph.screen.material.map=tex[0];rig.add(ph.group);S.add(rig);const dark=ph.screen.material.color;
/* sand: a grain is where it is in each figure, and it goes from one to the next in its own time */
const N=window.NG||120000,rnd=(s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296})(7);
function figure(draw,w,h,wide,deep,col){const c=document.createElement('canvas');c.width=w;c.height=h;const x=c.getContext('2d');draw(x,w,h);const d=x.getImageData(0,0,w,h).data,A=(i,j)=>i<0||j<0||i>=w||j>=h?0:d[(j*w+i)*4+3]/255,F=[],E=[];
for(let j=0;j<h;j++)for(let i=0;i<w;i++)if(A(i,j)>.5){const gx=A(i-2,j)-A(i+2,j),gy=A(i,j-2)-A(i,j+2);if(gx*gx+gy*gy>.3)E.push([i,j,gx,gy]);else F.push([i,j])}
const s=wide/w,P=new Float32Array(N*3),Q=new Float32Array(N*3),Cc=col?new Float32Array(N*3):null;for(let n=0;n<N;n++){const side=rnd()<(col?.12:.3);let q,X,Y,Z,nx=0,ny=0,nz=1;if(side){q=E[rnd()*E.length|0];const l=Math.hypot(q[2],q[3])||1;nx=q[2]/l;ny=-q[3]/l;nz=.12;Z=(rnd()-.5)*deep}else{q=F[rnd()*F.length|0];Z=(rnd()<.86?.5:-.5)*deep;nz=Z>0?1:-1}
X=(q[0]+rnd()-w/2)*s;Y=(h/2-q[1]-rnd())*s;P[n*3]=X+(rnd()-.5)*.008;P[n*3+1]=Y+(rnd()-.5)*.008;P[n*3+2]=Z+(rnd()-.5)*.016;Q[n*3]=nx;Q[n*3+1]=ny;Q[n*3+2]=nz;if(col){const o=(q[1]*w+q[0])*4;Cc[n*3]=d[o]/255;Cc[n*3+1]=d[o+1]/255;Cc[n*3+2]=d[o+2]/255}}return{P,Q,C:Cc}}
const word=(s,f,k=-.045)=>(x,w,h)=>{x.font=f+'px IB';x.textAlign='center';x.textBaseline='alphabetic';x.letterSpacing=k*f+'px';x.fillStyle='#fff';const m=x.measureText(s);x.fillText(s,w/2-.02*f,h/2+(m.actualBoundingBoxAscent-m.actualBoundingBoxDescent)/2)};
const FA=figure(word('?',760),620,760,.98,.30),FB=figure(word('80',560),900,560,1.28,.27),FC=figure(word('82.5',455,-.012),1300,470,1.70,.25),FD=figure((x,w,h)=>{x.beginPath();x.roundRect(0,0,w,h,w*.225);x.clip();x.drawImage(ic,0,0,w,h)},560,560,1,.05,1);
const g=new T.BufferGeometry(),at=(n,a,k)=>g.setAttribute(n,new T.BufferAttribute(a,k));const R4=new Float32Array(N*4);for(let i=0;i<N*4;i++)R4[i]=rnd();at('position',FA.P,3);at('nA',FA.Q,3);at('pB',FB.P,3);at('nB',FB.Q,3);at('pC',FC.P,3);at('nC',FC.Q,3);at('pD',FD.P,3);at('cD',FD.C,3);at('r',R4,4);
const U={t:{value:0},ga:{value:0},ub:{value:0},uc:{value:0},ud:{value:0},px:{value:1},cA:{value:new T.Vector3()},cB:{value:new T.Vector3()},cD:{value:new T.Vector3()},sD:{value:1},pt:{value:new T.Vector3()},yaw:{value:0},mir:{value:0},fy:{value:0},fade:{value:1},sm:{value:0},lit:{value:1}};
const mat=new T.ShaderMaterial({uniforms:U,transparent:true,depthTest:true,depthWrite:true,vertexShader:`attribute vec3 nA,pB,nB,pC,nC,pD,cD;attribute vec4 r;uniform float t,ga,ub,uc,ud,px,yaw,mir,fy,sD;uniform vec3 cA,cB,pt;uniform vec3 cDD;varying vec4 c;varying float a;varying vec2 z;
float e(float x){x=clamp(x,0.,1.);return x*x*(3.-2.*x);}vec3 ry(vec3 p,float y){float s=sin(y),k=cos(y);return vec3(p.x*k+p.z*s,p.y,-p.x*s+p.z*k);}
vec3 wind(vec3 p,float s,vec4 q){return vec3(sin(p.y*3.1+s*2.6+q.x*2.4)+.5*sin(p.z*7.+q.y*6.),cos(p.x*2.7+s*2.1+q.y*2.2)+.45*sin(p.x*6.3+q.z*6.),sin(p.x*3.3-s*1.9+q.z*2.8));}
void main(){vec3 A=cA+ry(position,yaw),B=cB+ry(pB,yaw*.7),C=cB+ry(pC,yaw*.6),D=cDD+pD*sD;vec3 n=nA;float sz=.72+.62*r.w;a=1.;
float da=(.62*clamp(1.-(position.y+.6)/1.2,0.,1.)+.38*r.x)*.62,ka=e((ga-da)/.38);vec3 P=mix(A,pt+vec3((r.y-.5)*.5,0.,(r.z-.5)*.35),ka*ka*(1.-.0));P+=wind(A,t,r)*(.16+.24*r.z)*4.*ka*(1.-ka)*.62;a*=1.-smoothstep(.72,.97,ka);if(ga>=.999&&ub<=0.)a=0.;
float db=(.5*(pB.y+.35)/.7+.5*r.y)*.55,kb=e((ub-db)/.45);if(ub>0.){vec3 s=pt+vec3((r.y-.5)*.75,0.,(r.z-.5)*.4);P=mix(s,B,kb);P+=wind(B,t*1.3,r)*(.10+.16*r.x)*4.*kb*(1.-kb)*.7;n=nB;a=smoothstep(.0,.16,kb);}
float dc=(.55*(pB.x+.7)/1.4+.45*r.z)*.5,kc=e((uc-dc)/.5);if(uc>0.){P=mix(B,C,kc);P+=wind(B,t*1.2,r)*(.07+.12*r.y)*4.*kc*(1.-kc)*.75;n=normalize(mix(nB,nC,kc)+1e-4);a=1.;}
float dd=(.45*(1.-(pC.x+.9)/1.8)+.55*r.x)*.42,kd=e((ud-dd)/.58);if(ud>0.){P=mix(C,D,kd);P+=wind(C,t*1.1,r)*(.12+.30*r.w)*4.*kd*(1.-kd)*.8;n=normalize(mix(nC,vec3(0.,0.,1.),kd)+1e-4);}
float mv=max(max(4.*ka*(1.-ka)*step(ub,0.),4.*kb*(1.-kb)*step(uc,0.)*step(1e-5,ub)),max(4.*kc*(1.-kc)*step(ud,0.)*step(1e-5,uc),4.*kd*(1.-kd)));
vec3 nn=ry(n,yaw);vec3 Lk=normalize(vec3(.45,.62,.75)),Lr=normalize(vec3(-.85,.25,-.28)),Lb=normalize(vec3(.7,-.1,-.6));float k=max(dot(nn,Lk),0.),rim=max(dot(nn,Lr),0.),rb=max(dot(nn,Lb),0.);float gr=.62+.62*r.x;
vec3 pale=mix(vec3(1.,.86,.74),vec3(1.,.97,.93),r.y);vec3 co=pale*(.18+1.16*k)*gr+vec3(1.,.36,.09)*(1.75*rim+.9*rb+.10)*gr;if(r.z>.93)co=vec3(1.,.40,.12)*(.75+.9*r.x);co=mix(co,co*.8+vec3(1.,.42,.14)*.42,mv*.75);co=mix(co,cD*1.02,smoothstep(.72,1.,kd));c=vec4(co,1.);
if(mir>.5)P.y=2.*fy-P.y;vec4 V=modelViewMatrix*vec4(P,1.);gl_Position=projectionMatrix*V;gl_PointSize=max(1.4,px*sz*(1.-.18*mv)/-V.z);z=vec2(mir>.5?clamp((fy-P.y)/1.1,0.,1.):0.,mv);}`,
fragmentShader:`uniform float mir,fade,lit;varying vec4 c;varying float a;varying vec2 z;void main(){vec2 p=gl_PointCoord*2.-1.;float d=dot(p,p);if(d>1.)discard;float h=sqrt(1.-d);float s=.58+.52*max(0.,dot(vec3(p.x,-p.y,h),normalize(vec3(.4,.65,.65))));vec3 o=c.rgb*s*lit;float al=a*smoothstep(1.,.72,d)*fade;if(mir>.5)al*=.30*pow(1.-z.x,2.2);if(al<.03)discard;gl_FragColor=vec4(pow(clamp(o,0.,1.6),vec3(1.)),al);}`});
U.cDD={value:new T.Vector3()};const sand=new T.Points(g,mat);sand.frustumCulled=false;const S2=new T.Scene();S2.add(sand);
const mirS=new T.Scene();
const o=document.getElementById('o'),x=o.getContext('2d'),tmp=document.createElement('canvas');tmp.width=W/4;tmp.height=H/4;const tx=tmp.getContext('2d');
const CAP=[[0.02, 1.85, ["What did you", "lift last week?"]], [1.86, 2.99, ["You don’t know."]], [3.0, 4.39, ["Solva does."]], [4.4, 5.85, ["Last time, 80."]], [5.86, 7.77, ["Today, 82.5."]], [7.78, 8.7, ["Go and beat it."]]];
const cp=[[0,[.0,.52,6.9],[0,.23,0]],[2.4,[.0,.62,6.6],[0,.18,0]],[4.2,[.0,1.05,6.5],[0,.08,0]],[8.2,[.0,1.25,6.15],[0,.06,0]],[9.2,[.0,.62,6.3],[0,.24,0]],[12,[.0,.60,6.2],[0,.24,0]]];
const cat=(a,t)=>{let i=0;while(i<cp.length-2&&t>cp[i+1][0])i++;const p0=cp[Math.max(0,i-1)][a],p1=cp[i][a],p2=cp[i+1][a],p3=cp[Math.min(cp.length-1,i+2)][a],u=cl((t-cp[i][0])/(cp[i+1][0]-cp[i][0]));return p1.map((_,k)=>{const m1=(p2[k]-p0[k])*.35,m2=(p3[k]-p1[k])*.35,u2=u*u,u3=u2*u;return(2*u3-3*u2+1)*p1[k]+(u3-2*u2+u)*m1+(-2*u3+3*u2)*p2[k]+(u3-u2)*m2})};
const v=new T.Vector3();
window.FRAME=t=>{const C1=cat(1,t),L1=cat(2,t);cam.position.set(...C1);cam.lookAt(v.set(...L1));cam.updateMatrixWorld();
const floor=-.62,wake=ss(...K.wake,t),out=ss(K.icon[0]-.12,K.icon[0]+.5,t);
/* it lies tipped towards you, a little turned, and settles as it wakes */
rig.position.set(.02,-.50-.03*(1-wake)-.5*out,1.02);rig.rotation.set(0,0,0);ph.group.rotation.set(-1.02+.05*Math.sin(t*.5),0,0);rig.rotation.y=.16-.05*ss(3,8.5,t);ph.group.scale.setScalar(.86);
const k=t<K.tick?0:Math.min(tex.length-1,1+Math.floor((t-K.tick)*30+1e-4));ph.screen.material.map=tex[k];const li=(.0+wake*1.06)*(1-out);ph.screen.material.color.setRGB(li,li,li);ph.island.visible=wake>.02;
const vis=(1-out);rig.visible=vis>.01;
back.material.uniforms.t.value=t;back.material.uniforms.k.value=(.90+.10*ss(0,.5,t))*(1-.30*ss(K.gone[0],K.gone[1],t)+.30*ss(K.up80[0],K.up80[1],t)+.16*ss(K.to82[0],K.to82[1],t))*1.;back.material.uniforms.e.value=ss(K.icon[0]+.1,K.icon[1]+.15,t);v.set(0,floor,-1.5).project(cam);back.material.uniforms.hz.value=v.y*.5+.5;
U.t.value=t;U.px.value=H/(2*Math.tan(cam.fov*Math.PI/360))*(window.GS||.0074);U.ga.value=ss(...K.gone,t)*1.0;U.ub.value=t<K.up80[0]?0:Math.max(1e-4,cl((t-K.up80[0])/(K.up80[1]-K.up80[0])));U.uc.value=t<K.to82[0]?0:Math.max(1e-4,cl((t-K.to82[0])/(K.to82[1]-K.to82[0])));U.ud.value=t<K.icon[0]?0:Math.max(1e-4,cl((t-K.icon[0])/(K.icon[1]-K.icon[0])));
const bob=.012*Math.sin(t*1.7);U.cA.value.set(0,.31+bob,.05);U.cB.value.set(0,.36+bob,.12);const push=.05*Math.exp(-Math.max(0,t-K.to82[1])*5)*(t>K.to82[1]?1:0);U.cB.value.z+=push;U.pt.value.set(0,-.17,.42);U.cDD.value.set(0,.25,0);U.sD.value=.92;U.yaw.value=-.30+.60*ss(-.5,2.6,t)*(t<K.wake[1]?1:0)+(t>=K.wake[1]?.05+.32*(1-ss(4.4,6.4,t))-.30*ss(6.1,8.8,t)+.30:0);U.fy.value=floor;
G.setRenderTarget(null);G.clear();
/* once upside down in the glass, once itself */
G.render(S,cam);U.mir.value=0;U.fade.value=1-ss(...K.smooth,t);
G.clearDepth();if(U.fade.value>.01)G.render(S2,cam);
x.globalCompositeOperation='source-over';x.globalAlpha=1;x.filter='none';x.drawImage(C,0,0);
if(vis<1&&vis>0){}
/* the smooth icon takes the sand's place, steps aside, and the name slides out from behind it */
const sm=ss(...K.smooth,t),nm=io(cl((t-K.name[0])/(K.name[1]-K.name[0])));if(sm>0){const v1=new T.Vector3(-.46,.25+.46,0).project(cam),v2=new T.Vector3(.46,.25-.46,0).project(cam),big=(v2.x-v1.x)/2*W,cy=(1-(v1.y+v2.y)/2)/2*H,s=mix(big,292,nm),px=s*58/112*1.12,gap=s*16/112;x.font='650 '+px+'px IV';x.letterSpacing=-.05*px+'px';const nw=x.measureText('Solva').width-.05*px,all=s+gap+nw,cx=mix(W/2,W/2-all/2+s/2,nm),y=mix(cy,H*.455,nm);
if(nm>0){x.save();x.beginPath();x.rect(cx,y-s,W,s*2);x.clip();const X=mix(cx+s/2-nw,cx+s/2+gap,nm);x.textBaseline='alphabetic';x.shadowColor='rgba(255,122,51,'+.75*nm+')';x.shadowBlur=46;x.fillStyle='rgba(255,255,255,'+ss(.12,.6,nm)+')';x.fillText('Solva',X,y+px*.365);x.shadowBlur=0;x.restore()}
const q=document.createElement('canvas'),M=90,z=Math.ceil(s+M*2);q.width=q.height=z;const y2=q.getContext('2d');y2.shadowColor='rgba(255,110,40,.55)';y2.shadowBlur=70;y2.beginPath();y2.roundRect(M,M,s,s,s*.225);y2.fillStyle='#7a2207';y2.fill();y2.shadowBlur=0;y2.clip();y2.drawImage(ic,M,M,s,s);x.save();x.globalAlpha=sm;x.drawImage(q,cx-s/2-M,y-s/2-M);x.restore()}
tx.globalCompositeOperation='source-over';tx.filter='blur(9px) brightness(.92)';tx.drawImage(o,0,0,W/4,H/4);tx.filter='none';x.globalCompositeOperation='screen';x.globalAlpha=.34;x.drawImage(tmp,0,0,W,H);x.globalAlpha=1;x.globalCompositeOperation='source-over';
/* words: plain, white, near the top, one line of the voice at a time */
x.textAlign='center';x.textBaseline='middle';x.font='84px ID';x.letterSpacing='-3px';for(const [a,b,l] of CAP){const q=(a<.1?1:ss(a-.06,a+.12,t))*(1-ss(b-.14,b,t));if(q<=0)continue;x.fillStyle='rgba(255,255,255,'+q+')';l.forEach((s,i)=>x.fillText(s,W/2,318+(i-(l.length-1)/2)*96+(1-ss(a-.06,a+.2,t))*(a<.1?0:14)))}x.textAlign='left';x.letterSpacing='0px';
const f=ss(10.5,10.7,t);if(f>0){x.fillStyle='rgba(0,0,0,'+f+')';x.fillRect(0,0,W,H)}};FRAME(0)};
