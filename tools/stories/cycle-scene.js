/* THE CYCLE FILM, on the stage of stage.html. window.cyc(t) puts everything where it is at t seconds.
   EVERY FEATURE HAS AN ANIMATION OF ITS OWN, on request, and they are clean: one thing moves at a time, and it eases. A film where pieces flew and the phone spun was "too much animations going on"; one where a card zoomed forward for every feature was "I don't want zoom in on all of them". So it opens on the ring by itself, with no card round it, drawing its days until it goes into the phone, and then:
     zoom: a card comes forward (only four)    near: the phone comes closer    ring: the ring comes off the glass and starts again    tiles: what is pressed comes out beside the phone
     rows: lines come out one at a time    drop: a line comes down from the top    tilt: the month stands up    dots, bars, line: the app's own drawing, across the screen    count: the ring comes out once it has ended and counts up the days to the next
   Black with the orange behind, never an orange page. The app itself is filmed by cycle-takes.js. */
const CYC = [
  ['ring', 'open', 'Train with', 'your cycle.', 'Every day of it, at a glance.'],
  ['start', 'zoom', 'Log it', 'in one press.', 'Right from your Home screen.'],
  ['log', 'ring', 'Your ring', 'starts again.', 'And your next period is worked out.'],
  ['feel', 'tiles', 'How heavy,', 'and how you feel.', 'Tap once for mild, again for strong.'],
  ['coach', 'zoom', 'Your coach', 'adjusts.', 'From what you logged, every time.'],
  ['hold', 'near', 'Your weights', 'hold steady.', 'No pushing for more on a hard day.'],
  ['rest', 'near', 'Rough day?', 'Take it off.', 'Your streak stays safe.'],
  ['end', 'count', 'When it ends,', 'just say so.', 'Pick the last day.'],
  ['soon', 'drop', 'A heads-up', 'the day before.', 'From your own last cycles.'],
  ['next', 'rows', 'Know what’s', 'coming.', 'Your next 7 days.'],
  ['pattern', 'dots', 'It spots', 'your patterns.', 'What comes back, and when.'],
  ['month', 'tilt', 'On your calendar,', 'with your workouts.', ''],
  ['week', 'near', 'Missed a day?', 'Go back to it.', 'Every day can be changed.'],
  ['strong', 'bars', 'See when you', 'lift strongest.', 'Your lifts through your cycle.'],
  ['graph', 'line', 'Every cycle,', 'on a graph.', 'Length, period, symptoms and training.'],
  ['list', 'near', 'Open any', 'past cycle.', 'How you felt and what you lifted.'],
  ['recap', 'zoom', 'Each cycle,', 'summed up.', 'When the next one starts.'],
  ['past', 'zoom', 'Just starting?', 'Add past periods.', 'Tap the day each one started.'],
  ['yours', 'rows', 'Set it up', 'around you.', 'Irregular, on birth control, or with a reminder.']
];
const AFTER = 4.0, LEAD = .12;
async function cycSetup(A, J, DAYS) {
  const cl = (x) => Math.max(0, Math.min(1, x)), sg = (t, a, b) => cl((t - a) / (b - a)), io = (x) => { x = cl(x); return x * x * x * (x * (x * 6 - 15) + 10); }, out = (x) => 1 - Math.pow(1 - x, 3), mix = (a, b, u) => a + (b - a) * u;
  let B = 0; const F = CYC.map(([n, kind, a, b, c]) => { const q = Object.assign({ n, kind, h: [a, b, c], a: B }, J[n]); B += q.s; q.b = B; q.back = q.back ? q.a - LEAD + q.back : q.b - .5; q.rect = q.rect.map((x, i, l) => x || l.slice(0, i).reverse().find(Boolean)); q.H = q.rect.map((x, i, l) => { let s = 0, k = 0; for (let j = Math.max(0, i - 9); j <= i; j++) { s += l[j][3]; k++; } return s / k + (q.foot || 0); }); return q; });
  window.CLEN = B + AFTER;
  const load = async (u) => { const m = new Image(); m.src = u; await m.decode(); return m; }, IM = {};
  const img = async (n, i) => { const k = n + i; if (IM[k]) return IM[k]; const l = Object.keys(IM); if (l.length > 4) delete IM[l[0]]; return IM[k] = await load('/__r/cy/' + n + '/' + String(i).padStart(3, '0') + '.jpg'); };
  const ph = PHONE3D(R); ph.setAccent('#ff6b35'); ph.group.rotation.order = 'ZXY'; root.add(ph.group);
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, bar = await load('/__r/bar-dark.png');
  const sc = canvas(1206, 2609), g = sc.getContext('2d'), st = new THREE.CanvasTexture(sc); st.encoding = THREE.sRGBEncoding; st.anisotropy = 8; ph.screen.material.map = st; ph.screen.material.needsUpdate = true;
  const loc = (x, y) => new THREE.Vector3(x / 402 - .5, 2.163 / 2 - y / 402, .004);
  const plane = (cv) => { const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, transparent: true, depthTest: false, depthWrite: false })); m.visible = false; root.add(m); return m; };
  const shc = canvas(256, 256); { const q = shc.getContext('2d'); q.filter = 'blur(22px)'; q.fillStyle = '#000'; q.fillRect(56, 56, 144, 144); }
  /* anything that comes off the glass: from where it lies on the phone to where it stands, u of the way, with a shadow under it */
  const place = (m, r, to, u, o, n) => { m.visible = o > .003; const z = m.sh || (m.sh = plane(shc)); z.visible = m.visible && u > .02 && !to.bare; if (!m.visible) return; m.material.opacity = o; m.renderOrder = n;
    const on = new THREE.Matrix4().multiplyMatrices(ph.group.matrixWorld, new THREE.Matrix4().compose(loc(r[0] + r[2] / 2, r[1] + r[3] / 2), new THREE.Quaternion(), new THREE.Vector3(r[2] / 402, r[3] / 402, 1))), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); on.decompose(p, q, s);
    m.position.set(mix(p.x, to.x || 0, u), mix(p.y, to.y, u), mix(p.z, to.z == null ? 420 : to.z, u)); m.quaternion.copy(q).slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler((to.t || 0) * -R3, (to.r || 0) * R3, 0)), cl(u)); m.scale.set(mix(s.x, to.w, u), mix(s.y, to.w * r[3] / r[2], u), 1);
    z.material.opacity = o * .7 * cl(u); z.renderOrder = n - .5; z.position.set(m.position.x, m.position.y - 22 * u, m.position.z - 30); z.quaternion.copy(m.quaternion); z.scale.set(m.scale.x * 1.42, m.scale.y * 1.5 + 50, 1); };
  const off = (m) => { m.visible = false; if (m.sh) m.sh.visible = false; };
  /* a piece of the app, still running, as a thing of its own */
  const POOL = [], piece = (i) => POOL[i] || (POOL[i] = plane(canvas(1206, 480)));
  const cut = (m, src, r, rad) => { const c = m.material.map.image, W = r[2] * 3, H = r[3] * 3, x = c.getContext('2d'); x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, c.width, c.height); x.save(); x.scale(c.width / W, c.height / H); x.beginPath(); x.roundRect(1, 1, W - 2, H - 2, rad * 3); x.clip(); x.fillStyle = '#141417'; x.fillRect(0, 0, W, H); x.drawImage(src, -r[0] * 3, -r[1] * 3); x.strokeStyle = 'rgba(255,255,255,.16)'; x.lineWidth = 3; x.beginPath(); x.roundRect(2, 2, W - 4, H - 4, rad * 3 - 1); x.stroke(); x.restore(); m.material.map.needsUpdate = true; };
  /* THE RING, drawn from the app's own: its days, colours and words */
  const rc = canvas(1180, 1180), rg = rc.getContext('2d'), ring = plane(rc), RI = J.ring.info, SEG = RI.seg.map((s) => ({ p: new Path2D(s.d), c: s.c, w: s.w, k: s.k })), LOGD = J.log.info;
  const ringDraw = (o) => { const K = 5; rg.setTransform(1, 0, 0, 1, 0, 0); rg.clearRect(0, 0, 1180, 1180); rg.setTransform(K, 0, 0, K, 0, 0); rg.lineCap = 'butt';
    SEG.forEach((s, i) => { const a = o.seg(i); if (a.o <= 0) return; rg.globalAlpha = a.o; rg.strokeStyle = s.c; rg.lineWidth = s.w * a.w; if (a.g > .02) { rg.shadowColor = s.k ? '#ff6b35' : '#fff'; rg.shadowBlur = 44 * a.g; } rg.stroke(s.p); rg.shadowBlur = 0; });
    rg.globalAlpha = o.dot == null ? 1 : o.dot; if (o.at != null) { const a = ((o.at + .5) / SEG.length) * 2 * Math.PI - Math.PI / 2, D = RI.dot; rg.beginPath(); rg.arc(118 + 104 * Math.cos(a), 118 + 104 * Math.sin(a), D.r, 0, 7); rg.fillStyle = D.f; rg.fill(); rg.strokeStyle = D.c; rg.lineWidth = D.w; rg.stroke(); }
    o.words.forEach((w, i) => { const q = RI.words[i]; rg.globalAlpha = o.wo; rg.font = q.f; rg.letterSpacing = q.ls === 'normal' ? '0px' : q.ls; rg.textAlign = 'center'; rg.textBaseline = 'middle'; rg.fillStyle = q.c; rg.fillText(w, 118, q.y + 1); }); rg.globalAlpha = 1; ring.material.map.needsUpdate = true; };
  /* the app's own drawing, across the screen */
  const ov = canvas(1080, 1920); ov.style.cssText = 'left:0;top:0;width:1080px;height:1920px'; document.body.insertBefore(ov, $('im')); const O = ov.getContext('2d');
  const txt = (t, x, y, f, c, al, o) => { O.globalAlpha = o; O.font = f + ' Inter'; O.letterSpacing = '-0.02em'; O.textAlign = al || 'left'; O.textBaseline = 'middle'; O.fillStyle = c; O.fillText(t, x, y); };
  const kc = canvas(1206, 1800), kg = kc.getContext('2d'), card = plane(kc);

  $('ic').src = '/' + A.icon; await $('ic').decode(); ending(Object.assign({}, A, { cta: '' })); const endW = $('es').firstChild;
  const halo = document.createElement('div'); halo.style.cssText = 'position:absolute;inset:0;background:radial-gradient(620px 760px at 50% 1150px,rgba(255,107,53,.62),rgba(236,82,30,.30) 38%,rgba(190,55,18,.10) 66%,transparent 84%)'; document.body.insertBefore(halo, $('ph'));
  ['rf', 'floor', 'pool'].forEach((i) => { $(i).style.display = 'none'; });
  const HEAD = F.map((f) => { say(f.h); const e = $('tx').firstChild.cloneNode(true); if (!f.h[2]) e.querySelectorAll('p').forEach((x) => x.remove()); const h = e.querySelector('h1'); h.style.whiteSpace = 'nowrap'; e.style.zIndex = 3; return { a: f.a, b: f.b, e, h }; });
  $('tx').innerHTML = ''; HEAD.forEach((h) => document.body.appendChild(h.e)); document.body.appendChild($('end')); document.body.appendChild($('gr'));
  HEAD.forEach((h) => { const r = document.createRange(); r.selectNodeContents(h.h); const w = r.getBoundingClientRect().width; if (w > 960) h.h.style.fontSize = parseFloat(getComputedStyle(h.h).fontSize) * 960 / w + 'px'; });

  /* one moment of a take, with the finger where it presses: a soft light that comes down, and one ring going out */
  const SOFT = { start: 8, feel: 5, rest: 10, week: 6, graph: 8, past: 6 }, FC = [canvas(1206, 2622), canvas(1206, 2622)];
  const frame = async (c, f, t) => { const x = c.getContext('2d'), u = t - f.a + LEAD, i = Math.max(0, Math.min(f.rect.length - 1, Math.round(u * 30))); x.globalAlpha = 1; x.drawImage(await img(f.n, i), 0, 0);
    /* where a press changes the whole page at once, what was there goes out softly instead of in a single frame */
    const len = SOFT[f.n]; if (len) for (const q of f.taps) { const b = Math.ceil(q.t * 30 - 1e-6) - 1, k = i - b; if (k > 0 && k < len) { x.globalAlpha = 1 - io(k / len); x.drawImage(await img(f.n, b), 0, 0); x.globalAlpha = 1; } }
    f.taps.forEach((q) => { const v = u - q.t; if (v < -.26 || v > .5) return; const r = v < 0 && q.r0 || q.r, X = (r[0] + r[2] / 2) * 3, Y = (r[1] + r[3] / 2) * 3, o = v < 0 ? sg(v, -.26, -.04) : 1 - sg(v, .04, .26); x.fillStyle = 'rgba(255,255,255,' + .3 * o + ')'; x.beginPath(); x.arc(X, Y, v < 0 ? mix(84, 58, sg(v, -.26, 0)) : 58, 0, 7); x.fill(); if (v > 0) { x.strokeStyle = 'rgba(255,190,160,' + .55 * (1 - sg(v, 0, .46)) + ')'; x.lineWidth = 5; x.beginPath(); x.arc(X, Y, 58 + 74 * out(sg(v, 0, .46)), 0, 7); x.stroke(); } });
    /* nothing runs under the clock */
    const w = x.createLinearGradient(0, 0, 0, 192); w.addColorStop(0, '#000'); w.addColorStop(.84, '#000'); w.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = w; x.fillRect(0, 0, 1206, 192); return i; };

  window.cyc = async (t) => {
    const bye = io(sg(t, B - .1, B + .8)), n = Math.max(0, F.findIndex((q) => t < q.b) < 0 ? F.length - 1 : F.findIndex((q) => t < q.b)), q = F[n], nx = F[n + 1], early = nx ? sg(t, nx.a - LEAD, nx.a) * .5 : 0, late = n ? .5 + sg(t, q.a, q.a + .2) * .5 : 1;
    /* the phone: one slow sway from start to finish; where a feature is near, it comes closer with its top where it was */
    const e = (a, d) => io(sg(t, q.a + a, q.a + a + d)), home = 1 - io(sg(t, q.b - .5, q.b - .04)), near = q.kind === 'near' ? e(.1, .8) * (1 - io(sg(t, q.b - .55, q.b))) : 0, first = q.kind === 'open' ? io(sg(t, 2.55, 3.65)) : 1;
    const yaw = 12 * Math.cos(t * 2 * Math.PI / 14.6) * (1 - .45 * near), S = 430 * (1 + .46 * near); ph.group.visible = bye < 1 && first > 0; ph.group.scale.setScalar(S); ph.group.rotation.set(-4 * R3, yaw * R3, yaw * .11 * R3); ph.group.position.set(0, 275 - 1.0815 * S + Math.sin(t * 1.1) * 5 - (1 - first) * 1500, 0); ph.group.updateMatrixWorld(true);
    /* the glass: one page fades into the next */
    const i = await frame(FC[0], q, t), hole = (R0) => { const x = FC[0].getContext('2d'); x.fillStyle = R0.card; x.fillRect((R0.at[0] - 4) * 3, (R0.at[1] - 5) * 3, (R0.at[2] + 8) * 3, (R0.at[3] + 9) * 3); };
    if (q.kind === 'open' && t < 3.7) hole(RI); const up = q.kind === 'ring' && t > q.a + .3 && t < q.b - .32; if (up) hole(LOGD); const cnt = q.kind === 'count' && t > q.a + 1.2 && t < q.b - .1; if (cnt) hole(q.info);
    g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, 1206, 2609);
    if (early > 0) { await frame(FC[1], nx, t); g.drawImage(FC[0], 0, 0); g.globalAlpha = io(early); g.drawImage(FC[1], 0, 0); } else if (late < 1) { await frame(FC[1], F[n - 1], t); g.drawImage(FC[1], 0, 0); g.globalAlpha = io(late); g.drawImage(FC[0], 0, 0); } else g.drawImage(FC[0], 0, 0);
    g.globalAlpha = 1; g.drawImage(bar, 0, 0, 1206, 1206 * bar.naturalHeight / bar.naturalWidth); st.needsUpdate = true;
    [ring, card, ...POOL].filter(Boolean).forEach(off); O.clearRect(0, 0, 1080, 1920); let dim = 0; const raw = await img(q.n, i), parts = q.parts[i] || [], bob = (k) => Math.sin(t * 1.5 + k) * 4;
    /* open: the ring by itself. A day at a time, a light on the day it has got to, the count in the middle; once round it is lit by one slow turn of light, says what is due, and goes into the phone as it comes up */
    if (q.kind === 'open' && t < 3.7) { const E = .062, B0 = -.15, N = SEG.length, z = (t - B0) / E, day = Math.max(1, Math.min(N, Math.floor(z) + 1)), full = N * E + B0, turn = (t - full) / .032;
      ringDraw({ seg: (k) => { const x = (z - k) / 7, y = (turn - k) / 9; return { o: mix(.13, 1, sg(x, 0, .35)), w: x > 0 && x < 1 ? mix(2.1, 1, out(x)) : y > 0 && y < 1 ? 1 + .55 * Math.sin(Math.PI * y) : 1, g: x > 0 && x < 1 ? 1 - x : y > 0 && y < 1 ? .8 * Math.sin(Math.PI * y) : 0 }; }, at: Math.max(0, Math.min(N - 1, z - .5)), words: t < full + .28 ? ['Cycle day', String(day), 'of ' + N] : RI.words.map((w) => w.t), wo: t < full + .28 ? sg(t, -.4, 0) * (1 - sg(t, full + .1, full + .28)) : sg(t, full + .28, full + .6) });
      const u = 1 - io(sg(t, 2.6, 3.68)); place(ring, RI.at, { y: -170, w: 830, z: 0, bare: 1 }, u, 1, 20); }
    /* ring: it comes off the glass, and as it is logged the light runs round and it is day 1 */
    if (up) { const a = q.a + .3, u = io(sg(t, a, a + .55)) * (1 - io(sg(t, q.b - .85, q.b - .34))), p0 = q.a - LEAD + .75, z = (t - p0) / .03, N = SEG.length, done = t > p0 + .16;
      ringDraw({ seg: (k) => { const x = (z - k) / 10, h = x > 0 && x < 1 ? Math.sin(Math.PI * x) : 0; return { o: 1, w: 1 + .9 * h, g: h }; }, at: (N - 1) * (1 - io(sg(t, p0, p0 + .95))), words: done ? LOGD.after : RI.words.map((w) => w.t), wo: done ? sg(t, p0 + .16, p0 + .45) : 1 - sg(t, p0, p0 + .16) }); place(ring, LOGD.at, { y: -180, w: 760, z: 60, bare: 1 }, u, 1, 20); dim = u; }
    /* count: the days to the next one light up after today, and the figure goes up with them */
    if (cnt) { const a = q.a + 1.2, u = io(sg(t, a, a + .55)) * (1 - io(sg(t, q.b - .58, q.b - .1))), N = SEG.length, W = q.info.words.map((w) => w.t), top = parseInt(W[1]), z = io(sg(t, a + .15, a + 1.1)), d0 = N - top; dim = u;
      ringDraw({ seg: (k) => { const x = k < d0 ? 1 : sg(z * top, k - d0, k - d0 + 1.5), h = k < d0 || z >= 1 ? 0 : Math.max(0, 1 - Math.abs(z * top - (k - d0)) / 3); return { o: mix(.35, 1, x), w: 1 + .7 * h, g: h }; }, at: d0 - 1, words: [W[0], Math.max(1, Math.round(top * z)) + ' days', W[2]], wo: 1 }); place(ring, q.info.at, { y: -180, w: 760, z: 60, bare: 1 }, u, 1, 20); }
    /* tiles: what you press comes out and stays beside the phone */
    if (q.kind === 'tiles') { const AT = [[.95, 352, 130], [1.45, -352, 10], [2.3, 352, -150]]; AT.forEach((z, k) => { const p = parts[k]; if (!p) return; const r = [p[0] + 4, p[1] - 7, p[2] - 8, p[3] + 12], u = e(z[0], .62) * home, m = piece(k), back = q.parts.slice(Math.max(0, i - 8), i + 1).map((l) => l[k]).filter(Boolean), from = [r[0], back.reduce((a, l) => a + l[1], 0) / back.length - 7, r[2], r[3]]; if (u <= 0) return; cut(m, raw, r, 18); place(m, from, { x: z[1], y: z[2] + bob(k * 2), w: 214, z: 120, r: z[1] > 0 ? -7 : 7 }, u, 1, 20 + k); }); }
    /* rows: a line at a time, one under the other; a switch that is pressed is pressed there too */
    if (q.kind === 'rows') { const L = q.n === 'yours', X = L ? 14 : 8, P = parts.map((p) => p && [p[0] - X, p[1] + (L ? -5 : 1), p[2] + 2 * X, p[3] + (L ? 10 : -2)]), G = L ? 172 : 206, N = L ? 4 : P.length; P.forEach((r, k) => { if (!r) return; const a = k === 3 && L ? 2.12 : .3 + k * .2, u = e(a, .62) * (1 - io(sg(t, q.b - .56 + k * .03, q.b - .1 + k * .03))), m = piece(k); if (u <= 0) return; cut(m, FC[0], r, 18); place(m, r, { y: -170 + ((N - 1) / 2 - k) * G + bob(k) * .6, w: 850 }, u, 1, 20 + k); }); dim = e(.2, .6) * home; }
    /* drop: it comes down from the top, as the day before it does */
    if (q.kind === 'drop') { const r = q.rect[i], u = e(.12, .75), d = 1 - io(sg(t, q.b - .56, q.b - .06)), m = piece(0); if (u > 0 && d > 0) { cut(m, raw, r, 18); place(m, r, { y: mix(270, 40, u) + bob(0), w: 860 }, d, sg(u, 0, .3), 20); } dim = u * d * .75; }
    /* tilt: the month lies back and stands up as its days are coloured in */
    if (q.kind === 'tilt') { const r = q.rect[i], u = e(.12, .85) * home, m = piece(9); if (!m.big) { m.big = 1; m.material.map.image.width = 1206; m.material.map.image.height = 1650; m.material.map.dispose(); } cut(m, raw, r, 20); place(m, r, { y: -205, w: 700, t: mix(52, 0, io(sg(t, q.a + .35, q.a + 1.35))) }, u, sg(u, 0, .05), 20); dim = u; }
    /* dots: her last cycles, a row each, a dot a day as the app draws them; a light goes across them and what comes back stays lit */
    if (q.kind === 'dots') { const L = DAYS.slice().reverse(), u = e(.1, .5) * home, SX = 33.4, X0 = 540 - 14.5 * SX, Y0 = 858, GY = 76, scan = (t - q.a - .75) / .042; dim = u; O.save();
      const HIT = [['cramps', [0, 1], 'Cramps'], ['energy', [13, 14], 'High energy'], ['cravings', [25], 'Cravings']];
      L.forEach((c, y) => { for (let d = 0; d < c.len; d++) { const v = out(sg(t, q.a + .15 + y * .06 + d * .009, q.a + .45 + y * .06 + d * .009)) * home, x = X0 + d * SX, Y = Y0 + y * GY, ov = c.len - 14, lit = HIT.some((h) => h[1].includes(d)) ? out(sg(scan, d, d + 7)) : 0, near = Math.max(0, 1 - Math.abs(scan - d) / 2.2) * (scan > -2 && scan < 32 ? 1 : 0); O.globalAlpha = v; O.fillStyle = d < c.pl ? '#b84c24' : Math.abs(d - ov) <= 1 ? '#ffb18f' : '#46464b'; O.shadowBlur = 0; O.beginPath(); O.arc(x, Y, 10.5 + 3 * near, 0, 7); O.fill(); if (near > 0) { O.globalAlpha = v * near * .5; O.fillStyle = '#fff'; O.fill(); } if (lit > 0) { O.globalAlpha = v * lit; O.fillStyle = '#ff6b35'; O.shadowColor = '#ff6b35'; O.shadowBlur = 26; O.beginPath(); O.arc(x, Y, 10.5 + 4 * lit, 0, 7); O.fill(); O.shadowBlur = 0; } } });
      HIT.forEach(([id, d, w], k) => { const v = io(sg(scan, d[d.length - 1] + 3, d[d.length - 1] + 13)) * home, x = X0 + (d[0] + d[d.length - 1]) / 2 * SX, y = Y0 + L.length * GY + 34, al = k === 0 ? 'left' : k === 2 ? 'right' : 'center', tx = k === 0 ? X0 - 11 : k === 2 ? X0 + 28.6 * SX : x; txt(w, tx, y + 14 * (1 - v), '600 38px', '#f5f5f7', al, v); txt(['During your period', 'Mid-cycle', 'Before your period'][k], tx, y + 48 + 14 * (1 - v), '400 28px', '#a1a1a8', al, v); }); O.restore(); }
    /* bars: how you lift through it, each bar growing from the middle with its figure counting */
    if (q.kind === 'bars') { const L = q.info, u = home, X = 620, U = 34; dim = e(.1, .5) * u; O.save(); L.forEach((b, k) => { const v = +b.v.replace('\u2212', '-').replace('%', '').replace('+', '') || 0, a = e(.2 + k * .13, .45) * u, w = io(sg(t, q.a + .6 + k * .17, q.a + 1.5 + k * .17)), y = 850 + k * 150, len = Math.abs(v) * U * w, best = v > 0; O.globalAlpha = a; O.fillStyle = b.c; O.beginPath(); O.arc(86, y, 13, 0, 7); O.fill(); txt(b.n, 118, y, '560 39px', '#f5f5f7', 'left', a); O.globalAlpha = a * .3; O.fillStyle = '#fff'; O.fillRect(X + 90 - 1.5, y - 44, 3, 88);
        if (len > 1) { O.globalAlpha = a; O.fillStyle = best ? '#ff6b35' : '#8a3d20'; if (best) { O.shadowColor = '#ff6b35'; O.shadowBlur = 34 * w; } O.beginPath(); O.roundRect(best ? X + 90 : X + 90 - len, y - 26, len, 52, 14); O.fill(); O.shadowBlur = 0; } const f = Math.round(v * w); txt((f > 0 ? '+' : f < 0 ? '\u2212' : '') + Math.abs(f) + '%', 1010, y, '650 44px', best ? '#ff8b5e' : '#a1a1a8', 'right', a); }); O.restore(); }
    /* line: the graph on its own, drawn across the screen, and the same line becoming the next one */
    if (q.kind === 'line') { const I = q.info, u = home, a = e(.15, .5) * u, dr = io(sg(t, q.a + .35, q.a + 1.25)), t1 = io(sg(t, q.a - LEAD + 1.55, q.a - LEAD + 2.1)), t2 = io(sg(t, q.a - LEAD + 2.3, q.a - LEAD + 2.85)), P = I.len.map((p, k) => [540 + (p[0] - 155) * 3.15, 1190 + (mix(mix(p[1], I.sx[k][1], t1), I.per[k][1], t2) - 63) * 4.6]); dim = a; O.save(); O.beginPath(); O.rect(0, 700, P[0][0] - 30 + (P[4][0] - P[0][0] + 60) * dr, 900); O.clip(); O.globalAlpha = a; O.strokeStyle = '#ff6b35'; O.lineWidth = 9; O.lineCap = 'round'; O.shadowColor = '#ff6b35'; O.shadowBlur = 36; O.beginPath(); O.moveTo(...P[0]); for (let k = 1; k < P.length; k++) { const m = (P[k - 1][0] + P[k][0]) / 2; O.bezierCurveTo(m, P[k - 1][1], m, P[k][1], ...P[k]); } O.stroke(); O.shadowBlur = 0;
      P.forEach((p, k) => { const v = out(sg(dr, k / 4 - .06, k / 4 + .1)); O.globalAlpha = a * v; O.fillStyle = '#fff'; O.beginPath(); O.arc(p[0], p[1], 15 * v, 0, 7); O.fill(); }); O.restore(); I.x.forEach((w, k) => txt(w, P[k][0], 1470, '400 30px', '#a1a1a8', k ? k === 4 ? 'right' : 'center' : 'left', a * out(sg(dr, k / 4 - .1, k / 4 + .1))));
      const C = [I.lenc.split('. ')[0].replace(/\.$/, '') + '.', I.sxc, I.perc], ca = [1 - sg(t1, 0, .5), sg(t1, .5, 1) * (1 - sg(t2, 0, .5)), sg(t2, .5, 1)]; C.forEach((w, k) => txt(w, 540, 1548, '500 35px', '#f5f5f7', 'center', a * ca[k]));
      const p = parts[0]; if (p) { const r = [p[0] - 8, p[1] - 8, p[2] + 16, p[3] + 16], m = piece(0); cut(m, FC[0], r, 24); place(m, r, { y: 190, w: 860 }, a, 1, 20); } }
    /* zoom: the card eases off the glass still running, and goes back */
    const v = q.kind === 'zoom' ? io(sg(t, q.a + .2, q.a + .86)) * (1 - io(sg(t, q.back, q.back + .46))) : 0;
    if (v > .001) { const r = [...q.rect[i].slice(0, 3), q.H[i]], W = Math.round(r[2] * 3), H = Math.min(1800, Math.round(r[3] * 3)); kg.setTransform(1, 0, 0, 1, 0, 0); kg.clearRect(0, 0, 1206, 1800); kg.save(); kg.scale(1206 / W, 1800 / H); kg.beginPath(); kg.roundRect(1, 1, W - 2, H - 2, 66); kg.clip(); kg.fillStyle = '#121215'; kg.fillRect(0, 0, W, H); kg.drawImage(FC[0], -r[0] * 3, -r[1] * 3); kg.strokeStyle = 'rgba(255,255,255,.17)'; kg.lineWidth = 3; kg.beginPath(); kg.roundRect(2, 2, W - 4, H - 4, 65); kg.stroke(); kg.restore(); card.material.map.needsUpdate = true;
      place(card, r, { y: -200, w: Math.min(860, 1000 * r[2] / r[3]), r: yaw * .3 }, v, cl(v * 12), 20); dim = v; }
    ph.screen.material.color.setScalar(mix(1, ['dots', 'bars', 'line', 'ring', 'count'].includes(q.kind) ? .02 : .3, dim));
    R.render(scene, cam); const c = $('ph').getContext('2d'); c.clearRect(0, 0, 1080, 1920); c.imageSmoothingQuality = 'high'; c.drawImage(cv, 0, 0, 1080, 1920); $('ph').style.opacity = 1 - bye; ov.style.opacity = 1 - bye;
    halo.style.opacity = (q.kind === 'open' ? mix(.34, .62, io(sg(t, 0, 2))) + .38 * io(sg(t, 2.6, 3.7)) : 1) * (.66 + .06 * Math.sin(t * 1.1)) * (1 - .5 * bye); $('wall').style.opacity = 1 - .5 * bye;
    HEAD.forEach((h, k) => { const u = k ? out(sg(t, h.a + .02, h.a + .5)) : 1, z = k === HEAD.length - 1 ? io(sg(t, B - .1, B + .35)) : io(sg(t, h.b - .26, h.b + .02)), o = Math.min(u, 1 - z); h.e.style.opacity = o; h.e.style.transform = 'translateY(' + (1 - u) * 18 + 'px)'; h.e.style.visibility = o > .002 ? '' : 'hidden'; });
    { const E0 = B + .55, u = out(sg(t, E0, E0 + .8)), k = out(sg(t, E0 + 1.1, E0 + 1.8)); $('end').style.visibility = u > 0 ? 'visible' : 'hidden'; lock(A, io(sg(t, E0 + .5, E0 + 1.4)), (1 - u) * 30, u); endW.style.opacity = k; endW.style.transform = 'translateY(' + (1 - k) * 18 + 'px)'; }
  };
}
