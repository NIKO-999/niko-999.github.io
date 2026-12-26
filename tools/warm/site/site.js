/* WARM UP. One dark body, and it heats up by what is trained. A page like any other: each part scrolls by with its own scene in it, which plays when you get there and answers when it is pressed.
   A scene is worked out from one number, x (3.4 is four tenths into the fourth), so it can run forwards, back or stand still. window.RV = { 'plans': 2.4, t: 6 } holds scenes still (look.js photographs them that way).
   One canvas draws them all. It lies on the page and is moved along with it, so a picture never lags behind its words.
   With no 3D, or no script, the page is index.html as it stands: the same words over pictures of the same moments. */
if (!(() => { try { return document.createElement('canvas').getContext('webgl2') && window.DecompressionStream; } catch (e) { return 0; } })()) document.documentElement.className = '';
else {
const T = THREE, $ = (s, r = document) => r.querySelector(s), clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t, seg = (x, a, b) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); }, RAD = Math.PI / 180;
const inout = (x, a, b, c, d) => seg(x, a, b) * (1 - seg(x, c, d));
const KEY = (k, X) => { let i = 0; while (i < k.length - 2 && X >= k[i + 1][0]) i++; const f = seg(X, k[i][0], k[i + 1][0]), a = k[i][1], b = k[i + 1][1]; return Array.isArray(a) ? a.map((v, j) => mix(v, b[j], f)) : mix(a, b, f); };
const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;

/* ---- what is said ---- */
const SAY = 'Push pull legs, 6 days a week, full growth';
const PUSH = { Chest: 1, Shoulders: .85, Triceps: .75 }, PULL = { Back: 1, Biceps: .85 }, LEGS = { Quads: 1, Hamstrings: .85, Glutes: .8, Calves: .6 };
const DAYS = [['Push', PUSH, ['Barbell bench press', 'Seated dumbbell shoulder press', 'Triceps pushdowns']], ['Pull', PULL, ['Lat pulldowns', 'Chest-supported rows', 'Incline dumbbell curls']], ['Legs', LEGS, ['Hack squat', 'Romanian deadlift', 'Hip thrusts']]];
/* four of the app's sixteen, no two on the same muscle: its own names, days and weights (tools/plan-body/bake.py) */
const PLANS = [['Glute', 'Builder', 'Glutes', { Glutes: 1, Hamstrings: .6 }, 'Mon Glutes heavy|Tue Push|Wed Quads and calves|Thu Glutes volume|Fri Pull|Sat Glutes and core'], ['Wide', 'Back', 'Back', { Back: 1 }, 'Mon Back thickness|Tue Back width|Wed Legs|Thu Push|Fri Back and biceps'], ['Quad', 'Dominant', 'Quads', { Quads: 1 }, 'Mon Quads A|Tue Push|Wed Pull|Thu Quads B|Fri Upper and core'], ['Chest', '& Delts', 'Chest', { Chest: 1, Shoulders: 1, Triceps: .6 }, 'Mon Chest A|Tue Shoulders and triceps|Wed Legs|Thu Chest B|Fri Back and arms']];
/* the app's home screen on that Wednesday, line for line */
const SETS = [['Quads', 10.5, 16], ['Hamstrings', 0, 14], ['Calves', 3, 15], ['Glutes', 6, 6], ['Chest', 9, 16], ['Back', 0, 16], ['Shoulders', 3, 16], ['Triceps', 6, 10], ['Biceps', 0, 10], ['Abs', 0, 11]];
const PALS = [['Maya', 3, 4, .0], ['Jordan', 2, 4, .9], ['Chris', 3, 5, -.55], ['You', 2, 5, .45], ['Riley', 1, 3, -.2]];
/* What each says is in index.html, so it is there with no script at all */
const PARTS = ['hero', 'split', 'plans', 'workout', 'sets', 'cycle', 'month', 'friends', 'fin'].map((k, i) => ({ k, i, x: i, goal: i, rate: .3, age: 0, hn: new Float32Array(14) }));

/* ---- the page ---- */
PARTS.forEach(s => { s.el = $('#' + s.k); s.tx = $('.tx', s.el); });
PARTS[8].el.innerHTML = '<div id="end"><div><img src="icon.webp" alt="Solva"><span><b>Solva</b></span></div><p>Only for iPhone</p></div>';
const put = (i, html) => PARTS[i].el.insertAdjacentHTML('beforeend', html);
put(0, '<div id="tip">Drag to turn it</div>');
put(1, '<div id="say"><span></span><i></i></div>' + DAYS.map(d => '<div class="day"><b>' + d[0] + '</b><ul>' + d[2].map(x => '<li>' + x + '</li>').join('') + '</ul></div>').join('') + '<div id="wk"><div class="d">' + 'Mon Tue Wed Thu Fri Sat Sun'.split(' ').map((d, k) => k < 6 ? '<button type="button">' + d + '</button>' : '<span>' + d + '</span>').join('') + '</div></div>');
put(2, '<div id="pn">' + PLANS.map(p => '<div class="pl"><b>' + p[0] + '<em>' + p[1] + '</em></b></div>').join('') + '</div><div class="chips" role="group" aria-label="Plans">' + PLANS.map((p, i) => '<button type="button" data-i="' + i + '">' + p[2] + '</button>').join('') + '</div>');
put(3, '<button type="button" class="tk" aria-label="Tick set 1"></button><button type="button" class="tk" aria-label="Tick set 2"></button>');
put(5, '<div class="chips" role="group" aria-label="How you feel"><button type="button">Tired</button><button type="button">High energy</button></div>');
put(4, '<div id="st">' + SETS.map(s => '<div><b>' + s[0] + '</b><span>' + (s[1] % 1 ? Math.floor(s[1]) + '½' : s[1]) + ' / ' + s[2] + '</span><i></i></div>').join('') + '</div>');
put(6, 'MTWTFSS'.split('').map(d => '<div class="who wd">' + d + '</div>').join(''));
put(7, PALS.map(p => '<div class="who">' + p[0] + '<span>' + p[1] + ' of ' + p[2] + '</span></div>').join(''));
const sayE = $('#say'), sayT = $('#say span'), dayE = [...document.querySelectorAll('.day')], wkE = [...$('#wk .d').children], plE = [...document.querySelectorAll('.pl')], chE = [...document.querySelectorAll('#plans .chips button')], feE = [...document.querySelectorAll('#cycle .chips button')], tkE = [...document.querySelectorAll('.tk')], stE = [...document.querySelectorAll('#st i')], whoE = [...document.querySelectorAll('.who:not(.wd)')], wdE = [...document.querySelectorAll('.wd')], endB = $('#end b'), endS = $('#end span'), endI = $('#end img'), endP = $('#end p');

/* ---- where you are ---- */
/* H is a part's height, the page you can see with Safari's bars out; V the canvas, a little taller than the screen at both ends (M), so a quick flick never shows its edge; OY where the part being drawn starts on it */
const M = 110; let W = 1, H = 1, V = 1, OY = 0, TM = 0, last = 0, wide = 0;
const cv = $('#cv'), pg = $('#pg');
const measure = () => { PARTS.forEach(s => { s.top = s.el.offsetTop; s.h = s.el.offsetHeight; s.bot = s.tx ? s.tx.offsetTop + s.tx.offsetHeight : 0; }); };

/* ---- the picture ---- */
const R = new T.WebGLRenderer({ canvas: cv, antialias: true, powerPreference: 'high-performance' });
R.setClearColor(0, 1); R.autoClear = false; R.outputEncoding = T.sRGBEncoding; R.toneMapping = T.ACESFilmicToneMapping; R.toneMappingExposure = 1.12;
const S = new T.Scene(), cam = new T.PerspectiveCamera(20, 1, .05, 80), turn = new T.Group(); S.add(turn);
const AC = new T.Color('#ff6b35').convertSRGBToLinear(), AC2 = new T.Color('#ffc496').convertSRGBToLinear();
let body = null, crowd = null, pals = null, pre = null;

/* the light heat gives off: the lit parts alone, small, blurred, laid over */
const quad = new T.Mesh(new T.PlaneGeometry(2, 2)), qs = new T.Scene(), qc = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1); quad.frustumCulled = false; qs.add(quad);
const qv = 'varying vec2 u;void main(){u=uv;gl_Position=vec4(position.xy,0.,1.);}';
const blur = new T.ShaderMaterial({ uniforms: { t: { value: null }, d: { value: new T.Vector2() } }, vertexShader: qv, fragmentShader: 'uniform sampler2D t;uniform vec2 d;varying vec2 u;void main(){vec3 c=texture2D(t,u).rgb*.2042;c+=(texture2D(t,u+d*1.4)+texture2D(t,u-d*1.4)).rgb*.1800;c+=(texture2D(t,u+d*3.3)+texture2D(t,u-d*3.3)).rgb*.1210;c+=(texture2D(t,u+d*5.2)+texture2D(t,u-d*5.2)).rgb*.0650;c+=(texture2D(t,u+d*7.1)+texture2D(t,u-d*7.1)).rgb*.0319;gl_FragColor=vec4(c,1.);}', depthTest: false, depthWrite: false, toneMapped: false });
const over = new T.ShaderMaterial({ uniforms: { a: { value: null }, b: { value: null }, k: { value: 1 }, s: { value: 0 }, w: { value: new T.Vector4(.5, .5, .5, 0) }, ac: { value: AC }, asp: { value: 1 } }, vertexShader: qv, fragmentShader: `uniform sampler2D a,b;uniform float k,s,asp;uniform vec4 w;uniform vec3 ac;varying vec2 u;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
void main(){vec3 c=texture2D(a,u).rgb*.55+texture2D(b,u).rgb*.95;c*=k;vec2 q=(u-w.xy)*vec2(asp,1.)/w.z;c+=ac*w.w*exp(-dot(q,q)*2.2);c=1.-exp(-c*1.05);c=pow(c,vec3(1./2.2));c+=(h(gl_FragCoord.xy)-.5)/200.;gl_FragColor=vec4(max(c,0.),1.);}`, transparent: true, blending: T.CustomBlending, blendSrc: T.OneFactor, blendDst: T.OneMinusSrcColorFactor, depthTest: false, depthWrite: false, toneMapped: false });
const rt = (o = {}) => new T.WebGLRenderTarget(4, 4, Object.assign({ minFilter: T.LinearFilter, magFilter: T.LinearFilter, type: T.HalfFloatType, depthBuffer: false }, o)), g0 = rt({ depthBuffer: true }), g1 = rt(), g2 = rt(), g3 = rt(), g4 = rt();
const pass = (m, to) => { quad.material = m; R.setRenderTarget(to); R.render(qs, qc); };
const soft = (src, mid, dst, r) => { blur.uniforms.t.value = src.texture; blur.uniforms.d.value.set(r / dst.width, 0); pass(blur, mid); blur.uniforms.t.value = mid.texture; blur.uniforms.d.value.set(0, r / dst.height); pass(blur, dst); };

/* the phone: the gold standard one. Two pictures can be on its glass at once, one going into the other, and its own light can be turned down until it is not there */
const PS = new T.Scene(), pc = new T.PerspectiveCamera(30, 1, 1, 9e4), ph = PHONE3D(R); PS.add(ph.group); ph.setAccent('#ff6b35');
const SM = ph.screen.material, SU = { m2: { value: null }, mx: { value: 0 }, on: { value: 1 } }; SM.onBeforeCompile = s => { Object.assign(s.uniforms, SU); s.fragmentShader = 'uniform sampler2D m2;uniform float mx,on;\n' + s.fragmentShader.replace('#include <map_fragment>', 'vec4 tA=mapTexelToLinear(texture2D(map,vUv)),tB=mapTexelToLinear(texture2D(m2,vUv));diffuseColor*=vec4(mix(tA.rgb,tB.rgb,mx)*on,1.);'); };
const PM = []; ph.group.traverse(o => { if (o.isMesh && o.material && o.material !== SM) [].concat(o.material).forEach(m => { if (!PM.some(q => q.m === m)) PM.push({ m, e: m.envMapIntensity, c: m.color && m.color.clone(), o: m.opacity }); }); });
const phLight = k => { SU.on.value = k; PM.forEach(q => { if (q.e != null) q.m.envMapIntensity = q.e * k; else if (q.c) q.m.color.copy(q.c).multiplyScalar(k); if (q.m.transparent) q.m.opacity = q.o * k; }); };
const TEX = {}, tex = n => { if (TEX[n]) return TEX[n]; const c = document.createElement('canvas'); c.width = 804; c.height = 1739; const x = c.getContext('2d'), t = new T.CanvasTexture(c); t.encoding = T.sRGBEncoding; t.anisotropy = 8; const im = new Image(); im.onload = () => { x.fillStyle = '#000'; x.fillRect(0, 0, 804, 1739); x.drawImage(im, 0, 0, 804, 1739); x.fillStyle = '#fff'; x.font = '600 34px Inter,sans-serif'; x.fillText('9:41', 100, 84); [[640, 64, 16], [651, 58, 22], [662, 52, 28]].forEach(b => x.fillRect(b[0], b[1], 7, b[2])); x.strokeStyle = '#fff8'; x.lineWidth = 2.5; x.beginPath(); (x.roundRect ? x.roundRect(684, 54, 46, 24, 7) : x.rect(684, 54, 46, 24)); x.stroke(); x.fillRect(689, 59, 34, 14); t.needsUpdate = true; R.initTexture && R.initTexture(t); }; im.src = 'scr/' + n + '.webp'; return TEX[n] = t; };
/* where a point of the phone's screen (0..1 across, 0..1 down) is on the page, for a phone standing straight */
const onPhone = (p, u, v) => [p.x * W + (u - .5) * p.w, p.y * H + (v - .5) * p.w * 2.163];

/* a card of the app's, up off the glass and near enough to read. u, v, across: where it lies on the screen, as parts of its width and height */
const card = (() => { const U = { a: { value: null }, b: { value: null }, mx: { value: 0 }, o: { value: 1 } }, vs = 'varying vec2 u;void main(){u=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}', g = new T.Group(), m = new T.Mesh(new T.PlaneGeometry(1, 1), new T.ShaderMaterial({ uniforms: U, vertexShader: vs, fragmentShader: 'uniform sampler2D a,b;uniform float mx,o;varying vec2 u;void main(){vec4 p=texture2D(a,u),q=texture2D(b,u),c=mix(p,q,mx);float e=smoothstep(.92,1.,u.y)*.05;gl_FragColor=vec4((c.rgb*1.12+e),c.a*o);}', transparent: true, depthTest: false, depthWrite: false, toneMapped: false })), s = new T.Mesh(new T.PlaneGeometry(1.5, 1.7), new T.ShaderMaterial({ uniforms: { o: U.o, k: { value: 0 }, ac: { value: AC } }, vertexShader: vs, fragmentShader: 'uniform float o,k;uniform vec3 ac;varying vec2 u;void main(){vec2 p=abs((u-.5)*vec2(1.5,1.7))-vec2(.42,.40);float d=length(max(p,0.));gl_FragColor=vec4(0.,0.,0.,o*k*.88*pow(1.-smoothstep(0.,.36,d),1.5));}', transparent: true, depthTest: false, depthWrite: false, toneMapped: false })); s.position.set(0, -.05, -.02); s.renderOrder = 8; m.renderOrder = 9; g.add(s, m); g.visible = false; PS.add(g); return { g, U, k: s.material.uniforms.k }; })();
const CT = {}, ctex = n => { if (CT[n]) return CT[n]; const t = CT[n] = new T.Texture(); t.anisotropy = 8; t.minFilter = T.LinearMipmapLinearFilter; const im = new Image(); im.onload = () => { t.image = im; t.needsUpdate = true; }; im.src = 'scr/' + n + '.webp'; return t; };
const v0 = new T.Vector3(), v1 = new T.Vector3(), q1 = new T.Quaternion();
const lift = (c, p) => { const e = c.up, k = e * e * (3 - 2 * e), g = card.g; card.U.a.value = ctex(c.a); card.U.b.value = ctex(c.b); card.U.mx.value = c.mx; card.U.o.value = c.o; card.k.value = k; ph.group.updateMatrixWorld(); v0.set(c.at[0] - .5, (.5 - c.at[1]) * 2.163, .012); ph.group.localToWorld(v0); v1.set(c.x * W - W / 2, V / 2 - c.y * H - OY, p.w * .9); g.position.lerpVectors(v0, v1, k); q1.setFromEuler(new T.Euler(c.tilt * RAD, c.turn * RAD, 0)); g.quaternion.copy(ph.group.quaternion).slerp(q1, k); const near = 7.9 / (7.9 - .9 * k), w = mix(c.at[2] * p.w, c.w / near, k); g.scale.set(w, w * c.hw, 1); g.visible = c.o > .01; };

/* the 28 days, as a real ring: the plate the body stands on, then the dial in the app */
const ring = new T.Group(), seg28 = []; { const N = 28, r0 = 97 / 104, r1 = 111 / 104; for (let i = 0; i < N; i++) { const a0 = (i / N) * 2 * Math.PI + .022, a1 = ((i + 1) / N) * 2 * Math.PI - .022, s = new T.Shape(); s.absarc(0, 0, r1, Math.PI / 2 - a0, Math.PI / 2 - a1, true); s.absarc(0, 0, r0, Math.PI / 2 - a1, Math.PI / 2 - a0, false); const g = new T.ExtrudeGeometry(s, { depth: .035, bevelEnabled: true, bevelSize: .006, bevelThickness: .006, bevelSegments: 2, curveSegments: 10 }); g.translate(0, 0, -.035); const m = new T.ShaderMaterial({ uniforms: { c: { value: new T.Color() }, k: { value: 1 }, only: { value: 0 } }, vertexShader: 'varying vec3 n,p;void main(){n=normalMatrix*normal;vec4 q=modelViewMatrix*vec4(position,1.);p=q.xyz;gl_Position=projectionMatrix*q;}', fragmentShader: 'uniform vec3 c;uniform float k,only;varying vec3 n,p;void main(){vec3 N=normalize(n),V=normalize(-p);float f=max(dot(N,V),0.);vec3 R=reflect(-V,N);float s=smoothstep(.5,1.,R.y)*.35+smoothstep(.7,1.,abs(R.x))*.25;vec3 o=c*(.35+.65*f)+s*.12*(c+.1);if(only>.5){gl_FragColor=vec4(c*k*step(.12,c.r-c.b),1.);return;}gl_FragColor=vec4(pow(clamp(o*k,0.,1.),vec3(1./2.2)),1.);}', toneMapped: false }); const q = new T.Mesh(g, m); ring.add(q); seg28.push(q); }
  const d = new T.Mesh(new T.RingGeometry(.066, .1, 40), new T.MeshBasicMaterial({ color: '#fff', toneMapped: false })), hole = new T.Mesh(new T.CircleGeometry(.068, 40), new T.MeshBasicMaterial({ color: '#0c0b0b', toneMapped: false })); const dot = new T.Group(); dot.add(d, hole); ring.dot = dot; ring.add(dot); S.add(ring); }
const GREY = new T.Color('#4a4644').convertSRGBToLinear(), PER = ['#a3482a', '#b2532f', '#c25f37', '#d16a3f', '#df774a'].map(c => new T.Color(c).convertSRGBToLinear()), OVU = new T.Color('#ffb295').convertSRGBToLinear(), DARK = new T.Color('#1d1a19').convertSRGBToLinear();

const size = () => { W = innerWidth; V = Math.max(innerHeight, document.documentElement.clientHeight) + M * 2; H = PARTS[1].el.offsetHeight; cv.style.height = V + 'px'; R.setPixelRatio(Math.min(devicePixelRatio || 1, W < 700 ? 2.5 : 1.75)); R.setSize(W, V, false); wide = clamp((W / H - .95) / .35); const w = Math.round(W / 3), h = Math.round(V / 3); g0.setSize(w, h); g1.setSize(w, h); g2.setSize(w, h); g3.setSize(w >> 1, h >> 1); g4.setSize(w >> 1, h >> 1); over.uniforms.asp.value = W / V; measure(); };

/* the camera: s is how many pixels a metre is, (x, y) where on the page the point fy metres up the body stands, d how far off it is looked at from */
const look = c => { cam.fov = 2 * Math.atan(V / (2 * c.s * c.d)) / RAD; cam.aspect = W / V; cam.near = .3; cam.far = c.d + 12; cam.position.set(0, c.fy + Math.sin(c.tilt * RAD) * c.d, Math.cos(c.tilt * RAD) * c.d); cam.lookAt(0, c.fy, 0); cam.updateProjectionMatrix(); cam.projectionMatrix.elements[8] = -(c.x / W * 2 - 1); cam.projectionMatrix.elements[9] = (c.y + OY) / V * 2 - 1; cam.projectionMatrixInverse.copy(cam.projectionMatrix).invert(); cam.updateMatrixWorld(); };
const hold = p => { const z = p.w * 7.9; pc.fov = 2 * Math.atan(V / 2 / z) / RAD; pc.aspect = W / V; pc.near = z / 20; pc.far = z * 5; pc.position.z = z; pc.updateProjectionMatrix(); ph.group.scale.setScalar(p.w); ph.group.rotation.set(-p.rx * RAD, p.ry * RAD, -p.rz * RAD); ph.group.position.set(p.x * W - W / 2, V / 2 - p.y * H - OY, 0); };

/* your finger turns it */
let drag = null; pg.addEventListener('pointerdown', e => { if (e.button || e.target.closest('button,a,.chips')) return; const s = PARTS.find(q => q.el.contains(e.target)); if (s && s.i < 5) { drag = [e.clientX, e.pointerId, s]; s.vel = 0; } }); addEventListener('pointermove', e => { if (!drag || e.pointerId !== drag[1]) return; const d = e.clientX - drag[0], s = drag[2]; drag[0] = e.clientX; s.spin = (s.spin || 0) + d * .45; s.vel = d * .45 * 60; }); ['pointerup', 'pointercancel'].forEach(k => addEventListener(k, () => { drag = null; }));

/* embers: a few sparks let go by whatever is hot, drifting up and going out */
const EM = 56, eg = new T.BufferGeometry(), ea = new Float32Array(EM * 3), es = new Float32Array(EM * 4); for (let i = 0; i < EM; i++) { es.set([Math.random(), Math.random(), Math.random(), Math.random()], i * 4); } eg.setAttribute('position', new T.BufferAttribute(ea, 3)); eg.setAttribute('s', new T.BufferAttribute(es, 4));
const EU = { tm: { value: 0 }, k: { value: 0 }, px: { value: 1 }, at: { value: new T.Vector3() }, box: { value: new T.Vector3(.5, .5, .25) }, ac: { value: AC }, ac2: { value: AC2 } };
const sparks = new T.Points(eg, new T.ShaderMaterial({ uniforms: EU, transparent: true, depthWrite: false, blending: T.AdditiveBlending, toneMapped: false, vertexShader: 'attribute vec4 s;uniform float tm,k,px;uniform vec3 at,box;varying float v,w;void main(){float life=mix(3.4,6.5,s.w),a=fract(tm/life+s.x*7.);vec3 p=at+vec3((s.y-.5)*box.x,(s.z-.5)*box.y,(s.x-.5)*box.z);p.y+=a*mix(.16,.42,s.w);p.x+=sin(tm*.7+s.y*20.+a*4.)*.018*(1.+a*2.);p.z+=cos(tm*.6+s.x*30.)*.02;vec4 q=modelViewMatrix*vec4(p,1.);v=smoothstep(0.,.12,a)*pow(1.-a,1.6)*k*step(s.x,.35+.65*k);w=s.w;gl_Position=projectionMatrix*q;gl_PointSize=max(1.5,px*mix(.0035,.0085,s.y*s.y)/-q.z);}', fragmentShader: 'uniform vec3 ac,ac2;varying float v,w;void main(){float d=length(gl_PointCoord-.5)*2.;float a=smoothstep(1.,.1,d)*v;gl_FragColor=vec4(pow(mix(ac,ac2,w*.7)*a,vec3(1./2.2)),1.);}' })); sparks.frustumCulled = false; sparks.visible = false; S.add(sparks);
/* where on the body each muscle is, for what it lets go of */
const SPOT = { Chest: [.36, .40], Shoulders: [.46, .44], Back: [.36, .30], Quads: [-.22, .36], Glutes: [-.02, .34], Triceps: [.30, .5], Biceps: [.28, .5], Hamstrings: [-.22, .34], Calves: [-.56, .32], Abs: [.18, .3] };

/* ---- each part ---- */
const heatNow = new Float32Array(14), want = {}, H0 = o => { for (const m of MUS) want[m] = 0; for (const k in o) want[k] = o[k]; };
const add = (o, k) => { for (const m in o) want[m] = Math.max(want[m] || 0, o[m] * k); };
const PLAN_AT = i => 2 + .13 + i * .175;
const phoneW = () => mix(Math.min(W * .56, (H - 190) * .385), H * .33, wide);
const PXY = () => [mix(.5, .70, wide), mix(1 - (phoneW() * 1.0815 + H * .022) / H, .53, wide)];

function scene(X, tm) {
  const M = 1 - wide, i = Math.floor(X), p = X - i; H0({});
  const out = { body: 1, bodyAdd: 0, dim: 1, glow: 1, ph: null, crowd: 0, pals: 0, ring: 0, back: [.5, .5, .5, 0] };
  /* the body: pixels a metre, where, what height of it, turn, tilt, distance */
  const cx = mix(.5, .70, wide) * W, B = KEY([
    [0, [mix(.80, .92, wide) * H, cx, mix(.70, .56, wide) * H, .40, -24, 1, 3.6]],
    [.62, [mix(.80, .92, wide) * H, cx, mix(.70, .56, wide) * H, .40, -14, 1, 3.6]],
    [1.12, [mix(.60, .80, wide) * H, mix(.5, .58, wide) * W, mix(.55, .5, wide) * H, .36, -18, 1, 3.8]],
    [1.34, [mix(.60, .80, wide) * H, mix(.5, .58, wide) * W, mix(.55, .5, wide) * H, .36, -14, 1, 3.8]],
    [1.44, [mix(.62, .84, wide) * H, mix(.5, .58, wide) * W, mix(.54, .5, wide) * H, .36, 8, 1, 3.8]],
    [1.585, [mix(.62, .84, wide) * H, mix(.5, .58, wide) * W, mix(.54, .5, wide) * H, .36, 156, 1, 3.8]],
    [1.64, [mix(.62, .84, wide) * H, mix(.5, .58, wide) * W, mix(.54, .5, wide) * H, .34, 192, 1, 3.8]],
    [1.765, [mix(.56, .74, wide) * H, mix(.5, .58, wide) * W, mix(.50, .5, wide) * H, -.24, 328, 1, 4]],
    [1.90, [mix(.56, .74, wide) * H, mix(.5, .58, wide) * W, mix(.50, .5, wide) * H, -.24, 344, 1, 4]],
    [2.12, [mix(.74, .80, wide) * H, cx, mix(.525, .54, wide) * H, .02, 548, 1, 4]],
    [2.215, [mix(.74, .80, wide) * H, cx, mix(.525, .54, wide) * H, .02, 562, 1, 4]],
    [2.35, [mix(.72, .84, wide) * H, cx, mix(.60, .54, wide) * H, .40, 536, 1, 3.6]],
    [2.40, [mix(.72, .84, wide) * H, cx, mix(.60, .54, wide) * H, .40, 552, 1, 3.6]],
    [2.535, [mix(.66, .74, wide) * H, cx, mix(.52, .52, wide) * H, -.26, 704, 1, 4]],
    [2.585, [mix(.66, .74, wide) * H, cx, mix(.52, .52, wide) * H, -.26, 712, 1, 4]],
    [2.70, [mix(.72, .84, wide) * H, cx, mix(.60, .54, wide) * H, .40, 712, 1, 3.6]],
    [2.80, [mix(.72, .84, wide) * H, cx, mix(.60, .54, wide) * H, .40, 720, 1, 3.6]], [2.92, [0, 0, 0, .315, 720, 1.33, 3.24]], [3.05, [0, 0, 0, .315, 720, 1.33, 3.24]],
    [3.06, [mix(.56, .62, wide) * H, mix(.72, .86, wide) * W, mix(.80, .5, wide) * H, -.24, 690, 1, 4]], [3.9, [mix(.56, .62, wide) * H, mix(.72, .86, wide) * W, mix(.80, .5, wide) * H, -.24, 705, 1, 4]],
    [4.12, [mix(.385, .50, wide) * H, mix(.765, .60, wide) * W, mix(.655, .52, wide) * H, -.09, 720, 2, 5]], [4.86, [mix(.385, .50, wide) * H, mix(.765, .60, wide) * W, mix(.655, .52, wide) * H, -.09, 1080, 2, 5]],
    [5.1, [mix(.385, .50, wide) * H, mix(.5, .70, wide) * W, mix(.655, .52, wide) * H, -.09, 1100, 6, 5]], [9, [mix(.385, .5, wide) * H, mix(.5, .70, wide) * W, mix(.655, .52, wide) * H, -.09, 1100, 6, 5]]], Math.min(X, 8));
  const pw = phoneW(), [px, py] = PXY(), PP = { x: px, y: py, w: pw };
  /* the plan's own card: the live body stands exactly where the picture of it is in the app */
  const bd = [-.10677, .32566, 1.21353, .55819], [ax, ay] = onPhone(PP, bd[0] + bd[2] / 2, bd[1] + bd[3] / 2), as = bd[2] * pw / .7505, al = seg(X, 2.80, 2.92);
  if (X > 2.8 && X <= 3.055) { B[0] = mix(mix(.72, .84, wide) * H, as, al); B[1] = mix(cx, ax, al); B[2] = mix(mix(.60, .54, wide) * H, ay, al); }

  if (X < 1.3) { const w = clamp((tm - .9) / 2.2) * (1 - seg(X, .75, 1.1)); ['Chest', 'Shoulders', 'Biceps', 'Triceps', 'Abs', 'Back'].forEach((m, k) => { const f = .5 + .5 * Math.sin(tm * .62 - k * 1.05); want[m] = w * f * f * (m === 'Chest' ? .95 : .8); }); out.back = [cx / W, .42, .55, .008 * w]; }
  if (X >= 1 && X < 2.05) { const k = [inout(X, 1.33, 1.42, 1.52, 1.58), inout(X, 1.50, 1.57, 1.66, 1.71), inout(X, 1.66, 1.74, 1.96, 2.05)]; DAYS.forEach((d, j) => add(d[1], k[j])); }
  if (X >= 1.95 && X < 3.06) PLANS.forEach((q, j) => { const a = PLAN_AT(j); add(q[3], seg(X, a - .06, a + .02) * (j < 3 ? 1 - seg(X, a + .125, a + .175) : 1)); });
  /* the phone */
  if (X > 2.78 && X < 8) {
    const cyY = mix((PARTS[5].bot + 14 + pw * .92 * 1.0815) / H, py, wide), on = seg(X, 2.86, 2.97), P = KEY([[2.8, [px, py, 1, 0, 0, 0]], [3.03, [px, py, 1, 0, 0, 0]], [3.2, [mix(.335, .62, wide), mix(py + .01, .53, wide), mix(.94, 1, wide), 5, 24, -1]], [3.88, [mix(.335, .62, wide), mix(py + .01, .53, wide), mix(.94, 1, wide), 5, 16, -1]], [4.06, [mix(-.42, .62, wide), mix(.64, 1.7, wide), .9, 5, 60, -1]],
      [5.3, [px, py, 1, 0, 0, 0]], [5.52, [px, py, 1, 0, 0, 0]], [5.66, [px, cyY, mix(.92, 1.03, wide), 6, -16, 1]], [5.90, [px, cyY, mix(.92, 1.03, wide), 6, -12, 1]], [6.08, [px, py, 1, 0, 0, 0]], [6.3, [px, py, 1, 0, 0, 0]],
      [6.98, [px, py, 1, 0, 0, 0]], [7.0, [px, mix(.55, .44, wide), .9, 4, 200, 0]], [7.22, [mix(.5, .7, wide), mix(py - .15, .42, wide), mix(.76, .84, wide), 5, 340, 0]], [7.95, [mix(.5, .7, wide), mix(py - .15, .42, wide), mix(.76, .84, wide), 5, 378, 0]]], X);
    let k = X < 4.08 ? on : X < 5.2 ? 0 : X < 6.5 ? seg(X, 5.40, 5.56) * (1 - seg(X, 6.26, 6.38)) : 0; if (X > 7) k = seg(X, 7.06, 7.24) * (1 - seg(X, 7.9, 7.99));
    if (k > .002) { const m = calm ? 0 : Math.sin(tm * .9) * Math.min(1, Math.abs(P[4]) / 12); out.ph = { x: P[0], y: P[1], w: pw * P[2], rx: P[3] + m * .7, ry: P[4] + m * 1.3, rz: P[5], k }; }
    if (X < 3.6) { const q = X < 3.08 ? ['plans', 's0', seg(X, 3.03, 3.08)] : X < 3.36 ? ['s0', 's1', seg(X, 3.30, 3.32)] : ['s1', 's2', seg(X, 3.50, 3.52)]; out.tx = q; } else if (X < 4.2) out.tx = ['s2', 's2', 0]; else if (X < 6.7) out.tx = ['cycle', 'cal', seg(X, 6.0, 6.06)]; else out.tx = ['friends', 'friends', 0];
  }
  /* what lifts off it */
  if (X > 3.08 && X < 3.95) { const cw = mix(Math.min(W * .86, H * .58), Math.min(H * .52, W * .30), wide), hw = 783 / 1086, top = PARTS[3].bot + 14; out.card = { a: X < 3.42 ? 'e0' : 'e1', b: X < 3.42 ? 'e1' : 'e2', mx: X < 3.42 ? seg(X, 3.30, 3.315) : seg(X, 3.50, 3.515), at: [.5, .329, .9005], hw, w: cw, x: mix(.5, .60, wide), y: mix((top + cw * hw / 2) / H, .60, wide), tilt: -4, turn: mix(5, 9, wide), up: seg(X, 3.12, 3.24) * (1 - seg(X, 3.76, 3.88)), o: seg(X, 3.10, 3.12) * (1 - seg(X, 3.88, 3.90)) }; }
  if (X > 5.56 && X < 6.02) { const cw = mix(Math.min(W * .84, H * .56), H * .52, wide), hw = 756 / 1110; out.card = { a: 'c0', b: 'c1', mx: seg(X, 5.80, 5.82), at: [.5, .80, .92], hw, w: cw, x: mix(.5, .74, wide), y: mix((H - 84 - cw * hw / 2) / H, .70, wide), tilt: -4, turn: -6, up: seg(X, 5.60, 5.70), o: seg(X, 5.60, 5.66) * (1 - seg(X, 5.93, 5.99)) }; }
  if (X > 2.8 && X < 3.06) { out.bodyAdd = 1; out.dim = 1 - seg(X, 2.94, 3.03); out.glow = out.dim; }
  if (X >= 3.03 && X < 4) { out.dim = seg(X, 3.10, 3.24); add({ Quads: 1, Glutes: .35 }, .10 + .45 * seg(X, 3.30, 3.38) + .45 * seg(X, 3.50, 3.58)); out.kick = inout(X, 3.30, 3.33, 3.34, 3.46) + inout(X, 3.50, 3.53, 3.54, 3.66); out.glow = out.dim; }
  if (X >= 4 && X < 5.35) { const k = seg(X, 4.06, 4.34); add({ Quads: 1 }, 1 - seg(X, 3.98, 4.12)); SETS.forEach(s => { if (s[1]) add({ [s[0]]: .22 + .78 * s[1] / s[2] }, k); }); out.dim = 1 - seg(X, 4.96, 5.2); out.glow = out.dim; if (X > 5.2) out.body = 0; }
  if (X >= 5.2) out.body = 0;
  /* the ring is under the feet, stands up, and is the dial */
  if (X > 4.02 && X < 5.75) {
    const a = seg(X, 4.06, 4.3), up = seg(X, 5.0, 5.3), dl = [.20647, .23042, .58706, .27002], [dx, dy] = onPhone(PP, dl[0] + dl[2] / 2, dl[1] + dl[3] / 2), dr = dl[2] * pw * 104 / 236;
    out.ring = a * (1 - seg(X, 5.46, 5.53)); out.rg = { up, a, day: 12 * seg(X, 5.14, 5.42), col: seg(X, 5.08, 5.34) };
    const s = B[0], big = mix(Math.min(W * .36, H * .22), H * .26, wide), rr = mix(mix(.46 * s, big, seg(X, 5.0, 5.2)), dr, seg(X, 5.24, 5.41)), mx = mix(mix(B[1], px * W, seg(X, 5.0, 5.2)), dx, seg(X, 5.24, 5.41)), my = mix(mix(B[2] + (.90 - .09) * s * .995, py * H, seg(X, 5.0, 5.2)), dy, seg(X, 5.24, 5.41)); out.rg.r = rr; out.rg.x = mx; out.rg.y = my;
  }
  if (X > 6.2 && X < 7.3) out.crowd = 1; if (X > 6.95 && X < 8) out.pals = 1;
  /* the end: warm from head to foot, then only its light is left, and out of that comes the name */
  if (X >= 8) { const e = X - 8; out.body = 1; const k = seg(e, .02, .42); ['Calves', 'Quads', 'Hamstrings', 'Glutes', 'Abs', 'Back', 'Chest', 'Triceps', 'Biceps', 'Shoulders'].forEach((m, j) => { want[m] = seg(e, .04 + j * .032, .16 + j * .032); }); const u = seg(e, .5, .72); B.splice(0, 7, mix(mix(.44, .5, wide), .40, u) * H, W / 2, H * .5, -.08, -30 + e * 60, 1, 5); out.dim = 1 - seg(e, .52, .7); out.glow = out.dim * (1 + 2 * inout(e, .48, .56, .6, .72)); out.back = [.5, .5, mix(.5, .16, u), .03 * k + .20 * inout(e, .5, .62, .70, .86) + .035 * seg(e, .7, .9)]; }
  out.B = B; return out;
}

/* thirty-one small ones: the month in the app, each day lit by what was trained on it */
const CAL = { x0: .12472, dx: .125087, y0: .47406, dy: .061588 };
function month(X, pw, px, py) {
  const s = mix(Math.min((H - PARTS[6].bot - 74) / 5 / 1.78, W * .94 / 7 / .74), H * .80 / 5 / 1.78, wide), gx = .74, gy = 1.78, cxp = mix(.5, .70, wide) * W, cyp = mix(H - 22 - gy * s * 2.5, H * .53, wide), o = seg(X, 6.28, 6.52), z = mix(.0547 * pw * 2.163 / (1.9 * s), 1, o); look({ s, x: cxp, y: cyp, fy: 0, tilt: 0, d: 40 });
  crowd.U.sz.value = z; const lit = seg(X, 6.5, 6.86) * 29.5, go = seg(X, 6.92, 7.03);
  for (let d = 1; d <= 31; d++) { const c = (d + 2) % 7, r = Math.floor((d + 2) / 7), q = onPhone({ x: px, y: py, w: pw }, CAL.x0 + c * CAL.dx, CAL.y0 + r * CAL.dy), ax = (q[0] - cxp) / s, ay = -(q[1] - cyp) / s, bx = (c - 3) * gx, by = (2 - r) * gy, e = clamp(lit - d + 1), k = (d + 2) % 7, g = k === 6 || d > 28 ? null : [PUSH, PULL, LEGS][k % 3], back = g === PULL; crowd.put(d - 1, mix(ax, bx, o), mix(ay, by, o) - .0 + .08 * z, 0, (back ? Math.PI : 0) * seg(e, 0, .8) + mix(0, -.35, o) + (1 - o) * .0); ['Chest', 'Shoulders', 'Triceps', 'Biceps', 'Hamstrings', 'Quads', 'Glutes', 'Calves', 'Abs', 'Back'].forEach(m => crowd.heat(d - 1, m, g && g[m] ? g[m] * e : 0)); }
  wdE.forEach((w, c) => { w.style.opacity = seg(X, 6.46, 6.54) * (1 - go); w.style.transform = 'translate3d(' + (cxp + (c - 3) * gx * s) + 'px,' + (cyp - gy * s * 2.5 - 13) + 'px,0) translateX(-50%)'; });
  crowd.U.see.value = seg(X, 6.24, 6.36) * (1 - go); crowd.U.dim.value = 1 - go; crowd.U.tm.value = TM;
}
function friends(X) {
  const n = 5, a = seg(X, 7.2, 7.42), s = mix(Math.min(H * .118, W * .92 / 5 / .62), H * .135, wide), cxp = mix(.5, .70, wide) * W, fy = -.9, cyp = mix(H - 66, H * .915, wide); look({ s, x: cxp, y: cyp, fy, tilt: 1, d: 12 }); pals.U.sz.value = 1; const gap = mix(W * .92 / 5, H * .105, wide) / s;
  PALS.forEach((q, j) => { const e = seg(X, 7.22 + j * .02, 7.40 + j * .02), h = seg(X, 7.36 + j * .035, 7.6 + j * .035) * q[1] / q[2], x = (j - 2) * gap; pals.put(j, x, mix(-.35, 0, e), 0, -.3 + j * .15 + (1 - e) * 1.4); ['Calves', 'Quads', 'Glutes', 'Abs', 'Chest', 'Shoulders'].forEach((m, k) => pals.heat(j, m, clamp(h * 6.2 - k))); pals.tint(j, q[3]); const w = whoE[j]; w.style.opacity = seg(X, 7.36 + j * .03, 7.46 + j * .03); w.style.transform = 'translate3d(' + (cxp + x * s) + 'px,' + (cyp + 12) + 'px,0) translateX(-50%)'; });
  pals.U.see.value = pals.U.dim.value = a * (1 - seg(X, 7.88, 7.98)); pals.U.tm.value = TM;
}

/* ---- what each part does by itself, and when it is pressed ---- */
const DAYX = [1.475, 1.62, 1.83], PLX = [2.18, 2.385, 2.56, 2.76], ease = (s, dt) => { const d = s.goal - s.x; s.x += clamp(d * (1 - Math.exp(-dt * 4.5)), -s.rate * dt, s.rate * dt); if (Math.abs(d) < 5e-4) s.x = s.goal; };
/* from wherever the body is now, straight to another moment: the short way round, whatever lies between */
const show = (s, k, X) => { if (s.j === k) return; s.j = k; s.to = X; s.from = s.now ? { B: s.now.B.slice(), w: Object.assign({}, s.now.w) } : null; s.m = s.from ? 0 : 1; s.spin = (s.spin || 0) % 360; if (s.spin > 180) s.spin -= 360; if (s.spin < -180) s.spin += 360; s.sp0 = s.spin; };
const pick = (E, k) => E.forEach((b, j) => b.setAttribute('aria-pressed', j === k));
const PLAY = {
  hero(s) { s.goal = .15; },
  split(s) { if (s.x < 1.31 && s.hand == null) { s.rate = .115; s.goal = 1.32; } else { const k = s.hand == null ? Math.floor(Math.max(0, s.age - 2.9) / 3.6) % 3 : s.hand; s.x = s.goal = 1.32; show(s, k, DAYX[k]); } },
  plans(s) { const k = s.hand == null ? Math.floor(s.age / 3.6) % 4 : s.hand; show(s, k, PLX[k]); },
  workout(s) { s.rate = s.hand == null ? .15 : .34; if (s.hand == null) s.n = s.age > 4.6 ? 2 : s.age > 2.4 ? 1 : 0; s.goal = [3.27, 3.445, 3.68][s.n || 0]; },
  sets(s, dt) { s.rate = .2; s.goal = 4.4; s.turn = (s.turn || 0) + dt * 22; },
  cycle(s) { s.rate = s.x < 5.6 ? .17 : .12; if (s.hand == null) s.n = s.age > 7.5 ? 1 : 0; s.goal = [5.765, 5.85][s.n || 0]; },
  month(s) { s.rate = .17; s.goal = 6.885; },
  friends(s) { s.rate = .2; s.goal = 7.72; },
  fin(s) { s.rate = .16; s.goal = 9; } };
const FROM = { split: 1.09, plans: 2.13, workout: 3.12, sets: 4.05, cycle: 5.2, month: 6.24, friends: 7.12, fin: 8.02 }; PARTS.forEach(s => { if (FROM[s.k]) s.x = s.goal = FROM[s.k]; });
const by = k => PARTS.find(s => s.k === k);
wkE.forEach((b, k) => { if (k < 6) b.onclick = () => { const s = by('split'); s.hand = k % 3; }; });
chE.forEach((b, k) => { b.onclick = () => { by('plans').hand = k; }; });
feE.forEach((b, k) => { b.onclick = () => { const s = by('cycle'); s.hand = s.n = k; }; });
tkE.forEach((b, k) => { b.onclick = () => { const s = by('workout'), n = s.n || 0; s.hand = 1; s.n = n > k ? k : k + 1; }; });

function words(s) {
  const X = s.x;
  if (s.k === 'split') { const n = Math.round(seg(X, 1.1, 1.29) * SAY.length), txt = SAY.slice(0, n), j = s.j == null ? -1 : s.j; if (sayT.textContent !== txt) sayT.textContent = txt; if (s.c !== j) { s.c = j; sayE.classList.toggle('gone', j >= 0); dayE.forEach((d, k) => d.classList.toggle('on', k === j)); wkE.forEach((w, k) => { w.classList.toggle('on', k < 6 && k % 3 === j); if (k < 6) w.setAttribute('aria-pressed', k % 3 === j); }); } }
  if (s.k === 'plans') { const j = s.j || 0; if (s.c !== j) { s.c = j; plE.forEach((e, k) => e.classList.toggle('on', k === j)); pick(chE, j); } }
  if (s.k === 'workout' && s.card) { const c = s.card, w = c.w, h = w * c.hw; tkE.forEach((b, k) => { b.style.transform = 'translate3d(' + (c.x * W + w * (.90 - .5) - 24) + 'px,' + (c.y * H + h * ([.38, .553][k] - .5) - 24) + 'px,0)'; const on = (s.n || 0) > k; if (b.on !== on) { b.on = on; b.setAttribute('aria-pressed', on); } }); }
  if (s.k === 'cycle') { const w = X > 5.6 ? s.n || 0 : -1; if (s.c !== w) { s.c = w; pick(feE, w); } feE[0].parentNode.style.opacity = seg(X, 5.6, 5.7); }
  if (s.k === 'sets') stE.forEach((e, k) => e.style.setProperty('--v', seg(X, 4.10 + k * .016, 4.28 + k * .016) * SETS[k][1] / SETS[k][2]));
  if (s.k === 'fin') { const e = X - 8, a = seg(e, .66, .76), q = seg(e, .74, .90), w = endB.offsetWidth + 22; endI.style.opacity = a; endI.style.transform = 'scale(' + mix(.9, 1, a) + ')'; endS.style.width = q * w + 'px'; endS.style.paddingLeft = q * 14 + 'px'; endS.style.paddingRight = q * 8 + 'px'; endB.style.transform = 'translateX(' + (q - 1) * w + 'px)'; endP.style.opacity = seg(e, .88, .98); }
}

/* a body drawn, and the light it gives off. add: laid over what is there already, as light */
function drawBody(m, U, add, back, k) {
  const main = m; R.setRenderTarget(null);
  if (add) { pre.visible = true; main.visible = false; R.clearDepth(); R.render(S, cam); pre.visible = false; main.visible = true; main.material.blending = T.AdditiveBlending; main.material.transparent = true; main.material.depthFunc = T.LessEqualDepth; } else { main.material.blending = T.NoBlending; main.material.transparent = false; }
  R.render(S, cam); glow(U ? [U] : [], back, k);
  if (EU.k.value > .02) { const t = turn.visible, r = ring.visible; turn.visible = ring.visible = false; sparks.visible = true; EU.px.value = R.getPixelRatio() * V / (2 * Math.tan(cam.fov * RAD / 2)); R.render(S, cam); sparks.visible = false; turn.visible = t; ring.visible = r; }
}
function glow(Us, back, k) { Us.forEach(u => { u.only.value = 1; }); seg28.forEach(q => { q.material.uniforms.only.value = 1; }); ring.dot.visible = false; R.setRenderTarget(g0); R.clear(); R.render(S, cam); Us.forEach(u => { u.only.value = 0; }); seg28.forEach(q => { q.material.uniforms.only.value = 0; }); ring.dot.visible = true; soft(g0, g1, g2, 1); soft(g2, g1, g2, 1.6); soft(g2, g3, g4, 1.1); soft(g4, g3, g4, 1.9); over.uniforms.a.value = g2.texture; over.uniforms.b.value = g4.texture; over.uniforms.k.value = k; over.uniforms.w.value.set(back[0], 1 - (back[1] * H + OY) / V, back[2], back[3]); pass(over, null); }

/* one part's scene, in its own strip */
function draw(s) {
  const X = s.to || s.x, heatNow = s.hn, o = scene(X, TM); if (s.to) { if (s.from && s.m < 1) { const k = s.m * s.m * (3 - 2 * s.m), a = s.from; o.B = o.B.map((v, i) => i === 4 ? a.B[4] + ((((v - a.B[4]) % 360) + 540) % 360 - 180) * k : mix(a.B[i], v, k)); const h0 = 1 - seg(s.m, 0, .55), h1 = seg(s.m, .4, 1); for (const m in want) want[m] = Math.max((a.w[m] || 0) * h0, want[m] * h1); s.spin = mix(s.sp0, s.spin, .9) * (1 - k * .12); } } s.now = { B: o.B, w: Object.assign({}, want) }; const spin = s.spin || 0; s.card = o.card; words(s); if (!body) return;
  const h = body.U.heat.value; let hot = 0; MUS.forEach((m, i) => { const v = want[m] || 0; heatNow[i] = window.RV ? v : mix(heatNow[i], v, .22); if (Math.abs(heatNow[i] - v) < .002) heatNow[i] = v; h[i] = heatNow[i]; hot = Math.max(hot, h[i]); });
  { let k = 0, y = 0, w = 0; for (const m in SPOT) { const v = heatNow[MUS.indexOf(m)]; k += v; y += v * SPOT[m][0]; w += v * SPOT[m][1]; } if (k > .02) { EU.at.value.set(0, y / k, 0); EU.box.value.set(w / k * 1.25, .3, .3); } EU.tm.value = TM; EU.k.value = calm ? 0 : clamp(k * .8) * o.dim; }
  body.U.tm.value = TM; const up1 = window.RV ? 1 : clamp((performance.now() - BORN) / 2200); body.U.rim.value = .84 * up1 * up1 * (3 - 2 * up1); { const m = 1 - wide, tx = s.i > 0 && s.i < 8 ? m : 0, bt = m * (s.i === 1 ? seg(X, 1.3, 1.4) : s.i === 2 ? 1 : s.i ? 0 : .9); const c = body.U.cut.value; const tb = 1 - 2 * (s.bot + 10 + OY) / V; c.x = mix(2, tb - .24, tx); c.y = mix(3, tb, tx);   c.z = mix(-3, 1 - 2 * (H * .71 + OY) / V, clamp(bt * 1.2)); c.w = mix(1, .16, clamp(bt)); }
  const [ppm, x, y, fy, tn, tilt, d] = o.B; turn.rotation.y = (tn + spin + (s.turn || 0)) * RAD;
  ring.visible = o.ring > .002; if (ring.visible) { const g = o.rg; }
  if (o.ph) { tex(o.tx[0]); SM.map = tex(o.tx[0]); SU.m2.value = tex(o.tx[1]); SU.mx.value = o.tx[2]; SM.needsUpdate = !SM.did; SM.did = 1; hold(o.ph); phLight(o.ph.k); if (o.card) { lift(o.card, o.ph); SU.on.value *= 1 - .45 * card.k.value; } else card.g.visible = false; }
  const phoneFirst = o.ph && (X > 5 && X < 5.8 || X > 7);
  if (phoneFirst) { R.render(PS, pc); }
  if (o.body && o.dim > .002) { look({ s: ppm, x, y, fy, tilt, d }); body.U.dim.value = o.dim; body.U.kick.value = o.kick || 0; turn.visible = true; const was = ring.visible; if (was) setRing(o, ppm, x, y); drawBody(body.mesh, body.U, o.bodyAdd || (phoneFirst ? 1 : 0), o.back, o.glow); turn.visible = false; }
  else if (ring.visible) { look({ s: 100, x: W / 2, y: H / 2, fy: 0, tilt: 0, d: 30 }); setRing(o, 100, W / 2, H / 2, 1); turn.visible = false; R.clearDepth(); R.render(S, cam); glow([], [0, 0, 1, 0], o.ring); }
  else if (o.back[3] > .002) { turn.visible = false; R.setRenderTarget(g0); R.clear(); over.uniforms.a.value = over.uniforms.b.value = g0.texture; over.uniforms.k.value = 0; over.uniforms.w.value.set(o.back[0], 1 - (o.back[1] * H + OY) / V, o.back[2], o.back[3]); pass(over, null); }
  ring.visible = false; turn.visible = false;
  if (o.ph && !phoneFirst) { R.clearDepth(); R.render(PS, pc); }
  const over1 = m => { const q = m.material; q.transparent = true; q.blending = T.NormalBlending; q.colorWrite = false; R.clearDepth(); R.render(S, cam); q.colorWrite = true; R.render(S, cam); };
  if (o.crowd && crowd) { const pw = phoneW(), [px, py] = PXY(); month(X, pw, px, py); crowd.mesh.visible = true; over1(crowd.mesh); glow([crowd.U], [0, 0, 1, 0], .8 * crowd.U.see.value); crowd.mesh.visible = false; }
  if (o.pals && pals) { friends(X); pals.mesh.visible = true; over1(pals.mesh); glow([pals.U], [0, 0, 1, 0], .8 * pals.U.dim.value); pals.mesh.visible = false; }
}
/* the ring stands where it is told in pixels; flat on the floor it is seen from a little above */
function setRing(o, s, x, y, flat) {
  const g = o.rg, up = g.up; if (flat || up > 0) { const k = g.r / s; ring.scale.setScalar(k); ring.position.set((g.x - x) / s, (y - g.y) / s + (flat ? 0 : cam.position.y - Math.sin(o.B[5] * RAD) * o.B[6]), 0); } else { ring.scale.setScalar(.46); ring.position.set(0, -.9 - .012, 0); }
  ring.rotation.x = mix(-90, 0, up) * RAD; ring.rotation.z = (1 - up) * TM * .12; const now = g.day, c = new T.Color();
  seg28.forEach((q, i) => { const base = i < 5 ? PER[i] : i > 12 && i < 16 ? OVU : GREY; c.copy(DARK).lerp(base, g.col * clamp(1 + (i < now ? 1 : g.col * 28 - i))); q.material.uniforms.c.value.copy(c); q.material.uniforms.k.value = o.ring; });
  const a = Math.PI / 2 - (now - .5) / 28 * 2 * Math.PI, v = seg(g.day, .2, 1); ring.dot.position.set(Math.cos(a), Math.sin(a), .012); ring.dot.visible = v > .01; ring.dot.scale.setScalar(Math.max(.001, v)); ring.dot.children[0].material.color.setScalar(o.ring);
}

let BORN = 0, hurt = 0, dpr = 0; const frame = t => {
  requestAnimationFrame(frame); const dt = Math.min(.05, (t - last) / 1000 || 0); last = t; if (document.hidden) return; const hold = window.RV; if (hold) { TM = hold.t || 6; hold.n = (hold.n || 0) + 1; } else if (!calm) TM += dt;
  const y = clamp(scrollY, 0, Math.max(0, pg.offsetHeight - innerHeight)), see = innerHeight; cv.style.transform = 'translate3d(0,' + (y - M) + 'px,0)'; R.setRenderTarget(null); R.setScissorTest(false); R.clear();
  for (const s of PARTS) {
    const a = s.top - y, b = a + s.h; if (hold) { if (hold[s.k] != null) { s.x = hold[s.k]; s.to = 0; if (s.k === 'split') { s.j = s.x < 1.4 ? null : s.x < 1.55 ? 0 : s.x < 1.72 ? 1 : 2; } if (s.k === 'plans') s.j = s.x < 2.3 ? 0 : s.x < 2.48 ? 1 : s.x < 2.66 ? 2 : 3; if (s.k === 'workout') s.n = s.x < 3.31 ? 0 : s.x < 3.5 ? 1 : 2; if (s.k === 'cycle') s.n = s.x < 5.81 ? 0 : 1; } }
    else { const on = Math.min(b, see) - Math.max(a, 0) > see * .42; if (on) s.on = 1; if (s.on && on) { s.age += dt; PLAY[s.k](s, dt); if (s.m < 1) s.m = calm ? 1 : Math.min(1, s.m + dt / 1.05); if (calm && s.k !== 'split') s.x = s.goal; ease(s, dt); } if (!drag || drag[2] !== s) { s.spin = (s.spin || 0) + (s.vel || 0) * dt; s.vel = (s.vel || 0) * Math.exp(-dt * 2.6); } }
    if (b < -M || a > see + M) continue; OY = a + M; const top = Math.max(0, OY), bot = Math.min(V, OY + s.h); if (bot - top < 2) continue; R.setRenderTarget(null); R.setScissorTest(true); R.setScissor(0, V - bot, W, bot - top); draw(s);
  }
  /* a phone that cannot keep up gets fewer pixels, never fewer frames */
  hurt = mix(hurt, dt, .03); if (!hold && t > 5000 && t - dpr > 2500 && hurt > .0245 && R.getPixelRatio() > 1.3) { dpr = t; R.setPixelRatio(R.getPixelRatio() * .82); R.setSize(W, V, false); }
};
/* the body's file; where a page may only bring scripts of its own (pack.sh), the same file comes as one */
const get = async u => { let s; if (window.PACK) { await new Promise((ok, no) => { const e = document.createElement('script'); e.src = u + '.js'; e.onload = ok; e.onerror = no; document.head.append(e); }); const b = atob(PACK[u]), a = new Uint8Array(b.length); for (let i = 0; i < a.length; i++) a[i] = b.charCodeAt(i); PACK[u] = 0; s = new Response(a).body; } else { const r = await fetch(u); if (!r.ok) throw new Error(u); s = r.body; } return new Response(s.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); };
addEventListener('resize', size); addEventListener('load', measure); size();
Promise.all([get('body.bin.gz'), document.fonts ? document.fonts.load('600 34px Inter').catch(() => 0) : 0]).then(([b]) => {
  body = BODY(T, b); BORN = performance.now() + 150; body.U.ac.value.copy(AC); body.U.ac2.value.copy(AC2); body.U.neck.value = 99; turn.add(body.mesh); pre = new T.Mesh(body.mesh.geometry, body.mesh.material.clone()); pre.material.uniforms = body.U; pre.material.colorWrite = false; pre.visible = false; pre.frustumCulled = false; turn.add(pre);
  if (body.tris) requestAnimationFrame(frame); cv.classList.remove('off'); ['plans', 's0', 's1'].forEach(tex); ['e0', 'e1', 'e2'].forEach(ctex); document.documentElement.dataset.on = 1;
  return get('small.bin.gz');
}).then(b => { const B = BODY(T, b), few = n => { const c = B.small(n); c.U.ac.value.copy(AC); c.U.ac2.value.copy(AC2); c.mesh.visible = false; S.add(c.mesh); return c; }; crowd = few(31); pals = few(5); setTimeout(() => { ['s2', 'cycle', 'cal', 'friends'].forEach(tex); ['c0', 'c1'].forEach(ctex); }, 600); document.documentElement.dataset.on = 2; }).catch(e => { console.error(e); cv.remove(); document.documentElement.className = ''; });
}
