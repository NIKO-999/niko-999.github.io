{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], app = $('#app'), SHOT = new URLSearchParams(location.search).has('shot'), root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), wait = (ms) => new Promise((r) => setTimeout(r, ms)), R = Math.random;
if (SHOT) root.classList.add('shot');

/* WHAT YOU WOULD FEEL. In the app each of these is the iPhone's own haptic; here Android buzzes, and an iPhone taps on a press where Safari allows it */
const lab = document.createElement('label'); lab.style.cssText = 'position:fixed;left:-99px;opacity:0'; lab.setAttribute('aria-hidden', 'true'); lab.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.append(lab);
const FEEL = { tick: 6, soft: 4, press: 12, step: 20, thud: [48, 26, 90], lock: [16, 40, 34], c3: [30], c2: [42], c1: [58], go: [30, 40, 30, 40, 110] };
const feel = (k) => { try { if (navigator.vibrate) navigator.vibrate(FEEL[k]); else lab.click(); } catch (e) {} };

/* always 402 wide and tall enough, scaled to whatever it is shown on */
const dc = $('#dust'), dx = dc.getContext('2d'); let K = 1, AH = 874, DP = 1;
const size = () => { const f = $('#fit'), w = f.clientWidth, h = f.clientHeight, desk = w >= 600; K = desk ? Math.min(1, h / 850) : Math.min(w / 402, h / 776); AH = SHOT ? 874 : desk ? Math.min(850, h / K) : h / K; app.style.height = AH + 'px'; app.style.transform = `translate(${(w - 402 * K) / 2}px, ${desk ? (h - AH * K) / 2 : 0}px) scale(${K})`; DP = Math.min(3, (devicePixelRatio || 1) * K); dc.width = 402 * DP; dc.height = AH * DP; }; size(); addEventListener('resize', size); [$('#fit'), app].forEach((e) => e.addEventListener('scroll', () => { e.scrollTop = e.scrollLeft = 0; }));
/* a little grain, or a light this wide shows its steps */
{ const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'), d = g.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { const v = 96 + R() * 64; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 58; } g.putImageData(d, 0, 0); $('#gr').style.backgroundImage = `url(${c.toDataURL()})`; $('#gr').style.backgroundSize = '80px'; }
const light = (o) => { for (const k of ['top', 'bot']) root.style.setProperty('--' + k, o[k] ?? 0); };

/* THE COLOUR. One of the app's eight, ember until somebody picks: the light, the ash, the glow round the link and the icon all follow it, live */
const SKN = { ember: ['Ember', '#ff6b35'], gold: ['Gold', '#d3a566'], graphite: ['Graphite', '#b3b7c1'], violet: ['Violet', '#a35aed'], green: ['Green', '#4fd06b'], teal: ['Teal', '#36c5b8'], pink: ['Pink', '#ff7eb6'], chocolate: ['Chocolate', '#985c46', '#b58a7b'] };
let skin = 'ember', AC = [255, 107, 53]; try { const k = localStorage.getItem('clean.skin'); if (SKN[k]) skin = k; } catch (e) {}
const mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k), css = (c, a = 1) => `rgba(${c.map((v) => Math.round(v)).join(',')},${a})`, WHITE = [255, 255, 255];
/* the light, darker and deeper in the same colour as it leaves its middle */
const RL = [.965, .94, .87, .745, .573, .384, .235, .157], RX = [1.06, 1.2, 1.43, 1.63, 1.75, 1.83, 1.85, 1.85], RP = [0, 16, 32, 48, 63, 77, 89, 100], RA = [1, .96, .84, .64, .42, .2, .07, 0];
const beam = (at, f, hex) => beam1(at, f, hex ? [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16)) : AC);
const beam1 = (at, f, AC) => { const m = Math.max(...AC), lu = (AC[0] * .3 + AC[1] * .59 + AC[2] * .11) / 255, top = 255 * Math.pow(m / 255, .7) * (1 - .55 * Math.max(0, lu - .52)); return `radial-gradient(${at}, ${RL.map((l, i) => `${css(AC.map((v) => top * l * f * Math.pow(v / m, RX[i])), (RA[i] * (f < 1 ? .95 : 1)).toFixed(3))} ${RP[i]}%`).join(', ')})`; };

/* WHAT SET-UP COMES IN ON. Ash: small uneven flakes that puff out from behind the icon, tumble, thin and settle. Mostly whitish, some a pale tint of the colour and only a few the colour itself, so it is never one bright colour. A finger parts it */
const rand = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
const DU = (() => { const r = rand(5), N = Array.from({ length: 4096 }, r), v = (x, y) => { const X = Math.floor(x), Y = Math.floor(y), u = x - X, w = y - Y, g = (a, b) => N[((a & 63) << 6) | (b & 63)], s = (t) => t * t * (3 - 2 * t); return (g(X, Y) * (1 - s(u)) + g(X + 1, Y) * s(u)) * (1 - s(w)) + (g(X, Y + 1) * (1 - s(u)) + g(X + 1, Y + 1) * s(u)) * s(w); };
  return Array.from({ length: 2900 }, () => { const a = r() * 6.2832, h = Math.pow(r(), .72) * 178, x = Math.cos(a) * h, y = Math.sin(a) * h, n = v(x / 34 + 20, y / 34 + 20) * .62 + v(x / 13 + 9, y / 13 + 9) * .38; return { a, h, n: Math.pow(clamp((n - .2) * 1.7), 1.35), q: r(), u: r(), i: r() * 16 | 0, k: r(), s: 1.7 + Math.pow(r(), 3) * 6.2 }; }); })();
/* the flakes themselves: sixteen torn shapes in five tones, drawn once for a colour */
const CELL = 26, ATL = document.createElement('canvas'); ATL.width = CELL * 16; ATL.height = CELL * 5;
const flakes = () => { const g = ATL.getContext('2d'), r = rand(11), T = [mix([238, 236, 234], AC, .05), mix(WHITE, AC, .24), mix(WHITE, AC, .52), mix(AC, WHITE, .1), mix([138, 134, 132], AC, .16)]; g.clearRect(0, 0, ATL.width, ATL.height);
  for (let s = 0; s < 16; s++) { const n = 6 + (r() * 4 | 0), th = r() * 6.28, sq = .42 + r() * .5, pt = Array.from({ length: n }, (_, i) => { const a = i / n * 6.283 + (r() - .5) * .7, R = 11 * (.5 + r() * .5), x = Math.cos(a) * R, y = Math.sin(a) * R * sq; return [x * Math.cos(th) - y * Math.sin(th), x * Math.sin(th) + y * Math.cos(th)]; });
    T.forEach((c, k) => { g.save(); g.translate(s * CELL + CELL / 2, k * CELL + CELL / 2); const l = g.createLinearGradient(-9, -9, 9, 9); l.addColorStop(0, css(mix(c, WHITE, .22))); l.addColorStop(.55, css(c)); l.addColorStop(1, css(mix(c, [0, 0, 0], .42))); g.fillStyle = l; g.beginPath(); pt.forEach((q, i) => { const w = pt[(i + 1) % n], mx = (q[0] + w[0]) / 2, my = (q[1] + w[1]) / 2; if (i) g.quadraticCurveTo(q[0], q[1], mx, my); else g.moveTo(mx, my); }); g.closePath(); g.fill(); g.restore(); }); } };
const tone = (q) => q < .42 ? 0 : q < .66 ? 1 : q < .80 ? 2 : q < .89 ? 3 : 4;
/* one flake, turning over as it goes */
const ash = (g, i, k, x, y, s, a, turn) => { const c = Math.cos(turn), w = s * (.3 + .7 * Math.abs(c)); g.globalAlpha = a > 1 ? 1 : a; g.drawImage(ATL, (i & 15) * CELL, k * CELL, CELL, CELL, x - w / 2, y - s / 2, w, s); };
const du = { on: 0, t0: -9, x: 201, y: 354, a: 0, w: 1, f: null, beat: -9 };
const puff = (x, y, w = 1) => { du.on = 1; du.t0 = performance.now() / 1000; du.x = x; du.y = y; du.w = w; du.a = 1; };
function drawDust(T, dt) {
  dx.setTransform(DP, 0, 0, DP, 0, 0); dx.clearRect(0, 0, 402, AH); if (!du.on && du.a < .01) return; du.a += ((du.on ? 1 : 0) - du.a) * Math.min(1, dt * 7);
  const t = SHOT ? (du.at || 1.35) : calm ? 9 : T - du.t0, up = clamp(t / .28), lv = up * (.52 + .48 * Math.exp(-Math.pow(Math.max(0, t - .5) / .95, 1.6))) + .30 * Math.exp(-Math.pow((T - du.beat) / .4, 2)) * (T > du.beat ? 1 : 0), out = 1 + (1 - du.a) * .5;
  for (const p of DU) {
    const k0 = clamp((t - p.u * .42) / 2.1), k = 1 - Math.pow(1 - k0, 3.4), r = (24 * Math.sqrt(p.u) + p.h * k * du.w) * out, a = p.a + (1 - k) * (p.q - .5) * 1.1 + T * .03 * (p.q - .35); let x = du.x + Math.cos(a) * r, y = du.y + Math.sin(a) * r;
    if (du.f) { const ex = x - du.f.x, ey = y - du.f.y, m = Math.hypot(ex, ey); if (m < 52) { const g = (52 - m) * .7 / (m + 1); x += ex * g; y += ey * g; } }
    /* each has its own slow breath upward, seen and gone, so nothing ever jumps back */
    const L = SHOT ? p.u : (T / (5 + p.q * 6) + p.u) % 1, far = clamp(1 - r / (205 * du.w * out)), al = lv * du.a * p.n * Math.pow(far, .8) * (.4 + .6 * p.q) * (.3 + .7 * Math.sin(Math.PI * L)) * 2.1; if (al < .02) continue;
    ash(dx, p.i, tone(p.k), x + Math.sin(T * .5 + p.u * 40) * 3, y - (L - .5) * 22 * k, p.s, al, T * (.5 + p.q * 1.5) + p.u * 20);
  }
  dx.globalAlpha = 1;
}

/* THE INTRO. Ash drifts in from all over and builds the icon from its foot up; Solva comes out from behind it; the two go up to the corner as the light rises; and the words write themselves, each letter shaking a little ash loose. A press goes straight to the end */
const iv = { P: [], M: [], t0: -1, out: -1, fast: 0 };
const spray = (x, y, w, h, n, up = 1) => { for (let i = 0; i < n; i++) iv.M.push({ x: x + R() * w, y: y + R() * h, vx: (R() - .5) * 46, vy: -(8 + R() * 44) * up, t: 0, l: .55 + R() * .9, s: 1.5 + Math.pow(R(), 3) * 3.6, i: R() * 16 | 0, k: R(), u: R() * 9 }); };
async function buildFrom(im, cy) {
  try { await im.decode(); } catch (e) {} const c = document.createElement('canvas'); c.width = c.height = 96; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0, 96, 96); const d = g.getImageData(0, 0, 96, 96).data, r = rand(17), P = [], rad = 22;
  for (let n = 0; n < 9000 && P.length < 3000; n++) { const x = r() * 96, y = r() * 96, ex = Math.max(rad - x, x - 96 + rad, 0), ey = Math.max(rad - y, y - 96 + rad, 0); if (ex * ex + ey * ey > rad * rad) continue; const o = ((y | 0) * 96 + (x | 0)) * 4, hi = Math.max(d[o], d[o + 1], d[o + 2]), lo = Math.min(d[o], d[o + 1], d[o + 2]), white = lo > 170, l = hi / 255; if (!white && r() > .25 + l) continue;
    const a = r() * 6.283, far = 30 + Math.sqrt(r()) * 500; P.push({ x: 153 + x, y: cy + y, sx: 201 + Math.cos(a) * far * .8, sy: cy + 48 + Math.sin(a) * far, d: (1 - y / 96) * .62 + r() * .3, w: (r() - .5) * 150, s: 1.6 + Math.pow(r(), 3) * 2.2, i: r() * 16 | 0, k: white ? 0 : l > .62 ? (r() < .5 ? 3 : 2) : 3, al: white ? .95 : .22 + l * .75, u: r() * 9, ox: x - 48, oy: y - 48 }); }
  return P;
}
function drawIntro(T, dt) {
  if (iv.t0 >= 0 && iv.P.length) { const t = T - iv.t0, o = iv.out < 0 ? 0 : (T - iv.out) / .8; if (o >= 1) iv.P = []; else for (const p of iv.P) { const k0 = clamp((t - .35 - p.d) / 1.05), k = k0 * k0 * (3 - 2 * k0), b = Math.sin(Math.PI * k), dx1 = p.x - p.sx, dy1 = p.y - p.sy, m = Math.hypot(dx1, dy1) + 1, away = (1 - k0) * (T * 9 + p.u * 6), x = p.sx + dx1 * k - dy1 / m * b * p.w * .6 + p.ox * o * .55, y = p.sy + dy1 * k + dx1 / m * b * p.w * .6 - (away % 40) * (1 - k) + p.oy * o * .55 - o * o * 16; ash(dx, p.i, p.k, x, y, p.s * (1 + (1 - k) * (.5 + p.u * .16)), clamp(t / .5) * (p.al * k + .55 * (1 - k)) * (1 - o), k < 1 ? T * (1 + p.u * .2) + p.u : p.u); } }
  if (iv.M.length) { iv.M = iv.M.filter((p) => (p.t += dt) < p.l); for (const p of iv.M) { p.x += p.vx * dt; p.y += p.vy * dt; p.vx *= .985; p.vy = p.vy * .985 - 6 * dt; const q = p.t / p.l; ash(dx, p.i, tone(p.k), p.x, p.y, p.s, Math.sin(Math.PI * Math.min(1, q * 1.25 + .2)) * .85, T * 2 + p.u); } } dx.globalAlpha = 1;
}
$('#gg').innerHTML = 'Guesswork,|gone.'.split('|').map((l) => [...l].map((c) => `<span aria-hidden="true">${c}</span>`).join('')).join('<br>');
async function intro(me, o) {
  const w = $('#wel'), G1 = $$('#gg span'), cy = Math.round(AH / 2 - 92), go = async (ms) => { const n = Math.ceil(ms / 40); for (let i = 0; i < n && !iv.fast && me === run; i++) await wait(ms / n); return me === run; };
  root.style.setProperty('--cy', cy + 'px'); iv.P = []; iv.M = []; iv.out = iv.t0 = -1; iv.fast = 0; w.classList.remove('i1', 'i2', 'i3', 'i4'); G1.forEach((x) => x.classList.remove('w')); light({});
  if (o.now || calm) { w.classList.add('at', 'i1', 'i2', 'i3', 'i4'); G1.forEach((x) => x.classList.add('w')); light({ top: 1.02 }); du.at = 3; puff(316, 96, 2.2); setTimeout(() => w.classList.remove('at'), 60); return; }
  w.classList.add('at'); void w.offsetWidth; w.classList.remove('at'); const P = await buildFrom($('#wel img'), cy); if (me !== run) return; iv.P = P; iv.t0 = performance.now() / 1000;
  const box = (e) => { const a = app.getBoundingClientRect(), q = e.getBoundingClientRect(); return [(q.left - a.left) / K, (q.top - a.top) / K, q.width / K, q.height / K]; };
  for (let i = 0; i < 7; i++) { if (!await go(270)) return; if (i > 1) feel('tick'); }
  w.classList.add('i1'); iv.out = performance.now() / 1000 + .12; feel('lock'); if (!await go(620)) return;
  w.classList.add('i2'); feel('tick'); if (!iv.fast) spray(150, cy + 20, 190, 60, 90, .7); if (!await go(1150)) return;
  w.classList.add('i3'); light({ top: 1.02 }); du.at = 1.2; puff(316, 96, 2.2); if (!iv.fast) spray(60, cy + 6, 280, 84, 130); if (!await go(850)) return;
  for (const s of G1) { if (me !== run) return; s.classList.add('w'); if (!iv.fast) { const q = box(s); spray(q[0], q[1] + q[3] * .3, q[2], q[3] * .5, 11, .8); feel('tick'); } if (!await go(s.textContent === ',' ? 260 : 62)) return; }
  if (!await go(260)) return; w.classList.add('i4'); feel('press');
}
$('#wel').addEventListener('pointerdown', () => { if (!$('#wel').classList.contains('i4')) iv.fast = 1; });
app.addEventListener('pointermove', (e) => { const r = app.getBoundingClientRect(); du.f = { x: (e.clientX - r.x) / K, y: (e.clientY - r.y) / K }; }); ['pointerup', 'pointerleave', 'pointercancel'].forEach((k) => app.addEventListener(k, () => { du.f = null; }));

/* A SOFT GLOW ROUND THE LINK, with a few small flames licking off it, no more than that: a fire was drawn and turned down. Worked out a pixel at a time so it never repeats. With no WebGL it is the glow alone */
let FC = () => {};
const FL = (() => {
  const c = $('#fl'), g = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); if (!g) { FC = () => { c.style.background = `radial-gradient(circle, transparent 20px, ${css(AC, .9)} 21px, ${css(AC, .3)} 25px, transparent 46px)`; }; c.style.opacity = 0; return (T, on) => { c.style.opacity = on; }; }
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); return o; }, p = g.createProgram();
  g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a;gl_Position=vec4(a,0.,1.);}'));
  g.attachShader(p, sh(g.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform float t,on;uniform vec3 C,Lo,Hi,Rg;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
/* noise that joins up with itself every w across, so there is no seam round the ring */
float n(vec2 p,float w){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);float a=mod(i.x,w),b=mod(i.x+1.,w);return mix(mix(h(vec2(a,i.y)),h(vec2(b,i.y)),f.x),mix(h(vec2(a,i.y+1.)),h(vec2(b,i.y+1.)),f.x),f.y);}
float F(vec2 p,float w){return n(p,w)*.55+n(p*2.+vec2(0.,7.3),w*2.)*.29+n(p*4.+vec2(0.,3.1),w*4.)*.16;}
void main(){
  float r=length(v),R=.222,d=r-R,o=max(d,0.),a=atan(v.x,v.y),up=.5+.5*v.y/max(r,.001);
  /* each lick bends upward as it leaves, and dies a few points out */
  float A=(a+o*3.2*sin(a))/6.28318,k=F(vec2(A*22.,o*9.-t*.95),22.),len=mix(.026,.074,pow(up,1.3));
  float f=smoothstep(.34,.80,k)*pow(clamp(1.-o/(len*(.45+1.1*smoothstep(.35,.75,k))),0.,1.),1.25)*smoothstep(-.004,.006,d);
  float ring=exp(-pow(d/.0085,2.)),halo=exp(-o*15.)*step(-.004,d)*(.78+.22*sin(t*1.3));
  vec3 c=C*halo*.42;float al=halo*.34;
  vec3 fl=mix(Lo,Hi,smoothstep(.05,.6,f));float fa=smoothstep(0.,.85,f)*.85;c=mix(c,fl,fa);al=max(al,fa);
  c=mix(c,Rg,ring*.66);al=max(al,ring*.66);
  gl_FragColor=vec4(c,al)*on;}`));
  g.linkProgram(p); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0); const ut = g.getUniformLocation(p, 't'), uo = g.getUniformLocation(p, 'on'); let was = 0;
  FC = () => { const u = (n, c) => g.uniform3f(g.getUniformLocation(p, n), c[0] / 255, c[1] / 255, c[2] / 255), m = Math.max(...AC); u('C', AC); u('Lo', AC.map((v) => 219 * Math.pow(v / m, 1.7) * Math.pow(m / 255, .7))); u('Hi', mix(AC, WHITE, .34)); u('Rg', mix(AC, WHITE, .38)); };
  return (T, on) => { if (!on && !was) return; was = on; g.uniform1f(ut, T % 600); g.uniform1f(uo, on); g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); g.drawArrays(g.TRIANGLES, 0, 3); };
})();
const fire = { t0: -1 };

/* THE COLOURS BEHIND THE MOVES. The app's own eight, on request, laid over one another: yours in the middle, and three that suit it coming in on top as the number climbs. For the plan being made they take turns. It leans with your finger */
const WITH = { ember: ['violet', 'gold', 'pink'], gold: ['ember', 'pink', 'violet'], graphite: ['violet', 'teal', 'pink'], violet: ['teal', 'pink', 'ember'], green: ['teal', 'gold', 'violet'], teal: ['violet', 'green', 'gold'], pink: ['violet', 'gold', 'ember'], chocolate: ['ember', 'gold', 'pink'] };
const deep = (k, f = 1) => [1, 3, 5].map((i) => Math.pow(parseInt(SKN[k][1].slice(i, i + 2), 16) / 255, 1.42) * f);
const au = { on: 0, go: 0, h: 0, th: 0, m: 0, lean: 0 };
const AU = (() => {
  const c = $('#au'), g = c.getContext('webgl', { alpha: true, premultipliedAlpha: true, antialias: false }); c.width = 134; c.height = 291; if (!g) return () => {};
  const sh = (t, s) => { const o = g.createShader(t); g.shaderSource(o, s); g.compileShader(o); if (!g.getShaderParameter(o, g.COMPILE_STATUS)) console.error(g.getShaderInfoLog(o)); return o; }, p = g.createProgram();
  g.attachShader(p, sh(g.VERTEX_SHADER, 'attribute vec2 a;varying vec2 v;void main(){v=a*.5+.5;gl_Position=vec4(a,0.,1.);}'));
  g.attachShader(p, sh(g.FRAGMENT_SHADER, `precision highp float;varying vec2 v;uniform float t,h,m,l,on;uniform vec3 A,B,C,D;
float b(vec2 p,vec2 c,vec2 r){vec2 d=(p-c)/r;return exp(-dot(d,d));}
float s(float a,float z,float x){return smoothstep(a,z,x);}
void main(){
  vec2 p=vec2(v.x,(1.-v.y)*2.174);p+=.04*vec2(sin(p.y*3.+t*.7),cos(p.x*4.-t*.55));p.x+=l*(.10+.10*p.y);vec3 c;
  if(m<.5){vec2 o=vec2(.05*sin(t*.5),.04*cos(t*.43));
    c=A*b(p,vec2(.5,1.04)+o,vec2(.44+.40*h,.42+.42*h))*(.30+.72*h);
    c=mix(c,B*(.5+.5*h),b(p,vec2(.02,1.52)-o,vec2(.44+.14*h,.46))*s(.05,.75,h)*.86);
    c=mix(c,C,b(p,vec2(.96,.80)+o*1.5,vec2(.42+.16*h,.40+.10*h))*s(.28,1.,h)*.84);
    c=mix(c,D,b(p,vec2(.86,1.56)-o*1.4,vec2(.42,.30))*s(.52,1.,h)*.80);
    c*=1.-.30*b(p,vec2(.5,1.14),vec2(.30,.36))*s(.4,1.,h);
    c*=s(.28,.80,p.y);c*=1.-.76*s(1.66,2.1,p.y);}
  else{vec2 o=vec2(.12*sin(t*.4),.05*cos(t*.5));float a=.10+.05*sin(t*.6);vec2 q=mat2(cos(a),-sin(a),sin(a),cos(a))*(p-vec2(.5,2.0));
    c=A*b(p,vec2(.06,2.22)+o,vec2(.74,.64));
    c=mix(c,B,b(p,vec2(1.0,2.16)-o,vec2(.60,.50))*.88);
    c=mix(c,C,b(p,vec2(.52,2.34)+o.yx,vec2(.46,.30))*.72);
    c+=D*exp(-pow(q.x/.44,2.)-pow(q.y/.036,2.))*(.16+.12*sin(t*.9));}
  c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23))+t)*43758.5)-.5)*.012;
  c=clamp(c,0.,1.)*on;gl_FragColor=vec4(c,clamp(max(c.r,max(c.g,c.b)),0.,1.));}`));
  g.linkProgram(p); g.useProgram(p); g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer()); g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW); const a = g.getAttribLocation(p, 'a'); g.enableVertexAttribArray(a); g.vertexAttribPointer(a, 2, g.FLOAT, false, 0, 0); g.viewport(0, 0, 134, 291); const U = (n) => g.getUniformLocation(p, n), u = Object.fromEntries(['t', 'h', 'm', 'l', 'on', 'A', 'B', 'C', 'D'].map((n) => [n, U(n)])); let was = 1;
  return (T, dt) => { const e = SHOT ? 1 : 1 - Math.exp(-dt * 5); au.on += (au.go - au.on) * e; au.h += (au.th - au.h) * e; if (au.on < .004) { if (was) { g.clearColor(0, 0, 0, 0); g.clear(g.COLOR_BUFFER_BIT); was = 0; } return; } was = 1;
    const k = au.h, w = WITH[skin]; let A, B, C, D; if (au.m) { const Q = [w[0], w[2], skin, w[1]].map((x) => deep(x, .92)), at1 = (x) => { x = clamp(x, 0, 3); const i = Math.min(2, x | 0); return mix(Q[i], Q[i + 1], x - i); }; A = at1(k * 3); B = at1(k * 3 + .9 - (k > .7 ? (k - .7) * 6.3 : 0)); C = at1(k * 3 - .8); D = [1, .94, .9]; } else { A = deep(skin); B = deep(w[0]); C = deep(w[1]); D = deep(w[2]); }
    g.uniform1f(u.t, SHOT ? 3 : T % 900); g.uniform1f(u.h, k); g.uniform1f(u.m, au.m); g.uniform1f(u.l, au.lean); g.uniform1f(u.on, au.on); g.uniform3fv(u.A, A); g.uniform3fv(u.B, B); g.uniform3fv(u.C, C); g.uniform3fv(u.D, D); g.drawArrays(g.TRIANGLES, 0, 3); };
})();

/* ONE CONTROL FOR A NUMBER. It stays under the finger and snaps clean: no dial, no arrow and nothing that rocks, on request. A tap for each number, a harder one at an end */
function Roll(o) {
  const r = { p: o.at, v: 0, t: o.at, f: null, w: o.at }, lim = (x) => x < o.min ? o.min - Math.min(.16, (o.min - x) * .2) : x > o.max ? o.max + Math.min(.16, (x - o.max) * .2) : x, q = (ev) => ev.clientX / K, e = o.el; let g0 = 0, p0 = 0, far = 0, hit = 0, H = [];
  r.set = (n) => { r.p = r.t = r.w = n; r.v = 0; o.step(n, 1); }; r.to = (n) => { r.t = clamp(n, o.min, o.max); if (n !== r.t) feel('lock'); };
  e.addEventListener('pointerdown', (ev) => { g0 = q(ev); p0 = r.f = r.p; far = 0; H = [[ev.timeStamp, g0]]; e.setPointerCapture(ev.pointerId); });
  e.addEventListener('pointermove', (ev) => { if (r.f === null) return; const d = q(ev) - g0; far = Math.max(far, Math.abs(d)); r.f = lim(p0 - d / o.px); H.push([ev.timeStamp, q(ev)]); if (H.length > 5) H.shift(); });
  const up = (ev) => { if (r.f === null) return; const a = H[0], b = H[H.length - 1], v = b[0] > a[0] ? -(b[1] - a[1]) / (b[0] - a[0]) * 1000 / o.px : 0; r.f = null; if (far < 7 && ev.type === 'pointerup') { const m = e.getBoundingClientRect(), x = (ev.clientX - m.x) / m.width - .5; r.to(Math.round(r.p) + (x > .18 ? 1 : x < -.18 ? -1 : 0)); return; } r.t = clamp(Math.round(r.p + v * .12), o.min, o.max); }; e.addEventListener('pointerup', up); e.addEventListener('pointercancel', up);
  e.addEventListener('keydown', (ev) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[ev.key]; if (d) { ev.preventDefault(); r.to(Math.round(r.t) + d); } });
  r.tick = (dt) => { const b = r.p; r.p += ((r.f !== null ? r.f : r.t) - r.p) * (1 - Math.exp(-dt * (r.f !== null ? 45 : 15))); if (r.f === null && Math.abs(r.t - r.p) < .002) r.p = r.t; r.v = (r.p - b) / Math.max(dt, .001); const w = clamp(Math.round(r.p), o.min, o.max); if (w !== r.w) { r.w = w; o.step(w); feel('step'); } const over = r.f !== null && (r.p < o.min - .1 || r.p > o.max + .1); if (over && !hit) feel('lock'); hit = over; };
  const B = o.vals.map((x) => { const y = document.createElement('b'); y.className = 'n'; y.textContent = x; e.append(y); return y; }), g = o.lines.getContext('2d'), N = o.vals.length;
  r.draw = () => {
    B.forEach((b, i) => { const d = i + o.min - r.p, m = Math.min(1, Math.abs(d)); if (Math.abs(d) > 1.6) { if (b.style.opacity !== '0') b.style.opacity = 0; return; } b.style.transform = `translateX(${(d * o.gap).toFixed(2)}px) scale(${(1 - .70 * m).toFixed(4)})`; b.style.opacity = ((1 - .70 * m) * clamp((1.6 - Math.abs(d)) / .5)).toFixed(3); });
    g.setTransform(3, 0, 0, 3, 0, 0); g.clearRect(0, 0, 402, 60); g.lineCap = 'round'; g.lineWidth = 3; for (let i = 0; i < N; i++) { const d = i + o.min - r.p, x = 201 + (i - (N - 1) / 2) * o.lg, h = 12 + 16 * Math.exp(-d * d * 2.4), l = clamp(1 - d); g.strokeStyle = `rgba(255,255,255,${(.17 + .79 * l).toFixed(3)})`; g.beginPath(); g.moveTo(x, 30 - h / 2); g.lineTo(x, 30 + h / 2); g.stroke(); }
  };
  return r;
}

/* A WORD IN ASH, with some depth. A finger blows it about and they come back */
function grains(ch, px, W, H, max, deep) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.font = `700 ${px}px Inter`; if ('letterSpacing' in g) g.letterSpacing = -.05 * px + 'px'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(ch, W / 2, H / 2 + px * .365);
  const d = g.getImageData(0, 0, W, H).data, at = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d[(y * W + x) * 4 + 3] > 120, r = rand(7), e = Math.max(1, Math.round(px / 80)), P = [];
  for (let i = 0; i < 900000 && P.length < max; i++) { const x = r() * W | 0, y = r() * H | 0; if (!at(x, y)) continue; const edge = !at(x - e, y) || !at(x + e, y) || !at(x, y - e) || !at(x, y + e); if (!edge && r() > .42) continue; P.push({ x: x - W / 2 + r() - .5, y: y - H / 2 + r() - .5, z: edge ? (r() - .5) * deep : (r() < .5 ? -.5 : .5) * deep, h: (y - H / 2) / (px * .72) + .5, e: edge ? 1 : .62, q: r(), u: r(), i: r() * 16 | 0, k: r(), dx: 0, dy: 0, vx: 0, vy: 0 }); }
  return P;
}
const blow = (p, x, y, f, rad) => { if (f) { const ex = x + p.dx - f.x, ey = y + p.dy - f.y, m = ex * ex + ey * ey, q = rad * rad; if (m < q) { const k = (q - m) / q * 2.6, l = Math.sqrt(m) + 1; p.vx += ex / l * k; p.vy += ey / l * k - .12; } } p.vx = (p.vx - p.dx * .012) * .93; p.vy = (p.vy - p.dy * .012) * .93; p.dx += p.vx; p.dy += p.vy; };
const finger = (c, w) => { const o = { f: null }; c.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons || e.pointerType === 'touch') { const r = c.getBoundingClientRect(), s = w / r.width; o.f = { x: (e.clientX - r.x) * s, y: (e.clientY - r.y) * s }; } }); ['pointerup', 'pointerleave', 'pointercancel'].forEach((k) => c.addEventListener(k, () => { o.f = null; })); return o; };
/* one number, turning */
const num = $('#num'), nx = num.getContext('2d'), nf = finger(num, 402); let P = [], pk0 = '';
function drawNum(T) {
  const S = num.width / 402, a = SHOT ? -.4 : Math.sin(T * .5) * .58, ca = Math.cos(a), sa = Math.sin(a); nx.setTransform(S, 0, 0, S, 0, 0); nx.clearRect(0, 0, 402, 330);
  for (const p of P) { const X = p.x * ca + p.z * sa, Z = -p.x * sa + p.z * ca, k = 620 / (620 - Z); let x = 201 + X * k * .62, y = 178 + p.y * k * .62; blow(p, x, y, nf.f, 46); x += p.dx; y += p.dy; const h = clamp(p.h + (p.q - .5) * .34), l = (.34 + .66 * clamp((Z + 60) / 120)) * p.e, s = (2.4 + Math.pow(p.q, 3) * 3) * k; ash(nx, p.i, tone(p.k), x, y, s, l * 1.25 * (1 - .25 * h), T * (.4 + p.q) + p.u * 20); }
  nx.globalAlpha = 1;
}
/* THE BOTTOM OF HOME. What you have lifted lies about as dust, and the last of the scroll gathers it into the figure. A tap for every notch */
const fc = $('#fA canvas'), gx = fc.getContext('2d'), ff = finger(fc, 402), sA = $('#sA'); let gk0 = '', G = [], F = [], gv = 0, gt = 0, gn = 0;
const field = () => { const r = rand(31); F = Array.from({ length: 2600 }, () => { const d = Math.pow(r(), 1.45); return { x: r() * 402, y: 224 + d * 250, d, q: r(), u: r(), i: r() * 16 | 0, k: r(), dx: 0, dy: 0, vx: 0, vy: 0 }; }); };
function drawSand(T) {
  const S = fc.width / 402, v = gv, e = v * v * (3 - 2 * v); gx.setTransform(S, 0, 0, S, 0, 0); gx.clearRect(0, 0, 402, 470);
  for (const p of F) { blow(p, p.x, p.y, ff.f, 40); const near = Math.exp(-Math.pow((p.x - 201) / 150, 2)) * Math.pow(1 - p.d, 1.4), up = clamp(p.d / .16), a = (.12 + .7 * near * (.3 + .7 * e) + .16 * p.q) * (.45 + .55 * p.q) * up * up * (3 - 2 * up), s = 1.8 + p.d * 2 + Math.pow(p.u, 6) * 5; ash(gx, p.i, tone(p.k), p.x + p.dx + Math.sin(T * .4 + p.u * 40) * 2, p.y + p.dy, s, a * 1.5, T * (.3 + p.q * .8) + p.u * 20); }
  for (const p of G) { const k = clamp(e * 1.55 - p.u * .55), m = k * k * (3 - 2 * k), x = 201 + p.x + (1 - m) * Math.sin(p.q * 40) * 90, gy = 250 + Math.pow(p.u, 1.6) * 170, y = gy + (134 + p.y - gy) * m; blow(p, x, y, ff.f, 34); const h = clamp(p.h * .95 + (p.q - .5) * .4); ash(gx, p.i, tone(p.k), x + p.dx, y + p.dy, 1.6 + Math.pow(p.q, 3) * 1.7, (.75 + .35 * p.q) * p.e * (.42 + .58 * m) * (1 - .25 * h), T * (.4 + p.q) + p.u * 20); }
  gx.globalAlpha = 1;
}
const gather = () => { const f = $('#fA').getBoundingClientRect(), a = app.getBoundingClientRect(), v = clamp((Math.min(a.bottom, innerHeight) - f.top - 210 * K) / (f.height - 210 * K)); gt = v; $('#fade').style.opacity = 1 - v * .8; const n = Math.round(v * 24); if (n !== gn) { gn = n; feel('tick'); } };
sA.addEventListener('scroll', () => { const y = sA.scrollTop; $('#ltT').style.translate = '0 ' + -y + 'px'; $('#cap').classList.toggle('on', y > 60); gather(); }, { passive: true });

/* everything that carries the colour, in one go */
function wear(k, keep) { skin = k; const h = SKN[k][1]; AC = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16)); root.style.setProperty('--acc', SKN[k][2] || h); $('#ltT').style.background = beam('64% 58% at 74% 0%', 1) + ', ' + beam('96% 88% at 30% -6%', .817); $('#ltB').style.background = beam('84% 68% at 60% 102%', 1) + ', ' + beam('112% 100% at 36% 104%', .817); flakes(); FC(); $$('img[src^=icon]:not([data-own])').forEach((i) => { i.src = k === 'ember' ? 'icon.webp' : `icon-${k}.webp`; }); $$('[data-skin]').forEach((b) => b.setAttribute('aria-pressed', b.dataset.skin === k)); if (keep) try { localStorage.setItem('clean.skin', k); } catch (e) {} }

/* what the screens say */
const D = [['Mon', 'Push', 'Chest, shoulders, triceps', 24], ['Tue', 'Pull', 'Back, rear delts, biceps', 25], ['Wed', 'Strength & Conditioning', 'Quads, calves, abs', 21], ['Thu', 'Push', 'Chest, shoulders, triceps', 24], ['Fri', 'Pull', 'Back, rear delts, biceps', 25], ['Sat', 'Strength & Conditioning', 'Hamstrings, glutes, abs', 21], ['Sun', 'Rest', '', 0]], L7 = 'MTWTFSS';
const esc = (s) => s.replace(/&/g, '&amp;'), CH = '<svg class="i" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>', TK = '<svg class="i" viewBox="0 0 24 24" aria-label="Done"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
const strip = (el, d) => { el.innerHTML = [...L7].map((c, i) => `<i class="${i < d ? 'd' : i === 6 ? 'r' : ''} ${i === 2 ? 't' : ''}">${c}</i>`).join(''); };
const ask = (el, L) => { el.innerHTML = L.map((o, i) => `<button class="op" aria-pressed="false" style="--i:${i + 1}"><span><b>${o[0]}</b><small>${o[1]}</small></span><svg viewBox="0 0 26 26"><circle cx="13" cy="13" r="13" fill="#f5f5f6"/><path d="M8 13.500l3.500 3.500L18 9.800" fill="none" stroke="#000" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`).join(''); };
const OPS = { beg: [['Build it for me', 'Six quick questions'], ['Say it in a sentence', 'Push pull legs, 6 days a week'], ['I have a split already', 'Paste it or add it by hand']], yrs: [['Under 2 years', 'Still learning the big lifts'], ['2 to 3 years', 'You know your numbers'], ['More than 3 years', 'Progress comes slower now']], whr: [['A gym', 'Racks, machines and cables'], ['At home', 'Dumbbells and a bench'], ['Anywhere', 'Just your own weight']] };
Object.keys(OPS).forEach((k) => ask($(`#${k} .ops`), OPS[k]));
const PICK = { gro: ['Chest', 'Back', 'Shoulders', 'Arms', 'Legs', 'Glutes', 'Abs', 'All of it'], eas: ['Shoulders', 'Lower back', 'Knees', 'Elbows', 'Wrists', 'Nothing'] }, SAID = { gro: [], eas: [] };
const picks = (k) => { $(`#${k} .ch`).innerHTML = PICK[k].map((x) => `<button aria-pressed="${SAID[k].includes(x)}">${x}</button>`).join(''); $(`#${k} .go`).disabled = !SAID[k].length; };
Object.keys(PICK).forEach((k) => { picks(k); $(`#${k} .ch`).addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const x = b.textContent, last = PICK[k][PICK[k].length - 1]; let s = SAID[k]; if (s.includes(x)) s = s.filter((y) => y !== x); else if (x === last) s = [x]; else { s = s.filter((y) => y !== last); if (k === 'gro' && s.length > 2) s = s.slice(1); s = [...s, x]; } SAID[k] = s; $$(`#${k} .ch button`).forEach((y) => y.setAttribute('aria-pressed', s.includes(y.textContent))); $(`#${k} .go`).disabled = !s.length; }); });
/* the week it makes from them */
const WK = [[], ['Full body'], ['Full body', 'Full body'], ['Push', 'Pull', 'Strength & Conditioning'], ['Upper', 'Lower', 'Upper', 'Lower'], ['Push', 'Pull', 'Strength & Conditioning', 'Upper', 'Lower'], ['Push', 'Pull', 'Strength & Conditioning', 'Push', 'Pull', 'Strength & Conditioning'], ['Push', 'Pull', 'Strength & Conditioning', 'Push', 'Pull', 'Strength & Conditioning', 'Full body']], SETS = { 'Push': 24, 'Pull': 25, 'Strength & Conditioning': 21, 'Upper': 24, 'Lower': 22, 'Full body': 20 }, and = (L) => L.length < 2 ? L.join('') : L.slice(0, -1).join(', ') + ' and ' + L[L.length - 1], NUM = ['', 'one day', 'two days', 'three days', 'four days', 'five days', 'six days', 'seven days'];
const week = () => ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'].map((d, i) => { const k = ON[want].indexOf(i), n = k < 0 ? 'Rest' : WK[want][k]; return [d, n, '', k < 0 ? 0 : SETS[n]]; });
const sentence = () => { const t = week().reduce((a, d) => a + d[3], 0), g = SAID.gro.filter((x) => x !== 'All of it').map((x) => x.toLowerCase()), e = SAID.eas.filter((x) => x !== 'Nothing').map((x) => x.toLowerCase()); return `${t} sets over ${NUM[want]}.` + (g.length ? ` More for your ${and(g)}.` : '') + (e.length ? ` Easy on your ${and(e)}.` : ''); };
let done = false;
/* what each muscle has had this week, before today and after it, against its target */
const MUS = [['Chest', 10, 0, 16], ['Back', 11, 0, 16], ['Shoulders', 9, 0, 16], ['Quads', 0, 9, 16], ['Hamstrings', 0, 5, 14], ['Calves', 0, 4, 15], ['Triceps', 6, 0, 10], ['Biceps', 6, 0, 10], ['Glutes', 0, 0, 6], ['Rear delts', 4, 0, 6], ['Abs', 3, 3, 11]]; let all = false;
const muscles = (fresh) => { $('#ms').innerHTML = MUS.slice(0, all ? 11 : 6).map((m, i) => { const v = m[1] + (done ? m[2] : 0); return `<div class="ms${fresh && i > 5 ? ' new' : ''}" style="--i:${i - 6}"><span>${m[0]}</span><i><b style="width:${v / m[3] * 100}%"></b></i><span class="n">${v} / ${m[3]}</span></div>`; }).join(''); $('#mb').setAttribute('aria-expanded', all); $('#mb span').textContent = all ? 'Show fewer' : 'All eleven muscles'; };
$('#up').innerHTML = (() => { const v = [112.5, 115, 117.5, 117.5, 122.5, 125, 127.5, 130], X = (i) => 4 + i * 50, Y = (k) => 112 - (k - 112.5) * 4.3, l = v.slice(0, 7).map((k, i) => X(i) + ' ' + Y(k)).join('L'); return `<path d="M${l}" fill="none" stroke="var(--acc)" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M${X(6)} ${Y(127.5)}L${X(7) - 8} ${Y(130) + 1.7}" stroke="var(--acc)" stroke-width="3" stroke-dasharray=".1 7" stroke-linecap="round"/><circle cx="${X(7)}" cy="${Y(130)}" r="6" fill="#000" stroke="var(--acc)" stroke-width="2.500"/><g font-size="13" font-family="Inter"><text x="0" y="${Y(112.5) - 14}" fill="#a1a1a8">112.5</text><text x="362" y="${Y(130) - 16}" text-anchor="end" fill="#f7f7f8" font-weight="600">130 today</text></g>`; })();
const TAB = [['homeA', 'Home', '<path d="M5 20V12M10 20V6M15 20v-9M20 20V9"/>'], ['week', 'Calendar', '<rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 3v4M16 3v4"/>'], ['act', 'Quick actions', '<rect x="4" y="4" width="6.700" height="6.700" rx="2"/><rect x="13.300" y="4" width="6.700" height="6.700" rx="2"/><rect x="4" y="13.300" width="6.700" height="6.700" rx="2"/><rect x="13.300" y="13.300" width="6.700" height="6.700" rx="2"/>'], ['fr', 'Friends', '<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 20c.8-3.400 3.400-5.400 6.500-5.400s5.700 2 6.500 5.400M15.500 5.200a3.500 3.500 0 0 1 0 6.600M18 14.900c1.800.8 3 2.500 3.500 5.100"/>'], ['you', 'Settings', '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c1-4 4-6 7.500-6s6.500 2 7.500 6"/>']];
$('#tab').innerHTML = TAB.map((t, i) => `<button aria-label="${t[1]}" data-go="${t[0]}"><svg class="i" viewBox="0 0 24 24">${t[2]}</svg></button>`).join('');

/* before the workout, and after it */
function home() {
  $('#hc').textContent = (done ? 3 : 2) + ' of 6'; $('#ht').innerHTML = done ? 'Done.<br>Now rest.' : 'Strength &amp;<br>Conditioning';
  $('#hm').innerHTML = done ? '<div class="st n"><p><b>52</b>minutes</p><p><b>21</b>sets</p><p><b>11,240</b>kilos</p></div>' : '7 exercises, about 55 min'; const s = $('#hs'); s.textContent = done ? 'See your workout' : 'Start workout'; s.classList.toggle('dk', done);
  strip($('#hw7'), done ? 3 : 2); $('#mt').innerHTML = `Weekly set targets<span class="n">${done ? 70 : 49} of 140</span>`; muscles();
}

/* the screens, and where the light stands on each */
const S = { wel: { p: 0 }, beg: { p: 8 }, yrs: { p: 18 }, whr: { p: 30 }, gro: { p: 42 }, eas: { p: 54 }, hea: { p: 64 }, min: { p: 76 }, days: { p: 88 }, say: { p: 60 }, mk: {}, plan: { p: 100 }, homeA: { l: { top: .84 }, tab: 1 }, week: { tab: 1 }, month: { l: { bot: .34 }, tab: 1 }, pal: { l: { top: .92 } }, bdg: { l: { top: .5 } }, apr: { l: { top: .95 } }, act: { l: { top: .62 }, tab: 1 }, fr: { tab: 1 }, you: { l: { top: .74 }, tab: 1 }, log: { l: { bot: .12 } }, cnt: { l: { bot: .1 } } };
const FLOW = ['wel', 'beg', 'yrs', 'whr', 'gro', 'eas', 'hea', 'min', 'days', 'mk', 'plan', 'homeA']; let at = '', run = 0, want = 6;
/* which days it falls on, spread so a rest sits between them for as long as it can */
const ON = [[], [0], [0, 3], [0, 2, 4], [0, 1, 3, 4], [0, 1, 2, 4, 5], [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5, 6]], SPL = ['', 'First step', 'Finding rhythm', 'Locked in', 'On a mission', 'No excuses', 'All in', 'Unstoppable'];
function days(n) { want = n; $('#dn').setAttribute('aria-valuenow', n); $('#dl').innerHTML = (n === 1 ? 'day a week' : 'days a week') + `<b>${SPL[n]}</b>`; $('#sl em').textContent = 'Slide to set ' + n + (n === 1 ? ' day' : ' days'); au.th = (n - 1) / 6; }
const dial = Roll({ el: $('#dn'), lines: $('#dk'), vals: [1, 2, 3, 4, 5, 6, 7], at: 6, min: 1, max: 7, px: 96, gap: 128, lg: 24, step: days });
let len = 60; const mins = (v) => { len = v * 5; const e = Math.max(2, Math.round(len / 8.6)); $('#mn').setAttribute('aria-valuenow', len); $('#ml').innerHTML = `minutes<b>About ${e} exercises</b>`; au.th = (v - 4) / 20; };
const wheel = Roll({ el: $('#mn'), lines: $('#mk'), vals: Array.from({ length: 21 }, (_, i) => 20 + i * 5), at: 12, min: 4, max: 24, px: 44, gap: 140, lg: 13, step: mins });
/* the plan being made: what it is doing, and the light going from cool to hot as it comes together */
const MAKE = () => [['Reading', by ? 'your sentence' : 'your answers'], ['Choosing', 'your exercises'], ['Balancing', week().reduce((a, d) => a + d[3], 0) + ' sets'], ['Laying out', NUM[want]]]; let by = 0;
async function making(me, o) {
  const v = $('#mv'), q = $('#ms2'), put = (i) => { const M = MAKE()[i]; v.textContent = M[0]; q.textContent = M[1]; [v, q].forEach((e) => { e.classList.remove('sw', 'aw'); void e.offsetWidth; if (!SHOT) e.classList.add('sw'); }); }; au.m = 1; au.go = 1;
  if (o.i !== undefined) { au.th = o.i / 3; put(o.i); du.at = 1; puff(201, AH - 40, 1.7); return; } au.h = au.th = 0; v.textContent = q.textContent = ''; await wait(260);
  for (let i = 0; i < 4; i++) { if (me !== run) return; put(i); au.th = i / 3; puff(201, AH + 10, 1.7); feel('step'); for (let k = 0; k < 7; k++) { await wait(118 - i * 12); if (me !== run) return; feel(k > 4 - i ? 'tick' : 'soft'); } [v, q].forEach((e) => e.classList.add('aw')); await wait(210); }
  if (me !== run) return; feel('thud'); open('plan');
}
let dyed = 0; const DUST = ['wel', 'hea', 'mk', 'bdg', 'apr'], UNDER = { month: 'week', pal: 'fr', bdg: 'you', apr: 'you' };
function weekly() { const left = done ? '3' : '4'; if (pk0 !== left) { pk0 = left; P = grains(left, 250, 260, 240, 5400, 54); } $('#wl').textContent = 'to go this week'; $('#wn').textContent = done ? 'Push is tomorrow.' : 'Strength & Conditioning is today.'; $('#wr').innerHTML = D.map((d, i) => `<div class="dy ${d[3] ? '' : 'off'}"><em>${d[0]}</em><div><b>${esc(d[1])}</b></div><span class="n">${i < (done ? 3 : 2) ? TK : d[3] ? d[3] + ' sets' : ''}</span></div>`).join(''); drawNum(0); }
async function open(n, o = {}) {
  if (n === 'week' && calM === 'month' && !o.kept && !o.week) n = 'month';
  if (!S[n]) return; const me = ++run, s = S[n]; at = n; app.dataset.at = n;
  $$('section').forEach((x) => { x.classList.toggle('on', x.id === n); x.inert = x.id !== n; }); light(s.l || {}); $('#ltT').classList.toggle('slow', n === 'wel'); $('#ltT').classList.toggle('rt', n === 'wel' || n === 'yrs'); if (!DUST.includes(n)) du.on = 0; $('#ltT').style.translate = '';
  const f = FLOW.indexOf(n); $('#hd').hidden = !S[n].p; $('#hd').style.setProperty('--p', (s.p || 0) + '%'); $('#tab').classList.toggle('on', !!s.tab); $('#fade').hidden = !s.tab; $('#fade').style.opacity = 1; $('#cap').classList.toggle('on', n === 'homeA' && (o.y || 0) > 60); $$('#tab button').forEach((b) => { if (b.dataset.go === n || UNDER[n] === b.dataset.go) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }); $$('#nav button').forEach((b) => { if (b.dataset.k === n + (n === 'homeA' && done ? '-done' : '')) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  if (!SHOT) try { history.replaceState(null, '', '#' + n); } catch (e) {}
  $('#hd').classList.toggle('q0', n === 'hea');
  if (n === 'wel') { done = false; du.on = 0; intro(me, o); }
  if (OPS[n]) $$('#' + n + ' .op').forEach((x, i) => x.setAttribute('aria-pressed', !!o.pick && i === 1));
  if (n === 'hea') { const h = $('#hp'); h.className = ''; $('#hea').classList.toggle('now', !!o.now); du.at = 1.3; fire.t0 = -1; if (o.now) { puff(201, 427, 1.12); h.className = 's1 s2 s3'; fire.t0 = 0; return; } await wait(200); if (me !== run) return; puff(201, 427, 1.12); await wait(240); if (me !== run) return; h.classList.add('s1'); feel('tick'); await wait(760); if (me !== run) return; h.classList.add('s2'); feel('tick'); await wait(620); if (me !== run) return; h.classList.add('s3'); feel('lock'); await wait(170); if (me !== run) return; fire.t0 = performance.now() / 1000; du.beat = fire.t0 + .1; }
  if (n === 'days') { dial.set(o.want || want); sl(0); } if (n === 'min') wheel.set(o.min ? o.min / 5 : Math.round(wheel.t)); if (n === 'days' || n === 'min') { au.m = 0; au.go = 1; au.lean = 0; if (SHOT) au.h = au.th; } else if (n !== 'mk') au.go = 0; if (n === 'gro' || n === 'eas') { if (o.said) SAID[n] = o.said; picks(n); }
  if (n === 'mk') making(me, o);
  if (n === 'say') { const T = 'Push pull legs, 6 days a week, full growth', y = $('#sy'), c = $$('#fc span'); c.forEach((x) => x.classList.remove('on')); if (o.now) { y.textContent = T; c.forEach((x) => x.classList.add('on')); return; } y.textContent = ''; await wait(560); for (let i = 1; i <= T.length; i++) { if (me !== run) return; y.textContent = T.slice(0, i); if (T[i - 1] === ' ') feel('tick'); if (i === 14) c[1].classList.add('on'); if (i === 29) c[0].classList.add('on'); await wait(34 + R() * 30); } c[2].classList.add('on'); }
  if (n === 'plan') { $('#pq').textContent = sentence(); $('#pr').innerHTML = week().map((d) => `<div class="dy ${d[3] ? '' : 'off'} ${o.now ? '' : 'wait'}"><em>${d[0]}</em><div><b>${esc(d[1])}</b></div><span class="n">${d[3] ? d[3] + ' sets' : ''}</span></div>`).join(''); if (!o.now) { await wait(420); for (const d of $$('#pr .dy')) { if (me !== run) return; d.classList.remove('wait'); feel('tick'); await wait(120); } } }
  if (n === 'homeA') { home(); if (done) light({ top: 1.22 }); const kg = done ? '240,840' : '229,600'; if (gk0 !== kg) { gk0 = kg; G = grains(kg, 64, 402, 100, 5200, 5); fc.setAttribute('aria-label', kg + ' kilograms lifted in December'); if (!F.length) field(); } sA.scrollTop = o.y || 0; gather(); if (SHOT) { gv = gt; drawSand(0); } $('#ltT').style.translate = '0 ' + -sA.scrollTop + 'px'; }
  if (n === 'week' && !o.kept) weekly(); if (n === 'month' && !o.kept) month(done ? 30 : 29); if (n === 'week' || n === 'month') calM = n;
  if (n === 'fr') ring(o.now || SHOT); if (n === 'pal') { if (o.who !== undefined) who = o.who; pal(); } else if (dyed) { dyed = 0; wear(skin); } if (n === 'pal') dyed = 1;
  if (n === 'bdg') medal(o.b || bw); if (n === 'apr') { look.set(SK.indexOf(skin) + 1); $('#an').textContent = SKN[skin][0]; du.at = .8; puff(201, SHOT ? 339 : 302, 1.15); }
  if (n === 'log') begin(o); else clearInterval(tick);
  if (n === 'cnt') { const c = $('#cnt'), b = $('#cb'); c.classList.remove('gg'); b.textContent = ''; const step = (k) => { light({ bot: { 3: .42, 2: .64, 1: .86, 0: 1.5 }[k] }); b.classList.remove('p'); void b.offsetWidth; b.textContent = k || 'Go'; if (!SHOT) b.classList.add('p'); c.classList.toggle('gg', !k); feel(k ? 'c' + k : 'go'); };
    if (o.now) return step(o.k || 0); await wait(380); for (const k of [3, 2, 1]) { if (me !== run) return; step(k); await wait(880); } if (me !== run) return; step(0); await wait(1000); if (me !== run) return; open('log'); }
}
let tt = 0; const say = (t) => { const o = $('#toast'); o.textContent = t; o.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => o.classList.remove('on'), 1700); };

/* THE MONTH. A dot in the colour is a day you trained; press one and its workout is under it */
const REST = [6, 13, 20, 27, 10, 17, 25], KG = { 'Push': ['10,480', 24], 'Pull': ['9,860', 25], 'Strength & Conditioning': ['11,240', 21] }, DN = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
let MD = [];
function month(sel) {
  const now = done ? 30 : 29, dow = (d) => d % 7, tr = (d) => d <= now && !REST.includes(d); $('#mk0').textContent = done ? '23 workouts, 240,840 kilos' : '22 workouts, 229,600 kilos';
  $('#mg').innerHTML = [...L7].map((c) => `<em>${c}</em>`).join('') + '<span></span>' + Array.from({ length: 31 }, (_, i) => i + 1).map((d) => `<button class="n ${tr(d) ? 'd' : d > 30 ? 'f' : d === 30 ? 't' : 'r'}" data-d="${d}" aria-pressed="${d === sel}" aria-label="${d} December${tr(d) ? ', trained' : ''}">${d}</button>`).join('');
  const w = D[dow(sel)][1], k = KG[w]; $('#mr').innerHTML = `<div class="rw"><div><small>${DN[dow(sel)]} ${sel} Dec</small><b>${tr(sel) || (sel > now && k) ? esc(w) : 'Rest'}</b></div><div>${tr(sel) ? `<b class="n">${k[0]} kg</b><small>${k[1]} sets</small>` : `<small>${sel > now ? 'To come' : 'Day off'}</small>`}</div></div><div class="rw"><b>Weeks in a row</b><b class="n">24</b></div><div class="rw"><b>Freezes ready</b><b class="n">2</b></div>`;
  /* a ring of ash a day, thicker for a heavier one */
  const g = $('#mg'), c = $('#mc'), W = g.offsetWidth + 16, h = g.offsetHeight + 8; if (c.width !== W * 3) { c.width = W * 3; c.height = h * 3; c.style.width = W + 'px'; c.style.height = h + 'px'; } const r = rand(23); MD = [];
  $$('#mg button.d').forEach((b) => { const d = +b.dataset.d, kg = parseFloat(KG[D[dow(d)][1]][0].replace(',', '')), n = Math.round((kg - 6900) / 24) + (d === sel ? 90 : 0), x = b.offsetLeft + b.offsetWidth / 2 + 8, y = b.offsetTop + b.offsetHeight / 2; for (let i = 0; i < n; i++) { const a = r() * 6.283, R = 20 + (r() + r() + r() - 1.5) * 3.4; MD.push({ x, y, a, R, v: (.05 + r() * .12) * (d % 2 ? 1 : -1), s: 1.7 + Math.pow(r(), 3) * 3, i: r() * 16 | 0, k: r(), u: r() * 9, al: (.5 + .5 * r()) * (d === sel ? 1.2 : .9) }); } });
}
let mt = 0; function drawMonth(T) { const c = $('#mc'), g = c.getContext('2d'); g.setTransform(3, 0, 0, 3, 0, 0); g.clearRect(0, 0, c.width, c.height); for (const p of MD) { const a = p.a + T * p.v; ash(g, p.i, tone(p.k), p.x + Math.cos(a) * p.R, p.y + Math.sin(a) * p.R, p.s, p.al, T * .5 + p.u); } g.globalAlpha = 1; }
$('#mg').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { month(+b.dataset.d); drawMonth(performance.now() / 1000); } });

/* ONE PLACE TURNS TO ASH AND SETTLES AS THE OTHER. Every letter, tick and ring on the screen is read off as points, and the ash flies from where one was to where the next will be. Which one you left it on is kept */
let calM = 'week'; try { if (localStorage.getItem('clean.cal') === 'month') calM = 'month'; } catch (e) {}
const tv = { P: [], t0: -1, k: 0 };
function ink(sec, n) {
  const c = document.createElement('canvas'), A = app.getBoundingClientRect(); c.width = 402; c.height = AH; const g = c.getContext('2d', { willReadFrequently: true }); g.fillStyle = g.strokeStyle = '#fff'; g.textBaseline = 'middle';
  const at2 = (r) => [(r.left - A.left) / K, (r.top - A.top) / K, r.width / K, r.height / K]; sec.querySelectorAll('canvas').forEach((x) => { const [l, t, w, h] = at2(x.getBoundingClientRect()); if (w) g.drawImage(x, l, t, w, h); });
  const W = document.createTreeWalker(sec, NodeFilter.SHOW_TEXT), R2 = document.createRange(); while (W.nextNode()) { const x = W.currentNode, s = x.data.trim(); if (!s) continue; R2.selectNodeContents(x); const [l, t, , h] = at2(R2.getBoundingClientRect()), y = getComputedStyle(x.parentElement); g.font = `${y.fontWeight} ${y.fontSize} Inter`; if ('letterSpacing' in g) g.letterSpacing = y.letterSpacing === 'normal' ? '0px' : y.letterSpacing; g.fillText(s, l, t + h / 2); }
  sec.querySelectorAll('.dy > span svg').forEach((x) => { const [l, t, w, h] = at2(x.getBoundingClientRect()); g.beginPath(); g.arc(l + w / 2, t + h / 2, 4, 0, 7); g.fill(); });
  const d = g.getImageData(0, 0, 402, AH).data, S = []; for (let y = 0; y < AH - 70; y++) for (let x = 0; x < 402; x++) if (d[(y * 402 + x) * 4 + 3] > 90) S.push([x, y]); const r = rand(41), out = []; if (!S.length) return out; for (let i = 0; i < n; i++) out.push(S[r() * S.length | 0]); return out.sort((a, b) => (a[1] / 26 | 0) - (b[1] / 26 | 0) || a[0] - b[0]);
}
async function turn(to, o = {}) {
  const a = $('#' + at); if (to === 'month') month(done ? 30 : 29); else weekly(); if (to === 'month') drawMonth(0); const N = 2600, A = ink(a, N), B = ink($('#' + to), N), r = rand(9);
  tv.P = A.map((p, i) => ({ a: p, b: B[i] || p, d: r() * .26, w: (r() - .5) * 120, u: r() * 6.28, s: 1.4 + Math.pow(r(), 3) * 2.8, i: r() * 16 | 0, k: r() })); tv.t0 = performance.now() / 1000; app.classList.add('turning'); calM = to; try { localStorage.setItem('clean.cal', to); } catch (e) {} open(to, { kept: 1 });
  if (o.hold !== undefined) { tv.hold = o.hold; return; } tv.hold = undefined; for (let i = 0; i < 7; i++) { feel(i < 2 ? 'step' : i > 5 ? 'lock' : 'tick'); await wait(105); } await wait(250); app.classList.remove('turning');
}
function drawTurn(T) { if (tv.t0 < 0) return; const t = tv.hold !== undefined ? tv.hold : T - tv.t0; if (t > 1.02) { tv.t0 = -1; tv.P = []; return; } for (const p of tv.P) { const k0 = clamp((t - .02 - p.d) / .62), k = k0 * k0 * (3 - 2 * k0), b = Math.sin(Math.PI * k), al = clamp(t / .08) * clamp((1.02 - t) / .3); ash(dx, p.i, tone(p.k), p.a[0] + (p.b[0] - p.a[0]) * k + Math.cos(p.u) * b * p.w, p.a[1] + (p.b[1] - p.a[1]) * k + Math.sin(p.u) * b * p.w * .8 - b * 26, p.s * (1 + b * .7), al * .92, T * 2 + p.u); } dx.globalAlpha = 1; }
$('#mo').addEventListener('click', () => turn('month')); $('#mo2').addEventListener('click', () => turn('week'));

/* QUICK ACTIONS, the app's own eight */
$('#aw').innerHTML = [...L7].map((c, i) => `<i class="${i < 6 ? 'd' : 'r'}">${c}</i>`).join('');
$('#q2').innerHTML = [['Create', '<path d="M11 4l1.700 4.800L17.500 10.500l-4.800 1.700L11 17l-1.700-4.800L4.500 10.500l4.800-1.700zM18.500 15.500v5M16 18h5"/>'], ['Manage', '<rect x="5" y="4" width="14" height="16" rx="3"/><path d="M9 9h6M9 12.500h6M9 16h3.500"/>'], ['Day workout', '<rect x="5" y="5" width="14" height="15.500" rx="3"/><path d="M9 3.500h6v3H9zM9 11.500h6M9 15.500h4"/>'], ['Plans', '<rect x="4" y="7.500" width="12" height="13" rx="2.500"/><path d="M8.500 4H17a3 3 0 0 1 3 3v9.500M7.500 12h5M7.500 15.500h5"/>'], ['Log a class', '<circle cx="14" cy="5" r="2"/><path d="M8 10.500l4-2 4 2.500M12 8.500V14l-3.500 6M12 14l4 6"/>'], ['Library', '<path d="M5 5v14M9.500 5v14M14 5.500l5 13"/>'], ['Progress', '<path d="M4 17l5.500-5.500 3.500 3.500L20 8M15.500 8H20v4.500"/>'], ['History', '<circle cx="12" cy="12" r="8"/><path d="M12 7.500V12l3 2"/>']].map((x) => `<button data-say="${x[0]}, as it is today"><svg class="i" viewBox="0 0 24 24">${x[1]}</svg>${x[0]}</button>`).join('');

/* FRIENDS keep the ring and their own colours: the one place in the app with colours that are really different */
const FRD = [['Maya', '#ff4f9e', 4, 4, 1], ['Jordan', '#a978ff', 4, 4, 0], ['Christopher', '#56b4f5', 3, 4, 1], ['Alex', '#f0983c', 3, 4, 0], ['Riley', '#3fdc84', 2, 3, 0]], WD = [[0, 1, 2, 4], [0, 1, 2, 3], [0, 1, 2], [0, 1, 2], [0, 2]];
$('#rg').innerHTML = FRD.map((f, i) => { const r = 94 - i * 12.500, c = 2 * Math.PI * r; return `<circle r="${r}" stroke="${f[1]}" opacity=".13"/><circle class="a" r="${r}" stroke="${f[1]}" transform="rotate(-90)" stroke-dasharray="${c}" stroke-dashoffset="${c}" data-o="${c * (1 - Math.min(.999, f[2] / f[3]))}" data-c="${c}"/>`; }).join('');
const ring = (now) => { $$('#rg .a').forEach((a, i) => { a.style.transition = 'none'; a.style.strokeDashoffset = now ? a.dataset.o : a.dataset.c; if (!now) { void a.getBoundingClientRect(); a.style.transition = ''; a.style.transitionDelay = i * 90 + 200 + 'ms'; a.style.strokeDashoffset = a.dataset.o; } }); };
/* what each is called; the pictures are the app's own medals */
const BD = [['v1m', '1M moved', 'A million kilos, all time.', 1], ['sq6', '180 kg squat', 'Squat 180 kilos for a rep.', 1], ['dawn', 'First Light', 'Seven days in a row, each started before 5:30 am.', 1], ['atlas', 'Atlas', 'A barbell lift of 225 kilos.', 1], ['fb4', '140 kg bench', 'Bench 140 kilos for a rep.', 1], ['wo365', '365 Club', '365 workouts.', 0], ['sq5', '200 kg squat', 'Squat 200 kilos for a rep.', 0], ['st52', 'Unbroken', 'Your weekly goal, 52 weeks running.', 0], ['fb7', '200 kg bench', 'Bench 200 kilos for a rep.', 0], ['sets20k', 'Set Deity', '20,000 sets, all time.', 0], ['sq8', '240 kg squat', 'Squat 240 kilos for a rep.', 0], ['rp100k', 'Hundred Thousand Reps', '100,000 reps, all time.', 0], ['stormc', 'Stormcaller', 'Two million moved, all time.', 0], ['drakefire', 'Drakefire', '750 workouts.', 0], ['v5m', '5M moved', 'Five million, all time.', 0], ['sq11', '300 kg squat', 'Squat 300 kilos for a rep.', 0], ['rp500k', 'Half a Million Reps', '500,000 reps, all time.', 0], ['leviathan', 'Leviathan', 'Twenty-five million moved.', 0]];
const pic = (k) => `<img src="m/${k}.webp" alt="" width="360" height="360" draggable="false">`, nm = (k) => BD.find((b) => b[0] === k)[1], wears = (L) => L.map((k) => `<span>${pic(k)}${nm(k)}</span>`).join('');
const PAL = [['st52', 'sq6', 'rp100k'], ['drakefire', 'sq8', 'wo365'], ['fb7', 'atlas', 'v1m'], ['leviathan', 'sq5', 'st52'], ['dawn', 'fb4', 'sets20k']], P30 = [['21', '268', '96.4k'], ['19', '247', '121.5k'], ['26', '341', '188.2k'], ['25', '315', '210.9k'], ['10', '118', '41.7k']]; let who = 0;
$('#pp').innerHTML = FRD.map((f, i) => `<button class="pr" style="--c:${f[1]}" data-pal="${i}" aria-label="${f[0]}"><i></i><span><b>${f[0]}</b><small${f[4] ? ' class="nw"' : ''}>${f[4] ? 'Training now' : f[2] >= f[3] ? 'Goal closed' : f[3] - f[2] + ' to go'}</small></span><em>${PAL[i].map(pic).join('')}</em></button>`).join('');
$('#pp').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { who = +b.dataset.pal; open('pal'); } });
function pal() { const f = FRD[who]; $('#pal').style.setProperty('--fc', f[1]); $('#pn').textContent = f[0]; $('#ps').textContent = f[4] ? 'Training now' : f[2] + ' of ' + f[3] + ' this week'; $('#ps').classList.toggle('nw', !!f[4]); $('#pb').innerHTML = wears(PAL[who]); $('#p3').innerHTML = ['workouts', 'sets', 'kilos in 30 days'].map((x, i) => `<p><b>${P30[who][i]}</b>${x}</p>`).join(''); $('#pw').innerHTML = [...L7].map((c, i) => `<i class="${WD[who].includes(i) ? 'd' : ''}">${c}</i>`).join(''); $('#pf').hidden = !f[4]; $('#pg').textContent = 'Train with ' + f[0]; $('#ltT').style.background = beam('64% 58% at 74% 0%', 1, f[1]) + ', ' + beam('96% 88% at 30% -6%', .817, f[1]); }
$('#pg').addEventListener('click', () => say('You and ' + FRD[who][0] + ', set for set'));
/* the medals: the one you press comes to the front in a breath of ash */
let bw = 0; const medal = (i) => { bw = i; const b = BD[i]; $('#bi').src = `m/${b[0]}.webp`; $('#bi').style.filter = b[3] ? '' : 'grayscale(1) brightness(.5)'; $('#bn').textContent = b[1]; $('#bt').textContent = b[2]; const h = $('.bh'); h.classList.remove('go2'); void h.offsetWidth; h.classList.add('go2'); $$('#bg button').forEach((x, k) => x.setAttribute('aria-pressed', k === i)); du.at = .9; puff(201, SHOT ? 226 : 190, 1.05); };
$('#bg').innerHTML = BD.map((b, i) => `<button class="${b[3] ? '' : 'no'}" aria-label="${b[1]}${b[3] ? '' : ', not won yet'}">${pic(b[0])}</button>`).join(''); $('#bg').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { medal($$('#bg button').indexOf(b)); $('#bdg .sc').scrollTo({ top: 0, behavior: 'smooth' }); } });

/* YOU */
$('#ic').innerHTML = [['Targets', '<circle cx="12" cy="12" r="8"/><circle cx="12" cy="12" r="4"/><circle cx="12" cy="12" r=".6"/>'], ['Medals', '<path d="M8 4h8v5a4 4 0 0 1-8 0zM8 5.500H5c0 3 1.200 4.500 3.200 4.800M16 5.500h3c0 3-1.200 4.500-3.200 4.800M12 13v4M8.500 20h7"/>'], ['Appearance', '<path d="M12 4a8 8 0 1 0 0 16c1.500 0 1.800-1 1.400-2-.6-1.600.3-2.800 2-2.800H17a3 3 0 0 0 3-3C20 7.500 16.500 4 12 4z"/><path d="M8 11.500v.01M10.500 8v.01M14.500 8v.01"/>'], ['Apple Health', '<path d="M12 20C6 15.500 4 12.500 4 9.500A4.200 4.200 0 0 1 12 7.500 4.200 4.200 0 0 1 20 9.500c0 3-2 6-8 10.500z"/>'], ['Units', '<path d="M4 9h16v7H4zM8 9v3M12 9v4M16 9v3"/>'], ['Backup', '<path d="M7.500 18.500a4 4 0 0 1-.5-8 5.500 5.500 0 0 1 10.600 1A3.500 3.500 0 0 1 17 18.500M12 20v-7M9.500 15.500L12 13l2.500 2.500"/>'], ['Solva Food', '<path d="M12 3c.6 3.200 5.500 5.300 5.500 10.500a5.500 5.500 0 0 1-11 0c0-2 .9-3.400 2-4.500.2 1.700 1 2.600 2 3C10 9 10.400 5.600 12 3z"/>'], ['Rest timer', '<circle cx="12" cy="13.500" r="7"/><path d="M12 9.500v4l2.500 1.500M9.500 3.500h5"/>'], ['Tutorials', '<circle cx="12" cy="12" r="8"/><path d="M10.500 9l4.500 3-4.500 3z"/>']].map((x) => `<button ${x[0] === 'Appearance' ? 'data-go="apr"' : x[0] === 'Medals' ? 'data-go="bdg"' : `data-say="${x[0]}, as it is today"`}><span><svg class="i" viewBox="0 0 24 24">${x[1]}</svg></span>${x[0]}</button>`).join('');
/* APPEARANCE. Your icon in the middle and the others beside it; move along and the whole app changes under it */
const SK = ['teal', 'green', 'gold', 'ember', 'pink', 'violet', 'graphite', 'chocolate']; $('#ai').innerHTML = SK.map((k) => `<img data-own src="${k === 'ember' ? 'icon.webp' : `icon-${k}.webp`}" alt="" draggable="false">`).join(''); $('#ad').innerHTML = SK.map((k) => `<button data-skin="${k}" aria-pressed="false" aria-label="${SKN[k][0]}" style="--c:${SKN[k][1]}"><i></i></button>`).join('');
const AI = $$('#ai img'), look = Roll({ el: $('#ai'), lines: document.createElement('canvas'), vals: [], at: 1, min: 1, max: 8, px: 118, gap: 0, lg: 0, step: (n, q) => { const k = SK[n - 1]; if (k !== skin) wear(k, 1); $('#an').textContent = SKN[k][0]; $('#ai').setAttribute('aria-valuenow', n); if (!q) { du.at = .8; puff(201, SHOT ? 339 : 302, 1.15); } } });
look.draw = () => AI.forEach((b, i) => { const d = i + 1 - look.p, m = Math.min(1, Math.abs(d)), o = clamp((2.3 - Math.abs(d)) / .7); b.style.transform = `translateX(${(Math.sign(d) * (m * 128 + Math.max(0, Math.abs(d) - 1) * 84)).toFixed(2)}px) scale(${(1 - .48 * m).toFixed(4)})`; b.style.opacity = ((1 - .55 * m) * o).toFixed(3); });
$('#ad').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) look.t = SK.indexOf(b.dataset.skin) + 1; }); $('#am').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) $$('#am button').forEach((x) => { if (x === b) x.setAttribute('aria-current', 'true'); else x.removeAttribute('aria-current'); }); });
let gl = 6; const goal = () => { $('#gk').innerHTML = [1, 2, 3, 4, 5, 6, 7].map((n) => `<button class="n" aria-pressed="${n === gl}">${n}</button>`).join(''); }; goal(); $('#gk').addEventListener('click', (e) => { const b = e.target.closest('button'); if (b) { gl = +b.textContent; goal(); } });
$('#mb').addEventListener('click', () => { all = !all; muscles(1); });

/* LOGGING A SET. Tick it and the light comes up from the foot and goes down with your rest, as it did for the countdown */
const EX = [['Hack squat', '130', 6, '127.5 × 6', 'Last week was 127.5 kg'], ['Leg press', '240', 8, '235 × 8', 'Last week was 235 kg'], ['Leg extensions', '75', 10, '75 × 9', 'One more rep than last week'], ['Romanian deadlift', '110', 8, '107.5 × 8', 'Last week was 107.5 kg'], ['Seated leg curls', '55', 10, '55 × 9', 'One more rep than last week'], ['Hack calf raises', '90', 12, '85 × 12', 'Last week was 85 kg'], ['Cable crunches', '45', 12, '45 × 11', 'One more rep than last week']];
const TKB = '<svg class="i" viewBox="0 0 24 24"><path d="M5.500 12.500l4 4L18.500 8"/></svg>', mmss = (s) => (s / 60 | 0) + ':' + String(s % 60).padStart(2, '0'); let ex = 0, st = 0, tick = 0, up0 = 0, rest = 0, RST = 120;
const draw = (say1) => { const e = EX[ex]; $('#lx').innerHTML = `<h1>${e[0]}</h1><div class="hm">${e[4]}</div><div class="sr hh2"><span>Set</span><span>Last week</span><span>kg</span><span>Reps</span><span></span></div>` + [0, 1, 2].map((i) => `<div class="sr n ${i < st ? 'ok' : i === st ? 'on' : ''}"><span>${i + 1}</span><span>${e[3]}</span><b>${e[1]}</b><b>${e[2]}</b><button aria-label="Set ${i + 1} done" aria-pressed="${i < st}" data-set="${i}"><i>${TKB}</i></button></div>`).join(''); $('#xl').innerHTML = EX.slice(ex + 1).map((x) => `<div class="ex">${x[0]}<span class="n">${x[1]} × ${x[2]}</span></div>`).join(''); };
const resting = () => { const r = $('#rs'); r.classList.toggle('off', !rest); $('#rl').textContent = rest ? 'Rest' : 'Rest starts when you tick a set'; $('#rt').textContent = mmss(rest); light({ bot: rest ? .2 + .62 * rest / RST : .12 }); };
function begin(o) { clearInterval(tick); ex = 0; st = o.set || 0; rest = o.rest || 0; up0 = o.up || 0; $('#lc').textContent = mmss(up0); $('#sL').scrollTop = 0; draw(); resting(); if (SHOT) return; tick = setInterval(() => { up0++; $('#lc').textContent = mmss(up0); if (rest) { rest--; if (rest < 4) feel(rest ? 'step' : 'lock'); resting(); } }, 1000); }
$('#lx').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const i = +b.dataset.set; if (i > st) return; if (i < st) { st = i; rest = 0; } else { st++; rest = RST; feel('lock'); } $$('#lx .sr:not(.hh2)').forEach((r, k) => { r.classList.toggle('ok', k < st); r.classList.toggle('on', k === st); $('button', r).setAttribute('aria-pressed', k < st); }); resting(); if (st === 3) { const me = run; setTimeout(() => { if (me !== run) return; if (ex < EX.length - 1) { ex++; st = 0; $('#lx').animate([{ opacity: 1, filter: 'blur(0)' }, { opacity: 0, filter: 'blur(9px)' }], { duration: 220 }).onfinish = () => { draw(); $('#lx').animate([{ opacity: 0, filter: 'blur(9px)', transform: 'translateY(9px)' }, { opacity: 1, filter: 'blur(0)', transform: 'none' }], { duration: 480, easing: 'cubic-bezier(.22,.8,.24,1)' }); }; } else say('That was the last one'); }, 620); } });
$('#rk').addEventListener('click', () => { rest = 0; resting(); }); $('#lf').addEventListener('click', () => { done = true; open('homeA'); });

/* every press answers */
app.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.disabled) return; feel('press'); if (b.dataset.say) say(b.dataset.say); if (b.dataset.go) open(b.dataset.go); });
$$('.op').forEach((b) => b.addEventListener('click', () => { const s = b.closest('section').id, i = $$('#' + s + ' .op').indexOf(b); $$('#' + s + ' .op').forEach((x) => x.setAttribute('aria-pressed', x === b)); setTimeout(() => { if (at !== s) return; if (s === 'beg') { by = i === 1 ? 1 : 0; if (i === 2) return say('Paste it or add it by hand, as it is today'); if (i === 1) { want = 6; SAID.gro = []; SAID.eas = []; } open(i ? 'say' : 'yrs'); } else open(FLOW[FLOW.indexOf(s) + 1]); }, 400); }));
$('#hs').addEventListener('click', () => { if (done) say('Opens the summary, as it is today'); else open('cnt'); }); $('#ck').addEventListener('click', () => open('log'));
$('#hd .bk').addEventListener('click', () => open(at === 'say' ? 'beg' : at === 'plan' ? (by ? 'say' : 'days') : FLOW[FLOW.indexOf(at) - 1], { now: 1 })); $('#hd .sk').addEventListener('click', () => { done = false; open('homeA'); });
const sl = (v) => { const w = $('#sl').clientWidth - 56; $('#sl button').style.transform = `translateX(${v * w}px)`; $('#sl .f').style.width = 46 + v * w + 'px'; $('#sl em').style.opacity = 1 - v * 1.7; };
{ const b = $('#sl button'); let x0 = null, v = 0, n = 0; const lock = () => { sl(1); feel('thud'); v = 0; au.lean = 0; $('#sl').classList.add('th'); setTimeout(() => $('#sl').classList.remove('th'), 160); setTimeout(() => { if (at === 'days') open('mk'); }, 380); }; b.addEventListener('pointerdown', (e) => { x0 = e.clientX; b.setPointerCapture(e.pointerId); }); b.addEventListener('pointermove', (e) => { if (x0 === null) return; v = clamp((e.clientX - x0) / K / ($('#sl').clientWidth - 56)); sl(v); const m = Math.floor(v * 14); if (m !== n) { n = m; feel(v > .7 ? 'step' : v > .35 ? 'tick' : 'soft'); } au.lean = -v * .5; }); const end = () => { if (x0 === null) return; x0 = null; if (v > .84) lock(); else { au.lean = 0; $('#sl').animate ? $('#sl button').animate([{ transform: `translateX(${v * ($('#sl').clientWidth - 56)}px)` }, { transform: 'translateX(-3px)', offset: .7 }, { transform: 'translateX(0)' }], { duration: 340, easing: 'cubic-bezier(.4,0,.3,1)' }).onfinish = () => feel('step') : 0; sl(0); v = 0; } }; b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end); b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); lock(); } }); }

const NAV = [['wel', 'First open'], ['beg', 'How to start'], ['yrs', 'One question'], ['gro', 'What to grow'], ['hea', 'Apple Health'], ['min', 'How long'], ['days', 'How often'], ['say', 'Say how you train'], ['mk', 'It being made'], ['plan', 'The week'], ['homeA', 'Home'], ['homeA-done', 'Home, after'], ['cnt', 'Three, two, one'], ['log', 'Logging a set'], ['week', 'Calendar, week'], ['month', 'Calendar, month'], ['act', 'Quick actions'], ['fr', 'Friends'], ['pal', 'A friend'], ['you', 'Settings'], ['bdg', 'Badges'], ['apr', 'Appearance']];
$('#nav').innerHTML = NAV.map((x) => `<button data-k="${x[0]}">${x[1]}</button>`).join(''); $('#nav').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; done = k === 'homeA-done' || (done && k !== 'homeA' && k !== 'log' && k !== 'cnt'); open(k.replace('-done', '')); });

const T0 = performance.now(); let last = T0;
function frame(t) {
  const dt = Math.min(.05, (t - last) / 1000), T = (t - T0) / 1000; last = t;
  if (!SHOT) { if (at === 'week') drawNum(T); if (at === 'homeA' && (gt > 0 || gv > .001)) { gv += (gt - gv) * Math.min(1, dt * 7); drawSand(T); }
  }
  AU(t / 1000, dt); if (at === 'days' || at === 'min') { const r = at === 'days' ? dial : wheel; if (!SHOT) r.tick(dt); if (!$('#sl button').matches(':active')) au.lean += (clamp(r.v * .05, -.6, .6) - au.lean) * Math.min(1, dt * 8); r.draw(); }
  drawDust(t / 1000, dt); if (at === 'wel') drawIntro(t / 1000, dt); drawTurn(t / 1000); if (at === 'month' && ++mt % 2) drawMonth(t / 1000); if (at === 'apr') { if (!SHOT) look.tick(dt); look.draw(); }
  { const s = t / 1000 - fire.t0, on = at !== 'hea' || fire.t0 < 0 ? 0 : SHOT ? 1 : clamp(s / .45); FL(SHOT ? 7.3 : calm ? 7.3 : t / 1000, on * (2 - on)); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
wear(skin); window.__wear = wear; window.__turn = turn;
window.__open = (n, o) => { if (o && 'done' in o) done = o.done; return open(n, o); };
Promise.all([document.fonts.load('700 100px Inter'), document.fonts.ready]).then(() => { const h = location.hash.slice(1); if (!SHOT) { open(S[h] ? h : 'wel'); } root.dataset.ready = 1; });
}
