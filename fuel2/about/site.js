/* SOLVA FOOD'S SITE. An ordinary page that scrolls. ONE LIGHT belongs to the whole of it: it stands behind the part being read and goes
   to the next as you scroll (the light, the ashes and the bar are Solva's own, solva/site.js). Every part is something of the app's to
   press, and what is pressed in one is still so in the next: a meal logged from the list is in the ring. A loop always fades out and in */
(function () {
'use strict';
const $ = (q, e = document) => e.querySelector(q), $$ = (q, e = document) => [...e.querySelectorAll(q)], root = document.documentElement;
const clamp = (v, a = 0, b = 1) => v < a ? a : v > b ? b : v, mix = (a, b, k) => a + (b - a) * k, ez = (k) => 1 - Math.pow(1 - clamp(k), 3), calm = matchMedia('(prefers-reduced-motion: reduce)').matches, N = (v) => Math.round(v).toLocaleString('en-AU');
const el = (h) => { const t = document.createElement('template'); t.innerHTML = h.trim(); return t.content.firstChild; }, svg = (k) => FOOD.ic[k].replace(' class="fu-ic"', ' aria-hidden="true"');
let W = innerWidth, H = innerHeight, Y = scrollY, now = 0, flare = 0, fl = 0; const TICK = {};
const swap = (e, f) => { clearTimeout(e._t); e.classList.add('sw'); e._t = setTimeout(() => { f(); e.classList.remove('sw'); }, calm ? 0 : 190); };
/* a number that runs to its next, and never jumps */
const count = (o, to, ms, draw) => { const a = o.v === undefined ? to : o.v, t0 = performance.now(); cancelAnimationFrame(o.f); const go = (t) => { const k = calm || !ms ? 1 : clamp((t - t0) / ms), e = 1 - Math.pow(1 - k, 3); o.v = mix(a, to, e); draw(o.v, k); if (k < 1) o.f = requestAnimationFrame(go); }; go(t0); };

/* where the app is: empty until it is on the App Store, and then this one line turns every "coming soon" into the way to it */
const STORE = '';
if (STORE) { const g = $('#get'), s = $('#stores'); g.href = STORE; g.hidden = false; s.innerHTML = '<a class="appst" target="_blank" rel="noopener">' + $('svg', g).outerHTML + '<span><small>Download on the</small>App Store</span></a>'; s.firstChild.href = STORE; }

/* ── the light, and the ashes in it ── */
const lc = $('#light'), gl = lc.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); let U = null;
if (gl) { const sh = (t, s) => { const o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o); return o; }, p = gl.createProgram();
  gl.attachShader(p, sh(gl.VERTEX_SHADER, 'attribute vec2 a;void main(){gl_Position=vec4(a,0.,1.);}'));
  gl.attachShader(p, sh(gl.FRAGMENT_SHADER, `precision highp float;uniform vec2 R;uniform vec2 L;uniform vec2 M;uniform vec4 S;uniform float t;
float h(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
void main(){vec2 p=vec2(gl_FragCoord.x,R.y-gl_FragCoord.y);float u=min(R.x,R.y*.9);vec2 q=(p-L)/(u*S.x);
 float w=n(q*1.7+vec2(t*.05,-t*.09))*.6+n(q*3.6+vec2(-t*.07,-t*.16)+4.)*.4;q*=.82+.36*w;q.y*=1.12;float d=dot(q,q);
 float g=exp(-d*7.5)*.40+exp(-d*2.4)*.085;float k=g*S.y*(.62+.76*w);
 vec3 c=vec3(1.,.225,.05)*k+vec3(1.,.40,.15)*k*k*.9;
 vec2 m=(p-M)/(u*.42);c+=vec3(1.,.25,.07)*exp(-dot(m,m)*3.6)*S.w*.5;
 c*=S.z;c=c/(1.+c*.55);c+=(h(p+fract(t)*61.)-.5)/210.;gl_FragColor=vec4(c,1.);}`));
  gl.linkProgram(p); gl.useProgram(p); gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW); const at = gl.getAttribLocation(p, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0); U = {}; for (const k of 'RLMSt') U[k] = gl.getUniformLocation(p, k); }
const LK = .75, sp = $('#spark'), sx = sp.getContext('2d'), L = { x: W * .5, y: H * .6, s: 1, i: 0 }, Mo = { x: -999, y: -999, a: 0, to: 0 }, B = []; let CW = 0, CH = 0, wind = 0;
const dot = (() => { const c = document.createElement('canvas'); c.width = c.height = 32; const x = c.getContext('2d'), g = x.createRadialGradient(16, 16, 0, 16, 16, 16); g.addColorStop(0, 'rgba(255,226,200,1)'); g.addColorStop(.22, 'rgba(255,140,80,.85)'); g.addColorStop(1, 'rgba(255,90,40,0)'); x.fillStyle = g; x.fillRect(0, 0, 32, 32); return c; })();
const ember = (x, y, p) => { if (B.length < 110) B.push({ x, y, z: !p && Math.random() < .07, vx: (Math.random() - .5) * (p ? 230 : 26), vy: p ? -Math.random() * 250 - 20 : -22 - Math.random() * 38, l: 0, T: p ? .7 + Math.random() * .9 : 3 + Math.random() * 4, r: p ? 1.2 + Math.random() * 2.2 : .7 + Math.random() * 1.4, w: Math.random() * 7 }); };
const burst = (x, y, n = 16, f = 1) => { flare = Math.max(flare, f); if (!calm) for (let i = 0; i < n; i++) ember(x, y, 1); }, from = (e, n, f) => { const r = e.getBoundingClientRect(); burst(r.x + r.width / 2, r.y + r.height / 2, n, f); };
addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse') { Mo.x = e.clientX; Mo.y = e.clientY; Mo.to = .2; } }, { passive: true }); root.addEventListener('mouseleave', () => { Mo.to = 0; });
const on = (e) => { Mo.x = e.touches[0].clientX; Mo.y = e.touches[0].clientY; Mo.to = .16; }; addEventListener('touchstart', on, { passive: true }); addEventListener('touchmove', on, { passive: true }); ['touchend', 'touchcancel'].forEach((k) => addEventListener(k, () => { Mo.to = 0; }, { passive: true }));

/* ── the parts, and how far each has come in ── */
const SEC = $$('main>section').map((e) => ({ e, l: e.dataset.l.split(',').map(Number), fig: $('.fig,.sign', e), top: 0, h: 1 }));
$$('main .tx').forEach((e, i) => { if (i) [...e.children].forEach((c) => c.classList.add('up')); }); $$('.felt').forEach((e) => e.classList.add('up')); const UP = $$('.up').map((e) => ({ e, y: 0, p: -1 }));
const abs = (e) => { let y = 0; while (e) { y += e.offsetTop; e = e.offsetParent; } return y; }, SIZE = [];
const measure = () => { L.ty = undefined; W = root.clientWidth; H = innerHeight; for (const s of SEC) { s.top = abs(s.e); s.h = s.e.offsetHeight; s.ft = abs(s.fig); s.fh = s.fig.offsetHeight; s.ay = s.ft + s.fh * s.l[1]; let x = 0; for (let e = s.fig; e; e = e.offsetParent) x += e.offsetLeft; s.ax = W >= 900 ? x + s.fig.offsetWidth * s.l[0] : W * s.l[0]; } for (const u of UP) u.y = abs(u.e);
  const d = Math.min(devicePixelRatio || 1, 2), w = lc.clientWidth, h = lc.clientHeight; if (CW !== w || CH !== h) { CW = w; CH = h; if (gl) { lc.width = Math.round(w * LK); lc.height = Math.round(h * LK); gl.viewport(0, 0, lc.width, lc.height); } sp.width = w * d; sp.height = h * d; sx.setTransform(d, 0, 0, d, 0, 0); } SIZE.forEach((f) => f()); };
const inn = (s, a = .95, b = .5) => calm ? 1 : clamp((H * a - (s.ft - Y)) / (H * b));

/* ── what was said, as the app reads it: its own answers over its own foods ── */
const SAID = [
  { m: 'breakfast', q: 'Two eggs on toast and a flat white', r: [['Egg', '100 g', 13, 1, 10, 139], ['Wholemeal bread', '38 g', 4, 15, 1, 86], ['Flat white, full cream milk', '250 g', 6, 9, 6, 114]] },
  { m: 'lunch', q: '220 grams of chicken, rice and an avocado', r: [['Chicken breast, grilled', '220 g', 68, 0, 8, 344], ['White rice, cooked', '200 g', 5, 56, 1, 251], ['Avocado', '60 g', 1, 5, 9, 107]] },
  { m: 'snacks', q: 'A banana and a protein shake', r: [['Banana', '120 g', 1, 28, 0, 119], ['Whey protein powder', '30 g', 23, 2, 2, 118]] }
];

/* ── 1 the ball of sand: it hears a meal a word at a time, moves with the voice, and lets the words go back into the sand ── */
let at = 0, heard = 0, LIST = () => {};
(() => {
  const ball = $('#ball'), said = $('#said'); let g = null, vis = false, run = 0, T = [];
  try { g = FOOD.ball(ball, said); } catch (e) { g = null; } if (!g) root.classList.add('no3');
  const gr = document.createElement('canvas'); gr.className = 'grain'; ball.append(gr); said._g = gr; const gx = gr.getContext('2d'); let Q = [], qf = 0;
  const later = (f, ms) => { T.push(setTimeout(f, ms)); }, stop = () => { T.forEach(clearTimeout); T = []; };
  /* a word gathers out of the sand where it will stand, and goes back up into it when it is done with */
  const pour = (n, out) => { if (calm) return; const w = n.offsetWidth, h = n.offsetHeight, S = ball.offsetWidth, d = Math.min(2, devicePixelRatio || 1), ox = said.offsetLeft + n.offsetLeft, oy = said.offsetTop + n.offsetTop, fs = parseFloat(getComputedStyle(said).fontSize); if (!w) return; if (gr.width !== Math.round(S * 1.4 * d)) gr.width = gr.height = Math.round(S * 1.4 * d);
    const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = w * 2; c.height = h * 2; x.font = '400 ' + fs * 2 + 'px Inter, sans-serif'; x.fillText(n.textContent, 0, h + fs * .7); const D = x.getImageData(0, 0, c.width, c.height).data, P = []; for (let j = 0; j < c.height; j++) for (let i = 0; i < c.width; i++) if (D[(j * c.width + i) * 4 + 3] > 110) P.push(i / 2, j / 2); if (!P.length) return;
    const G = [], M = Math.min(190, 50 + n.textContent.length * 20); for (let i = 0; i < M; i++) { const k = (Math.random() * (P.length / 2) | 0) * 2, a = (out ? -1 : 1) * Math.PI / 2 + (Math.random() - .5) * 2.5, q = S * .5 * (.78 + Math.random() * .16), f = [S / 2 + Math.cos(a) * q, S / 2 + Math.sin(a) * q], t = [ox + P[k], oy + P[k + 1]]; G.push([...(out ? t : f), ...(out ? f : t), Math.random(), Math.random()]); }
    Q.push({ t: performance.now(), G, out }); if (!qf) qf = requestAnimationFrame(sand); };
  const sand = (ms) => { qf = 0; const S = ball.offsetWidth, d = gr.width / (S * 1.4), o = S * .2; gx.setTransform(d, 0, 0, d, o * d, o * d); gx.clearRect(-o, -o, S * 1.4, S * 1.4); Q = Q.filter((q) => ms - q.t < 1150);
    for (const q of Q) { const s = (ms - q.t) / 1000; for (const k of q.G) { const u = clamp((s - k[4] * .16) / (q.out ? .85 : .5)), e = 1 - Math.pow(1 - u, q.out ? 2.2 : 3), b = Math.sin(Math.PI * u) * 18 * (k[5] - .5), a = q.out ? clamp((1 - u) / .55) : Math.min(1, u * 5) * (1 - clamp((s - .5) / .32)); if (a < .02) continue; gx.globalAlpha = a * (.45 + .55 * k[5]); gx.fillStyle = !q.out && e < .62 && k[5] > .35 ? '#ff8a5c' : '#e2dad5'; gx.fillRect(mix(k[0], k[2], q.out ? e * e : e) + b - .5, mix(k[1], k[3], e) - .5, 1.1, 1.1); } } gx.globalAlpha = 1; if (Q.length) qf = requestAnimationFrame(sand); };
  const say = (i) => { stop(); const me = ++run, w = SAID[i].q.split(' '), old = $$('i', said); old.forEach((n) => { if (n.classList.contains('in')) { n.classList.add('go'); pour(n, 1); } });
    later(() => { if (me !== run) return; said.textContent = ''; const L2 = w.map((x, j) => { if (j) said.append(' '); const n = document.createElement('i'); n.textContent = x; box.append(n, ' '); return n; }); let t = 0; L2.forEach((n) => { later(() => { n.classList.add('in'); pour(n); if (g) { g.level(.5 + Math.random() * .5); g.word(); } }, t); t += 170 + n.textContent.length * 26; });
      later(() => { if (g) g.quiet(); heard = i; LIST(i); }, t + 200); if (!calm) later(() => { at = (i + 1) % SAID.length; say(at); }, t + 3600); }, old.length ? 620 : 0); let box = document.createElement('span'); later(() => said.append(box), old.length ? 621 : 1); };
  const next = () => { from(ball, 10, .5); if (g) g.word(); at = (at + 1) % SAID.length; say(at); };
  ball.onclick = next; ball.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); next(); } };
  /* off the screen it neither moves nor talks */
  new IntersectionObserver((E) => { const v = E[0].isIntersecting; if (v === vis) return; vis = v; FOOD.run(v); if (v) say(at); else { stop(); run++; if (g) g.quiet(); } }, { rootMargin: '60px' }).observe(ball);
})();

/* ── 3 the ring, which the list above it fills ── */
const DAY = { k: 1483, p: 132, c: 145, f: 41 }, GOAL = { k: 2118, p: 165, c: 225, f: 62 }, EXTRA = new Map(), RING = {}; let AIM = 0;
const FOODS = [['Banana', 119, 1, 28, 0], ['Greek yoghurt', 175, 17, 8, 9], ['Flat white', 114, 6, 9, 6], ['Burrito', 437, 30, 33, 20]];
const eaten = () => { const t = { ...DAY }; EXTRA.forEach((x) => { t.k += x[0]; t.p += x[1]; t.c += x[2]; t.f += x[3]; }); return t; };
const ringNow = (ms = 750) => { const t = eaten(), over = t.k > GOAL.k, n = $('#rN'), cv = $('#ring'); $('#rL').textContent = over ? 'kcal eaten' : 'kcal left'; count(RING.n = RING.n || {}, over ? t.k : GOAL.k - t.k, ms, (v) => { n.textContent = N(v); }); AIM = Math.min(1, t.k / GOAL.k); count(RING.r = RING.r || {}, AIM * (RING.in ? 1 : 0), ms, (v) => FOOD.ring(cv, v));
  $('#macs').innerHTML = [['p', 'Protein'], ['c', 'Carbs'], ['f', 'Fat']].map(([k, l]) => `<div><b>${Math.round(t[k])}</b> <small>/ ${GOAL[k]} g</small><span>${l}</span></div>`).join(''); };
FOODS.forEach((f, i) => { const b = el(`<button type="button" aria-pressed="false">${f[0]} <em>${f[1]}</em></button>`); b.onclick = () => { const o = b.getAttribute('aria-pressed') !== 'true'; b.setAttribute('aria-pressed', o); if (o) { EXTRA.set(i, f.slice(1)); from(b, 7, .5); } else EXTRA.delete(i); ringNow(); }; $('#foods').append(b); });
SIZE.push(() => { if (RING.r) FOOD.ring($('#ring'), RING.r.v || 0); }); ringNow(0);
TICK.left = (dt, s) => { if (!RING.in && inn(s) > .55) { RING.in = 1; ringNow(1300); } };

/* ── 2 the list: untick what is wrong, and one tap logs it ── */
(() => { const box = $('#lst'); let cur = -1, off = new Set();
  const draw = (i) => { cur = i; off = new Set(); const d = SAID[i]; box.innerHTML = `<h3>Add to ${d.m}</h3><p class="q">${d.q}</p><div role="group" aria-label="Foods found"></div><button type="button" class="white num"></button>`; const g = $('div', box), go = $('.white', box);
    const say = () => { const r = d.r.filter((_, j) => !off.has(j)), k = r.reduce((a, x) => a + x[5], 0); go.disabled = !r.length; go.textContent = r.length ? `Log ${r.length} food${r.length > 1 ? 's' : ''} · ${N(k)} kcal` : 'Nothing ticked'; };
    d.r.forEach((x, j) => { const b = el(`<button type="button" class="row num" role="checkbox" aria-checked="true"><span style="min-width:0"><b>${x[0]}</b><small>${x[1]} &nbsp;P ${x[2]} &nbsp;C ${x[3]} &nbsp;F ${x[4]}</small></span><em>${x[5]}</em><span class="tk">${svg('check')}</span></button>`); b.onclick = () => { if (go.dataset.done) return; const o = off.has(j); if (o) off.delete(j); else off.add(j); b.setAttribute('aria-checked', o); if (o) from($('.tk', b), 6, .4); say(); }; g.append(b); });
    go.onclick = () => { if (go.dataset.done) return; go.dataset.done = 1; const t = [0, 0, 0, 0]; d.r.forEach((x, j) => { if (!off.has(j)) { t[0] += x[5]; t[1] += x[2]; t[2] += x[3]; t[3] += x[4]; } }); EXTRA.set('s' + i, t); from(go, 26, 1); go.textContent = 'Logged to ' + d.m; ringNow(); setTimeout(() => { if (cur === i && $('.white', box) === go) swap(box, () => draw((i + 1) % SAID.length)); }, 2600); };
    say(); };
  draw(0);
  /* the last thing the ball heard is the list you find under it, unless you are already looking at one */
  const S = SEC.find((s) => s.e.id === 'check'); LIST = (i) => { if (i === cur) return; if (S.ft - Y > H * .82) draw(i); };
})();

/* ── 4 a barcode in lines of light: a beam goes over it and the food is there ── */
(() => { const cv = $('#code'), cx = cv.getContext('2d'), gr = $('#gr'), F = [['Greek yoghurt, natural', 170, 10, 4.5, 5], ['Rolled oats, dry', 60, 12, 58, 8], ['Peanut butter', 20, 25, 20, 50], ['Chicken breast, grilled', 220, 31, 0, 3.6]], K = {}; let i = 0, t = -1, bars = [], next = null, hit = 0, p = 0;
  const LL = ['0001101', '0011001', '0010011', '0111101', '0100011', '0110001', '0101111', '0111011', '0110111', '0001011'], make = (s) => { let r = 7 + s * 31, d = Array.from({ length: 12 }, () => (r = r * 16807 % 2147483647) % 10), m = '101' + d.slice(0, 6).map((x) => LL[x]).join('') + '01010' + d.slice(6).map((x) => [...LL[x]].map((c) => 1 - c).join('')).join('') + '101', o = [], a = -1; for (let k = 0; k <= m.length; k++) { if (m[k] === '1') { if (a < 0) a = k; } else if (a >= 0) { o.push([a / 95, (k - a) / 95]); a = -1; } } return o; };
  const show = () => { const f = F[i], g = +gr.value, q = g / 100, m = f.slice(2).map((x) => x * q); $('#gG').textContent = g + ' g'; gr.style.setProperty('--v', (g - 5) / 395 * 100 + '%'); $('#gK').textContent = N(4 * m[0] + 4 * m[1] + 9 * m[2]); $('#gM').textContent = `${Math.round(m[0])} g protein · ${Math.round(m[1])} g carbs · ${Math.round(m[2])} g fat`; };
  const slide = (to) => count(K, to, 520, (v) => { gr.value = v; show(); }); gr.oninput = () => { cancelAnimationFrame(K.f); K.v = +gr.value; show(); };
  bars = make(0); K.v = F[0][1]; gr.value = K.v; $('#gN').textContent = F[0][0]; show();
  const go = () => { if (next !== null || t >= 0) return; next = (i + 1) % F.length; hit = 0; }; cv.onclick = go; cv.onkeydown = (e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); go(); } };
  TICK.scan = (dt, s) => { const w = cv.clientWidth, h = cv.clientHeight, d = Math.min(2.5, devicePixelRatio || 1); if (cv.width !== Math.round(w * d)) { cv.width = Math.round(w * d); cv.height = Math.round(h * d); } const seen = inn(s) > .45, up = next === null && seen ? 1 : 0; p += (up - p) * (calm ? 1 : 1 - Math.exp(-dt * (up ? 4.2 : 7)));
    if (next !== null && p < .02) { i = next; next = null; bars = make(i); t = -.35; } if (!K.first && p > .9) { K.first = 1; t = 0; }
    if (t > -1) { t += dt / 1.05; if (calm) t = 2; if (t > .82 && !hit) { hit = 1; const r = cv.getBoundingClientRect(); burst(r.x + r.width / 2, r.y + r.height * .5, 14, .7); if ($('#gN').textContent !== F[i][0]) swap($('#gotw'), () => { $('#gN').textContent = F[i][0]; show(); slide(F[i][1]); }); } if (t > 1.9) t = -1; }
    cx.setTransform(d, 0, 0, d, 0, 0); cx.clearRect(0, 0, w, h); const M = 14, ww = w - M * 2, bx = M + ww * (t < 0 ? -1 : t * 1.16 - .08), tp = 12, bt = h - 14;
    for (const [a, b] of bars) { const x = M + a * ww, bw = Math.max(1, b * ww - .6), u = ez(clamp(p * 1.7 - a * .7)), y0 = mix(bt, tp, u), near = t >= 0 ? Math.exp(-Math.pow((x - bx) / 26, 2)) : 0, lit = Math.max(near, t >= 0 && x < bx || hit || K.first && t < 0 ? .55 : .2); if (u < .01) continue; const g = cx.createLinearGradient(0, y0, 0, bt), c = near > .3 ? '255,236,224' : '255,122,68'; g.addColorStop(0, `rgba(${c},${lit * .15})`); g.addColorStop(.3, `rgba(${c},${Math.min(1, lit * 1.5)})`); g.addColorStop(.72, `rgba(${c},${Math.min(1, lit * 1.5)})`); g.addColorStop(1, `rgba(${c},0)`); cx.fillStyle = g; cx.fillRect(x, y0, bw, bt - y0); }
    if (t >= 0 && t < 1.05) { const a = Math.sin(Math.PI * clamp(t / 1.05)), g = cx.createRadialGradient(bx, h / 2, 0, bx, h / 2, h * .62); g.addColorStop(0, `rgba(255,180,140,${.5 * a})`); g.addColorStop(.3, `rgba(255,107,53,${.2 * a})`); g.addColorStop(1, 'rgba(255,107,53,0)'); cx.globalCompositeOperation = 'lighter'; cx.fillStyle = g; cx.fillRect(bx - h, 0, h * 2, h); const v = cx.createLinearGradient(0, 0, 0, h); v.addColorStop(0, 'rgba(255,255,255,0)'); v.addColorStop(.5, `rgba(255,255,255,${a})`); v.addColorStop(1, 'rgba(255,255,255,0)'); cx.fillStyle = v; cx.fillRect(bx - .8, 0, 1.6, h); cx.globalCompositeOperation = 'source-over'; } };
})();

/* ── 5 the month: the app's own chart over the app's own month ── */
const _ = null, KC = [_, _, 2192, 2230, 1793, 2399, 1946, 1953, 2347, 1897, 2513, 2039, 2067, 2192, 2230, 2007, 2145, 2176, 1747, 2347, 1897, 2513, 2283, 1847, 2453, 1993, 2007, 2145, 2176, 1483], PR = [_, _, 229, 233, 187, 250, 203, 204, 246, 199, 263, 213, 216, 229, 233, 210, 224, 227, 182, 246, 199, 263, 239, 193, 256, 208, 210, 224, 227, 132], CB = [_, _, 171, 186, 140, 200, 152, 163, 195, 148, 209, 159, 172, 171, 186, 167, 168, 181, 137, 195, 148, 209, 190, 144, 204, 156, 167, 168, 181, 145], FT = [_, _, 66, 62, 54, 67, 58, 54, 65, 57, 70, 61, 57, 66, 62, 56, 64, 60, 52, 65, 57, 70, 63, 55, 68, 60, 56, 64, 60, 41];
const TR = [_, _, _, 71, _, 55, _, 71, 63, _, 79, _, 63, _, 79, 71, _, 55, _, 71, _, 71, 79, _, 63, _, 55, _, 71, 55];
(() => { const yes = () => true, O = [
    ['flame', 'Calories', '2,108', 'kcal a day', 'Goal 2,118 · 28 days logged', { bars: KC, goal: 2118, lit: yes }], ['target', 'Macros', '219', 'g protein a day', '172 g carbs · 60 g fat', { mac: KC.map((k, i) => k === _ ? _ : { p: PR[i], c: CB[i], f: FT[i] }) }], ['bolt', 'Protein', '27', 'of 28 days', 'Protein goal reached · 165 g a day', { bars: PR, goal: 165, lit: (i) => PR[i] > 157 }],
    ['dumb', 'Training', '16', 'sessions', '1,072 minutes · from Solva', { bars: TR, lit: yes }], ['scale', 'Weight', '82.1', 'kg', '\u22121.8 kg in this range', { line: [_, 83.9, _, _, 83.8, _, _, 83.6, _, _, 83.3, _, _, 83.4, _, _, 83.1, _, _, 82.9, _, _, 82.6, _, _, 82.7, _, _, _, 82.1] }], ['drop', 'Water', '2.4', 'L a day', 'Goal 3 L', { bars: KC.map((k, i) => k === _ ? _ : i % 2 ? 2700 : 2100), goal: 3000, lit: yes }]];
  const cv = $('#plot'), P = {}, B2 = []; let sel = 0, inn1 = 0; const head = () => { $('#pB').textContent = O[sel][2]; $('#pU').textContent = O[sel][3]; $('#pS').textContent = O[sel][4]; }, up = () => { P.v = 0; count(P, 1, 1000, (v) => FOOD.chart(cv, O[sel][5], v)); };
  O.forEach((o, i) => { const b = el(`<button type="button" class="ic" aria-pressed="${!i}"><i>${svg(o[0])}</i>${o[1]}</button>`); b.onclick = () => { if (sel === i) return; sel = i; B2.forEach((x, k) => x.setAttribute('aria-pressed', k === i)); from($('i', b), 8, .5); swap($('#pgh'), head); cv.style.transition = 'opacity .17s'; cv.style.opacity = 0; cancelAnimationFrame(P.f); setTimeout(() => { if (sel === i) { P.v = 0; FOOD.chart(cv, O[i][5], 0); cv.style.opacity = 1; up(); } }, calm ? 0 : 180); }; B2.push(b); $('#pgi').append(b); });
  head(); SIZE.push(() => { cv.width = 0; FOOD.chart(cv, O[sel][5], inn1 ? P.v || 0 : 0); }); TICK.progress = (dt, s) => { if (!inn1 && inn(s, .9, .5) > .5) { inn1 = 1; up(); } };
})();

/* ── 6 the calendar, a soft light behind each day ── */
(() => { const c = $('#cal'), D = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'], Q = []; $('#flm').outerHTML = svg('flame'); c.append(document.createElement('span'));
  const say = (d) => { const i = d + 7; $('#dl').innerHTML = `<b>${D[(d + 1) % 7]} ${d} December</b><small>${N(KC[i])} kcal · ${PR[i]} g protein${TR[i] ? ' · trained' : ''}</small>`; };
  for (let d = 1; d <= 31; d++) { if (d > 22) { c.append(el(`<span>${d}</span>`)); continue; } const b = el(`<button type="button" aria-pressed="${d === 22}" aria-label="${d} December">${d}</button>`), k = clamp(KC[d + 7] / 2118); b.style.setProperty('--o', (.34 + .6 * Math.pow(k, 2.4)).toFixed(2)); if (!calm) b.style.setProperty('--in', 0); if (d === 22) b.className = 'now'; b.onclick = () => { Q.forEach((x) => x.setAttribute('aria-pressed', x === b)); from(b, 6, .4); swap($('#dl'), () => say(d)); }; Q.push(b); c.append(b); } say(22);
  let done = calm; TICK.calendar = (dt, s) => { if (done || inn(s, .92, .5) < .4) return; done = true; Q.forEach((b, i) => setTimeout(() => b.style.setProperty('--in', 1), i * 34)); };
})();

/* ── 7 the days trained, beside what was eaten on them ── */
(() => { const cv = $('#plot2'), P = {}, B2 = [], T = [['Training days', '2,199 kcal a day · 228 g protein', (i) => !!TR[i]], ['Rest days', '1,986 kcal a day · 208 g protein', (i) => !TR[i]]]; let sel = 0, seen = 0; const x = { bars: KC.slice(0, 29).concat(1483), goal: 0, lit: (i) => T[sel][2](i) };
  T.forEach((t, i) => { const b = el(`<button type="button" aria-pressed="${!i}">${t[0]}</button>`); b.onclick = () => { if (sel === i) return; sel = i; B2.forEach((q, k) => q.setAttribute('aria-pressed', k === i)); from(b, 8, .5); swap($('#tS'), () => { $('#tS').textContent = T[i][1]; }); cv.style.transition = 'opacity .17s'; cv.style.opacity = .25; setTimeout(() => { FOOD.chart(cv, x, 1); cv.style.opacity = 1; }, calm ? 0 : 180); }; B2.push(b); $('#tr').append(b); });
  $('#tS').textContent = T[0][1]; SIZE.push(() => { cv.width = 0; FOOD.chart(cv, x, seen ? P.v || 0 : 0); }); TICK.training = (dt, s) => { if (!seen && inn(s, .9, .5) > .5) { seen = 1; P.v = 0; count(P, 1, 1000, (v) => FOOD.chart(cv, x, v)); } };
})();

/* ── 8 three phones that open out as they come up ── */
TICK.app = (dt, s) => { const k = ez(inn(s, .9, .62)); if (s.k === undefined) s.k = calm ? 1 : 0; s.k += (k - s.k) * (calm ? 1 : 1 - Math.exp(-dt * 7)); $('#phones').style.setProperty('--p', s.k.toFixed(4)); };

/* ── 9 and the rest: a press says what each is ── */
(() => { const A = [['target', 'Widgets', 'Calories, macros and water on your Home Screen and Lock Screen, so you can see what’s left at a glance.'], ['camera', 'Photo', 'Take a photo of a nutrition panel, a meal-prep sticker or a menu, and the numbers are filled in for you.'], ['bowl', 'Recipes', 'Put a recipe together once, with how many it serves, and log a serving of it any time.'], ['bell', 'Reminders', 'A nudge at the time you choose, and only on a day you haven’t logged yet.'], ['mic', 'Ask it', '“How much protein did I average last month?” Ask out loud and it answers from your own diary.'], ['copy', 'Import', 'Bring your history over from MyFitnessPal, so you don’t start from nothing.']], w = $('#alw'), B2 = [], say = (i) => { w.innerHTML = `<b>${A[i][1]}</b>${A[i][2]}`; };
  A.forEach((a, i) => { const b = el(`<button type="button" class="ic" aria-pressed="${!i}"><i>${svg(a[0])}</i>${a[1]}</button>`); b.onclick = () => { B2.forEach((x, k) => x.setAttribute('aria-pressed', k === i)); from($('i', b), 8, .5); swap(w, () => say(i)); }; B2.push(b); $('#ali').append(b); }); say(0); })();

/* ── the end: the name comes out from behind the icon, and a press sends it back in and out again ── */
let again = 0; $('.sign').onclick = () => { if (again > 0) return; again = calm ? 0 : .42; from($('.sign img'), 10, .5); if (!calm) setTimeout(() => from($('.sign img'), 34, 1), 430); };
TICK.fin = (dt, s) => { const q = calm ? 1 : again > 0 ? 0 : ez((H * .98 - (s.ft - Y)) / (H * .44)); again -= dt; s.p = (s.p || 0) + (q - (s.p || 0)) * (calm ? 1 : Math.min(1, dt * (again > 0 ? 11 : 6))); s.e.style.setProperty('--e', s.p.toFixed(4)); };

/* ── the bar ── */
const bar = $('#bar'), mn = $('#mn'), NV = $$('#nav a'); NV.forEach((a, i) => a.style.setProperty('--i', i)); const menu = (o) => { bar.classList.toggle('open', o); mn.setAttribute('aria-expanded', o); document.body.style.overflow = o ? 'hidden' : ''; }; mn.onclick = () => menu(!bar.classList.contains('open')); NV.forEach((a) => a.addEventListener('click', () => menu(false))); addEventListener('keydown', (e) => { if (e.key === 'Escape' && bar.classList.contains('open')) { menu(false); mn.focus(); } });

/* ── one clock for all of it ── */
let t1 = 0, tl = 0, cur = null, oy = Y; const frame = (t) => { requestAnimationFrame(frame); const dt = Math.min(.06, (t - t1) / 1000 || .016); t1 = t; now += dt; Y = scrollY; bar.classList.toggle('on', Y > 24);
  let best = SEC[0], bd = 1e9; for (const s of SEC) { const c = Math.abs(clamp(Y + H * .5, s.top, s.top + s.h) - (Y + H * .5)) + Math.abs(s.top + s.h / 2 - Y - H / 2) * .001; if (c < bd) { bd = c; best = s; } if (TICK[s.e.id] && s.top < Y + H * 1.05 && s.top + s.h > Y - H * .05) TICK[s.e.id](dt, s); } if (best !== cur) { cur = best; NV.forEach((a) => a.classList.toggle('on', a.hash === '#' + best.e.id)); }
  for (const u of UP) { const p = calm ? 1 : ez((Y + H * .95 - u.y) / (H * .26)); if (Math.abs(p - u.p) > .002) { u.p = p; u.e.style.opacity = p.toFixed(3); u.e.style.transform = p > .998 ? '' : `translate3d(0,${((1 - p) * 34).toFixed(1)}px,0)`; } }
  { const c = Y + H * .54; let a = 0; while (a < SEC.length - 2 && SEC[a + 1].ay <= c) a++; const p = SEC[a], q = SEC[a + 1], u = clamp(((c - p.ay) / Math.max(1, q.ay - p.ay) - .18) / .64), e = u * u * (3 - 2 * u), k = calm ? 1 : 1 - Math.pow(.0025, dt), to = clamp(mix(p.ay, q.ay, e) - Y, H * .12, H * .95), tx = mix(p.ax, q.ax, e); if (L.ty !== undefined) { L.y += to - L.ty; L.x += tx - L.tx; } L.ty = to; L.tx = tx; L.x += (tx - L.x) * k; L.y += (to - L.y) * k; L.s += (mix(p.l[2], q.l[2], e) - L.s) * k; L.i += (mix(p.l[3], q.l[3], e) - L.i) * k * .8; }
  flare *= Math.pow(.34, dt); fl += (flare - fl) * Math.min(1, dt * 2.6); Mo.a += (Mo.to - Mo.a) * Math.min(1, dt * 5);
  if (gl && (t - tl > 30 || fl > .03)) { tl = t; const q = lc.width / CW; gl.uniform2f(U.R, lc.width, lc.height); gl.uniform2f(U.L, L.x * q, L.y * q); gl.uniform2f(U.M, Mo.x * q, Mo.y * q); gl.uniform4f(U.S, L.s * (1 + fl * .12), L.i * (1 + fl * .55), 1, Mo.a); gl.uniform1f(U.t, calm ? 3 : now * .6); gl.drawArrays(gl.TRIANGLES, 0, 3); }
  sx.clearRect(0, 0, CW, CH); const dy = Y - oy; oy = Y; if (calm) return; if (Math.random() < dt * 5 * L.i) ember(L.x + (Math.random() - .5) * Math.min(W, 620) * .9, L.y + Math.random() * H * .3, 0); sx.globalCompositeOperation = 'lighter'; wind += (clamp(-dy / Math.max(dt, .008) / 26, -46, 46) - wind) * Math.min(1, dt * 5);
  for (let i = B.length; i--;) { const b = B[i]; b.l += dt / b.T; if (b.l >= 1) { B.splice(i, 1); continue; } b.vx *= Math.pow(.3, dt); b.vy += (-46 + wind * 1.4 - b.vy) * dt * 1.2; b.x += (b.vx + Math.sin(now * 1.6 + b.w) * 12) * dt; b.y += b.vy * dt - dy * .82; sx.globalAlpha = Math.sin(b.l * Math.PI) * .85 * (.72 + .28 * Math.sin(now * 9 + b.w * 5)); const r = b.r * 2.3; sx.drawImage(dot, b.x - r, b.y - r, r * 2, r * 2); if (b.z) { sx.globalAlpha *= .32; const z = r * 5.5; sx.drawImage(dot, b.x - z, b.y - z, z * 2, z * 2); } } sx.globalAlpha = 1; };
measure(); new ResizeObserver(measure).observe($('main')); addEventListener('resize', measure); if (document.fonts) document.fonts.ready.then(measure); requestAnimationFrame(frame);
})();
