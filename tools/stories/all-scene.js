/* THE WHOLE APP, on the stage of stage.html. window.all(t) puts everything where it is at t seconds.
   CALM, on request: of the cycle film with everything flying, "there's just too much animations going on. I liked that first one ... where it was really just showcasing everything, but I want to showcase more ... every single feature that we have on this app". So: one phone that stays where it is, one screen fading into the next, one card easing forward to be read. Nothing spins, bursts or flies in, and nothing springs. */
const X = 370, ALL = [
  /* [the words], then a screen each: [picture, how long, the card that comes forward (x, y, w, h on the glass), how wide it ends up] */
  [['Know what to train.', 'Every day.', 'No guessing when you walk in.'], ['home', 2.5, 'home', 860]],
  [['Describe your split.', 'Solva builds it.', 'One sentence in. A full week out.'], ['/split-type', 1.7, [16, 556, X, 136], 860], ['/split', 2.0, [16, 220, X, 468], 760]],
  [['Or pick a plan,', 'ready to go.', '16 training plans.'], ['/plans', 2.1]],
  [['Just need today?', 'Describe that too.', 'Or paste one in.'], ['day0', 1.5, [16, 553, X, 140], 860], ['day1', 1.8, [16, 398, X, 224], 860]],
  [['Every exercise,', 'in one library.', 'Search it, or build your own split.'], ['lib', 2.0, [16, 340, X, 166], 860]],
  [['Log every set', 'in one tap.', 'Last time is right beside it.'], ['log0', 1.1, 'log0', 860], ['log1', 1.4, 'log1', 860]],
  [['Warm-ups and', 'drop sets.', 'Each one added in one press.'], ['drop', 2.0, 'drop', 800]],
  [['Swap it, superset it,', 'or go one side.', 'If the machine is taken, use another.'], ['menu', 2.0, 'menu', 860]],
  [['Your rest,', 'timed for you.', 'It starts when you tick a set.'], ['rest', 2.0, 'REST', 880]],
  [['Say how it felt.', 'Your coach listens.', 'It plans your next one from that.'], ['felt', 2.2, 'FELT', 880]],
  [['Cardio and classes', 'count too.', ''], ['cardio', 1.6, [10, 343, 382, 322], 860], ['klass', 1.6, [10, 343, 382, 322], 860]],
  [['Progressive overload,', 'tracked.', 'See which lifts are going up and which are stuck.'], ['trend', 1.8, [16, 296, X, 216], 860], ['chart', 1.8, 'chart', 860]],
  [['A target for', 'every muscle.', 'Sets a week, counted for you.'], ['sets', 2.2, 'sets', 660]],
  [['Your month,', 'at a glance.', ''], ['cal', 2.1, 'CAL', 780]],
  [['Keep your streak,', 'even on a week off.', ''], ['freeze', 2.0, [10, 487, 382, 199], 860]],
  [['Every month,', 'wrapped.', ''], ['recap7', 1.6, 'STORY', 600], ['recap13', 1.7, 'STORY', 600]],
  [['Share it as a sticker', 'or a photo.', ''], ['stick', 1.6, [20, 183, 362, 302], 860], ['photo', 1.7, [20, 183, 362, 312], 860]],
  [['Train with', 'your friends.', ''], ['friends', 1.8, 'friends', 860], ['versus', 1.8, 'versus', 860]],
  [['Train with', 'your cycle.', 'Your coach adjusts to how you feel.'], ['#387', 1.8, 'RING', 800], ['#282', 2.1, 'COACH', 880]],
  [['Badges worth', 'working for.', ''], ['badges', 2.1, 'GOLD', 860]],
  [['Log it from', 'your wrist.', 'Solva on Apple Watch.'], ['WATCH', 2.6]],
  [['And on your', 'Home Screen.', ''], ['widgets', 2.0, [20, 66, 362, 366], 820]],
  [['Seven colours,', 'or a whole new look.', ''], ['theme', 1.7, [10, 412, 382, 234], 860], ['solvas', 1.9]]
];
/* under a minute, which is what one story holds */
const PACE = .895; let LEN = 0; { let t = 0; ALL.forEach((f) => { f.a = t; f.slice(1).forEach((q) => { q.a = t; t += q[1] * PACE; q.b = t; q.first = q === f[1]; }); f.slice(1).forEach((q, i, l) => { q.last = !l[i + 1] || !l[i + 1][2]; /* a card goes home before a screen that has none */ }); f.b = t; }); LEN = t; }
const AFTER = 4.4;
async function allSetup(A, D, CY, BAR) {
  const cl = (x) => Math.max(0, Math.min(1, x)), sg = (t, a, b) => cl((t - a) / (b - a)), io = (x) => { x = cl(x); return x * x * x * (x * (x * 6 - 15) + 10); }, out = (x) => 1 - Math.pow(1 - x, 3), mix = (a, b, u) => a + (b - a) * u;
  const NAMED = { REST: [12, 758, 378, 74], FELT: [10, 418, 382, 112], CAL: [16, 262, X, 446], STORY: [43, 133, 316, 564], GOLD: [10, 342, 382, 262], RING: [CY.ring.at[0] - 14, CY.ring.at[1] - 14, CY.ring.at[2] + 28, CY.ring.at[3] + 28], COACH: [CY.coach[0] - 8, CY.coach[1] - 10, CY.coach[2] + 16, CY.coach[3] + 18] };
  const load = async (u) => { const m = new Image(); m.src = u; await m.decode(); return m; }, IM = {}, src = (n) => n[0] === '#' ? '/__r/cyc/' + n.slice(1).padStart(3, '0') + '.jpg' : n[0] === '/' ? '/__s' + n + '.png' : '/__r/all/' + n + '.png';
  const img = async (n) => { if (IM[n]) return IM[n]; const k = Object.keys(IM); if (k.length > 5) delete IM[k[0]]; return IM[n] = await load(src(n)); };
  const ph = PHONE3D(R); ph.setAccent('#ff6b35'); ph.group.rotation.order = 'ZXY'; root.add(ph.group);
  const sc = document.createElement('canvas'); sc.width = 1206; sc.height = 2609; const g = sc.getContext('2d'), st = new THREE.CanvasTexture(sc); st.encoding = THREE.sRGBEncoding; st.anisotropy = 8; ph.screen.material.map = st; ph.screen.material.needsUpdate = true;
  const bar = await load('/__r/bar-dark.png'), loc = (x, y, z) => new THREE.Vector3(x / 402 - .5, 2.163 / 2 - y / 402, z || .004);
  const plane = (cv) => { const t = new THREE.CanvasTexture(cv); t.encoding = THREE.sRGBEncoding; t.anisotropy = 8; const m = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: t, toneMapped: false, transparent: true, depthTest: false, depthWrite: false })); m.visible = false; root.add(m); return m; };
  const shc = document.createElement('canvas'); shc.width = shc.height = 256; { const q = shc.getContext('2d'); q.filter = 'blur(22px)'; q.fillStyle = '#000'; q.fillRect(56, 56, 144, 144); }
  const cut = async (n, r) => { const c = document.createElement('canvas'), K = 3; c.width = Math.round(r[2] * K); c.height = Math.round(r[3] * K); const q = c.getContext('2d'); q.beginPath(); q.roundRect(0, 0, c.width, c.height, 24 * K); q.clip(); q.fillStyle = '#121215'; q.fillRect(0, 0, c.width, c.height); q.drawImage(await load(src(n)), -r[0] * K, -r[1] * K); q.strokeStyle = 'rgba(255,255,255,.17)'; q.lineWidth = 3; q.beginPath(); q.roundRect(1.5, 1.5, c.width - 3, c.height - 3, 24 * K - 1.5); q.stroke(); const m = plane(c); m.r = r; return m; };
  const SH = ALL.flatMap((f) => f.slice(1)); for (const q of SH) if (q[2]) q.m = await cut(q[0], Array.isArray(q[2]) ? q[2] : NAMED[q[2]] || D[q[2]]), q.m.sh = plane(shc);
  const wim = await load('/__r/watch-front.png'), wc = document.createElement('canvas'); wc.width = wc.height = 1300; wc.getContext('2d').drawImage(wim, 0, 0); const watch = plane(wc), wt = SH.find((q) => q[0] === 'WATCH');

  $('ic').src = '/' + A.icon; await $('ic').decode(); ending(Object.assign({}, A, { cta: '' })); const endW = $('es').firstChild;
  const halo = document.createElement('div'); halo.style.cssText = 'position:absolute;inset:0;background:radial-gradient(620px 760px at 50% 1150px,rgba(255,107,53,.62),rgba(236,82,30,.30) 38%,rgba(190,55,18,.10) 66%,transparent 84%)'; document.body.insertBefore(halo, $('ph'));
  ['rf', 'floor', 'pool'].forEach((i) => { $(i).style.display = 'none'; });
  const HEAD = ALL.map((f) => { say(f[0]); const e = $('tx').firstChild.cloneNode(true); if (!f[0][2]) e.querySelectorAll('p').forEach((x) => x.remove()); const h = e.querySelector('h1'); h.style.whiteSpace = 'nowrap'; e.style.zIndex = 3; return { a: f.a, b: f.b, e, h }; });
  $('tx').innerHTML = ''; HEAD.forEach((h) => document.body.appendChild(h.e)); document.body.appendChild($('end')); document.body.appendChild($('gr'));
  HEAD.forEach((h) => { const r = document.createRange(); r.selectNodeContents(h.h); const w = r.getBoundingClientRect().width / (document.body.getBoundingClientRect().width / 1080 || 1); if (w > 960) h.h.style.fontSize = parseFloat(getComputedStyle(h.h).fontSize) * 960 / w + 'px'; });

  window.all = async (t) => {
    const B = LEN, bye = io(sg(t, B - .1, B + .8)), i = SH.findIndex((q) => t < q.b), n = i < 0 ? SH.length - 1 : i, q = SH[n], pv = SH[n - 1], fi = Math.min(ALL.length - 1, Math.max(0, ALL.findIndex((f) => t < f.b) < 0 ? ALL.length - 1 : ALL.findIndex((f) => t < f.b)));
    /* the phone: it leans one way, then slowly the other, and gives its place to the watch once */
    const lean = (k) => (k % 2 ? 1 : -1) * 13, yaw = mix(lean(fi - 1), lean(fi), fi ? io(sg(t, ALL[fi].a - .1, ALL[fi].a + 1.3)) : 1), off = io(sg(t, wt.a - .3, wt.a + .55)) * (1 - io(sg(t, wt.b - .35, wt.b + .5))), come = out(sg(t, -.5, .9));
    ph.group.visible = off < 1 && bye < 1; ph.group.scale.setScalar(430); ph.group.rotation.set(-4 * R3, (yaw + Math.sin(t * .7) * 1.2) * R3, -(yaw > 0 ? -1.5 : 1.5) * Math.abs(yaw) / 13 * R3); ph.group.position.set(0, -190 + Math.sin(t * 1.1) * 5 - (1 - come) * 260 - off * 1700, 0); ph.group.updateMatrixWorld(true);
    /* the glass: one screen fades into the next */
    const fade = .38, at = q.a - .12, u = pv && q !== wt && pv !== wt ? io(sg(t, at, at + fade)) : 1, nx = SH[n + 1], early = nx && nx !== wt && q !== wt ? io(sg(t, nx.a - .12, nx.a - .12 + fade)) : 0;
    const pic = (k) => k === wt ? SH[SH.indexOf(wt) - (t < (wt.a + wt.b) / 2 ? 1 : -1)][0] : k[0];
    g.globalAlpha = 1; g.fillStyle = '#000'; g.fillRect(0, 0, 1206, 2609); const draw = async (k, o) => { if (o <= 0) return; g.globalAlpha = o; g.drawImage(await img(pic(k)), 0, 0); };
    if (early > 0) { await draw(q, 1); await draw(nx, early); } else { if (u < 1) await draw(pv, 1); await draw(q, u); }
    if ([q, pv, nx].some((k) => k && k[0] === 'sets')) { const o = pic(q) === 'sets' ? (early > 0 ? 1 - early : u) : nx && nx[0] === 'sets' ? early : u < 1 ? 1 - u : 0, w = g.createLinearGradient(0, 0, 0, 390); w.addColorStop(0, 'rgba(0,0,0,' + o + ')'); w.addColorStop(.9, 'rgba(0,0,0,' + o + ')'); w.addColorStop(1, 'rgba(0,0,0,0)'); g.globalAlpha = 1; g.fillStyle = w; g.fillRect(0, 0, 1206, 390); }
    /* nothing runs under the clock, and the paper look has its own dark clock */
    const lite = (k) => pic(k) === 'solvas' ? 1 : 0, L = early > 0 ? mix(lite(q), lite(nx), early) : u < 1 ? mix(lite(pv), lite(q), u) : lite(q); g.globalAlpha = 1 - L; g.drawImage(bar, 0, 0, 1206, 1206 * bar.naturalHeight / bar.naturalWidth); if (L > 0) { g.globalAlpha = L; g.drawImage(BARL, 0, 0, 1206, 1206 * BARL.naturalHeight / BARL.naturalWidth); } g.globalAlpha = 1; st.needsUpdate = true;
    /* the card: it eases off the glass to be read, and goes back */
    let dim = 1; SH.forEach((k) => { if (!k.m) return; const sh = k.m.sh; sh.visible = false; const a = k.a + (k.first ? .24 : 0), up = k.first ? io(sg(t, a, a + .7)) : 1, dn = k.last ? io(sg(t, k.b - .5, k.b - .04)) : 0, v = up * (1 - dn), o = Math.min(k.first ? 1 : io(sg(t, k.a, k.a + .34)), k.last ? 1 : 1 - io(sg(t, k.b + .08, k.b + .4))); k.m.visible = v > .001 && o > .003 && t >= a && t < k.b + (k.last ? 0 : .42) && bye < 1; if (!k.m.visible) return; dim = Math.min(dim, mix(1, .34, v));
      const r = k.m.r, on = new THREE.Matrix4().multiplyMatrices(ph.group.matrixWorld, new THREE.Matrix4().compose(loc(r[0] + r[2] / 2, r[1] + r[3] / 2), new THREE.Quaternion(), new THREE.Vector3(r[2] / 402, r[3] / 402, 1))), p = new THREE.Vector3(), qt = new THREE.Quaternion(), s = new THREE.Vector3(); on.decompose(p, qt, s);
      const fq = new THREE.Quaternion().setFromEuler(new THREE.Euler(0, yaw * .3 * R3, 0)), w = k[3] || 860, m = k.m; m.position.set(mix(p.x, 0, v), mix(p.y, -190, v), mix(p.z, 420, v)); m.quaternion.copy(qt).slerp(fq, v); m.scale.set(mix(s.x, w, v), mix(s.y, w * r[3] / r[2], v), 1); m.material.opacity = o; m.renderOrder = k.first ? 20 : 21;
      sh.visible = true; sh.material.opacity = .7 * v * o; sh.renderOrder = m.renderOrder - .5; sh.position.set(m.position.x, m.position.y - 26 * v, m.position.z - 30); sh.quaternion.copy(m.quaternion); sh.scale.set(m.scale.x * 1.42, m.scale.y * 1.5 + 60, 1); });
    ph.screen.material.color.setScalar(dim);
    watch.visible = off > 0 && off <= 1 && t > wt.a - .4 && t < wt.b + .6; if (watch.visible) { watch.position.set(0, -180 - (1 - off) * 90 + Math.sin(t * 1.1) * 5, 200); watch.material.opacity = sg(off, .5, 1); watch.scale.set(900, 900, 1); watch.renderOrder = 12; }

    R.render(scene, cam); const c = $('ph').getContext('2d'); c.clearRect(0, 0, 1080, 1920); c.imageSmoothingQuality = 'high'; c.drawImage(cv, 0, 0, 1080, 1920); $('ph').style.opacity = 1 - bye;
    halo.style.opacity = sg(t, -.6, .6) * (.62 + .05 * Math.sin(t * 1.1)) * (1 - .5 * bye); $('wall').style.opacity = 1 - .5 * bye;
    HEAD.forEach((h, i) => { const v = i ? out(sg(t, h.a + .02, h.a + .5)) : 1, z = i === HEAD.length - 1 ? io(sg(t, B - .1, B + .35)) : io(sg(t, h.b - .26, h.b + .02)), o = Math.min(v, 1 - z); h.e.style.opacity = o; h.e.style.transform = 'translateY(' + (1 - v) * 18 + 'px)'; h.e.style.visibility = o > .002 ? '' : 'hidden'; });
    { const E0 = B + .55, u = out(sg(t, E0, E0 + .8)), v = out(sg(t, E0 + 1.1, E0 + 1.8)); $('end').style.visibility = u > 0 ? 'visible' : 'hidden'; lock(A, io(sg(t, E0 + .5, E0 + 1.4)), (1 - u) * 30, u); endW.style.opacity = v; endW.style.transform = 'translateY(' + (1 - v) * 18 + 'px)'; }
  };
  const BARL = await load(BAR);
}
