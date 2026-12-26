/* THE MYTHICS, TURNING: each one the app's own 3D medal in its own viewer, once round in five seconds, with nothing behind it.
     DIR=work node medals.js st52,v10m,...     work/medal/<id>/000.png ..., then medals.sh makes the films */
const fs = require('fs'), path = require('path'), { openApp } = require('../ads/app.js'), DIR = process.env.DIR || '.', N = +process.env.N || 150, IDS = process.argv[2].split(',');
(async () => { await Promise.all(IDS.map(async (id) => {
  const p = await openApp({ mode: 'dark', skin: 'ember', dpr: 3, clock: true }); let t = fs.readFileSync(path.join(__dirname, '../../lift/index.html'), 'utf8');
  const spin = 'vy += (.0075 - vy) * .035;', sway = "Math.sin((performance.now() - t0) / 1000 * .9) * .05"; if (t.split(spin).length !== 2 || t.split(sway).length !== 2) throw new Error('the viewer has changed');
  t = t.replace(spin, 'vy = window.__vy || .1;').replace(sway, '0'); const i = t.lastIndexOf('})();'); t = t.slice(0, i) + 'window.__tk = { lfBadges, lfCoinView, BADGE, BD_DESC: typeof BD_DESC === "undefined" ? null : BD_DESC };' + t.slice(i);
  await p.route(/\/lift\/(index\.html)?(\?.*)?$/, (r) => r.fulfill({ status: 200, contentType: 'text/html', body: t })); await p.evaluate(async () => { for (const r of await navigator.serviceWorker.getRegistrations()) await r.unregister(); for (const k of await caches.keys()) await caches.delete(k); }); await p.goto(p.url().split('?')[0] + '?m'); await p.waitForTimeout(1500);
  await p.evaluate(() => document.addEventListener('click', (e) => { if (e.target.closest('.lf-cv-x')) e.stopImmediatePropagation(); }, true));
  const said = await p.evaluate((id) => { const k = window.__tk, x = k.lfBadges().find((q) => q.b.id === id); if (!x) return null; x.d = '2026-10-20'; k.lfCoinView(x); const v = document.querySelector('.lf-cv'); return { n: x.b.n, d: (v.querySelector('p') || {}).textContent }; }, id); if (!said) { console.log('no', id); return p.end(); }
  await p.waitForFunction(() => { const c = document.querySelector('.lf-cv-stage canvas'); return c && c.classList.contains('is-on'); }, null, { timeout: 40000 }); await p.evaluate((n) => { window.__vy = Math.PI * 2 / n; window.__run(2200); }, N);
  fs.mkdirSync(DIR + '/medal/' + id, { recursive: true }); fs.writeFileSync(DIR + '/medal/' + id + '.json', JSON.stringify(said));
  for (let f = 0; f < N; f++) { const u = await p.evaluate(() => { window.__run(1000 / 30); return document.querySelector('.lf-cv-stage canvas').toDataURL(); }); fs.writeFileSync(DIR + '/medal/' + id + '/' + String(f).padStart(3, '0') + '.png', Buffer.from(u.split(',')[1], 'base64')); }
  console.log(id, JSON.stringify(said)); await p.end(); })); })().catch((e) => { console.log('MISS', e.message.split('\n')[0]); process.exit(1); });
