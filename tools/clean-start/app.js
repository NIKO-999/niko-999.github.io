{
const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)], app = $('#app'), SHOT = new URLSearchParams(location.search).has('shot'), root = document.documentElement;
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v)), wait = (ms) => new Promise((r) => setTimeout(r, ms)), R = Math.random;
if (SHOT) root.classList.add('shot');

/* WHAT YOU WOULD FEEL. In the app each of these is the iPhone's own haptic; here Android buzzes, and an iPhone taps on a press where Safari allows it */
const lab = document.createElement('label'); lab.style.cssText = 'position:fixed;left:-99px;opacity:0'; lab.setAttribute('aria-hidden', 'true'); lab.innerHTML = '<input type="checkbox" switch tabindex="-1">'; document.body.append(lab);
const FEEL = { tick: 6, press: 12, step: 18, lock: [16, 40, 34], c3: [30], c2: [42], c1: [58], go: [30, 40, 30, 40, 110] };
const feel = (k) => { try { if (navigator.vibrate) navigator.vibrate(FEEL[k]); else lab.click(); } catch (e) {} };

/* always 402 wide and tall enough, scaled to whatever it is shown on */
const ash = $('#ash'), ax = ash.getContext('2d'); let K = 1, AH = 874, DP = 1, A = [];
const size = () => { const f = $('#fit'), w = f.clientWidth, h = f.clientHeight, desk = w >= 600; K = desk ? Math.min(1, h / 850) : Math.min(w / 402, h / 776); AH = SHOT ? 874 : desk ? Math.min(850, h / K) : h / K; app.style.height = AH + 'px'; app.style.transform = `translate(${(w - 402 * K) / 2}px, ${desk ? (h - AH * K) / 2 : 0}px) scale(${K})`; DP = Math.min(3, (devicePixelRatio || 1) * K); ash.width = 402 * DP; ash.height = AH * DP; }; size(); addEventListener('resize', size); [$('#fit'), app].forEach((e) => e.addEventListener('scroll', () => { e.scrollTop = e.scrollLeft = 0; }));
/* a little grain, or a light this wide shows its steps */
{ const c = document.createElement('canvas'); c.width = c.height = 160; const g = c.getContext('2d'), d = g.createImageData(160, 160); for (let i = 0; i < d.data.length; i += 4) { const v = 96 + R() * 64; d.data[i] = d.data[i + 1] = d.data[i + 2] = v; d.data[i + 3] = 58; } g.putImageData(d, 0, 0); $('#gr').style.backgroundImage = `url(${c.toDataURL()})`; $('#gr').style.backgroundSize = '80px'; }
const light = (o) => { for (const k of ['top', 'topo', 'bot', 'mid', 'midy', 'mids']) root.style.setProperty('--' + k, o[k] ?? ({ top: 0, topo: 1, bot: 0, mid: 0, midy: '0px', mids: 1 })[k]); };

/* a few ashes off the light */
const ember = (x, y, vx, vy, l) => { if (A.length < 70) A.push({ x, y, vx, vy, l, t: 0, s: .6 + R() * 1.2, w: R() * 6 }); }, spark = (x, y, n) => { if (!calm) for (let i = 0; i < n; i++) { const a = -Math.PI * R(), v = 40 + R() * 120; ember(x + R() * 50 - 25, y + R() * 20, Math.cos(a) * v, Math.sin(a) * v, .8 + R()); } };

/* THE DUST. A word turned into grains with some depth, hot at the foot and cooling to ash. A finger blows them about and they come back */
const rand = (s) => () => (s = (s * 16807) % 2147483647) / 2147483647;
function grains(ch, px, W, H, max, deep) {
  const c = document.createElement('canvas'); c.width = W; c.height = H; const g = c.getContext('2d'); g.font = `700 ${px}px Inter`; if ('letterSpacing' in g) g.letterSpacing = -.05 * px + 'px'; g.textAlign = 'center'; g.fillStyle = '#fff'; g.fillText(ch, W / 2, H / 2 + px * .365);
  const d = g.getImageData(0, 0, W, H).data, at = (x, y) => x >= 0 && y >= 0 && x < W && y < H && d[(y * W + x) * 4 + 3] > 120, r = rand(7), e = Math.max(1, Math.round(px / 80)), P = [];
  for (let i = 0; i < 900000 && P.length < max; i++) { const x = r() * W | 0, y = r() * H | 0; if (!at(x, y)) continue; const edge = !at(x - e, y) || !at(x + e, y) || !at(x, y - e) || !at(x, y + e); if (!edge && r() > .42) continue; P.push({ x: x - W / 2 + r() - .5, y: y - H / 2 + r() - .5, z: edge ? (r() - .5) * deep : (r() < .5 ? -.5 : .5) * deep, h: (y - H / 2) / (px * .72) + .5, e: edge ? 1 : .6, q: r(), u: r(), dx: 0, dy: 0, vx: 0, vy: 0 }); }
  return P;
}
const hot = (h, a) => `rgba(${226 + 29 * h | 0},${208 - 102 * h | 0},${198 - 150 * h | 0},${a.toFixed(3)})`;
const blow = (p, x, y, f, rad) => { if (f) { const ex = x + p.dx - f.x, ey = y + p.dy - f.y, m = ex * ex + ey * ey, q = rad * rad; if (m < q) { const k = (q - m) / q * 2.6, l = Math.sqrt(m) + 1; p.vx += ex / l * k; p.vy += ey / l * k - .12; } } p.vx = (p.vx - p.dx * .012) * .93; p.vy = (p.vy - p.dy * .012) * .93; p.dx += p.vx; p.dy += p.vy; };
const finger = (c, w) => { const o = { f: null }; c.addEventListener('pointermove', (e) => { if (e.pointerType === 'mouse' || e.buttons || e.pointerType === 'touch') { const r = c.getBoundingClientRect(), s = w / r.width; o.f = { x: (e.clientX - r.x) * s, y: (e.clientY - r.y) * s }; } }); ['pointerup', 'pointerleave', 'pointercancel'].forEach((k) => c.addEventListener(k, () => { o.f = null; })); return o; };
/* one number, turning */
const num = $('#num'), nx = num.getContext('2d'), nf = finger(num, 402); let P = [];
function drawNum(T) {
  const S = num.width / 402, a = SHOT ? -.4 : Math.sin(T * .5) * .58, ca = Math.cos(a), sa = Math.sin(a); nx.setTransform(S, 0, 0, S, 0, 0); nx.clearRect(0, 0, 402, 330); nx.globalCompositeOperation = 'lighter';
  for (const p of P) { const X = p.x * ca + p.z * sa, Z = -p.x * sa + p.z * ca, k = 620 / (620 - Z); let x = 201 + X * k * .9, y = 182 + p.y * k * .9; blow(p, x, y, nf.f, 46); x += p.dx; y += p.dy; const h = clamp(p.h + (p.q - .5) * .34), l = (.34 + .66 * clamp((Z + 60) / 120)) * p.e, s = (.72 + p.q * .78) * k; nx.fillStyle = hot(h, l * (SHOT ? 1 : .82 + .18 * Math.sin(T * 5 * p.q + p.q * 40)) * (.44 + .5 * h)); nx.fillRect(x, y, s, s); }
  nx.globalCompositeOperation = 'source-over';
}
/* THE BOTTOM OF HOME. What you have lifted lies about as dust, and the last of the scroll gathers it into the figure. A tap for every notch */
const fc = $('#fA canvas'), gx = fc.getContext('2d'), ff = finger(fc, 402), sA = $('#sA'); let G = [], F = [], gv = 0, gt = 0, gn = 0;
const field = () => { const r = rand(31); F = Array.from({ length: 6200 }, () => { const d = Math.pow(r(), 1.45); return { x: r() * 402, y: 232 + d * 290, d, q: r(), dx: 0, dy: 0, vx: 0, vy: 0 }; }); };
function drawSand(T) {
  const S = fc.width / 402, v = gv, e = v * v * (3 - 2 * v); gx.setTransform(S, 0, 0, S, 0, 0); gx.clearRect(0, 0, 402, 520); gx.globalCompositeOperation = 'lighter';
  for (const p of F) { blow(p, p.x, p.y, ff.f, 40); const near = Math.exp(-Math.pow((p.x - 201) / 150, 2)) * Math.pow(1 - p.d, 1.4), up = clamp(p.d / .16), a = (.12 + .7 * near * (.3 + .7 * e) + .16 * p.q) * (.45 + .55 * p.q) * up * up * (3 - 2 * up), s = .8 + p.d * 1.1; gx.fillStyle = hot(clamp(near * 1.1 + (p.q - .6) * .5), a); gx.fillRect(p.x + p.dx, p.y + p.dy, s, s * .8); }
  for (const p of G) { const k = clamp(e * 1.55 - p.u * .55), m = k * k * (3 - 2 * k), x = 201 + p.x + (1 - m) * Math.sin(p.q * 40) * 90, gy = 262 + Math.pow(p.u, 1.6) * 190, y = gy + (122 + p.y - gy) * m; blow(p, x, y, ff.f, 34); const h = clamp(p.h * .95 + (p.q - .5) * .4); gx.fillStyle = hot(h, (.5 + .5 * p.q) * p.e * (.42 + .58 * m)); const s = .9 + p.q * .75; gx.fillRect(x + p.dx, y + p.dy, s, s); }
  gx.globalCompositeOperation = 'source-over';
}
const gather = () => { const f = $('#fA').getBoundingClientRect(), a = app.getBoundingClientRect(), v = clamp((Math.min(a.bottom, innerHeight) - f.top - 190 * K) / (f.height - 190 * K)); gt = v; $('#fade').style.opacity = 1 - v * .8; const n = Math.round(v * 24); if (n !== gn) { gn = n; feel('tick'); } };
sA.addEventListener('scroll', () => { const y = sA.scrollTop; $('#ltT').style.translate = '0 ' + -y + 'px'; $('#cap').classList.toggle('on', y > 60); gather(); }, { passive: true });

/* what the screens say */
const D = [['Mon', 'Push', 'Chest, shoulders, triceps', 24], ['Tue', 'Pull', 'Back, rear delts, biceps', 25], ['Wed', 'Strength & Conditioning', 'Quads, calves, abs', 21], ['Thu', 'Push', 'Chest, shoulders, triceps', 24], ['Fri', 'Pull', 'Back, rear delts, biceps', 25], ['Sat', 'Strength & Conditioning', 'Hamstrings, glutes, abs', 21], ['Sun', 'Rest', '', 0]], L7 = 'MTWTFSS';
const esc = (s) => s.replace(/&/g, '&amp;'), CH = '<svg class="i" viewBox="0 0 24 24"><path d="M9 5l7 7-7 7"/></svg>', TK = '<svg class="i" viewBox="0 0 24 24" aria-label="Done"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';
const strip = (el, d) => { el.innerHTML = [...L7].map((c, i) => `<i class="${i < d ? 'd' : i === 6 ? 'r' : ''} ${i === 2 ? 't' : ''}">${c}</i>`).join(''); };
$('#yo').innerHTML = [['Under 2 years', 'Still learning the big lifts'], ['2 to 3 years', 'You know your numbers'], ['More than 3 years', 'Progress comes slower now']].map((o, i) => `<button class="op" aria-pressed="false" style="--i:${i + 1}"><span><b>${o[0]}</b><small>${o[1]}</small></span><svg viewBox="0 0 26 26"><circle cx="13" cy="13" r="13" fill="#f7f7f8"/><path d="M8 13.500l3.500 3.500L18 9.800" fill="none" stroke="#000" stroke-width="2.200" stroke-linecap="round" stroke-linejoin="round"/></svg></button>`).join('');
$('#alt').innerHTML = [['Paste my program', '<rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4V3h6v1M9 11h6M9 15h4"/>'], ['Pick a ready-made split', '<path d="M4 7h16M4 12h16M4 17h10"/>'], ['Build it by hand', '<path d="M12 5v14M5 12h14"/>']].map((o) => `<button data-say="${o[0]}, as it is today"><svg class="i" viewBox="0 0 24 24">${o[1]}</svg>${o[0]}${CH}</button>`).join('');
$('#ms').innerHTML = [['Quads', 9, 16], ['Hamstrings', 5, 14], ['Calves', 4, 15], ['Abs', 3, 11]].map((m) => `<div class="ms"><span>${m[0]}</span><i><b style="width:${m[1] / m[2] * 100}%"></b></i><span class="n">+${m[1]} sets</span></div>`).join('');
$('#xl').innerHTML = [['Leg press', '240 × 8', '+5'], ['Leg extensions', '75 × 10', ''], ['Romanian deadlift', '110 × 8', '+2.5'], ['Seated leg curls', '55 × 10', ''], ['Hack calf raises', '90 × 12', '+5'], ['Cable crunches', '45 × 12', '']].map((x) => `<div class="ex">${x[0]}<span class="n">${x[1]}${x[2] ? `<em>${x[2]}</em>` : ''}</span></div>`).join('');
$('#up').innerHTML = (() => { const v = [112.5, 115, 117.5, 117.5, 122.5, 125, 127.5, 130], X = (i) => 4 + i * 50, Y = (k) => 112 - (k - 112.5) * 4.3, l = v.slice(0, 7).map((k, i) => X(i) + ' ' + Y(k)).join('L'); return `<path d="M${l}" fill="none" stroke="#ff6b35" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M${X(6)} ${Y(127.5)}L${X(7) - 8} ${Y(130) + 1.7}" stroke="#ff6b35" stroke-width="3" stroke-dasharray=".1 7" stroke-linecap="round"/><circle cx="${X(7)}" cy="${Y(130)}" r="6" fill="#000" stroke="#ff6b35" stroke-width="2.500"/><g font-size="14" font-family="Inter"><text x="0" y="${Y(112.5) - 14}" fill="#a1a1a8">112.5</text><text x="362" y="${Y(130) - 16}" text-anchor="end" fill="#f7f7f8" font-weight="600">130 today</text></g>`; })();
$('#hw').innerHTML = '<rect x="63" y="56" width="148" height="148" rx="44" fill="none" stroke="url(#ra)" stroke-width="7" clip-path="url(#cw)"/>';
const TAB = [['homeA', 'Home', '<path d="M5 20V12M10 20V6M15 20v-9M20 20V9"/>'], ['', 'Calendar', '<rect x="3.500" y="5" width="17" height="15.500" rx="3"/><path d="M3.500 10h17M8 3v4M16 3v4"/>'], ['week', 'Your week', '<path d="M4 6.500h16M4 12h16M4 17.500h9"/>'], ['', 'Friends', '<circle cx="9" cy="8.500" r="3.500"/><path d="M2.500 20c.8-3.400 3.400-5.400 6.500-5.400s5.700 2 6.500 5.400M15.500 5.200a3.500 3.500 0 0 1 0 6.600M18 14.900c1.800.8 3 2.500 3.500 5.100"/>'], ['homeB', 'You', '<circle cx="12" cy="8" r="4"/><path d="M4.500 20.500c1-4 4-6 7.500-6s6.500 2 7.500 6"/>']];
$('#tab').innerHTML = TAB.map((t, i) => `<button aria-label="${t[1]}" ${t[0] && i < 4 ? `data-go="${t[0]}"` : `data-say="${t[1]} stays as it is"`}><svg class="i" viewBox="0 0 24 24">${t[2]}</svg></button>`).join('');

/* before the workout, and after it */
let done = false;
function home() {
  $('#hc').textContent = (done ? 3 : 2) + ' of 6'; $('#ht').innerHTML = done ? 'Done.<br>Now rest.' : 'Strength &amp;<br>Conditioning';
  $('#hm').innerHTML = done ? '<div class="st n"><p><b>52</b>minutes</p><p><b>21</b>sets</p><p><b>11,240</b>kilos</p></div>' : '7 exercises, about 55 min'; const s = $('#hs'); s.textContent = done ? 'See your workout' : 'Start workout'; s.classList.toggle('dk', done);
  strip($('#hw7'), done ? 3 : 2); $('#mt').innerHTML = (done ? 'What today added' : 'What today adds') + `<span class="n">${done ? 70 : 49} of 140 sets</span>`;
  $('#hx').innerHTML = done ? '<div class="rw"><div><small>New best</small><b>Hack squat</b></div><div><b class="n">130 kg × 6</b><small class="u">+2.5 kg</small></div></div><div class="rw"><div><small>Tomorrow</small><b>Push</b></div><div><small>24 sets</small></div></div>' : '<div class="rw"><div><small>First up</small><b>Hack squat</b></div><div><b class="n">130 kg × 6</b><small class="u">+2.5 on last week</small></div></div>';
}

/* the screens, and where the light stands on each */
const S = { wel: { l: { mid: .82, midy: '-111px', mids: 1 }, p: 0 }, yrs: { l: { bot: .3 }, p: 16 }, hea: { l: { mid: .9, midy: '-30px', mids: .98 }, p: 34 }, days: { p: 56 }, say: { l: { bot: .3 }, p: 78 }, plan: { l: { top: .3 }, p: 100 }, homeA: { l: { top: .9 }, tab: 1 }, homeB: { l: { top: .8 }, tab: 1 }, week: { l: { mid: .5, midy: '-250px', mids: .8 }, tab: 1 }, cnt: { l: { bot: .1 } } };
const FLOW = ['wel', 'yrs', 'hea', 'days', 'say', 'plan', 'homeA']; let at = '', run = 0, want = 4;
/* which days it falls on, spread so a rest sits between them for as long as it can */
const ON = [[], [0], [0, 3], [0, 2, 4], [0, 1, 3, 4], [0, 1, 2, 4, 5], [0, 1, 2, 3, 4, 5], [0, 1, 2, 3, 4, 5, 6]], SPL = ['', 'Full body', 'Full body, twice', 'Push, pull, legs', 'Upper, lower, twice', 'Push, pull, legs, upper, lower', 'Push, pull, legs, twice', 'No rest day'];
$('#dn').innerHTML = [1, 2, 3, 4, 5, 6, 7].map((n) => `<b class="n" data-n="${n}">${n}</b>`).join(''); $('#dw').innerHTML = [...L7].map((c) => `<i>${c}</i>`).join('');
function days(n, quiet) { if (n !== want && !quiet) feel('step'); want = n; $$('#dn b').forEach((b) => { const o = b.dataset.n - n; b.style.transform = `translateX(${o * 152}px) scale(${o ? .3 : 1})`; b.style.opacity = o ? (Math.abs(o) > 1 ? 0 : .42) : 1; }); $('#dn').setAttribute('aria-valuenow', n); $('#dl').innerHTML = (n === 1 ? 'day a week' : 'days a week') + `<small>${SPL[n]}</small>`; $$('#dw i').forEach((x, i) => x.classList.toggle('on', ON[n].includes(i))); $('#sl em').textContent = 'Slide to set ' + n + (n === 1 ? ' day' : ' days'); light({ bot: .22 + n * .095 }); }
async function open(n, o = {}) {
  if (!S[n]) return; const me = ++run, s = S[n]; at = n; app.dataset.at = n;
  $$('section').forEach((x) => { x.classList.toggle('on', x.id === n); x.inert = x.id !== n; }); if (s.l) light(s.l); $('#ltT').style.translate = '';
  const f = FLOW.indexOf(n); $('#hd').hidden = !(f > 0 && f < 6); $('#hd').style.setProperty('--p', (s.p || 0) + '%'); $('#tab').classList.toggle('on', !!s.tab); $('#fade').hidden = !s.tab; $('#fade').style.opacity = 1; $('#cap').classList.toggle('on', n === 'homeA' && (o.y || 0) > 60); $$('#tab button').forEach((b) => { if (b.dataset.go === n || (n === 'homeB' && b.dataset.go === 'homeA')) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); }); $$('#nav button').forEach((b) => { if (b.dataset.k === n + (n === 'homeA' && done ? '-done' : '')) b.setAttribute('aria-current', 'page'); else b.removeAttribute('aria-current'); });
  if (!SHOT) try { history.replaceState(null, '', '#' + n); } catch (e) {}
  if (n === 'wel') { done = false; if (!o.now) spark(201, 380, 14); }
  if (n === 'yrs') $$('.op').forEach((x, i) => x.setAttribute('aria-pressed', !!o.pick && i === 1));
  if (n === 'hea') { const h = $('#hp'); h.classList.remove('in'); await wait(o.now ? 0 : 480); if (me !== run) return; h.classList.add('in'); await wait(760); if (me !== run) return; feel('lock'); if (!o.now) spark(201, 372, 20); }
  if (n === 'days') { days(o.want || 4, 1); sl(0); }
  if (n === 'say') { const T = 'Push pull legs, 6 days a week, full growth', y = $('#sy'), c = $$('#fc span'); c.forEach((x) => x.classList.remove('on')); if (o.now) { y.textContent = T; c.forEach((x) => x.classList.add('on')); return; } y.textContent = ''; await wait(560); for (let i = 1; i <= T.length; i++) { if (me !== run) return; y.textContent = T.slice(0, i); if (T[i - 1] === ' ') feel('tick'); if (i === 14) c[1].classList.add('on'); if (i === 29) c[0].classList.add('on'); await wait(34 + R() * 30); } c[2].classList.add('on'); }
  if (n === 'plan') { $('#pr').innerHTML = D.map((d) => `<div class="dy ${d[3] ? '' : 'off'} ${o.now ? '' : 'wait'}"><em>${d[0]}</em><div><b>${esc(d[1])}</b>${d[2] ? `<small>${d[2]}</small>` : ''}</div><span class="n">${d[3] ? d[3] + ' sets' : ''}</span></div>`).join(''); if (!o.now) { await wait(420); for (const d of $$('#pr .dy')) { if (me !== run) return; d.classList.remove('wait'); feel('tick'); await wait(120); } } }
  if (n === 'homeA') { home(); if (done) light({ top: 1.22 }); if (!G.length) { G = grains('186,400', 98, 402, 130, 7600, 6); field(); } sA.scrollTop = o.y || 0; gather(); if (SHOT) { gv = gt; drawSand(0); } $('#ltT').style.translate = '0 ' + -sA.scrollTop + 'px'; }
  if (n === 'week') { if (!P.length) P = grains('3', 250, 260, 240, 9000, 54); strip($('#ww'), 3); $('#wr').innerHTML = D.map((d, i) => `<div class="dy ${d[3] ? '' : 'off'}"><em>${d[0]}</em><div><b>${esc(d[1])}</b>${d[2] ? `<small>${i < 3 ? ['10,480 kilos', '9,860 kilos', '11,240 kilos'][i] : d[2]}</small>` : ''}</div><span class="n">${i < 3 ? TK : d[3] ? d[3] + ' sets' : ''}</span></div>`).join(''); drawNum(0); }
  if (n === 'cnt') { const c = $('#cnt'), b = $('#cb'); c.classList.remove('gg'); b.textContent = ''; const step = (k) => { light({ bot: { 3: .5, 2: .72, 1: .92, 0: 1.55 }[k] }); b.classList.remove('p'); void b.offsetWidth; b.textContent = k || 'Go'; if (!SHOT) b.classList.add('p'); c.classList.toggle('gg', !k); feel(k ? 'c' + k : 'go'); };
    if (o.now) return step(o.k || 0); await wait(380); for (const k of [3, 2, 1]) { if (me !== run) return; step(k); await wait(880); } if (me !== run) return; step(0); await wait(1000); if (me !== run) return; done = true; say('Your workout, then back here'); open('homeA'); }
}
let tt = 0; const say = (t) => { const o = $('#toast'); o.textContent = t; o.classList.add('on'); clearTimeout(tt); tt = setTimeout(() => o.classList.remove('on'), 1700); };

/* every press answers */
app.addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b || b.disabled) return; feel('press'); if (b.dataset.say) say(b.dataset.say); if (b.dataset.go) open(b.dataset.go); });
$$('.op').forEach((b) => b.addEventListener('click', () => { $$('.op').forEach((x) => x.setAttribute('aria-pressed', x === b)); setTimeout(() => { if (at === 'yrs') open('hea'); }, 420); }));
$('#hs').addEventListener('click', () => { if (done) say('Opens the summary, as it is today'); else open('cnt'); }); $('#ck').addEventListener('click', () => { done = true; open('homeA'); });
$('#hd .bk').addEventListener('click', () => open(FLOW[FLOW.indexOf(at) - 1])); $('#hd .sk').addEventListener('click', () => { done = false; open('homeA'); });
{ const g = $('#dn'); let x0 = null, n0 = 0, far = 0; g.addEventListener('pointerdown', (e) => { x0 = e.clientX; n0 = want; far = 0; g.setPointerCapture(e.pointerId); }); g.addEventListener('pointermove', (e) => { if (x0 === null) return; const d = (e.clientX - x0) / K; far = Math.max(far, Math.abs(d)); const n = clamp(n0 - Math.round(d / 58), 1, 7); if (n !== want) days(n); }); g.addEventListener('pointerup', (e) => { if (x0 !== null && far < 8) { const r = g.getBoundingClientRect(), x = (e.clientX - r.x) / K; if (x < 120) days(clamp(want - 1, 1, 7)); else if (x > 282) days(clamp(want + 1, 1, 7)); } x0 = null; }); g.addEventListener('pointercancel', () => { x0 = null; }); g.addEventListener('keydown', (e) => { const d = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1 }[e.key]; if (d) { e.preventDefault(); days(clamp(want + d, 1, 7)); } }); }
const sl = (v) => { const w = $('#sl').clientWidth - 64; $('#sl button').style.transform = `translateX(${v * w}px)`; $('#sl .f').style.width = 54 + v * w + 'px'; $('#sl em').style.opacity = 1 - v * 1.7; };
{ const b = $('#sl button'); let x0 = null, v = 0, n = 0; const lock = () => { sl(1); feel('lock'); v = 0; setTimeout(() => { if (at === 'days') open('say'); }, 380); }; b.addEventListener('pointerdown', (e) => { x0 = e.clientX; b.setPointerCapture(e.pointerId); }); b.addEventListener('pointermove', (e) => { if (x0 === null) return; v = clamp((e.clientX - x0) / K / ($('#sl').clientWidth - 64)); sl(v); const m = Math.floor(v * 12); if (m !== n) { n = m; feel('tick'); } }); const end = () => { if (x0 === null) return; x0 = null; if (v > .84) lock(); else { sl(0); v = 0; } }; b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end); b.addEventListener('keydown', (e) => { if (e.key === 'Enter' || e.key === ' ' || e.key === 'ArrowRight') { e.preventDefault(); lock(); } }); }

const NAV = [['wel', 'First open'], ['yrs', 'One question'], ['hea', 'Apple Health'], ['days', 'How often'], ['say', 'Say how you train'], ['plan', 'The week'], ['homeA', 'Home'], ['homeA-done', 'Home, after'], ['homeB', 'Home, second idea'], ['cnt', 'Three, two, one'], ['week', 'Your week']];
$('#nav').innerHTML = NAV.map((x) => `<button data-k="${x[0]}">${x[1]}</button>`).join(''); $('#nav').addEventListener('click', (e) => { const b = e.target.closest('button'); if (!b) return; const k = b.dataset.k; done = k === 'homeA-done' || k === 'week'; open(k.replace('-done', '')); });

const T0 = performance.now(); let last = T0;
function frame(t) {
  const dt = Math.min(.05, (t - last) / 1000), T = (t - T0) / 1000; last = t;
  if (!SHOT) { if (at === 'week') drawNum(T); if (at === 'homeA' && (gt > 0 || gv > .001)) { gv += (gt - gv) * Math.min(1, dt * 7); drawSand(T); }
    const rate = { wel: 4, hea: 1.5, week: 3, days: 2 }[at] || 0; if (!calm && R() < rate * dt) ember(60 + R() * 282, (at === 'week' ? 250 : at === 'days' ? AH * .9 : 440) - R() * 60, (R() - .5) * 10, -12 - R() * 22, 3 + R() * 3); }
  ax.setTransform(DP, 0, 0, DP, 0, 0); ax.clearRect(0, 0, 402, AH);
  A = A.filter((p) => (p.t += dt) < p.l); for (const p of A) { p.vx *= .985; p.vy = p.vy * .985 - 5 * dt; p.x += (p.vx + Math.sin(p.t * 2 + p.w) * 8) * dt; p.y += p.vy * dt; const f = p.t / p.l, a = Math.min(1, f * 7) * (1 - f) * .8; ax.fillStyle = `rgba(255,${160 - 70 * f | 0},${100 - 60 * f | 0},${a.toFixed(3)})`; ax.beginPath(); ax.arc(p.x, p.y, p.s * (1 - f * .4), 0, 7); ax.fill(); }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
window.__open = (n, o) => { if (o && 'done' in o) done = o.done; return open(n, o); };
Promise.all([document.fonts.load('700 100px Inter'), document.fonts.ready]).then(() => { const h = location.hash.slice(1); if (!SHOT) { if (h === 'week') done = true; open(S[h] ? h : 'wel'); } root.dataset.ready = 1; });
}
