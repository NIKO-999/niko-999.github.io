/* THE MEDALS, TURNED: each drawn by the app's own 3D engine all the way round, for the one that comes to the front.
     OUT=raw node turn.js st52,sq11,...      -> raw/t-<id>.json: its tier, one large picture, and N turned ones.  turn.py packs them.   (a server on :8977 at the root of the repo) */
const { chromium } = require('playwright'), fs = require('fs'), path = require('path'), root = path.join(__dirname, '../..'), OUT = process.env.OUT || 'raw', IDS = process.argv[2].split(','), N = 24;
(async () => {
  fs.mkdirSync(OUT, { recursive: true });
  const b = await chromium.launch({ args: ['--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] }), c = await b.newContext({ viewport: { width: 430, height: 932 }, serviceWorkers: 'block' });
  await c.addInitScript(() => localStorage.setItem('lift.v1', JSON.stringify({ unit: 'kg', goal: 3, wkSum: '9999-12-31', wkDone: '9999-12-31', tour: true, mseen: { wo: 1e9, vol: 1e12, pr: 1e9, lv: 99, u: [] } })));
  const p = await c.newPage(); p.on('pageerror', (e) => console.log('ERR', e.message));
  await p.route('**/lift/index.html', (r) => { let t = fs.readFileSync(path.join(root, 'lift/index.html'), 'utf8'); const i = t.lastIndexOf('})();'); t = t.slice(0, i) + 'window.__t={};["lfBadges","bdSpec","bdMake","bdDrop","bdRenderer","bdEnv","bdLights","bdThree","ymd","today","BD_RT"].forEach(function(k){try{window.__t[k]=eval(k)}catch(e){}});' + t.slice(i); r.fulfill({ body: t, contentType: 'text/html' }); });
  await p.goto('http://localhost:8977/lift/index.html'); await p.waitForTimeout(1500);
  for (const id of IDS) { const t0 = Date.now(); const o = await p.evaluate(async ([id, N]) => { const t = __t, T = await t.bdThree(); if (!T) return null; const x = t.lfBadges().find((q) => q.b.id === id); x.d = t.ymd(t.today());
      const K = window.__k || (window.__k = (() => { const r = t.bdRenderer(1400, 1400, true), s = new T.Scene(); s.environment = t.bdEnv(r); t.bdLights(s); const c = new T.PerspectiveCamera(22, 1, .1, 50); c.position.set(0, 0, 6.1); return { r, s, c }; })()), g = t.bdMake(t.bdSpec(x), 'silver', 384); K.s.add(g);
      const shot = (w, y) => { K.r.setSize(w, w, false); g.rotation.set(.32, y, .04); K.r.clear(); K.r.render(K.s, K.c); return K.r.domElement.toDataURL('image/webp', .92); }, big = shot(1400, -.5), f = []; for (let i = 0; i < N; i++) f.push(shot(1120, -.5 + i / N * Math.PI * 2)); K.s.remove(g); t.bdDrop(g); return { id, n: x.b.n, tier: (t.BD_RT[x.b.r] || {}).n || '', big, f }; }, [id, N]);
    if (!o) { console.log(id, 'none'); continue; } fs.writeFileSync(OUT + '/t-' + id + '.json', JSON.stringify(o)); console.log(id, o.tier, o.f.length, ((Date.now() - t0) / 1000).toFixed(1) + ' s'); }
  await b.close();
})();
