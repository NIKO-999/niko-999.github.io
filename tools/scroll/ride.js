/* RIDE: a scroll page whose every picture is worked out from where you are. docs/WEBSITES-GOLD-STANDARD.md says how to use it.
   window.RV={x,t} holds it still at one moment, which is how video.js films it.
   What the pages share: the scroll, the words, the phone, the name at the end. X is where you are, one whole number a scene. */
const clamp=(v,a=0,b=1)=>Math.min(b,Math.max(a,v)),mix=(a,b,t)=>a+(b-a)*t,seg=(x,a,b)=>{const t=clamp((x-a)/(b-a));return t*t*(3-2*t)};
const KEY=(k,X)=>{let i=0;while(i<k.length-2&&X>=k[i+1][0])i++;const f=seg(X,k[i][0],k[i+1][0]);return k[i][1].map((v,j)=>mix(v,k[i+1][1][j],f))};
let RS=7;const rnd=()=>(RS=(RS*16807)%2147483647)/2147483647;
const NOISE=`float hs(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hs(i),hs(i+vec2(1,0)),f.x),mix(hs(i+vec2(0,1)),hs(i+vec2(1,1)),f.x),f.y);}
float fb(vec2 p){return ns(p)*.5+ns(p*2.03)*.25+ns(p*4.1)*.13+ns(p*8.3)*.07;}`;
function RIDE(o){
const T=THREE,calm=matchMedia('(prefers-reduced-motion:reduce)').matches,cv=document.createElement('canvas');cv.id='cv';
const hd=document.createElement('div');hd.id='hd';hd.innerHTML=o.words.map((w,i)=>'<div>'+w.html+'</div>').join('');
const end=document.createElement('div');end.id='end';end.innerHTML='<img src="'+(o.icon||'icon.webp')+'" alt=""><span><b>Solva</b></span>';
const tall=document.createElement('div');tall.style.height=(o.scenes*(o.pace||150)+100)+'svh';document.body.append(tall,cv,hd,end);
const R=new T.WebGLRenderer({canvas:cv,antialias:true,powerPreference:'high-performance'});R.setClearColor(o.bg||0,1);R.autoClear=false;R.outputEncoding=T.sRGBEncoding;R.toneMapping=T.ACESFilmicToneMapping;R.toneMappingExposure=1.12;
const S=new T.Scene(),cam=new T.PerspectiveCamera(40,1,o.near||.05,o.far||200);
/* the phone, in a scene of its own over the big thing */
const ph=PHONE3D(R),PS=new T.Scene(),pc=new T.PerspectiveCamera(30,1,1,9e4);PS.add(ph.group);ph.setAccent('#ff6b35');
const texs=(o.screens||[]).map(n=>{const c=document.createElement('canvas');const Z=o.sharp||1;c.width=702*Z;c.height=1518*Z;const x=c.getContext('2d');x.scale(Z,Z);const t=new T.CanvasTexture(c);t.encoding=T.sRGBEncoding;t.anisotropy=8;
const g=(a,b,r,k)=>{const q=x.createRadialGradient(a,b,0,a,b,r);q.addColorStop(0,k);q.addColorStop(1,'rgba(0,0,0,0)');x.fillStyle=q;x.fillRect(0,0,702,1518)};
const im=new Image();im.onload=()=>{x.fillStyle='#0b0605';x.fillRect(0,0,702,1518);g(600,240,640,'rgba(170,52,16,.75)');g(120,1250,760,'rgba(255,100,45,.6)');x.drawImage(im,0,0,702,1518);x.fillStyle='#fff';x.font='600 30px Inter,sans-serif';x.fillText('9:41',88,72);x.fillRect(560,54,6,14);x.fillRect(570,48,6,20);x.fillRect(580,42,6,26);x.strokeStyle='#fff8';x.lineWidth=2.500;x.strokeRect(602,44,42,22);x.fillRect(606,48,30,14);t.needsUpdate=true};im.src=n+'.webp';t.im=im;t.cx=x;return t});
let W,H,X=0,goal=0,TM=0,last=0;const O2=new T.Scene();const E={T,S,cam,R,calm,ph,pc,over:O2,texs,paint:o.paint};document.body.classList.toggle('lt',!!o.light);
const sh=new T.Mesh(new T.PlaneGeometry(2.6,4),new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{o:{value:0}},vertexShader:'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float o;varying vec2 u;void main(){vec2 p=(u-.5)*vec2(2.6,4.),q=abs(p)-vec2(.34,.92);float d=length(max(q,0.))-.16;gl_FragColor=vec4(.16,.09,.06,o*.42*(1.-smoothstep(-.12,.42,d)));}'}));sh.position.set(.10,-.17,-.6);ph.group.add(sh);sh.renderOrder=-9;sh.visible=!!o.light;
const size=()=>{W=innerWidth;H=cv.clientHeight;R.setPixelRatio(Math.min(devicePixelRatio||1,W<700?2:1.5));R.setSize(W,H,false);cam.aspect=W/H;E.W=W;E.H=H;E.dw=cv.width;E.port=clamp((1.15-W/H)/.65)};size();addEventListener('resize',size);
const at=()=>goal=clamp(scrollY/(document.documentElement.scrollHeight-innerHeight))*o.scenes;at();X=goal;addEventListener('scroll',at,{passive:true});window.RIDEto=v=>{scrollTo(0,v/o.scenes*(document.documentElement.scrollHeight-innerHeight));at();X=goal};
const step=o.build(E),divs=[...hd.children],nm=end.querySelector('b'),ic=end.querySelector('img'),sp=end.querySelector('span');
E.place=p=>{const w=Math.min(W*.5,H*.23)*(p.s||1),z=w*7.9,k=Math.PI/180;pc.fov=2*Math.atan(H/2/z)/k;pc.aspect=W/H;pc.near=z/20;pc.far=z*5;pc.position.z=z;pc.updateProjectionMatrix();pc.updateMatrixWorld();ph.group.scale.setScalar(w);const bob=calm?0:Math.sin(TM*.9);ph.group.rotation.set(-(p.r[0]+bob*.8)*k,(p.r[1]+bob*1.4)*k,-p.r[2]*k);ph.group.position.set(p.x*W,p.y*H-(1-p.on)*H*1.05+bob*3,0);ph.group.updateMatrixWorld()};
const frame=t=>{requestAnimationFrame(frame);const dt=Math.min(.05,(t-last)/1000||0);last=t;if(!calm)TM+=dt;X+=(goal-X)*(calm?1:1-Math.exp(-dt*9));if(Math.abs(goal-X)<1e-4)X=goal;if(window.RV){X=RV.x;TM=RV.t;RV.n=(RV.n||0)+1}
step(X,TM);o.words.forEach((w,i)=>{const a=w.at[0]<=0?1:seg(X,w.at[0],w.at[0]+.16),b=1-seg(X,w.at[1]-.14,w.at[1]),v=a*b,d=divs[i];d.style.opacity=v;d.style.visibility=v>.004?'visible':'hidden';d.style.transform='translate3d(0,'+((1-a)*26-(1-b)*26)+'px,0)';if(w.tick)w.tick(d,X)});
const e0=o.scenes-.42,k=seg(X,e0,e0+.16),s=seg(X,e0+.14,e0+.36);end.style.opacity=k;const sw=nm.offsetWidth+34;sp.style.width=s*sw+'px';sp.style.paddingLeft=s*14+'px';sp.style.paddingRight=s*20+'px';nm.style.transform='translateX('+(s-1)*sw+'px)';
R.clear();cam.updateProjectionMatrix();R.render(S,cam);
if(o.world){const q=E.sh||0;sh.visible=q>.01;sh.material.uniforms.o.value=q;if(ph.group.visible){const tx=texs[0];if(ph.screen.material.map!==tx){ph.screen.material.map=tx;ph.screen.material.needsUpdate=true}R.render(PS,cam)}}
const p=!o.world&&o.phone&&o.phone(X,E);if(p&&p.on>.001){sh.material.uniforms.o.value=p.on;const w=Math.min(W*.5,H*.23)*(p.s||1),z=w*7.9,k=Math.PI/180;pc.fov=2*Math.atan(H/2/z)/k;pc.aspect=W/H;pc.near=z/20;pc.far=z*5;pc.position.z=z;pc.updateProjectionMatrix();ph.group.scale.setScalar(w);const bob=calm?0:Math.sin(TM*.9);ph.group.rotation.set(-(p.r[0]+bob*.8)*k,(p.r[1]+bob*1.4)*k,-p.r[2]*k);ph.group.position.set(p.x*W,p.y*H-(1-p.on)*H*1.05+bob*3,0);const tx=texs[p.i||0];if(ph.screen.material.map!==tx){ph.screen.material.map=tx;ph.screen.material.needsUpdate=true}R.clearDepth();R.render(PS,pc)}if(E.over.children.length){R.clearDepth();R.render(E.over,cam)}};
requestAnimationFrame(frame);window.addEventListener('load',()=>document.documentElement.dataset.on=1)}
/* round points of light: position, size, when each is lit (l) */
function LIGHTS(T,n,put,vert,extra={}){const g=new T.BufferGeometry(),p=new Float32Array(n*3),a=new Float32Array(n*4);for(let i=0;i<n;i++){const v=put(i);p.set(v.p,i*3);a.set(v.a,i*4)}g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('a',new T.BufferAttribute(a,4));
const U={px:{value:1},tm:{value:0},ac:{value:new T.Color(1,.36,.13)}};for(const k in extra)U[k]={value:extra[k]};
const m=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:'attribute vec4 a;uniform float px,tm;'+Object.keys(extra).map(k=>'uniform float '+k+';').join('')+'varying float v;varying float hot;void main(){vec4 q=modelViewMatrix*vec4(position,1.);float s=1.;v=1.;hot=.5;'+vert+'gl_Position=projectionMatrix*q;gl_PointSize=clamp(px*s/-q.z,1.6,190.);}',fragmentShader:'uniform vec3 ac;varying float v,hot;void main(){float d=length(gl_PointCoord-.5)*2.;float c=smoothstep(.3,0.,d),h=pow(max(0.,1.-d),2.6);gl_FragColor=vec4((mix(ac,vec3(1.),hot)*c*1.5+ac*h*.75)*v,1.);}'});
const o=new T.Points(g,m);o.frustumCulled=false;o.U=U;return o}
