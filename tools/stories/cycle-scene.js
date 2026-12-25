/* THE CYCLE FILM, on the stage of stage.html. window.cyc(t) puts everything where it is at t seconds. The phone's screen is the app being used (cycle-app.js); what lifts off it is cut out of that same film. */
const CYC = { LAST: 19.9, LEN: 23.6 };
async function cycSetup(A, J, FR) {
  const cl = (x) => Math.max(0, Math.min(1, x)), sg = (t, a, b) => cl((t - a) / (b - a)), io = (x) => x < .5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2, out = (x) => 1 - Math.pow(1 - x, 4), mix = (a, b, u) => a + (b - a) * u;
  const spring = (x) => x <= 0 ? 0 : x >= 1 ? 1 : 1 - Math.exp(-6.5 * x) * Math.cos(9.5 * x);   /* over once, then home */
  const IM = {}, img = async (i) => { i = Math.max(0, Math.min(FR - 1, i)); if (IM[i]) return IM[i]; const m = new Image(); m.src = '/__r/cyc/' + String(i).padStart(3, '0') + '.jpg'; await m.decode(); const k = Object.keys(IM); if (k.length > 6) delete IM[k[0]]; return IM[i] = m; };
  const fr = (t) => Math.round((t - J.T0) * 30);
  /* the phone */
  const ph = PHONE3D(R); ph.setAccent('#ff6b35'); ph.group.rotation.order = 'ZXY'; root.add(ph.group);
  const sc = document.createElement('canvas'); sc.width = 1206; sc.height = 2609; const g = sc.getContext('2d'), st = new THREE.CanvasTexture(sc); st.encoding = THREE.sRGBEncoding; st.anisotropy = 8; ph.screen.material.map = st; ph.screen.material.needsUpdate = true;
  const bar = new Image(); bar.src = '/__r/bar-dark.png'; await bar.decode();
  const loc = (x, y, z) => new THREE.Vector3(x / 402 - .5, 2.163 / 2 - y / 402, z || .004);
  /* anything that lifts: it leaves the glass from where it lies and comes to stand in front of you */
  const plane = (cv) => { const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, transparent: true, depthTest: false, depthWrite: false })); m.visible = false; root.add(m); return m; };
  const shc = document.createElement('canvas'); shc.width = shc.height = 256; { const q = shc.getContext('2d'); q.filter = 'blur(22px)'; q.fillStyle = '#000'; q.fillRect(56, 56, 144, 144); }
  const place = (m, r, free, u, o, n) => { m.visible = o > .003; if (!m.visible) return; m.material.opacity = o; m.renderOrder = n;
    const on = new THREE.Matrix4().multiplyMatrices(ph.group.matrixWorld, new THREE.Matrix4().compose(loc(r[0] + r[2] / 2, r[1] + r[3] / 2), new THREE.Quaternion(), new THREE.Vector3(r[2] / 402, r[3] / 402, 1))), p = new THREE.Vector3(), q = new THREE.Quaternion(), s = new THREE.Vector3(); on.decompose(p, q, s);
    const fq = new THREE.Quaternion().setFromEuler(new THREE.Euler((free.t || 0) * -R3, (free.r || 0) * R3, (free.l || 0) * -R3, 'ZXY')), w = free.w;
    m.position.set(mix(p.x, free.x, u), mix(p.y, free.y, u), mix(p.z, free.z == null ? 420 : free.z, u)); m.quaternion.copy(q).slerp(fq, cl(u)); m.scale.set(mix(s.x, w, u), mix(s.y, w * r[3] / r[2], u), 1);
    const sh = m.sh || (m.sh = plane(shc)); sh.visible = u > .02; sh.material.opacity = o * .7 * cl(u); sh.renderOrder = n - .5; sh.position.set(m.position.x, m.position.y - 26 * cl(u), m.position.z - 30); sh.quaternion.copy(m.quaternion); sh.scale.set(m.scale.x * 1.7, m.scale.y * 1.7 + 60, 1); };
  const hide = (m) => { m.visible = false; if (m.sh) m.sh.visible = false; };
  /* a piece of the screen as a card of its own */
  const card = async (t, r, rad, bg) => { const c = document.createElement('canvas'), K = 3, W = r[2] * K, H = r[3] * K; c.width = W; c.height = H; const q = c.getContext('2d'); q.beginPath(); q.roundRect(0, 0, W, H, rad * K); q.clip(); q.fillStyle = bg; q.fillRect(0, 0, W, H); q.drawImage(await img(fr(t)), -r[0] * K, -r[1] * K); q.strokeStyle = 'rgba(255,255,255,.16)'; q.lineWidth = 3; q.beginPath(); q.roundRect(1.5, 1.5, W - 3, H - 3, rad * K); q.stroke(); return plane(c); };
  const TAP = J.taps, by = (w) => TAP.find((x) => x.w === w);
  const FEEL = ['Heavy', 'Cramps', 'Tired'].map((w, i) => { const q = by(w), b = q.up; return { t: q.t, r: [b[0] + 2, b[1] - 9, b[2] - 4, b[3] + 13], free: [{ x: 340, y: 190, w: 196, r: -9, l: 5 }, { x: -340, y: -20, w: 196, r: 9, l: -5 }, { x: 340, y: -230, w: 196, r: -9, l: 4 }][i] }; });
  for (const f of FEEL) f.m = await card(f.t + .8, f.r, 24, '#141417');
  const CR = [J.coach[0] - 8, J.coach[1] - 10, J.coach[2] + 16, J.coach[3] + 18], coach = await card(12.4, CR, 24, '#141417');
  const ROW = []; for (const q of J.rows) { const r = [q[0] - 8, q[1] + 1, q[2] + 16, q[3] - 2]; ROW.push({ r, m: await card(18, r, 20, '#141417') }); }
  /* THE RING, drawn from the app's own: its paths, colours and words */
  const rc = document.createElement('canvas'); rc.width = rc.height = 1180; const rg = rc.getContext('2d'), ring = plane(rc), SEG = J.ring.seg.map((s) => ({ p: new Path2D(s.d), c: s.c, w: s.w, k: s.k })), RA = J.ring.at;
  const ringDraw = (o) => { const K = 5; rg.setTransform(1, 0, 0, 1, 0, 0); rg.clearRect(0, 0, 1180, 1180); rg.setTransform(K, 0, 0, K, 0, 0); rg.lineCap = 'butt';
    SEG.forEach((s, i) => { const a = o.seg(i); if (a.o <= 0) return; rg.globalAlpha = a.o; rg.strokeStyle = s.c; rg.lineWidth = s.w * a.w; if (a.g > .02) { rg.shadowColor = s.k ? '#ff6b35' : '#fff'; rg.shadowBlur = 46 * a.g; } rg.stroke(s.p); rg.shadowBlur = 0; });
    rg.globalAlpha = 1; if (o.at != null) { const a = ((o.at + .5) / SEG.length) * 2 * Math.PI - Math.PI / 2, D = J.ring.dot; rg.beginPath(); rg.arc(118 + 104 * Math.cos(a), 118 + 104 * Math.sin(a), D.r, 0, 7); rg.fillStyle = D.f; rg.fill(); rg.strokeStyle = D.c; rg.lineWidth = D.w; rg.stroke(); }
    o.words.forEach((w, i) => { const q = J.ring.words[i]; rg.globalAlpha = o.wo == null ? 1 : o.wo; rg.font = q.f; rg.letterSpacing = q.ls === 'normal' ? '0px' : q.ls; rg.textAlign = 'center'; rg.textBaseline = 'middle'; rg.fillStyle = q.c; rg.fillText(w, 118, q.y - RA[1] + 1); }); rg.globalAlpha = 1; ring.material.map.needsUpdate = true; };
  /* tilt, turn, lean, x, y, size, how bright its screen is */
  const KEY = [[2.5, [4, -30, 5, 0, -1700, 430, 1]], [3.75, [4, -14, 2, 0, -190, 430, 1]], [4.35, [4, -13, 2, 0, -190, 430, 1]], [4.75, [4, -10, 1, 0, -190, 430, 1]], [5.3, [5, 13, -2, 0, -190, 430, .22]], [6.05, [5, 14, -2, 0, -190, 430, .22]], [6.75, [5, 12, -2, 0, -190, 430, 1]], [7.7, [4, -9, 1, 0, -190, 430, 1]], [11.2, [4, -6, 1, 0, -190, 430, 1]], [12.1, [12, 15, -4, 0, -205, 405, .34]], [14.7, [12, 9, -4, 0, -205, 405, .34]], [15.5, [4, -12, 2, 0, -190, 430, 1]], [16.7, [4, -13, 2, 0, -190, 430, 1]], [17.6, [22, -18, 9, 0, -205, 410, .3]], [19.8, [22, -10, 9, 0, -205, 410, .3]], [20.9, [10, 60, 0, 0, -205, 330, .3]]];
  const at = (t) => { let i = 0; while (i < KEY.length - 2 && t >= KEY[i + 1][0]) i++; const u = io(sg(t, KEY[i][0], KEY[i + 1][0])); return KEY[i][1].map((v, k) => mix(v, KEY[i + 1][1][k], u)); };
  $('ic').src = '/' + A.icon; await $('ic').decode(); ending(A); const go = $('ct').firstChild, END = [$('es').firstChild, go];
  const HEAD = [[0, 3.95, ['Train with', 'your cycle.', 'Here’s how it works.']], [4.05, 6.95, ['Log it', 'in one press.', 'Your ring starts again at day 1.']], [7.05, 11.15, ['Tell it', 'how you feel.', 'Tap what fits today.']], [11.25, 14.95, ['Your coach', 'adjusts.', 'From what you logged, every time.']], [15.05, 19.75, ['Know what’s', 'coming.', 'From your own last cycles.']]].map(([a, b, h]) => { say(h); const e = $('tx').firstChild.cloneNode(true); return { a, b, e }; });
  $('tx').innerHTML = ''; HEAD.forEach((h) => $('tx').append(h.e));
 $('rf').style.display = $('floor').style.display = $('pool').style.display = 'none';
  window.cyc = async (t) => {
    const LAST = CYC.LAST, k = at(t), sway = Math.sin(t * .9) * 1.4;
    ph.group.visible = t > 2.45 && t < LAST + 1; ph.group.scale.setScalar(k[5]); ph.group.rotation.set(-k[0] * R3, (k[1] + sway) * R3, -k[2] * R3); ph.group.position.set(k[3], k[4] + Math.sin(t * 1.3) * 6, 0); ph.screen.material.color.setScalar(k[6]); ph.group.updateMatrixWorld(true);
    /* the glass */
    g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.drawImage(await img(fr(Math.max(J.T0, t))), 0, 0);
    const land = 3.72, up = t > 4.68 && t < 6.62; if (t < land || up) { g.fillStyle = J.ring.card; g.fillRect((RA[0] - 4) * 3, (RA[1] - 6) * 3, (RA[2] + 8) * 3, (RA[3] + 10) * 3); }
    g.drawImage(bar, 0, 0, 1206, 1206 * bar.naturalHeight / bar.naturalWidth);
    /* the finger: it comes down, and the press runs out from it */
    TAP.forEach((q) => { const u = t - q.t; if (u < -.28 || u > .6) return; const x = (q.r[4] + q.r[6] / 2) * 3, y = (q.r[5] + q.r[7] / 2) * 3; if (q.w[0] === '#') { } const o = u < 0 ? sg(u, -.28, -.05) : 1 - sg(u, .05, .3); g.fillStyle = 'rgba(255,255,255,' + .34 * o + ')'; g.beginPath(); g.arc(x, y, u < 0 ? mix(96, 62, sg(u, -.28, 0)) : 62, 0, 7); g.fill(); if (u > 0) { g.strokeStyle = 'rgba(255,176,143,' + .75 * (1 - sg(u, 0, .55)) + ')'; g.lineWidth = 8; g.beginPath(); g.arc(x, y, 60 + 190 * out(sg(u, 0, .55)), 0, 7); g.stroke(); } });
    st.needsUpdate = true;
    /* 1. the ring draws itself, a day at a time, and goes into the phone; 2. pressed, it comes off the glass and starts again */
    if (t < land) { const B = -.4, E = .078, n = Math.min(27, Math.floor((t - B) / E)), done = t > 2.12, u = io(sg(t, 2.55, land)); ringDraw({ seg: (i) => { const x = (t - B - i * E) / .5; return { o: x < 0 ? .0 : cl(x * 5), w: x < 0 ? 0 : x > 1 ? 1 : mix(2.5, 1, out(x)), g: x < 0 || x > 1 ? 0 : 1 - x }; }, at: t < B ? null : done ? 27 : Math.max(0, Math.min(27, (t - B) / E - .5)), words: done ? J.ring.words.map((w) => w.t) : ['Cycle day', String(Math.max(1, n + 1)), 'of 28'], wo: done ? sg(t, 2.12, 2.36) : 1 - sg(t, 1.92, 2.1) });
      place(ring, RA, { x: 0, y: -170, w: 800, z: 0 }, 1 - u, 1, 20); if (ring.sh) ring.sh.visible = false; }
    else if (up) { const u = spring(sg(t, 4.78, 5.75)) * (1 - io(sg(t, 6.05, 6.62))), z = (t - 4.95) / .055; ringDraw({ seg: (i) => { const x = (z - i) / 9; return { o: 1, w: x > 0 && x < 1 ? 1 + 1.1 * Math.sin(Math.PI * x) : 1, g: x > 0 && x < 1 ? Math.sin(Math.PI * x) : 0 }; }, at: t < 4.95 ? 27 : 27 * (1 - out(sg(t, 4.95, 5.6))), words: t < 5.05 ? J.ring.words.map((w) => w.t) : J.after, wo: t < 5.05 ? 1 - sg(t, 4.9, 5.05) : sg(t, 5.05, 5.25) }); place(ring, RA, { x: 0, y: -60, w: 640, r: 8, t: 2 }, u, 1, 20); if (ring.sh) ring.sh.material.opacity *= .9; }
    else hide(ring);
    /* 3. what you tap comes off the glass and stays beside the phone; 4. it goes into what the coach says, which comes up to be read */
    FEEL.forEach((f, i) => { const a = f.t + .1, u = spring(sg(t, a, a + .95)), z = 11.3 + i * .12, v = io(sg(t, z, z + .6)); if (t < a || v >= 1) return hide(f.m); const q = Object.assign({}, f.free); q.y += Math.sin(t * 1.6 + i * 2) * 9; q.x = mix(q.x, 0, v); q.y = mix(q.y, -200, v); q.w = mix(q.w, 60, v); q.r = mix(q.r, 0, v); place(f.m, f.r, q, u, 1 - sg(v, .75, 1), 24 + i); });
    { const u = spring(sg(t, 11.62, 12.75)) * (1 - io(sg(t, 14.45, 15.0))); if (t < 11.62 || t > 15) hide(coach); else place(coach, CR, { x: 0, y: -150 + Math.sin(t * 1.5) * 6, w: 850, r: Math.sin(t * .8) * 3 }, u, 1, 28); }
    /* 5. the week ahead, a line at a time */
    ROW.forEach((q, i) => { const a = 16.95 + i * .2, u = spring(sg(t, a, a + .95)) * (1 - io(sg(t, 19.35 + (3 - i) * .06, 19.8 + (3 - i) * .06))); if (t < a || t > 20) return hide(q.m); place(q.m, q.r, { x: 0, y: 150 - i * 200 + Math.sin(t * 1.4 + i) * 5, w: 838, r: Math.sin(t * .8 + i * .5) * 3 }, u, 1, 26 + i); });
    R.render(scene, cam); const c = $('ph').getContext('2d'); c.clearRect(0, 0, 1080, 1920); c.imageSmoothingQuality = 'high'; c.drawImage(cv, 0, 0, 1080, 1920);
    $('ph').style.opacity = 1 - io(sg(t, LAST + .1, LAST + .75));
    $('wall').style.opacity = (.35 + .65 * out(sg(t, 0, 2.5))) * (1 - .7 * io(sg(t, LAST + .2, LAST + 1.4)));
    HEAD.forEach((h, i) => { const v = i ? out(sg(t, h.a, h.a + .6)) : out(sg(t, -.35, .4)), z = io(sg(t, h.b - .32, h.b)), o = Math.min(v, 1 - z); h.e.style.opacity = o; h.e.style.transform = 'translateY(' + ((1 - v) * 40 - z * 34) + 'px)'; h.e.style.visibility = o > .002 ? '' : 'hidden'; });
    const E0 = LAST + .5, u = out(sg(t, E0, E0 + .8)); $('end').style.visibility = u > 0 ? 'visible' : 'hidden'; lock(A, io(sg(t, E0 + .5, E0 + 1.35)), (1 - u) * 60, cl(u * 1.4));
    END.forEach((e, j) => { const v = out(sg(t, E0 + 1.05 + j * .16, E0 + 1.7 + j * .16)); e.style.opacity = v; e.style.transform = (e === go ? 'translate(-50%,' : 'translate(0,') + (1 - v) * 40 + 'px)'; });
  };
}
