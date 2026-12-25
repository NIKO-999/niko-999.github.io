/* THE CYCLE FILM, on the stage of stage.html. window.cyc(t) puts everything where it is at t seconds.
   IT IS THE APP THAT MOVES, on request: "make sure it's still looking like the app, so we just really want to showcase all of the features". A first cut lifted a few flat cards ("pretty boring ... doesn't seem like it does much"); a second built the days and the bars as solid blocks, and stopped looking like Solva. So here every card, icon, ring and page is cut out of the real app (cycle-app.js, cycle-pages.js), and the energy is in how they come and go: the drop, the page flooding Ember, the phone turning right round between features. */
const CYC = { LEN: 32.6 };
async function cycSetup(A, J, FR) {
  const T3 = THREE, V = (x, y, z) => new T3.Vector3(x, y, z), PI = Math.PI, PG = J.pages;
  const cl = (x) => Math.max(0, Math.min(1, x)), sg = (t, a, b) => cl((t - a) / (b - a)), io = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, out = (x) => 1 - Math.pow(1 - x, 4), inn = (x) => x * x * x, mix = (a, b, u) => a + (b - a) * u;
  const spring = (x, f = 8.5, d = 5.5) => x <= 0 ? 0 : x >= 1.6 ? 1 : 1 - Math.exp(-d * x) * Math.cos(f * x), rnd = (() => { let s = 11; return () => (s = (s * 16807) % 2147483647) / 2147483647; })();
  const lin = (h) => new T3.Color(h).convertSRGBToLinear(), EM = '#ff6b35';

  /* ---- the props have a room of their own: soft white above, Ember from the sides, so a dark thing has bright edges ---- */
  const S3 = new T3.Scene(), W = new T3.Group(); S3.add(W);
  { const e = new T3.Scene(), pan = (c, k, w, h, p) => { const m = new T3.Mesh(new T3.PlaneGeometry(w, h), new T3.MeshBasicMaterial({ color: lin(c).multiplyScalar(k), side: T3.DoubleSide })); m.position.copy(p); m.lookAt(0, 0, 0); e.add(m); };
    pan('#ffffff', 3, 7, 2.4, V(-2, 8, 4)); pan('#ffb597', 1.7, 1.6, 9, V(9, 1, 2)); pan('#ff5a22', 2.6, 1.6, 9, V(-9, 0, 0)); pan('#ff5a22', 1.2, 9, 1.6, V(0, -8, 3)); pan('#ffffff', .28, 5, 5, V(1, 2, 10));
    const g = new T3.PMREMGenerator(R), rt = g.fromScene(e, .03, .1, 50); S3.environment = rt.texture; g.dispose(); }
  const key = new T3.DirectionalLight(0xffffff, .8); key.position.set(-400, 900, 1100); S3.add(key); S3.add(new T3.AmbientLight(0xffffff, .1));
  const phys = (c, o) => new T3.MeshPhysicalMaterial(Object.assign({ color: lin(c), metalness: .05, roughness: .3, clearcoat: 1, clearcoatRoughness: .12, envMapIntensity: .7, transparent: true }, o));
  const glowT = (() => { const c = document.createElement('canvas'); c.width = c.height = 256; const q = c.getContext('2d'), g = q.createRadialGradient(128, 128, 0, 128, 128, 128); g.addColorStop(0, 'rgba(255,255,255,1)'); g.addColorStop(.25, 'rgba(255,255,255,.45)'); g.addColorStop(1, 'rgba(255,255,255,0)'); q.fillStyle = g; q.fillRect(0, 0, 256, 256); return new T3.CanvasTexture(c); })();
  const glow = (c) => { const m = new T3.Mesh(new T3.PlaneGeometry(1, 1), new T3.MeshBasicMaterial({ map: glowT, color: lin(c), transparent: true, blending: T3.AdditiveBlending, depthWrite: false, toneMapped: false })); W.add(m); m.visible = false; return m; };

  /* ---- the drop, and what it breaks into ---- */
  const dp = []; for (let i = 0; i <= 40; i++) { const u = i / 40, y = mix(-1, 1.55, u), r = u < .4 ? Math.sqrt(Math.max(0, 1 - y * y)) : Math.pow(Math.cos((u - .392) / .608 * PI / 2), 1.35); dp.push(new T3.Vector2(Math.max(.0001, r), y)); }
  const drop = new T3.Mesh(new T3.LatheGeometry(dp, 56), phys(EM, { roughness: .08, emissive: lin('#d23a0c'), emissiveIntensity: .3, envMapIntensity: 1, side: T3.DoubleSide })); W.add(drop);
  const bits = Array.from({ length: 70 }, (_, i) => { const a = rnd() * 2 * PI, v = 500 + rnd() * 1500; const m = new T3.Mesh(new T3.SphereGeometry(1, 18, 14), drop.material); W.add(m); return { m, vx: Math.cos(a) * v * .75, vy: 300 + Math.abs(Math.sin(a)) * v, vz: (rnd() - .3) * 900, r: 5 + Math.pow(rnd(), 3) * 26 }; });
  const wave = new T3.Mesh(new T3.TorusGeometry(1, .035, 16, 120), new T3.MeshBasicMaterial({ color: lin('#ff9a6b'), transparent: true, toneMapped: false })); W.add(wave); const burst = glow(EM);


  /* ---- the phone, the app on it ---- */
  const IM = {}, img = async (n) => { if (typeof n === 'number') n = String(Math.max(0, Math.min(FR - 1, n))).padStart(3, '0') + '.jpg'; if (IM[n]) return IM[n]; const m = new Image(); m.src = '/__r/cyc/' + n; await m.decode(); const k = Object.keys(IM).filter((q) => q.endsWith('.jpg')); if (k.length > 6) delete IM[k[0]]; return IM[n] = m; };
  const ph = PHONE3D(R); ph.setAccent(EM); ph.group.rotation.order = 'ZXY'; root.add(ph.group);
  const sc = document.createElement('canvas'); sc.width = 1206; sc.height = 2609; const g = sc.getContext('2d'), st = new T3.CanvasTexture(sc); st.encoding = T3.sRGBEncoding; st.anisotropy = 8; ph.screen.material.map = st; ph.screen.material.needsUpdate = true;
  const bar = new Image(); bar.src = '/__r/bar-dark.png'; await bar.decode();
  const loc = (x, y, z) => V(x / 402 - .5, 2.163 / 2 - y / 402, z || .004), TAP = J.taps, RA = J.ring.at, fr = (t) => Math.round((t - J.T0) * 30);

  /* ---- a piece of the app that comes off the glass ---- */
  const tex = (cv) => { const t = new T3.CanvasTexture(cv); t.encoding = T3.sRGBEncoding; t.anisotropy = 8; return t; };
  const shc = document.createElement('canvas'); shc.width = shc.height = 256; { const q = shc.getContext('2d'); q.filter = 'blur(22px)'; q.fillStyle = '#000'; q.fillRect(56, 56, 144, 144); } const sht = tex(shc);
  const plane = (map, deep) => { const m = new T3.Mesh(new T3.PlaneGeometry(1, 1), new T3.MeshBasicMaterial({ map, toneMapped: false, transparent: true, depthTest: !!deep, depthWrite: false, side: T3.DoubleSide })); m.visible = false; root.add(m); return m; };
  const card = (im, r, rad, o = {}) => { const c = document.createElement('canvas'), K = 3, W2 = Math.round(r[2] * K), H = Math.round(r[3] * K); c.width = W2; c.height = H; const q = c.getContext('2d');
    const face = (u) => { q.globalAlpha = 1; q.clearRect(0, 0, W2, H); q.save(); q.beginPath(); q.roundRect(0, 0, W2, H, rad * K); q.clip(); q.fillStyle = o.bg || '#141417'; q.fillRect(0, 0, W2, H); if (u < 1) { q.globalAlpha = .22; q.drawImage(im, -r[0] * K, -r[1] * K); q.globalAlpha = 1; const L = o.lines || 1, h = H / L; for (let i = 0; i < L; i++) { const v = cl(u * (L + 1.2) - i * 1) / 1; if (v <= 0) continue; q.save(); q.beginPath(); q.rect(0, i * h, W2 * Math.min(1, v), h + 1); q.clip(); q.fillStyle = o.bg || '#141417'; q.fillRect(0, i * h, W2, h + 1); q.drawImage(im, -r[0] * K, -r[1] * K); q.restore(); } } else q.drawImage(im, -r[0] * K, -r[1] * K); q.restore(); q.strokeStyle = o.edge || 'rgba(255,255,255,.17)'; q.lineWidth = o.edge ? 7 : 3; const n = q.lineWidth / 2; q.beginPath(); q.roundRect(n, n, W2 - n * 2, H - n * 2, rad * K - n); q.stroke(); };
    face(1); const t = tex(c), m = plane(t, o.deep); m.r = r; m.u = 1; m.reveal = (u) => { u = Math.round(u * 60) / 60; if (u === m.u) return; m.u = u; face(u); t.needsUpdate = true; }; return m; };
  /* from where it lies on the glass (u 0) to in front of you (u 1) */
  const place = (m, f, u, o, n) => { m.visible = o > .003; if (m.sh) m.sh.visible = false; if (!m.visible) return; m.material.opacity = o; m.renderOrder = n; const r = m.r;
    const on = new T3.Matrix4().multiplyMatrices(ph.group.matrixWorld, new T3.Matrix4().compose(loc(r[0] + r[2] / 2, r[1] + r[3] / 2, .006), new T3.Quaternion(), V(r[2] / 402, r[3] / 402, 1))), p = V(), q = new T3.Quaternion(), s = V(); on.decompose(p, q, s); const fq = new T3.Quaternion().setFromEuler(new T3.Euler(-(f.t || 0) * R3, (f.r || 0) * R3, -(f.l || 0) * R3, 'ZXY')), w = f.w;
    m.position.set(mix(p.x, f.x, u), mix(p.y, f.y, u), mix(p.z, f.z == null ? 420 : f.z, u)); m.quaternion.copy(q).slerp(fq, cl(u)); if (f.flip) m.quaternion.multiply(new T3.Quaternion().setFromAxisAngle(V(f.fy ? 0 : 1, f.fy ? 1 : 0, 0), f.flip)); m.scale.set(mix(s.x, w, u), mix(s.y, w * r[3] / r[2], u), 1);
    /* seen from behind it is a plain dark card, never backwards words */
    if (m !== ring && m !== disc) m.material.color.setScalar(V(0, 0, 1).applyQuaternion(m.quaternion).z < 0 ? 0 : 1);
    if (m.material.depthTest) return; const h = m.sh || (m.sh = plane(sht)); h.visible = u > .02; h.material.opacity = o * .62 * cl(u); h.renderOrder = n - .5; h.position.set(m.position.x, m.position.y - 26 * cl(u), m.position.z - 30); h.quaternion.copy(m.quaternion); h.scale.set(m.scale.x * 1.42, m.scale.y * 1.7 + 60, 1); };
  const hide = (m) => { m.visible = false; if (m.sh) m.sh.visible = false; };

  /* ---- the ring, drawn from the app's own: its paths, colours and words ---- */
  const rc = document.createElement('canvas'); rc.width = rc.height = 1180; const rg = rc.getContext('2d'), ring = plane(tex(rc)), SEG = J.ring.seg.map((s) => ({ p: new Path2D(s.d), c: s.c, w: s.w, k: s.k })); ring.r = RA;
  const dc = document.createElement('canvas'); dc.width = dc.height = 900; { const q = dc.getContext('2d'); q.fillStyle = J.ring.card; q.beginPath(); q.arc(450, 450, 446, 0, 7); q.fill(); q.strokeStyle = 'rgba(255,255,255,.17)'; q.lineWidth = 3; q.stroke(); } const disc = plane(tex(dc)); disc.r = RA;
  const ringDraw = (o) => { const K = 5; rg.setTransform(1, 0, 0, 1, 0, 0); rg.clearRect(0, 0, 1180, 1180); rg.setTransform(K, 0, 0, K, 0, 0); rg.lineCap = 'butt';
    SEG.forEach((s, i) => { const a = o.seg(i); if (a.o <= 0) return; rg.globalAlpha = a.o; rg.strokeStyle = s.c; rg.lineWidth = s.w * a.w; if (a.g > .02) { rg.shadowColor = s.k ? '#ff6b35' : '#fff'; rg.shadowBlur = 46 * a.g; } rg.stroke(s.p); rg.shadowBlur = 0; });
    rg.globalAlpha = 1; if (o.at != null) { const a = ((o.at + .5) / SEG.length) * 2 * Math.PI - Math.PI / 2, D = J.ring.dot; rg.beginPath(); rg.arc(118 + 104 * Math.cos(a), 118 + 104 * Math.sin(a), D.r, 0, 7); rg.fillStyle = D.f; rg.fill(); rg.strokeStyle = D.c; rg.lineWidth = D.w; rg.stroke(); }
    o.words.forEach((w, i) => { const q = J.ring.words[i]; rg.globalAlpha = o.wo == null ? 1 : o.wo; rg.font = q.f; rg.letterSpacing = q.ls === 'normal' ? '0px' : q.ls; rg.textAlign = 'center'; rg.textBaseline = 'middle'; rg.fillStyle = q.c; rg.fillText(w, 118, q.y - RA[1] + 1); }); rg.globalAlpha = 1; ring.material.map.needsUpdate = true; };

  /* ---- the icons, each on its own piece of the sheet ---- */
  const PICK = ['Heavy', 'Cramps', 'Tired'], up = TAP.filter((q) => q.up), dy = up[0].up[1] - up[0].r[1], im0 = await img(fr(8.55)), im1 = await img(fr(9.6)), tiles = [];
  for (const [i, r] of J.tiles.entries()) { const n = r[4], pk = PICK.findIndex((w) => n.startsWith(w)), md = n.startsWith('Medium'), im = md ? im1 : im0, o = md ? dy : 0, a = card(im, [r[0] - 15, r[1] - 12 + o, 86, 104], 24, { deep: true }); let b = null; if (pk >= 0) { const q = up[pk]; b = card(await img(fr(q.t + .8)), [q.up[0] + 1.5, q.up[1] - 8, 86, pk ? 112 : 104], 24, { edge: 'rgba(255,255,255,.9)' }); } tiles.push({ a, b, pk, i }); }
  const CR = [J.coach[0] - 8, J.coach[1] - 10, J.coach[2] + 16, J.coach[3] + 18], coach = card(await img(fr(12.4)), CR, 24, { lines: 6 });
  const pg = async (n) => img('p-' + n + '.png'), pad = (r, x, y) => [r[0] - x, r[1] + (y || 1), r[2] + x * 2, r[3] - 2 * (y || 1)];
  const P = { next: await pg('patterns'), history: await pg('history'), strong: await pg('strong'), list: await pg('list'), month: await pg('month'), past0: await pg('past0'), past1: await pg('past1'), past2: await pg('past2'), past3: await pg('past3'), recap: await pg('recap'), ring: await img(fr(15.9)) };
  const wk = await img(fr(18)), next = J.rows.map((q) => card(wk, pad(q, 8), 20)), pat = PG.patterns.rows.map((q) => card(P.next, pad(q, 8), 20)), str = PG.strong.rows.map((q, i) => card(P.strong, [q[0] - 8, q[1] + .5, q[2] + 16, q[3] - 1], 12, i === 3 ? { edge: EM } : {})), his = PG.list.rows.slice(0, 6).map((q) => card(P.list, pad(q, 8), 20)), mc = card(P.month, PG.month.card.find((q) => q[3] > 450), 24), rq = PG.recap.card.concat(PG.recap.all).filter((q) => q[2] > 200 && q[2] < 402).sort((a, b) => b[3] - a[3])[0], rec = card(P.recap, rq, 28);

  /* ---- the page: words, colour ---- */
  $('ic').src = '/' + A.icon; await $('ic').decode(); ending(Object.assign({}, A, { cta: '' })); const endW = $('es').firstChild;
  ['rf', 'floor', 'pool'].forEach((i) => { $(i).style.display = 'none'; });
  /* the features, and when each is on: from, to, the words, 1 for an Ember page */
  const SEC = [['ring', 0, 4.2, ['Train with', 'your cycle.', 'Every day of it, counted.']], ['log', 4.2, 6.95, ['Log it', 'in one press.', 'Your ring starts again at day 1.'], 1], ['feel', 6.95, 10.75, ['Tell it', 'how you feel.', 'Tap what fits today.'], 1], ['coach', 10.75, 13.75, ['Your coach', 'adjusts.', 'From what you logged, every time.']], ['next', 13.75, 16.35, ['Know what\u2019s', 'coming.', 'Your next 7 days.'], 1], ['pat', 16.35, 18.35, ['Spot your', 'patterns.', 'What shows up, and when.']], ['strong', 18.35, 20.85, ['See when you\u2019re', 'strongest.', 'Your lifts, through your cycle.'], 1], ['month', 20.85, 23.05, ['On the same', 'calendar.', 'Your period beside your workouts.']], ['list', 23.05, 25.45, ['Every cycle,', 'kept.', 'Six months at a glance.'], 1], ['past', 25.45, 27.95, ['Add past', 'periods.', 'Tap the day each one started.']], ['recap', 27.95, 30.0, ['A recap', 'of every cycle.', 'It comes up when a new one starts.'], 1]], END = 30.0;
  const add = (css) => { const e = document.createElement('div'); e.style.cssText = 'position:absolute;inset:0;' + css; document.body.insertBefore(e, $('ph')); return e; }, EMB = 'background:radial-gradient(1100px 1000px at 50% 58%,#ff8350,#ff6b35 46%,#ea4f1d)', BLK = 'background:radial-gradient(760px 620px at 50% 1180px,rgba(255,107,53,.30),rgba(224,74,28,.12) 45%,transparent 74%),#070607';
  const field = SEC.map((s, i) => i && !!s[4] !== !!SEC[i - 1][4] ? { t: s[1], e: add(s[4] ? EMB : BLK) } : null).filter(Boolean).concat({ t: END, e: add(BLK) });
  const HEAD = SEC.map(([, a, b, h, k]) => { say(h); const e = $('tx').firstChild.cloneNode(true); e.style.zIndex = 3; return { a, b, e, k }; });
  $('tx').innerHTML = ''; HEAD.forEach((h) => document.body.appendChild(h.e)); document.body.appendChild($('end')); document.body.appendChild($('gr'));
  HEAD.forEach((h) => { if (!h.k) return; h.e.querySelector('h1').style.color = '#fff'; h.e.querySelector('h1 b').style.color = '#160805'; h.e.querySelector('p').style.color = '#46140a'; });
  const gc = document.createElement('canvas'); gc.width = 270; gc.height = 480;

  /* when each press in the app's own film happens here */
  const PRESS = [4.95, 7.05, 8.25, 8.95, 9.6], MAP = [[3.4, 3.7], [4.95, 4.7], [7.05, 7.5], [8.25, 8.75], [8.95, 9.75], [9.6, 10.75], [10.75, 12.1], [13.75, 12.1]], F = (t) => { let i = 0; while (i < MAP.length - 2 && t >= MAP[i + 1][0]) i++; return mix(MAP[i][1], MAP[i + 1][1], cl((t - MAP[i][0]) / (MAP[i + 1][0] - MAP[i][0]))); };
  const T = PG.past3.taps, PT = [[26.25, T.a], [26.7, T.prev], [27.2, T.b]], HIT = .84, LAND = 3.95, CRASH = 10.75;
  const view = (t) => t < 13.75 ? null : t < 16.35 ? wk : t < 18.35 ? P.next : t < 20.85 ? P.strong : t < 23.05 ? P.month : t < 25.45 ? P.list : t < 26.25 ? P.past0 : t < 26.7 ? P.past1 : t < 27.2 ? P.past2 : t < 27.95 ? P.past3 : P.ring;
  /* the phone turns right round between one feature and the next, and the app is on another page when it comes back */
  const TURN = [13.75, 16.35, 18.35, 20.85, 23.05, 25.45, 27.95], TW = .72;
  const sizeOf = (t) => { const k = [[3.0, -2100, 420], [LAND, -190, 420], [6.95, -190, 420], [7.5, -200, 392], [10.4, -200, 392], [11.2, -205, 400], [25.45, -205, 400], [26.0, -300, 520], [27.6, -300, 520], [28.2, -205, 400], [30.0, -205, 400], [30.7, -205, 250]]; let i = 0; while (i < k.length - 2 && t >= k[i + 1][0]) i++; const u = i ? io(sg(t, k[i][0], k[i + 1][0])) : out(sg(t, k[0][0], k[1][0])); return [mix(k[i][1], k[i + 1][1], u), mix(k[i][2], k[i + 1][2], u)]; };
  const dimOf = (t) => { let d = 1; [[5.0, 6.75, .2], [10.95, 13.5, .3], [14.2, 16.2, .28], [16.85, 18.2, .3], [18.85, 20.7, .28], [21.35, 22.9, .25], [23.5, 25.3, .25], [28.4, 30.4, .25]].forEach(([a, b, m]) => { d = Math.min(d, mix(1, m, io(sg(t, a, a + .4)) * (1 - io(sg(t, b, b + .3))))); }); return d; };
  const cards = (t, list, a, b, gap, pose, sty) => list.forEach((m, i) => { const s = a + i * gap, z = inn(sg(t, b + (list.length - 1 - i) * .035, b + .36 + (list.length - 1 - i) * .035)); if (t < s || z >= 1) return hide(m); const u = spring((t - s) / .82), f = pose(i); f.y += Math.sin(t * 1.6 + i) * 4; f.r = Math.sin(t * .9 + i * .4) * 3.5; if (sty === 'flip') f.flip = (1 - cl((t - s) / .5)) * -PI * .95; if (sty === 'side') { f.x += (1 - out(sg(t, s, s + .55))) * (i % 2 ? 900 : -900); f.l = (1 - cl(u)) * (i % 2 ? 14 : -14); } if (sty === 'spin') { f.flip = (1 - out(sg(t, s, s + .8))) * PI * 2; f.fy = 1; } f.w *= 1 - .5 * z; m.reveal(sty === 'wipe' || sty === 'side' || sty === 'read' ? io(sg(t, s + .2, s + (sty === 'read' ? 1.9 : .85))) : 1); place(m, f, u * (1 - z * .6), 1 - z, 26 + i); });

  window.cyc = async (t) => {
    /* the drop hangs, falls, and breaks into the days */
    { const h = out(sg(t, -.25, .42)), u = sg(t, .42, HIT), y = mix(mix(330, 292, h), -190, u * u), s = 74 * mix(.45, 1, h), sq = 1 + .16 * Math.sin(h * PI) + .55 * u; drop.visible = t < HIT; drop.position.set(0, y, 60); drop.scale.set(s / Math.sqrt(sq), s * sq, s / Math.sqrt(sq)); drop.rotation.y = t * 3; }
    const splash = (T0, y, k) => { const v = t - T0, w = sg(t, T0, T0 + .75); if (v <= 0 || v > 1.5) return false; bits.forEach((b) => { b.m.visible = true; b.m.position.set(b.vx * v * k, y + b.vy * v * k - 2300 * v * v, 80 + b.vz * v); b.m.scale.setScalar(b.r * (1 - .6 * sg(v, .5, 1.4))); }); if (w < 1) { wave.visible = burst.visible = true; wave.position.set(0, y, 0); wave.scale.setScalar(60 + 640 * out(w)); wave.material.opacity = 1 - w; burst.position.set(0, y, 10); burst.scale.setScalar(500 + 1500 * out(w)); burst.material.opacity = .85 * (1 - w); } return true; };
    bits.forEach((b) => { b.m.visible = false; }); wave.visible = burst.visible = false; splash(HIT, -190, 1); splash(CRASH, -230, 1); splash(30.35, -50, .9);

    /* the phone */
    const [py, pk] = sizeOf(t); let yaw = -12 * Math.cos((t - 4) * .75) + (t < LAND ? -250 * (1 - out(sg(t, 3.0, LAND + .25))) : 0); TURN.forEach((T0, i) => { yaw += (i % 2 ? -1 : 1) * 360 * io(sg(t, T0 - TW / 2, T0 + TW / 2)); }); yaw += 200 * inn(sg(t, 30.0, 30.6));
    const jolt = PRESS.concat(PT.map((q) => q[0])).reduce((a, p) => a + (t > p ? Math.exp(-(t - p) * 9) * Math.sin((t - p) * 26) : 0), 0);
    ph.group.visible = t > 3.0 && t < 30.6; ph.group.scale.setScalar(pk * (1 - .018 * Math.abs(jolt))); ph.group.rotation.set(-(5 + 3.2 * jolt + 3 * Math.sin(t * .6)) * R3, yaw * R3, -(2 * Math.sin(t * .7)) * R3); ph.group.position.set(0, py, 0); ph.group.updateMatrixWorld(true); ph.screen.material.color.setScalar(dimOf(t));
    const pop = t > 4.95 && t < 6.85;
    if (ph.group.visible) { const v = view(t); g.setTransform(1, 0, 0, 1, 0, 0); g.drawImage(v || await img(fr(F(Math.max(3.4, t)))), 0, 0); if (t < LAND || pop) { g.fillStyle = J.ring.card; g.fillRect((RA[0] - 4) * 3, (RA[1] - 6) * 3, (RA[2] + 8) * 3, (RA[3] + 10) * 3); } g.drawImage(bar, 0, 0, 1206, 1206 * bar.naturalHeight / bar.naturalWidth);
      PRESS.map((p, i) => [p, [TAP[i].r[4], TAP[i].r[5], TAP[i].r[6], TAP[i].r[7]]]).concat(PT).forEach(([p, r]) => { const u = t - p; if (u < -.26 || u > .5) return; const x = (r[0] + r[2] / 2) * 3, y = (r[1] + r[3] / 2) * 3; g.fillStyle = 'rgba(255,255,255,' + .42 * (u < 0 ? sg(u, -.26, -.04) : 1 - sg(u, .05, .28)) + ')'; g.beginPath(); g.arc(x, y, u < 0 ? mix(104, 62, sg(u, -.26, 0)) : 62, 0, 7); g.fill(); if (u > 0) { g.strokeStyle = 'rgba(255,176,143,' + .8 * (1 - sg(u, 0, .5)) + ')'; g.lineWidth = 10; g.beginPath(); g.arc(x, y, 60 + 210 * out(sg(u, 0, .5)), 0, 7); g.stroke(); } }); st.needsUpdate = true; }

    /* the ring: it bursts out of the drop, counts the cycle round, goes into the phone; a press lifts it and starts it again */
    if (t > HIT && t < LAND) { const B = 1.15, E = 1.55 / 28, n = Math.min(27, Math.floor((t - B) / E)), done = t > 2.95, u = io(sg(t, 3.05, LAND)), go = spring((t - HIT) / .8, 8, 5); ringDraw({ seg: (i) => { const x = (t - B - i * E) / .5; return { o: x < 0 ? .3 : 1, w: x < 0 ? .7 : x > 1 ? 1 : mix(2.7, 1, out(x)), g: x < 0 || x > 1 ? 0 : 1 - x }; }, at: Math.max(0, Math.min(27, (t - B) / E - .5)), words: done ? J.ring.words.map((w) => w.t) : ['Cycle day', String(Math.max(1, n + 1)), 'of 28'], wo: done ? sg(t, 2.95, 3.12) : Math.min(sg(t, HIT + .15, HIT + .35), 1 - sg(t, 2.8, 2.93)) });
      place(ring, { x: 0, y: -190, w: 860 * go, z: 0, t: mix(58, 0, out(sg(t, HIT, 2.6))), l: mix(-70, 0, out(sg(t, HIT, 2.2))), r: Math.sin(t * 1.4) * 9 }, 1 - u, 1, 20); if (ring.sh) ring.sh.visible = false; }
    else if (pop) { const u = Math.min(1.04, spring((t - 4.95) / .9, 8, 7.5)) * (1 - io(sg(t, 6.4, 6.85))), z = (t - 5.12) / .05; ringDraw({ seg: (i) => { const x = (z - i) / 9, q = x > 0 && x < 1 ? Math.sin(PI * x) : 0; return { o: 1, w: 1 + 1.3 * q, g: q }; }, at: t < 5.12 ? 27 : 27 * (1 - out(sg(t, 5.12, 5.8))), words: t < 5.22 ? J.ring.words.map((w) => w.t) : J.after, wo: t < 5.22 ? 1 - sg(t, 5.08, 5.22) : sg(t, 5.22, 5.42) }); const f = { x: 0, y: -190, w: 760, r: 8 * Math.sin(t * 2), t: 3 }; place(disc, Object.assign({}, f, { w: 880, z: 412 }), u, cl(u * 3), 18); place(ring, f, u, 1, 20); if (ring.sh) ring.sh.visible = false; }
    else hide(ring);
    if (!pop) hide(disc);

    /* the icons go round the phone; the ones tapped light up and stay; then all three go into what the coach says */
    tiles.forEach((q) => { const b = 7.45 + q.i * .03, tp = q.pk < 0 ? 99 : PRESS[2 + q.pk] + .08, u = spring((t - b) / .85), go = q.pk < 0 ? inn(sg(t, 9.95 + (q.i % 4) * .05, 10.6 + (q.i % 4) * .05)) : 0; if (q.b) hide(q.b); if (t < b || t > (q.pk < 0 ? 10.8 : CRASH)) return hide(q.a);
      const th = q.i / 12 * 2 * PI + (t - 7.4) * 1.15, Rr = 372 * (1 + go * 3.2), x = Math.sin(th) * Rr, z = Math.cos(th) * 360, y = -200 + Math.sin(th + .6) * 230 + Math.sin(t * 2 + q.i) * 9, near = .5 + .5 * Math.cos(th);
      if (t < tp) { place(q.a, { x, y, z, w: 122 + 34 * near, r: Math.sin(th) * 30, l: Math.sin(t * 1.2 + q.i) * 5 }, u, 1, 10 + near * 5); q.a.material.color.setScalar(mix(.5, 1, near)); return; }
      hide(q.a); const h = spring((t - tp) / .75, 9, 5), H = [[336, 210], [-336, 10], [336, -230]][q.pk], c = inn(sg(t, 10.2, CRASH)); q.b.r = q.b.r; place(q.b, { x: mix(mix(x, H[0], h), 0, c), y: mix(mix(y, H[1], h) + Math.sin(t * 2.2 + q.pk * 2) * 9, -230, c), z: 400, w: mix(156, 208, h) * (1 - .4 * c), r: H[0] > 0 ? -9 : 9, l: (H[0] > 0 ? 5 : -5) + 30 * c, flip: (1 - out(sg(t, tp, tp + .55))) * PI * 2 + c * 5, fy: 1 }, 1, 1, 24 + q.pk); });
    cards(t, [coach], CRASH + .06, 13.35, 0, () => ({ x: 0, y: -170, w: 860 }), 'read');
    cards(t, next, 14.05, 15.95, .16, (i) => ({ x: 0, y: 110 - i * 188, w: 800 }), 'flip');
    cards(t, pat, 16.65, 17.95, .2, (i) => ({ x: 0, y: -70 - i * 212, w: 820 }), 'side');
    cards(t, str, 18.65, 20.45, .17, (i) => ({ x: 0, y: 70 - i * 132, w: i === 3 ? 850 : 800 }), 'wipe');
    cards(t, [mc], 21.15, 22.65, 0, () => ({ x: 0, y: -215, w: 716 }), 'spin');
    cards(t, his, 23.35, 25.05, .11, (i) => ({ x: 0, y: 216 - i * 171, w: 690 }), 'side');
    cards(t, [rec], 28.25, 29.65, 0, () => ({ x: 0, y: -215, w: 670 }), 'spin');

    /* the page changes colour from the middle out, off the press the first time */
    const pr = loc(TAP[0].r[0] + TAP[0].r[2] / 2, TAP[0].r[1] + 22).applyMatrix4(ph.group.matrixWorld), px = 540 + pr.x * 3400 / (3400 - pr.z), pyy = 960 - pr.y * 3400 / (3400 - pr.z);
    field.forEach((f, i) => { const s = i ? f.t - .12 : 4.95, r = 1950 * io(sg(t, s, s + .72)), x = i ? 540 : px, y = i ? 1160 : pyy; f.e.style.visibility = r > 0 ? '' : 'hidden'; f.e.style.clipPath = 'circle(' + r + 'px at ' + x + 'px ' + y + 'px)'; });
    HEAD.forEach((h, i) => { const a = i ? h.a + .12 : h.a, v = i ? out(sg(t, a, a + .45)) : 1, z = io(sg(t, h.b - .22, h.b)), o = Math.min(v, 1 - z); h.e.style.opacity = o; h.e.style.transform = 'translateY(' + ((1 - v) * 54 - z * 40) + 'px)'; h.e.style.visibility = o > .002 ? '' : 'hidden'; if (i === 1) { const u = sg(t, 5.2, 5.42), c = (a, b) => 'rgb(' + [0, 1, 2].map((k) => Math.round(mix(a[k], b[k], u))) + ')'; h.e.querySelector('h1 b').style.color = c([255, 107, 53], [22, 8, 5]); h.e.querySelector('p').style.color = c([161, 161, 168], [70, 20, 10]); } });
    /* the name */
    { const E0 = 30.35, u = spring((t - E0) / .8, 9, 6), v = out(sg(t, E0 + .75, E0 + 1.3)); $('end').style.visibility = t > E0 ? 'visible' : 'hidden'; lock(A, io(sg(t, E0 + .4, E0 + 1.1)), 0, cl(u * 3)); $('ic').style.transform = 'scale(' + Math.max(.01, u) + ')'; endW.style.opacity = v; endW.style.transform = 'translateY(' + (1 - v) * 40 + 'px)'; }
    $('wall').style.opacity = .3 + .7 * out(sg(t, HIT, HIT + .5));

    const c = $('ph').getContext('2d'); R.autoClear = false; R.clear(); R.render(scene, cam); R.clearDepth(); R.render(S3, cam); R.autoClear = true; c.globalCompositeOperation = 'source-over'; c.globalAlpha = 1; c.clearRect(0, 0, 1080, 1920); c.imageSmoothingQuality = 'high'; c.drawImage(cv, 0, 0, 1080, 1920);
    if (t < 3.2) { const q = gc.getContext('2d'); q.clearRect(0, 0, 270, 480); q.filter = 'blur(7px) saturate(1.4)'; q.drawImage(cv, 0, 0, 270, 480); q.filter = 'none'; c.globalCompositeOperation = 'lighter'; c.globalAlpha = .4; c.drawImage(gc, 0, 0, 1080, 1920); c.globalAlpha = 1; c.globalCompositeOperation = 'source-over'; }
  };
}
