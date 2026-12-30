/* THE BODY, drawn live. It is the anatomy figure on the app's own training plans (tools/plan-body), as a 3D model.
   A muscle is dark until it is trained. Then it glows along its fibres, from its middle out to both ends, like a coal.
   BODY(THREE, buffer) -> { mesh, U, heat(name, 0..1), small(n) }. Lights stand still with the camera and the body turns through them, as in a studio. */
const MUS = ['Chest', 'Shoulders', 'Triceps', 'Biceps', 'Hamstrings', 'Quads', 'Glutes', 'Calves', 'Abs', 'Back', 'Tract', 'Other', 'Bone', 'Skin'];
/* the file is planes of differences, so it squeezes small (mesh.py). Put back together here */
function unpackBody(buf) {
  const h = new DataView(buf), n = h.getUint32(0, true), t = h.getUint32(4, true) * 3; let o = 8;
  const s16 = () => { const a = new Int16Array(buf.slice(o, o += n * 2)); for (let i = 1; i < n; i++) a[i] = a[i - 1] + a[i]; return a; };
  const u8 = () => { const a = new Uint8Array(buf, o, n); o += n; return a; };
  const d8 = () => { const a = new Uint8Array(buf.slice(o, o += n)); for (let i = 1; i < n; i++) a[i] = a[i - 1] + a[i]; return a; };
  const x = s16(), y = s16(), z = s16(), g = u8(), ao = u8(), nx = d8(), ny = d8(), nz = d8(), u = s16(), s = s16();
  const pos = new Int16Array(n * 4), nor = new Int8Array(n * 4), fib = new Int16Array(n * 2), gr = new Uint8Array(n * 4);
  for (let i = 0; i < n; i++) { pos[i * 4] = x[i]; pos[i * 4 + 1] = y[i]; pos[i * 4 + 2] = z[i]; nor[i * 4] = nx[i]; nor[i * 4 + 1] = ny[i]; nor[i * 4 + 2] = nz[i]; fib[i * 2] = u[i]; fib[i * 2 + 1] = s[i]; gr[i * 4] = g[i]; gr[i * 4 + 1] = ao[i]; }
  const a = new Uint8Array(buf, o, t), b = new Uint8Array(buf, o + t, t), c = new Uint8Array(buf, o + t * 2, t), idx = new Uint32Array(t); let v = 0;
  for (let i = 0; i < t; i++) { const q = a[i] | b[i] << 8 | c[i] << 16; v += (q >>> 1) ^ -(q & 1); idx[i] = v; }
  return { n, t, pos, nor, fib, gr, idx };
}
const BODY_V = `
attribute vec4 p4;attribute vec4 n4;attribute vec2 fb;attribute vec4 gr;
#ifdef MANY
attribute vec4 at;attribute vec4 hA;attribute vec4 hB;attribute vec4 hC;varying vec4 vh;uniform float sz;
#else
uniform float heat[14];
#endif
varying vec3 vp,vn;varying vec2 vf;varying float vh0,va,vg,vy;varying vec2 vs;
void main(){
  vec3 p=p4.xyz/30000.;vy=p.y;vec3 n=normalize(n4.xyz);float g=gr.x;vg=g;va=gr.y/255.;vf=vec2(fb.x/30000.,fb.y/120.);
#ifdef MANY
  float c=cos(at.w),s=sin(at.w);mat3 r=mat3(c,0.,-s,0.,1.,0.,s,0.,c);p=r*p*sz+at.xyz;n=r*n;
  vh0=g<4.?hA[int(g)]:g<8.?hB[int(g)-4]:g<10.?hC[int(g)-8]:0.;vh=hC;
#else
  vh0=heat[int(g)];
#endif
  vec4 q=modelViewMatrix*vec4(p,1.);vp=q.xyz;vn=normalMatrix*n;gl_Position=projectionMatrix*q;vs=gl_Position.yw;
}`;
const BODY_F = `
precision highp float;
uniform vec3 ac,ac2;uniform vec4 cut;uniform float tm,rim,fill,only,dim,neck,mm,wet,see,kick;varying vec2 vs;
#ifdef MANY
varying vec4 vh;
#endif
varying vec3 vp,vn;varying vec2 vf;varying float vh0,va,vg,vy;
float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float ns(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}
/* a tall soft light at the side: the nearest point of it to where the surface is looking */
float strip(vec3 N,vec3 V,vec3 d,float hi,float rough,out float df){
  vec3 R=reflect(-V,N);vec3 L=normalize(vec3(d.x,clamp(R.y,-hi,hi)+d.y,d.z));df=max(0.,(dot(N,L)+.12)/1.12);
  vec3 H=normalize(L+V);float a=rough*rough,nh=max(dot(N,H),0.),k=nh*nh*(a*a-1.)+1.;return a*a/(3.14159*k*k)*max(dot(N,L),0.);}
void main(){
  vec3 N=normalize(vn),V=normalize(-vp);float g=vg,sk=step(12.5,g),bo=step(11.5,g)*(1.-sk),mu=1.-sk-bo;
  /* fibres: fine lines that run the muscle's length, let go before they get finer than the screen */
  float u=vf.x,s=vf.y,sd=g*17.3,w1=fwidth(s),e=.06;
  vec2 A=vec2(s*.62+sd,u*7.+sd),B=vec2(s*1.75+sd,u*13.),C=vec2(s*.2+sd,u*4.);
  float f1=1.-smoothstep(.3,1.1,w1*.62),f2=1.-smoothstep(.3,1.1,w1*1.75);
  float a1=ns(A),a2=ns(B),a3=ns(C);
  float ds=((ns(A+vec2(e,0))-a1)*.62*f1*1.+(ns(B+vec2(e,0))-a2)*1.75*f2*.42+(ns(C+vec2(e,0))-a3)*.2*1.5)/e;
  vec3 X=dFdx(vp),Y=dFdy(vp),r1=cross(Y,N),r2=cross(N,X);float det=dot(X,r1);
  vec3 gs=sign(det)*(dFdx(s)*r1+dFdy(s)*r2)/max(abs(det),1e-12);gs*=.001;gs*=min(1.,1.6/max(length(gs),1e-4));
  N=normalize(N-gs*ds*mm*mu*.5);
  if(dot(N,V)<0.)N=normalize(N-V*dot(N,V)*1.02);
  float ao=mix(.10,1.,va*va*(3.-2.*va)),fr=pow(1.-max(dot(N,V),0.),5.);
  /* the light: a strip each side a little behind, a box over the top, and hardly anything from the front */
  float d1,d2,d3,d4,rg=mix(mix(.40,.46,a2),.34,sk);
  float s1=strip(N,V,vec3(-.92,.05,-.28),1.1,rg,d1),s2=strip(N,V,vec3(.95,.12,-.34),1.1,rg,d2),s3=strip(N,V,vec3(0.,1.,.28),.1,.5,d3),s4=strip(N,V,vec3(-.42,.35,.84),.35,.5,d4);
  float c1=strip(N,V,vec3(-.92,.05,-.28),1.1,.21,d1)*wet,c2=strip(N,V,vec3(.95,.12,-.34),1.1,.21,d2)*wet;
  float ten=mu*(smoothstep(.16,.0,u)+smoothstep(.86,1.,u))*.5,base=mix(mix(.034,.062,ten),.006,sk)*mix(.82,1.16,a1*mu+.5*(1.-mu));
  vec3 cool=vec3(.96,.98,1.03);float sp=.04+.5*fr;
  float D=(d1*d1*1.5+d2*d2*1.35)*rim+d3*d3*.42*rim+d4*fill,S=((s1+c1*.22)*1.5+(s2+c2*.22)*1.35)*rim+s3*.42*rim+s4*fill*.6;S*=mix(1.,.62,sk);
  vec3 col=cool*(base*D+sp*S)*ao;
#ifdef MANY
  float ts=vh.z;vec3 ac0=ts>0.?mix(ac,vec3(1.,.42,.06),ts):mix(ac,vec3(.95,.075,.02),-ts);
#else
  vec3 ac0=ac;
#endif
  /* heat runs out from the middle of the muscle to its ends */
  float far=abs(u-.5)*2.,h=clamp(vh0,0.,1.),on=smoothstep(far*.72-.02,far*.72+.42,h*1.42)*smoothstep(0.,.06,h)*mu;
  float br=.5+.5*sin(tm*.9+sd*2.1+a3*5.),line=mix(.5,smoothstep(.25,.9,a1*.62+a2*.38),f1);
  float hot=on*(.34+.66*h);
  vec3 deep=ac0*ac0*.55,al=ac0;
  vec3 lit=al*(D*.50+.055)*mix(.55,1.22,line)+ac2*S*sp*1.25;
  vec3 em=mix(deep*.55,ac0,line*line)*(.17+.13*br)*h+ac2*pow(line,4.)*.12*h*(.5+.5*br);
  em*=1.+kick*1.6;vec3 warm=(lit+em)*mix(.5,1.,ao);
  col=mix(col*.86,warm,hot*(1.-.55*fr));
  /* neighbours of a hot muscle catch some of its light */
  col*=mix(1.,smoothstep(neck+.02,neck-.10,vy),step(-90.,-neck));
  /* it goes into the dark behind the words, at the top and at the foot */
  float sy=vs.x/vs.y,sh=(1.-smoothstep(cut.x,cut.y,sy))*mix(cut.w,1.,smoothstep(cut.z-.22,cut.z+.12,sy))*dim;col*=sh;
  if(only>.5){vec3 o=(em*.9+lit*.35)*hot*sh;gl_FragColor=vec4(o.r>=0.&&o.r<9.?min(o,vec3(3.)):vec3(0.),1.);return;}
  /* the same curve as the phone's light, so the two stand in one picture */
  col*=1.35;col=col*(2.51*col+.03)/(col*(2.43*col+.59)+.14);
  if(!(col.r>=0.&&col.g>=0.&&col.b>=0.))col=vec3(0.);gl_FragColor=vec4(pow(clamp(col,0.,1.),vec3(1./2.2)),see);
}`;
function BODY(T, buf) {
  const d = unpackBody(buf), geo = many => { const g = many ? new T.InstancedBufferGeometry() : new T.BufferGeometry(); g.setAttribute('p4', new T.BufferAttribute(d.pos, 4)); g.setAttribute('n4', new T.BufferAttribute(d.nor, 4)); g.setAttribute('fb', new T.BufferAttribute(d.fib, 2)); g.setAttribute('gr', new T.BufferAttribute(d.gr, 4)); g.setIndex(new T.BufferAttribute(d.idx, 1)); return g; };
  const U = { heat: { value: new Float32Array(14) }, ac: { value: new T.Color() }, ac2: { value: new T.Color() }, tm: { value: 0 }, rim: { value: 1 }, fill: { value: .12 }, only: { value: 0 }, dim: { value: 1 }, neck: { value: 99 }, mm: { value: 1 }, wet: { value: 1 }, see: { value: 1 }, kick: { value: 0 }, cut: { value: new T.Vector4(2, 3, -3, 1) } };
  const mat = (many, uni) => new T.ShaderMaterial({ uniforms: uni, vertexShader: BODY_V, fragmentShader: BODY_F, defines: many ? { MANY: 1 } : {}, extensions: { derivatives: true }, toneMapped: false });
  const mesh = new T.Mesh(geo(false), mat(false, U)); mesh.frustumCulled = false;
  const heat = (k, v) => { const i = MUS.indexOf(k); if (i >= 0) U.heat.value[i] = v; };
  /* a crowd of small ones: each with its own place, turn and warm muscles */
  const small = n => { const g = geo(true), at = new T.InstancedBufferAttribute(new Float32Array(n * 4), 4), H = [0, 1, 2].map(() => new T.InstancedBufferAttribute(new Float32Array(n * 4), 4)); g.setAttribute('at', at); ['hA', 'hB', 'hC'].forEach((k, i) => g.setAttribute(k, H[i])); g.instanceCount = n;
    const uni = {}; for (const k in U) if (k !== 'heat') uni[k] = { value: U[k].value && U[k].value.clone ? U[k].value.clone() : U[k].value }; uni.sz = { value: 1 }; const m = new T.Mesh(g, mat(true, uni)); m.frustumCulled = false;
    return { mesh: m, U: uni, put(i, x, y, z, turn) { at.setXYZW(i, x, y, z, turn); at.needsUpdate = true; }, heat(i, k, v) { const j = MUS.indexOf(k); if (j < 0 || j > 9) return; H[j >> 2].array[i * 4 + (j & 3)] = v; H[j >> 2].needsUpdate = true; }, tint(i, v) { H[2].array[i * 4 + 2] = v; H[2].needsUpdate = true; } }; };
  return { mesh, U, heat, small, tris: d.t / 3 };
}
