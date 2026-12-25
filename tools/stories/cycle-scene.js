/* THE CYCLE FILM, on the stage of stage.html. window.cyc(t) puts everything where it is at t seconds.
   EVERY FEATURE, WITH ANIMATIONS, KEPT CLEAN, on request ("every feature for the cycle with animations", "but keep the animation clean"), after one with pieces flying and the phone spinning was "too much animations going on". So the app is what moves: each feature is the app itself being used (cycle-takes.js), and one card eases forward, still running, to be read. The phone stays where it is and sways a little. One thing at a time, nothing bursts, bounces or flies.
   Black with the orange behind, never an orange page. The ring opens it, drawing itself a day at a time. */
const CYC = [
  ['ring', 'Train with', 'your cycle.', 'Every day of it, at a glance.'],
  ['start', 'Log it', 'in one press.', 'Right from your Home screen.'],
  ['log', 'Your ring', 'starts again.', 'And your next period is worked out.'],
  ['feel', 'How heavy,', 'and how you feel.', 'Tap once for mild, again for strong.'],
  ['coach', 'Your coach', 'adjusts.', 'From what you logged, every time.'],
  ['hold', 'Your weights', 'hold steady.', 'No pushing for more on a hard day.'],
  ['rest', 'Rough day?', 'Take it off.', 'Your streak stays safe.'],
  ['end', 'When it ends,', 'just say so.', 'Pick the last day.'],
  ['soon', 'A heads-up', 'the day before.', 'From your own last cycles.'],
  ['next', 'Know what’s', 'coming.', 'Your next 7 days.'],
  ['pattern', 'It spots', 'your patterns.', 'What comes back, and when.'],
  ['month', 'On your calendar,', 'with your workouts.', ''],
  ['week', 'Missed a day?', 'Go back to it.', 'Every day can be changed.'],
  ['strong', 'See when you', 'lift strongest.', 'Your lifts through your cycle.'],
  ['graph', 'Every cycle,', 'on a graph.', 'Length, period, symptoms and training.'],
  ['list', 'Open any', 'past cycle.', 'How you felt and what you lifted.'],
  ['recap', 'Each cycle,', 'summed up.', 'When the next one starts.'],
  ['past', 'Just starting?', 'Add past periods.', 'Tap the day each one started.'],
  ['yours', 'Set it up', 'around you.', 'Irregular, on birth control, or with a reminder.']
];
const AFTER = 4.4, LEAD = .12;
async function cycSetup(A, J) {
  const cl = (x) => Math.max(0, Math.min(1, x)), sg = (t, a, b) => cl((t - a) / (b - a)), io = (x) => { x = cl(x); return x * x * x * (x * (x * 6 - 15) + 10); }, out = (x) => 1 - Math.pow(1 - x, 3), mix = (a, b, u) => a + (b - a) * u;
  let B = 0; const F = CYC.map(([n, a, b, c]) => { const q = Object.assign({ n, h: [a, b, c], a: B }, J[n]); B += q.s; q.b = B; q.back = q.back ? q.a - LEAD + q.back : q.b - .5; q.rect = q.rect.map((x, i, l) => x || l.slice(0, i).reverse().find(Boolean)); q.H = q.rect.map((x, i, l) => { let s = 0, k = 0; for (let j = Math.max(0, i - 9); j <= i; j++) { s += l[j][3]; k++; } return s / k + (q.foot || 0); }); return q; });
  window.CLEN = B + AFTER;
  const load = async (u) => { const m = new Image(); m.src = u; await m.decode(); return m; }, IM = {};
  const img = async (n, i) => { const k = n + i; if (IM[k]) return IM[k]; const l = Object.keys(IM); if (l.length > 4) delete IM[l[0]]; return IM[k] = await load('/__r/cy/' + n + '/' + String(i).padStart(3, '0') + '.jpg'); };
  const ph = PHONE3D(R); ph.setAccent('#ff6b35'); ph.group.rotation.order = 'ZXY'; root.add(ph.group);
  const canvas = (w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; return c; }, bar = await load('/__r/bar-dark.png');
  const sc = canvas(1206, 2609), g = sc.getContext('2d'), st = new THREE.CanvasTexture(sc); st.encoding = THREE.sRGBEncoding; st.anisotropy = 8; ph.screen.material.map = st; ph.screen.material.needsUpdate = true;
  const loc = (x, y) => new THREE.Vector3(x / 402 - .5, 2.163 / 2 - y / 402, .004);
  const plane = (cv) => { const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, transparent: true, depthTest: false, depthWrite: false })); m.visible = false; root.add(m); return m; };
  const shc = canvas(256, 256); { const q = shc.getContext('2d'); q.filter = 'blur(22px)'; q.fillStyle = '#000'; q.fillRect(56, 56, 144, 144); }
  const sh = plane(shc), kc = canvas(1206, 1800), kg = kc.getContext('2d'), card = plane(kc); card.renderOrder = 20; sh.renderOrder = 19;

  $('ic').src = '/' + A.icon; await $('ic').decode(); ending(Object.assign({}, A, { cta: '' })); const endW = $('es').firstChild;
  const halo = document.createElement('div'); halo.style.cssText = 'position:absolute;inset:0;background:radial-gradient(620px 760px at 50% 1150px,rgba(255,107,53,.62),rgba(236,82,30,.30) 38%,rgba(190,55,18,.10) 66%,transparent 84%)'; document.body.insertBefore(halo, $('ph'));
  ['rf', 'floor', 'pool'].forEach((i) => { $(i).style.display = 'none'; });
  const HEAD = F.map((f) => { say(f.h); const e = $('tx').firstChild.cloneNode(true); if (!f.h[2]) e.querySelectorAll('p').forEach((x) => x.remove()); const h = e.querySelector('h1'); h.style.whiteSpace = 'nowrap'; e.style.zIndex = 3; return { a: f.a, b: f.b, e, h }; });
  $('tx').innerHTML = ''; HEAD.forEach((h) => document.body.appendChild(h.e)); document.body.appendChild($('end')); document.body.appendChild($('gr'));
  HEAD.forEach((h) => { const r = document.createRange(); r.selectNodeContents(h.h); const w = r.getBoundingClientRect().width; if (w > 960) h.h.style.fontSize = parseFloat(getComputedStyle(h.h).fontSize) * 960 / w + 'px'; });

  /* one moment of a take, with the finger where it presses: a soft light that comes down, and one ring going out */
  const FC = [canvas(1206, 2622), canvas(1206, 2622)];
  const frame = async (c, f, t) => { const x = c.getContext('2d'), u = t - f.a + LEAD, i = Math.max(0, Math.min(f.rect.length - 1, Math.round(u * 30))); x.globalAlpha = 1; x.drawImage(await img(f.n, i), 0, 0);
    f.taps.forEach((q) => { const v = u - q.t; if (v < -.26 || v > .5) return; const r = v < 0 && q.r0 || q.r, X = (r[0] + r[2] / 2) * 3, Y = (r[1] + r[3] / 2) * 3, o = v < 0 ? sg(v, -.26, -.04) : 1 - sg(v, .04, .26); x.fillStyle = 'rgba(255,255,255,' + .3 * o + ')'; x.beginPath(); x.arc(X, Y, v < 0 ? mix(84, 58, sg(v, -.26, 0)) : 58, 0, 7); x.fill(); if (v > 0) { x.strokeStyle = 'rgba(255,190,160,' + .55 * (1 - sg(v, 0, .46)) + ')'; x.lineWidth = 5; x.beginPath(); x.arc(X, Y, 58 + 74 * out(sg(v, 0, .46)), 0, 7); x.stroke(); } });
    /* nothing runs under the clock */
    const w = x.createLinearGradient(0, 0, 0, 192); w.addColorStop(0, '#000'); w.addColorStop(.84, '#000'); w.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = w; x.fillRect(0, 0, 1206, 192); return i; };

  window.cyc = async (t) => {
    const bye = io(sg(t, B - .1, B + .8)), n = Math.max(0, F.findIndex((q) => t < q.b) < 0 ? F.length - 1 : F.findIndex((q) => t < q.b)), q = F[n], nx = F[n + 1], early = nx ? sg(t, nx.a - LEAD, nx.a) * .5 : 0, late = n ? .5 + sg(t, q.a, q.a + .2) * .5 : 1, come = out(sg(t, -.5, .9));
    /* the phone: one slow sway from start to finish */
    const yaw = 12 * Math.cos(t * 2 * Math.PI / 14.6); ph.group.visible = bye < 1; ph.group.scale.setScalar(430); ph.group.rotation.set(-4 * R3, yaw * R3, yaw * .11 * R3); ph.group.position.set(0, -190 + Math.sin(t * 1.1) * 5 - (1 - come) * 200, 0); ph.group.updateMatrixWorld(true);
    /* the glass: one page fades into the next */
    const i = await frame(FC[0], q, t); g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, 1206, 2609);
    if (early > 0) { await frame(FC[1], nx, t); g.drawImage(FC[0], 0, 0); g.globalAlpha = io(early); g.drawImage(FC[1], 0, 0); } else if (late < 1) { await frame(FC[1], F[n - 1], t); g.drawImage(FC[1], 0, 0); g.globalAlpha = io(late); g.drawImage(FC[0], 0, 0); } else g.drawImage(FC[0], 0, 0);
    g.globalAlpha = 1; g.drawImage(bar, 0, 0, 1206, 1206 * bar.naturalHeight / bar.naturalWidth); st.needsUpdate = true;
    /* the card: it eases off the glass still running, and goes back */
    const v = (n ? io(sg(t, q.a + .2, q.a + .86)) : 1) * (1 - io(sg(t, q.back, q.back + .46))); card.visible = sh.visible = v > .001 && bye < 1;
    if (card.visible) {
      const r = [...q.rect[i].slice(0, 3), q.H[i]], W = Math.round(r[2] * 3), H = Math.min(1800, Math.round(r[3] * 3)); kg.setTransform(1, 0, 0, 1, 0, 0); kg.clearRect(0, 0, 1206, 1800); kg.save(); kg.scale(1206 / W, 1800 / H); kg.beginPath(); kg.roundRect(1, 1, W - 2, H - 2, 66); kg.clip(); kg.fillStyle = '#121215'; kg.fillRect(0, 0, W, H); kg.drawImage(FC[0], -r[0] * 3, -r[1] * 3); kg.strokeStyle = 'rgba(255,255,255,.17)'; kg.lineWidth = 3; kg.beginPath(); kg.roundRect(2, 2, W - 4, H - 4, 65); kg.stroke(); kg.restore(); card.material.map.needsUpdate = true;
      const on = new THREE.Matrix4().multiplyMatrices(ph.group.matrixWorld, new THREE.Matrix4().compose(loc(r[0] + r[2] / 2, r[1] + r[3] / 2), new THREE.Quaternion(), new THREE.Vector3(r[2] / 402, r[3] / 402, 1))), p = new THREE.Vector3(), qt = new THREE.Quaternion(), s = new THREE.Vector3(); on.decompose(p, qt, s);
      const w = Math.min(860, 1000 * r[2] / r[3]); card.position.set(mix(p.x, 0, v), mix(p.y, -200, v), mix(p.z, 420, v)); card.quaternion.copy(qt).slerp(new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw * .3 * R3, 0)), v); card.scale.set(mix(s.x, w, v), mix(s.y, w * r[3] / r[2], v), 1); card.material.opacity = cl(v * 12);
      sh.material.opacity = .7 * v; sh.position.set(card.position.x, card.position.y - 26 * v, card.position.z - 30); sh.quaternion.copy(card.quaternion); sh.scale.set(card.scale.x * 1.42, card.scale.y * 1.5 + 60, 1);
    }
    ph.screen.material.color.setScalar(mix(1, .3, v));
    R.render(scene, cam); const c = $('ph').getContext('2d'); c.clearRect(0, 0, 1080, 1920); c.imageSmoothingQuality = 'high'; c.drawImage(cv, 0, 0, 1080, 1920); $('ph').style.opacity = 1 - bye;
    halo.style.opacity = (.66 + .06 * Math.sin(t * 1.1)) * (1 - .5 * bye); $('wall').style.opacity = 1 - .5 * bye;
    HEAD.forEach((h, k) => { const u = k ? out(sg(t, h.a + .02, h.a + .5)) : 1, z = k === HEAD.length - 1 ? io(sg(t, B - .1, B + .35)) : io(sg(t, h.b - .26, h.b + .02)), o = Math.min(u, 1 - z); h.e.style.opacity = o; h.e.style.transform = 'translateY(' + (1 - u) * 18 + 'px)'; h.e.style.visibility = o > .002 ? '' : 'hidden'; });
    { const E0 = B + .55, u = out(sg(t, E0, E0 + .8)), k = out(sg(t, E0 + 1.1, E0 + 1.8)); $('end').style.visibility = u > 0 ? 'visible' : 'hidden'; lock(A, io(sg(t, E0 + .5, E0 + 1.4)), (1 - u) * 30, u); endW.style.opacity = k; endW.style.transform = 'translateY(' + (1 - k) * 18 + 'px)'; }
  };
}
